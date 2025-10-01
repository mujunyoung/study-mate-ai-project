'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';
import {
  FileText,
  FileDown,
  Eye,
  EyeOff,
  School,
  Download,
  BookOpen,
  Presentation,
  Mail
} from 'lucide-react';

interface ArtifactsToolbarProps {
  documentType: DocumentType | 'markdown';
  onDocumentTypeChange: (type: DocumentType | 'markdown') => void;
  grade: GradeLevel;
  onGradeChange: (grade: GradeLevel) => void;
  onExport: (format: 'pptx' | 'docx' | 'pdf' | 'md') => void;
  onTogglePreview: () => void;
  showPreview: boolean;
  hasContent: boolean;
}

export default function ArtifactsToolbar({
  documentType,
  onDocumentTypeChange,
  grade,
  onGradeChange,
  onExport,
  onTogglePreview,
  showPreview,
  hasContent
}: ArtifactsToolbarProps) {
  // Grade labels
  const gradeLabels: Record<GradeLevel, string> = {
    middle: '중학생',
    high: '고등학생',
    university: '대학생'
  };

  // Document type labels
  const documentLabels: Record<DocumentType | 'markdown', { label: string; icon: React.ReactNode }> = {
    markdown: { label: '마크다운', icon: <FileText className="h-4 w-4" /> },
    ppt: { label: 'PPT', icon: <Presentation className="h-4 w-4" /> },
    report: { label: '보고서', icon: <BookOpen className="h-4 w-4" /> },
    letter: { label: '편지', icon: <Mail className="h-4 w-4" /> },
    essay: { label: '에세이', icon: <FileText className="h-4 w-4" /> },
    summary: { label: '요약', icon: <FileText className="h-4 w-4" /> },
    qa: { label: 'Q&A', icon: <FileText className="h-4 w-4" /> }
  };

  return (
    <div className="flex items-center justify-between p-3 border-b bg-muted/50">
      {/* Left side - Document controls */}
      <div className="flex items-center gap-3">
        {/* Grade selector */}
        <Select value={grade} onValueChange={(value) => onGradeChange(value as GradeLevel)}>
          <SelectTrigger className="w-[120px]">
            <School className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(gradeLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Document type selector */}
        <Select 
          value={documentType} 
          onValueChange={(value) => onDocumentTypeChange(value as DocumentType | 'markdown')}
        >
          <SelectTrigger className="w-[140px]">
            {documentLabels[documentType].icon}
            <SelectValue className="ml-2" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(documentLabels).map(([key, { label, icon }]) => (
              <SelectItem key={key} value={key}>
                <div className="flex items-center gap-2">
                  {icon}
                  <span>{label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Right side - Action buttons */}
      <div className="flex items-center gap-2">
        {/* Toggle Preview */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onTogglePreview}
          title={showPreview ? '미리보기 숨기기' : '미리보기 표시'}
        >
          {showPreview ? (
            <>
              <EyeOff className="h-4 w-4 mr-2" />
              미리보기 숨기기
            </>
          ) : (
            <>
              <Eye className="h-4 w-4 mr-2" />
              미리보기 표시
            </>
          )}
        </Button>

        {/* Export options */}
        {hasContent && (
          <>
            <div className="h-4 w-px bg-border" />
            
            {/* Export as Markdown */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onExport('md')}
              title="마크다운으로 내보내기"
            >
              <Download className="h-4 w-4 mr-2" />
              MD
            </Button>

            {/* Export as PDF */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onExport('pdf')}
              title="PDF로 내보내기"
              disabled // Temporarily disabled
            >
              <FileDown className="h-4 w-4 mr-2" />
              PDF
            </Button>

            {/* Export as PPTX (only for PPT type) */}
            {documentType === 'ppt' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onExport('pptx')}
                title="PowerPoint로 내보내기"
                disabled // Temporarily disabled
              >
                <Presentation className="h-4 w-4 mr-2" />
                PPTX
              </Button>
            )}

            {/* Export as DOCX (for report and letter) */}
            {(documentType === 'report' || documentType === 'letter') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onExport('docx')}
                title="Word로 내보내기"
                disabled // Temporarily disabled
              >
                <FileText className="h-4 w-4 mr-2" />
                DOCX
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}