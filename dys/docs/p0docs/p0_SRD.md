# ⚙️ Phase 0 SRD: 시스템 환경 및 아키텍처

## 1. 기술 스택 확정
- **Frontend**: React 18+, Vite
- **Language**: JavaScript (ES6+) 또는 TypeScript (권장)
- **Routing**: React Router v6+ (Browser Router)
- **State Management**: React Context API (Auth, Theme 등 전역 상태용)
- **Styling**: Tailwind CSS
- **Backend Integration**: Firebase SDK v10 (Auth, Firestore, Storage)
- **AI Engine**: OpenAI API (GPT-4o)

## 2. 시스템 요구사항

### 2.1 개발 환경 표준화
- **Linting**: ESLint 설정 (React Hooks, unused imports 검사)
- **Formatting**: Prettier 설정 (Single quote, 2 spaces 등)
- **Path Alias**: `src/`를 `@/`로 참조할 수 있도록 `vite.config.js` 설정

### 2.2 인증 시스템 (Authentication)
- Firebase Authentication을 연동하여 `AuthContext`를 구현한다.
- **초기 설정**: 익명 인증 활성화
- 앱 로드 시 인증 상태를 체크하는 로딩 화면(Splash Screen)이 있어야 한다.

### 2.3 환경 변수 및 보안 관리
- **Frontend (.env)**: Firebase Config 등 공개 가능한 키만 포함한다.
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN` 등
- **Backend (Secret Manager)**: OpenAI API Key 등 민감한 정보는 GCP Secret Manager에 저장한다.
  - Cloud Functions 배포 시 Secret Manager에서 키를 주입받아 사용한다.
  - 로컬 개발 시에는 `.env.local` 또는 Firebase Emulator 설정을 통해 키를 관리하되, Git에 커밋하지 않는다.

## 3. 데이터베이스 준비
- **데이터베이스 이름**: `dysproto`
- **모드**: Standard (네이티브 모드)
- **리전**: `asia-northeast3`
- **초기 컬렉션**: `image`
- **보안 규칙**: 테스트 모드 (2025-12-19까지)
- Firestore 인덱싱이나 구체적인 컬렉션 생성은 각 Phase에서 진행하되, Phase 0에서는 Firebase 프로젝트 연결 상태를 검증한다.

## 4. Storage 설정
- **Bucket**: `gs://dysproto.firebasestorage.app`
- **리전**: `us-east-1`
- **용도**: 이미지 파일 저장

