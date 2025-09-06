'use client'

import type { ArtifactData } from '@/types/artifact'

interface ChartArtifactProps {
  artifact: ArtifactData
}

export default function ChartArtifact({ artifact }: ChartArtifactProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {artifact.title}
        </h3>
      </div>

      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-8 text-center">
        <div className="text-6xl mb-4">📊</div>
        <p className="text-gray-600 dark:text-gray-400">
          Chart visualization coming soon
        </p>
        <pre className="mt-4 text-left text-sm bg-white dark:bg-gray-900 p-4 rounded">
          {artifact.content}
        </pre>
      </div>
    </div>
  )
}