# GCP API 활성화 및 IAM 권한 부여 스크립트 (PowerShell)
# 프로젝트: dysproto
# 모든 규칙은 [none]으로 설정

$PROJECT_ID = "dysproto"
$PROJECT_NUMBER = "894139739522"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "GCP API 활성화 및 IAM 권한 설정" -ForegroundColor Cyan
Write-Host "프로젝트: $PROJECT_ID" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# 1. 필수 API 활성화
Write-Host ""
Write-Host "1. 필수 API 활성화 중..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

$APIS = @(
    "cloudfunctions.googleapis.com",
    "cloudbuild.googleapis.com",
    "run.googleapis.com",
    "eventarc.googleapis.com",
    "pubsub.googleapis.com",
    "storage.googleapis.com",
    "artifactregistry.googleapis.com",
    "firebaseextensions.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "iam.googleapis.com",
    "compute.googleapis.com"
)

foreach ($API in $APIS) {
    Write-Host "활성화 중: $API" -ForegroundColor White
    gcloud services enable $API --project=$PROJECT_ID
}

Write-Host ""
Write-Host "API 활성화 완료!" -ForegroundColor Green
Write-Host ""

# 2. 서비스 계정 확인
Write-Host "2. 서비스 계정 확인 중..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

# Cloud Build 서비스 계정
$CLOUD_BUILD_SA = "$PROJECT_NUMBER@cloudbuild.gserviceaccount.com"
Write-Host "Cloud Build 서비스 계정: $CLOUD_BUILD_SA" -ForegroundColor White

# Cloud Functions 서비스 계정
$CLOUD_FUNCTIONS_SA = "$PROJECT_NUMBER@cloudfunctions.gserviceaccount.com"
Write-Host "Cloud Functions 서비스 계정: $CLOUD_FUNCTIONS_SA" -ForegroundColor White

# Compute Engine 기본 서비스 계정
$COMPUTE_SA = "$PROJECT_NUMBER-compute@developer.gserviceaccount.com"
Write-Host "Compute Engine 서비스 계정: $COMPUTE_SA" -ForegroundColor White

Write-Host ""

# 3. IAM 권한 부여
Write-Host "3. IAM 권한 부여 중..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

# Cloud Build 서비스 계정에 필요한 권한 부여
Write-Host "Cloud Build 서비스 계정 권한 부여 중..." -ForegroundColor White
gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$CLOUD_BUILD_SA" `
    --role="roles/cloudfunctions.developer" `
    --condition=None

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$CLOUD_BUILD_SA" `
    --role="roles/iam.serviceAccountUser" `
    --condition=None

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$CLOUD_BUILD_SA" `
    --role="roles/artifactregistry.writer" `
    --condition=None

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$CLOUD_BUILD_SA" `
    --role="roles/storage.admin" `
    --condition=None

# Cloud Functions 서비스 계정에 필요한 권한 부여
Write-Host "Cloud Functions 서비스 계정 권한 부여 중..." -ForegroundColor White
gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$CLOUD_FUNCTIONS_SA" `
    --role="roles/cloudfunctions.developer" `
    --condition=None

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$CLOUD_FUNCTIONS_SA" `
    --role="roles/iam.serviceAccountUser" `
    --condition=None

# Compute Engine 서비스 계정에 필요한 권한 부여
Write-Host "Compute Engine 서비스 계정 권한 부여 중..." -ForegroundColor White
gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$COMPUTE_SA" `
    --role="roles/cloudfunctions.developer" `
    --condition=None

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$COMPUTE_SA" `
    --role="roles/iam.serviceAccountUser" `
    --condition=None

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "설정 완료!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "다음 단계:" -ForegroundColor Yellow
Write-Host "1. Firebase Functions 재배포: npx firebase-tools deploy --only functions" -ForegroundColor White
Write-Host "2. 또는 전체 재배포: npx firebase-tools deploy" -ForegroundColor White
Write-Host ""

