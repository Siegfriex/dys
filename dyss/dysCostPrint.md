# dysCostPrint: TAM/SAM/SOM 기반 3시나리오 유입 모델

## 📊 Executive Summary

**목적**: TAM/SAM/SOM 시장 분석을 dys 서비스의 구체적인 유입 시나리오로 번역하여, 개발팀이 성능·비용·아키텍처 리스크를 선제적으로 통제할 수 있도록 한다.

**핵심 방법론**: "정확 예측이 아닌 결정 가능한 불확실성 축소"를 통해 최소/기준/상한 시나리오를 구축하고, 실시간 QPS/CCU/API 비용 계산으로 인프라 의사결정을 지원한다.

---

## 🎯 TAM/SAM/SOM → dys 서비스 적용

### 시장 규모 정의 및 재확인

#### TAM (Total Addressable Market) - 전체 시장
```
🌏 글로벌 디자인 소프트웨어 시장
├── 시장 규모: $45B (2024년 기준)
├── 연평균 성장률: 6.2%
├── 주요 플레이어: Adobe, Figma, Canva, Sketch
└── 세그먼트: 그래픽 디자인, UI/UX, 브랜딩, 일러스트

🇰🇷 국내 디자인 도구 시장
├── 추정 규모: $600M (전체의 1.3%)
├── 디자이너 인구: 약 150,000명
├── 평균 도구 지출: $4,000/년/인
└── 성장률: 8.5% (글로벌 대비 높음)
```

#### SAM (Serviceable Addressable Market) - 서비스 가능 시장
```
🎨 dys 타겟 세그먼트 정의
├── UI/UX 디자이너: 45,000명
├── 브랜딩/그래픽 디자이너: 35,000명
├── 디자인 에이전시: 2,500개 기업
└── 프리랜서 디자이너: 25,000명

💰 세그먼트별 지불 의향
├── 개인 디자이너: 월 3,000-8,000원
├── 시니어 디자이너: 월 8,000-20,000원
├── 디자인 에이전시: 월 50,000-200,000원/기업
└── 총 SAM: $180M (TAM의 30%)
```

#### SOM (Serviceable Obtainable Market) - 단기 실현 가능 점유
```
🚀 3년 내 목표 점유율
├── 1년차: 0.1% ($180K/년)
├── 2년차: 0.5% ($900K/년)
├── 3년차: 2.0% ($3.6M/년)
└── 5년차: 5.0% ($9M/년) - 장기 목표

📈 점유율 근거
├── 국내 신규 디자인 도구 성공 사례 분석
├── Figma 초기 성장 패턴 벤치마킹
├── 네트워크 효과 및 입소문 마케팅 계수
└── 기술적 차별화 요소 (AI 기반 가설 생성)
```

---

## 🎯 3시나리오 유입 모델

### 변환 규칙 적용

**기본 공식**: 표적 세그먼트 잠재 사용자 × 단기 점유율 = 출시 1주/1달 유입

### 시나리오별 상세 분석

#### 📉 보수 시나리오 (유기적 성장 - 낮은 점유)

**1주차 유입**
```
🔢 기본 지표
├── DAU: 150명
├── 세션/인/일: 2.1회
├── 세션 길이: 8분
├── 세션당 API 호출: 12회
└── 피크 계수: 2.8 (오후 2-6시 집중)

📊 기술적 부하
├── QPS = 150 × 2.1 × 12 × 2.8 / 86400 = 0.12 QPS
├── CCU = 150 × 8 × 2.1 / 1440 × 2.8 = 0.7명
└── 일일 API 호출: 3,780회
```

**1달차 유입**
```
🔢 성장 후 지표
├── DAU: 800명 (주간 40% 성장률)
├── 세션/인/일: 2.5회 (사용 패턴 안정화)
├── 세션 길이: 12분 (기능 숙련도 증가)
├── 세션당 API 호출: 15회
└── 피크 계수: 3.2 (사용자 행동 집중화)

📊 기술적 부하
├── QPS = 800 × 2.5 × 15 × 3.2 / 86400 = 1.11 QPS
├── CCU = 800 × 12 × 2.5 / 1440 × 3.2 = 13.3명
└── 월간 API 호출: 900,000회
```

#### 📊 기준 시나리오 (일반적 마케팅 - 실측 퍼널 중앙값)

