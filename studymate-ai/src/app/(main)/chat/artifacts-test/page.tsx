'use client'

import { useState } from 'react'
import { ChatMessage } from '@/components/chat/ChatMessage'
import { useArtifactStore } from '@/stores/artifactStore'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import type { ArtifactData } from '@/types/artifact'

// Sample messages with artifacts for testing
const sampleMessages = [
  {
    id: 'msg-1',
    role: 'user' as const,
    content: 'React로 간단한 카운터 컴포넌트를 만들어줘',
    timestamp: new Date(),
  },
  {
    id: 'msg-2',
    role: 'assistant' as const,
    content: '네, React로 간단한 카운터 컴포넌트를 만들어드리겠습니다. 증가, 감소, 리셋 기능을 포함한 카운터입니다.',
    artifacts: [
      {
        id: 'artifact-1',
        type: 'code' as const,
        title: 'React Counter Component',
        content: `import React, { useState } from 'react';

const Counter = () => {
  const [count, setCount] = useState(0);

  const increment = () => setCount(count + 1);
  const decrement = () => setCount(count - 1);
  const reset = () => setCount(0);

  return (
    <div className="counter">
      <h2>Counter: {count}</h2>
      <div className="button-group">
        <button onClick={increment}>+1</button>
        <button onClick={decrement}>-1</button>
        <button onClick={reset}>Reset</button>
      </div>
    </div>
  );
};

export default Counter;`,
        language: 'javascript',
        createdAt: new Date(),
        updatedAt: new Date(),
        messageId: 'msg-2',
      },
    ],
    timestamp: new Date(),
  },
  {
    id: 'msg-3',
    role: 'user' as const,
    content: 'HTML로 간단한 포트폴리오 페이지를 만들어줘',
    timestamp: new Date(),
  },
  {
    id: 'msg-4',
    role: 'assistant' as const,
    content: '개인 포트폴리오 웹페이지를 HTML로 작성해드렸습니다. 반응형 디자인과 깔끔한 레이아웃을 포함했습니다.',
    artifacts: [
      {
        id: 'artifact-2',
        type: 'webpage' as const,
        title: 'Portfolio Website',
        content: `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Portfolio</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
        }
        header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 2rem;
            text-align: center;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
        }
        .section {
            margin-bottom: 3rem;
        }
        .projects {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
        }
        .project-card {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 1.5rem;
            transition: transform 0.3s;
        }
        .project-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>
    <header>
        <h1>홍길동의 포트폴리오</h1>
        <p>프론트엔드 개발자</p>
    </header>
    
    <div class="container">
        <section class="section">
            <h2>About Me</h2>
            <p>안녕하세요! 저는 사용자 경험을 중요시하는 프론트엔드 개발자입니다.</p>
        </section>
        
        <section class="section">
            <h2>Projects</h2>
            <div class="projects">
                <div class="project-card">
                    <h3>프로젝트 1</h3>
                    <p>React와 TypeScript를 사용한 웹 애플리케이션</p>
                </div>
                <div class="project-card">
                    <h3>프로젝트 2</h3>
                    <p>Next.js를 활용한 블로그 플랫폼</p>
                </div>
                <div class="project-card">
                    <h3>프로젝트 3</h3>
                    <p>Vue.js 기반 대시보드 시스템</p>
                </div>
            </div>
        </section>
    </div>
</body>
</html>`,
        createdAt: new Date(),
        updatedAt: new Date(),
        messageId: 'msg-4',
      },
    ],
    timestamp: new Date(),
  },
]

export default function ArtifactsTestPage() {
  const { addArtifact } = useArtifactStore()
  const [messages, setMessages] = useState(sampleMessages)

  // Initialize artifacts in the store
  useState(() => {
    messages.forEach(msg => {
      if (msg.artifacts) {
        msg.artifacts.forEach(artifact => {
          addArtifact(artifact)
        })
      }
    })
  })

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white dark:bg-black">
        {/* Header */}
        <div className="border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
              Claude Style Artifacts Test
            </h1>
            <ThemeToggle />
          </div>
        </div>

        {/* Chat Area */}
        <div className="max-w-4xl mx-auto p-4">
          <div className="space-y-4">
            {messages.map(message => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}