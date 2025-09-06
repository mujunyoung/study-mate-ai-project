# StudyMate AI - Working Features Inventory
## Created: 2025-09-04 22:28:50

> **백업 완료**: `studymate-ai-backup-20250904_222850/`

---

## 📋 프로젝트 개요

StudyMate AI는 학생들을 위한 AI 기반 학습 도우미 애플리케이션으로, Claude API와 Supabase를 활용한 Next.js 14 프로젝트입니다.

---

## ✅ 작동하는 핵심 기능

### 1. 🎨 UI 컴포넌트 (재사용 가능)

#### **기본 UI 컴포넌트 (shadcn/ui 기반)**
- ✅ `Button` - 다양한 변형과 크기 지원
- ✅ `Input` - 폼 입력 컴포넌트
- ✅ `Textarea` - 멀티라인 텍스트 입력
- ✅ `Label` - 폼 라벨
- ✅ `Card` - 카드 레이아웃
- ✅ `Alert` - 알림 메시지
- ✅ `Badge` - 상태 뱃지
- ✅ `Dialog` - 모달 다이얼로그
- ✅ `Dropdown Menu` - 드롭다운 메뉴
- ✅ `Select` - 선택 컴포넌트
- ✅ `Switch` - 토글 스위치
- ✅ `Tabs` - 탭 인터페이스
- ✅ `Avatar` - 사용자 아바타
- ✅ `Popover` - 팝오버
- ✅ `Tooltip` - 툴팁
- ✅ `Progress` - 진행 표시기
- ✅ `Skeleton` - 로딩 스켈레톤
- ✅ `Calendar` - 캘린더
- ✅ `Scroll Area` - 스크롤 영역
- ✅ `Resizable` - 크기 조절 패널
- ✅ `Slider` - 슬라이더

#### **커스텀 UI 컴포넌트**
- ✅ `ThemeToggle` - 다크/라이트 모드 전환
- ✅ `GradeSelector` - 학년 선택기 (중학교/고등학교/대학교)
- ✅ `ErrorBoundary` - 에러 경계 컴포넌트

#### **레이아웃 컴포넌트**
- ✅ `Header` - 헤더 컴포넌트
- ✅ `Sidebar` - 사이드바 네비게이션
- ✅ `ThemeProvider` - 테마 컨텍스트 제공자

### 2. 💬 채팅 기능 컴포넌트

- ✅ `IntegratedChatInterface` - 통합 채팅 인터페이스
- ✅ `ChatMessage` - 채팅 메시지 표시
- ✅ `MessageInput` - 메시지 입력 컴포넌트
- ✅ `MessageList` - 메시지 목록
- ✅ `ConversationSidebar` - 대화 사이드바
- ✅ `SearchPanel` - 검색 패널
- ✅ `FileUploadButton` - 파일 업로드 버튼
- ✅ `QuickDocumentButtons` - 빠른 문서 버튼
- ✅ `PPTPreview` - PPT 미리보기

### 3. 🎭 Artifacts 시스템 (Claude Artifacts 유사)

- ✅ `ArtifactsPanel` - 아티팩트 패널
- ✅ `ArtifactsLayout` - 아티팩트 레이아웃
- ✅ `ArtifactsEditor` - 코드 편집기
- ✅ `ArtifactsPreview` - 미리보기
- ✅ `ArtifactsToolbar` - 도구 모음
- ✅ `ArtifactPortal` - 포털 렌더링
- ✅ `ArtifactRenderer` - 렌더러
- ✅ `ArtifactButton` - 아티팩트 버튼

#### **아티팩트 타입**
- ✅ `CodeArtifact` - 코드 아티팩트
- ✅ `ChartArtifact` - 차트 아티팩트
- ✅ `DocumentArtifact` - 문서 아티팩트
- ✅ `ComponentArtifact` - 컴포넌트 아티팩트

### 4. 📄 문서 생성 기능

- ✅ `DocumentPreview` - 문서 미리보기
- ✅ `PPTGenerator` - PPT 생성기
- ✅ `ReportGenerator` - 보고서 생성기
- ✅ `LetterGenerator` - 편지 생성기