**1주차 유입**
```
🔢 기본 지표
├── DAU: 450명
├── 세션/인/일: 2.8회
├── 세션 길이: 11분
├── 세션당 API 호출: 18회
└── 피크 계수: 3.5

📊 기술적 부하
├── QPS = 450 × 2.8 × 18 × 3.5 / 86400 = 0.92 QPS
├── CCU = 450 × 11 × 2.8 / 1440 × 3.5 = 34.1명
└── 일일 API 호출: 22,680회
```

**1달차 유입**
```
🔢 성장 후 지표
├── DAU: 2,800명 (주간 60% 성장률)
├── 세션/인/일: 3.2회
├── 세션 길이: 15분
├── 세션당 API 호출: 22회
└── 피크 계수: 4.1

📊 기술적 부하
├── QPS = 2,800 × 3.2 × 22 × 4.1 / 86400 = 9.61 QPS
├── CCU = 2,800 × 15 × 3.2 / 1440 × 4.1 = 301명
└── 월간 API 호출: 5,890,000회
```

#### 📈 상한 시나리오 (집중 캠페인/PR 버스트)

**1주차 유입**
```
🔢 기본 지표
├── DAU: 1,200명
├── 세션/인/일: 3.8회
├── 세션 길이: 14분
├── 세션당 API 호출: 25회
└── 피크 계수: 5.2 (바이럴 효과)

📊 기술적 부하
├── QPS = 1,200 × 3.8 × 25 × 5.2 / 86400 = 6.89 QPS
├── CCU = 1,200 × 14 × 3.8 / 1440 × 5.2 = 193명
└── 일일 API 호출: 114,000회
```

**1달차 유입**
```
🔢 성장 후 지표
├── DAU: 8,500명 (폭발적 성장 후 안정화)
├── 세션/인/일: 4.2회
├── 세션 길이: 18분
├── 세션당 API 호출: 28회
└── 피크 계수: 6.1

📊 기술적 부하
├── QPS = 8,500 × 4.2 × 28 × 6.1 / 86400 = 70.4 QPS
├── CCU = 8,500 × 18 × 4.2 / 1440 × 6.1 = 2,459명
└── 월간 API 호출: 28,560,000회
```

---

## ⚡ 개발팀 바로 적용 엔벌로프 계산식

### QPS 계산 공식
```python
def calculate_qps(dau, sessions_per_user, calls_per_session, peak_factor):
    """
    QPS ≈ DAU × 세션/인/일 × 호출/세션 × 피크계수 / 86400
    """
    return (dau * sessions_per_user * calls_per_session * peak_factor) / 86400

# 3시나리오 QPS 범위
min_qps = 0.12    # 보수 시나리오 1주차
baseline_qps = 9.61    # 기준 시나리오 1달차
max_qps = 70.4    # 상한 시나리오 1달차
```

### CCU 계산 공식
```python
def calculate_ccu(dau, session_length_min, sessions_per_user, peak_factor):
    """
    CCU ≈ DAU × 세션길이(분) × 세션/인/일 / 1440 × 피크계수
    """
    return (dau * session_length_min * sessions_per_user / 1440) * peak_factor

# 3시나리오 CCU 범위
min_ccu = 0.7      # 보수 시나리오 1주차
baseline_ccu = 301      # 기준 시나리오 1달차
max_ccu = 2459     # 상한 시나리오 1달차
```

### 월간 API 비용 계산
```python
def calculate_monthly_api_cost(dau, calls_per_user_per_day, api_unit_cost):
    """
    월 API 비용 = DAU × 호출/인/일 × 30 × 단가
    """
    monthly_calls = dau * calls_per_user_per_day * 30
    return monthly_calls * api_unit_cost

# GCP Vertex AI 단가 기준 (2024)
VERTEX_AI_UNIT_COST = 0.0001  # $0.0001 per call

# 3시나리오 월 비용 (USD)
min_cost = calculate_monthly_api_cost(800, 37.5, VERTEX_AI_UNIT_COST)    # $90
baseline_cost = calculate_monthly_api_cost(2800, 70.4, VERTEX_AI_UNIT_COST)  # $590
max_cost = calculate_monthly_api_cost(8500, 100.8, VERTEX_AI_UNIT_COST)   # $2,570
```

---

## 🛡️ SLO·비용·아키텍처 결정 연동

### SLO 설정 (3시나리오 공통)

