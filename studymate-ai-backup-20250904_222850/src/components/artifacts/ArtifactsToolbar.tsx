'use client'

import React, { useState } from 'react'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Copy, 
  Download, 
  Maximize2,
  Minimize2,
  ExternalLink,
  Code,
  Eye,
  Edit2,
  Check,
  X,
  MoreVertical,
  FileCode,
  FileText,
  Image,
  Trash2
} from 'lucide-react'
import { saveAs } from 'file-saver'
import { cn } from '@/lib/utils'

interface ArtifactsToolbarProps {
  artifactId: string
  viewMode: 'code' | 'preview'
  onViewModeChange: (mode: 'code' | 'preview') => void
  isFullscreen?: boolean
  onFullscreenToggle?: () => void
  className?: string
}

const typeIcons = {
  code: FileCode,
  react: FileCode,
  html: FileText,
  markdown: FileText,
  svg: Image,
  mermaid: FileText
}

const fileExtensions: Record<string, string> = {
  code: '.txt',
  react: '.jsx',
  html: '.html',
  markdown: '.md',
  svg: '.svg',
  mermaid: '.mmd',
  javascript: '.js',
  typescript: '.ts',
  python: '.py',
  java: '.java',
  css: '.css',
  component: '.jsx',
  webpage: '.html',
  document: '.md',
  chart: '.json'
}

export function ArtifactsToolbar({
  artifactId,
  viewMode,
  onViewModeChange,
  isFullscreen = false,
  onFullscreenToggle,
  className
}: ArtifactsToolbarProps) {
  const { artifacts, updateArtifact, deleteArtifact } = useArtifacts()
  const artifact = artifacts.find(a => a.id === artifactId)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editedTitle, setEditedTitle] = useState(artifact?.title || '')

  if (!artifact) return null

  const Icon = typeIcons[artifact.type] || FileCode

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(artifact.content)
      // TODO: Toast notification
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleDownload = () => {
    const extension = (artifact.language && fileExtensions[artifact.language]) || 
                      fileExtensions[artifact.type] || 
                      '.txt'
    const blob = new Blob([artifact.content], { type: 'text/plain;charset=utf-8' })
    saveAs(blob, `${artifact.title}${extension}`)
  }

  const handleOpenInNewTab = () => {
    const newWindow = window.open('', '_blank')
    if (newWindow) {
      if (artifact.type === 'html') {
        newWindow.document.write(artifact.content)
      } else {
        newWindow.document.write(`
          <html>
            <head>
              <title>${artifact.title}</title>
              <style>
                body { 
                  font-family: monospace; 
                  padding: 20px;
                  background: #1e1e1e;
                  color: #d4d4d4;
                }
                pre { 
                  white-space: pre-wrap; 
                  word-wrap: break-word;
                }
              </style>
            </head>
            <body>
              <pre>${artifact.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
            </body>
          </html>
        `)
      }
      newWindow.document.close()
    }
  }

  const handleTitleSave = () => {
    // Title update logic would go here
    setIsEditingTitle(false)
  }

  return (
    <TooltipProvider>
      <div className={cn(
        'flex items-center justify-between px-4 py-2 border-b bg-background',
        className
      )}>
        {/* 왼쪽: 아티팩트 정보 */}
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-muted-foreground" />
          
          {isEditingTitle ? (
            <div className="flex items-center gap-2">
              <Input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="h-7 px-2"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleSave()
                  if (e.key === 'Escape') setIsEditingTitle(false)
                }}
              />
              <Button size="sm" variant="ghost" onClick={handleTitleSave}>
                <Check className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setIsEditingTitle(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-sm">{artifact.title}</h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditedTitle(artifact.title)
                  setIsEditingTitle(true)
                }}
              >
                <Edit2 className="w-3 h-3" />
              </Button>
              <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded">
                v{artifact.version}
              </span>
            </div>
          )}
        </div>

        {/* 오른쪽: 액션 버튼들 */}
        <div className="flex items-center gap-1">
          {/* 뷰 모드 전환 */}
          {artifact.type === 'react' || artifact.type === 'html' ? (
            <div className="flex items-center border rounded-md mr-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant={viewMode === 'code' ? 'secondary' : 'ghost'}
                    onClick={() => onViewModeChange('code')}
                    className="rounded-r-none"
                  >
                    <Code className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>코드 보기</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant={viewMode === 'preview' ? 'secondary' : 'ghost'}
                    onClick={() => onViewModeChange('preview')}
                    className="rounded-l-none"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>미리보기</p>
                </TooltipContent>
              </Tooltip>
            </div>
          ) : null}

          {/* 복사 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" variant="ghost" onClick={handleCopy}>
                <Copy className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>복사 (Ctrl+C)</p>
            </TooltipContent>
          </Tooltip>

          {/* 다운로드 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" variant="ghost" onClick={handleDownload}>
                <Download className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>다운로드</p>
            </TooltipContent>
          </Tooltip>

          {/* 새 탭에서 열기 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" variant="ghost" onClick={handleOpenInNewTab}>
                <ExternalLink className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>새 탭에서 열기</p>
            </TooltipContent>
          </Tooltip>

          {/* 전체화면 */}
          {onFullscreenToggle && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" variant="ghost" onClick={onFullscreenToggle}>
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isFullscreen ? '전체화면 종료' : '전체화면'}</p>
              </TooltipContent>
            </Tooltip>
          )}

          {/* 더보기 메뉴 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="ghost">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => deleteArtifact(artifactId)}>
                <Trash2 className="w-4 h-4 mr-2" />
                삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </TooltipProvider>
  )
}