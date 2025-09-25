[BLUEPRINT.MD] dyss - Phase 0: Core Flow & UI Prototype
문서 버전: 5.1 (AI Agent Collaborative Workflow Edition)
상태: 최종 승인. 즉시 실행 가능.
프로젝트 핵심 목표 (Core Goal): 제공된 사이트맵과 UI 와이어프레임을 기반으로, 이미지 업로드부터 AI 분석 결과(JSON, 자연어) 표시까지의 End-to-End 사용자 흐름을 검증하는 완전 서버리스 웹 애플리케이션 프로토타입을 구축한다.
1. 📖 핵심 지침 (Core Directives for All AI Agents)
AI AGENT NOTICE: This is the master plan. Adhere to these principles throughout the development process. Do not deviate unless explicitly instructed. Your primary goal is to fulfill the tasks of your designated stage, respecting the work of previous agents.
🔵 청사진 준수 (Adhere to the Blueprint): 이 문서는 프로젝트의 유일한 진실의 원천(Single Source of Truth)입니다. 각 단계의 목표와 Task를 정확히 따르십시오.
🧱 점진적 빌드 (Incremental Build): 각 에이전트는 이전 단계의 결과물 위에서 자신의 작업을 수행합니다. 기존 코드를 무분별하게 삭제하거나 "최적화"라는 명목으로 구조를 변경하지 마십시오. 기능 추가 및 수정은 이 문서의 가이드에 따라서만 진행합니다.
💬 명확한 주석 (Comment Your Code): 생성하는 모든 주요 로직에는 해당 코드의 목적과 기능을 설명하는 주석을 반드시 추가하십시오. 이는 다음 단계의 AI 에이전트와 인간 감독자가 컨텍스트를 이해하는 데 필수적입니다.
💾 명시적 커밋 (Explicit Commits): 각 스테이지의 작업이 완료되면, 지정된 커밋 메시지 규칙에 따라 변경 사항을 Git에 커밋해야 합니다.
🚫 기술 스택 제한 (Tech Stack Constraints): Docker, Kubernetes(GKE) 관련 기술은 절대 사용하지 않습니다. 모든 인프라는 GCP 및 Firebase의 완전 관리형(Fully-Managed) 및 서버리스(Serverless) 서비스로만 구성합니다.
2. 🛠️ 프로젝트 설정 및 상수 (Project Configuration & Constants)
AI AGENT NOTICE: Use these constants for all configurations, initializations, and commands. Do not hardcode these values.
프로젝트 이름 (Project Name): dyss
GCP 프로젝트 ID (GCP Project ID): dyss-7374
GCP 프로젝트 번호 (GCP Project Number): 551486028791
Firebase 프로젝트 별칭 (Firebase Project Alias): default
주요 리전 (Primary Region): asia-northeast3 (Seoul)
백엔드 API URL (Backend API URL): (Cloud Run 배포 후 결정됨)
Firestore 컬렉션 (Firestore Collection): analyses
3. 🗺️ 개발 워크플로우 및 단계별 로드맵 (Development Workflow & Phased Roadmap)
AI AGENT NOTICE: Execute the tasks in your designated stage sequentially.
STAGE 1: 프로젝트 기반 생성 (Project Scaffolding)
AGENT: Gemini AI
ENVIRONMENT: Firebase Studio IDE
OBJECTIVE: Firebase 프로젝트를 초기화하고, 호스팅을 설정하며, 기본 React 프론트엔드 애플리케이션의 뼈대를 생성한다.
TASKS:
Firebase 프로젝트 연결:
// Firebase Studio 환경에서 GCP 프로젝트 dyss-7374에 연결합니다.
// firebase use dyss-7374 명령어를 실행하는 것과 동일한 작업을 수행합니다.
프로젝트 디렉토리 구조 생성:
// 다음의 디렉토리 구조를 생성합니다.
// dyss-project/
// ├── frontend/ (React App)
// ├── functions/ (Cloud Functions)
// ├── .firebaserc
// └── firebase.json
Firebase 설정 파일 생성:
.firebaserc 파일 생성:
code
JSON
// 이 파일은 Firebase 프로젝트를 식별합니다.
{
  "projects": {
    "default": "dyss-7374"
  }
}
firebase.json 파일 생성:
code
JSON
// 이 파일은 Firebase 서비스의 배포 규칙을 정의합니다.
{
  "hosting": {
    "public": "frontend/build", // React 앱의 빌드 결과물 디렉토리
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html" // Single Page Application(SPA) 설정
      }
    ]
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs20" // 최신 Node.js 런타임 사용
  }
}
프론트엔드 React 앱 초기화:
// frontend 디렉토리 내에 표준 Create React App을 사용하여 React 프로젝트를 생성합니다.
// npx create-react-app frontend 와 동일한 작업을 수행합니다.
// 기본 App.js, index.js, public/index.html 등이 생성됩니다.
Cloud Functions 초기화:
// functions 디렉토리 내에 Cloud Functions 프로젝트를 초기화합니다.
// package.json, index.js 파일을 생성합니다.
functions/package.json 파일 생성:
code
JSON
// Cloud Functions의 의존성을 정의합니다.
{
  "name": "functions",
  "description": "dyss Cloud Functions",
  "main": "index.js",
  "dependencies": {
    "@google-cloud/firestore": "^7.0.0",
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^5.0.0",
    "openai": "^4.0.0"
  },
  "engines": {
    "node": "20"
  },
  "private": true
}
functions/index.js 파일 생성 (Placeholder):
code
JavaScript
// 이 파일은 STAGE 4에서 Cursor AI가 완성할 것입니다.
// 지금은 기본 구조만 잡아둡니다.
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

