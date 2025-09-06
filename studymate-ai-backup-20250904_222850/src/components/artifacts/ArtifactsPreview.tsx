'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { LiveProvider, LiveEditor, LiveError, LivePreview } from 'react-live'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useTheme } from 'next-themes'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { 
  AlertTriangle, 
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Move,
  Download
} from 'lucide-react'
import { cn } from '@/lib/utils'
import * as React_ from 'react'

interface ArtifactsPreviewProps {
  artifactId: string
  className?: string
}

// React Live scope - 사용 가능한 컴포넌트들
const scope = {
  React: React_,
  useState: React_.useState,
  useEffect: React_.useEffect,
  useRef: React_.useRef,
  useMemo: React_.useMemo,
  useCallback: React_.useCallback
}

export function ArtifactsPreview({ artifactId, className }: ArtifactsPreviewProps) {
  const { theme } = useTheme()
  const { artifacts } = useArtifacts()
  const artifact = artifacts.find(a => a.id === artifactId)
  const [error, setError] = useState<string | null>(null)
  const [zoom, setZoom] = useState(100)
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setError(null)
    setZoom(100)
    setPosition({ x: 0, y: 0 })
  }, [artifactId])

  if (!artifact) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        아티팩트를 찾을 수 없습니다
      </div>
    )
  }

  // React 컴포넌트 렌더링
  if (artifact.type === 'react') {
    return (
      <div className={cn('h-full overflow-auto', className)}>
        <LiveProvider 
          code={artifact.content} 
          scope={scope}
          theme={theme === 'dark' ? oneDark as any : undefined}
        >
          <div className="flex flex-col h-full">
            <div className="flex-1 p-4 overflow-auto">
              <ErrorBoundary>
                <LivePreview />
              </ErrorBoundary>
              <LiveError className="mt-4 p-4 bg-destructive/10 text-destructive rounded-lg text-sm font-mono" />
            </div>
          </div>
        </LiveProvider>
      </div>
    )
  }

  // HTML 렌더링
  if (artifact.type === 'html') {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0;
              padding: 20px;
              background: ${theme === 'dark' ? '#0a0a0a' : '#ffffff'};
              color: ${theme === 'dark' ? '#ffffff' : '#000000'};
            }
          </style>
        </head>
        <body>
          ${artifact.content}
        </body>
      </html>
    `

    return (
      <div className={cn('h-full flex flex-col', className)}>
        <div className="flex items-center gap-2 p-2 border-b">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setZoom(Math.max(zoom - 10, 50))}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm">{zoom}%</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setZoom(Math.min(zoom + 10, 200))}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <iframe
            ref={iframeRef}
            srcDoc={htmlContent}
            className="w-full h-full border-0 rounded-lg"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
            sandbox="allow-scripts"
          />
        </div>
      </div>
    )
  }

  // Markdown 렌더링
  if (artifact.type === 'markdown') {
    return (
      <div className={cn('h-full overflow-auto p-6', className)}>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={theme === 'dark' ? oneDark : undefined}
                    language={match[1]}
                    PreTag="div"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                )
              },
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              )
            }}
          >
            {artifact.content}
          </ReactMarkdown>
        </div>
      </div>
    )
  }

  // SVG 렌더링
  if (artifact.type === 'svg') {
    return (
      <div 
        ref={containerRef}
        className={cn('h-full overflow-auto flex items-center justify-center p-4', className)}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <div
          style={{
            transform: `scale(${zoom / 100}) translate(${position.x}px, ${position.y}px)`,
            transformOrigin: 'center'
          }}
          dangerouslySetInnerHTML={{ __html: artifact.content }}
        />
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setZoom(Math.max(zoom - 10, 50))}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm bg-background px-2 py-1 rounded">{zoom}%</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setZoom(Math.min(zoom + 10, 200))}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>
      </div>
    )
  }

  // Mermaid 다이어그램 (일단 코드로 표시)
  if (artifact.type === 'mermaid') {
    return (
      <div className={cn('h-full overflow-auto p-4', className)}>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Mermaid 다이어그램 렌더링은 준비 중입니다
          </AlertDescription>
        </Alert>
        <pre className="mt-4 p-4 bg-muted rounded-lg overflow-auto">
          <code>{artifact.content}</code>
        </pre>
      </div>
    )
  }

  // 일반 코드 렌더링
  return (
    <div className={cn('h-full overflow-auto', className)}>
      <div className="p-4">
        <SyntaxHighlighter
          language={artifact.language}
          style={theme === 'dark' ? oneDark : undefined}
          showLineNumbers
          customStyle={{
            margin: 0,
            borderRadius: '0.5rem',
            fontSize: '14px'
          }}
        >
          {artifact.content}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}

// 에러 바운더리 컴포넌트
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            컴포넌트 렌더링 중 오류가 발생했습니다:
            <pre className="mt-2 text-xs">{this.state.error?.message}</pre>
          </AlertDescription>
        </Alert>
      )
    }

    return this.props.children
  }
}