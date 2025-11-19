# GCP API 활성화 및 IAM 권한 설정 가이드

## 프로젝트 정보
- **GCP Project ID**: `dysproto`
- **Firebase Project Number**: `894139739522`

## 실행 방법

### Windows (PowerShell)
```powershell
.\setup-gcp-apis-iam.ps1
```

### Linux/Mac (Bash)
```bash
chmod +x setup-gcp-apis-iam.sh
./setup-gcp-apis-iam.sh
```

## 수동 실행 명령어

### 1. 필수 API 활성화

```bash
# Cloud Functions Admin API
gcloud services enable cloudfunctions.googleapis.com --project=dysproto

# Cloud Build API
gcloud services enable cloudbuild.googleapis.com --project=dysproto

# Cloud Run API
gcloud services enable run.googleapis.com --project=dysproto

# Eventarc API
gcloud services enable eventarc.googleapis.com --project=dysproto

# Pub/Sub API
gcloud services enable pubsub.googleapis.com --project=dysproto

# Cloud Storage API
gcloud services enable storage.googleapis.com --project=dysproto

# Artifact Registry API
gcloud services enable artifactregistry.googleapis.com --project=dysproto

# Firebase Extensions API
gcloud services enable firebaseextensions.googleapis.com --project=dysproto

# Cloud Resource Manager API
gcloud services enable cloudresourcemanager.googleapis.com --project=dysproto

# IAM API
gcloud services enable iam.googleapis.com --project=dysproto

# Compute Engine API (필수)
gcloud services enable compute.googleapis.com --project=dysproto
```

### 2. 서비스 계정 확인

```bash
# Cloud Build 서비스 계정
894139739522@cloudbuild.gserviceaccount.com

# Cloud Functions 서비스 계정
894139739522@cloudfunctions.gserviceaccount.com

# Compute Engine 기본 서비스 계정
894139739522-compute@developer.gserviceaccount.com
```

### 3. IAM 권한 부여 (모든 규칙은 [none]으로)

#### Cloud Build 서비스 계정 권한 부여

```bash
# Cloud Functions Developer 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522@cloudbuild.gserviceaccount.com" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

# Service Account User 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522@cloudbuild.gserviceaccount.com" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None

# Artifact Registry Writer 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522@cloudbuild.gserviceaccount.com" \
    --role="roles/artifactregistry.writer" \
    --condition=None

# Storage Admin 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522@cloudbuild.gserviceaccount.com" \
    --role="roles/storage.admin" \
    --condition=None
```

#### Cloud Functions 서비스 계정 권한 부여

```bash
# Cloud Functions Developer 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522@cloudfunctions.gserviceaccount.com" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

# Service Account User 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522@cloudfunctions.gserviceaccount.com" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None
```

#### Compute Engine 서비스 계정 권한 부여

```bash
# Cloud Functions Developer 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522-compute@developer.gserviceaccount.com" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

# Service Account User 역할
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:894139739522-compute@developer.gserviceaccount.com" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None
```

## 확인 명령어

### 활성화된 API 확인
```bash
gcloud services list --enabled --project=dysproto
```

### IAM 정책 확인
```bash
gcloud projects get-iam-policy dysproto
```

### 특정 서비스 계정 권한 확인
```bash
gcloud projects get-iam-policy dysproto \
    --flatten="bindings[].members" \
    --filter="bindings.members:serviceAccount:894139739522@cloudbuild.gserviceaccount.com"
```

## 다음 단계

설정 완료 후 Firebase Functions 재배포:

```bash
# Functions만 재배포
npx firebase-tools deploy --only functions

# 또는 전체 재배포
npx firebase-tools deploy
```

## 문제 해결

### 권한 오류 발생 시
1. 현재 사용자 계정에 `roles/owner` 또는 `roles/iam.securityAdmin` 역할이 있는지 확인
2. 조직 정책에서 제한이 있는지 확인
3. 프로젝트의 IAM 설정에서 서비스 계정 활성화 상태 확인

### API 활성화 실패 시
1. `gcloud auth login`으로 인증 확인
2. `gcloud config set project dysproto`로 프로젝트 설정 확인
3. 결제 계정이 연결되어 있는지 확인

