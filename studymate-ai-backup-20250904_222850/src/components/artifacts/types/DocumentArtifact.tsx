'use client'

import type { ArtifactData } from '@/types/artifact'

interface DocumentArtifactProps {
  artifact: ArtifactData
}

export default function DocumentArtifact({ artifact }: DocumentArtifactProps) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(artifact.content)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {artifact.title}
        </h3>
        <button
          onClick={copyToClipboard}
          className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          Copy
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <pre className="whitespace-pre-wrap font-sans">{artifact.content}</pre>
        </div>
      </div>
    </div>
  )
}