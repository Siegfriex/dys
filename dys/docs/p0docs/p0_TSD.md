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

### 2.2 Analysis Result (Firestore `analyses`)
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

## 3. API 명세 (Cloud Functions)

모든 Cloud Functions는 `asia-northeast3` 리전에 배포되며, OpenAI API Key는 Secret Manager를 통해 주입받는다.

### 3.1 Analysis API

#### `analyzeImageOnUpload`
- **Trigger**: Storage `images/{fileName}` 업로드 시 자동 실행
- **Description**: 업로드된 이미지를 OpenAI GPT-4o로 분석하여 5축 메트릭 및 요약을 생성하고 Firestore에 저장한다.
- **Input**: Storage Object (Bucket, File Path)
- **Output**: Firestore `analyses/{docId}` 업데이트
  - `status`: "completed"
  - `metrics`: { layout, typography, color, components, formLanguage }
  - `summary`: string

#### `continueCritique`
- **Trigger**: HTTP POST
- **Description**: 분석 결과에 대해 사용자와 대화형 피드백을 진행한다.
- **Request**:
  ```json
  {
    "sessionId": "string",
    "userMessage": "string",
    "context": { "userId": "string" }
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "reply": "string",
    "hypotheses": [ { "type": "safe", "description": "..." } ]
  }
  ```

### 3.2 Utils API

#### `extractColorPalette`
- **Trigger**: HTTP POST
- **Description**: 이미지에서 주요 색상 팔레트를 추출한다.
- **Request**: `{ "imageUrl": "string", "maxColors": 5 }`
- **Response**: `{ "colors": [ { "hex": "#FFFFFF", "rgb": "255,255,255" } ] }`

#### `extractKeywords`
- **Trigger**: HTTP POST
- **Description**: 이미지와 연관된 키워드를 추출한다.
- **Request**: `{ "imageUrl": "string" }`
- **Response**: `{ "keywords": ["minimalist", "modern", "blue"] }`

#### `detectObjects`
- **Trigger**: HTTP POST
- **Description**: 이미지 내 주요 객체를 감지한다.
- **Request**: `{ "imageUrl": "string" }`
- **Response**: `{ "objects": [ { "label": "button", "confidence": 0.98 } ] }`

### 3.3 Search API

#### `searchReferences`
- **Trigger**: HTTP POST
- **Description**: 텍스트, 이미지, 또는 DNA 기반으로 레퍼런스를 검색한다.
- **Request**:
  ```json
  {
    "userId": "string",
    "searchType": "keyword" | "image" | "dna",
    "query": "string", // keyword일 때
    "imageUrl": "string", // image일 때
    "dnaProfile": { ... } // dna일 때
  }
  ```
- **Response**:
  ```json
  {
    "results": [
      { "imageUrl": "string", "similarity": 0.85, "metrics": { ... } }
    ]
  }
  ```

#### `searchWithFilters`
- **Trigger**: HTTP POST
- **Description**: 카테고리, 다양성, 스타일 반영률 필터를 적용하여 검색한다.
- **Request**:
  ```json
  {
    "filters": {
      "category": ["web"],
      "diversity": 50,
      "styleReflection": 80
    }
  }
  ```
- **Response**: `{ "results": [...] }`

### 3.4 User API

#### `updateProfileImage`
- **Trigger**: HTTP POST
- **Description**: 사용자 프로필 이미지를 업데이트한다.
- **Request**: `{ "userId": "string", "imageUrl": "string" }`
- **Response**: `{ "success": true }`

#### `setUserGoal`
- **Trigger**: HTTP POST
- **Description**: 사용자의 성장 목표를 설정한다.
- **Request**:
  ```json
  {
    "userId": "string",
    "targetMetric": "typography",
    "targetValue": 85,
    "deadline": "ISO8601"
  }
  ```
- **Response**: `{ "success": true, "goalId": "string" }`

