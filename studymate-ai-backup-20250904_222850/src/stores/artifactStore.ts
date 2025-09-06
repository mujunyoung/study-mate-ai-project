import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { ArtifactData } from '@/types/artifact'

interface ArtifactStore {
  artifacts: Map<string, ArtifactData>
  activeArtifacts: Set<string>
  activeArtifact: string | null
  
  // Actions
  addArtifact: (artifact: ArtifactData) => void
  updateArtifact: (id: string, updates: Partial<ArtifactData>) => void
  removeArtifact: (id: string) => void
  toggleActive: (id: string) => void
  setActiveArtifact: (id: string | null) => void
  clearArtifacts: () => void
  
  // Selectors
  getArtifact: (id: string) => ArtifactData | undefined
  getActiveArtifacts: () => ArtifactData[]
  isArtifactActive: (id: string) => boolean
}

export const useArtifactStore = create<ArtifactStore>()(
  subscribeWithSelector((set, get) => ({
    artifacts: new Map(),
    activeArtifacts: new Set(),
    activeArtifact: null,
    
    addArtifact: (artifact) =>
      set((state) => {
        const newArtifacts = new Map(state.artifacts)
        newArtifacts.set(artifact.id, artifact)
        return { artifacts: newArtifacts }
      }),
    
    setActiveArtifact: (id) =>
      set(() => ({ activeArtifact: id })),
    
    updateArtifact: (id, updates) =>
      set((state) => {
        const current = state.artifacts.get(id)
        if (!current) return state
        
        const newArtifacts = new Map(state.artifacts)
        newArtifacts.set(id, { ...current, ...updates, updatedAt: new Date() })
        return { artifacts: newArtifacts }
      }),
    
    removeArtifact: (id) =>
      set((state) => {
        const newArtifacts = new Map(state.artifacts)
        const newActive = new Set(state.activeArtifacts)
        newArtifacts.delete(id)
        newActive.delete(id)
        
        return {
          artifacts: newArtifacts,
          activeArtifacts: newActive,
        }
      }),
    
    toggleActive: (id) =>
      set((state) => {
        const newActive = new Set(state.activeArtifacts)
        if (newActive.has(id)) {
          newActive.delete(id)
        } else {
          // Only one artifact active at a time
          newActive.clear()
          newActive.add(id)
        }
        return { activeArtifacts: newActive }
      }),
    
    clearArtifacts: () =>
      set(() => ({
        artifacts: new Map(),
        activeArtifacts: new Set(),
      })),
    
    getArtifact: (id) => get().artifacts.get(id),
    
    getActiveArtifacts: () =>
      Array.from(get().activeArtifacts)
        .map(id => get().artifacts.get(id))
        .filter(Boolean) as ArtifactData[],
    
    isArtifactActive: (id) => get().activeArtifacts.has(id),
  }))
)