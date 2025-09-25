# ARGO Secret Manager Setup Script (PowerShell)
# Project: dyss-7374
# Purpose: API 키와 민감한 정보를 Secret Manager에 안전하게 저장

$ErrorActionPreference = "Stop"
$PROJECT_ID = "dyss-7374"
$SERVICE_ACCOUNT_EMAIL = "dyss-function-runner@$PROJECT_ID.iam.gserviceaccount.com"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "ARGO Secret Manager Setup" -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Secret Manager API 활성화 확인 (이미 활성화되어 있어야 함)
Write-Host "Checking Secret Manager API status..." -ForegroundColor Cyan
$api_enabled = gcloud services list --enabled --filter="name:secretmanager.googleapis.com" --format="value(name)" 2>$null

if ($api_enabled -eq "secretmanager.googleapis.com") {
    Write-Host "   OK: Secret Manager API is enabled" -ForegroundColor Green
}
else {
    Write-Host "   WARNING: Secret Manager API might not be enabled" -ForegroundColor Yellow
}

Write-Host ""

# OpenAI API 키 Secret 생성
$SECRET_NAME = "openai-api-key"
Write-Host "Creating secret: $SECRET_NAME" -ForegroundColor Green

# Secret이 이미 존재하는지 확인
$existing_secret = gcloud secrets list --filter="name:$SECRET_NAME" --format="value(name)" 2>$null

if ($existing_secret) {
    Write-Host "   Secret already exists: $SECRET_NAME" -ForegroundColor Yellow
    Write-Host "   To update the secret value, use the following command:" -ForegroundColor Gray
    Write-Host "   echo 'YOUR-API-KEY' | gcloud secrets versions add $SECRET_NAME --data-file=-" -ForegroundColor White
}
else {
    # Secret 생성
    try {
        gcloud secrets create $SECRET_NAME `
            --replication-policy="automatic" `
            --data-file=- `
            --project=$PROJECT_ID < <(echo "YOUR-OPENAI-API-KEY-HERE")
        
        Write-Host "   Secret created: $SECRET_NAME" -ForegroundColor Green
        Write-Host "   IMPORTANT: Update the secret with your actual API key!" -ForegroundColor Yellow
    }
    catch {
        # 대화형으로 처리
        gcloud secrets create $SECRET_NAME `
            --replication-policy="automatic" `
            --project=$PROJECT_ID
        
        Write-Host "   Secret created (empty): $SECRET_NAME" -ForegroundColor Green
        Write-Host ""
        Write-Host "   To add the API key value, run:" -ForegroundColor Yellow
        Write-Host "   echo 'YOUR-API-KEY' | gcloud secrets versions add $SECRET_NAME --data-file=-" -ForegroundColor White
    }
}

Write-Host ""

# 서비스 계정에 Secret 접근 권한 부여
Write-Host "Granting secret access to service account..." -ForegroundColor Green

gcloud secrets add-iam-policy-binding $SECRET_NAME `
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" `
    --role="roles/secretmanager.secretAccessor" `
    --project=$PROJECT_ID `
    --quiet | Out-Null

Write-Host "   Access granted to: $SERVICE_ACCOUNT_EMAIL" -ForegroundColor Green

Write-Host ""

# 추가 Secret 템플릿 생성
Write-Host "Creating additional secret templates..." -ForegroundColor Green

$ADDITIONAL_SECRETS = @(
    @{name="firebase-admin-key"; description="Firebase Admin SDK service account key"},
    @{name="database-connection-string"; description="Database connection string"},
    @{name="jwt-secret"; description="JWT signing secret"},
    @{name="email-api-key"; description="Email service API key"}
)

foreach ($secret in $ADDITIONAL_SECRETS) {
    $secret_name = $secret.name
    $description = $secret.description
    
    $existing = gcloud secrets list --filter="name:$secret_name" --format="value(name)" 2>$null
    
    if (-not $existing) {
        try {
            gcloud secrets create $secret_name `
                --replication-policy="automatic" `
                --project=$PROJECT_ID 2>$null
            
            # 서비스 계정에 권한 부여
            gcloud secrets add-iam-policy-binding $secret_name `
                --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" `
                --role="roles/secretmanager.secretAccessor" `
                --project=$PROJECT_ID `
                --quiet 2>$null | Out-Null
            
            Write-Host "   Created: $secret_name - $description" -ForegroundColor Green
        }
        catch {
            Write-Host "   Skip: $secret_name (error or already exists)" -ForegroundColor Gray
        }
    }
    else {
        Write-Host "   Exists: $secret_name" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Secret Manager setup complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 현재 Secret 목록 확인
Write-Host "Current secrets in project:" -ForegroundColor Cyan
gcloud secrets list --project=$PROJECT_ID --format="table(name,createTime)" 2>$null

Write-Host ""
Write-Host "How to use secrets in Cloud Functions:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   1. Install the Secret Manager client library:" -ForegroundColor Gray
Write-Host "      npm install @google-cloud/secret-manager" -ForegroundColor White
Write-Host ""
Write-Host "   2. Use this code snippet in your function:" -ForegroundColor Gray
Write-Host ""

# README.md에 추가할 코드 스니펫 생성
$code_snippet = @'
// Cloud Function에서 Secret Manager 사용하기
const {SecretManagerServiceClient} = require('@google-cloud/secret-manager');

async function getSecret(secretName) {
    const client = new SecretManagerServiceClient();
    const projectId = 'dyss-7374';
    const name = `projects/${projectId}/secrets/${secretName}/versions/latest`;
    
    try {
        const [version] = await client.accessSecretVersion({name});
        const payload = version.payload.data.toString('utf8');
        return payload;
    } catch (error) {
        console.error(`Failed to access secret ${secretName}:`, error);
        throw error;
    }
}

// 사용 예시
exports.myFunction = async (req, res) => {
    try {
        // OpenAI API 키 가져오기
        const openaiApiKey = await getSecret('openai-api-key');
        
        // OpenAI 클라이언트 초기화
        const {Configuration, OpenAIApi} = require('openai');
        const configuration = new Configuration({
            apiKey: openaiApiKey,
        });
        const openai = new OpenAIApi(configuration);
        
        // ... 나머지 함수 로직
        
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Internal Server Error');
    }
};

// 환경 변수 대신 Secret Manager 사용하기
// 장점:
// 1. 코드에 민감한 정보가 노출되지 않음
// 2. 버전 관리 및 감사 로그 제공
// 3. 세밀한 접근 제어 가능
// 4. 자동 암호화 및 복호화
'@

Write-Host $code_snippet -ForegroundColor White

Write-Host ""
Write-Host "IMPORTANT NEXT STEPS:" -ForegroundColor Red
Write-Host "   1. Add your actual OpenAI API key:" -ForegroundColor Yellow
Write-Host "      echo 'sk-your-actual-api-key' | gcloud secrets versions add openai-api-key --data-file=-" -ForegroundColor White
Write-Host ""
Write-Host "   2. Update functions/package.json dependencies:" -ForegroundColor Yellow
Write-Host '      "dependencies": {' -ForegroundColor White
Write-Host '        "@google-cloud/secret-manager": "^5.0.0",' -ForegroundColor White
Write-Host '        ...' -ForegroundColor White
Write-Host '      }' -ForegroundColor White
Write-Host ""
Write-Host "Complete!" -ForegroundColor Green
Write-Host ""
