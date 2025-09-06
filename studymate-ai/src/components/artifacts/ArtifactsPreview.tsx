'use client';

import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';
import 'highlight.js/styles/github-dark.css';
import 'katex/dist/katex.min.css';

interface ArtifactsPreviewProps {
  content: string;
  type: DocumentType | 'markdown';
  grade: GradeLevel;
  className?: string;
}

export default function ArtifactsPreview({ 
  content, 
  type, 
  grade,
  className 
}: ArtifactsPreviewProps) {
  const { theme } = useTheme();
  const [zoom, setZoom] = useState(100);

  // Get grade-specific styles
  const getGradeStyles = () => {
    const baseStyles = "prose max-w-none";
    
    const gradeStyles = {
      middle: {
        prose: "prose-lg prose-headings:text-primary",
        fontSize: "text-base md:text-lg",
        spacing: "space-y-6",
        colors: theme === 'dark' 
          ? "prose-invert prose-p:text-gray-300 prose-headings:text-blue-400" 
          : "prose-p:text-gray-700 prose-headings:text-blue-600"
      },
      high: {
        prose: "prose prose-headings:text-primary",
        fontSize: "text-base",
        spacing: "space-y-5",
        colors: theme === 'dark'
          ? "prose-invert prose-p:text-gray-300 prose-headings:text-gray-100"
          : "prose-p:text-gray-800 prose-headings:text-gray-900"
      },
      university: {
        prose: "prose-sm prose-headings:text-primary",
        fontSize: "text-sm md:text-base",
        spacing: "space-y-4",
        colors: theme === 'dark'
          ? "prose-invert prose-p:text-gray-400 prose-headings:text-gray-200"
          : "prose-p:text-gray-900 prose-headings:text-black"
      }
    };

    const style = gradeStyles[grade];
    return cn(baseStyles, style.prose, style.fontSize, style.spacing, style.colors);
  };

  // Render presentation mode for PPT type
  const renderPresentation = () => {
    if (type !== 'ppt' || !content.includes('---')) {
      return null;
    }

    const slides = content.split('---').filter(s => s.trim());
    
    return (
      <div className="space-y-8 p-8">
        {slides.map((slide, index) => (
          <div 
            key={index}
            className={cn(
              "bg-card rounded-lg shadow-lg p-8 md:p-12 min-h-[400px]",
              grade === 'middle' && "bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950",
              grade === 'high' && "bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-950 dark:to-blue-950",
              grade === 'university' && "bg-white dark:bg-gray-900 border"
            )}
            style={{ 
              transform: `scale(${zoom / 100})`, 
              transformOrigin: 'top left' 
            }}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex, rehypeHighlight]}
              components={{
                h1: ({children}) => (
                  <h1 className={cn(
                    "font-bold mb-8",
                    grade === 'middle' ? "text-4xl text-center text-blue-600 dark:text-blue-400" :
                    grade === 'high' ? "text-3xl text-center" :
                    "text-2xl"
                  )}>{children}</h1>
                ),
                h2: ({children}) => (
                  <h2 className={cn(
                    "font-semibold mb-6",
                    grade === 'middle' ? "text-3xl text-purple-600 dark:text-purple-400" :
                    grade === 'high' ? "text-2xl" :
                    "text-xl"
                  )}>{children}</h2>
                ),
                h3: ({children}) => (
                  <h3 className={cn(
                    "font-medium mb-4",
                    grade === 'middle' ? "text-2xl text-green-600 dark:text-green-400" :
                    grade === 'high' ? "text-xl" :
                    "text-lg"
                  )}>{children}</h3>
                ),
                ul: ({children}) => (
                  <ul className={cn(
                    "list-disc list-inside space-y-2",
                    grade === 'middle' ? "text-lg" :
                    grade === 'high' ? "text-base" :
                    "text-sm"
                  )}>{children}</ul>
                ),
                p: ({children}) => (
                  <p className={cn(
                    "leading-relaxed mb-4",
                    grade === 'middle' ? "text-lg" :
                    grade === 'high' ? "text-base" :
                    "text-sm"
                  )}>{children}</p>
                )
              }}
            >
              {slide}
            </ReactMarkdown>
          </div>
        ))}
      </div>
    );
  };

  // Render document mode (default)
  const renderDocument = () => {
    return (
      <div 
        className={cn(
          getGradeStyles(),
          "p-8",
          className
        )}
        style={{ 
          transform: `scale(${zoom / 100})`, 
          transformOrigin: 'top left' 
        }}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex, rehypeHighlight]}
          components={{
            code: ({className, children, ...props}) => {
              const match = /language-(\w+)/.exec(className || '');
              const lang = match ? match[1] : '';
              
              if (lang === 'mermaid') {
                return (
                  <div className="mermaid my-4">
                    {String(children).replace(/\n$/, '')}
                  </div>
                );
              }
              
              return className ? (
                <code className={cn(className, 'rounded')} {...props}>
                  {children}
                </code>
              ) : (
                <code className="bg-muted rounded px-1 py-0.5" {...props}>
                  {children}
                </code>
              );
            },
            // Grade-specific component styling
            h1: grade === 'middle' ? ({children}) => (
              <h1 className="text-3xl font-bold mb-6 text-primary flex items-center gap-2">
                {children}
              </h1>
            ) : undefined,
            h2: grade === 'middle' ? ({children}) => (
              <h2 className="text-2xl font-semibold mb-4 text-primary/90">
                {children}
              </h2>
            ) : undefined,
            p: grade === 'middle' ? ({children}) => (
              <p className="text-base leading-relaxed mb-4">
                {children}
              </p>
            ) : undefined
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="h-full w-full overflow-auto bg-background">
      {type === 'ppt' ? renderPresentation() : renderDocument()}
    </div>
  );
}