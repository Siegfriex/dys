# 🗺️ DYSS 리전 설정 문제 해결 가이드

## 현재 리전 상황
- **주요 리전**: `asia-northeast3` (서울)
- **GCP 기본 설정**: ✅ 올바름
- **Firebase 프로젝트 리전**: ❌ 미지정
- **Storage 버킷**: ✅ 서울 리전 (`dyss-7374-storage-seoul`)

## 즉시 해결해야 할 사항

### 1. Firebase Console에서 수동 설정 필요
```
URL: https://console.firebase.google.com/project/dyss-7374/settings/general/
```

**필수 작업:**
1. **Default GCP resource location** → `asia-northeast3` 설정
2. **Firebase Storage** 활성화
   - URL: https://console.firebase.google.com/project/dyss-7374/storage
   - "Get Started" 클릭
   - 리전: `asia-northeast3` 선택

### 2. 현재 리전 불일치 상황
```
dyss-7374-storage          → US-CENTRAL1    (❌ 사용 안함)
dyss-7374-storage-seoul    → ASIA-NORTHEAST3 (✅ 메인 사용)
```

### 3. Functions 배포 문제
- 기존 HTTP 함수가 Storage 트리거로 변경되면서 충돌
- 해결: 함수 삭제 후 재배포 (진행 중)

## 다음 단계
1. Firebase Console에서 리전 설정 완료
2. Storage 활성화 후 Functions 재배포
3. 웹앱에서 이미지 업로드 테스트

## 명령어 요약
```bash
# 현재 설정 확인
gcloud config get-value compute/region        # asia-northeast3
firebase projects:list                        # Resource Location 확인

# Functions 재배포 (리전 설정 후)
firebase deploy --only functions --project dyss-7374
```
