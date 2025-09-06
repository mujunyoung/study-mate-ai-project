'use client'

import { useState, useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Download, 
  Copy, 
  Edit2, 
  Check, 
  FileText, 
  Presentation, 
  Mail, 
  ScrollText, 
  Loader2,
  X,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCw
} from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Slider } from '@/components/ui/slider'
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export interface DocumentContent {
  id: string
  type: 'letter' | 'report' | 'ppt' | 'essay' | 'general'
  title: string
  content: string
  metadata?: {
    gradeLevel?: string
    subject?: string
    pages?: number
  }
  createdAt: string
  updatedAt: string
}

interface DocumentPreviewProps {
  document: DocumentContent
  isEditing?: boolean
  onEdit: (content: string) => void
  onClose?: () => void
  className?: string
}

export function DocumentPreview({ 
  document, 
  isEditing = false,
  onEdit,
  onClose,
  className 
}: DocumentPreviewProps) {
  const [editMode, setEditMode] = useState(isEditing)
  const [editedContent, setEditedContent] = useState(document.content)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'preview' | 'raw' | 'slides'>('preview')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(100)
  const [currentSlide, setCurrentSlide] = useState(0)
  const contentRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setEditedContent(document.content)
  }, [document.content])

  // Parse PPT content into slides
  const parseSlides = () => {
    if (document.type !== 'ppt') return []
    
    const slideMarkers = [
      /##\s+[🎬📋💡📚🔍🎯🌈📝🚀❓🙏]/,
      /##\s+슬라이드\s+\d+/,
      /---\n/
    ]
    
    let slides: string[] = []
    const parts = document.content.split(/(?=##\s+[🎬📋💡📚🔍🎯🌈📝🚀❓🙏])/g)
    if (parts.length > 1) {
      slides = parts.filter(part => part.trim())
    } else {
      const altSlides = document.content.split(/---+/).filter(s => s.trim())
      slides = altSlides.length > 1 ? altSlides : [document.content]
    }
    
    return slides.map(slide => slide.trim())
  }

  const slides = document.type === 'ppt' ? parseSlides() : []

  const getIcon = () => {
    switch (document.type) {
      case 'ppt':
        return <Presentation className="w-4 h-4" />
      case 'letter':
        return <Mail className="w-4 h-4" />
      case 'report':
        return <ScrollText className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(document.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSaveEdit = () => {
    onEdit(editedContent)
    setEditMode(false)
  }

  const handleDownload = () => {
    const extension = document.type === 'ppt' ? 'md' : 'txt'
    const blob = new Blob([document.content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = `${document.title}.${extension}`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleFullscreen = () => {
    if (!isFullscreen && containerRef.current) {
      containerRef.current.requestFullscreen?.()
    } else if (window.document.fullscreenElement) {
      window.document.exitFullscreen?.()
    }
    setIsFullscreen(!isFullscreen)
  }

  const handleZoom = (delta: number) => {
    const newZoom = Math.max(50, Math.min(200, zoomLevel + delta))
    setZoomLevel(newZoom)
  }

  const resetZoom = () => {
    setZoomLevel(100)
  }

  return (
    <div 
      ref={containerRef}
      className={cn(
        "flex flex-col h-full bg-background",
        isFullscreen && "fixed inset-0 z-50",
        className
      )}
    >
      <TooltipProvider>
        {/* Header Toolbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-background/95 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-3">
            {getIcon()}
            <div>
              <h3 className="font-semibold text-sm">{document.title}</h3>
              <p className="text-xs text-muted-foreground">
                {document.type === 'ppt' && slides.length > 0 && (
                  <>슬라이드 {currentSlide + 1} / {slides.length}</>
                )}
                {document.type !== 'ppt' && (
                  <>문서 타입: {document.type}</>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 mr-2 px-2 py-1 bg-muted rounded-md">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleZoom(-10)}
                    className="h-7 w-7"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>축소</TooltipContent>
              </Tooltip>
              
              <span className="text-xs font-medium w-12 text-center">
                {zoomLevel}%
              </span>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleZoom(10)}
                    className="h-7 w-7"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>확대</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetZoom}
                    className="h-7 w-7"
                  >
                    <RotateCw className="w-3 h-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>원래 크기</TooltipContent>
              </Tooltip>
            </div>

            {/* Action Buttons */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopy}
                  className="h-8 w-8"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>복사</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDownload}
                  className="h-8 w-8"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>다운로드</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditMode(!editMode)}
                  className="h-8 w-8"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>편집</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleFullscreen}
                  className="h-8 w-8"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{isFullscreen ? '전체화면 종료' : '전체화면'}</TooltipContent>
            </Tooltip>

            {onClose && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="h-8 w-8 ml-2 hover:bg-destructive/10"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>닫기</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {editMode ? (
            <div className="flex flex-col h-full">
              <ScrollArea className="flex-1">
                <Textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="min-h-full p-4 font-mono text-sm resize-none border-0 focus:ring-0"
                />
              </ScrollArea>
              <div className="flex justify-end gap-2 p-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditedContent(document.content)
                    setEditMode(false)
                  }}
                >
                  취소
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveEdit}
                >
                  저장
                </Button>
              </div>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="h-full">
              <TabsList className="mx-4 mt-2">
                <TabsTrigger value="preview">미리보기</TabsTrigger>
                {document.type === 'ppt' && (
                  <TabsTrigger value="slides">슬라이드</TabsTrigger>
                )}
                <TabsTrigger value="raw">원본</TabsTrigger>
              </TabsList>

              <TabsContent value="preview" className="h-full mt-0">
                <ScrollArea className="h-full">
                  <div 
                    ref={contentRef}
                    className="p-6"
                    style={{ 
                      transform: `scale(${zoomLevel / 100})`,
                      transformOrigin: 'top left',
                      width: `${100 * (100 / zoomLevel)}%`
                    }}
                  >
                    <div className="prose prose-lg dark:prose-invert max-w-none">
                      <ReactMarkdown>{document.content}</ReactMarkdown>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>

              {document.type === 'ppt' && (
                <TabsContent value="slides" className="h-full mt-0">
                  <div className="flex flex-col h-full">
                    <ScrollArea className="flex-1">
                      <div 
                        className="p-6"
                        style={{ 
                          transform: `scale(${zoomLevel / 100})`,
                          transformOrigin: 'top left',
                          width: `${100 * (100 / zoomLevel)}%`
                        }}
                      >
                        <div className="prose prose-lg dark:prose-invert max-w-none">
                          <ReactMarkdown>{slides[currentSlide] || ''}</ReactMarkdown>
                        </div>
                      </div>
                    </ScrollArea>
                    
                    {/* Slide Navigation */}
                    <div className="border-t p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                            disabled={currentSlide === 0}
                          >
                            이전
                          </Button>
                          <div className="flex gap-1">
                            {slides.slice(0, 10).map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                className={cn(
                                  "w-2 h-2 rounded-full transition-all",
                                  currentSlide === idx
                                    ? "w-6 bg-primary"
                                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                                )}
                              />
                            ))}
                            {slides.length > 10 && (
                              <span className="text-xs text-muted-foreground">...</span>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
                            disabled={currentSlide === slides.length - 1}
                          >
                            다음
                          </Button>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {currentSlide + 1} / {slides.length}
                        </span>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              )}

              <TabsContent value="raw" className="h-full mt-0">
                <ScrollArea className="h-full">
                  <pre className="p-4 text-sm font-mono whitespace-pre-wrap break-words">
                    {document.content}
                  </pre>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </TooltipProvider>
    </div>
  )
}