// TODO: STAGE 4에서 여기에 이벤트 기반 함수를 구현합니다.
// exports.analyzeImage = functions.storage.object().onFinalize(async (object) => { ... });
STAGE 2: UI 구현 및 인프라 설정 (UI & Infrastructure Implementation)
AGENT: Claude AI
ENVIRONMENT: IDE (Linux/Nix-based) with CLI access
OBJECTIVE: STAGE 1에서 생성된 뼈대를 기반으로, 제공된 UI 와이어프레임에 맞춰 프론트엔드 컴포넌트를 제작하고, 필요한 GCP 인프라를 활성화하며, Firebase Hosting에 초기 배포를 수행한다.
TASKS:
GCP API 활성화:
// CLI를 사용하여 dyss-7374 프로젝트에 필요한 API들을 활성화합니다.
// 다음 gcloud 명령어들을 순차적으로 실행하십시오.
code
Bash
# Cloud Functions, Cloud Build, Artifact Registry API 활성화
gcloud services enable cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project=dyss-7374
# Cloud Storage API는 기본적으로 활성화되어 있습니다.
프론트엔드 컴포넌트 구조화:
// frontend/src/ 디렉토리 내에 다음 파일 구조를 생성합니다.
// frontend/src/
// ├── components/
// │ ├── Header.js
// │ ├── PromptInput.js
// │ └── ReportDisplay.js
// ├── pages/
// │ └── HomePage.js
// ├── App.js
// └── firebaseConfig.js (Firebase SDK 설정)
Firebase SDK 설정:
// Firebase 콘솔에서 dyss-7374 프로젝트의 웹 앱 설정을 가져옵니다.
// frontend/src/firebaseConfig.js 파일을 생성하고 SDK 초기화 코드를 작성합니다.
code
JavaScript
// frontend/src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

// TODO: 아래 설정 값은 Firebase 콘솔에서 복사하여 붙여넣어야 합니다.
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "dyss-7374.firebaseapp.com",
  projectId: "dyss-7374",
  storageBucket: "dyss-7374.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};

