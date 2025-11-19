# 문서 병합 충돌 분석 보고서

**작성일시**: 2025년 1월 19일  
**작업 방식**: 전략 1 (병합 접근법) + 위험 완화

## 1. 리전 정보 충돌 분석

| 항목 | mainDOCS | p0docs | 실제 설정 | 조치 |
|------|----------|--------|----------|------|
| Storage 리전 | asia-northeast3 (잘못됨) | us-east-1 | us-east-1 | p0docs 기준으로 수정 |
| Firestore 리전 | asia-northeast3 | asia-northeast3 | asia-northeast3 | 일치, 유지 |
| Functions 리전 | asia-northeast3 | asia-northeast3 | asia-northeast3 | 일치, 유지 |

**검증 결과**:
- `firebase.json`: frameworksBackend.region = "asia-northeast3" ✅
- `firebase.js`: Firestore = "dysproto", asia-northeast3 ✅ / Storage = "gs://dysproto.firebasestorage.app", us-east-1 ✅
- `firestore.rules`: 만료일 2025-12-19 ✅
- `storage.rules`: 만료일 2025-12-19 ✅

## 2. 디렉토리 구조 충돌

- **mainDOCS**: 디렉토리 구조가 상세하지 않음
- **p0docs**: 엄격한 디렉토리 구조 정의됨 (p0_TSD.md Section 1)
- **조치**: p0docs의 디렉토리 구조를 dys_TSD.md에 병합

## 3. API 명세 충돌

- **mainDOCS**: 상세한 API 명세 포함
- **p0docs**: Phase 0 수준의 간단한 API 명세 (analyzeImageOnUpload)
- **조치**: mainDOCS의 상세 명세 유지, p0docs의 정확한 리전 정보 반영

## 4. 데이터 모델 충돌

- **mainDOCS**: 상세한 데이터 모델 정의
- **p0docs**: Phase 0 수준의 간단한 데이터 모델 (image 컬렉션)
- **조치**: mainDOCS의 상세 모델 유지, p0docs의 컬렉션 이름(`image`) 반영

## 5. 위험 요인 완화 전략

### 5.1 리전 설정 충돌 완화
- 모든 문서에서 Storage 리전을 `us-east-1`로 일괄 수정
- 실제 설정 파일(`firebase.js`)과 교차 검증 수행

### 5.2 문서 간 정합성 불일치 완화
- p0docs의 디렉토리 구조를 TSD에 병합
- p0docs의 API 명세 리전 정보를 TSD에 반영

### 5.3 버전 관리 혼선 완화
- 모든 문서에 Phase 0 완료 상태 섹션 추가
- 문서 히스토리에 Phase 0 완료 반영

## 6. 병합 전략

1. **기준 문서**: `docs/mainDOCS/` (더 상세한 내용)
2. **병합 소스**: `docs/p0docs/` (정확한 인프라 정보 및 구조)
3. **업데이트 방식**: 
   - mainDOCS를 기준으로 복구
   - p0docs의 정확한 정보를 병합
   - 리전 정보 정정 (Storage: us-east-1)
   - Phase 0 완료 상태 반영

## 7. 검증 체크리스트

- [ ] Storage 리전이 모든 문서에서 `us-east-1`로 일치
- [ ] Firestore 리전이 모든 문서에서 `asia-northeast3`로 일치
- [ ] Functions 리전이 모든 문서에서 `asia-northeast3`로 일치
- [ ] 컬렉션 이름이 `image`로 일치
- [ ] 디렉토리 구조가 TSD에 병합됨
- [ ] Phase 0 완료 상태가 SRD와 TSD에 반영됨
- [ ] 모든 문서 버전이 1.1로 업데이트됨
- [ ] 참조 문서 버전이 일관됨

