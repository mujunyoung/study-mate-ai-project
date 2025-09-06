# StudyMate AI → 오픈소스 LLM 프로젝트 마이그레이션 계획
## 작성일: 2025-09-04

---

## 📦 재사용 가능한 파일 목록

### ✅ UI 컴포넌트 (/components/ui/*)
**shadcn/ui 기반 컴포넌트 - 완전 재사용 가능**
```
✅ button.tsx          - 버튼 컴포넌트
✅ input.tsx           - 입력 필드
✅ textarea.tsx        - 텍스트 영역
✅ label.tsx           - 라벨
✅ card.tsx            - 카드 레이아웃
✅ alert.tsx           - 알림 메시지
✅ badge.tsx           - 뱃지
✅ dialog.tsx          - 다이얼로그
✅ dropdown-menu.tsx   - 드롭다운 메뉴
✅ select.tsx          - 선택 컴포넌트
✅ tabs.tsx            - 탭 인터페이스
✅ avatar.tsx          - 아바타
✅ popover.tsx         - 팝오버
✅ tooltip.tsx         - 툴팁
✅ switch.tsx          - 토글 스위치
✅ slider.tsx          - 슬라이더
✅ progress.tsx        - 진행 표시기
✅ skeleton.tsx        - 스켈레톤 로더
✅ calendar.tsx        - 캘린더
✅ scroll-area.tsx     - 스크롤 영역
✅ resizable.tsx       - 크기 조절 패널
```

**커스텀 UI 컴포넌트**
```
✅ ThemeToggle.tsx     - 테마 전환 (다크/라이트)
✅ GradeSelector.tsx   - 학년 선택기
```

### ✅ 채팅 인터페이스 (/components/chat/*)
**LLM 독립적 컴포넌트 - API 수정 후 재사용**
```
✅ ChatMessage.tsx              - 메시지 표시 컴포넌트
✅ MessageInput.tsx             - 메시지 입력 컴포넌트
✅ MessageList.tsx              - 메시지 목록
✅ ConversationSidebar.tsx      - 대화 사이드바
✅ SearchPanel.tsx              - 검색 패널
✅ FileUploadButton.tsx         - 파일 업로드 버튼
✅ QuickDocumentButtons.tsx     - 빠른 문서 버튼
✅ PPTPreview.tsx               - PPT 미리보기
✅ DocumentPreview.tsx          - 문서 미리보기
⚠️ IntegratedChatInterface.tsx  - 수정 필요 (API 연동 부분)
```

### ✅ 유틸리티 함수 (/lib/utils/*)
**프레임워크 독립적 유틸리티**
```
✅ utils.ts            - cn(), 날짜 포맷팅, 헬퍼 함수
✅ animations.ts       - Framer Motion 애니메이션
```

### ✅ 스타일시트
```
✅ /app/globals.css    - 전역 스타일 (Tailwind CSS)
✅ /components/artifacts/artifacts.css - 아티팩트 스타일
```

### ✅ 기타 재사용 가능 컴포넌트
```
✅ /components/ErrorBoundary.tsx        - 에러 경계
✅ /components/layout/Header.tsx        - 헤더
✅ /components/layout/Sidebar.tsx       - 사이드바
✅ /components/providers/ThemeProvider.tsx - 테마 제공자
✅ /components/tasks/TaskManager.tsx    - 작업 관리자
✅ /components/FileUploader.tsx         - 파일 업로더
```

### ✅ 문서 생성 컴포넌트
```
✅ /components/documents/DocumentPreview.tsx   - 문서 미리보기
✅ /components/documents/PPTGenerator.tsx      - PPT 생성기
✅ /components/documents/ReportGenerator.tsx   - 보고서 생성기
✅ /components/documents/LetterGenerator.tsx   - 편지 생성기
```

### ✅ Artifacts 시스템
```
✅ /components/artifacts/ArtifactsPanel.tsx
✅ /components/artifacts/ArtifactsLayout.tsx
✅ /components/artifacts/ArtifactsEditor.tsx
✅ /components/artifacts/ArtifactsPreview.tsx
✅ /components/artifacts/ArtifactsToolbar.tsx
✅ /components/artifacts/core/ArtifactPortal.tsx
✅ /components/artifacts/core/ArtifactRenderer.tsx
✅ /components/artifacts/ui/ArtifactButton.tsx
✅ /components/artifacts/types/*.tsx
✅ /types/artifact.ts
```

### ✅ 설정 파일
```
✅ tailwind.config.ts   - Tailwind 설정
✅ components.json      - shadcn/ui 설정
✅ tsconfig.json        - TypeScript 설정
✅ next.config.js       - Next.js 설정 (수정 필요)
✅ package.json         - 의존성 (정리 필요)
```

---

## ❌ 폐기할 파일 목록

### API 라우트 (전체 교체 필요)
```
❌ /app/api/claude/route.ts         - Claude API
❌ /app/api/gpt/route.ts            - OpenAI GPT API
❌ /app/api/chat/route.ts           - 채팅 API (재구현 필요)
❌ /app/api/test/route.ts           - 테스트 API
```

### LLM 제공자별 라이브러리
```
❌ /lib/api/ai-models.ts            - OpenAI/Claude 모델 관리
❌ /lib/prompts/grade-prompts.ts    - 제공자별 프롬프트 (재작성 필요)
```

