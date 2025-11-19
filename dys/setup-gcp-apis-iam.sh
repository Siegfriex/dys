#!/bin/bash
# GCP API 활성화 및 IAM 권한 부여 스크립트
# 프로젝트: dysproto
# 모든 규칙은 [none]으로 설정

PROJECT_ID="dysproto"
PROJECT_NUMBER="894139739522"

echo "=========================================="
echo "GCP API 활성화 및 IAM 권한 설정"
echo "프로젝트: $PROJECT_ID"
echo "=========================================="

# 1. 필수 API 활성화
echo ""
echo "1. 필수 API 활성화 중..."
echo "----------------------------------------"

APIS=(
    "cloudfunctions.googleapis.com"
    "cloudbuild.googleapis.com"
    "run.googleapis.com"
    "eventarc.googleapis.com"
    "pubsub.googleapis.com"
    "storage.googleapis.com"
    "artifactregistry.googleapis.com"
    "firebaseextensions.googleapis.com"
    "cloudresourcemanager.googleapis.com"
    "iam.googleapis.com"
    "compute.googleapis.com"
)

for API in "${APIS[@]}"; do
    echo "활성화 중: $API"
    gcloud services enable "$API" --project="$PROJECT_ID"
done

echo ""
echo "API 활성화 완료!"
echo ""

# 2. 서비스 계정 확인
echo "2. 서비스 계정 확인 중..."
echo "----------------------------------------"

# Cloud Build 서비스 계정
CLOUD_BUILD_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"
echo "Cloud Build 서비스 계정: $CLOUD_BUILD_SA"

# Cloud Functions 서비스 계정
CLOUD_FUNCTIONS_SA="${PROJECT_NUMBER}@cloudfunctions.gserviceaccount.com"
echo "Cloud Functions 서비스 계정: $CLOUD_FUNCTIONS_SA"

# Compute Engine 기본 서비스 계정
COMPUTE_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"
echo "Compute Engine 서비스 계정: $COMPUTE_SA"

echo ""

# 3. IAM 권한 부여
echo "3. IAM 권한 부여 중..."
echo "----------------------------------------"

# Cloud Build 서비스 계정에 필요한 권한 부여
echo "Cloud Build 서비스 계정 권한 부여 중..."
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/artifactregistry.writer" \
    --condition=None

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/storage.admin" \
    --condition=None

# Cloud Functions 서비스 계정에 필요한 권한 부여
echo "Cloud Functions 서비스 계정 권한 부여 중..."
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$CLOUD_FUNCTIONS_SA" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$CLOUD_FUNCTIONS_SA" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None

# Compute Engine 서비스 계정에 필요한 권한 부여
echo "Compute Engine 서비스 계정 권한 부여 중..."
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$COMPUTE_SA" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$COMPUTE_SA" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None

echo ""
echo "=========================================="
echo "설정 완료!"
echo "=========================================="
echo ""
echo "다음 단계:"
echo "1. Firebase Functions 재배포: npx firebase-tools deploy --only functions"
echo "2. 또는 전체 재배포: npx firebase-tools deploy"
echo ""

