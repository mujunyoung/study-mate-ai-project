'use client'

import React, { useRef, useEffect, useState } from 'react'
import Editor, { Monaco } from '@monaco-editor/react'
import { useTheme } from 'next-themes'
import { useArtifacts } from '@/contexts/ArtifactsContext'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { 
  Settings, 
  Save, 
  Maximize2, 
  Minimize2,
  Eye,
  EyeOff,
  Code
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ArtifactsEditorProps {
  artifactId: string
  onSave?: (content: string) => void
  className?: string
}

const languageMap: Record<string, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  jsx: 'javascript',
  tsx: 'typescript',
  html: 'html',
  css: 'css',
  python: 'python',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  csharp: 'csharp',
  php: 'php',
  ruby: 'ruby',
  go: 'go',
  rust: 'rust',
  sql: 'sql',
  markdown: 'markdown',
  json: 'json',
  xml: 'xml',
  yaml: 'yaml'
}

export function ArtifactsEditor({ artifactId, onSave, className }: ArtifactsEditorProps) {
  const { theme } = useTheme()
  const { artifacts, updateArtifact } = useArtifacts()
  const artifact = artifacts.find(a => a.id === artifactId)
  const [fontSize, setFontSize] = useState(14)
  const [minimap, setMinimap] = useState(true)
  const [wordWrap, setWordWrap] = useState<'on' | 'off'>('off')
  const [showSettings, setShowSettings] = useState(false)
  const [localContent, setLocalContent] = useState(artifact?.content || '')
  const editorRef = useRef<any>(null)
  const monacoRef = useRef<Monaco | null>(null)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (artifact) {
      setLocalContent(artifact.content)
    }
  }, [artifact])

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco

    // 키보드 단축키 설정
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      handleSave()
    })

    // 자동완성 설정
    monaco.languages.registerCompletionItemProvider('javascript', {
      provideCompletionItems: (model, position, context, token) => {
        return {
          suggestions: [
            {
              label: 'console.log',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'console.log(${1:message})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Log to console',
              range: {
                startLineNumber: position.lineNumber,
                endLineNumber: position.lineNumber,
                startColumn: position.column,
                endColumn: position.column,
              }
            }
          ]
        }
      }
    })
  }

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setLocalContent(value)
      
      // 디바운싱으로 자동 저장
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
      saveTimeoutRef.current = setTimeout(() => {
        updateArtifact(artifactId, value)
      }, 500)
    }
  }

  const handleSave = () => {
    updateArtifact(artifactId, localContent)
    if (onSave) {
      onSave(localContent)
    }
  }

  if (!artifact) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        아티팩트를 찾을 수 없습니다
      </div>
    )
  }

  const editorLanguage = languageMap[artifact.language] || 'plaintext'

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* 에디터 툴바 */}
      <div className="flex items-center justify-between p-2 border-b bg-muted/50">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4" />
          <span className="text-sm font-medium">{artifact.language}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleSave}
          >
            <Save className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 설정 패널 */}
      {showSettings && (
        <div className="p-4 border-b space-y-4 bg-muted/30">
          <div className="flex items-center justify-between">
            <span className="text-sm">폰트 크기</span>
            <div className="flex items-center gap-2">
              <Slider
                value={[fontSize]}
                onValueChange={(v) => setFontSize(v[0])}
                min={10}
                max={24}
                step={1}
                className="w-32"
              />
              <span className="text-sm w-8">{fontSize}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">미니맵</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setMinimap(!minimap)}
            >
              {minimap ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">줄 바꿈</span>
            <Select value={wordWrap} onValueChange={(v: 'on' | 'off') => setWordWrap(v)}>
              <SelectTrigger className="w-24 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="on">켜기</SelectItem>
                <SelectItem value="off">끄기</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Monaco Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={editorLanguage}
          value={localContent}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize,
            minimap: { enabled: minimap },
            wordWrap,
            lineNumbers: 'on',
            rulers: [80, 120],
            renderLineHighlight: 'all',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            folding: true,
            renderWhitespace: 'selection',
            bracketPairColorization: {
              enabled: true
            },
            guides: {
              indentation: true,
              bracketPairs: true
            },
            suggest: {
              showMethods: true,
              showFunctions: true,
              showConstructors: true,
              showFields: true,
              showVariables: true,
              showClasses: true,
              showStructs: true,
              showInterfaces: true,
              showModules: true,
              showProperties: true,
              showEvents: true,
              showOperators: true,
              showUnits: true,
              showValues: true,
              showConstants: true,
              showEnums: true,
              showEnumMembers: true,
              showKeywords: true,
              showWords: true,
              showColors: true,
              showFiles: true,
              showReferences: true
            }
          }}
        />
      </div>
    </div>
  )
}