# StudyMate AI - AI 학습 도우미 플랫폼

중학생부터 대학생까지, 학습 수준에 맞춘 AI 학습 도우미 플랫폼입니다.

## 🚀 주요 기능

### 1. AI 채팅
- Claude 3와 GPT-4 모델 선택 가능
- 학년별 맞춤 응답 (중학생/고등학생/대학생)
- 실시간 스트리밍 응답
- 대화 히스토리 저장

### 2. 문서 생성
- **PPT 생성**: AI가 주제에 맞는 프레젠테이션 자동 생성
- **보고서 작성**: 체계적인 보고서를 PDF로 생성
- **편지 작성**: 상황에 맞는 공식/비공식 편지 작성

### 3. 과제 관리
- 칸반 보드 형식의 과제 관리
- 우선순위 및 마감일 설정
- 상태별 분류 (대기중/진행중/완료)

### 4. 파일 업로드
- 드래그 앤 드롭 파일 업로드
- PDF, Word, 이미지 파일 지원
- 업로드 진행률 표시

## 🛠 기술 스택

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Radix UI
- **Backend**: Supabase (인증, 데이터베이스, 스토리지)
- **AI Integration**: Anthropic Claude API, OpenAI GPT API
- **문서 생성**: PptxGenJS, jsPDF
- **기타**: React Hook Form, Zod, React Markdown

## 📦 설치 방법

### 1. 프로젝트 클론
```bash
git clone [repository-url]
cd studymate-ai
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 환경 변수 설정
`.env.local` 파일을 생성하고 다음 내용을 추가:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# AI APIs
ANTHROPIC_API_KEY=your_anthropic_api_key
OPENAI_API_KEY=your_openai_api_key
```

### 4. Supabase 설정
1. [Supabase](https://supabase.com)에서 프로젝트 생성
2. `supabase/schema.sql` 파일의 SQL을 실행하여 데이터베이스 스키마 생성
3. Authentication 설정에서 이메일 인증 활성화

### 5. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

## 📁 프로젝트 구조

```
studymate-ai/
├── src/
│   ├── app/               # Next.js 14 App Router
│   │   ├── (auth)/        # 인증 관련 페이지
│   │   ├── (main)/        # 메인 앱 페이지
│   │   └── api/           # API 라우트
│   ├── components/        # React 컴포넌트
│   │   ├── chat/          # 채팅 관련 컴포넌트
│   │   ├── documents/     # 문서 생성 컴포넌트
│   │   ├── layout/        # 레이아웃 컴포넌트
│   │   ├── tasks/         # 과제 관리 컴포넌트
│   │   └── ui/            # UI 컴포넌트
│   ├── lib/               # 유틸리티 및 라이브러리
│   │   ├── api/           # API 관련 유틸리티
│   │   ├── ppt/           # PPT 생성 엔진
│   │   ├── prompts/       # AI 프롬프트
│   │   ├── report/        # 보고서 생성 엔진
│   │   └── supabase/      # Supabase 클라이언트
│   ├── hooks/             # Custom React Hooks
│   └── types/             # TypeScript 타입 정의
└── supabase/              # Supabase 스키마
```

## 🚀 배포

### Vercel 배포
1. [Vercel](https://vercel.com)에 GitHub 리포지토리 연결
2. 환경 변수 설정
3. 자동 배포

## 📝 라이선스
MIT License

## 🤝 기여
Pull Request와 이슈 제출을 환영합니다!
