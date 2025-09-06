# StudyMate AI Migration Script for Windows PowerShell
# 새 프로젝트로 재사용 가능한 파일 복사
# 실행: .\migration.ps1

Write-Host "📦 StudyMate AI → 오픈소스 LLM 프로젝트 마이그레이션 시작" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# 변수 설정
$SOURCE_DIR = "studymate-ai"
$TARGET_DIR = "new-studymate-llm"

# 1. 새 프로젝트 디렉토리 생성
Write-Host "`n1. 새 프로젝트 디렉토리 생성..." -ForegroundColor Yellow
if (Test-Path $TARGET_DIR) {
    Write-Host "   ⚠️  $TARGET_DIR 이미 존재함. 백업 후 삭제하시겠습니까? (y/n)" -ForegroundColor Red
    $response = Read-Host
    if ($response -eq 'y') {
        $backup = "$TARGET_DIR-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        Move-Item $TARGET_DIR $backup
        Write-Host "   ✅ 기존 디렉토리를 $backup 으로 백업" -ForegroundColor Green
    } else {
        Write-Host "   ❌ 마이그레이션 취소" -ForegroundColor Red
        exit
    }
}

# Next.js 프로젝트 생성 (선택사항)
Write-Host "`n2. Next.js 프로젝트 생성하시겠습니까? (y/n)" -ForegroundColor Yellow
$response = Read-Host
if ($response -eq 'y') {
    Write-Host "   🚀 Next.js 프로젝트 생성 중..." -ForegroundColor Cyan
    npx create-next-app@latest $TARGET_DIR --typescript --tailwind --app --no-git --import-alias "@/*"
} else {
    New-Item -ItemType Directory -Path $TARGET_DIR -Force | Out-Null
    Write-Host "   📁 빈 디렉토리 생성 완료" -ForegroundColor Green
}

# 3. 디렉토리 구조 생성
Write-Host "`n3. 프로젝트 구조 생성..." -ForegroundColor Yellow
$directories = @(
    "$TARGET_DIR/src/components/ui",
    "$TARGET_DIR/src/components/chat",
    "$TARGET_DIR/src/components/artifacts",
    "$TARGET_DIR/src/components/artifacts/core",
    "$TARGET_DIR/src/components/artifacts/types",
    "$TARGET_DIR/src/components/artifacts/ui",
    "$TARGET_DIR/src/components/documents",
    "$TARGET_DIR/src/components/layout",
    "$TARGET_DIR/src/components/providers",
    "$TARGET_DIR/src/components/tasks",
    "$TARGET_DIR/src/components/academic",
    "$TARGET_DIR/src/lib/llm",
    "$TARGET_DIR/src/lib/rag",
    "$TARGET_DIR/src/lib/utils",
    "$TARGET_DIR/src/hooks",
    "$TARGET_DIR/src/types",
    "$TARGET_DIR/src/styles"
)

foreach ($dir in $directories) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
}
Write-Host "   ✅ 디렉토리 구조 생성 완료" -ForegroundColor Green

# 4. UI 컴포넌트 복사
Write-Host "`n4. UI 컴포넌트 복사..." -ForegroundColor Yellow
$uiComponents = @(
    "button.tsx", "input.tsx", "textarea.tsx", "label.tsx", "card.tsx",
    "alert.tsx", "badge.tsx", "dialog.tsx", "dropdown-menu.tsx", "select.tsx",
    "tabs.tsx", "avatar.tsx", "popover.tsx", "tooltip.tsx", "switch.tsx",
    "slider.tsx", "progress.tsx", "skeleton.tsx", "calendar.tsx", 
    "scroll-area.tsx", "resizable.tsx", "ThemeToggle.tsx", "GradeSelector.tsx"
)

