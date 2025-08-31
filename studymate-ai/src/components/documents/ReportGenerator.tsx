"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GradeSelector } from '@/components/ui/GradeSelector'
import { Download, FileText, Loader2, Sparkles } from 'lucide-react'
import { GradeLevel } from '@/types'
import { ReportEngine } from '@/lib/report/report-engine'
import { AIModelManager } from '@/lib/api/ai-models'
import { getDocumentPrompt } from '@/lib/prompts/grade-prompts'
import ReactMarkdown from 'react-markdown'

export function ReportGenerator() {
  const [topic, setTopic] = useState('')
  const [requirements, setRequirements] = useState('')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('high')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState('')
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)

  const generateContent = async () => {
    if (!topic) return
    
    setIsGenerating(true)
    setGeneratedContent('')
    setPdfBlob(null)
    
    try {
      const aiManager = new AIModelManager('claude', gradeLevel)
      const prompt = getDocumentPrompt('report', gradeLevel, topic, requirements)
      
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
        setGeneratedContent(content)
        
        const reportEngine = new ReportEngine(gradeLevel)
        const blob = reportEngine.generateFromAIContent(
          topic,
          content,
          gradeLevel,
          'StudyMate AI User'
        )
        setPdfBlob(blob)
      }
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadPDF = () => {
    if (!pdfBlob) return
    
    const url = URL.createObjectURL(pdfBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${topic.replace(/\s+/g, '_')}_report.pdf`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            보고서 생성기
          </CardTitle>
          <CardDescription>
            AI가 체계적인 보고서를 자동으로 작성합니다
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="topic">주제</Label>
            <Input
              id="topic"
              placeholder="예: 인공지능의 교육 분야 활용 방안"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="requirements">추가 요구사항 (선택)</Label>
            <Textarea
              id="requirements"
              placeholder="예: A4 10페이지 분량, APA 형식, 최신 연구 포함"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={3}
            />
          </div>
          
          <div className="space-y-2">
            <Label>학년 수준</Label>
            <GradeSelector value={gradeLevel} onValueChange={setGradeLevel} />
          </div>
          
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
                보고서 생성하기
              </>
            )}
          </Button>
        </CardContent>
      </Card>
      
      {generatedContent && (
        <Card>
          <CardHeader>
            <CardTitle>생성된 보고서</CardTitle>
            <CardDescription>
              AI가 작성한 보고서 내용을 확인하고 PDF로 다운로드하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert max-w-none max-h-96 overflow-y-auto">
              <ReactMarkdown>{generatedContent}</ReactMarkdown>
            </div>
            
            {pdfBlob && (
              <Button onClick={downloadPDF} className="w-full mt-4">
                <Download className="mr-2 h-4 w-4" />
                PDF 다운로드
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}