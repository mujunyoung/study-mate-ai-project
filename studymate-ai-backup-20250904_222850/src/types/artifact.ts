export interface ArtifactData {
  id: string
  type: 'code' | 'chart' | 'document' | 'webpage' | 'component'
  title: string
  content: string
  language?: string
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  messageId?: string  // Made optional since artifacts can be created without message context
  isActive?: boolean
  requiresSandbox?: boolean
}

export interface ArtifactState {
  artifacts: Map<string, ArtifactData>
  activeArtifacts: Set<string>
  artifactHistory: Map<string, ArtifactData[]>
}

export interface ArtifactActions {
  createArtifact: (artifact: ArtifactData) => void
  updateArtifact: (id: string, updates: Partial<ArtifactData>) => void
  toggleArtifact: (id: string) => void
  removeArtifact: (id: string) => void
  executeArtifact: (id: string) => Promise<any>
}