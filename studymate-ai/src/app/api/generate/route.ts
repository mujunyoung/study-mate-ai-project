/**
 * Ollama Generation API Route
 * Handles all AI generation requests with grade-based model selection
 */

import { NextRequest, NextResponse } from 'next/server';
import { OllamaClient, type GradeLevel, type ChatMessage } from '@/lib/llm/ollama-client';
import { PromptBuilder, ResponseProcessor, type DocumentType, type PromptContext } from '@/lib/llm/prompts';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 120; // 2분 타임아웃

// Request body interface
interface GenerateRequest {
  messages?: ChatMessage[];
  prompt?: string;
  grade: GradeLevel;
  documentType?: DocumentType;
  subject?: string;
  topic?: string;
  requirements?: string;
  length?: 'short' | 'medium' | 'long';
  tone?: 'formal' | 'casual' | 'academic';
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
  userId?: string;
  conversationId?: string;
}

// Initialize Ollama client
const ollamaClient = new OllamaClient({
  baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  timeout: 120000,
  maxRetries: 3
});

/**
 * POST /api/generate
 * Main generation endpoint
 */
export async function POST(req: NextRequest) {
  try {
    const body: GenerateRequest = await req.json();
    
    // Validate required fields
    if (!body.grade) {
      return NextResponse.json(
        { error: 'Grade level is required' },
        { status: 400 }
      );
    }

    // Check Ollama server health
    const isHealthy = await ollamaClient.checkHealth();
    if (!isHealthy) {
      return NextResponse.json(
        { error: 'Ollama server is not available. Please ensure Ollama is running on your system.' },
        { status: 503 }
      );
    }

    // Build messages array
    let messages: ChatMessage[] = [];
    
    if (body.messages) {
      // Use provided messages
      messages = body.messages;
    } else if (body.prompt) {
      // Convert single prompt to messages format
      const context: PromptContext = {
        grade: body.grade,
        documentType: body.documentType,
        subject: body.subject,
        topic: body.topic,
        requirements: body.requirements,
        length: body.length,
        tone: body.tone
      };
      
      // Build system prompt
      const systemPrompt = PromptBuilder.buildSystemPrompt(body.grade, body.documentType);
      
      // Enhance user prompt
      const enhancedPrompt = PromptBuilder.enhanceUserPrompt(body.prompt, context);
      
      messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: enhancedPrompt }
      ];
    } else {
      return NextResponse.json(
        { error: 'Either messages or prompt is required' },
        { status: 400 }
      );
    }

    // Stream response handling
    if (body.stream !== false) {
      const encoder = new TextEncoder();
      let responseText = '';
      
      const stream = new ReadableStream({
        async start(controller) {
          try {
            // Send initial message
            controller.enqueue(encoder.encode('data: {"type":"start"}\n\n'));
            
            for await (const chunk of ollamaClient.streamChat(messages, {
              grade: body.grade,
              temperature: body.temperature,
              maxTokens: body.maxTokens
            })) {
              if (chunk.message?.content) {
                responseText += chunk.message.content;
                
                const data = {
                  type: 'content',
                  content: chunk.message.content,
                  done: chunk.done
                };
                
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
                );
              }
              
              if (chunk.done) {
                // Process the complete response
                const processedResponse = ResponseProcessor.processResponse(
                  responseText,
                  body.grade
                );
                
                // Save to database if user is authenticated
                if (body.userId && body.conversationId) {
                  await saveToDatabase(
                    body.userId,
                    body.conversationId,
                    messages[messages.length - 1].content,
                    processedResponse
                  );
                }
                
                // Send completion message
                const completionData = {
                  type: 'done',
                  content: processedResponse,
                  usage: {
                    prompt_tokens: chunk.prompt_eval_count,
                    completion_tokens: chunk.eval_count,
                    total_duration: chunk.total_duration
                  }
                };
                
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify(completionData)}\n\n`)
                );
              }
            }
          } catch (error: any) {
            console.error('Stream error:', error);
            
            const errorData = {
              type: 'error',
              error: error.message || 'Generation failed'
            };
            
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(errorData)}\n\n`)
            );
          } finally {
            controller.close();
          }
        }
      });
      
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*'
        }
      });
    } else {
      // Non-streaming response
      let responseText = '';
      
      for await (const chunk of ollamaClient.streamChat(messages, {
        grade: body.grade,
        temperature: body.temperature,
        maxTokens: body.maxTokens
      })) {
        if (chunk.message?.content) {
          responseText += chunk.message.content;
        }
      }
      
      // Process response
      const processedResponse = ResponseProcessor.processResponse(
        responseText,
        body.grade
      );
      
      // Save to database if authenticated
      if (body.userId && body.conversationId) {
        await saveToDatabase(
          body.userId,
          body.conversationId,
          messages[messages.length - 1].content,
          processedResponse
        );
      }
      
      return NextResponse.json({
        success: true,
        content: processedResponse,
        grade: body.grade,
        documentType: body.documentType
      });
    }
  } catch (error: any) {
    console.error('API error:', error);
    
    return NextResponse.json(
      {
        error: error.message || 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/generate
 * Health check and model listing
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    
    if (action === 'models') {
      // List available models
      const models = await ollamaClient.listModels();
      
      // Group models by grade recommendation
      const gradeModels = {
        university: models.filter(m => 
          m.includes('qwen') || m.includes('llama3.2:13b') || m.includes('mixtral')
        ),
        high: models.filter(m => 
          m.includes('llama3.2:13b') || m.includes('mistral') || m.includes('gemma')
        ),
        middle: models.filter(m => 
          m.includes('gemma') || m.includes('phi') || m.includes('tinyllama')
        ),
        all: models
      };
      
      return NextResponse.json({
        success: true,
        models: gradeModels,
        total: models.length
      });
    } else if (action === 'health') {
      // Health check
      const isHealthy = await ollamaClient.checkHealth();
      
      return NextResponse.json({
        success: isHealthy,
        status: isHealthy ? 'Ollama server is running' : 'Ollama server is not available',
        baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
      });
    } else {
      // Default info
      return NextResponse.json({
        success: true,
        endpoints: {
          generate: 'POST /api/generate',
          models: 'GET /api/generate?action=models',
          health: 'GET /api/generate?action=health'
        },
        supportedGrades: ['middle', 'high', 'university'],
        supportedDocumentTypes: ['ppt', 'report', 'letter', 'essay', 'summary', 'qa']
      });
    }
  } catch (error: any) {
    console.error('GET error:', error);
    
    return NextResponse.json(
      {
        error: error.message || 'Internal server error'
      },
      { status: 500 }
    );
  }
}

/**
 * Helper function to save messages to database
 */
async function saveToDatabase(
  userId: string,
  conversationId: string,
  userMessage: string,
  assistantMessage: string
) {
  try {
    // Skip if Supabase environment variables are not configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log('Supabase not configured, skipping database save');
      return;
    }
    
    const supabase = await createClient();
    
    // Double check if supabase client is available
    if (!supabase) {
      console.log('Supabase client not available');
      return;
    }
    
    // Save user message
    await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role: 'user',
        content: userMessage
      });
    
    // Save assistant message
    await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role: 'assistant',
        content: assistantMessage
      });
    
    // Update conversation timestamp
    await supabase
      .from('conversations')
      .update({
        updated_at: new Date().toISOString()
      })
      .eq('id', conversationId);
  } catch (error) {
    console.error('Database save error:', error);
    // Don't throw - continue even if save fails
  }
}

/**
 * OPTIONS /api/generate
 * CORS preflight
 */
export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
}