# DYS - 통합 디자인 시스템 & 피그마 와이어프레임 가이드

## 목차
1. [디자인 시스템 분석](#디자인-시스템-분석)
2. [피그마 와이어프레임 가이드](#피그마-와이어프레임-가이드)
3. [구현 체크리스트](#구현-체크리스트)

---

## 디자인 시스템 분석

### 1. 레이아웃 & 그리드 시스템

#### 주요 레이아웃 방법론
- **CSS Grid** 기반의 반응형 그리드 시스템
- **Tailwind CSS** 유틸리티 클래스 활용
- **커스텀 CSS** 변수와 미디어 쿼리 조합

#### 메인 컨테이너 구조
```css
.site-max {
  margin-left: auto;
  margin-right: auto;
  padding-left: 2rem;
  padding-right: 2rem;
  width: 100%;
}
```

#### 그리드 시스템
- **모바일 (기본)**: 4열 그리드
- **태블릿 (650px+)**: 12열 그리드  
- **데스크톱 (1025px+)**: 24열 그리드

```css
.site-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-column-gap: 1.4rem;
}

@media (min-width: 650px) {
  .site-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    grid-column-gap: 2rem;
  }
}

@media (min-width: 1025px) {
  .site-grid, .site-grid-l {
    grid-template-columns: repeat(24, minmax(0, 1fr));
    grid-column-gap: 2rem;
  }
}
```

### 2. 타이포그래피 시스템

#### 폰트 패밀리
- **Primary Sans**: `NanumSquareRound` (나눔스퀘어라운드)
- **Primary Serif**: `Zen Maru Gothic` (젠 마루 고딕)

#### 폰트 웨이트
- **Regular**: 400
- **Semibold**: 600
- **Bold**: 700

#### 타이포그래피 스케일
```css
/* 기본 설정 */
:root {
  --size: 390;
  --clamp: 20px;
  --global-font-size: clamp(1px, calc((100vw / var(--size)) * 10), var(--clamp));
}

@media (min-width: 650px) {
  :root {
    --size: 834;
    --clamp: 12px;
  }
}

@media (min-width: 1024px) {
  :root {
    --size: 1500;
    --clamp: 14px;
  }
}

/* 본문 텍스트 */
body {
  font-family: 'NanumSquareRound', sans-serif;
  font-size: 1.8rem;
  font-weight: 400;
  line-height: 1.4;
}

/* 헤딩 스타일 */
.h1 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 5rem;
  font-weight: bold;
  letter-spacing: -0.025em;
  line-height: 1;
}

.h2 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 4rem;
  font-weight: semibold;
  letter-spacing: -0.025em;
  line-height: 1;
}

.h3 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 4rem;
  font-weight: regular;
  letter-spacing: -0.025em;
  line-height: 1;
}

.h5 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 2.6rem;
  font-weight: regular;
  letter-spacing: -0.025em;
  line-height: 1.3;
}

.label {
  font-size: 1.4rem;
  font-weight: 500;
  line-height: 1.25;
  text-transform: uppercase;
}
```

### 3. 컬러 팔레트

#### 주요 컬러
- **Main Color**: `#875CFF` (RGB: 135, 92, 255)
- **Sub Color**: `#F5F5DC` (RGB: 245, 245, 220)
- **White**: `#FFFFFF` (RGB: 255, 255, 255)
- **Light Gray**: `#F6F7FF` (RGB: 246, 247, 255)
- **Medium Gray**: `#EBEDFF` (RGB: 235, 237, 255)

#### 컬러 사용법
```css
/* 텍스트 컬러 */
.text-main { color: rgb(135 92 255); }
.text-white { color: rgb(255 255 255); }
.text-sub { color: rgb(245 245 220); }

/* 배경 컬러 */
.bg-main { background-color: rgb(135 92 255); }
.bg-white { background-color: rgb(255 255 255); }
.bg-sub { background-color: rgb(245 245 220); }
.bg-light-gray { background-color: rgb(246 247 255); }
.bg-medium-gray { background-color: rgb(235 237 255); }

/* 투명도 변형 */
.bg-main\/10 { background-color: #875CFF1a; }
.bg-main\/50 { background-color: #875CFF80; }

/* 보더 컬러 */
.border-main { border-color: rgb(135 92 255); }
.border-sub { border-color: rgb(245 245 220); }
```

### 4. 스페이싱 & 사이징 시스템

#### 기본 단위
- **rem** 기반 스페이싱 시스템
- **1rem = 10px** (기본 설정)

#### 스페이싱 스케일
```css
/* 패딩 */
.p-2 { padding: 0.2rem; }
.p-4 { padding: 0.4rem; }
.p-6 { padding: 0.6rem; }
.p-8 { padding: 0.8rem; }
.p-10 { padding: 1rem; }
.p-12 { padding: 1.2rem; }
.p-16 { padding: 1.6rem; }
.p-20 { padding: 2rem; }

/* 마진 */
.m-2 { margin: 0.2rem; }
.m-4 { margin: 0.4rem; }
.m-6 { margin: 0.6rem; }
.m-8 { margin: 0.8rem; }
.m-10 { margin: 1rem; }
.m-12 { margin: 1.2rem; }
.m-16 { margin: 1.6rem; }
.m-20 { margin: 2rem; }
```

#### 컴포넌트 사이징
```css
/* 버튼 */
.btn {
  --font-size: 1rem;
  --label-font-size: 1.4em;
  --height: 4em;
  --padding-left: 1.35em;
  --padding-right: 1.35em;
  --gap-x: 8em;
  --border-radius: 0.3em;
  background-color: transparent;
  border: 1px solid rgb(135 92 255);
  color: rgb(135 92 255);
  transition: all 0.15s cubic-bezier(0.23, 1, 0.32, 1);
}

.btn:hover {
  background-color: rgb(135 92 255);
  color: rgb(255 255 255);
}

/* 입력 필드 */
.input {
  height: 6rem;
  padding: 1rem 2rem;
  border: 1px solid rgba(135, 92, 255, 0.2);
  border-radius: 0.4rem;
  font-family: 'NanumSquareRound', sans-serif;
}
```

### 5. 반응형 디자인 전략

#### 브레이크포인트
- **모바일**: 기본 (390px 기준)
- **태블릿**: 650px+
- **데스크톱**: 1025px+

#### 주요 레이아웃 변화
```css
/* 모바일 → 태블릿 */
@media (min-width: 650px) {
  .site-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    grid-column-gap: 2rem;
  }
  
  body {
    font-size: 1.5rem;
  }
  
  .h1 {
    font-size: 5rem;
  }
  
  .h2 {
    font-size: 5rem;
  }
}

/* 태블릿 → 데스크톱 */
@media (min-width: 1025px) {
  .site-grid, .site-grid-l {
    grid-template-columns: repeat(24, minmax(0, 1fr));
    grid-column-gap: 2rem;
  }
  
  body {
    font-size: 1.8rem;
  }
  
  .h1 {
    font-size: 9rem;
  }
  
  .h2 {
    font-size: 7rem;
  }
  
  .h3 {
    font-size: 6rem;
  }
}
```

### 6. 주요 인터랙티브 요소 & 애니메이션

#### 기본 트랜지션
```css
.transition {
  transition-duration: 0.15s;
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
}

.duration-300 {
  transition-duration: 0.3s;
}
```

#### 호버 효과
```css
/* 스케일 효과 */
.h-scale__item {
  transition: transform 1s cubic-bezier(0.19, 1, 0.22, 1);
}

.h-scale:hover .h-scale__item {
  transform: scale(1.02);
}

/* 언더라인 효과 */
.uline:before {
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.75s cubic-bezier(0.19, 1, 0.22, 1);
}

@media (hover: hover) and (pointer: fine) {
  .uline:hover:before {
    transform: scaleX(1);
    transform-origin: left;
  }
}
```

---

## 피그마 와이어프레임 가이드

### 1. 캔버스 및 기본 설정

#### 캔버스 설정
- **해상도**: 1440px × 1024px
- **그리드**: 24열 그리드 시스템
- **간격**: 20px (1.4rem)
- **여백**: 좌우 32px (2rem)

### 2. 타이포그래피 스타일 시스템 정의

#### 1440px 기준 폰트 크기 변환
```css
/* 기본 설정 */
:root {
  --global-font-size: 14px; /* 1rem = 14px */
}

/* 본문 텍스트 */
body {
  font-family: 'NanumSquareRound', sans-serif;
  font-size: 25.2px; /* 1.8rem */
  font-weight: 400;
  line-height: 1.4;
}

/* 헤딩 스타일 */
.h1 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 126px; /* 9rem */
  font-weight: bold;
  letter-spacing: -0.025em;
  line-height: 1;
}

.h2 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 98px; /* 7rem */
  font-weight: semibold;
  letter-spacing: -0.025em;
  line-height: 1;
}

.h3 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 84px; /* 6rem */
  font-weight: regular;
  letter-spacing: -0.025em;
  line-height: 1;
}

.h5 {
  font-family: 'Zen Maru Gothic', serif;
  font-size: 36.4px; /* 2.6rem */
  font-weight: regular;
  letter-spacing: -0.025em;
  line-height: 1.3;
}

.label {
  font-size: 19.6px; /* 1.4rem */
  font-weight: 500;
  line-height: 1.25;
  text-transform: uppercase;
}
```

### 3. 컬러 팔레트 및 컴포넌트 정의

#### 컬러 팔레트
- **Main Color**: #875CFF
- **Sub Color**: #F5F5DC
- **White**: #FFFFFF
- **Light Gray**: #F6F7FF
- **Medium Gray**: #EBEDFF

#### 주요 컴포넌트 스타일
```css
/* 버튼 */
.btn {
  height: 56px; /* 4rem */
  padding: 0 18.9px; /* 1.35em */
  border-radius: 4.2px; /* 0.3em */
  font-size: 14px; /* 1rem */
  font-weight: 500;
  background-color: transparent;
  border: 1px solid #875CFF;
  color: #875CFF;
}

.btn:hover {
  background-color: #875CFF;
  color: #FFFFFF;
}

/* 입력 필드 */
.input {
  height: 84px; /* 6rem */
  padding: 14px 28px; /* 1rem 2rem */
  border: 1px solid rgba(135, 92, 255, 0.2);
  border-radius: 5.6px; /* 0.4rem */
  font-size: 25.2px; /* 1.8rem */
  font-family: 'NanumSquareRound', sans-serif;
}
```

### 4. 주요 섹션별 상세 레이아웃 가이드

#### 헤더 (Header)
- **높이**: 80px
- **그리드**: 전체 24열
- **로고**: 4-6열 (좌측)
- **네비게이션**: 12-20열 (중앙)
- **CTA 버튼**: 21-24열 (우측)

#### 히어로 섹션 (Hero)
- **높이**: 600px
- **그리드**: 전체 24열
- **제목**: 6-18열 (중앙 정렬)
- **부제목**: 8-16열 (중앙 정렬)
- **CTA 버튼**: 10-14열 (중앙 정렬)

### 5. 인터랙티브 요소 및 상태 정의

#### 버튼 상태
- **기본**: 배경 투명, 보더 메인 컬러
- **호버**: 배경 메인 컬러, 텍스트 화이트
- **액티브**: 스케일 0.98
- **트랜지션**: 0.15s cubic-bezier(0.23, 1, 0.32, 1)

#### 링크 상태
- **기본**: 텍스트 메인 컬러
- **호버**: 언더라인 애니메이션
- **트랜지션**: 0.75s cubic-bezier(0.19, 1, 0.22, 1)

---

## 구현 체크리스트

### 디자인 시스템 구현
- [ ] CSS 변수 및 미디어 쿼리 설정
- [ ] 그리드 시스템 구현
- [ ] 타이포그래피 스타일 적용 (NanumSquareRound, Zen Maru Gothic)
- [ ] 컬러 팔레트 정의 (메인 컬러: #875CFF, 서브 컬러: #F5F5DC)
- [ ] 컴포넌트 스타일 구현

### 반응형 디자인
- [ ] 모바일 레이아웃 (4열)
- [ ] 태블릿 레이아웃 (12열)
- [ ] 데스크톱 레이아웃 (24열)
- [ ] 브레이크포인트별 스타일 조정

### 인터랙션 및 애니메이션
- [ ] 호버 효과 구현
- [ ] 트랜지션 속성 설정
- [ ] 스크롤 애니메이션
- [ ] 버튼 상태 관리

### 최적화 및 테스트
- [ ] 크로스 브라우저 테스트
- [ ] 성능 최적화
- [ ] 접근성 검토
- [ ] 모바일 사용성 테스트

---

이 통합 문서는 DYS 웹사이트의 완전한 디자인 시스템 분석과 1440×1024px 해상도에서의 피그마 와이어프레임 구현을 위한 상세한 가이드를 제공합니다. 각 섹션은 실제 구현에 필요한 모든 기술적 세부사항과 시각적 가이드라인을 포함하고 있습니다.

## DYS 디자인 시스템 요약

### 핵심 특징
1. **폰트**: 나눔스퀘어라운드 (본문) + 젠 마루 고딕 (헤딩)
2. **메인 컬러**: #875CFF (보라색)
3. **서브 컬러**: #F5F5DC (베이지색)
4. **그리드**: 모바일 4열, 태블릿 12열, 데스크톱 24열
5. **인터랙션**: 부드러운 트랜지션과 호버 효과

이 디자인 시스템을 통해 DYS만의 독특하고 일관성 있는 브랜드 경험을 제공할 수 있습니다.