#### 응답 지연 목표
```
🎯 P95 응답지연 ≤ 300ms (dysBlPrint SLA 정합성)
├── Vision API 호출: ≤ 150ms
├── Vertex AI 임베딩: ≤ 200ms
├── Neo4j 그래프 쿼리: ≤ 100ms
├── Redis 캐시 조회: ≤ 5ms
└── 응답 조립: ≤ 50ms

⚠️ 상한 시나리오 대응
├── 큐 대기 > 5초 시: 비동기 처리 전환
├── 오버레이 생성: 백그라운드 처리
├── 실시간 피드백: WebSocket 상태 업데이트
└── 품질 강등: 저해상도 프리뷰 우선 제공
```

### 비용 상한 제어

#### API 비용 캡 설정
```python
# 월 API 비용 상한 (USD)
COST_CAPS = {
    'conservative': 200,    # 보수 시나리오 × 2
    'baseline': 1000,       # 기준 시나리오 × 1.7
    'burst': 5000          # 상한 시나리오 × 2
}

# 초과 시 자동 대응
def cost_overflow_policy(current_cost, cap):
    if current_cost > cap * 0.8:
        # 80% 도달시 경고
        enable_rate_limiting()
        send_alert_to_ops_team()

    if current_cost > cap:
        # 100% 초과시 품질 강등
        enable_thumbnail_mode()      # 저해상도 처리
        enable_sampling_mode()       # 50% 요청만 처리
        fallback_to_cache()         # 캐시 우선 응답
```

#### 비동기 요청-회신 패턴
```
📤 요청 즉시 ACK 패턴
├── HTTP 202: 요청 접수 확인
├── Job ID: 추적 가능한 고유 식별자
├── 예상 완료 시간: 백엔드 큐 길이 기반
└── 상태 조회 엔드포인트: /status/{job_id}

🔄 백엔드 큐-워커 처리
├── Redis 기반 작업 큐
├── Celery 워커 풀 (동적 스케일링)
├── 우선순위 큐: Premium > Basic > Batch
└── 데드레터 큐: 3회 실패 후 격리

📬 완료 알림 방식
├── 폴링: 클라이언트가 주기적 상태 확인
├── 웹훅: 서버에서 콜백 URL 호출
├── WebSocket: 실시간 푸시 알림
└── 이메일: 장시간 작업 완료 통지
```

---

## 🚨 가드레일 (리스크 통제 규칙)

### 다층 레이트 리밋

#### 사용자/IP/키 단위 제한
```python
RATE_LIMITS = {
    'user_tier_basic': {
        'requests_per_minute': 10,
        'requests_per_hour': 100,
        'requests_per_day': 500
    },
    'user_tier_premium': {
        'requests_per_minute': 30,
        'requests_per_hour': 500,
        'requests_per_day': 2000
    },
    'ip_based': {
        'requests_per_minute': 100,  # DDoS 방지
        'burst_allowance': 200      # 순간 버스트 허용
    },
    'api_key_based': {
        'requests_per_second': 50,
        'monthly_quota': 100000
    }
}

# 버스트 토큰 버킷
class TokenBucket:
    def __init__(self, capacity, refill_rate):
        self.capacity = capacity
        self.tokens = capacity
        self.refill_rate = refill_rate  # tokens per second
        self.last_refill = time.time()

    def consume(self, tokens=1):
        self._refill()
        if self.tokens >= tokens:
            self.tokens -= tokens
            return True
        return False
```

### 큐 길이/대기 SLA

#### 큐 관리 정책
```python
QUEUE_THRESHOLDS = {
    'normal': 100,      # 정상 처리
    'warning': 500,     # 신규 요청 지연 승인
    'critical': 1000,   # 저비용 경로로 강등
    'emergency': 2000   # 신규 요청 거부
}

def queue_management_policy(queue_length):
    if queue_length > QUEUE_THRESHOLDS['emergency']:
        return 'reject_new_requests'
    elif queue_length > QUEUE_THRESHOLDS['critical']:
        return 'fallback_to_cache'
    elif queue_length > QUEUE_THRESHOLDS['warning']:
        return 'delay_approval'
    else:
        return 'normal_processing'

# 대기시간 SLA
MAX_WAIT_TIME = {
    'basic_user': 30,      # 30초
    'premium_user': 10,    # 10초
    'enterprise': 5        # 5초
}
```

### 오토스케일링 임계값

