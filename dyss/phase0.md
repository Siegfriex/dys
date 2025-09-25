1. 📖 프로젝트 개요 및 최종 목표 (Project Overview & End Goal)
프로젝트 이름: dyss
GCP 프로젝트 ID: dyss-7374
Phase 0 최종 목표: 사용자가 웹 앱에서 이미지를 업로드하면, 백엔드 AI 로직이 이를 분석하여 Firestore에 저장하고, 프론트엔드는 이 결과를 실시간으로 화면에 표시하는 기능적 프로토타입을 완성한다.
최종 기술 스택:
프론트엔드: React (JavaScript), Firebase SDK, Standard CSS
백엔드 (서버리스): Google Cloud Functions (Node.js)
데이터베이스: Firestore
파일 저장소: Firebase Cloud Storage
AI 서비스: OpenAI API
2. 🤖 에이전트 역할 및 책임 (Agent Roles & Responsibilities)
AI AGENT NOTICE: This is your designated role. Focus ONLY on the tasks within your scope. Do not modify files outside your assigned directory unless specified for final integration.
에이전트	Agent Name	역할 (Role)	주요 작업 범위 (Scope of Work)	산출물 (Deliverables)
에이전트 1	Claude CLI	인프라 및 환경 설계자 (Infrastructure & Environment Architect)	GCP/Firebase 프로젝트 설정, 보안 규칙, 환경 변수 관리, 배포 스크립트	firebase.json, .firebaserc, Firestore/Storage 보안 규칙, deploy.sh 스크립트, .env.example
에이전트 2	claude chat	프론트엔드 UI/UX 개발자 (Frontend UI/UX Developer)	React 컴포넌트 구조화 및 UI 구현 (로직 제외), CSS 스타일링	frontend/src/components/ 내 UI 파일, frontend/src/App.css
에이전트 3	Cline	백엔드 로직 개발자 (Backend Logic Developer)	Cloud Function의 핵심 AI 분석 로직, 외부 API 연동, Firestore 데이터 처리	functions/index.js, functions/package.json
에이전트 4	Cursor Native AI	프론트엔드 로직 및 최종 통합자 (Frontend Logic & Final Integrator)	프론트엔드 상태 관리, Firebase SDK 연동, 컴포넌트와 백엔드 로직 연결, 최종 검수 및 정리	frontend/src/pages/HomePage.js, frontend/src/firebaseConfig.js, 최종 코드 리뷰 및 수정
3. 🗺️ 병렬 개발 워크플로우 (Parallel Development Workflow)
AI AGENT NOTICE: All agents start their work simultaneously in a shared project directory. Follow your stage-specific tasks.
STAGE 1: 동시 개발 착수 (Simultaneous Development Kick-off)
사전 준비 (Human or Lead Agent):
로컬에 dyss 프로젝트 폴더를 생성합니다.
git init으로 Git 저장소를 초기화합니다.
dyss 폴더 내에 frontend와 functions 두 개의 빈 폴더를 생성합니다.
이 블루프린트(blueprint.md)를 프로젝트 루트에 저장합니다.
각 AI 에이전트에게 자신의 역할을 인지시키고 작업을 시작하도록 지시합니다.
OBJECTIVE: 프로젝트가 실행될 수 있는 안정적이고 안전한 기반을 마련한다.
TASKS:
Firebase 설정 파일 생성:
// 프로젝트 루트에 .firebaserc와 firebase.json을 생성하여 Firebase 프로젝트와 배포 규칙을 정의합니다.
code
JSON
// .firebaserc
{ "projects": { "default": "dyss-7374" } }
code
JSON
// firebase.json
{
  "hosting": { "public": "frontend/build", "ignore": ["firebase.json", "**/.*", "**/node_modules/**"], "rewrites": [{ "source": "**", "destination": "/index.html" }] },
  "functions": { "source": "functions", "runtime": "nodejs20" }
}
보안 규칙 정의:
// firestore.rules 파일을 생성하여 인증된 사용자만 읽고 쓸 수 있도록 기본 보안을 설정합니다.
code
Code
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // analyses 컬렉션은 인증된 사용자만 접근 가능
    match /analyses/{docId} {
      allow read, write: if request.auth != null;
    }
  }
}
// storage.rules 파일을 생성하여 인증된 사용자만 이미지 업로드를 허용하고, 파일 크기를 제한합니다.
code
Code
// storage.rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // images 폴더의 파일은 인증된 사용자만 업로드 가능 (최대 5MB)
    match /images/{allPaths=**} {
      allow read, write: if request.auth != null && request.resource.size < 5 * 1024 * 1024;
    }
  }
}
환경 변수 가이드 생성:
// 프로젝트 루트에 .env.example 파일을 생성하여 필요한 환경 변수를 명시합니다.
code
Code
# .env.example
# This file is a template for the required environment variables.
# Create a .env file and fill in your actual keys.

# OpenAI API Key for backend analysis
OPENAI_API_KEY="sk-..."

# Firebase config for frontend (copy from Firebase console)
REACT_APP_FIREBASE_API_KEY="AIza..."
REACT_APP_FIREBASE_AUTH_DOMAIN="dyss-7374.firebaseapp.com"
REACT_APP_FIREBASE_PROJECT_ID="dyss-7374"
REACT_APP_FIREBASE_STORAGE_BUCKET="dyss-7374.appspot.com"
REACT_APP_FIREBASE_MESSAGING_SENDER_ID="..."
REACT_APP_FIREBASE_APP_ID="..."
배포 스크립트 작성:
// deploy.sh 파일을 생성하여 전체 프로젝트를 배포하는 명령을 자동화합니다.
code
Bash
#!/bin/bash
# deploy.sh
echo "🚀 Starting deployment for dyss project..."

