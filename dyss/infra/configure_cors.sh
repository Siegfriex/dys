#!/bin/bash

# ARGO Cloud Storage Bucket Configuration Script
# Project: dyss-7374
# Purpose: Cloud Storage 버킷 CORS 및 수명 주기 규칙 설정

set -e  # 오류 발생시 즉시 종료
set -u  # 정의되지 않은 변수 사용시 오류

PROJECT_ID="dyss-7374"
BUCKET_NAME="gs://${PROJECT_ID}.appspot.com"
CORS_CONFIG_FILE="infra/cors_config.json"
LIFECYCLE_CONFIG_FILE="infra/lifecycle_rules.json"

echo "================================================"
echo "ARGO Cloud Storage Bucket Configuration"
echo "Project: $PROJECT_ID"
echo "Bucket: $BUCKET_NAME"
echo "================================================"
echo ""

# 버킷 존재 확인
echo "📋 버킷 정보 확인 중..."
if gcloud storage buckets describe $BUCKET_NAME --format="value(name)" 2>/dev/null; then
    echo "   ✅ 버킷이 이미 존재합니다"
else
    echo "   ⚠️ 버킷이 존재하지 않습니다. 버킷을 생성합니다..."
    gcloud storage buckets create $BUCKET_NAME \
        --location=us-central1 \
        --default-storage-class=STANDARD \
        --project=$PROJECT_ID
    echo "   ✅ 버킷 생성 완료"
fi

echo ""

# CORS 설정 적용
echo "🌐 CORS 정책 설정 중..."
echo "   - 허용된 Origin: * (배포 후 Firebase Hosting URL로 변경 필요)"
echo "   - 허용된 Method: GET, POST, PUT, DELETE, HEAD, OPTIONS"
echo "   - 허용된 Header: Content-Type, Authorization, 등"
echo "   - Max Age: 3600초"

if command -v gsutil &> /dev/null; then
    gsutil cors set $CORS_CONFIG_FILE $BUCKET_NAME
    echo "   ✅ CORS 정책 설정 완료"
else
    gcloud storage buckets update $BUCKET_NAME --cors-file=$CORS_CONFIG_FILE
    echo "   ✅ CORS 정책 설정 완료 (gcloud)"
fi

echo ""

# 수명 주기 규칙 설정
echo "📅 객체 수명 주기 규칙 설정 중..."
echo "   규칙 1: logs/, temp/, tmp/ - 90일 후 자동 삭제"
echo "   규칙 2: backups/, archives/ - 30일 후 NEARLINE으로 이동"
echo "   규칙 3: backups/, archives/ - 90일 후 COLDLINE으로 이동"
echo "   규칙 4: backups/, archives/ - 365일 후 자동 삭제"
echo "   규칙 5: __session/, __temp/ - 7일 후 자동 삭제"
echo "   규칙 6: 미완성 멀티파트 업로드 - 7일 후 자동 중단"

if command -v gsutil &> /dev/null; then
    gsutil lifecycle set $LIFECYCLE_CONFIG_FILE $BUCKET_NAME
    echo "   ✅ 수명 주기 규칙 설정 완료"
else
    gcloud storage buckets update $BUCKET_NAME --lifecycle-file=$LIFECYCLE_CONFIG_FILE
    echo "   ✅ 수명 주기 규칙 설정 완료 (gcloud)"
fi

echo ""

# 설정 확인
echo "📊 현재 버킷 설정 확인:"
echo ""

echo "   CORS 설정:"
if command -v gsutil &> /dev/null; then
    gsutil cors get $BUCKET_NAME
else
    if gcloud storage buckets describe $BUCKET_NAME --format="value(cors)" 2>/dev/null | grep -q .; then
        echo "   ✅ CORS 정책이 설정되어 있습니다"
    else
        echo "   ⚠️ CORS 정책 확인 필요"
    fi
fi

echo ""
echo "   수명 주기 규칙:"
if command -v gsutil &> /dev/null; then
    gsutil lifecycle get $BUCKET_NAME
else
    if gcloud storage buckets describe $BUCKET_NAME --format="value(lifecycle.rule)" 2>/dev/null | grep -q .; then
        echo "   ✅ 수명 주기 규칙이 설정되어 있습니다"
    else
        echo "   ⚠️ 수명 주기 규칙 확인 필요"
    fi
fi

echo ""
echo "================================================"
echo "✨ Cloud Storage 버킷 구성 완료!"
echo "================================================"
echo ""

echo "📝 중요 참고사항:"
echo "   1. 프로덕션 배포 시 CORS origin을 Firebase Hosting URL로 제한하세요"
echo "   2. 수명 주기 규칙은 자동으로 매일 한 번 실행됩니다"
echo "   3. NEARLINE/COLDLINE 스토리지는 비용 절감 효과가 있습니다"
echo ""
echo "🎯 다음 단계: setup_secrets.sh를 실행하여 API 키를 안전하게 저장하세요."
echo ""
