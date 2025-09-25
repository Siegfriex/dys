# ARGO GCP Services API Enablement Script (PowerShell)
# Project: dyss-7374
# Purpose: 필요한 모든 GCP 서비스 API를 활성화하여 다른 에이전트들의 작업이 실패하지 않도록 함

$ErrorActionPreference = "Stop"
$PROJECT_ID = "dyss-7374"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "ARGO GCP API Enablement Script" -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 현재 프로젝트 확인
$CURRENT_PROJECT = gcloud config get-value project 2>$null
if ($CURRENT_PROJECT -ne $PROJECT_ID) {
    Write-Host "⚠️ 현재 프로젝트가 $PROJECT_ID가 아닙니다. 프로젝트를 변경합니다..." -ForegroundColor Yellow
    gcloud config set project $PROJECT_ID
}

Write-Host "✅ 프로젝트 설정 완료: $PROJECT_ID" -ForegroundColor Green
Write-Host ""

# 활성화할 API 목록
$APIS = @(
    "iam.googleapis.com",                      # Identity and Access Management
    "cloudresourcemanager.googleapis.com",     # Cloud Resource Manager
    "cloudbuild.googleapis.com",               # Cloud Build (Functions 배포)
    "artifactregistry.googleapis.com",         # Artifact Registry (Functions 배포)
    "cloudfunctions.googleapis.com",           # Cloud Functions
    "run.googleapis.com",                      # Cloud Run (Functions v2)
    "storage.googleapis.com",                  # Cloud Storage
    "firestore.googleapis.com",                # Firestore
    "secretmanager.googleapis.com",            # Secret Manager (API 키 보안)
    "logging.googleapis.com",                  # Cloud Logging
    "pubsub.googleapis.com"                    # Pub/Sub (향후 확장성)
)

Write-Host "📋 활성화할 API 목록:" -ForegroundColor Cyan
foreach ($api in $APIS) {
    Write-Host "   - $api"
}
Write-Host ""

# API 활성화 진행
Write-Host "🚀 API 활성화를 시작합니다..." -ForegroundColor Green
Write-Host ""

foreach ($api in $APIS) {
    Write-Host -NoNewline "   활성화 중: $api ... "
    
    # API가 이미 활성화되어 있는지 확인
    $enabled = gcloud services list --enabled --filter="name:$api" --format="value(name)" 2>$null
    
    if ($enabled -contains $api) {
        Write-Host "✅ (이미 활성화됨)" -ForegroundColor Green
    }
    else {
        # API 활성화
        try {
            gcloud services enable $api --project=$PROJECT_ID 2>$null
            Write-Host "✅ 완료" -ForegroundColor Green
        }
        catch {
            Write-Host "❌ 실패" -ForegroundColor Red
            Write-Host "   오류: $api 활성화 실패. 수동으로 확인이 필요합니다." -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "✨ API 활성화 작업 완료!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 활성화된 API 목록 확인
Write-Host "📊 현재 활성화된 주요 API 상태:" -ForegroundColor Cyan
Write-Host ""

foreach ($api in $APIS) {
    $enabled = gcloud services list --enabled --filter="name:$api" --format="value(name)" 2>$null
    
    if ($enabled -contains $api) {
        Write-Host "   ✅ $api" -ForegroundColor Green
    }
    else {
        Write-Host "   ❌ $api (활성화 필요)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "🎯 다음 단계: setup_iam.ps1을 실행하여 서비스 계정 및 IAM 권한을 설정하세요." -ForegroundColor Yellow
Write-Host ""
