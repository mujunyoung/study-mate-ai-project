'use client'

import { useState } from 'react'
import type { ArtifactData } from '@/types/artifact'

interface ComponentArtifactProps {
  artifact: ArtifactData
}

export default function ComponentArtifact({ artifact }: ComponentArtifactProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  const renderContent = () => {
    if (artifact.type === 'webpage') {
      return (
        <iframe
          srcDoc={artifact.content}
          className="w-full h-full border-0"
          sandbox="allow-scripts"
        />
      )
    }

    // For React components, we'd need a more sophisticated rendering solution
    // This is a placeholder for now
    return (
      <div className="p-4">
        <div className="text-6xl mb-4 text-center">🎨</div>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
          Component preview coming soon
        </p>
        <pre className="text-sm bg-gray-100 dark:bg-gray-800 p-4 rounded overflow-auto">
          {artifact.content}
        </pre>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${isFullscreen ? 'fixed inset-0 z-50 bg-white dark:bg-gray-900 p-8' : ''}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {artifact.title}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => navigator.clipboard.writeText(artifact.content)}
            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Copy
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
        </div>
      </div>

      <div className={`bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 ${isFullscreen ? 'h-[calc(100%-4rem)]' : 'h-96'}`}>
        {renderContent()}
      </div>
    </div>
  )
}