const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
export const db = getFirestore(app);
UI 컴포넌트 구현 (Skeleton):
// 와이어프레임에 따라 각 컴포넌트의 기본 JSX 구조를 작성합니다. 로직은 STAGE 4에서 구현합니다.
Header.js: dyss., DEFINE, THIS, GROWTH, LOGIN 버튼 포함.
PromptInput.js: input[type=text], input[type=file], button 포함.
ReportDisplay.js: "프롬프트 결과 ->" 텍스트와 결과가 표시될 div 포함.
HomePage.js: 위 세 컴포넌트를 와이어프레임 레이아웃에 맞게 조립.
초기 배포:
// 프론트엔드 디렉토리로 이동하여 의존성을 설치하고 빌드합니다.
code
Bash
cd frontend
npm install
npm run build
cd ..
// Firebase Hosting에 빌드된 결과물을 배포합니다.
code
Bash
firebase deploy --only hosting --project=dyss-7374
// 배포 후 출력되는 호스팅 URL을 기록해 둡니다.
STAGE 3: 버전 관리 체크포인트 (Version Control Checkpoint)
AGENT: Git-aware Agent or Human
ENVIRONMENT: Local machine with Git installed
OBJECTIVE: STAGE 1과 2의 결과물을 GitHub에 저장하여 STAGE 4 작업을 위한 베이스라인을 확립한다.
TASKS:
Git 저장소 초기화 및 커밋:
code
Bash
# 프로젝트 루트 디렉토리(dyss-project)에서 실행
git init
git add .
git commit -m "feat: STAGE 2 - Initial UI scaffolding and Firebase setup complete"
GitHub 리포지토리 연결 및 푸시:
code
Bash
# GitHub에서 'dyss' 리포지토리를 생성한 후 실행
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git branch -M main
git push -u origin main
STAGE 4: 핵심 로직 구현 (Core Logic Implementation)
AGENT: Cursor AI
ENVIRONMENT: Local IDE (VS Code with Cursor extension)
OBJECTIVE: GitHub에서 코드를 가져와, 이미지 업로드, AI 분석 요청, Firestore 연동, 결과 실시간 표시 등 Phase 0의 핵심 비즈니스 로직을 완성한다.
TASKS:
환경 설정:
// GitHub 리포지토리를 로컬로 클론합니다.
// functions 디렉토리에서 npm install을 실행하여 백엔드 의존성을 설치합니다.
// 프로젝트 루트에 .env 파일을 생성하고 OPENAI_API_KEY="sk-..."를 추가합니다. Cloud Functions에서는 환경 변수 설정을 사용합니다.
code
Bash
# Firebase CLI를 사용하여 OpenAI API 키를 Cloud Functions 환경 변수로 설정
# 이 키는 배포 시 함수에 안전하게 주입됩니다.
firebase functions:config:set openai.key="sk-..." --project=dyss-7374
Cloud Function 로직 완성 (functions/index.js):
// STAGE 1에서 생성된 index.js 파일을 열고, 다음 코드로 완성합니다.
code
JavaScript
// functions/index.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const OpenAI = require("openai");

admin.initializeApp();
const db = admin.firestore();

// Firebase 환경 변수에서 OpenAI API 키를 로드합니다.
const openai = new OpenAI({ apiKey: functions.config().openai.key });

