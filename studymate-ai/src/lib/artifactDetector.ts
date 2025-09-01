import { Artifact } from '@/contexts/ArtifactsContext'

// 언어 감지 매핑
const languagePatterns: Record<string, RegExp[]> = {
  javascript: [
    /\b(const|let|var|function|class|import|export|require)\b/,
    /\b(console\.log|document\.|window\.)/,
    /\b(async|await|Promise|then|catch)\b/
  ],
  typescript: [
    /\b(interface|type|enum|namespace|declare)\b/,
    /:\s*(string|number|boolean|any|void|unknown)/,
    /\b(public|private|protected|readonly)\b/
  ],
  python: [
    /\b(def|class|import|from|if __name__|print)\b/,
    /\b(self|lambda|yield|with|as)\b/,
    /#.*$/m
  ],
  java: [
    /\b(public|private|protected|class|interface|extends|implements)\b/,
    /\b(static|final|void|new|this|super)\b/,
    /System\.out\.print/
  ],
  html: [
    /<\!DOCTYPE html>/i,
    /<(html|head|body|div|span|p|a|img|script|style)/i,
    /<\/(html|head|body|div|span|p|a|img|script|style)>/i
  ],
  css: [
    /[.#][\w-]+\s*{/,
    /\b(color|background|margin|padding|font|display|position):/,
    /@media|@import|@keyframes/
  ],
  sql: [
    /\b(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER)\b/i,
    /\b(TABLE|DATABASE|INDEX|VIEW|PROCEDURE)\b/i,
    /\b(JOIN|INNER|LEFT|RIGHT|OUTER|ON)\b/i
  ],
  markdown: [
    /^#{1,6}\s+/m,
    /^\*\s+|\-\s+|\d+\.\s+/m,
    /\[.*?\]\(.*?\)/,
    /```[\s\S]*?```/
  ],
  react: [
    /\b(import\s+React|from\s+['"]react['"])/,
    /\b(useState|useEffect|useCallback|useMemo|useRef)\b/,
    /<[A-Z]\w*[\s/>]/,
    /\b(props|state|setState)\b/
  ],
  svg: [
    /<svg[\s>]/i,
    /<(path|circle|rect|line|polygon|polyline|ellipse|text|g)[\s/>]/i,
    /\bd="[^"]*"/
  ]
}

// 코드 블록 파싱 정규식
const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
const inlineCodeRegex = /`([^`]+)`/g

/**
 * 언어 감지 함수
 */
export function detectLanguage(code: string): string {
  let maxScore = 0
  let detectedLanguage = 'plaintext'

  for (const [language, patterns] of Object.entries(languagePatterns)) {
    let score = 0
    for (const pattern of patterns) {
      if (pattern.test(code)) {
        score++
      }
    }
    if (score > maxScore) {
      maxScore = score
      detectedLanguage = language
    }
  }

  return detectedLanguage
}

/**
 * 아티팩트 타입 결정
 */
function determineArtifactType(content: string, language: string): Artifact['type'] {
  // React 컴포넌트 체크
  if (language === 'react' || (language === 'javascript' && /\b(React|jsx|tsx)\b/.test(content))) {
    return 'react'
  }
  
  // HTML 체크
  if (language === 'html' || /<\!DOCTYPE html>/i.test(content)) {
    return 'html'
  }
  
  // Markdown 체크
  if (language === 'markdown' || /^#{1,6}\s+/m.test(content)) {
    return 'markdown'
  }
  
  // SVG 체크
  if (language === 'svg' || /<svg[\s>]/i.test(content)) {
    return 'svg'
  }
  
  // Mermaid 다이어그램 체크
  if (content.includes('graph') || content.includes('sequenceDiagram') || content.includes('classDiagram')) {
    return 'mermaid'
  }
  
  return 'code'
}

/**
 * 제목 자동 생성
 */
function generateTitle(content: string, language: string, index: number): string {
  // React 컴포넌트명 추출
  const componentMatch = content.match(/(?:function|const|class)\s+([A-Z]\w+)/);
  if (componentMatch) {
    return componentMatch[1]
  }
  
  // HTML title 태그 추출
  const titleMatch = content.match(/<title>(.*?)<\/title>/i)
  if (titleMatch) {
    return titleMatch[1]
  }
  
  // Markdown 첫 번째 헤딩 추출
  const headingMatch = content.match(/^#{1,6}\s+(.+)$/m)
  if (headingMatch) {
    return headingMatch[1]
  }
  
  // 첫 번째 줄에서 제목 추측
  const firstLine = content.split('\n')[0]
  if (firstLine && firstLine.length < 50) {
    return firstLine.replace(/[^a-zA-Z0-9\s]/g, '').trim()
  }
  
  return `${language} 코드 ${index + 1}`
}

/**
 * 아티팩트 생성 여부 판단
 */
export function shouldCreateArtifact(content: string): boolean {
  // 코드 블록이 있는지 확인
  const hasCodeBlock = codeBlockRegex.test(content)
  if (!hasCodeBlock) return false
  
  // 코드 블록 내용 추출
  codeBlockRegex.lastIndex = 0
  const match = codeBlockRegex.exec(content)
  if (!match) return false
  
  const codeContent = match[2]
  
  // 최소 줄 수 체크 (20줄 이상)
  const lineCount = codeContent.split('\n').length
  if (lineCount < 20) return false
  
  // 특정 패턴이 있는 경우 무조건 생성
  if (
    /\b(function|class|interface|component)\b/i.test(codeContent) ||
    /<\!DOCTYPE html>/i.test(codeContent) ||
    /<svg[\s>]/i.test(codeContent) ||
    /^#{1,6}\s+/m.test(codeContent)
  ) {
    return true
  }
  
  return lineCount >= 20
}

/**
 * AI 응답에서 아티팩트 추출
 */
export function extractArtifacts(content: string): Omit<Artifact, 'id' | 'createdAt' | 'updatedAt' | 'version'>[] {
  const artifacts: Omit<Artifact, 'id' | 'createdAt' | 'updatedAt' | 'version'>[] = []
  let match
  let index = 0
  
  // 코드 블록 찾기
  codeBlockRegex.lastIndex = 0
  while ((match = codeBlockRegex.exec(content)) !== null) {
    const specifiedLanguage = match[1] || ''
    const codeContent = match[2]
    
    // 최소 줄 수 체크
    const lineCount = codeContent.split('\n').length
    if (lineCount < 5) continue // 5줄 미만은 무시 (20줄은 너무 엄격할 수 있음)
    
    // 언어 감지
    const detectedLanguage = specifiedLanguage || detectLanguage(codeContent)
    
    // 아티팩트 타입 결정
    const type = determineArtifactType(codeContent, detectedLanguage)
    
    // 제목 생성
    const title = generateTitle(codeContent, detectedLanguage, index)
    
    artifacts.push({
      type,
      language: detectedLanguage,
      title,
      content: codeContent
    })
    
    index++
  }
  
  return artifacts
}

/**
 * 메시지에서 아티팩트 참조 표시
 */
export function markArtifactReferences(message: string, artifacts: Artifact[]): string {
  let markedMessage = message
  
  artifacts.forEach(artifact => {
    // 아티팩트 제목이나 파일명이 언급된 경우 하이라이트
    const titleRegex = new RegExp(`\\b${artifact.title}\\b`, 'gi')
    markedMessage = markedMessage.replace(
      titleRegex,
      `<span class="artifact-reference" data-artifact-id="${artifact.id}">${artifact.title}</span>`
    )
  })
  
  return markedMessage
}