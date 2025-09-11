'use client'

import React, { useState, useCallback } from 'react'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import ArtifactsToolbar from './ArtifactsToolbar'
import ArtifactsEditor from './ArtifactsEditor'
import ArtifactsPreview from './ArtifactsPreview'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { GradeLevel } from '@/lib/llm/ollama-client'
import { DocumentType } from '@/lib/llm/prompts'

interface ArtifactsPanelProps {
  className?: string
}

export function ArtifactsPanel({ className }: ArtifactsPanelProps) {
  const { activeArtifactId, artifacts, updateArtifact, setActiveArtifact } = useArtifacts()
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('preview')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [grade, setGrade] = useState<GradeLevel>('high')
  const [documentType, setDocumentType] = useState<DocumentType | 'markdown'>('markdown')
  
  const activeArtifact = artifacts.find(a => a.id === activeArtifactId)

  // Handle content changes from editor
  const handleContentChange = useCallback((content: string) => {
    if (activeArtifact) {
      updateArtifact(activeArtifact.id, content)
    }
  }, [activeArtifact, updateArtifact])

  // Handle export functionality
  const handleExport = useCallback((format: 'pptx' | 'docx' | 'pdf' | 'md') => {
    if (!activeArtifact) return
    
    const element = document.createElement('a')
    const file = new Blob([activeArtifact.content], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `${activeArtifact.title}.${format === 'md' ? 'md' : format}`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }, [activeArtifact])

  // Handle save
  const handleSave = useCallback(() => {
    // Auto-save is handled by content change, but this could trigger additional save logic
    console.log('Manual save triggered')
  }, [])

  // 아티팩트가 없으면 안내 메시지
  if (artifacts.length === 0) {
    return (
      <div className={cn(
        'h-full flex items-center justify-center text-muted-foreground',
        className
      )}>
        <div className="text-center">
          <p className="text-lg mb-2">아티팩트가 없습니다</p>
          <p className="text-sm">AI와 대화하면서 코드나 문서를 생성해보세요</p>
        </div>
      </div>
    )
  }

  // 여러 아티팩트가 있을 때 탭으로 표시
  if (artifacts.length > 1) {
    return (
      <div className={cn('h-full flex flex-col', className)}>
        <Tabs value={activeArtifactId || undefined} onValueChange={(id) => {
          setActiveArtifact(id)
        }}>
          <TabsList className="w-full justify-start rounded-none border-b px-2">
            {artifacts.map(artifact => (
              <TabsTrigger 
                key={artifact.id} 
                value={artifact.id}
                className="gap-2"
              >
                <span className="max-w-[150px] truncate">
                  {artifact.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  v{artifact.version}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        
        {activeArtifact && (
          <>
            <ArtifactsToolbar
              documentType={documentType}
              onDocumentTypeChange={setDocumentType}
              grade={grade}
              onGradeChange={setGrade}
              onExport={handleExport}
              onTogglePreview={() => setViewMode(viewMode === 'code' ? 'preview' : 'code')}
              showPreview={viewMode === 'preview'}
              hasContent={!!activeArtifact.content}
            />
            
            <div className="flex-1 overflow-hidden">
              {viewMode === 'code' ? (
                <ArtifactsEditor 
                  content={activeArtifact.content}
                  onChange={handleContentChange}
                  language={activeArtifact.language}
                  grade={grade}
                  documentType={documentType}
                  onSave={handleSave}
                />
              ) : (
                <ArtifactsPreview 
                  content={activeArtifact.content}
                  type={documentType}
                  grade={grade}
                />
              )}
            </div>
          </>
        )}
      </div>
    )
  }

  // 단일 아티팩트
  if (activeArtifact) {
    return (
      <div className={cn('h-full flex flex-col', className)}>
        <ArtifactsToolbar
          documentType={documentType}
          onDocumentTypeChange={setDocumentType}
          grade={grade}
          onGradeChange={setGrade}
          onExport={handleExport}
          onTogglePreview={() => setViewMode(viewMode === 'code' ? 'preview' : 'code')}
          showPreview={viewMode === 'preview'}
          hasContent={!!activeArtifact.content}
        />
        
        <div className="flex-1 overflow-hidden">
          {viewMode === 'code' ? (
            <ArtifactsEditor 
              content={activeArtifact.content}
              onChange={handleContentChange}
              language={activeArtifact.language}
              grade={grade}
              documentType={documentType}
              onSave={handleSave}
            />
          ) : (
            <ArtifactsPreview 
              content={activeArtifact.content}
              type={documentType}
              grade={grade}
            />
          )}
        </div>
      </div>
    )
  }

  return null
}