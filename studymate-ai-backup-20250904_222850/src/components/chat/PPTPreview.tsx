'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Download, Copy, Maximize2, X, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'

interface PPTPreviewProps {
  content: string
  title: string
  onClose?: () => void
  onEdit?: (content: string) => void
}

export function PPTPreview({ content, title, onClose, onEdit }: PPTPreviewProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [slides, setSlides] = useState<string[]>([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    // Parse content into slides - improved pattern matching
    const slideMarkers = [
      /##\s+[🎬📋💡📚🔍🎯🌈📝🚀❓🙏]/,
      /##\s+슬라이드\s+\d+/,
      /---\n/
    ]
    
    // Try to split by slide markers
    let parsedSlides: string[] = []
    
    // First try splitting by ## headers with emojis
    const parts = content.split(/(?=##\s+[🎬📋💡📚🔍🎯🌈📝🚀❓🙏])/g)
    if (parts.length > 1) {
      parsedSlides = parts.filter(part => part.trim())
    }
    
    // If no slides found, try splitting by ---
    if (parsedSlides.length === 0) {
      const altSlides = content.split(/---+/).filter(s => s.trim())
      parsedSlides = altSlides.length > 1 ? altSlides : [content]
    }
    
    setSlides(parsedSlides.map(slide => slide.trim()))
  }, [content])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.replace(/[^a-zA-Z0-9가-힣]/g, '_')}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    }
  }

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1)
    }
  }

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-background sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-muted-foreground" />
          <div>
            <h3 className="font-semibold text-sm">{title}</h3>
            <p className="text-xs text-muted-foreground">
              슬라이드 {currentSlide + 1} / {slides.length}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="h-9 w-9 hover:bg-muted"
            title="복사"
          >
            {copied ? (
              <span className="text-green-500 text-lg">✓</span>
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            className="h-9 w-9 hover:bg-muted"
            title="다운로드"
          >
            <Download className="w-4 h-4" />
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-9 w-9 hover:bg-destructive/10 hover:text-destructive ml-2"
              title="닫기"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Slide Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Slide Display Area with Scroll */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-zinc-900 m-4 rounded-lg shadow-lg">
          <div className="p-8 md:p-12">
            <div className="w-full max-w-4xl mx-auto">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                  <ReactMarkdown
                    components={{
                      h1: ({ children }) => (
                        <h1 className="text-4xl md:text-5xl font-bold text-center mb-8 text-primary">
                          {children}
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-3xl md:text-4xl font-bold mb-6 text-primary">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-2xl md:text-3xl font-semibold mb-4">
                          {children}
                        </h3>
                      ),
                      p: ({ children }) => (
                        <p className="text-lg md:text-xl mb-4 leading-relaxed">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="space-y-3 text-lg md:text-xl mb-6">
                          {children}
                        </ul>
                      ),
                      li: ({ children }) => (
                        <li className="flex items-start">
                          <span className="mr-2 mt-1.5 text-primary">•</span>
                          <span className="flex-1">{children}</span>
                        </li>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-primary pl-6 italic text-lg md:text-xl my-6">
                          {children}
                        </blockquote>
                      ),
                      table: ({ children }) => (
                        <div className="overflow-x-auto my-6">
                          <table className="w-full border-collapse">
                            {children}
                          </table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="border border-border bg-muted px-4 py-2 text-left font-semibold">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="border border-border px-4 py-2">
                          {children}
                        </td>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-bold text-primary">
                          {children}
                        </strong>
                      ),
                    }}
                  >
                    {slides[currentSlide] || ''}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          </div>

        {/* Navigation Controls */}
        <div className="border-t bg-background sticky bottom-0">
          <div className="flex items-center justify-between px-4 py-3">
              {/* Slide Navigation */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="h-8 w-8"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <div className="flex gap-1">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => goToSlide(index)}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        currentSlide === index
                          ? "w-6 bg-primary"
                          : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                      )}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={nextSlide}
                  disabled={currentSlide === slides.length - 1}
                  className="h-8 w-8"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              {/* Slide Counter */}
              <div className="text-sm text-muted-foreground">
                {currentSlide + 1} / {slides.length}
              </div>
            </div>
          </div>
      </div>
    </div>
  )
}