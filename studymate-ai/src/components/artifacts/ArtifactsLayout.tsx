'use client'

import React, { useState, useEffect } from 'react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { motion, AnimatePresence } from 'framer-motion'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import './artifacts.css'

interface ArtifactsLayoutProps {
  leftPanel: React.ReactNode  // 채팅 영역
  rightPanel?: React.ReactNode // Artifacts 미리보기 영역
  className?: string
}

export function ArtifactsLayout({ leftPanel, rightPanel, className }: ArtifactsLayoutProps) {
  const [isMobile, setIsMobile] = useState(false)
  const { activeArtifactId } = useArtifacts()
  const [activeTab, setActiveTab] = useState<'chat' | 'preview'>('chat')

  // 모바일 감지
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // 아티팩트가 생성되면 프리뷰 탭으로 자동 전환 (모바일)
  useEffect(() => {
    if (isMobile && activeArtifactId) {
      setActiveTab('preview')
    }
  }, [activeArtifactId, isMobile])

  // 모바일 뷰
  if (isMobile) {
    return (
      <div className={cn('h-full w-full flex flex-col', className)}>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'chat' | 'preview')} className="flex-1 flex flex-col">
          <TabsList className="w-full rounded-none border-b">
            <TabsTrigger value="chat" className="flex-1">
              채팅
            </TabsTrigger>
            <TabsTrigger 
              value="preview" 
              className="flex-1"
              disabled={!activeArtifactId}
            >
              미리보기
              {activeArtifactId && (
                <span className="ml-2 h-2 w-2 rounded-full bg-primary animate-pulse" />
              )}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="chat" className="flex-1 m-0">
            <AnimatePresence mode="wait">
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                {leftPanel}
              </motion.div>
            </AnimatePresence>
          </TabsContent>
          <TabsContent value="preview" className="flex-1 m-0">
            <AnimatePresence mode="wait">
              {activeArtifactId && rightPanel && (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="h-full"
                >
                  {rightPanel}
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // 데스크톱 뷰
  return (
    <div className={cn('h-full w-full artifacts-layout', className)}>
      {activeArtifactId && rightPanel ? (
        <PanelGroup direction="horizontal" className="h-full">
          <Panel defaultSize={60} minSize={30}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full overflow-hidden"
            >
              {leftPanel}
            </motion.div>
          </Panel>
          
          <PanelResizeHandle className="w-[11px] bg-transparent hover:bg-primary/10 transition-colors relative z-10 cursor-col-resize">
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-border -translate-x-1/2" />
          </PanelResizeHandle>
          
          <Panel defaultSize={40} minSize={30}>
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="h-full overflow-hidden bg-background border-l"
              >
                {rightPanel}
              </motion.div>
            </AnimatePresence>
          </Panel>
        </PanelGroup>
      ) : (
        // 아티팩트가 없을 때는 전체 화면 채팅
        <div className="h-full w-full">
          {leftPanel}
        </div>
      )}
    </div>
  )
}