# ARGO Service Account & IAM Setup Script (PowerShell)
# Project: dyss-7374
# Purpose: Cloud Function용 전용 서비스 계정 생성 및 최소 권한 부여

$ErrorActionPreference = "Stop"
$PROJECT_ID = "dyss-7374"
$SERVICE_ACCOUNT_NAME = "dyss-function-runner"
$SERVICE_ACCOUNT_EMAIL = "$SERVICE_ACCOUNT_NAME@$PROJECT_ID.iam.gserviceaccount.com"
$SERVICE_ACCOUNT_DISPLAY_NAME = "DYSS Cloud Function Runner"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "ARGO Service Account & IAM Setup Script" -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 프로젝트 확인
Write-Host "📋 프로젝트 정보:" -ForegroundColor Cyan
Write-Host "   Project ID: $PROJECT_ID"
Write-Host "   Service Account: $SERVICE_ACCOUNT_EMAIL"
Write-Host ""

# 서비스 계정 생성
Write-Host "🔧 서비스 계정 생성 중..." -ForegroundColor Green

# 서비스 계정이 이미 존재하는지 확인
$existing = gcloud iam service-accounts list --filter="email:$SERVICE_ACCOUNT_EMAIL" --format="value(email)" 2>$null

if ($existing -eq $SERVICE_ACCOUNT_EMAIL) {
    Write-Host "   ✅ 서비스 계정이 이미 존재합니다: $SERVICE_ACCOUNT_EMAIL" -ForegroundColor Yellow
}
else {
    try {
        gcloud iam service-accounts create $SERVICE_ACCOUNT_NAME `
            --description="Service account for DYSS Cloud Functions" `
            --display-name="$SERVICE_ACCOUNT_DISPLAY_NAME" `
            --project=$PROJECT_ID 2>$null
        Write-Host "   ✅ 서비스 계정 생성 완료: $SERVICE_ACCOUNT_EMAIL" -ForegroundColor Green
    }
    catch {
        Write-Host "   ❌ 서비스 계정 생성 실패" -ForegroundColor Red
        Write-Host "   Error: $_" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""

# IAM 역할 부여
Write-Host "🔑 IAM 역할 부여 중..." -ForegroundColor Green
Write-Host ""

# 부여할 역할 목록
$ROLES = @(
    @{
        role = "roles/storage.objectAdmin"
        description = "Cloud Storage 객체 읽기/쓰기 권한"
    },
    @{
        role = "roles/datastore.user"
        description = "Firestore 데이터 읽기/쓰기 권한"
    },
    @{
        role = "roles/logging.logWriter"
        description = "Cloud Logging 로그 작성 권한"
    },
    @{
        role = "roles/pubsub.publisher"
        description = "Pub/Sub 메시지 발행 권한 (향후 확장성)"
    },
    @{
        role = "roles/secretmanager.secretAccessor"
        description = "Secret Manager 시크릿 접근 권한"
    }
)

foreach ($roleInfo in $ROLES) {
    $role = $roleInfo.role
    $description = $roleInfo.description
    
    Write-Host -NoNewline "   $role"
    Write-Host " - $description" -ForegroundColor Gray
    
    try {
        # IAM 정책 바인딩 추가
        gcloud projects add-iam-policy-binding $PROJECT_ID `
            --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" `
            --role="$role" `
            --quiet 2>$null | Out-Null
        
        Write-Host "   ✅ 권한 부여 완료" -ForegroundColor Green
    }
    catch {
        Write-Host "   ⚠️ 권한 부여 실패 (이미 존재할 수 있음)" -ForegroundColor Yellow
    }
    Write-Host ""
}

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "✨ 서비스 계정 설정 완료!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 설정 확인
Write-Host "📊 현재 서비스 계정 권한 확인:" -ForegroundColor Cyan
Write-Host ""

$bindings = gcloud projects get-iam-policy $PROJECT_ID --format=json | ConvertFrom-Json
$serviceAccountBindings = $bindings.bindings | Where-Object { $_.members -contains "serviceAccount:$SERVICE_ACCOUNT_EMAIL" }

foreach ($binding in $serviceAccountBindings) {
    Write-Host "   ✅ $($binding.role)" -ForegroundColor Green
}

Write-Host ""
Write-Host "📝 Cloud Function 배포 시 사용 방법:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   1. functions/package.json에 다음 설정 추가:" -ForegroundColor Gray
Write-Host '      "gcp": {' -ForegroundColor White
Write-Host '        "serviceAccountEmail": "'$SERVICE_ACCOUNT_EMAIL'"' -ForegroundColor White
Write-Host '      }' -ForegroundColor White
Write-Host ""
Write-Host "   2. 또는 배포 명령어에 직접 지정:" -ForegroundColor Gray
Write-Host "      gcloud functions deploy [FUNCTION_NAME] \" -ForegroundColor White
Write-Host "        --service-account=$SERVICE_ACCOUNT_EMAIL" -ForegroundColor White
Write-Host ""
Write-Host "   3. Firebase CLI를 사용하는 경우 firebase.json에 추가:" -ForegroundColor Gray
Write-Host '      "functions": {' -ForegroundColor White
Write-Host '        "runtime": "nodejs18",' -ForegroundColor White
Write-Host '        "serviceAccountEmail": "'$SERVICE_ACCOUNT_EMAIL'"' -ForegroundColor White
Write-Host '      }' -ForegroundColor White
Write-Host ""
Write-Host "🎯 다음 단계: configure_cors.ps1을 실행하여 Cloud Storage 버킷을 구성하세요." -ForegroundColor Yellow
Write-Host ""
