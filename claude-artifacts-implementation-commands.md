# 🎯 Claude Artifacts 100% 구현 - 클로드 코드 명령어 세트

## 📌 사전 준비사항
**현재 프로젝트 상태**: StudyMate AI (Next.js 14, TypeScript, Tailwind CSS, shadcn/ui)
**목표**: Claude의 Artifacts와 동일한 분할 화면 미리보기 시스템 구현

---

## 🚀 STEP 1: 필수 패키지 설치 (5분)

```bash
클로드 코드에게 복사하세요:

StudyMate AI 프로젝트에서 Claude Artifacts 기능 구현을 위한 패키지를 설치해주세요.

다음 명령어를 실행:
npm install @monaco-editor/react react-live react-markdown remark-gfm rehype-highlight @uiw/react-md-editor react-split-pane-v2 html2canvas jspdf file-saver prismjs @types/prismjs framer-motion lucide-react

개발 의존성 설치:
npm install --save-dev @types/file-saver @types/html2canvas
```

---

## 🚀 STEP 2: Artifacts 컨텍스트 및 타입 정의 (10분)

```bash
클로드 코드에게 복사하세요:

src/contexts/ArtifactsContext.tsx 파일을 생성하고 다음 내용을 구현해주세요:

1. Artifact 타입 정의:
   - id: string (고유 식별자)
   - type: 'code' | 'react' | 'html' | 'markdown' | 'svg' | 'mermaid'
   - language: string (프로그래밍 언어)
   - title: string (아티팩트 제목)
   - content: string (콘텐츠)
   - createdAt: Date
   - updatedAt: Date
   - version: number (버전 관리)

2. ArtifactsContext 생성:
   - artifacts: Artifact[] (아티팩트 목록)
   - activeArtifactId: string | null (현재 활성 아티팩트)
   - addArtifact: (artifact: Artifact) => void
   - updateArtifact: (id: string, content: string) => void
   - deleteArtifact: (id: string) => void
   - setActiveArtifact: (id: string) => void

3. useArtifacts 커스텀 훅 생성

4. ArtifactsProvider 컴포넌트로 Context 제공
```

---

## 🚀 STEP 3: 분할 레이아웃 컴포넌트 (15분)

```bash
클로드 코드에게 복사하세요:

src/components/artifacts/ArtifactsLayout.tsx 파일을 생성해주세요.

구현 요구사항:
1. react-split-pane-v2를 사용한 좌우 분할 레이아웃
2. 왼쪽: 채팅 영역 (기본 60% 너비)
3. 오른쪽: Artifacts 미리보기 영역 (기본 40% 너비)
4. 드래그로 크기 조절 가능
5. 최소 너비: 각각 300px
6. 모바일에서는 탭 전환 방식으로 변경
7. 다크모드 지원
8. 애니메이션 효과 (framer-motion 사용)
```

---

## 🚀 STEP 4: Artifacts 에디터 컴포넌트 (20분)

```bash
클로드 코드에게 복사하세요:

src/components/artifacts/ArtifactsEditor.tsx 파일을 생성해주세요.

Monaco Editor를 사용한 코드 편집기 구현:
1. @monaco-editor/react 통합
2. 언어별 syntax highlighting
3. 자동완성 기능
4. 테마 설정 (light/dark 모드 연동)
5. 폰트 크기 조절 기능
6. 미니맵 토글
7. 실시간 에러 표시
8. Cmd/Ctrl + S로 저장
9. 언어 자동 감지
10. 줄 번호, 들여쓰기 가이드
```

---

## 🚀 STEP 5: Artifacts 프리뷰 컴포넌트 (25분)

```bash
클로드 코드에게 복사하세요:

src/components/artifacts/ArtifactsPreview.tsx 파일을 생성해주세요.

타입별 프리뷰 렌더러 구현:

1. React 컴포넌트 (type: 'react'):
   - react-live 사용
   - 실시간 컴포넌트 렌더링
   - 에러 바운더리 구현
   - props 편집 기능

2. HTML (type: 'html'):
   - iframe sandboxing
   - CSS/JS 포함 렌더링
   - XSS 방지

3. Markdown (type: 'markdown'):
   - react-markdown 사용
   - GFM 지원
   - 코드 블록 하이라이팅
   - 링크 새 탭 열기

4. SVG (type: 'svg'):
   - 직접 렌더링
   - 줌/팬 기능
   - 다운로드 옵션

5. 일반 코드 (type: 'code'):
   - Prism.js 하이라이팅
   - 줄 번호 표시
   - 복사 버튼

6. Mermaid 다이어그램:
   - mermaid.js 통합
   - 실시간 렌더링
```

---

## 🚀 STEP 6: Artifacts 툴바 컴포넌트 (15분)

