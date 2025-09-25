# DYSS Firebase 호스팅 완전 배포 스크립트
# 프로젝트: dyss-7374
# 목적: Firebase 호스팅, Functions, Rules 전체 배포

Write-Host "🚀 DYSS Firebase 전체 배포를 시작합니다..." -ForegroundColor Green
Write-Host "📋 프로젝트: dyss-7374" -ForegroundColor Cyan
Write-Host ""

# 현재 디렉토리 확인
$currentDir = Get-Location
Write-Host "📁 현재 디렉토리: $currentDir" -ForegroundColor Gray

# Firebase 프로젝트 확인
Write-Host "🔍 Firebase 프로젝트 확인 중..." -ForegroundColor Cyan
firebase use --project dyss-7374

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Firebase 프로젝트 설정 실패. firebase login을 먼저 실행해주세요." -ForegroundColor Red
    exit 1
}

# 1. Frontend 빌드 확인
Write-Host "`n🔨 Frontend 빌드 상태 확인..." -ForegroundColor Cyan
if (Test-Path "frontend/build") {
    Write-Host "   ✅ 빌드 파일 존재" -ForegroundColor Green
} else {
    Write-Host "   ⚠️ 빌드 파일이 없습니다. 빌드를 시작합니다..." -ForegroundColor Yellow
    Push-Location frontend
    npm run build
    Pop-Location
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Frontend 빌드 실패" -ForegroundColor Red
        exit 1
    }
}

# 2. Functions 의존성 설치
Write-Host "`n📦 Functions 의존성 설치..." -ForegroundColor Cyan
Push-Location functions
npm install
Pop-Location

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Functions 의존성 설치 실패" -ForegroundColor Red
    exit 1
}

# 3. Firestore Rules 배포
Write-Host "`n🛡️ Firestore Rules 배포..." -ForegroundColor Cyan
firebase deploy --only firestore:rules --project dyss-7374

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Firestore Rules 배포 실패" -ForegroundColor Red
    exit 1
}

# 4. Storage Rules 배포
Write-Host "`n📁 Storage Rules 배포..." -ForegroundColor Cyan
firebase deploy --only storage:rules --project dyss-7374

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Storage Rules 배포 실패" -ForegroundColor Red
    exit 1
}

# 5. Cloud Functions 배포
Write-Host "`n⚙️ Cloud Functions 배포..." -ForegroundColor Cyan
firebase deploy --only functions --project dyss-7374

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Functions 배포 실패" -ForegroundColor Red
    exit 1
}

# 6. Firebase Hosting 배포
Write-Host "`n🌐 Firebase Hosting 배포..." -ForegroundColor Cyan
firebase deploy --only hosting --project dyss-7374

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Hosting 배포 실패" -ForegroundColor Red
    exit 1
}

# 배포 완료
Write-Host "`n🎉 배포 완료!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "✨ DYSS 애플리케이션이 성공적으로 배포되었습니다!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌍 웹사이트 URL:" -ForegroundColor Yellow
Write-Host "   https://dyss-7374.web.app" -ForegroundColor White
Write-Host "   https://dyss-7374.firebaseapp.com" -ForegroundColor White
Write-Host ""
Write-Host "📊 Firebase Console:" -ForegroundColor Yellow
Write-Host "   https://console.firebase.google.com/project/dyss-7374" -ForegroundColor White
Write-Host ""
Write-Host "🔧 다음 단계:" -ForegroundColor Yellow
Write-Host "   1. 웹사이트에 접속하여 기능 테스트" -ForegroundColor Gray
Write-Host "   2. 이미지 업로드 및 AI 분석 테스트" -ForegroundColor Gray
Write-Host "   3. Firebase Console에서 로그 확인" -ForegroundColor Gray
Write-Host ""
