'use client'

import { Button } from '@/components/ui/button'
import { FileText, Presentation, Mail, ScrollText } from 'lucide-react'

interface QuickDocumentButtonsProps {
  onSelectType: (prompt: string) => void
  disabled?: boolean
}

export function QuickDocumentButtons({ onSelectType, disabled }: QuickDocumentButtonsProps) {
  const documentTypes = [
    {
      icon: <Presentation className="w-4 h-4" />,
      label: 'PPT 생성',
      prompt: 'PPT 프레젠테이션을 만들어줘'
    },
    {
      icon: <ScrollText className="w-4 h-4" />,
      label: '보고서 작성',
      prompt: '보고서를 작성해줘'
    },
    {
      icon: <Mail className="w-4 h-4" />,
      label: '편지 작성',
      prompt: '편지를 작성해줘'
    },
    {
      icon: <FileText className="w-4 h-4" />,
      label: '에세이 작성',
      prompt: '에세이를 작성해줘'
    }
  ]

  return (
    <div className="flex gap-2 mb-2">
      {documentTypes.map((type) => (
        <Button
          key={type.label}
          variant="outline"
          size="sm"
          onClick={() => onSelectType(type.prompt)}
          disabled={disabled}
          className="flex items-center gap-2"
        >
          {type.icon}
          <span className="text-xs">{type.label}</span>
        </Button>
      ))}
    </div>
  )
}