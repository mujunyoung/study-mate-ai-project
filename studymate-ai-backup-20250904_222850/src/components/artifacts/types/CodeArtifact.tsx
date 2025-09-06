'use client'

import { useState, useEffect } from 'react'
import type { ArtifactData } from '@/types/artifact'

interface CodeArtifactProps {
  artifact: ArtifactData
}

export default function CodeArtifact({ artifact }: CodeArtifactProps) {
  const [output, setOutput] = useState<string>('')
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const runCode = async () => {
    setIsRunning(true)
    setError(null)
    setOutput('')

    try {
      // For demo purposes - in production, use a proper sandbox service
      if (artifact.language === 'javascript') {
        // Create a safe execution context
        const result = await executeInSandbox(artifact.content)
        setOutput(String(result))
      } else {
        setOutput('Code execution for this language is not yet supported')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsRunning(false)
    }
  }

  const executeInSandbox = (code: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      try {
        // Basic sandboxing - for production, use iframe or worker
        const func = new Function('console', `
          const log = console.log;
          let output = [];
          console.log = (...args) => {
            output.push(args.join(' '));
          };
          ${code}
          console.log = log;
          return output.join('\\n');
        `)
        const result = func(console)
        resolve(result)
      } catch (error) {
        reject(error)
      }
    })
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(artifact.content)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {artifact.title}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={copyToClipboard}
            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Copy
          </button>
          {artifact.language === 'javascript' && (
            <button
              onClick={runCode}
              disabled={isRunning}
              className="px-3 py-1 text-sm bg-primary-pink-500 text-white rounded hover:bg-primary-pink-600 disabled:opacity-50"
            >
              {isRunning ? 'Running...' : 'Run'}
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
          <code>{artifact.content}</code>
        </pre>
        {artifact.language && (
          <span className="absolute top-2 right-2 text-xs text-gray-400">
            {artifact.language}
          </span>
        )}
      </div>

      {(output || error) && (
        <div className={`p-4 rounded-lg ${error ? 'bg-red-50 dark:bg-red-900/20' : 'bg-green-50 dark:bg-green-900/20'}`}>
          <h4 className={`text-sm font-semibold mb-2 ${error ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}>
            {error ? 'Error:' : 'Output:'}
          </h4>
          <pre className="text-sm whitespace-pre-wrap">
            {error || output}
          </pre>
        </div>
      )}
    </div>
  )
}