$copied = 0
foreach ($file in $uiComponents) {
    $source = "$SOURCE_DIR/src/components/ui/$file"
    if (Test-Path $source) {
        Copy-Item $source "$TARGET_DIR/src/components/ui/" -Force
        $copied++
    }
}
Write-Host "   ✅ UI 컴포넌트 $copied 개 복사 완료" -ForegroundColor Green

# 5. 채팅 컴포넌트 복사
Write-Host "`n5. 채팅 인터페이스 컴포넌트 복사..." -ForegroundColor Yellow
$chatComponents = Get-ChildItem "$SOURCE_DIR/src/components/chat/*.tsx" -File 2>$null
if ($chatComponents) {
    Copy-Item "$SOURCE_DIR/src/components/chat/*.tsx" "$TARGET_DIR/src/components/chat/" -Force
    Write-Host "   ✅ 채팅 컴포넌트 $($chatComponents.Count) 개 복사 완료" -ForegroundColor Green
}

# 6. Artifacts 시스템 복사
Write-Host "`n6. Artifacts 시스템 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/components/artifacts") {
    Copy-Item "$SOURCE_DIR/src/components/artifacts/*" "$TARGET_DIR/src/components/artifacts/" -Recurse -Force
    Write-Host "   ✅ Artifacts 시스템 복사 완료" -ForegroundColor Green
}

# 7. 문서 생성 컴포넌트 복사
Write-Host "`n7. 문서 생성 컴포넌트 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/components/documents") {
    Copy-Item "$SOURCE_DIR/src/components/documents/*.tsx" "$TARGET_DIR/src/components/documents/" -Force
    Write-Host "   ✅ 문서 생성 컴포넌트 복사 완료" -ForegroundColor Green
}

# 8. 레이아웃 컴포넌트 복사
Write-Host "`n8. 레이아웃 컴포넌트 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/components/layout") {
    Copy-Item "$SOURCE_DIR/src/components/layout/*.tsx" "$TARGET_DIR/src/components/layout/" -Force
    Write-Host "   ✅ 레이아웃 컴포넌트 복사 완료" -ForegroundColor Green
}

# 9. 기타 컴포넌트 복사
Write-Host "`n9. 기타 컴포넌트 복사..." -ForegroundColor Yellow
$otherComponents = @(
    "ErrorBoundary.tsx",
    "FileUploader.tsx",
    "theme-provider.tsx"
)
foreach ($file in $otherComponents) {
    $source = "$SOURCE_DIR/src/components/$file"
    if (Test-Path $source) {
        Copy-Item $source "$TARGET_DIR/src/components/" -Force
    }
}

# providers 복사
if (Test-Path "$SOURCE_DIR/src/components/providers") {
    Copy-Item "$SOURCE_DIR/src/components/providers/*.tsx" "$TARGET_DIR/src/components/providers/" -Force
}

# tasks 복사
if (Test-Path "$SOURCE_DIR/src/components/tasks") {
    Copy-Item "$SOURCE_DIR/src/components/tasks/*.tsx" "$TARGET_DIR/src/components/tasks/" -Force
}

# academic 복사 (선택적)
if (Test-Path "$SOURCE_DIR/src/components/academic") {
    Copy-Item "$SOURCE_DIR/src/components/academic/*.tsx" "$TARGET_DIR/src/components/academic/" -Force
}
Write-Host "   ✅ 기타 컴포넌트 복사 완료" -ForegroundColor Green

# 10. 유틸리티 함수 복사
Write-Host "`n10. 유틸리티 함수 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/lib/utils.ts") {
    Copy-Item "$SOURCE_DIR/src/lib/utils.ts" "$TARGET_DIR/src/lib/" -Force
}
if (Test-Path "$SOURCE_DIR/src/lib/animations.ts") {
    Copy-Item "$SOURCE_DIR/src/lib/animations.ts" "$TARGET_DIR/src/lib/" -Force
}
if (Test-Path "$SOURCE_DIR/src/lib/artifactDetector.ts") {
    Copy-Item "$SOURCE_DIR/src/lib/artifactDetector.ts" "$TARGET_DIR/src/lib/" -Force
}
Write-Host "   ✅ 유틸리티 함수 복사 완료" -ForegroundColor Green

