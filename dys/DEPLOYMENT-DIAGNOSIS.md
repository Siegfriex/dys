# Firebase 배포 진단 보고서

**생성일시**: 2025-11-19 11:32 KST  
**프로젝트**: dysproto (Project Number: 894139739522)  
**배포 시도**: Firebase Hosting + Functions

---

## 📊 실행 요약

### ✅ 성공 항목
1. **Firebase Hosting 배포**: ✅ 완료
2. **ESLint 검증**: ✅ 통과
3. **Functions 소스 업로드**: ✅ 완료
4. **필수 API 활성화**: ✅ 대부분 완료

### ❌ 실패 항목
1. **Firebase Functions 배포**: ❌ 실패
2. **Cloud Build 빌드**: ❌ 권한 오류로 실패
3. **Compute Engine API**: ❌ 비활성화 상태

---

## 🔍 상세 분석

### 1. 성공한 단계별 분석

#### 1.1 Firebase Hosting 배포 (✅ 완료)
```
[라인 260-305] hosting[dysproto]: beginning deploy...
[라인 261] hosting[dysproto]: found 5 files in hosting/dist
[라인 305] hosting[dysproto]: file upload complete
```

**업로드된 파일:**
- `/index.html` (d92d5a168bf3126f096028e8643d59d9dd94205531d3238eebe4e97840f20c80)
- `/vite.svg` (699a02e0e68a579f687d364bbbe7633161244f35af068220aee37b1b33dfb3c7)
- `/assets/react-CHdo91hT.svg` (1cd6dd18ca8b73ec7518aee45b3597d0d61e8351a87580ab6c4ef3ab6f83ff02)
- `/assets/index-COcDBgFa.css` (d63e75dff8c6b7bbccbb7d90b7d9224f468fd643cd9188bbb5457c774f223d34)
- `/assets/index-ym7YW73b.js` (edd01e631c899c5cb399625ecd96a82218b8eac8ce18c8540ef79a29a79f1e7c)

**결과**: Hosting은 정상적으로 배포되어 접근 가능한 상태입니다.

#### 1.2 ESLint 검증 (✅ 통과)
```
[라인 34] Running command: npm --prefix functions run lint
[라인 35] functions: Finished running predeploy script.
```

**결과**: 코드 스타일 검증 통과, 배포 가능 상태 확인됨.

#### 1.3 Functions 소스 업로드 (✅ 완료)
```
[라인 147-148] functions: preparing functions directory for uploading...
[라인 148] functions: packaged C:\dys\functions (77.45 KB) for uploading
[라인 259] functions: functions source uploaded successfully
```

**결과**: Functions 소스 코드가 Cloud Storage에 정상 업로드됨.

#### 1.4 API 활성화 상태 (✅ 대부분 완료)
```
[라인 61] cloudbuild.googleapis.com 활성화 완료
[라인 68] artifactregistry.googleapis.com 활성화 완료
[라인 125] firebaseextensions.googleapis.com 활성화 완료
[라인 184] eventarc.googleapis.com 활성화 완료
[라인 194] run.googleapis.com 활성화 완료
[라인 181] pubsub.googleapis.com 활성화됨 (이미 활성화)
[라인 191] storage.googleapis.com 활성화됨 (이미 활성화)
```

**결과**: 대부분의 필수 API가 활성화되었습니다.

---

### 2. 실패한 단계별 분석

#### 2.1 Compute Engine API 비활성화 (❌ Critical)
```
[라인 227-228] GET https://compute.googleapis.com/compute/v1/projects/894139739522
Status: 403 PERMISSION_DENIED
Error: "Compute Engine API has not been used in project 894139739522 before or it is disabled"
```

**영향**: 
- Compute Engine 기본 서비스 계정 확인 실패
- Cloud Build가 Compute Engine 리소스에 접근 불가
- Functions 배포에 필요한 인프라 접근 불가

**해결 필요**: Compute Engine API 활성화 필수

#### 2.2 Cloud Build 빌드 실패 (❌ Critical)
```
[라인 307] functions: creating Node.js 22 (2nd Gen) function helloWorld(us-central1)...
[라인 342] BUILD stage: IN_PROGRESS
[라인 360] BUILD stage: FAILURE
[라인 362-363] Error: "Build failed with status: FAILURE. Could not build the function due to a missing permission on the build service account"
```

**빌드 정보:**
- Build ID: `91664470-d58a-45ed-8f7f-52219f3beaef`
- Region: `us-central1`
- 빌드 로그: https://console.cloud.google.com/cloud-build/builds;region=us-central1/91664470-d58a-45ed-8f7f-52219f3beaef?project=894139739522

