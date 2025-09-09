'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { GradeLevel } from '@/lib/llm/ollama-client';
import { DocumentType } from '@/lib/llm/prompts';
import { useTheme } from 'next-themes';
import { Loader2 } from 'lucide-react';

interface ArtifactsEditorProps {
  content: string;
  onChange: (value: string) => void;
  language?: string;
  grade?: GradeLevel;
  documentType?: DocumentType | 'markdown';
  readOnly?: boolean;
  height?: string;
  onSave?: () => void;
}

// Grade-specific templates
const getTemplate = (grade: GradeLevel, docType: DocumentType | 'markdown'): string => {
  if (docType === 'markdown') {
    return `# 제목을 입력하세요\n\n## 소개\n내용을 작성하세요.\n\n## 본문\n\n### 섹션 1\n- 항목 1\n- 항목 2\n\n## 결론\n`;
  }

  const templates: Record<GradeLevel, Record<DocumentType, string>> = {
    middle: {
      ppt: `# 🎯 발표 제목

## 📚 목차
1. 소개
2. 주요 내용
3. 결론

---

## 1. 소개 😊
- 첫 번째 포인트
- 두 번째 포인트
- 세 번째 포인트

---

## 2. 주요 내용 💡
### 핵심 개념 1
- 설명...

### 핵심 개념 2
- 설명...

---

## 3. 결론 🎉
- 요약
- 감사합니다!`,
      report: `# 📝 보고서 제목

## 1. 서론
우리가 조사한 주제는...

## 2. 본론
### 2.1 첫 번째 주제
내용...

### 2.2 두 번째 주제
내용...

## 3. 결론
조사 결과...

## 4. 참고자료
- 자료 1
- 자료 2`,
      letter: `안녕하세요!\n\n편지 내용을 작성하세요...\n\n감사합니다.`,
      essay: `# 에세이 제목\n\n## 서론\n내용...\n\n## 본론\n내용...\n\n## 결론\n내용...`,
      summary: `# 요약\n\n주요 내용을 요약합니다...`,
      qa: `# Q&A\n\n**Q1:** 질문?\n**A1:** 답변\n\n**Q2:** 질문?\n**A2:** 답변`
    },
    medium: {
      ppt: `# 발표 제목\n\n## 주요 내용\n내용...\n\n## 결론\n결론...`,
      report: `# 보고서 제목\n\n## 서론\n내용...\n\n## 본론\n내용...\n\n## 결론\n내용...`,
      letter: `[날짜]\n\n[수신자]\n[직함/소속]\n\n안녕하십니까,\n\n[인사말 및 자기소개]\n\n[본문 - 용건]\n\n[마무리]\n\n감사합니다.\n\n[발신자]\n[소속]\n[연락처]`,
      essay: `# 에세이 제목\n\n## 서론\n내용...\n\n## 본론\n내용...\n\n## 결론\n내용...`,
      summary: `# 요약\n\n주요 내용을 요약합니다...`,
      qa: `# Q&A\n\n**Q1:** 질문?\n**A1:** 답변\n\n**Q2:** 질문?\n**A2:** 답변`
    },
    high: {
      ppt: `# 발표 제목

## 목차
1. 서론
2. 본론
3. 결론
4. 참고문헌

---

## 1. 서론
### 연구 배경
- 배경 설명

### 연구 목적
- 목적 설명

---

## 2. 본론
### 2.1 이론적 배경
- 관련 이론

### 2.2 분석 결과
- 결과 설명

---

## 3. 결론
### 요약
- 핵심 내용 정리

### 제언
- 향후 과제`,
      report: `# 보고서 제목

## 요약
본 보고서는...

## 1. 서론
### 1.1 연구 배경
### 1.2 연구 목적

## 2. 이론적 배경
### 2.1 선행 연구
### 2.2 이론적 틀

## 3. 연구 방법
### 3.1 연구 설계
### 3.2 자료 수집

## 4. 연구 결과
### 4.1 분석 결과
### 4.2 해석

## 5. 결론 및 제언
### 5.1 결론
### 5.2 제언

## 참고문헌`,
      letter: `[날짜]

[수신자]
[직함/소속]

안녕하십니까,

[인사말 및 자기소개]

[본문 - 용건]

[마무리]

감사합니다.

[발신자]
[소속]
[연락처]`,
      essay: `# 차별화된 에세이 제목\n\n## 서론\n본 에세이에서는...\n\n## 본론\n### 1. 첫 번째 논점\n### 2. 두 번째 논점\n\n## 결론\n따라서...`,
      summary: `# 요약\n\n## 핵심 요약\n주요 내용...\n\n## 세부 사항\n- 항목 1\n- 항목 2`,
      qa: `# Q&A\n\n**Q1:** 구체적인 질문?\n**A1:** 상세한 답변\n\n**Q2:** 추가 질문?\n**A2:** 추가 답변`
    },
    university: {
      ppt: `# Title

## Abstract
Brief overview...

## Table of Contents
1. Introduction
2. Literature Review
3. Methodology
4. Results
5. Discussion
6. Conclusion
7. References

---

## 1. Introduction
### Background
### Research Questions
### Objectives

---

## 2. Literature Review
### Theoretical Framework
### Previous Studies
### Research Gap

---

## 3. Methodology
### Research Design
### Data Collection
### Analysis Methods

---

## 4. Results
### Findings
### Statistical Analysis
### Interpretation

---

## 5. Discussion
### Implications
### Limitations
### Future Research

---

## References
- Author, A. (2024). Title. Journal.`,
      report: `# Research Report Title

## Abstract
This study examines...

## 1. Introduction
### 1.1 Background
### 1.2 Problem Statement
### 1.3 Research Objectives
### 1.4 Research Questions

## 2. Literature Review
### 2.1 Theoretical Framework
### 2.2 Empirical Studies
### 2.3 Conceptual Framework

## 3. Methodology
### 3.1 Research Design
### 3.2 Population and Sample
### 3.3 Data Collection
### 3.4 Data Analysis

## 4. Results and Analysis
### 4.1 Descriptive Statistics
### 4.2 Inferential Statistics
### 4.3 Findings

## 5. Discussion
### 5.1 Interpretation
### 5.2 Implications
### 5.3 Limitations

## 6. Conclusion
### 6.1 Summary
### 6.2 Recommendations
### 6.3 Future Research

## References
APA Style Citations`,
      letter: `[Date]

[Recipient Name]
[Title]
[Organization]
[Address]

Dear [Title] [Last Name],

[Opening - State purpose]

[Body Paragraph 1 - Background/Context]

[Body Paragraph 2 - Main Points]

[Body Paragraph 3 - Supporting Details]

[Closing - Call to Action/Next Steps]

Sincerely,

[Your Name]
[Your Title]
[Your Organization]
[Contact Information]

Enclosures: [if applicable]
CC: [if applicable]`,
      essay: `# Research Essay: [Topic]

## Abstract
This essay examines...

## Introduction
### Background
### Thesis Statement
### Research Questions

## Literature Review
### Previous Studies
### Theoretical Framework

## Main Arguments
### Argument 1: [Title]
[Supporting evidence and analysis]

### Argument 2: [Title]
[Supporting evidence and analysis]

### Argument 3: [Title]
[Supporting evidence and analysis]

## Discussion
### Implications
### Limitations

## Conclusion
### Summary of Findings
### Future Research Directions

## References
[APA Style References]`,
      summary: `# Executive Summary: [Title]

## Overview
[Brief context and purpose]

## Key Findings
1. [Finding 1]
2. [Finding 2]
3. [Finding 3]

## Analysis
### Strengths
- [Point 1]
- [Point 2]

### Challenges
- [Point 1]
- [Point 2]

## Recommendations
1. [Recommendation 1]
   - Implementation steps
   - Expected outcomes

2. [Recommendation 2]
   - Implementation steps
   - Expected outcomes

## Conclusion
[Final thoughts and next steps]`,
      qa: `# Academic Q&A Session

## Question 1
**Q:** [Research question or theoretical inquiry]

**A:** [Comprehensive academic response with citations]

### Follow-up Discussion
[Additional insights and clarifications]

---

## Question 2
**Q:** [Methodological or analytical question]

**A:** [Detailed explanation with examples]

### Related Concepts
- [Concept 1]
- [Concept 2]

---

## Question 3
**Q:** [Critical evaluation question]

**A:** [In-depth analysis with multiple perspectives]

### References
- [Source 1]
- [Source 2]`
    }
  };

  return templates[grade]?.[docType as DocumentType] || '';
};

