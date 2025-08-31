"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GradeSelector } from '@/components/ui/GradeSelector'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Copy, Mail, Loader2, Sparkles } from 'lucide-react'
import { GradeLevel } from '@/types'
import { AIModelManager } from '@/lib/api/ai-models'
import { getDocumentPrompt } from '@/lib/prompts/grade-prompts'

type LetterType = 'formal' | 'informal' | 'business' | 'application'

export function LetterGenerator() {
  const [purpose, setPurpose] = useState('')
  const [recipient, setRecipient] = useState('')
  const [letterType, setLetterType] = useState<LetterType>('formal')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('high')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedLetter, setGeneratedLetter] = useState('')

  const letterTypeLabels = {
    formal: '공식 편지',
    informal: '비공식 편지',
    business: '비즈니스 편지',
    application: '지원서/자기소개서'
  }

  const generateLetter = async () => {
    if (!purpose) return
    
    setIsGenerating(true)
    setGeneratedLetter('')
    
    try {
      const aiManager = new AIModelManager('claude', gradeLevel)
      const requirements = `편지 유형: ${letterTypeLabels[letterType]}, 받는 사람: ${recipient || '일반'}`
      const prompt = getDocumentPrompt('letter', gradeLevel, purpose, requirements)
      
      const content = await aiManager.sendMessage(
        [{ 
          id: '1', 
          conversation_id: '', 
          role: 'user', 
          content: prompt, 
          created_at: new Date().toISOString() 
        }],
        {
          stream: false
        }
      )
      
      if (content) {
        setGeneratedLetter(content)
      }
    } catch (error) {
      console.error('Error generating letter:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLetter)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            편지 생성기
          </CardTitle>
          <CardDescription>
            상황에 맞는 편지를 AI가 작성해드립니다
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="purpose">편지 목적</Label>
            <Textarea
              id="purpose"
              placeholder="예: 선생님께 감사 인사 전하기, 친구에게 축하 메시지 보내기"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              rows={2}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="recipient">받는 사람 (선택)</Label>
            <Input
              id="recipient"
              placeholder="예: 담임 선생님, 친구, 교수님"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label>편지 유형</Label>
            <Select value={letterType} onValueChange={(value: LetterType) => setLetterType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="formal">공식 편지</SelectItem>
                <SelectItem value="informal">비공식 편지</SelectItem>
                <SelectItem value="business">비즈니스 편지</SelectItem>
                <SelectItem value="application">지원서/자기소개서</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>학년 수준</Label>
            <GradeSelector value={gradeLevel} onValueChange={setGradeLevel} />
          </div>
          
          <Button
            onClick={generateLetter}
            disabled={!purpose || isGenerating}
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
                편지 생성하기
              </>
            )}
          </Button>
        </CardContent>
      </Card>
      
      {generatedLetter && (
        <Card>
          <CardHeader>
            <CardTitle>생성된 편지</CardTitle>
            <CardDescription>
              AI가 작성한 편지를 확인하고 복사하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-lg max-h-96 overflow-y-auto">
              {generatedLetter}
            </div>
            
            <Button onClick={copyToClipboard} className="w-full mt-4">
              <Copy className="mr-2 h-4 w-4" />
              클립보드에 복사
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}