**원인 분석:**
1. Cloud Build 서비스 계정 권한 부족
2. Compute Engine API 비활성화로 인한 간접 영향
3. 조직 정책 변경 가능성 (로그에 명시됨)

**해결 필요**: 
- Cloud Build 서비스 계정에 필요한 IAM 권한 부여
- Compute Engine API 활성화

#### 2.3 Functions 배포 실패 (❌ Critical)
```
[라인 371-372] Functions deploy had errors with the following functions:
	helloWorld(us-central1)
[라인 434] Error: Failed to create function helloWorld in region us-central1
```

**결과**: Functions 배포 완전 실패, Hosting만 배포된 상태

---

## 🎯 실패 지점 요약

### 실패 체인 분석

```
1. Compute Engine API 비활성화
   ↓
2. Compute Engine 기본 서비스 계정 확인 실패
   ↓
3. Cloud Build 서비스 계정 권한 부족
   ↓
4. Cloud Build 빌드 실패
   ↓
5. Functions 배포 실패
```

### 핵심 문제점

1. **Compute Engine API 미활성화** (라인 227-228)
   - 상태: 비활성화
   - 영향: Critical
   - 우선순위: 최우선

2. **Cloud Build 서비스 계정 권한 부족** (라인 362-363)
   - 서비스 계정: `894139739522@cloudbuild.gserviceaccount.com`
   - 필요한 권한: `roles/cloudfunctions.developer`, `roles/iam.serviceAccountUser`, `roles/artifactregistry.writer`, `roles/storage.admin`
   - 영향: Critical
   - 우선순위: 최우선

---

## 🔧 해결 방안

### 즉시 조치 필요 사항

#### 1. Compute Engine API 활성화
```bash
gcloud services enable compute.googleapis.com --project=dysproto
```

#### 2. Cloud Build 서비스 계정 IAM 권한 부여
```bash
# Cloud Build 서비스 계정
CLOUD_BUILD_SA="894139739522@cloudbuild.gserviceaccount.com"

# 필수 권한 부여
gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None

gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/artifactregistry.writer" \
    --condition=None

gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:$CLOUD_BUILD_SA" \
    --role="roles/storage.admin" \
    --condition=None
```

#### 3. Compute Engine 기본 서비스 계정 권한 확인
```bash
COMPUTE_SA="894139739522-compute@developer.gserviceaccount.com"

gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:$COMPUTE_SA" \
    --role="roles/cloudfunctions.developer" \
    --condition=None

gcloud projects add-iam-policy-binding dysproto \
    --member="serviceAccount:$COMPUTE_SA" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None
```

### 자동화 스크립트 실행

생성된 스크립트를 실행하여 일괄 처리:
```powershell
.\setup-gcp-apis-iam.ps1
```

---

## 📈 현재 상태

### 배포 상태
- ✅ **Hosting**: 배포 완료 및 접근 가능
- ❌ **Functions**: 배포 실패

### API 활성화 상태
- ✅ cloudfunctions.googleapis.com
- ✅ cloudbuild.googleapis.com
- ✅ artifactregistry.googleapis.com
- ✅ firebaseextensions.googleapis.com
- ✅ eventarc.googleapis.com
- ✅ run.googleapis.com
- ✅ pubsub.googleapis.com
- ✅ storage.googleapis.com
- ❌ **compute.googleapis.com** (비활성화)

### 서비스 계정 상태
- ✅ Pub/Sub 서비스 계정 생성됨 (`service-894139739522@gcp-sa-pubsub.iam.gserviceaccount.com`)
- ✅ Eventarc 서비스 계정 생성됨 (`service-894139739522@gcp-sa-eventarc.iam.gserviceaccount.com`)
- ⚠️ Cloud Build 서비스 계정 권한 부족
- ⚠️ Compute Engine 서비스 계정 확인 실패

---

## 🚀 다음 단계

1. **즉시 실행**: `setup-gcp-apis-iam.ps1` 스크립트 실행
2. **확인**: Compute Engine API 활성화 확인
3. **재배포**: `npx firebase-tools deploy --only functions`
4. **검증**: Functions 배포 성공 확인

---

## 📝 참고 자료

- [Cloud Build 빌드 로그](https://console.cloud.google.com/cloud-build/builds;region=us-central1/91664470-d58a-45ed-8f7f-52219f3beaef?project=894139739522)
- [Firebase Functions 트러블슈팅 가이드](https://cloud.google.com/functions/docs/troubleshooting#build-service-account)
- [GCP API 활성화 가이드](GCP-SETUP-GUIDE.md)

---

**진단 완료일시**: 2025-11-19 11:32 KST  
**다음 조치**: API 활성화 및 IAM 권한 부여 스크립트 실행

