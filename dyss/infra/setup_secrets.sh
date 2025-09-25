#!/bin/bash

# ARGO Secret Manager Setup Script
# Project: dyss-7374
# Purpose: API 키와 민감한 정보를 Secret Manager에 안전하게 저장

set -e  # 오류 발생시 즉시 종료
set -u  # 정의되지 않은 변수 사용시 오류

PROJECT_ID="dyss-7374"
SERVICE_ACCOUNT_EMAIL="dyss-function-runner@${PROJECT_ID}.iam.gserviceaccount.com"

echo "================================================"
echo "ARGO Secret Manager Setup"
echo "Project: $PROJECT_ID"
echo "================================================"
echo ""

# Secret Manager API 활성화 확인
echo "✅ Secret Manager API 상태 확인 중..."
if gcloud services list --enabled --filter="name:secretmanager.googleapis.com" --format="value(name)" 2>/dev/null | grep -q "secretmanager.googleapis.com"; then
    echo "   ✅ Secret Manager API가 활성화되어 있습니다"
else
    echo "   ⚠️ Secret Manager API가 활성화되지 않았을 수 있습니다"
fi

echo ""

# OpenAI API 키 Secret 생성
SECRET_NAME="openai-api-key"
echo "🔐 Secret 생성 중: $SECRET_NAME"

# Secret이 이미 존재하는지 확인
if gcloud secrets list --filter="name:${SECRET_NAME}" --format="value(name)" 2>/dev/null | grep -q "$SECRET_NAME"; then
    echo "   ✅ Secret이 이미 존재합니다: $SECRET_NAME"
    echo "   Secret 값을 업데이트하려면 다음 명령어를 사용하세요:"
    echo "   echo 'YOUR-API-KEY' | gcloud secrets versions add $SECRET_NAME --data-file=-"
else
    # Secret 생성
    gcloud secrets create ${SECRET_NAME} \
        --replication-policy="automatic" \
        --project=${PROJECT_ID}
    
    echo "   ✅ Secret 생성 완료 (빈 값): $SECRET_NAME"
    echo ""
    echo "   ⚠️ 중요: 실제 API 키를 추가하세요!"
    echo "   echo 'YOUR-API-KEY' | gcloud secrets versions add $SECRET_NAME --data-file=-"
fi

echo ""

# 서비스 계정에 Secret 접근 권한 부여
echo "🔑 서비스 계정에 Secret 접근 권한 부여 중..."

gcloud secrets add-iam-policy-binding ${SECRET_NAME} \
    --member="serviceAccount:${SERVICE_ACCOUNT_EMAIL}" \
    --role="roles/secretmanager.secretAccessor" \
    --project=${PROJECT_ID} \
    --quiet > /dev/null

echo "   ✅ 접근 권한 부여 완료: $SERVICE_ACCOUNT_EMAIL"

echo ""

# 추가 Secret 템플릿 생성
echo "📝 추가 Secret 템플릿 생성 중..."

declare -a ADDITIONAL_SECRETS=(
    "firebase-admin-key:Firebase Admin SDK service account key"
    "database-connection-string:Database connection string"
    "jwt-secret:JWT signing secret"
    "email-api-key:Email service API key"
)

for secret_desc in "${ADDITIONAL_SECRETS[@]}"; do
    SECRET_NAME="${secret_desc%%:*}"
    DESCRIPTION="${secret_desc#*:}"
    
    if ! gcloud secrets list --filter="name:${SECRET_NAME}" --format="value(name)" 2>/dev/null | grep -q "$SECRET_NAME"; then
        gcloud secrets create ${SECRET_NAME} \
            --replication-policy="automatic" \
            --project=${PROJECT_ID} 2>/dev/null || true
        
        # 서비스 계정에 권한 부여
        gcloud secrets add-iam-policy-binding ${SECRET_NAME} \
            --member="serviceAccount:${SERVICE_ACCOUNT_EMAIL}" \
            --role="roles/secretmanager.secretAccessor" \
            --project=${PROJECT_ID} \
            --quiet > /dev/null 2>&1 || true
        
        echo "   ✅ 생성됨: $SECRET_NAME - $DESCRIPTION"
    else
        echo "   ⏭️ 이미 존재: $SECRET_NAME"
    fi
done

echo ""
echo "================================================"
echo "✨ Secret Manager 설정 완료!"
echo "================================================"
echo ""

# 현재 Secret 목록 확인
echo "📊 프로젝트의 현재 Secret 목록:"
gcloud secrets list --project=${PROJECT_ID} --format="table(name,createTime)"

echo ""
echo "📝 Cloud Function에서 Secret 사용 방법:"
echo ""
echo "   1. Secret Manager 클라이언트 라이브러리 설치:"
echo "      npm install @google-cloud/secret-manager"
echo ""
echo "   2. 함수에서 다음 코드 사용:"
echo ""

# 코드 스니펫 출력
cat << 'EOF'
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
EOF

echo ""
echo "⚠️ 중요한 다음 단계:"
echo "   1. 실제 OpenAI API 키 추가:"
echo "      echo 'sk-your-actual-api-key' | gcloud secrets versions add openai-api-key --data-file=-"
echo ""
echo "   2. functions/package.json 종속성 업데이트:"
echo '      "dependencies": {'
echo '        "@google-cloud/secret-manager": "^5.0.0",'
echo '        ...'
echo '      }'
echo ""
echo "✨ 완료!"
echo ""
