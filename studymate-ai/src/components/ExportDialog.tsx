'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { exportToPPT } from '@/lib/exporters/pptExporter';
import { exportToDOCX } from '@/lib/exporters/docxExporter';
import { exportToPDF, exportHTMLToPDF } from '@/lib/exporters/pdfExporter';
import { saveAs } from 'file-saver';
import {
  FileText,
  FileDown,
  Presentation,
  Download,
  Loader2,
  Check,
  AlertCircle,
  Settings,
  FileType,
  User,
  Calendar,
  Droplets
} from 'lucide-react';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  title: string;
  grade: GradeLevel;
  documentType: 'ppt' | 'report' | 'letter' | 'markdown';
  previewElement?: HTMLElement | null;
}

interface ExportOptions {
  format: 'pptx' | 'docx' | 'pdf' | 'md' | 'html';
  includeMetadata: boolean;
  includePageNumbers: boolean;
  includeTableOfContents: boolean;
  includeWatermark: boolean;
  watermarkText: string;
  author: string;
  theme: 'default' | 'academic' | 'creative' | 'minimal';
  orientation: 'portrait' | 'landscape';
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

const DEFAULT_OPTIONS: ExportOptions = {
  format: 'pdf',
  includeMetadata: true,
  includePageNumbers: true,
  includeTableOfContents: false,
  includeWatermark: false,
  watermarkText: '',
  author: '',
  theme: 'default',
  orientation: 'portrait',
  margins: {
    top: 1,
    bottom: 1,
    left: 1.25,
    right: 1.25
  }
};

export default function ExportDialog({
  isOpen,
  onClose,
  content,
  title,
  grade,
  documentType,
  previewElement
}: ExportDialogProps) {
  const [options, setOptions] = useState<ExportOptions>(DEFAULT_OPTIONS);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Format information
  const formatInfo = {
    pptx: {
      name: 'PowerPoint',
      icon: <Presentation className="h-5 w-5" />,
      description: '프레젠테이션 슬라이드 형식',
      supported: documentType === 'ppt'
    },
    docx: {
      name: 'Word 문서',
      icon: <FileText className="h-5 w-5" />,
      description: '워드 프로세서 문서 형식',
      supported: true
    },
    pdf: {
      name: 'PDF',
      icon: <FileDown className="h-5 w-5" />,
      description: '범용 문서 형식',
      supported: true
    },
    md: {
      name: 'Markdown',
      icon: <FileType className="h-5 w-5" />,
      description: '마크다운 텍스트 형식',
      supported: true
    },
    html: {
      name: 'HTML',
      icon: <FileType className="h-5 w-5" />,
      description: '웹 페이지 형식',
      supported: true
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);
    setExportSuccess(false);
    setExportProgress(10);

    try {
      let blob: Blob;
      let filename: string;

      setExportProgress(30);

      switch (options.format) {
        case 'pptx':
          blob = await exportToPPT(content, {
            title,
            grade,
            author: options.author,
            theme: options.theme as any,
            watermark: options.includeWatermark ? options.watermarkText : undefined
          });
          filename = `${title}.pptx`;
          break;

        case 'docx':
          setExportProgress(50);
          blob = await exportToDOCX(content, {
            title,
            grade,
            author: options.author,
            includeTableOfContents: options.includeTableOfContents,
            includePageNumbers: options.includePageNumbers,
            watermark: options.includeWatermark ? options.watermarkText : undefined
          });
          filename = `${title}.docx`;
          break;

        case 'pdf':
          setExportProgress(50);
          if (previewElement) {
            // Export from HTML element if available
            blob = await exportHTMLToPDF(previewElement, {
              title,
              grade,
              author: options.author,
              watermark: options.includeWatermark ? options.watermarkText : undefined
            });
          } else {
            // Export from markdown content
            blob = await exportToPDF(content, {
              title,
              grade,
              author: options.author,
              watermark: options.includeWatermark ? options.watermarkText : undefined,
              includePageNumbers: options.includePageNumbers,
              includeTimestamp: options.includeMetadata
            });
          }
          filename = `${title}.pdf`;
          break;

        case 'md':
          setExportProgress(50);
          // Add metadata to markdown if requested
          let mdContent = content;
          if (options.includeMetadata) {
            const metadata = `---
title: ${title}
author: ${options.author || 'StudyMate AI'}
date: ${new Date().toISOString()}
grade: ${grade}
type: ${documentType}
---

`;
            mdContent = metadata + content;
          }
          blob = new Blob([mdContent], { type: 'text/markdown' });
          filename = `${title}.md`;
          break;

        case 'html':
          setExportProgress(50);
          // Create HTML document
          const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="author" content="${options.author || 'StudyMate AI'}">
    <meta name="date" content="${new Date().toISOString()}">
    <style>
        body {
            font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            color: #333;
        }
        h1 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
        h2 { color: #34495e; margin-top: 30px; }
        h3 { color: #7f8c8d; }
        pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
        code { background: #f4f4f4; padding: 2px 5px; border-radius: 3px; }
        blockquote { border-left: 4px solid #3498db; margin-left: 0; padding-left: 20px; color: #555; }
        ul, ol { line-height: 1.8; }
        .watermark { 
            position: fixed; 
            top: 50%; 
            left: 50%; 
            transform: translate(-50%, -50%) rotate(-45deg); 
            font-size: 100px; 
            color: rgba(0,0,0,0.05); 
            z-index: -1; 
            user-select: none;
        }
    </style>
</head>
<body>
    ${options.includeWatermark ? `<div class="watermark">${options.watermarkText}</div>` : ''}
    <article>
        ${convertMarkdownToHTML(content)}
    </article>
    <footer style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #e1e1e1; color: #999; font-size: 0.9em;">
        <p>Generated by StudyMate AI on ${new Date().toLocaleDateString('ko-KR')}</p>
        ${options.author ? `<p>Author: ${options.author}</p>` : ''}
    </footer>
</body>
</html>`;
          blob = new Blob([htmlContent], { type: 'text/html' });
          filename = `${title}.html`;
          break;

        default:
          throw new Error('지원하지 않는 형식입니다.');
      }

      setExportProgress(80);

      // Save file
      saveAs(blob, filename);
      
      setExportProgress(100);
      setExportSuccess(true);
      
      // Close dialog after success
      setTimeout(() => {
        onClose();
        // Reset states
        setExportSuccess(false);
        setExportProgress(0);
      }, 2000);

    } catch (error) {
      console.error('Export error:', error);
      setExportError(error instanceof Error ? error.message : '내보내기 중 오류가 발생했습니다.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            문서 내보내기
          </DialogTitle>
          <DialogDescription>
            문서를 다양한 형식으로 내보낼 수 있습니다. 옵션을 설정하고 내보내기를 클릭하세요.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="format" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="format">형식 선택</TabsTrigger>
            <TabsTrigger value="options">옵션 설정</TabsTrigger>
            <TabsTrigger value="metadata">메타데이터</TabsTrigger>
          </TabsList>

          <TabsContent value="format" className="space-y-4">
            <Label>내보낼 형식을 선택하세요</Label>
            <RadioGroup
              value={options.format}
              onValueChange={(value) => setOptions({ ...options, format: value as ExportOptions['format'] })}
            >
              {Object.entries(formatInfo).map(([key, info]) => (
                <div
                  key={key}
                  className={`flex items-center space-x-3 p-3 rounded-lg border ${
                    !info.supported ? 'opacity-50 cursor-not-allowed' : 'hover:bg-accent'
                  }`}
                >
                  <RadioGroupItem
                    value={key}
                    id={key}
                    disabled={!info.supported}
                  />
                  <Label
                    htmlFor={key}
                    className="flex-1 cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      {info.icon}
                      <div>
                        <div className="font-medium">{info.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {info.description}
                        </div>
                      </div>
                    </div>
                    {!info.supported && (
                      <Badge variant="secondary">미지원</Badge>
                    )}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </TabsContent>

          <TabsContent value="options" className="space-y-4">
            {/* Page Numbers */}
            {['docx', 'pdf'].includes(options.format) && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="pageNumbers"
                  checked={options.includePageNumbers}
                  onCheckedChange={(checked: boolean) =>
                    setOptions({ ...options, includePageNumbers: checked as boolean })
                  }
                />
                <Label htmlFor="pageNumbers">페이지 번호 포함</Label>
              </div>
            )}

            {/* Table of Contents */}
            {options.format === 'docx' && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="toc"
                  checked={options.includeTableOfContents}
                  onCheckedChange={(checked: boolean) =>
                    setOptions({ ...options, includeTableOfContents: checked as boolean })
                  }
                />
                <Label htmlFor="toc">목차 포함</Label>
              </div>
            )}

            {/* Watermark */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="watermark"
                  checked={options.includeWatermark}
                  onCheckedChange={(checked: boolean) =>
                    setOptions({ ...options, includeWatermark: checked as boolean })
                  }
                />
                <Label htmlFor="watermark">워터마크 추가</Label>
              </div>
              {options.includeWatermark && (
                <Input
                  placeholder="워터마크 텍스트"
                  value={options.watermarkText}
                  onChange={(e) =>
                    setOptions({ ...options, watermarkText: e.target.value })
                  }
                  className="ml-6"
                />
              )}
            </div>

            {/* Orientation (PDF only) */}
            {options.format === 'pdf' && (
              <div className="space-y-2">
                <Label>페이지 방향</Label>
                <RadioGroup
                  value={options.orientation}
                  onValueChange={(value) =>
                    setOptions({ ...options, orientation: value as 'portrait' | 'landscape' })
                  }
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="portrait" id="portrait" />
                    <Label htmlFor="portrait">세로</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="landscape" id="landscape" />
                    <Label htmlFor="landscape">가로</Label>
                  </div>
                </RadioGroup>
              </div>
            )}

            {/* Margins */}
            {['docx', 'pdf'].includes(options.format) && (
              <div className="space-y-2">
                <Label>여백 (인치)</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">상단</Label>
                    <Slider
                      value={[options.margins.top]}
                      onValueChange={(value) =>
                        setOptions({
                          ...options,
                          margins: { ...options.margins, top: value[0] }
                        })
                      }
                      min={0.5}
                      max={2}
                      step={0.25}
                      className="mt-1"
                    />
                    <span className="text-xs text-muted-foreground">
                      {options.margins.top}"
                    </span>
                  </div>
                  <div>
                    <Label className="text-xs">하단</Label>
                    <Slider
                      value={[options.margins.bottom]}
                      onValueChange={(value) =>
                        setOptions({
                          ...options,
                          margins: { ...options.margins, bottom: value[0] }
                        })
                      }
                      min={0.5}
                      max={2}
                      step={0.25}
                      className="mt-1"
                    />
                    <span className="text-xs text-muted-foreground">
                      {options.margins.bottom}"
                    </span>
                  </div>
                  <div>
                    <Label className="text-xs">왼쪽</Label>
                    <Slider
                      value={[options.margins.left]}
                      onValueChange={(value) =>
                        setOptions({
                          ...options,
                          margins: { ...options.margins, left: value[0] }
                        })
                      }
                      min={0.5}
                      max={2}
                      step={0.25}
                      className="mt-1"
                    />
                    <span className="text-xs text-muted-foreground">
                      {options.margins.left}"
                    </span>
                  </div>
                  <div>
                    <Label className="text-xs">오른쪽</Label>
                    <Slider
                      value={[options.margins.right]}
                      onValueChange={(value) =>
                        setOptions({
                          ...options,
                          margins: { ...options.margins, right: value[0] }
                        })
                      }
                      min={0.5}
                      max={2}
                      step={0.25}
                      className="mt-1"
                    />
                    <span className="text-xs text-muted-foreground">
                      {options.margins.right}"
                    </span>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="metadata" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="author">
                <User className="h-4 w-4 inline mr-2" />
                작성자
              </Label>
              <Input
                id="author"
                placeholder="이름을 입력하세요"
                value={options.author}
                onChange={(e) => setOptions({ ...options, author: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>
                <Calendar className="h-4 w-4 inline mr-2" />
                생성 날짜
              </Label>
              <Input
                value={new Date().toLocaleDateString('ko-KR')}
                disabled
              />
            </div>

            <div className="space-y-2">
              <Label>문서 정보</Label>
              <div className="p-3 bg-muted rounded-lg space-y-1 text-sm">
                <div>제목: {title}</div>
                <div>학년: {grade === 'middle' ? '중학생' : grade === 'high' ? '고등학생' : '대학생'}</div>
                <div>유형: {documentType === 'ppt' ? 'PPT' : documentType === 'report' ? '보고서' : documentType === 'letter' ? '편지' : '마크다운'}</div>
                <div>글자 수: {content.length}</div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="metadata"
                checked={options.includeMetadata}
                onCheckedChange={(checked: boolean) =>
                  setOptions({ ...options, includeMetadata: checked as boolean })
                }
              />
              <Label htmlFor="metadata">메타데이터 포함</Label>
            </div>
          </TabsContent>
        </Tabs>

        {/* Progress or Error */}
        {isExporting && (
          <div className="mt-4 space-y-2">
            <Progress value={exportProgress} />
            <p className="text-sm text-muted-foreground text-center">
              내보내기 중... {exportProgress}%
            </p>
          </div>
        )}

        {exportError && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{exportError}</AlertDescription>
          </Alert>
        )}

        {exportSuccess && (
          <Alert className="mt-4">
            <Check className="h-4 w-4" />
            <AlertDescription>내보내기가 완료되었습니다!</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isExporting}>
            취소
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                내보내는 중...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                내보내기
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Helper function to convert markdown to HTML
function convertMarkdownToHTML(markdown: string): string {
  // Simple markdown to HTML conversion
  let html = markdown;
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  
  // Lists
  html = html.replace(/^\* (.+)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/g, '<ul>$1</ul>');
  
  // Line breaks
  html = html.replace(/\n/g, '<br>\n');
  
  return html;
}