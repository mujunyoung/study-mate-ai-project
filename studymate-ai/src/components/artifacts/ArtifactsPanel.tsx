'use client'

import React, { useState } from 'react'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import { ArtifactsToolbar } from './ArtifactsToolbar'
import { ArtifactsEditor } from './ArtifactsEditor'
import { ArtifactsPreview } from './ArtifactsPreview'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

interface ArtifactsPanelProps {
  className?: string
}

export function ArtifactsPanel({ className }: ArtifactsPanelProps) {
  const { activeArtifactId, artifacts } = useArtifacts()
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('preview')
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  const activeArtifact = artifacts.find(a => a.id === activeArtifactId)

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
          const { setActiveArtifact } = useArtifacts()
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
              artifactId={activeArtifact.id}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              isFullscreen={isFullscreen}
              onFullscreenToggle={() => setIsFullscreen(!isFullscreen)}
            />
            
            <div className="flex-1 overflow-hidden">
              {viewMode === 'code' ? (
                <ArtifactsEditor artifactId={activeArtifact.id} />
              ) : (
                <ArtifactsPreview artifactId={activeArtifact.id} />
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
          artifactId={activeArtifact.id}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          isFullscreen={isFullscreen}
          onFullscreenToggle={() => setIsFullscreen(!isFullscreen)}
        />
        
        <div className="flex-1 overflow-hidden">
          {viewMode === 'code' ? (
            <ArtifactsEditor artifactId={activeArtifact.id} />
          ) : (
            <ArtifactsPreview artifactId={activeArtifact.id} />
          )}
        </div>
      </div>
    )
  }

  return null
}