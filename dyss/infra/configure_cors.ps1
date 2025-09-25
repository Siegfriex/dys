# ARGO Cloud Storage Bucket Configuration Script (PowerShell)
# Project: dyss-7374
# Purpose: Cloud Storage 버킷 CORS 및 수명 주기 규칙 설정

$ErrorActionPreference = "Stop"
$PROJECT_ID = "dyss-7374"
$BUCKET_NAME = "gs://$PROJECT_ID.appspot.com"
$CORS_CONFIG_FILE = "infra/cors_config.json"
$LIFECYCLE_CONFIG_FILE = "infra/lifecycle_rules.json"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "ARGO Cloud Storage Bucket Configuration" -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Cyan
Write-Host "Bucket: $BUCKET_NAME" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 버킷 존재 확인
Write-Host "📋 버킷 정보 확인 중..." -ForegroundColor Cyan
$bucket_exists = gcloud storage buckets describe $BUCKET_NAME --format="value(name)" 2>$null

if (-not $bucket_exists) {
    Write-Host "   ⚠️ 버킷이 존재하지 않습니다. 버킷을 생성합니다..." -ForegroundColor Yellow
    try {
        gcloud storage buckets create $BUCKET_NAME `
            --location=us-central1 `
            --default-storage-class=STANDARD `
            --project=$PROJECT_ID
        Write-Host "   ✅ 버킷 생성 완료" -ForegroundColor Green
    }
    catch {
        Write-Host "   ❌ 버킷 생성 실패: $_" -ForegroundColor Red
        exit 1
    }
}
else {
    Write-Host "   ✅ 버킷이 이미 존재합니다" -ForegroundColor Green
}

Write-Host ""

# CORS 설정 적용
Write-Host "🌐 CORS 정책 설정 중..." -ForegroundColor Green
Write-Host "   - 허용된 Origin: * (배포 후 Firebase Hosting URL로 변경 필요)" -ForegroundColor Gray
Write-Host "   - 허용된 Method: GET, POST, PUT, DELETE, HEAD, OPTIONS" -ForegroundColor Gray
Write-Host "   - 허용된 Header: Content-Type, Authorization, 등" -ForegroundColor Gray
Write-Host "   - Max Age: 3600초" -ForegroundColor Gray

try {
    gsutil cors set $CORS_CONFIG_FILE $BUCKET_NAME
    Write-Host "   ✅ CORS 정책 설정 완료" -ForegroundColor Green
}
catch {
    # Windows에서 gsutil이 없을 수 있으므로 gcloud storage로 대체
    gcloud storage buckets update $BUCKET_NAME --cors-file=$CORS_CONFIG_FILE
    Write-Host "   ✅ CORS 정책 설정 완료 (gcloud)" -ForegroundColor Green
}

Write-Host ""

# 수명 주기 규칙 설정
Write-Host "📅 객체 수명 주기 규칙 설정 중..." -ForegroundColor Green
Write-Host "   규칙 1: logs/, temp/, tmp/ - 90일 후 자동 삭제" -ForegroundColor Gray
Write-Host "   규칙 2: backups/, archives/ - 30일 후 NEARLINE으로 이동" -ForegroundColor Gray
Write-Host "   규칙 3: backups/, archives/ - 90일 후 COLDLINE으로 이동" -ForegroundColor Gray
Write-Host "   규칙 4: backups/, archives/ - 365일 후 자동 삭제" -ForegroundColor Gray
Write-Host "   규칙 5: __session/, __temp/ - 7일 후 자동 삭제" -ForegroundColor Gray
Write-Host "   규칙 6: 미완성 멀티파트 업로드 - 7일 후 자동 중단" -ForegroundColor Gray

try {
    gsutil lifecycle set $LIFECYCLE_CONFIG_FILE $BUCKET_NAME
    Write-Host "   ✅ 수명 주기 규칙 설정 완료" -ForegroundColor Green
}
catch {
    # Windows에서 gsutil이 없을 수 있으므로 gcloud storage로 대체
    gcloud storage buckets update $BUCKET_NAME --lifecycle-file=$LIFECYCLE_CONFIG_FILE
    Write-Host "   ✅ 수명 주기 규칙 설정 완료 (gcloud)" -ForegroundColor Green
}

Write-Host ""

# 설정 확인
Write-Host "📊 현재 버킷 설정 확인:" -ForegroundColor Cyan
Write-Host ""

Write-Host "   CORS 설정:" -ForegroundColor Yellow
try {
    $cors = gsutil cors get $BUCKET_NAME 2>$null
    Write-Host $cors -ForegroundColor Gray
}
catch {
    $cors = gcloud storage buckets describe $BUCKET_NAME --format="value(cors)" 2>$null
    if ($cors) {
        Write-Host "   ✅ CORS 정책이 설정되어 있습니다" -ForegroundColor Green
    }
    else {
        Write-Host "   ⚠️ CORS 정책 확인 필요" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "   수명 주기 규칙:" -ForegroundColor Yellow
try {
    $lifecycle = gsutil lifecycle get $BUCKET_NAME 2>$null
    Write-Host $lifecycle -ForegroundColor Gray
}
catch {
    $lifecycle = gcloud storage buckets describe $BUCKET_NAME --format="value(lifecycle.rule)" 2>$null
    if ($lifecycle) {
        Write-Host "   ✅ 수명 주기 규칙이 설정되어 있습니다" -ForegroundColor Green
    }
    else {
        Write-Host "   ⚠️ 수명 주기 규칙 확인 필요" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "✨ Cloud Storage 버킷 구성 완료!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📝 중요 참고사항:" -ForegroundColor Yellow
Write-Host "   1. 프로덕션 배포 시 CORS origin을 Firebase Hosting URL로 제한하세요" -ForegroundColor White
Write-Host "   2. 수명 주기 규칙은 자동으로 매일 한 번 실행됩니다" -ForegroundColor White
Write-Host "   3. NEARLINE/COLDLINE 스토리지는 비용 절감 효과가 있습니다" -ForegroundColor White
Write-Host ""
Write-Host "🎯 다음 단계: setup_secrets.ps1을 실행하여 API 키를 안전하게 저장하세요." -ForegroundColor Yellow
Write-Host ""
