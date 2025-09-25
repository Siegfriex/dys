#!/bin/bash

# ARGO Service Account & IAM Setup Script
# Project: dyss-7374
# Purpose: Cloud Function용 전용 서비스 계정 생성 및 최소 권한 부여

set -e  # 오류 발생시 즉시 종료
set -u  # 정의되지 않은 변수 사용시 오류

PROJECT_ID="dyss-7374"
SERVICE_ACCOUNT_NAME="dyss-function-runner"
SERVICE_ACCOUNT_EMAIL="${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
SERVICE_ACCOUNT_DISPLAY_NAME="DYSS Cloud Function Runner"

echo "================================================"
echo "ARGO Service Account & IAM Setup Script"
echo "Project: $PROJECT_ID"
echo "================================================"
echo ""

# 프로젝트 확인
echo "📋 프로젝트 정보:"
echo "   Project ID: $PROJECT_ID"
echo "   Service Account: $SERVICE_ACCOUNT_EMAIL"
echo ""

# 서비스 계정 생성
echo "🔧 서비스 계정 생성 중..."

# 서비스 계정이 이미 존재하는지 확인
if gcloud iam service-accounts list --filter="email:${SERVICE_ACCOUNT_EMAIL}" --format="value(email)" 2>/dev/null | grep -q "$SERVICE_ACCOUNT_EMAIL"; then
    echo "   ✅ 서비스 계정이 이미 존재합니다: $SERVICE_ACCOUNT_EMAIL"
else
    gcloud iam service-accounts create ${SERVICE_ACCOUNT_NAME} \
        --description="Service account for DYSS Cloud Functions" \
        --display-name="${SERVICE_ACCOUNT_DISPLAY_NAME}" \
        --project=${PROJECT_ID}
    echo "   ✅ 서비스 계정 생성 완료: $SERVICE_ACCOUNT_EMAIL"
fi

echo ""

# IAM 역할 부여
echo "🔑 IAM 역할 부여 중..."
echo ""

# 부여할 역할 목록 (연관 배열 사용)
declare -a ROLES=(
    "roles/storage.objectAdmin:Cloud Storage 객체 읽기/쓰기 권한"
    "roles/datastore.user:Firestore 데이터 읽기/쓰기 권한"
    "roles/logging.logWriter:Cloud Logging 로그 작성 권한"
    "roles/pubsub.publisher:Pub/Sub 메시지 발행 권한 (향후 확장성)"
    "roles/secretmanager.secretAccessor:Secret Manager 시크릿 접근 권한"
)

for role_desc in "${ROLES[@]}"; do
    ROLE="${role_desc%%:*}"
    DESCRIPTION="${role_desc#*:}"
    
    echo "   $ROLE"
    echo "   - $DESCRIPTION"
    
    # IAM 정책 바인딩 추가
    gcloud projects add-iam-policy-binding ${PROJECT_ID} \
        --member="serviceAccount:${SERVICE_ACCOUNT_EMAIL}" \
        --role="${ROLE}" \
        --quiet > /dev/null 2>&1
    
    echo "   ✅ 권한 부여 완료"
    echo ""
done

echo "================================================"
echo "✨ 서비스 계정 설정 완료!"
echo "================================================"
echo ""

# 설정 확인
echo "📊 현재 서비스 계정 권한 확인:"
echo ""

gcloud projects get-iam-policy ${PROJECT_ID} \
    --flatten="bindings[].members" \
    --filter="bindings.members:serviceAccount:${SERVICE_ACCOUNT_EMAIL}" \
    --format="value(bindings.role)" | while read -r role; do
    echo "   ✅ $role"
done

echo ""
echo "📝 Cloud Function 배포 시 사용 방법:"
echo ""
echo "   1. functions/package.json에 다음 설정 추가:"
echo '      "gcp": {'
echo "        \"serviceAccountEmail\": \"${SERVICE_ACCOUNT_EMAIL}\""
echo '      }'
echo ""
echo "   2. 또는 배포 명령어에 직접 지정:"
echo "      gcloud functions deploy [FUNCTION_NAME] \\"
echo "        --service-account=${SERVICE_ACCOUNT_EMAIL}"
echo ""
echo "   3. Firebase CLI를 사용하는 경우 firebase.json에 추가:"
echo '      "functions": {'
echo '        "runtime": "nodejs18",'
echo "        \"serviceAccountEmail\": \"${SERVICE_ACCOUNT_EMAIL}\""
echo '      }'
echo ""
echo "🎯 다음 단계: configure_cors.sh를 실행하여 Cloud Storage 버킷을 구성하세요."
echo ""