# 11. 타입 정의 복사
Write-Host "`n11. TypeScript 타입 정의 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/types") {
    Copy-Item "$SOURCE_DIR/src/types/*" "$TARGET_DIR/src/types/" -Recurse -Force
    Write-Host "   ✅ 타입 정의 복사 완료" -ForegroundColor Green
}

# 12. Hooks 복사
Write-Host "`n12. React Hooks 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/hooks") {
    Copy-Item "$SOURCE_DIR/src/hooks/*" "$TARGET_DIR/src/hooks/" -Force
    Write-Host "   ✅ Hooks 복사 완료" -ForegroundColor Green
}

# 13. 스타일 파일 복사
Write-Host "`n13. 스타일시트 복사..." -ForegroundColor Yellow
if (Test-Path "$SOURCE_DIR/src/app/globals.css") {
    Copy-Item "$SOURCE_DIR/src/app/globals.css" "$TARGET_DIR/src/app/" -Force
}
if (Test-Path "$SOURCE_DIR/src/components/artifacts/artifacts.css") {
    Copy-Item "$SOURCE_DIR/src/components/artifacts/artifacts.css" "$TARGET_DIR/src/components/artifacts/" -Force
}
Write-Host "   ✅ 스타일시트 복사 완료" -ForegroundColor Green

# 14. 설정 파일 복사
Write-Host "`n14. 설정 파일 복사..." -ForegroundColor Yellow
$configFiles = @(
    "tailwind.config.ts",
    "components.json",
    "tsconfig.json"
)
foreach ($file in $configFiles) {
    if (Test-Path "$SOURCE_DIR/$file") {
        Copy-Item "$SOURCE_DIR/$file" "$TARGET_DIR/" -Force
    }
}
Write-Host "   ✅ 설정 파일 복사 완료" -ForegroundColor Green

# 15. package.json 의존성 병합 (선택적)
Write-Host "`n15. package.json 의존성 정보 생성..." -ForegroundColor Yellow
$dependencies = @"
{
  "dependencies_to_add": {
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-tooltip": "^1.0.7",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "framer-motion": "^11.0.0",
    "lucide-react": "^0.311.0",
    "tailwind-merge": "^2.2.0",
    "tailwindcss-animate": "^1.0.7",
    "date-fns": "^3.0.0",
    "react-day-picker": "^8.10.0",
    "@radix-ui/react-slider": "^1.1.2",
    "@radix-ui/react-progress": "^1.0.3",
    "@radix-ui/react-scroll-area": "^1.0.5",
    "react-resizable-panels": "^2.0.0"
  },
  "devDependencies_to_add": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "typescript": "^5"
  },
  "scripts_to_add": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
"@
Set-Content "$TARGET_DIR/dependencies.json" $dependencies
Write-Host "   ✅ dependencies.json 생성 완료" -ForegroundColor Green

# 16. README 생성
Write-Host "`n16. README 파일 생성..." -ForegroundColor Yellow
$readme = @"
# New StudyMate with Open-Source LLM

이 프로젝트는 StudyMate AI의 UI/UX를 재사용하여 오픈소스 LLM과 통합한 버전입니다.

## 🚀 설치 방법

``````bash
# 1. 의존성 설치
npm install

# 2. dependencies.json의 패키지 설치
# dependencies.json 파일을 참고하여 필요한 패키지 설치
npm install @radix-ui/react-alert-dialog @radix-ui/react-avatar ... (기타 패키지)

# 3. 개발 서버 실행
npm run dev
``````

## 🔧 오픈소스 LLM 설정