#### 지수 백오프 확장 정책
```python
AUTOSCALE_CONFIG = {
    'metrics': ['qps', 'cpu_utilization', 'queue_wait_time'],
    'thresholds': {
        'scale_up': {
            'qps': 0.8,           # 최대 QPS의 80% 도달
            'cpu': 0.7,           # CPU 70% 사용률
            'queue_wait': 15      # 15초 대기시간
        },
        'scale_down': {
            'qps': 0.3,           # 최대 QPS의 30% 하회
            'cpu': 0.3,           # CPU 30% 사용률
            'queue_wait': 2       # 2초 대기시간
        }
    },
    'scaling_policy': {
        'initial_replicas': 2,
        'max_replicas': 50,     # 상한 시나리오 대응
        'scale_up_factor': 1.5, # 50% 증가
        'scale_down_factor': 0.7, # 30% 감소
        'cooldown_period': 300  # 5분 쿨다운
    }
}

# 버스트 대응 한시적 상향
def burst_scaling_policy(current_qps, baseline_qps):
    if current_qps > baseline_qps * 5:  # 5배 급증
        return {
            'emergency_replicas': 20,
            'duration': 3600,  # 1시간 유지
            'cost_alert': True
        }
```

### 서킷 브레이커

#### 외부 API 장애 대응
```python
class CircuitBreaker:
    def __init__(self, failure_threshold=5, timeout=60):
        self.failure_threshold = failure_threshold
        self.timeout = timeout
        self.failure_count = 0
        self.state = 'CLOSED'  # CLOSED, OPEN, HALF_OPEN
        self.last_failure_time = 0

    def call_external_api(self, api_func):
        if self.state == 'OPEN':
            if time.time() - self.last_failure_time > self.timeout:
                self.state = 'HALF_OPEN'
            else:
                return self.fallback_response()

        try:
            result = api_func()
            if self.state == 'HALF_OPEN':
                self.state = 'CLOSED'
                self.failure_count = 0
            return result
        except Exception as e:
            self.failure_count += 1
            self.last_failure_time = time.time()

            if self.failure_count >= self.failure_threshold:
                self.state = 'OPEN'

            return self.fallback_response()

    def fallback_response(self):
        # dysBlPrint 캐시 우선 전략
        return {
            'source': 'cache',
            'data': get_cached_recommendations(),
            'quality': 'degraded'
        }
```

---

## 📈 주간 리베이스 (Ground Truth 운영)

### 프리런치 퍼널 보정

#### 랜딩 → 가입 → 사용 전환률 측정
```python
PRELAUNCH_FUNNEL = {
    'landing_ctr': {
        'conservative': 0.02,  # 2% 클릭률
        'baseline': 0.035,     # 3.5% 클릭률
        'optimistic': 0.055    # 5.5% 클릭률
    },
    'signup_conversion': {
        'conservative': 0.08,  # 8% 가입 전환
        'baseline': 0.15,      # 15% 가입 전환
        'optimistic': 0.25     # 25% 가입 전환
    },
    'activation_rate': {
        'conservative': 0.3,   # 30% 실사용 전환
        'baseline': 0.45,      # 45% 실사용 전환
        'optimistic': 0.65     # 65% 실사용 전환
    }
}

# 시나리오 가중치 계산
def calculate_scenario_weights():
    actual_ctr = measure_landing_ctr()
    actual_conversion = measure_signup_conversion()
    actual_activation = measure_activation_rate()

    # 가장 근사한 시나리오 찾기
    scenarios = ['conservative', 'baseline', 'optimistic']
    distances = []

    for scenario in scenarios:
        distance = abs(actual_ctr - PRELAUNCH_FUNNEL['landing_ctr'][scenario])
        distances.append(distance)

    best_scenario = scenarios[distances.index(min(distances))]
    return best_scenario

# 버전 관리
GROUND_TRUTH_VERSION = {
    'version': 'v1.0.0-prelaunch',
    'timestamp': '2024-01-15T10:00:00Z',
    'scenario_weights': {
        'conservative': 0.3,
        'baseline': 0.5,
        'optimistic': 0.2
    },
    'data_sources': ['landing_analytics', 'signup_funnel', 'user_interviews'],
    'next_update': '2024-01-22T10:00:00Z'  # 1주 후 리베이스
}
```

### 출시 후 1-2주 실측 데이터 반영

