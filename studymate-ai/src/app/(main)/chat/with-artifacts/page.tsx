'use client'

import { ArtifactsProvider } from '@/contexts/ArtifactsContext'
import { ArtifactsLayout } from '@/components/artifacts/ArtifactsLayout'
import { ArtifactsPanel } from '@/components/artifacts/ArtifactsPanel'
import { ChatWithArtifacts } from '@/components/chat/ChatWithArtifacts'

export default function ChatWithArtifactsPage() {
  return (
    <ArtifactsProvider>
      <div className="h-screen overflow-hidden">
        <ArtifactsLayout
          leftPanel={<ChatWithArtifacts />}
          rightPanel={<ArtifactsPanel />}
        />
      </div>
    </ArtifactsProvider>
  )
}