### 5. 🎓 학술 검색 기능

- ✅ `AcademicSearch` - 학술 검색 컴포넌트
- ✅ PubMed API 통합
- ✅ arXiv API 통합
- ✅ 한국 학술 검색 지원

### 6. ✏️ 작업 관리

- ✅ `TaskManager` - 작업 관리자 컴포넌트

### 7. 📁 파일 처리

- ✅ `FileUploader` - 파일 업로더 컴포넌트
- ✅ 파일 처리 유틸리티

---

## 🗄️ 데이터베이스 스키마 (Supabase PostgreSQL)

### 테이블 구조

#### **users** (사용자)
```sql
- id: UUID (Primary Key)
- email: TEXT (Unique, Not Null)
- name: TEXT (Not Null)
- grade_level: TEXT (middle/high/university)
- subscription_tier: TEXT (free/premium, default: free)
- created_at: TIMESTAMPTZ
```

#### **conversations** (대화)
```sql
- id: UUID (Primary Key)
- user_id: UUID (Foreign Key → users)
- title: TEXT
- model_type: TEXT (claude/gpt)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

#### **messages** (메시지)
```sql
- id: UUID (Primary Key)
- conversation_id: UUID (Foreign Key → conversations)
- role: TEXT (user/assistant/system)
- content: TEXT
- created_at: TIMESTAMPTZ
```

#### **documents** (문서)
```sql
- id: UUID (Primary Key)
- user_id: UUID (Foreign Key → users)
- type: TEXT (ppt/report/letter)
- title: TEXT
- content: TEXT
- grade_level: TEXT (middle/high/university)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

#### **tasks** (작업)
```sql
- id: UUID (Primary Key)
- user_id: UUID (Foreign Key → users)
- title: TEXT
- description: TEXT
- status: TEXT (pending/in_progress/completed)
- priority: TEXT (low/medium/high/urgent)
- due_date: TIMESTAMPTZ
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

### Row Level Security (RLS)
- ✅ 모든 테이블에 RLS 활성화
- ✅ 사용자는 자신의 데이터만 접근 가능
- ✅ CRUD 권한 정책 구현

---

## 🔐 인증 시스템

### Supabase Auth 통합
- ✅ 이메일/비밀번호 인증
- ✅ 소셜 로그인 지원 (OAuth)
- ✅ 세션 관리
- ✅ 보호된 라우트 구현
- ✅ 인증 미들웨어

### 인증 관련 파일
- `/src/lib/supabase/client.ts` - 클라이언트 초기화
- `/src/lib/supabase/server.ts` - 서버 사이드 인증
- `/src/app/auth/callback/route.ts` - OAuth 콜백 처리

---

## 🛠️ 유틸리티 함수 및 라이브러리

### API 통합
- ✅ **Claude API 통합** (`/src/app/api/claude/route.ts`)
  - Anthropic Claude 3 지원
  - 스트리밍 응답
  - 에러 처리

- ✅ **AI 모델 관리** (`/src/lib/api/ai-models.ts`)
  - 모델 선택
  - 요청 처리
  - 응답 파싱

### 캐싱 시스템
- ✅ **Redis 캐시** (`/src/lib/cache/redis-cache.ts`)
  - 응답 캐싱
  - 성능 최적화

### 파일 처리
- ✅ **파일 프로세서** (`/src/lib/files/file-processor.ts`)
  - 파일 업로드
  - 형식 변환
  - 검증

### 예산 추적
- ✅ **Budget Tracker** (`/src/lib/budget/budget-tracker.ts`)
  - API 사용량 추적
  - 비용 계산

### 보고서 엔진
- ✅ **Report Engine** (`/src/lib/report/report-engine.ts`)
  - 보고서 생성
  - 템플릿 처리

### Prompts 시스템
- ✅ **학년별 프롬프트** (`/src/lib/prompts/grade-prompts.ts`)
  - 중학교/고등학교/대학교 맞춤 프롬프트
  - 난이도 조절

### 애니메이션
- ✅ **Animation Utils** (`/src/lib/animations.ts`)
  - Framer Motion 통합
  - 재사용 가능한 애니메이션

### Artifact 감지
- ✅ **Artifact Detector** (`/src/lib/artifactDetector.ts`)
  - Claude artifacts 형식 감지
  - 자동 파싱

### 대화 관리
- ✅ **Conversations API** (`/src/lib/supabase/conversations.ts`)
  - CRUD 작업
  - 실시간 동기화

### 검색 기능
- ✅ **Korean Search API** (`/src/lib/api/korean-search.ts`)
  - 한국어 검색 지원
  - Naver API 통합 가능

### 유틸리티
- ✅ **Utils** (`/src/lib/utils.ts`)
  - cn() - 클래스 이름 병합
  - 날짜 포맷팅
  - 기타 헬퍼 함수

---

## 📦 주요 의존성

### 프레임워크 & 런타임
- Next.js 14 (App Router)
- React 18
- TypeScript 5

### UI & 스타일링
- Tailwind CSS
- shadcn/ui
- Radix UI
- Framer Motion
- Lucide React (아이콘)

### 백엔드 & 데이터베이스
- Supabase (PostgreSQL + Auth)
- Redis (캐싱)

### AI & API
- Anthropic Claude SDK
- OpenAI SDK (GPT 지원)

### 개발 도구
- ESLint
- Prettier
- Jest (테스팅)

---

## 🚀 환경 변수 (.env.local)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI APIs
ANTHROPIC_API_KEY=
OPENAI_API_KEY=

# Redis
REDIS_URL=

# Academic Search
PUBMED_API_KEY=
ARXIV_API_KEY=

# Korean Search (Optional)
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
```

