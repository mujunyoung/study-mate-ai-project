'use client'

import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'

interface ArtifactPortalProps {
  children: React.ReactNode
  messageId: string
  artifactId: string
}

export const ArtifactPortal: React.FC<ArtifactPortalProps> = ({
  children,
  messageId,
  artifactId,
}) => {
  const [container, setContainer] = useState<HTMLElement | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    // Create or find the artifact container within the message
    const targetId = `artifact-container-${artifactId}`
    let artifactContainer = document.getElementById(targetId)
    
    if (!artifactContainer) {
      artifactContainer = document.createElement('div')
      artifactContainer.id = targetId
      artifactContainer.className = 'artifact-render-area mt-3'
      
      const messageElement = document.getElementById(`message-${messageId}`)
      if (messageElement) {
        const existingContainer = messageElement.querySelector('.artifact-render-area')
        if (existingContainer) {
          existingContainer.remove()
        }
        messageElement.appendChild(artifactContainer)
      }
    }
    
    setContainer(artifactContainer)
    
    return () => {
      // Cleanup on unmount
      if (artifactContainer && artifactContainer.parentNode) {
        artifactContainer.parentNode.removeChild(artifactContainer)
      }
    }
  }, [messageId, artifactId])

  if (!mounted || !container) return null
  
  return createPortal(children, container)
}