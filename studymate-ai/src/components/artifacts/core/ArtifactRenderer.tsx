'use client'

import { Suspense, lazy } from 'react'
import type { ArtifactData } from '@/types/artifact'

// Dynamic imports for different artifact types
const CodeArtifact = lazy(() => import('../types/CodeArtifact'))
const ChartArtifact = lazy(() => import('../types/ChartArtifact'))
const DocumentArtifact = lazy(() => import('../types/DocumentArtifact'))
const ComponentArtifact = lazy(() => import('../types/ComponentArtifact'))

const ArtifactComponents = {
  code: CodeArtifact,
  chart: ChartArtifact,
  document: DocumentArtifact,
  webpage: ComponentArtifact,
  component: ComponentArtifact,
}

interface ArtifactRendererProps {
  artifact: ArtifactData
}

const ArtifactSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
  </div>
)

export const ArtifactRenderer: React.FC<ArtifactRendererProps> = ({ artifact }) => {
  const Component = ArtifactComponents[artifact.type]
  
  if (!Component) {
    return (
      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
        Unsupported artifact type: {artifact.type}
      </div>
    )
  }

  return (
    <div className="artifact-container p-4 mt-3 animate-fade-in">
      <Suspense fallback={<ArtifactSkeleton />}>
        <Component artifact={artifact} />
      </Suspense>
    </div>
  )
}