---

## 📂 프로젝트 구조

```
studymate-ai/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (main)/             # 메인 레이아웃
│   │   ├── api/                # API 라우트
│   │   └── auth/               # 인증 관련
│   ├── components/             # React 컴포넌트
│   │   ├── ui/                # 기본 UI 컴포넌트
│   │   ├── chat/              # 채팅 관련
│   │   ├── artifacts/         # Artifacts 시스템
│   │   ├── documents/         # 문서 생성
│   │   ├── academic/          # 학술 검색
│   │   ├── layout/            # 레이아웃
│   │   └── providers/         # Context Providers
│   ├── lib/                   # 유틸리티 & 라이브러리
│   │   ├── api/               # API 통합
│   │   ├── supabase/          # Supabase 클라이언트
│   │   ├── cache/             # 캐싱
│   │   ├── files/             # 파일 처리
│   │   └── prompts/           # AI 프롬프트
│   ├── hooks/                 # Custom React Hooks
│   ├── types/                 # TypeScript 타입
│   └── stores/                # 상태 관리 (Zustand)
├── public/                    # 정적 파일
├── supabase/                  # 데이터베이스 스키마
└── __tests__/                 # 테스트 파일
```

---

## 🎯 다음 단계 권장사항

### 즉시 사용 가능한 기능
1. **UI 컴포넌트 시스템** - 모든 shadcn/ui 컴포넌트 재사용 가능
2. **인증 시스템** - Supabase Auth 완전 통합
3. **채팅 인터페이스** - Claude API 연동 완료
4. **Artifacts 시스템** - 코드/문서 렌더링 가능
5. **데이터베이스** - 스키마 및 RLS 정책 구현 완료

### 추가 개발 필요 부분
1. **성능 최적화** - 캐싱 전략 개선
2. **에러 처리** - 더 강력한 에러 복구 메커니즘
3. **테스트** - 단위 테스트 및 E2E 테스트 추가
4. **문서화** - API 문서 및 컴포넌트 스토리북
5. **모니터링** - 로깅 및 분석 도구 통합

---

## 📞 연락처 & 지원

이 문서는 2025-09-04 기준으로 작성되었습니다.
백업 폴더: `studymate-ai-backup-20250904_222850/`

---

**Note**: 이 인벤토리는 현재 작동하는 기능을 중심으로 작성되었습니다. 
각 기능의 상세한 사용법은 해당 컴포넌트 파일의 주석을 참고하세요.