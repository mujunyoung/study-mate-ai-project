# 🚀 Ollama 설치 및 학년별 모델 설정 가이드
## StudyMate AI - 오픈소스 LLM 통합

---

## 📋 목차
1. [Ollama 설치](#1-ollama-설치)
2. [학년별 추천 모델](#2-학년별-추천-모델)
3. [모델 다운로드 및 테스트](#3-모델-다운로드-및-테스트)
4. [프로젝트 통합](#4-프로젝트-통합)
5. [성능 최적화](#5-성능-최적화)

---

## 1. Ollama 설치

### Windows 설치 방법

#### 방법 1: 공식 인스톨러 (추천) ⭐
```powershell
# 1. Ollama 공식 사이트에서 다운로드
# https://ollama.com/download/windows

# 2. OllamaSetup.exe 실행 및 설치

# 3. 설치 확인
ollama --version
```

#### 방법 2: PowerShell 스크립트
```powershell
# PowerShell 관리자 권한으로 실행
Invoke-WebRequest -Uri https://ollama.com/download/OllamaSetup.exe -OutFile OllamaSetup.exe
Start-Process -FilePath .\OllamaSetup.exe -Wait
ollama --version
```

### Mac 설치 방법
```bash
# Homebrew 사용
brew install ollama

# 또는 공식 앱 다운로드
# https://ollama.com/download/mac
```

### Linux 설치 방법
```bash
# 자동 설치 스크립트
curl -fsSL https://ollama.com/install.sh | sh

# 또는 수동 설치
wget https://ollama.com/download/ollama-linux-amd64
chmod +x ollama-linux-amd64
sudo mv ollama-linux-amd64 /usr/local/bin/ollama
```

---

## 2. 학년별 추천 모델

### 📊 모델 비교표

| 학년 | 추천 모델 | 크기 | 특징 | RAM 요구사항 | 응답 속도 |
|------|-----------|------|------|-------------|-----------|
| **대학생** | Qwen2.5:32b | 19GB | • 최고 성능<br>• 복잡한 수학/과학<br>• 논문 작성 지원<br>• 코딩 능력 우수 | 32GB+ | 느림 (5-10초) |
| **대학생 (대안)** | Llama3.2:13b | 7.9GB | • 균형잡힌 성능<br>• 한국어 양호<br>• 다양한 주제 | 16GB+ | 보통 (2-5초) |
| **고등학생** | Mistral:7b | 4.1GB | • 빠른 응답<br>• 수능 수준 적합<br>• 효율적 | 8GB+ | 빠름 (1-3초) |
| **중학생** | Gemma2:9b | 5.5GB | • 친근한 설명<br>• 기초 개념 강점<br>• 안정적 | 12GB+ | 보통 (2-4초) |
| **중학생 (대안)** | Phi-3:mini | 2.3GB | • 매우 가벼움<br>• 빠른 속도<br>• 기본 학습 | 4GB+ | 매우 빠름 (<1초) |

### 🎯 학년별 모델 선택 기준

#### 대학생용 - Qwen2.5:32b
```bash
ollama pull qwen2.5:32b
```
- **장점**: 
  - 최신 지식 (2024년까지)
  - 뛰어난 한국어 성능
  - 복잡한 수학/과학 문제 해결
  - 코딩 및 프로그래밍 지원
- **단점**: 
  - 높은 시스템 요구사항
  - 느린 응답 속도
- **적합한 작업**: 논문 작성, 연구 보고서, 프로그래밍, 고급 수학

#### 고등학생용 - Mistral:7b 또는 Llama3.2:13b
```bash
# 옵션 1: 균형잡힌 성능
ollama pull llama3.2:13b

# 옵션 2: 빠른 응답
ollama pull mistral:7b
```
- **장점**:
  - 수능 수준 문제 해결
  - 적절한 속도와 성능
  - 다양한 과목 지원
- **적합한 작업**: 수능 문제 풀이, 내신 과제, 보고서 작성

#### 중학생용 - Gemma2:9b 또는 Phi-3
```bash
# 옵션 1: 균형잡힌 선택
ollama pull gemma2:9b

# 옵션 2: 가벼운 선택 (저사양 PC)
ollama pull phi3:mini
```
- **장점**:
  - 쉬운 설명
  - 빠른 응답
  - 낮은 시스템 요구사항
- **적합한 작업**: 기초 개념 학습, 숙제 도움, 간단한 문제 풀이

---

## 3. 모델 다운로드 및 테스트

### 📥 모델 다운로드 스크립트

```powershell
# setup-ollama-models.ps1
Write-Host "🚀 Ollama 학년별 모델 설정 시작" -ForegroundColor Cyan

# Ollama 실행 확인
$ollamaRunning = Get-Process ollama -ErrorAction SilentlyContinue
if (-not $ollamaRunning) {
    Write-Host "⏳ Ollama 서버 시작 중..." -ForegroundColor Yellow
    Start-Process ollama -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
}

# 시스템 메모리 확인
$totalRAM = (Get-WmiObject Win32_ComputerSystem).TotalPhysicalMemory / 1GB
Write-Host "💾 시스템 RAM: $([math]::Round($totalRAM, 2))GB" -ForegroundColor Cyan

# 모델 선택 함수
function Select-Models {
    param($ram)
    
    $models = @()
    
    if ($ram -ge 32) {
        Write-Host "✅ 고성능 모델 사용 가능" -ForegroundColor Green
        $models = @(
            @{Name="qwen2.5:32b"; Grade="대학생"; Size="19GB"},
            @{Name="llama3.2:13b"; Grade="고등학생"; Size="7.9GB"},
            @{Name="gemma2:9b"; Grade="중학생"; Size="5.5GB"}
        )
    } elseif ($ram -ge 16) {
        Write-Host "⚠️ 중간 성능 모델 권장" -ForegroundColor Yellow
        $models = @(
            @{Name="llama3.2:13b"; Grade="대학생"; Size="7.9GB"},
            @{Name="mistral:7b"; Grade="고등학생"; Size="4.1GB"},
            @{Name="gemma2:9b"; Grade="중학생"; Size="5.5GB"}
        )
    } else {
        Write-Host "⚠️ 경량 모델만 사용 가능" -ForegroundColor Yellow
        $models = @(
            @{Name="mistral:7b"; Grade="대학/고등학생"; Size="4.1GB"},
            @{Name="phi3:mini"; Grade="중학생"; Size="2.3GB"}
        )
    }
    
    return $models
}

# 모델 선택
$selectedModels = Select-Models -ram $totalRAM

Write-Host "`n📋 다운로드할 모델:" -ForegroundColor Cyan
foreach ($model in $selectedModels) {
    Write-Host "  - $($model.Name) ($($model.Grade)용, $($model.Size))" -ForegroundColor White
}

# 사용자 확인
Write-Host "`n모델을 다운로드하시겠습니까? (y/n): " -NoNewline -ForegroundColor Yellow
$response = Read-Host
if ($response -ne 'y') {
    Write-Host "❌ 취소됨" -ForegroundColor Red
    exit
}

# 모델 다운로드
foreach ($model in $selectedModels) {
    Write-Host "`n📥 $($model.Name) 다운로드 중..." -ForegroundColor Yellow
    & ollama pull $model.Name
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ $($model.Name) 다운로드 완료!" -ForegroundColor Green
    } else {
        Write-Host "❌ $($model.Name) 다운로드 실패" -ForegroundColor Red
    }
}

# 모델 테스트
Write-Host "`n🧪 모델 테스트" -ForegroundColor Cyan
foreach ($model in $selectedModels) {
    Write-Host "`n테스트: $($model.Name)" -ForegroundColor Yellow
    $testPrompt = "안녕하세요! 간단히 자기소개해주세요."
    
    $response = & ollama run $model.Name $testPrompt --verbose 2>&1
    Write-Host $response -ForegroundColor Gray
}

Write-Host "`n✅ 모든 설정 완료!" -ForegroundColor Green
Write-Host "📌 설치된 모델 목록:" -ForegroundColor Cyan
& ollama list
```

### 🧪 모델 테스트 명령어

```bash
# 개별 모델 테스트
ollama run qwen2.5:32b "피타고라스 정리를 설명해주세요"
ollama run llama3.2:13b "한국 역사에서 중요한 사건을 알려주세요"
ollama run gemma2:9b "광합성이 무엇인지 쉽게 설명해주세요"

# 모델 목록 확인
ollama list

# 모델 정보 확인
ollama show qwen2.5:32b
```

---

## 4. 프로젝트 통합

### 📁 프로젝트 구조
```
new-studymate-llm/
├── src/
│   ├── lib/
│   │   └── llm/
│   │       ├── ollama-client.ts    # Ollama 클라이언트
│   │       ├── model-config.ts     # 모델 설정
│   │       └── grade-prompts.ts    # 학년별 프롬프트
│   └── app/
│       └── api/
│           └── llm/
│               └── chat/
│                   └── route.ts     # API 엔드포인트
```

### 🔧 Ollama 클라이언트 구현

```typescript
// src/lib/llm/ollama-client.ts
import { ModelConfig, GradeLevel } from './model-config';

export class OllamaClient {
  private baseUrl: string;
  private modelConfig: ModelConfig;
  
  constructor(baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
    this.modelConfig = new ModelConfig();
  }
  
  // 학년별 모델 자동 선택
  getModelByGrade(grade: GradeLevel): string {
    const models = {
      university: 'qwen2.5:32b',
      high: 'llama3.2:13b',
      middle: 'gemma2:9b'
    };
    
    return models[grade] || 'mistral:7b';
  }
  
  // 스트리밍 채팅
  async *streamChat(
    messages: any[],
    options: {
      grade?: GradeLevel;
      model?: string;
      temperature?: number;
      maxTokens?: number;
    } = {}
  ) {
    const model = options.model || this.getModelByGrade(options.grade || 'high');
    
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        options: {
          temperature: options.temperature || 0.7,
          num_predict: options.maxTokens || 2048,
        }
      })
    });
    
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line);
            yield data;
          } catch (e) {
            // JSON 파싱 에러 무시
          }
        }
      }
    }
  }
  
  // 모델 상태 확인
  async checkModelStatus(model: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      const data = await response.json();
      return data.models?.some((m: any) => m.name === model) || false;
    } catch {
      return false;
    }
  }
  
  // 모델 다운로드 진행 상황
  async pullModel(model: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/pull`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: model, stream: true })
    });
    
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line);
            console.log(`다운로드 진행: ${data.status}`);
          } catch (e) {
            // 에러 무시
          }
        }
      }
    }
  }
}
```

### 📝 학년별 프롬프트 시스템

```typescript
// src/lib/llm/grade-prompts.ts
export type GradeLevel = 'middle' | 'high' | 'university';

export class GradePromptManager {
  private systemPrompts = {
    middle: `당신은 중학생들을 위한 친근한 AI 선생님입니다.
- 쉽고 이해하기 쉬운 언어를 사용하세요
- 예시와 비유를 많이 활용하세요
- 격려하고 긍정적인 피드백을 제공하세요
- 기초 개념부터 차근차근 설명하세요`,
    
    high: `당신은 고등학생들을 위한 전문적인 AI 튜터입니다.
- 수능 및 내신 수준에 맞춰 설명하세요
- 문제 해결 과정을 단계별로 제시하세요
- 핵심 개념과 응용을 균형있게 다루세요
- 필요시 심화 내용도 제공하세요`,
    
    university: `당신은 대학생들을 위한 학술 AI 조교입니다.
- 전문적이고 학술적인 용어를 사용하세요
- 비판적 사고와 분석을 장려하세요
- 최신 연구와 이론을 참고하세요
- 깊이 있는 토론과 탐구를 지원하세요`
  };
  
  private responseStyles = {
    middle: {
      temperature: 0.8,
      maxTokens: 1500,
      style: 'conversational'
    },
    high: {
      temperature: 0.7,
      maxTokens: 2000,
      style: 'educational'
    },
    university: {
      temperature: 0.6,
      maxTokens: 3000,
      style: 'academic'
    }
  };
  
  getSystemPrompt(grade: GradeLevel): string {
    return this.systemPrompts[grade];
  }
  
  getResponseConfig(grade: GradeLevel) {
    return this.responseStyles[grade];
  }
  
  // 학년별 프롬프트 강화
  enhancePrompt(prompt: string, grade: GradeLevel): string {
    const enhancements = {
      middle: `${prompt}\n\n설명할 때 쉬운 예시를 들어주시고, 어려운 용어는 풀어서 설명해주세요.`,
      high: `${prompt}\n\n수능이나 내신 시험과 연관지어 설명해주시고, 핵심 포인트를 정리해주세요.`,
      university: `${prompt}\n\n학술적 관점에서 분석해주시고, 관련 이론이나 연구도 언급해주세요.`
    };
    
    return enhancements[grade] || prompt;
  }
}
```

---

## 5. 성능 최적화

### ⚡ 최적화 팁

#### 1. GPU 가속 활성화 (NVIDIA)
```bash
# CUDA 지원 확인
nvidia-smi

# 환경변수 설정
set OLLAMA_GPU_LAYERS=999
set OLLAMA_NUM_GPU=1
```

#### 2. 메모리 최적화
```bash
# 모델 언로드 시간 설정 (5분)
set OLLAMA_KEEP_ALIVE=5m

# 동시 로드 모델 수 제한
set OLLAMA_MAX_LOADED_MODELS=2

# 메모리 사용량 제한
set OLLAMA_MAX_RAM=16GB
```

#### 3. 응답 속도 개선
```typescript
// 모델 프리로드
async function preloadModels() {
  const models = ['gemma2:9b', 'mistral:7b', 'llama3.2:13b'];
  
  for (const model of models) {
    await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      body: JSON.stringify({
        model,
        prompt: 'test',
        keep_alive: '30m'
      })
    });
  }
}
```

### 📊 성능 모니터링

```typescript
// src/lib/llm/monitor.ts
export class PerformanceMonitor {
  private metrics: Map<string, any> = new Map();
  
  async measureResponseTime(model: string, prompt: string) {
    const start = Date.now();
    
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      body: JSON.stringify({ model, prompt })
    });
    
    const data = await response.json();
    const duration = Date.now() - start;
    
    this.metrics.set(model, {
      responseTime: duration,
      tokensPerSecond: data.eval_count / (data.eval_duration / 1e9),
      promptEvalTime: data.prompt_eval_duration / 1e6,
      timestamp: new Date()
    });
    
    return this.metrics.get(model);
  }
  
  getMetrics(model: string) {
    return this.metrics.get(model);
  }
  
  getAllMetrics() {
    return Array.from(this.metrics.entries());
  }
}
```

---

## 🚨 문제 해결

### 일반적인 문제와 해결책

#### 1. "Ollama is not running" 오류
```bash
# Windows
Start-Service Ollama
# 또는
ollama serve

# Mac/Linux
ollama serve &
```

#### 2. 메모리 부족 오류
```bash
# 더 작은 모델 사용
ollama pull phi3:mini  # 2.3GB
ollama pull tinyllama  # 637MB

# 양자화된 버전 사용
ollama pull llama3.2:7b-q4_0  # 4bit 양자화
```

#### 3. 느린 응답 속도
```bash
# GPU 사용 확인
ollama run gemma2:9b --verbose

# CPU 스레드 증가
set OLLAMA_NUM_THREADS=8
```

---

## 📚 추가 리소스

- [Ollama 공식 문서](https://github.com/ollama/ollama)
- [Ollama 모델 라이브러리](https://ollama.com/library)
- [Ollama API 문서](https://github.com/ollama/ollama/blob/main/docs/api.md)
- [모델 성능 벤치마크](https://github.com/ollama/ollama#benchmarks)

---

## 💡 팁과 트릭

1. **모델 전환 단축키**: 학년 선택 UI에서 자동 모델 전환
2. **캐싱 활용**: 자주 사용하는 프롬프트 캐싱
3. **배치 처리**: 여러 질문 동시 처리
4. **컨텍스트 관리**: 대화 히스토리 효율적 관리

---

**작성일**: 2025-09-04
**프로젝트**: StudyMate AI - 오픈소스 LLM 버전