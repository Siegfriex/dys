# deploy.ps1 - Windows PowerShell deployment script for DYSS project
Write-Host "🚀 DYSS 프로젝트 배포를 시작합니다..." -ForegroundColor Green

# 프로젝트 ID 설정
$PROJECT_ID = "dyss-7374"

# 1. Firebase Rules 배포
Write-Host "`n📦 Firestore 및 Storage 규칙 배포 중..." -ForegroundColor Cyan
firebase deploy --only firestore:rules,storage:rules --project=$PROJECT_ID

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Rules 배포 실패" -ForegroundColor Red
    exit 1
}

# 2. Cloud Functions 배포
Write-Host "`n⚙️ Cloud Functions 배포 중..." -ForegroundColor Cyan
Push-Location functions
npm install
Pop-Location
firebase deploy --only functions --project=$PROJECT_ID

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Functions 배포 실패" -ForegroundColor Red
    exit 1
}

# 3. Frontend 빌드 및 배포
Write-Host "`n🌐 Frontend 빌드 및 배포 중..." -ForegroundColor Cyan
Push-Location frontend
npm install
npm run build
Pop-Location
firebase deploy --only hosting --project=$PROJECT_ID

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Hosting 배포 실패" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ 배포 완료!" -ForegroundColor Green
Write-Host "🌍 애플리케이션 URL: https://dyss-7374.web.app" -ForegroundColor Yellow
Write-Host "📊 Firebase Console: https://console.firebase.google.com/project/dyss-7374" -ForegroundColor Yellow