export default function ArtifactsEditor({
  content,
  onChange,
  language = 'markdown',
  grade = 'high',
  documentType = 'markdown',
  readOnly = false,
  height = '100%',
  onSave
}: ArtifactsEditorProps) {
  const { theme } = useTheme();
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const autoSaveTimer = useRef<NodeJS.Timeout>();

  // Initialize editor with template if content is empty
  useEffect(() => {
    if (!content && grade && documentType && documentType !== 'markdown') {
      const template = getTemplate(grade, documentType);
      if (template) {
        onChange(template);
      }
    }
  }, [grade, documentType]);

  // Auto-save functionality
  const handleEditorChange = useCallback((value: string | undefined) => {
    if (value !== undefined) {
      onChange(value);
      
      // Clear existing timer
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
      
      // Set new timer for auto-save
      autoSaveTimer.current = setTimeout(() => {
        if (onSave) {
          onSave();
        }
      }, 1000); // Auto-save after 1 second of inactivity
    }
  }, [onChange, onSave]);

  // Handle manual save with Ctrl+S
  const handleEditorMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    setIsLoading(false);

    // Add save command
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (onSave) {
        onSave();
      }
    });

    // Configure editor options based on grade
    editor.updateOptions({
      fontSize: grade === 'middle' ? 16 : grade === 'high' ? 15 : 14,
      wordWrap: 'on',
      minimap: { enabled: grade === 'university' },
      lineNumbers: grade === 'university' ? 'on' : 'off',
      glyphMargin: false,
      folding: grade !== 'middle',
      lineDecorationsWidth: 0,
      lineNumbersMinChars: 3,
      renderLineHighlight: 'all',
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      insertSpaces: true,
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      acceptSuggestionOnEnter: 'on',
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false
      }
    });

    // Add custom themes for different grades
    monaco.editor.defineTheme('middle-theme', {
      base: theme === 'dark' ? 'vs-dark' : 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955' },
        { token: 'keyword', foreground: '569CD6' },
        { token: 'string', foreground: 'CE9178' }
      ],
      colors: {
        'editor.background': theme === 'dark' ? '#1e1e1e' : '#ffffff',
        'editor.foreground': theme === 'dark' ? '#d4d4d4' : '#000000'
      }
    });

    monaco.editor.defineTheme('high-theme', {
      base: theme === 'dark' ? 'vs-dark' : 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '608B4E' },
        { token: 'keyword', foreground: '4EC9B0' },
        { token: 'string', foreground: 'CE9178' }
      ],
      colors: {
        'editor.background': theme === 'dark' ? '#1a1a1a' : '#fafafa',
        'editor.foreground': theme === 'dark' ? '#cccccc' : '#333333'
      }
    });

    monaco.editor.defineTheme('university-theme', {
      base: theme === 'dark' ? 'vs-dark' : 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
        { token: 'keyword', foreground: '569CD6', fontStyle: 'bold' },
        { token: 'string', foreground: 'CE9178' }
      ],
      colors: {
        'editor.background': theme === 'dark' ? '#0d1117' : '#ffffff',
        'editor.foreground': theme === 'dark' ? '#c9d1d9' : '#24292e',
        'editorLineNumber.foreground': theme === 'dark' ? '#6e7681' : '#6e7781'
      }
    });

    // Set theme based on grade
    const themeMap = {
      middle: 'middle-theme',
      high: 'high-theme',
      university: 'university-theme'
    };
    
    monaco.editor.setTheme(themeMap[grade]);
  };

  // Insert template
  const insertTemplate = useCallback(() => {
    if (editorRef.current && documentType !== 'markdown') {
      const template = getTemplate(grade, documentType);
      const position = editorRef.current.getPosition();
      editorRef.current.executeEdits('', [
        {
          range: {
            startLineNumber: position.lineNumber,
            startColumn: position.column,
            endLineNumber: position.lineNumber,
            endColumn: position.column
          },
          text: template
        }
      ]);
    }
  }, [grade, documentType]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      
      <Editor
        height={height}
        language={language}
        value={content}
        onChange={handleEditorChange}
        onMount={handleEditorMount}
        options={{
          readOnly,
          theme: theme === 'dark' ? 'vs-dark' : 'vs',
          automaticLayout: true
        }}
        loading={
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }
      />
    </div>
  );
}