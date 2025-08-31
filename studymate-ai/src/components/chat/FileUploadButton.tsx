'use client'

import { useState, useRef } from 'react'
import { Upload, X, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FileProcessor } from '@/lib/files/file-processor'
import { cn } from '@/lib/utils'

interface FileUploadButtonProps {
  onFileProcessed: (content: string, fileName: string) => void
  disabled?: boolean
}

export function FileUploadButton({ onFileProcessed, disabled }: FileUploadButtonProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{
    name: string
    content: string
    type: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    
    try {
      const result = await FileProcessor.processFile(file)
      
      setUploadedFile({
        name: file.name,
        content: result.content,
        type: file.type
      })
      
      // 파일 내용을 부모 컴포넌트에 전달
      const fileContext = `📎 파일: ${file.name}\n\n${FileProcessor.summarizeContent(result.content)}`
      onFileProcessed(fileContext, file.name)
      
    } catch (error) {
      console.error('File processing error:', error)
      alert(error instanceof Error ? error.message : '파일 처리 중 오류가 발생했습니다')
    } finally {
      setIsProcessing(false)
      // 입력 초기화
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="relative">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".txt,.pdf,.doc,.docx,.md,.csv"
        onChange={handleFileSelect}
        disabled={disabled || isProcessing}
      />
      
      {uploadedFile ? (
        <Card className="p-2 flex items-center gap-2 max-w-xs">
          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="text-sm truncate flex-1">{uploadedFile.name}</span>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={removeFile}
          >
            <X className="h-3 w-3" />
          </Button>
        </Card>
      ) : (
        <Button
          variant="outline"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isProcessing}
          className={cn(
            "transition-colors",
            isProcessing && "animate-pulse"
          )}
          title="파일 업로드 (PDF, Word, 텍스트)"
        >
          {isProcessing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
        </Button>
      )}
    </div>
  )
}