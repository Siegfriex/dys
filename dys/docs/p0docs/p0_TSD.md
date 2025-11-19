# 🏗️ Phase 0 TSD: 기술 구현 명세

## 1. 디렉토리 구조 (Directory Structure)
이 구조를 `main` 브랜치에 강제 적용하여 향후 병합 충돌을 방지한다.

```text
src/
├── assets/          # 이미지, 폰트 등 정적 파일
├── components/      # 공통 컴포넌트
│   ├── layout/      # Header, Sidebar, Footer, MainLayout
│   ├── ui/          # Button, Input, Card, Modal (Atomic 단위)
│   └── auth/        # ProtectedRoute, LoginButton
├── contexts/        # 전역 상태 (AuthContext.jsx)
├── hooks/           # 커스텀 훅 (useAuth, useFirestore)
├── lib/             # 외부 라이브러리 설정
│   ├── firebase.js  # Firebase 초기화 코드
│   └── openai.js    # OpenAI 클라이언트 설정 (Frontend용 아님, 참고용)
├── pages/           # 라우트 페이지 컴포넌트
│   ├── Home.jsx
│   ├── Upload.jsx
│   ├── Search.jsx
│   ├── MyPage.jsx
│   ├── Settings.jsx
│   ├── Login.jsx
│   └── NotFound.jsx
├── styles/          # 전역 스타일 (index.css, variables.css)
├── utils/           # 유틸리티 함수 (dateFormatter, validators)
├── App.jsx          # 라우팅 설정
└── main.jsx         # Entry Point
```

## 2. 핵심 인터페이스 및 데이터 모델 (JSDoc/Types)

### 2.1 User Profile (Firestore `userProfiles`)
```javascript
/**
 * @typedef {Object} UserProfile
 * @property {string} uid - Firebase Auth UID
 * @property {string} email
 * @property {string} displayName
 * @property {string} photoURL
 * @property {Date} createdAt
 */
```

### 2.2 Analysis Result (Firestore `image`)
```javascript
/**
 * @typedef {Object} AnalysisResult
 * @property {string} id - Document ID
 * @property {string} userId
 * @property {string} imageUrl - Storage URL
 * @property {Object} metrics - 5축 메트릭 (0-100)
 * @property {string} summary - AI 요약 텍스트
 * @property {string} status - 'analyzing' | 'completed' | 'failed'
 * @property {Date} createdAt
 */
```

### 2.3 Firestore 데이터베이스 설정

- **데이터베이스 이름**: `dysproto`
- **모드**: Standard (네이티브)
- **리전**: `asia-northeast3`
- **초기 컬렉션**: `image`
- **보안 규칙**: 테스트 모드 (2025-12-19까지)

## 3. API 명세 (Cloud Functions)

모든 Cloud Functions는 `asia-northeast3` 리전에 배포되며, OpenAI API Key는 Secret Manager를 통해 주입받는다.

### 3.1 Analysis API

#### `analyzeImageOnUpload`
- **Trigger**: Storage `images/{fileName}` 업로드 시 자동 실행
- **Storage Bucket**: `gs://dysproto.firebasestorage.app`
- **Storage Region**: `us-east-1`
- **Description**: 업로드된 이미지를 OpenAI GPT-4o로 분석하여 5축 메트릭 및 요약을 생성하고 Firestore에 저장한다.
- **Input**: Storage Object (Bucket: `dysproto.firebasestorage.app`, File Path)
- **Output**: Firestore `dysproto` 데이터베이스의 `image` 컬렉션에 저장

## 4. Storage 설정

- **Bucket URL**: `gs://dysproto.firebasestorage.app`
- **리전**: `us-east-1`
- **초기 경로 구조**: `images/{userId}/{timestamp}_{filename}`

