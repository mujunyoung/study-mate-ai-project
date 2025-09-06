'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Download, Copy, Edit2, Check, FileText, Presentation, Mail, ScrollText, Loader2 } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'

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
  const [activeTab, setActiveTab] = useState<'preview' | 'raw'>('preview')
  const [isGeneratingPPT, setIsGeneratingPPT] = useState(false)

  useEffect(() => {
    setEditedContent(document.content)
  }, [document.content])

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
    if (document.type === 'ppt') {
      downloadAsPPTText()
    } else {
      downloadAsText()
    }
  }

  const downloadAsText = () => {
    const blob = new Blob([document.content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = `${document.title}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const downloadAsPPTText = () => {
    // Create a formatted text version for PPT slides
    const formattedContent = `PRESENTATION: ${document.title}\n${'='.repeat(50)}\n\n${document.content}\n\n${'='.repeat(50)}\nCreated with StudyMate AI\n\n[Note: Copy this content to PowerPoint or Google Slides]`
    
    const blob = new Blob([formattedContent], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = window.document.createElement('a')
    link.href = url
    link.download = `${document.title}_slides.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const downloadAsRealPPT = async () => {
    setIsGeneratingPPT(true)
    try {
      const response = await fetch('/api/documents/generate-ppt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: document.title,
          content: document.content
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // Convert base64 to blob and download
        const byteCharacters = atob(result.data)
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        const blob = new Blob([byteArray], { 
          type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' 
        })
        
        const url = URL.createObjectURL(blob)
        const link = window.document.createElement('a')
        link.href = url
        link.download = result.filename
        link.click()
        URL.revokeObjectURL(url)
      } else {
        // Fallback to text download
        downloadAsPPTText()
      }
    } catch (error) {
      console.error('Failed to generate PPT:', error)
      downloadAsPPTText()
    } finally {
      setIsGeneratingPPT(false)
    }
  }

  return (
    <Card className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="border-b px-4 py-3 flex items-center justify-between bg-muted/50">
        <div className="flex items-center gap-2">
          {getIcon()}
          <h3 className="font-semibold text-sm">{document.title}</h3>
          {document.metadata?.gradeLevel && (
            <span className="text-xs text-muted-foreground">
              ({document.metadata.gradeLevel})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {editMode ? (
            <>
              <Button 
                size="sm" 
                variant="ghost"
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
            </>
          ) : (
            <>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8"
                onClick={() => setEditMode(true)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8"
                onClick={handleCopy}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              {document.type === 'ppt' ? (
                <div className="flex gap-1">
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={downloadAsRealPPT}
                    disabled={isGeneratingPPT}
                  >
                    {isGeneratingPPT ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-1" />
                        PPT
                      </>
                    )}
                  </Button>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8"
                    onClick={handleDownload}
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8"
                  onClick={handleDownload}
                >
                  <Download className="h-4 w-4" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {editMode ? (
          <Textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="h-full resize-none border-0 focus-visible:ring-0 p-4"
            placeholder="문서 내용을 편집하세요..."
          />
        ) : (
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'preview' | 'raw')} className="h-full">
            <TabsList className="mx-4 mt-2">
              <TabsTrigger value="preview">미리보기</TabsTrigger>
              <TabsTrigger value="raw">원본</TabsTrigger>
            </TabsList>
            <TabsContent value="preview" className="h-[calc(100%-60px)] overflow-auto p-4">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{document.content}</ReactMarkdown>
              </div>
            </TabsContent>
            <TabsContent value="raw" className="h-[calc(100%-60px)] overflow-auto p-4">
              <pre className="whitespace-pre-wrap text-sm font-mono">{document.content}</pre>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </Card>
  )
}