### 문서 생성 API (오픈소스 LLM으로 교체)
```
❌ /app/api/ppt/generate/route.ts
❌ /app/api/documents/generate-ppt/route.ts
❌ /app/api/files/parse-pdf/route.ts
❌ /app/api/files/parse-word/route.ts
```

### 유료 API 관련
```
❌ /lib/budget/budget-tracker.ts    - API 비용 추적 (불필요)
```

---

## 🔄 수정이 필요한 파일

### API 연동 부분 교체 필요
```
⚠️ /components/chat/IntegratedChatInterface.tsx
   - Claude/GPT API 호출 → 오픈소스 LLM API로 교체
   
⚠️ /hooks/useChat.ts
   - API 엔드포인트 변경
   
⚠️ /lib/supabase/conversations.ts
   - model_type 필드 업데이트 (claude/gpt → ollama/llama 등)
```

### 학술 검색 (선택적)
```
? /lib/academic/academic-chat-integration.ts
? /lib/academic/pubmed-api.ts
? /lib/academic/arxiv-api.ts
? /components/academic/AcademicSearch.tsx
```

---

## 🚀 새 프로젝트 구조 (제안)

```
new-studymate-llm/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── llm/              # 오픈소스 LLM API
│   │   │   │   ├── chat/         # Ollama/LlamaCpp 연동
│   │   │   │   ├── embed/        # 임베딩 API
│   │   │   │   └── models/       # 모델 관리
│   │   │   └── documents/        # 문서 생성 (LLM 사용)
│   │   └── (main)/               # 메인 앱
│   ├── components/
│   │   ├── ui/                   # ✅ 완전 재사용
│   │   ├── chat/                 # ✅ 대부분 재사용
│   │   ├── artifacts/            # ✅ 완전 재사용
│   │   ├── documents/            # ✅ 완전 재사용
│   │   └── layout/               # ✅ 완전 재사용
│   ├── lib/
│   │   ├── llm/                  # 🆕 오픈소스 LLM 클라이언트
│   │   │   ├── ollama.ts         # Ollama 통합
│   │   │   ├── llamacpp.ts       # llama.cpp 서버
│   │   │   └── vllm.ts           # vLLM 서버
│   │   ├── rag/                  # 🆕 RAG 시스템
│   │   │   ├── vectordb.ts       # 벡터 DB (ChromaDB/Qdrant)
│   │   │   └── retrieval.ts      # 검색 로직
│   │   └── utils/                # ✅ 완전 재사용
│   └── styles/
│       └── globals.css           # ✅ 완전 재사용
└── public/                       # ✅ 완전 재사용
```

---

## 📝 마이그레이션 스크립트

```bash
#!/bin/bash
# migration.sh - 새 프로젝트로 파일 복사

# 1. 새 프로젝트 생성
npx create-next-app@latest new-studymate-llm --typescript --tailwind --app

# 2. UI 컴포넌트 복사
cp -r studymate-ai/src/components/ui new-studymate-llm/src/components/
cp -r studymate-ai/src/components/chat new-studymate-llm/src/components/
cp -r studymate-ai/src/components/artifacts new-studymate-llm/src/components/
cp -r studymate-ai/src/components/documents new-studymate-llm/src/components/
cp -r studymate-ai/src/components/layout new-studymate-llm/src/components/

# 3. 유틸리티 복사
cp studymate-ai/src/lib/utils.ts new-studymate-llm/src/lib/
cp studymate-ai/src/lib/animations.ts new-studymate-llm/src/lib/

# 4. 스타일 복사
cp studymate-ai/src/app/globals.css new-studymate-llm/src/app/

# 5. 설정 파일 복사
cp studymate-ai/tailwind.config.ts new-studymate-llm/
cp studymate-ai/components.json new-studymate-llm/

# 6. 타입 정의 복사
cp -r studymate-ai/src/types new-studymate-llm/src/
```

---

## 🔧 오픈소스 LLM 통합 옵션

### 로컬 실행 옵션
1. **Ollama** (추천)
   - 간단한 설치 및 관리
   - 다양한 모델 지원 (Llama, Mistral, Gemma 등)
   - REST API 제공

2. **llama.cpp 서버**
   - 가장 가벼운 옵션
   - GGUF 형식 모델 지원
   - CPU/GPU 모두 지원

3. **vLLM**
   - 고성능 서빙
   - GPU 최적화
   - 대규모 배포용

### 클라우드 옵션
1. **Hugging Face Inference API**
   - 무료 티어 제공
   - 다양한 모델 선택

2. **Replicate**
   - Pay-as-you-go
   - 간단한 API

3. **Together AI**
   - 오픈소스 모델 호스팅
   - 합리적인 가격

---

## ⚡ 추가 권장사항

### 새로운 기능 추가 고려
1. **RAG (Retrieval Augmented Generation)**
   - ChromaDB/Qdrant 통합
   - 문서 임베딩 및 검색

2. **로컬 임베딩**
   - Sentence Transformers
   - 한국어 임베딩 모델

3. **프롬프트 최적화**
   - 오픈소스 모델별 최적화
   - Few-shot 예제 관리

4. **모델 관리 UI**
   - 모델 선택/전환
   - 파라미터 조정
   - 성능 모니터링

---

**Note**: 이 계획은 기존 프로젝트의 UI/UX를 최대한 보존하면서 
LLM 백엔드만 오픈소스로 교체하는 것을 목표로 합니다.