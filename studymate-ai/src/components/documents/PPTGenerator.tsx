"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GradeSelector } from '@/components/ui/GradeSelector'
import { Download, Presentation, Loader2, Sparkles } from 'lucide-react'
import { GradeLevel } from '@/types'
import { AIModelManager } from '@/lib/api/ai-models'
import { getDocumentPrompt } from '@/lib/prompts/grade-prompts'

export function PPTGenerator() {
  const [topic, setTopic] = useState('')
  const [requirements, setRequirements] = useState('')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('high')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState('')
  const [pptData, setPptData] = useState<{ data: string; filename: string } | null>(null)

  const generateContent = async () => {
    if (!topic) return
    
    setIsGenerating(true)
    setGeneratedContent('')
    setPptData(null)
    
    try {
      const aiManager = new AIModelManager('claude', gradeLevel)
      const prompt = getDocumentPrompt('ppt', gradeLevel, topic, requirements)
      
      const content = await aiManager.sendMessage(
        [{ 
          id: '1', 
          conversation_id: '', 
          role: 'user', 
          content: prompt, 
          created_at: new Date().toISOString() 
        }],
        {
          stream: false,
          userId: 'ppt-generator'
        }
      )
      
      if (content) {
        setGeneratedContent(content)
        
        // Generate PPT using API
        const response = await fetch('/api/ppt/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: topic,
            content: content,
            gradeLevel: gradeLevel
          })
        })
        
        const result = await response.json()
        
        if (result.success) {
          setPptData({
            data: result.data,
            filename: result.filename
          })
        }
      }
    } catch (error) {
      console.error('Error generating PPT:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadPPT = () => {
    if (!pptData) return
    
    // Convert base64 to blob
    const byteCharacters = atob(pptData.data)
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' })
    
    // Download
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = pptData.filename
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <div className="flex items-center gap-2">
            <Presentation className="h-5 w-5" />
            PPT 프레젠테이션 생성
          </div>
        </CardTitle>
        <CardDescription>
          학습 주제를 입력하면 AI가 프레젠테이션을 만들어드립니다
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="topic">발표 주제</Label>
          <Input
            id="topic"
            placeholder="예: 한국의 역사, 과학 실험, 수학 공식"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="requirements">추가 요구사항</Label>
          <Textarea
            id="requirements"
            placeholder="슬라이드 수, 포함할 내용, 스타일 등을 자유롭게 입력하세요"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            rows={3}
          />
        </div>
        
        <GradeSelector
          value={gradeLevel}
          onChange={setGradeLevel}
          label="학년 수준"
        />
        
        <Button
          onClick={generateContent}
          disabled={!topic || isGenerating}
          className="w-full"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              생성 중...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              PPT 생성하기
            </>
          )}
        </Button>
        
        {generatedContent && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold mb-2">생성된 내용:</h4>
            <pre className="whitespace-pre-wrap text-sm">{generatedContent}</pre>
            
            {pptData && (
              <Button
                onClick={downloadPPT}
                className="mt-4"
                variant="outline"
              >
                <Download className="mr-2 h-4 w-4" />
                PPT 다운로드
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}