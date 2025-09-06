'use client'

import { useState } from 'react'
import { useArtifactStore } from '@/stores/artifactStore'
import type { ArtifactData } from '@/types/artifact'

interface ArtifactButtonProps {
  artifact: ArtifactData
  messageId: string
}

const artifactIcons = {
  code: '🔧',
  chart: '📊',
  document: '📄',
  webpage: '🌐',
  component: '🎨',
}

export const ArtifactButton: React.FC<ArtifactButtonProps> = ({
  artifact,
  messageId,
}) => {
  const { toggleActive, isArtifactActive } = useArtifactStore()
  const [isLoading, setIsLoading] = useState(false)
  const isActive = isArtifactActive(artifact.id)

  const handleClick = async () => {
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 300)) // Smooth transition
      toggleActive(artifact.id)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={`
        inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all
        ${isActive 
          ? 'bg-primary-pink-500 text-white shadow-lg scale-105' 
          : 'bg-primary-pink-100 dark:bg-primary-pink-900/30 text-primary-pink-700 dark:text-primary-pink-300 hover:bg-primary-pink-200 dark:hover:bg-primary-pink-900/50'
        }
        focus:outline-none focus:ring-2 focus:ring-primary-pink-500 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
    >
      <span className="text-base">{artifactIcons[artifact.type]}</span>
      <span>{artifact.title}</span>
      {isActive && (
        <span className="ml-1 text-xs opacity-80">▼</span>
      )}
    </button>
  )
}