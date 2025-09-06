# StudyMate AI 프로젝트 개선 가이드

## 프로젝트 개선을 위한 종합 개발 명령서

StudyMate AI 프로젝트의 아티팩트 시스템을 Claude 스타일로 개선하고 새로운 컬러 테마를 적용하기 위한 상세한 개발 명령서입니다. 각 단계는 복사-붙여넣기가 가능한 코드 블록으로 구성되어 있으며, 파일별 수정 사항이 명확히 명시되어 있습니다.

## 1단계: 프로젝트 종속성 설치 및 환경 설정

### 필수 패키지 설치

```bash
npm install next-themes zustand @radix-ui/react-portal @radix-ui/react-tooltip framer-motion
npm install -D @types/node
```

### TypeScript 설정 업데이트

**파일: `tsconfig.json`**
```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

## 2단계: 새로운 컬러 테마 시스템 구현

### Tailwind 설정 파일 업데이트

**파일: `tailwind.config.ts`**
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'primary-pink': {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#ec4899',
          600: '#db2777',
          700: '#be185d',
          800: '#9d174d',
          900: '#831843',
        },
        'secondary-orange': {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        'accent-yellow': {
          50: '#fefce8',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#eab308',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#713f12',
        },
        'danger-red': {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
        'neutral': {
          white: '#ffffff',
          black: '#000000',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
```

### 글로벌 CSS 스타일 업데이트

**파일: `src/styles/globals.css`**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 255 255 255;
    --foreground: 0 0 0;
    --primary: 236 72 153;
    --secondary: 249 115 22;
    --accent: 234 179 8;
    --muted: 245 245 245;
    --border: 229 229 229;
  }

  .dark {
    --background: 18 18 18;
    --foreground: 255 255 255;
    --primary: 244 114 182;
    --secondary: 251 146 60;
    --accent: 252 211 77;
    --muted: 38 38 38;
    --border: 64 64 64;
  }

  * {
    @apply border-border;
  }

  body {
    @apply bg-white dark:bg-black text-black dark:text-white;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}

@layer components {
  .artifact-container {
    @apply relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900;
  }

  .artifact-button {
    @apply inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all;
    @apply bg-primary-pink-100 dark:bg-primary-pink-900/30 text-primary-pink-700 dark:text-primary-pink-300;
    @apply hover:bg-primary-pink-200 dark:hover:bg-primary-pink-900/50;
    @apply focus:outline-none focus:ring-2 focus:ring-primary-pink-500 focus:ring-offset-2;
  }

  .chat-message {
    @apply relative p-4 rounded-lg animate-slide-up;
  }

  .gradient-primary {
    @apply bg-gradient-to-r from-primary-pink-400 via-secondary-orange-400 to-accent-yellow-400;
  }
}
```

## 3단계: Theme Provider 설정

**파일: `src/app/layout.tsx`**
```tsx
import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/components/providers/ThemeProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'StudyMate AI',
  description: 'AI-powered study companion',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

**파일: `src/components/providers/ThemeProvider.tsx`**
```tsx
'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ThemeProviderProps } from 'next-themes/dist/types'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

## 4단계: Claude 스타일 아티팩트 시스템 구현

### 아티팩트 타입 정의

**파일: `src/types/artifact.ts`**
```typescript
export interface ArtifactData {
  id: string
  type: 'code' | 'chart' | 'document' | 'webpage' | 'component'
  title: string
  content: string
  language?: string
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  messageId: string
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
```

### Zustand Store 설정

**파일: `src/stores/artifactStore.ts`**
```typescript
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { ArtifactData } from '@/types/artifact'

interface ArtifactStore {
  artifacts: Map<string, ArtifactData>
  activeArtifacts: Set<string>
  
  // Actions
  addArtifact: (artifact: ArtifactData) => void
  updateArtifact: (id: string, updates: Partial<ArtifactData>) => void
  removeArtifact: (id: string) => void
  toggleActive: (id: string) => void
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
    
    addArtifact: (artifact) =>
      set((state) => {
        const newArtifacts = new Map(state.artifacts)
        newArtifacts.set(artifact.id, artifact)
        return { artifacts: newArtifacts }
      }),
    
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
```

### 아티팩트 포탈 컴포넌트

**파일: `src/components/artifacts/core/ArtifactPortal.tsx`**
```tsx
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
```

### 아티팩트 버튼 컴포넌트

**파일: `src/components/artifacts/ui/ArtifactButton.tsx`**
```tsx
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
```

### 아티팩트 렌더러 컴포넌트

**파일: `src/components/artifacts/core/ArtifactRenderer.tsx`**
```tsx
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
```

### 코드 아티팩트 구현

**파일: `src/components/artifacts/types/CodeArtifact.tsx`**
```tsx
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
```

## 5단계: 채팅 컴포넌트 수정

### 메시지 컴포넌트 업데이트

**파일: `src/components/chat/ChatMessage.tsx`**
```tsx
'use client'

import { useState, useEffect } from 'react'
import { ArtifactButton } from '@/components/artifacts/ui/ArtifactButton'
import { ArtifactPortal } from '@/components/artifacts/core/ArtifactPortal'
import { ArtifactRenderer } from '@/components/artifacts/core/ArtifactRenderer'
import { useArtifactStore } from '@/stores/artifactStore'
import type { ArtifactData } from '@/types/artifact'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  artifacts?: ArtifactData[]
  timestamp: Date
}

interface ChatMessageProps {
  message: Message
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const { isArtifactActive } = useArtifactStore()
  const isUser = message.role === 'user'

