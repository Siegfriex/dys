#!/bin/bash

# ARGO GCP Services API Enablement Script
# Project: dyss-7374
# Purpose: 필요한 모든 GCP 서비스 API를 활성화하여 다른 에이전트들의 작업이 실패하지 않도록 함

set -e  # 오류 발생시 즉시 종료
set -u  # 정의되지 않은 변수 사용시 오류

PROJECT_ID="dyss-7374"

echo "================================================"
echo "ARGO GCP API Enablement Script"
echo "Project: $PROJECT_ID"
echo "================================================"
echo ""

# 현재 프로젝트 확인
CURRENT_PROJECT=$(gcloud config get-value project 2>/dev/null)
if [ "$CURRENT_PROJECT" != "$PROJECT_ID" ]; then
    echo "⚠️ 현재 프로젝트가 $PROJECT_ID가 아닙니다. 프로젝트를 변경합니다..."
    gcloud config set project $PROJECT_ID
fi

echo "✅ 프로젝트 설정 완료: $PROJECT_ID"
echo ""

# 활성화할 API 목록
APIS=(
    "iam.googleapis.com"                      # Identity and Access Management
    "cloudresourcemanager.googleapis.com"     # Cloud Resource Manager
    "cloudbuild.googleapis.com"               # Cloud Build (Functions 배포)
    "artifactregistry.googleapis.com"         # Artifact Registry (Functions 배포)
    "cloudfunctions.googleapis.com"           # Cloud Functions
    "run.googleapis.com"                      # Cloud Run (Functions v2)
    "storage.googleapis.com"                  # Cloud Storage
    "firestore.googleapis.com"                # Firestore
    "secretmanager.googleapis.com"            # Secret Manager (API 키 보안)
    "logging.googleapis.com"                  # Cloud Logging
    "pubsub.googleapis.com"                   # Pub/Sub (향후 확장성)
)

echo "📋 활성화할 API 목록:"
for api in "${APIS[@]}"; do
    echo "   - $api"
done
echo ""

# API 활성화 진행
echo "🚀 API 활성화를 시작합니다..."
echo ""

for api in "${APIS[@]}"; do
    echo -n "   활성화 중: $api ... "
    
    # API가 이미 활성화되어 있는지 확인
    if gcloud services list --enabled --filter="name:$api" --format="value(name)" 2>/dev/null | grep -q "$api"; then
        echo "✅ (이미 활성화됨)"
    else
        # API 활성화
        if gcloud services enable $api --project=$PROJECT_ID 2>/dev/null; then
            echo "✅ 완료"
        else
            echo "❌ 실패"
            echo "   오류: $api 활성화 실패. 수동으로 확인이 필요합니다."
        fi
    fi
done

echo ""
echo "================================================"
echo "✨ API 활성화 작업 완료!"
echo "================================================"
echo ""

# 활성화된 API 목록 확인
echo "📊 현재 활성화된 주요 API 상태:"
echo ""
for api in "${APIS[@]}"; do
    if gcloud services list --enabled --filter="name:$api" --format="value(name)" 2>/dev/null | grep -q "$api"; then
        echo "   ✅ $api"
    else
        echo "   ❌ $api (활성화 필요)"
    fi
done

echo ""
echo "🎯 다음 단계: setup_iam.sh를 실행하여 서비스 계정 및 IAM 권한을 설정하세요."
echo ""