### Ollama 사용 (추천)
1. [Ollama 설치](https://ollama.ai)
2. 모델 다운로드: ``ollama pull llama2`` 또는 ``ollama pull mistral``
3. API 엔드포인트: ``http://localhost:11434``

### 다음 단계
1. ``/src/lib/llm/`` 폴더에 LLM 클라이언트 구현
2. ``/src/app/api/llm/`` 폴더에 API 라우트 생성
3. 채팅 인터페이스와 LLM API 연결

## 📦 복사된 컴포넌트
- ✅ UI 컴포넌트 (shadcn/ui)
- ✅ 채팅 인터페이스
- ✅ Artifacts 시스템
- ✅ 문서 생성 도구
- ✅ 레이아웃 컴포넌트

## ⚠️ 수정 필요 항목
- API 엔드포인트 (Claude/GPT → Ollama/LlamaCpp)
- 채팅 인터페이스의 API 호출 부분
- 프롬프트 최적화 (오픈소스 모델용)
"@
Set-Content "$TARGET_DIR/README.md" $readme
Write-Host "   ✅ README.md 생성 완료" -ForegroundColor Green

# 17. 오픈소스 LLM 통합 예제 생성
Write-Host "`n17. 오픈소스 LLM 통합 예제 생성..." -ForegroundColor Yellow
$ollamaClient = @"
// /src/lib/llm/ollama.ts
// Ollama 클라이언트 예제

export class OllamaClient {
  private baseUrl: string;
  
  constructor(baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
  }
  
  async chat(model: string, messages: any[], stream: boolean = true) {
    const response = await fetch(`$'{this.baseUrl}/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream
      })
    });
    
    if (stream) {
      return this.handleStream(response);
    }
    
    return response.json();
  }
  
  private async *handleStream(response: Response) {
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader!.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line);
            yield data;
          } catch (e) {
            console.error('Parse error:', e);
          }
        }
      }
    }
  }
  
  async listModels() {
    const response = await fetch(`$'{this.baseUrl}/api/tags');
    return response.json();
  }
}

export default OllamaClient;
"@
Set-Content "$TARGET_DIR/src/lib/llm/ollama.ts" $ollamaClient

$apiRoute = @"
// /src/app/api/llm/chat/route.ts
// 오픈소스 LLM API 라우트 예제

import { NextRequest, NextResponse } from 'next/server';
import OllamaClient from '@/lib/llm/ollama';

export async function POST(req: NextRequest) {
  try {
    const { messages, model = 'llama2', stream = true } = await req.json();
    
    const client = new OllamaClient();
    
    if (stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of client.chat(model, messages, true)) {
              const text = JSON.stringify(chunk) + '\n';
              controller.enqueue(encoder.encode(text));
            }
          } catch (error) {
            console.error('Stream error:', error);
          } finally {
            controller.close();
          }
        }
      });
      
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive'
        }
      });
    }
    
    const response = await client.chat(model, messages, false);
    return NextResponse.json(response);
    
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
"@
New-Item -ItemType Directory -Path "$TARGET_DIR/src/app/api/llm/chat" -Force | Out-Null
Set-Content "$TARGET_DIR/src/app/api/llm/chat/route.ts" $apiRoute
Write-Host "   ✅ LLM 통합 예제 생성 완료" -ForegroundColor Green

# 완료 메시지
Write-Host "`n================================================" -ForegroundColor Green
Write-Host "✅ 마이그레이션 완료!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "📁 새 프로젝트 위치: $TARGET_DIR" -ForegroundColor Cyan
Write-Host ""
Write-Host "다음 단계:" -ForegroundColor Yellow
Write-Host "1. cd $TARGET_DIR" -ForegroundColor White
Write-Host "2. npm install" -ForegroundColor White
Write-Host "3. dependencies.json 파일의 패키지 설치" -ForegroundColor White
Write-Host "4. Ollama 또는 다른 LLM 서버 설치 및 실행" -ForegroundColor White
Write-Host "5. npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "자세한 내용은 $TARGET_DIR/README.md 파일을 참고하세요." -ForegroundColor Gray
"@