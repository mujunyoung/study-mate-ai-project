'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useOllama } from '@/hooks/useOllama';
import { useRealtimeEdit } from '@/hooks/useRealtimeEdit';
import { useCollaboration } from '@/hooks/useCollaboration';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';
import { processDocument } from '@/lib/documentProcessor';
import ArtifactsEditor from './ArtifactsEditor';
import ArtifactsPreview from './ArtifactsPreview';
import ArtifactsToolbar from './ArtifactsToolbar';
import AIAssistPanel from './AIAssistPanel';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  Send, 
  Loader2, 
  User, 
  Bot,
  GripVertical,
  Maximize2,
  Minimize2,
  Users,
  Sparkles,
  Save,
  Undo,
  Redo
} from 'lucide-react';

export interface ArtifactContent {
  type: DocumentType | 'markdown';
  content: string;
  grade: GradeLevel;
  title?: string;
  metadata?: {
    created: Date;
    modified: Date;
    author?: string;
    version?: number;
  };
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  artifact?: ArtifactContent;
}

export default function ArtifactsContainer() {
  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentArtifact, setCurrentArtifact] = useState<ArtifactContent | null>(null);
  const [documentType, setDocumentType] = useState<DocumentType | 'markdown'>('markdown');
  const [grade, setGrade] = useState<GradeLevel>('high');
  const [splitPosition, setSplitPosition] = useState(40); // 40% for chat
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [showAIAssist, setShowAIAssist] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [enableCollaboration, setEnableCollaboration] = useState(false);
  
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<any>(null);
  
  // Ollama hook
  const {
    isStreaming,
    currentResponse,
    sendMessage,
    cancelStream,
    isServerReady
  } = useOllama({
    defaultGrade: grade,
    onStreamEnd: () => {
      // Process response for artifacts
      if (currentResponse) {
        processArtifactResponse(currentResponse);
      }
    }
  });

  // Realtime edit hook
  const {
    content: editContent,
    isDirty,
    isSaving,
    lastSaved,
    handleChange: handleEditChange,
    save: saveDocument,
    undo,
    redo,
    canUndo,
    canRedo
  } = useRealtimeEdit(currentArtifact?.content || '', {
    onSave: async (content) => {
      // Save to backend or local storage
      console.log('Saving document:', content.substring(0, 100));
    },
    debounceDelay: 500,
    autoSaveInterval: 30000
  });

  // Collaboration hook (optional)
  const collaboration = enableCollaboration ? useCollaboration({
    roomId: `artifact-${currentArtifact?.title || 'untitled'}`,
    userId: 'user-' + Math.random().toString(36).substr(2, 9),
    userName: '사용자',
    documentId: currentArtifact?.title || 'untitled',
    onDocumentChange: (content, version) => {
      if (currentArtifact) {
        setCurrentArtifact({
          ...currentArtifact,
          content,
          metadata: {
            ...currentArtifact.metadata!,
            version
          }
        });
      }
    }
  }) : null;

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentResponse]);

  // Process response for artifact detection
  const processArtifactResponse = async (response: string) => {
    // Process document with grade-specific adjustments
    const processedContent = await processDocument(response, grade, {
      adjustVocabulary: true,
      checkComplexity: true,
      addFormatting: true
    });
    
    // Create artifact
    if (processedContent.includes('# ') || processedContent.includes('## ')) {
      const artifact: ArtifactContent = {
        type: documentType,
        content: processedContent,
        grade: grade,
        title: extractTitle(processedContent),
        metadata: {
          created: new Date(),
          modified: new Date(),
          version: 1
        }
      };
      setCurrentArtifact(artifact);
    }
  };

  const extractTitle = (content: string): string => {
    const match = content.match(/^#\s+(.+)$/m);
    return match ? match[1] : 'Untitled';
  };

  // Handle message send
  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;
    
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    
    // Generate with document type context
    await sendMessage(input, {
      documentType: documentType !== 'markdown' ? documentType : undefined,
      grade
    });
    
    // Add assistant message with response
    if (currentResponse) {
      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: currentResponse,
        timestamp: new Date(),
        artifact: currentArtifact || undefined
      };
      setMessages(prev => [...prev, assistantMessage]);
    }
  };

  // Handle editor changes
  const handleEditorChange = (content: string) => {
    handleEditChange(content);
    if (currentArtifact) {
      setCurrentArtifact({
        ...currentArtifact,
        content,
        metadata: {
          ...currentArtifact.metadata!,
          modified: new Date()
        }
      });
    }
    
    // Send to collaboration if enabled
    if (enableCollaboration && collaboration) {
      collaboration.replaceText(0, currentArtifact?.content.length || 0, content);
    }
  };

  // Handle AI suggestions
  const handleApplyAISuggestion = (newContent: string, isPartial: boolean = false) => {
    if (isPartial && selectedText) {
      // Replace selected text
      const currentContent = currentArtifact?.content || '';
      const start = currentContent.indexOf(selectedText);
      if (start !== -1) {
        const before = currentContent.substring(0, start);
        const after = currentContent.substring(start + selectedText.length);
        handleEditorChange(before + newContent + after);
      }
    } else {
      // Replace entire content
      handleEditorChange(newContent);
    }
    setSelectedText('');
  };

  // Handle mouse events for resizing
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const newPosition = (x / rect.width) * 100;
    
    if (newPosition >= 20 && newPosition <= 80) {
      setSplitPosition(newPosition);
    }
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Handle export
  const handleExport = async (format: 'pptx' | 'docx' | 'pdf' | 'md') => {
    if (!currentArtifact) return;
    
    // Export logic would go here
    console.log('Exporting as', format);
    
    // For now, just download as markdown
    if (format === 'md') {
      const blob = new Blob([currentArtifact.content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentArtifact.title || 'document'}.md`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "flex h-screen bg-background",
        isFullscreen && "fixed inset-0 z-50"
      )}
    >
      {/* Chat Area */}
      <div 
        style={{ width: `${splitPosition}%` }}
        className="flex flex-col border-r"
      >
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">StudyMate AI Chat</h2>
            {enableCollaboration && collaboration?.connected && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {collaboration.users.length} 명 접속중
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isDirty && (
              <Badge variant="outline" className="text-xs">
                저장 안됨
              </Badge>
            )}
            {isSaving && (
              <Badge variant="secondary" className="text-xs">
                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                저장 중
              </Badge>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowAIAssist(!showAIAssist)}
              title="AI 어시스턴트"
            >
              <Sparkles className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 && !currentResponse && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Bot className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">시작해보세요!</h3>
              <p className="text-muted-foreground max-w-sm">
                문서를 작성하고 싶은 주제를 입력하면 AI가 도와드립니다.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3 mb-4",
                message.role === 'user' && "justify-end"
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    <Bot className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
              )}
              
              <div className={cn(
                "max-w-[80%] rounded-lg p-3",
                message.role === 'user' 
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              )}>
                <div className="text-sm whitespace-pre-wrap">
                  {message.content}
                </div>
                {message.artifact && (
                  <div className="mt-2 p-2 bg-background/50 rounded text-xs">
                    📄 문서 생성됨: {message.artifact.title}
                  </div>
                )}
              </div>

              {message.role === 'user' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}

          {/* Streaming Response */}
          {currentResponse && (
            <div className="flex gap-3 mb-4">
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  <Bot className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="max-w-[80%] rounded-lg p-3 bg-muted">
                <div className="text-sm whitespace-pre-wrap">
                  {currentResponse}
                  <span className="inline-block w-2 h-4 bg-foreground/50 animate-pulse ml-1" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="메시지를 입력하세요..."
              className="resize-none"
              rows={3}
              disabled={!isServerReady || isStreaming}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || !isServerReady || isStreaming}
              size="lg"
            >
              {isStreaming ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Resize Handle */}
      <div
        className={cn(
          "w-1 bg-border hover:bg-primary/20 cursor-col-resize flex items-center justify-center",
          isDragging && "bg-primary/30"
        )}
        onMouseDown={handleMouseDown}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      {/* Editor/Preview Area */}
      <div 
        style={{ width: `${100 - splitPosition}%` }}
        className="flex flex-col"
      >
        {/* Toolbar */}
        <div className="border-b">
          <ArtifactsToolbar
            documentType={documentType}
            onDocumentTypeChange={setDocumentType}
            grade={grade}
            onGradeChange={setGrade}
            onExport={handleExport}
            onTogglePreview={() => setShowPreview(!showPreview)}
            showPreview={showPreview}
            hasContent={!!currentArtifact}
          />
          {/* Edit Actions Bar */}
          {currentArtifact && (
            <div className="flex items-center gap-2 px-3 py-2 bg-muted/50">
              <Button
                size="sm"
                variant="ghost"
                onClick={undo}
                disabled={!canUndo}
                title="실행 취소 (Ctrl+Z)"
              >
                <Undo className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={redo}
                disabled={!canRedo}
                title="다시 실행 (Ctrl+Y)"
              >
                <Redo className="h-4 w-4" />
              </Button>
              <div className="h-4 w-px bg-border mx-1" />
              <Button
                size="sm"
                variant="ghost"
                onClick={saveDocument}
                disabled={!isDirty}
                title="저장 (Ctrl+S)"
              >
                <Save className="h-4 w-4" />
                <span className="ml-2 text-xs">저장</span>
              </Button>
              {lastSaved && (
                <span className="text-xs text-muted-foreground ml-2">
                  마지막 저장: {new Date(lastSaved).toLocaleTimeString()}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Editor/Preview Content with AI Assist */}
        <div className="flex-1 flex">
          {showAIAssist && currentArtifact && (
            <div className="w-80 border-r p-4 overflow-y-auto">
              <AIAssistPanel
                content={currentArtifact.content}
                selectedText={selectedText}
                grade={grade}
                documentType={documentType}
                onApplySuggestion={handleApplyAISuggestion}
              />
            </div>
          )}
          {currentArtifact ? (
            <>
              {/* Editor */}
              <div className={cn(
                "flex-1",
                showPreview && "border-r"
              )}>
                <ArtifactsEditor
                  content={editContent || currentArtifact.content}
                  onChange={handleEditorChange}
                  language={documentType === 'markdown' ? 'markdown' : 'text'}
                  grade={grade}
                  documentType={documentType}
                  onSave={saveDocument}
                />
              </div>

              {/* Preview */}
              {showPreview && (
                <div className="flex-1">
                  <ArtifactsPreview
                    content={currentArtifact.content}
                    type={currentArtifact.type}
                    grade={currentArtifact.grade}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <h3 className="text-lg font-semibold mb-2">문서 편집기</h3>
                <p className="text-muted-foreground">
                  채팅으로 문서를 생성하면 여기서 편집할 수 있습니다.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}