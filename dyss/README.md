# DYSS (ARGO) - GCP Infrastructure Setup

## 프로젝트 개요
DYSS는 ARGO 프로젝트의 GCP 인프라 구성 프로젝트입니다. 
이 프로젝트는 Firebase 기반 애플리케이션이 안전하고 효율적으로 동작할 수 있도록 
Google Cloud Platform 레벨의 인프라를 구성합니다.

## 🚀 Quick Start

### 1. 사전 요구사항
- Google Cloud SDK (gcloud CLI) 설치
- dyss-7374 프로젝트에 대한 접근 권한
- PowerShell 또는 Bash 환경

### 2. 인프라 설정 순서
```powershell
# Windows PowerShell
powershell -ExecutionPolicy Bypass -File infra/enable_apis.ps1
powershell -ExecutionPolicy Bypass -File infra/setup_iam.ps1
powershell -ExecutionPolicy Bypass -File infra/configure_cors.ps1
powershell -ExecutionPolicy Bypass -File infra/setup_secrets.ps1

# 또는 Linux/Mac Bash
bash infra/enable_apis.sh
bash infra/setup_iam.sh
bash infra/configure_cors.sh
bash infra/setup_secrets.sh
```

## 📁 프로젝트 구조
```
dyss/
├── infra/                     # GCP 인프라 설정 스크립트
│   ├── enable_apis.sh/ps1    # GCP API 활성화
│   ├── setup_iam.sh/ps1      # 서비스 계정 및 IAM 설정
│   ├── configure_cors.sh/ps1 # Cloud Storage CORS 설정
│   ├── setup_secrets.sh/ps1  # Secret Manager 설정
│   ├── cors_config.json      # CORS 정책 파일
│   └── lifecycle_rules.json  # 스토리지 수명 주기 규칙
├── frontend/                  # React 프론트엔드
├── functions/                 # Cloud Functions
└── README.md                  # 이 파일
```

## 🔧 GCP 인프라 구성 요소

### 1. 활성화된 GCP APIs
- **Identity and Access Management** (iam.googleapis.com)
- **Cloud Resource Manager** (cloudresourcemanager.googleapis.com)
- **Cloud Build** (cloudbuild.googleapis.com)
- **Artifact Registry** (artifactregistry.googleapis.com)
- **Cloud Functions** (cloudfunctions.googleapis.com)
- **Cloud Run** (run.googleapis.com)
- **Cloud Storage** (storage.googleapis.com)
- **Firestore** (firestore.googleapis.com)
- **Secret Manager** (secretmanager.googleapis.com)
- **Cloud Logging** (logging.googleapis.com)
- **Pub/Sub** (pubsub.googleapis.com)

### 2. 서비스 계정
- **이름**: dyss-function-runner@dyss-7374.iam.gserviceaccount.com
- **목적**: Cloud Functions 실행용 전용 서비스 계정
- **권한**:
  - `roles/storage.objectAdmin` - Cloud Storage 관리
  - `roles/datastore.user` - Firestore 읽기/쓰기
  - `roles/logging.logWriter` - 로그 작성
  - `roles/pubsub.publisher` - Pub/Sub 메시지 발행
  - `roles/secretmanager.secretAccessor` - Secret 접근

### 3. Cloud Storage 버킷
- **버킷 이름**: dyss-7374-storage
- **위치**: us-central1
- **CORS 설정**: 모든 origin 허용 (프로덕션에서는 제한 필요)
- **수명 주기 규칙**:
  - 로그/임시 파일: 90일 후 자동 삭제
  - 백업/아카이브: 단계적 스토리지 클래스 변경
  - 미완성 업로드: 7일 후 자동 정리

### 4. Secret Manager
- **openai-api-key**: OpenAI API 키 저장
- **firebase-admin-key**: Firebase Admin SDK 키
- **database-connection-string**: 데이터베이스 연결 문자열
- **jwt-secret**: JWT 서명 비밀키
- **email-api-key**: 이메일 서비스 API 키

## 💻 Cloud Function에서 Secret Manager 사용하기

### 1. 패키지 설치
```bash
cd functions
npm install @google-cloud/secret-manager
```