# 1. Deploy Firebase Rules
echo "📦 Deploying Firestore and Storage rules..."
firebase deploy --only firestore:rules,storage:rules --project=dyss-7374

# 2. Deploy Cloud Functions
echo "⚙️ Deploying Cloud Functions..."
cd functions
npm install
cd ..
firebase deploy --only functions --project=dyss-7374

# 3. Deploy Frontend
echo "🌐 Deploying Frontend..."
cd frontend
npm install
npm run build
cd ..
firebase deploy --only hosting --project=dyss-7374

echo "✅ Deployment complete!"
OBJECTIVE: 와이어프레임에 기반하여 시각적으로 완전한 React 컴포넌트를 제작한다. (상태 관리 및 이벤트 핸들링 로직 제외)
TASKS:
React 앱 초기화:
// frontend 디렉토리에서 npx create-react-app .을 실행하여 프로젝트를 생성합니다.
기본 CSS 스타일링:
// frontend/src/App.css 또는 index.css에 와이어프레임의 그리드, 색상, 폰트('Varela Round') 등 전역 스타일을 정의합니다.
UI 컴포넌트 생성:
// frontend/src/components/ 디렉토리 내에 다음 파일들을 생성하고, props를 받아 UI를 렌더링하는 순수 UI 컴포넌트로 작성합니다.
Header.js: dyss., DEFINE, THIS, GROWTH, LOGIN 버튼을 포함하는 정적 헤더.
PromptInput.js: props로 onFileChange, onPromptChange, onSearch, isLoading 등을 받는 입력 폼. isLoading이 true일 때 버튼을 비활성화하는 로직 포함.
ReportDisplay.js: props로 result와 isLoading을 받음. isLoading일 때 로딩 스피너를, result가 있을 때 JSON과 자연어 요약을, 둘 다 없을 때 초기 메시지를 표시하는 조건부 렌더링 구현.
페이지 레이아웃 조립:
// frontend/src/pages/HomePage.js 파일을 생성하고, 위에서 만든 UI 컴포넌트들을 와이어프레임 레이아웃에 맞게 배치합니다. 상태 관리 로직은 비워둡니다.
OBJECTIVE: 외부 세계(AI API)와 내부 데이터(Firestore)를 연결하는 핵심 분석 로직을 완성한다.
TASKS:
Cloud Functions 프로젝트 초기화:
// functions 디렉토리에서 npm init -y를 실행하고, package.json에 필요한 의존성(firebase-admin, firebase-functions, openai)을 추가합니다.
핵심 분석 함수 구현 (functions/index.js):
// Cloud Storage 이벤트(onFinalize)에 의해 트리거되는 analyzeImageOnUpload 함수를 작성합니다.
// 함수 내부는 다음 3단계로 구성됩니다:
1. AI 분석 요청: OpenAI API를 호출하여 이미지에 대한 JSON 분석 결과를 요청합니다. (프롬프트 엔지니어링 포함)
2. 자연어 요약 생성: 1단계에서 받은 JSON을 다시 OpenAI API에 보내 자연어 요약을 생성하도록 요청합니다.
3. Firestore 저장: 최종 분석 결과(JSON + 자연어)를 Firestore의 analyses 컬렉션에 저장합니다. 에러 처리 로직을 포함하여 실패 시 상태를 'failed'로 기록합니다.
STAGE 2: 최종 통합 및 검수 (Final Integration & Review)
AGENT: Cursor Native AI
ENVIRONMENT: Local IDE (Cursor)
OBJECTIVE: 병렬로 개발된 모든 코드 조각들을 하나로 엮어 완전한 애플리케이션으로 만들고, 전체 코드베이스의 일관성과 품질을 보장한다.
TASKS:
코드베이스 병합 및 검토:
// Git을 통해 모든 에이전트의 작업물을 로컬로 가져옵니다.
// 각 에이전트가 생성한 파일들을 리뷰하며, 블루프린트의 요구사항을 모두 충족했는지 확인합니다.
프론트엔드 로직 및 상태 관리 구현:
// **[Agent 2]**가 만든 UI 컴포넌트에 생명을 불어넣습니다.
// frontend/src/pages/HomePage.js에 useState와 useEffect 훅을 사용하여 상태(imageFile, isLoading, analysisResult 등)를 관리합니다.
// Firebase SDK를 사용하여 Cloud Storage에 이미지를 업로드하는 이벤트 핸들러(handleSearch)를 작성합니다.
// Firestore의 onSnapshot 리스너를 구현하여, 백엔드 분석이 완료되고 Firestore에 데이터가 쓰이면 실시간으로 UI를 업데이트하는 로직을 완성합니다.
환경 변수 연동:
// **[Agent 1]**이 만든 .env.example을 바탕으로, frontend 디렉토리에 .env 파일을 생성하고 Firebase SDK 설정 값을 채워 넣습니다.
// frontend/src/firebaseConfig.js를 생성하여 이 환경 변수들을 사용해 Firebase를 초기화합니다.
End-to-End 테스트:
// 로컬에서 Firebase 에뮬레이터를 사용하거나, 실제 Firebase 프로젝트에 배포하여 전체 사용자 흐름을 테스트합니다.
// (이미지 업로드 -> 로딩 UI 표시 -> Cloud Function 트리거 확인 -> Firestore 데이터 생성 확인 -> 프론트엔드 실시간 업데이트 확인)
최종 커밋 및 정리:
// 모든 통합 작업이 완료되면, 최종 코드를 커밋합니다.
// Commit Message: feat: STAGE 2 - Full integration of parallel agent development complete. Phase 0 is functional.
// 불필요한 주석을 정리하고, 코드 포맷팅을 적용하여 코드베이스의 가독성을 높입니다.
END OF BLUEPRINT