#### `getUserGoals`
- **Trigger**: HTTP GET
- **Description**: 사용자의 목표 목록을 조회한다.
- **Request**: `?userId=string&status=active`
- **Response**: `{ "goals": [...] }`

#### `generateGrowthReport`
- **Trigger**: HTTP POST (or Scheduled)
- **Description**: 주간/월간 성장 리포트를 생성한다.
- **Request**: `{ "userId": "string", "period": "weekly" }`
- **Response**: `{ "reportUrl": "string", "summary": "..." }`

### 3.5 Board API

#### `createBoard`
- **Trigger**: HTTP POST
- **Description**: 새로운 보드를 생성한다.
- **Request**: `{ "userId": "string", "name": "string", "description": "string" }`
- **Response**: `{ "boardId": "string" }`

#### `saveToBoard`
- **Trigger**: HTTP POST
- **Description**: 이미지를 보드에 저장한다.
- **Request**: `{ "boardId": "string", "imageUrl": "string", "analysisId": "string" }`
- **Response**: `{ "success": true }`

#### `createStyleFolder`
- **Trigger**: HTTP POST
- **Description**: 스타일 갤러리 내 폴더를 생성한다.
- **Request**: `{ "userId": "string", "folderName": "string" }`
- **Response**: `{ "folderId": "string" }`

### 3.6 Style API

#### `getRepresentativeStyle`
- **Trigger**: HTTP GET
- **Description**: 사용자의 현재 대표 스타일을 조회한다.
- **Request**: `?userId=string`
- **Response**: `{ "styleImage": "string", "metrics": { ... } }`

#### `compareStyles`
- **Trigger**: HTTP POST
- **Description**: 두 스타일(현재 vs 과거)을 비교 분석한다.
- **Request**: `{ "styleId1": "string", "styleId2": "string" }`
- **Response**: `{ "diff": { ... }, "analysis": "string" }`

#### `archiveAnalysis`
- **Trigger**: HTTP POST
- **Description**: 분석 결과를 아카이빙한다.
- **Request**: `{ "analysisId": "string", "userId": "string" }`
- **Response**: `{ "success": true }`

## 4. 구현 상세 가이드

### 4.1 라우터 설정 (`App.jsx`)
```jsx
<Routes>
  <Route element={<MainLayout />}>
    <Route path="/" element={<Home />} />
    <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
    <Route path="/search" element={<ProtectedRoute><Search /></ProtectedRoute>} />
    <Route path="/mypage" element={<ProtectedRoute><MyPage /></ProtectedRoute>} />
    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
  </Route>
  <Route path="/login" element={<Login />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

### 4.2 Firebase 초기화 (`lib/firebase.js`)
```javascript
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
```

### 4.3 OpenAI 및 Secret Manager 설정 (Backend - Cloud Functions)
Cloud Functions(`functions/index.js`)에서 OpenAI를 사용할 때 Secret Manager를 통해 키를 주입받는다.

```javascript
const { defineSecret } = require('firebase-functions/params');
const openaiApiKey = defineSecret('OPENAI_API_KEY');

exports.analyzeImage = onCall({ secrets: [openaiApiKey] }, async (request) => {
  const apiKey = openaiApiKey.value();
  // OpenAI API 호출 로직...
});
```

## 5. 작업 체크리스트
1. [ ] Vite 프로젝트 생성 및 불필요한 파일 정리
2. [ ] 위 디렉토리 구조 생성
3. [ ] `react-router-dom`, `firebase` 패키지 설치
4. [ ] `firebase.js` 설정 및 `.env` 파일 생성
5. [ ] `AuthContext` 구현 및 `App.jsx`에 Provider 적용
6. [ ] 각 페이지(Home, Upload 등)에 "준비 중입니다" 텍스트가 있는 컴포넌트 생성
7. [ ] 네비게이션 바가 포함된 `MainLayout` 구현