```bash
클로드 코드에게 복사하세요:

src/components/artifacts/ArtifactsToolbar.tsx 파일을 생성해주세요.

Claude와 동일한 툴바 구현:
1. 상단 툴바 레이아웃
2. 아티팩트 제목 표시/편집
3. 버튼 구현:
   - 복사 (클립보드 API)
   - 다운로드 (적절한 확장자로)
   - 전체화면 토글
   - 새 탭에서 열기
   - 코드/프리뷰 전환
4. 파일 타입 아이콘 표시
5. 버전 표시 (v1, v2...)
6. 툴팁 추가 (모든 버튼)
7. 키보드 단축키 표시
```

---

## 🚀 STEP 7: 자동 Artifact 감지 시스템 (20분)

```bash
클로드 코드에게 복사하세요:

src/lib/artifactDetector.ts 파일을 생성해주세요.

AI 응답에서 Artifact 자동 감지:

1. 감지 규칙:
   - 코드 블록 (```언어명)
   - 20줄 이상의 코드
   - HTML/React 컴포넌트
   - 마크다운 문서
   - SVG 태그
   - Mermaid 다이어그램

2. 파싱 함수:
   - extractArtifacts(content: string): Artifact[]
   - detectLanguage(code: string): string
   - shouldCreateArtifact(content: string): boolean

3. 메타데이터 추출:
   - 제목 자동 생성
   - 언어 감지
   - 타입 분류
```

---

## 🚀 STEP 8: 채팅 통합 (15분)

```bash
클로드 코드에게 복사하세요:

기존 채팅 컴포넌트를 수정해주세요:

src/components/chat/ChatInterface.tsx 수정:

1. ArtifactsContext 연결
2. AI 응답 수신 시:
   - artifactDetector 실행
   - 감지된 Artifact 자동 생성
   - 프리뷰 패널 자동 열기
3. 메시지에 Artifact 참조 표시
4. 클릭하면 해당 Artifact로 전환
5. 인라인 코드는 Artifact 생성 안 함
```

---

## 🚀 STEP 9: 상태 관리 및 동기화 (10분)

```bash
클로드 코드에게 복사하세요:

src/hooks/useArtifactSync.ts 파일을 생성해주세요:

실시간 동기화 구현:
1. 편집기 변경사항 디바운싱 (500ms)
2. 프리뷰 자동 업데이트
3. localStorage 자동 저장
4. 실행 취소/다시 실행 (Ctrl+Z/Y)
5. 버전 히스토리 관리
```

---

## 🚀 STEP 10: 스타일링 및 애니메이션 (10분)

```bash
클로드 코드에게 복사하세요:

src/styles/artifacts.css 파일을 생성해주세요:

Claude와 동일한 스타일 구현:
1. 분할선 스타일 (3px, 호버 시 강조)
2. 패널 그림자 효과
3. 스무스한 리사이즈 애니메이션
4. 툴바 그라데이션
5. 버튼 호버 효과
6. 다크모드 색상 팔레트
7. 모바일 반응형 스타일
```

---

## 🚀 STEP 11: 보안 및 성능 최적화 (10분)

```bash
클로드 코드에게 복사하세요:

src/lib/security.ts 파일을 생성해주세요:

1. XSS 방지:
   - DOMPurify 통합
   - iframe sandbox 속성
   - CSP 헤더 설정

2. 성능 최적화:
   - 코드 스플리팅
   - 레이지 로딩
   - 메모이제이션
   - 가상 스크롤 (큰 파일)
```

---

## 🚀 STEP 12: 메인 페이지 통합 (5분)

```bash
클로드 코드에게 복사하세요:

src/app/page.tsx를 수정해주세요:

1. ArtifactsProvider로 감싸기
2. ArtifactsLayout 컴포넌트 사용
3. 기존 채팅을 왼쪽 패널에 배치
4. 오른쪽에 ArtifactsPreview 배치
5. 모바일 조건부 렌더링
```

---

## 🎉 완료 후 테스트

```bash
테스트 시나리오:

1. "React 컴포넌트로 투두리스트 만들어줘" 입력
2. 자동으로 오른쪽에 미리보기 생성 확인
3. 코드 수정 시 실시간 반영 확인
4. 복사/다운로드 기능 테스트
5. 다크모드 전환 테스트
6. 모바일 반응형 테스트
```

---

## 📝 추가 개선사항 (선택)

```bash
시간이 남으면 구현:

1. 공유 기능 (URL 생성)
2. 협업 기능 (실시간 동기화)
3. 템플릿 라이브러리
4. AI 코드 자동완성
5. 깃허브 직접 커밋
```

---

## ⚠️ 주의사항

- 각 단계마다 `npm run dev`로 확인
- 에러 발생 시 콘솔 로그 확인
- 타입 에러는 무시하지 말고 수정
- 커밋은 기능 단위로 자주

**예상 소요시간: 총 2-3시간**