// Cloud Storage에 파일이 최종적으로 저장될 때 트리거되는 함수입니다.
exports.analyzeImageOnUpload = functions
    .region("asia-northeast3") // 서울 리전 지정
    .storage.object()
    .onFinalize(async (object) => {
        const bucket = object.bucket;
        const filePath = object.name;
        const contentType = object.contentType;

        // 이미지가 아닌 파일은 무시합니다.
        if (!contentType.startsWith("image/")) {
            return console.log("This is not an image.");
        }

        // 공개적으로 접근 가능한 URL을 생성합니다.
        const publicUrl = `https://storage.googleapis.com/${bucket}/${filePath}`;
        const docId = filePath.split('/').pop().split('.')[0]; // 파일명을 문서 ID로 사용

        try {
            // 1. 이미지 요소 분석 (AI) - JSON 생성
            const jsonPrompt = `
                Analyze the design of the image at ${publicUrl}.
                Respond ONLY with a valid JSON object:
                {"simplicity": number,"harmony": number,"emphasis": number,"dominant_colors": ["#hex1", "#hex2"]}`;
            
            const jsonResponse = await openai.chat.completions.create({
                model: "gpt-4-turbo",
                messages: [{ role: "user", content: jsonPrompt }],
                response_format: { type: "json_object" },
            });
            const rawJsonReport = JSON.parse(jsonResponse.choices[0].message.content);

            // 2. 이미지 리포트 생성 - 자연어 요약
            const summaryPrompt = `Explain these design results in a concise, encouraging paragraph: ${JSON.stringify(rawJsonReport)}`;
            const summaryResponse = await openai.chat.completions.create({
                model: "gpt-4o",
                messages: [{ role: "user", content: summaryPrompt }],
            });
            const naturalLanguageReport = summaryResponse.choices[0].message.content;

            // 3. Firestore에 결과 저장
            await db.collection("analyses").doc(docId).set({
                imageUrl: publicUrl,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                rawJsonReport,
                naturalLanguageReport,
                status: "completed",
            });
            console.log(`Analysis for ${filePath} completed successfully.`);

        } catch (error) {
            console.error(`Failed to analyze ${filePath}:`, error);
            await db.collection("analyses").doc(docId).set({
                imageUrl: publicUrl,
                status: "failed",
                error: error.message,
            });
        }
    });
프론트엔드 로직 완성 (frontend/src/pages/HomePage.js):
// STAGE 2에서 생성된 HomePage.js 파일을 열고, 다음 로직으로 완성합니다.
code
JavaScript
// frontend/src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { storage, db } from '../firebaseConfig';
import { ref, uploadBytes } from "firebase/storage";
import { doc, onSnapshot } from "firebase/firestore";
// ... import components

function HomePage() {
    const [imageFile, setImageFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [docId, setDocId] = useState(null);

    // Firestore 리스너 설정
    useEffect(() => {
        if (!docId) return;
        const unsubscribe = onSnapshot(doc(db, "analyses", docId), (doc) => {
            if (doc.exists() && doc.data().status === 'completed') {
                setAnalysisResult(doc.data());
                setIsLoading(false);
            }
        });
        return () => unsubscribe(); // 컴포넌트 언마운트 시 리스너 해제
    }, [docId]);

    const handleSearch = async () => {
        if (!imageFile) return alert("Please attach an image file.");
        setIsLoading(true);
        setAnalysisResult(null);
        
        const newDocId = `${Date.now()}_${imageFile.name.split('.')[0]}`;
        setDocId(newDocId);

        // Cloud Function이 감지할 수 있도록 파일명에 docId를 포함하여 업로드
        const imageRef = ref(storage, `images/${newDocId}.${imageFile.name.split('.').pop()}`);
        await uploadBytes(imageRef, imageFile);
        console.log("Image upload initiated. Waiting for analysis...");
    };
    
    // ... return JSX with components ...
    // Pass props like onSearch, isLoading, result to child components
}
export default HomePage;
최종 배포 및 커밋:
// 변경된 Cloud Function과 프론트엔드를 배포합니다.
code
Bash
# Cloud Function 배포
cd functions && npm install && cd ..
firebase deploy --only functions --project=dyss-7374

# 프론트엔드 빌드 및 배포
cd frontend && npm install && npm run build && cd ..
firebase deploy --only hosting --project=dyss-7374
// 모든 작업 완료 후, 최종 결과물을 GitHub에 커밋합니다.
code
Bash
git add .
git commit -m "feat: STAGE 4 - Core logic implemented and deployed"
git push origin main