### 2. 코드 예제
```javascript
// Cloud Function에서 Secret Manager 사용하기
const {SecretManagerServiceClient} = require('@google-cloud/secret-manager');

async function getSecret(secretName) {
    const client = new SecretManagerServiceClient();
    const projectId = 'dyss-7374';
    const name = `projects/${projectId}/secrets/${secretName}/versions/latest`;
    
    try {
        const [version] = await client.accessSecretVersion({name});
        const payload = version.payload.data.toString('utf8');
        return payload;
    } catch (error) {
        console.error(`Failed to access secret ${secretName}:`, error);
        throw error;
    }
}

// 사용 예시
exports.myFunction = async (req, res) => {
    try {
        // OpenAI API 키 가져오기
        const openaiApiKey = await getSecret('openai-api-key');
        
        // OpenAI 클라이언트 초기화
        const {Configuration, OpenAIApi} = require('openai');
        const configuration = new Configuration({
            apiKey: openaiApiKey,
        });
        const openai = new OpenAIApi(configuration);
        
        // ... 나머지 함수 로직
        
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Internal Server Error');
    }
};
```

### 3. Secret Manager 사용의 장점
- ✅ 코드에 민감한 정보가 노출되지 않음
- ✅ 버전 관리 및 감사 로그 제공
- ✅ 세밀한 접근 제어 가능
- ✅ 자동 암호화 및 복호화
- ✅ 런타임 시 동적으로 시크릿 업데이트 가능

## 🚀 배포 시 체크리스트

### Cloud Function 배포
```bash
# 서비스 계정을 지정하여 배포
gcloud functions deploy [FUNCTION_NAME] \
    --service-account=dyss-function-runner@dyss-7374.iam.gserviceaccount.com \
    --runtime=nodejs18 \
    --trigger-http \
    --allow-unauthenticated
```

### Firebase 배포 설정
`firebase.json`에 서비스 계정 추가:
```json
{
  "functions": {
    "runtime": "nodejs18",
    "serviceAccountEmail": "dyss-function-runner@dyss-7374.iam.gserviceaccount.com"
  }
}
```

## ⚠️ 중요 보안 사항

### 1. API 키 관리
- **절대로** 코드에 API 키를 하드코딩하지 마세요
- 모든 민감한 정보는 Secret Manager를 통해 관리하세요
- 정기적으로 API 키를 로테이션하세요

### 2. CORS 정책
- 현재 설정은 개발용으로 모든 origin을 허용합니다
- **프로덕션 배포 전** Firebase Hosting URL로 제한하세요:
```json
{
  "origin": ["https://your-app.web.app"],
  "method": ["GET", "POST"],
  ...
}
```

### 3. 서비스 계정 권한
- 최소 권한 원칙을 준수합니다
- 필요한 권한만 부여하고 정기적으로 검토하세요
- 서비스 계정 키는 절대 저장소에 커밋하지 마세요

## 📊 모니터링 및 로깅

### Cloud Logging 확인
```bash
# 최근 Cloud Function 로그 확인
gcloud functions logs read [FUNCTION_NAME] --limit=50

# 실시간 로그 스트리밍
gcloud functions logs read [FUNCTION_NAME] --tail
```

### Storage 사용량 확인
```bash
# 버킷 크기 확인
gsutil du -s gs://dyss-7374-storage

# 상세 내용 확인
gsutil ls -l -h gs://dyss-7374-storage/**
```

## 🔄 업데이트 및 유지보수

### Secret 값 업데이트
```bash
# OpenAI API 키 업데이트
echo 'sk-new-api-key' | gcloud secrets versions add openai-api-key --data-file=-

# Secret 버전 확인
gcloud secrets versions list openai-api-key
```

### IAM 권한 검토
```bash
# 서비스 계정 권한 확인
gcloud projects get-iam-policy dyss-7374 \
    --flatten="bindings[].members" \
    --filter="bindings.members:serviceAccount:dyss-function-runner@dyss-7374.iam.gserviceaccount.com" \
    --format="value(bindings.role)"
```

## 📚 참고 문서
- [Google Cloud Functions 문서](https://cloud.google.com/functions/docs)
- [Secret Manager 베스트 프랙티스](https://cloud.google.com/secret-manager/docs/best-practices)
- [Cloud Storage CORS 설정](https://cloud.google.com/storage/docs/configuring-cors)
- [IAM 역할 이해하기](https://cloud.google.com/iam/docs/understanding-roles)

## 🤝 문제 해결
문제가 발생하면:
1. Cloud Console에서 에러 로그 확인
2. IAM 권한 설정 재확인
3. API 활성화 상태 확인
4. 서비스 계정 권한 검증

---
*이 문서는 ARGO 프로젝트의 일부로, ARGO_needs.md의 철학과 요구사항을 따릅니다.*