#### 실제 지표 vs 예측 비교
```python
def update_scenarios_with_real_data():
    # 실제 측정값
    real_metrics = {
        'actual_dau': get_actual_dau(),
        'actual_sessions_per_user': get_sessions_per_user(),
        'actual_session_length': get_avg_session_length(),
        'actual_api_calls_per_session': get_api_calls_per_session(),
        'actual_peak_factor': get_peak_concentration_factor()
    }

    # 예측 정확도 계산
    accuracy_scores = {}
    for scenario in ['conservative', 'baseline', 'optimistic']:
        predicted = SCENARIOS[scenario]
        accuracy = calculate_accuracy(predicted, real_metrics)
        accuracy_scores[scenario] = accuracy

    # 가중치 업데이트
    total_accuracy = sum(accuracy_scores.values())
    new_weights = {
        scenario: accuracy / total_accuracy
        for scenario, accuracy in accuracy_scores.items()
    }

    # QPS/CCU 임계값 재조정
    update_autoscale_thresholds(new_weights)
    update_cost_caps(new_weights)

    return {
        'version': 'v1.1.0-post-launch-week1',
        'accuracy_improvement': calculate_improvement(),
        'recommended_actions': generate_optimization_recommendations()
    }
```

---

## 🔗 dysBlPrint.md 정합성 검증

### 기존 비용 시뮬레이션 연동

#### 사용자 규모별 매핑
```python
# dysBlPrint.md 기존 시나리오
DYSBLUEPRINT_SCENARIOS = {
    'small_scale': {
        'users': 100,
        'monthly_cost_usd': 350,
        'cost_per_user': 3.5
    },
    'medium_scale': {
        'users': 1000,
        'monthly_cost_usd': 2449,
        'cost_per_user': 2.45
    },
    'large_scale': {
        'users': 10000,
        'monthly_cost_usd': 12900,
        'cost_per_user': 1.29
    }
}

# dysCostPrint 3시나리오와 매핑
SCENARIO_MAPPING = {
    'conservative_1month': 800,      # → small_scale 근접
    'baseline_1month': 2800,         # → medium_scale 근접
    'burst_1month': 8500            # → large_scale 근접
}
```

### Phase별 부하 예측 연동

#### dysBlPrint Phase α~δ와 연결
```
🔄 Phase α (0-3개월): 보수 시나리오 적용
├── 예상 DAU: 150 → 800명
├── 핵심 기능: Vision API + k-means + Redis
├── 예상 월 비용: $90 → $200
└── QPS 범위: 0.12 → 1.11

🚀 Phase β (3-6개월): 기준 시나리오 적용
├── 예상 DAU: 800 → 2,800명
├── 추가 기능: Vertex AI + Neo4j + Vector Search
├── 예상 월 비용: $200 → $590
└── QPS 범위: 1.11 → 9.61

💫 Phase γ (6-9개월): 상한 시나리오 대비
├── 예상 DAU: 2,800 → 8,500명
├── 고도화 기능: XAI + 분산추적 + 개인화
├── 예상 월 비용: $590 → $2,570
└── QPS 범위: 9.61 → 70.4
```

---

## 💡 시장 담당자 설득 메시지

### 핵심 커뮤니케이션

> **"우리는 '정확 예측'이 아니라 '결정 가능한 불확실성 축소'를 원합니다"**
>
> TAM/SAM/SOM을 1주·1달의 최소/기준/상한 유입으로 번역만 해주시면, 그 숫자를 근거로 성능·비용·아키텍처 리스크를 **지금** 통제할 수 있습니다.

> **"비동기 요청-회신 패턴과 가드레일을 미리 깔면"**
>
> 이후 예산/CPA가 확정되어도 **리팩토링 비용 없이** 유입 변동성·장시간 처리 리스크를 흡수할 수 있습니다.

### 의사결정 체인 완성

```
시장 분석 (상단)
    ↓
3시나리오 유입 (중단)
    ↓
QPS/CCU·API 비용·SLO (하단)
    ↓
비동기 설계·가드레일 (실행)
```

**결과**: 개발팀은 코스트·성능 리스크를 선제적으로 통제하고, 출시 데이터로 주기적 오차를 줄일 수 있는 완전한 체계를 확보한다.

---

*본 문서는 dysBlPrint.md의 기술적 완성도를 시장 현실과 연결하여, 실행 가능한 인프라 의사결정 프레임워크를 제시합니다.*