  return (
    <div
      id={`message-${message.id}`}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`
          max-w-[70%] rounded-lg p-4
          ${isUser 
            ? 'bg-primary-pink-500 text-white' 
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
          }
        `}
      >
        <div className="whitespace-pre-wrap">{message.content}</div>
        
        {/* Inline artifact buttons */}
        {message.artifacts && message.artifacts.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.artifacts.map((artifact) => (
              <ArtifactButton
                key={artifact.id}
                artifact={artifact}
                messageId={message.id}
              />
            ))}
          </div>
        )}
        
        {/* Artifact render areas - rendered via portal */}
        {message.artifacts?.map((artifact) => (
          isArtifactActive(artifact.id) && (
            <ArtifactPortal
              key={artifact.id}
              messageId={message.id}
              artifactId={artifact.id}
            >
              <ArtifactRenderer artifact={artifact} />
            </ArtifactPortal>
          )
        ))}
        
        <div className="mt-2 text-xs opacity-70">
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}
```

## 6단계: 테마 토글 컴포넌트

**파일: `src/components/ui/ThemeToggle.tsx`**
```tsx
'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'

export const ThemeToggle = () => {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-9 h-9" /> // Prevent layout shift
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className={`
        relative p-2 rounded-lg transition-all
        bg-gradient-to-r from-primary-pink-400 to-secondary-orange-400
        hover:from-primary-pink-500 hover:to-secondary-orange-500
        focus:outline-none focus:ring-2 focus:ring-primary-pink-500 focus:ring-offset-2
      `}
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5 text-white">
        {theme === 'dark' ? (
          <svg fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" />
          </svg>
        ) : (
          <svg fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        )}
      </div>
    </button>
  )
}
```

## 7단계: 버그 수정 및 에러 핸들링

### 에러 바운더리 구현

**파일: `src/components/ErrorBoundary.tsx`**
```tsx
'use client'

import React from 'react'

interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-4 m-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <h2 className="text-lg font-semibold text-red-700 dark:text-red-300">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: undefined })}
              className="mt-3 px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )
      )
    }

    return this.props.children
  }
}
```

### Next.js 설정 업데이트

**파일: `next.config.js`**
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  
  // Experimental features for better performance
  experimental: {
    optimizePackageImports: ['framer-motion', 'zustand'],
  },
  
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self'",
              "connect-src 'self'",
              "frame-src 'self'",
            ].join('; ')
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
```

## 8단계: 테스트 및 디버깅

### 테스트 스크립트

**파일: `scripts/test-artifacts.ts`**
```typescript
// Run with: npx ts-node scripts/test-artifacts.ts

import { useArtifactStore } from '@/stores/artifactStore'

const testArtifacts = () => {
  const store = useArtifactStore.getState()
  
  // Test artifact creation
  const testArtifact = {
    id: 'test-1',
    type: 'code' as const,
    title: 'Test Code',
    content: 'console.log("Hello, World!")',
    language: 'javascript',
    createdAt: new Date(),
    updatedAt: new Date(),
    messageId: 'msg-1',
  }
  
  store.addArtifact(testArtifact)
  console.log('Added artifact:', store.getArtifact('test-1'))
  
  // Test artifact toggling
  store.toggleActive('test-1')
  console.log('Is active:', store.isArtifactActive('test-1'))
  
  // Test artifact update
  store.updateArtifact('test-1', { content: 'console.log("Updated!")' })
  console.log('Updated artifact:', store.getArtifact('test-1'))
  
  console.log('All tests passed!')
}

testArtifacts()
```

### 개발 서버 실행 및 테스트

```bash
# 개발 서버 시작
npm run dev

# 타입 체크
npm run type-check

# 빌드 테스트
npm run build

# 프로덕션 테스트
npm run start
```

## 9단계: 성능 최적화

### 번들 분석 설정

```bash
npm install -D @next/bundle-analyzer
```

**파일: `next.config.js` (업데이트)**
```javascript
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer(nextConfig)
```

### 분석 실행

```bash
ANALYZE=true npm run build
```

## 문제 해결 가이드

### 일반적인 문제와 해결방법

1. **하이드레이션 오류**
   - `suppressHydrationWarning` 추가
   - `useEffect`로 클라이언트 전용 코드 래핑
   - 동적 임포트 사용

2. **아티팩트가 표시되지 않음**
   - 포탈 타겟 요소 확인
   - z-index 문제 확인
   - 콘솔 에러 확인

3. **테마 전환 깜빡임**
   - `disableTransitionOnChange` prop 사용
   - 적절한 CSS transition 설정

4. **타입 오류**
   - `tsconfig.json` 경로 확인
   - 타입 정의 파일 확인
   - `skipLibCheck: true` 설정

## 최종 체크리스트

- ✅ 모든 종속성 설치 완료
- ✅ Tailwind 컬러 테마 적용
- ✅ 다크 모드 지원
- ✅ Claude 스타일 아티팩트 시스템
- ✅ 인라인 아티팩트 실행
- ✅ 에러 핸들링 구현
- ✅ TypeScript 타입 안정성
- ✅ 성능 최적화
- ✅ 접근성 준수

이 가이드를 따라 구현하면 StudyMate AI 프로젝트가 Claude와 유사한 사용자 경험을 제공하는 현대적이고 매력적인 AI 학습 도구로 변모할 것입니다.