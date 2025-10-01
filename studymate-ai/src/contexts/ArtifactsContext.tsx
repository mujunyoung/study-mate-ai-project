'use client'

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'

// Artifact 타입 정의
export interface Artifact {
  id: string
  type: 'code' | 'react' | 'html' | 'markdown' | 'svg' | 'mermaid'
  language: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
  version: number
}

// Context 타입 정의
interface ArtifactsContextType {
  artifacts: Artifact[]
  activeArtifactId: string | null
  addArtifact: (artifact: Omit<Artifact, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => void
  updateArtifact: (id: string, content: string) => void
  deleteArtifact: (id: string) => void
  setActiveArtifact: (id: string | null) => void
  getActiveArtifact: () => Artifact | null
  clearArtifacts: () => void
}

// Context 생성
const ArtifactsContext = createContext<ArtifactsContextType | undefined>(undefined)

// Provider 컴포넌트
export function ArtifactsProvider({ children }: { children: ReactNode }) {
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [activeArtifactId, setActiveArtifactId] = useState<string | null>(null)

  // 아티팩트 추가
  const addArtifact = useCallback((artifactData: Omit<Artifact, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => {
    const newArtifact: Artifact = {
      ...artifactData,
      id: `artifact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1
    }
    
    setArtifacts(prev => [...prev, newArtifact])
    setActiveArtifactId(newArtifact.id)
    
    // localStorage에 저장
    try {
      const stored = localStorage.getItem('artifacts')
      let existing = []
      if (stored && stored !== '') {
        try {
          existing = JSON.parse(stored)
        } catch (e) {
          console.warn('Invalid artifacts data in localStorage, resetting...')
          localStorage.removeItem('artifacts')
        }
      }
      localStorage.setItem('artifacts', JSON.stringify([...existing, newArtifact]))
    } catch (error) {
      console.error('Failed to save artifact to localStorage:', error)
    }
    
    return newArtifact.id
  }, [])

  // 아티팩트 업데이트
  const updateArtifact = useCallback((id: string, content: string) => {
    setArtifacts(prev => prev.map(artifact => {
      if (artifact.id === id) {
        const updated = {
          ...artifact,
          content,
          updatedAt: new Date(),
          version: artifact.version + 1
        }
        
        // localStorage 업데이트
        try {
          const stored = localStorage.getItem('artifacts')
          let existing = []
          if (stored && stored !== '') {
            try {
              existing = JSON.parse(stored)
            } catch (e) {
              console.warn('Invalid artifacts data in localStorage, resetting...')
              localStorage.removeItem('artifacts')
            }
          }
          const updatedList = existing.map((a: Artifact) => a.id === id ? updated : a)
          localStorage.setItem('artifacts', JSON.stringify(updatedList))
        } catch (error) {
          console.error('Failed to update artifact in localStorage:', error)
        }
        
        return updated
      }
      return artifact
    }))
  }, [])

  // 아티팩트 삭제
  const deleteArtifact = useCallback((id: string) => {
    setArtifacts(prev => {
      const filtered = prev.filter(artifact => artifact.id !== id)
      
      // localStorage에서도 삭제
      try {
        localStorage.setItem('artifacts', JSON.stringify(filtered))
      } catch (error) {
        console.error('Failed to delete artifact from localStorage:', error)
      }
      
      return filtered
    })
    
    // 활성 아티팩트가 삭제된 경우 null로 설정
    if (activeArtifactId === id) {
      setActiveArtifactId(null)
    }
  }, [activeArtifactId])

  // 활성 아티팩트 설정
  const setActiveArtifact = useCallback((id: string | null) => {
    setActiveArtifactId(id)
  }, [])

  // 활성 아티팩트 가져오기
  const getActiveArtifact = useCallback(() => {
    return artifacts.find(artifact => artifact.id === activeArtifactId) || null
  }, [artifacts, activeArtifactId])

  // 모든 아티팩트 삭제
  const clearArtifacts = useCallback(() => {
    setArtifacts([])
    setActiveArtifactId(null)
    
    try {
      localStorage.removeItem('artifacts')
    } catch (error) {
      console.error('Failed to clear artifacts from localStorage:', error)
    }
  }, [])

  // localStorage에서 아티팩트 복원
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('artifacts')
      if (stored && stored !== '') {
        try {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed)) {
            setArtifacts(parsed.map((a: any) => ({
              ...a,
              createdAt: new Date(a.createdAt),
              updatedAt: new Date(a.updatedAt)
            })))
          } else {
            console.warn('Invalid artifacts format in localStorage, expected array')
            localStorage.removeItem('artifacts')
          }
        } catch (parseError) {
          console.warn('Failed to parse artifacts from localStorage, clearing...', parseError)
          localStorage.removeItem('artifacts')
        }
      }
    } catch (error) {
      console.error('Failed to load artifacts from localStorage:', error)
    }
  }, [])

  const value: ArtifactsContextType = {
    artifacts,
    activeArtifactId,
    addArtifact,
    updateArtifact,
    deleteArtifact,
    setActiveArtifact,
    getActiveArtifact,
    clearArtifacts
  }

  return (
    <ArtifactsContext.Provider value={value}>
      {children}
    </ArtifactsContext.Provider>
  )
}

// Custom hook
export function useArtifacts() {
  const context = useContext(ArtifactsContext)
  if (context === undefined) {
    throw new Error('useArtifacts must be used within an ArtifactsProvider')
  }
  return context
}