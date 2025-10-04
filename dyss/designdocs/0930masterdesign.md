# DYSS 통합 디자인 시스템 아키텍처

> 최종 사이트맵 기반 통합 디자인 시스템 - DYSS_Design_System_Architecture.md와 dys_advanced_design_system.md 통합

## 사이트맵 구조

```
DYSS 웹 애플리케이션
│
├─ Public //
│  ├─  Home (/)
│  ├─  Pricing (/pricing)
│  └─  Auth (/auth)
│
└─  Core App
   │
   ├─  Studio (/studio)                        # 업로드/분석 허브
   │  ├─ 업로드/파일 선택 · 분석 시작
   │  ├─ 결과 요약 카드
   │  │   ├─ 미학 점수 (Appraiser)
   │  │   └─ 원형 진단 (Explorer) → "서칭으로 이동" CTA
   │  └─ 결과 상세 패널
   │      ├─ 증거 피처(대비·여백 등)
   │      └─ 권고 패널[Phase2-flag]           # 별도 라우트 없이 패널 주입
   │
   ├─ Search (/search)                        # 탐색/큐레이션
   │  ├─  유사 이미지 서치 (Vector)
   │  ├─  이미지 기반 추천
   │  └─  관심 인사이트 큐레이션[Phase2-flag, 10%]  # KPI 미달 시 자동 롤백
   │
   ├─  Archive (/archive)                      # 나의 디자인 여정(지표 중심)
   │  ├─  Dashboard (/archive/dashboard)
   │  │  ├─ 점수 변화(지표)                      # 지표는 /archive로 일원화
   │  │  └─ 스타일 변화(지표)
   │  ├─  Works (/archive/works)               # 모든 분석 기록/아카이빙
   │  └─  Collections (/archive/collections)    # 즐겨찾기(이미지/원형)
   │
   ├─  Me (/me)                                # 개인 로그/개인화
   │  ├─  Profile (/me/profile)                 # 성향 시각화
   │  └─  History (/me/history)                 # 개인 로그(선호 변화 "로그")
   │
   └─  Settings (/settings)
      ├─  Account (/settings/account)
      ├─  Billing (/settings/billing)
      └─  Data (/settings/data)
         └─  DNA Suite (/settings/data/dna) [Advanced/Enterprise]
            ├─  Ontology Viewer (/settings/data/dna/ontology)
            ├─  Knowledge Graph (/settings/data/dna/graph)
            ├─  Adaptive Tuning (/settings/data/dna/tuning)
            └─  Context Tools (/settings/data/dna/context)
```

---

## 목차

1. [통합 레이아웃 & 그리드 시스템](#1-통합-레이아웃--그리드-시스템)
2. [영역별 디자인 시스템](#2-영역별-디자인-시스템)
3. [통합 CSS 아키텍처](#3-통합-css-아키텍처)
4. [통합 타이포그래피 시스템](#4-통합-타이포그래피-시스템)
5. [컴포넌트 시스템](#5-컴포넌트-시스템)
6. [인터랙션 & 애니메이션](#6-인터랙션--애니메이션)
7. [접근성 & 성능](#7-접근성--성능)
8. [구현 가이드](#8-구현-가이드)

---

## 1. 통합 레이아웃 & 그리드 시스템

### 1.1 글로벌 그리드 구조 (기본: DYSS_Design_System_Architecture.md)

DYSS는 **12컬럼 그리드 시스템**을 핵심으로 사용합니다:

```css
/* 메인 그리드 컨테이너 */
.dyss-container {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--dyss-space-md); /* 16px */
  max-width: 1200px;
  margin: 0 auto;
}

/* 반응형 그리드 */
@media (max-width: 768px) {
  .dyss-container {
    grid-template-columns: repeat(6, 1fr);
    gap: var(--dyss-space-sm); /* 12px */
  }
}

@media (max-width: 480px) {
  .dyss-container {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--dyss-space-xs); /* 8px */
  }
}
```

### 1.2 Breakpoints 및 반응형 구조

```css
/* DYSS Breakpoints */
:root {
  --dyss-breakpoint-xs: 480px;
  --dyss-breakpoint-sm: 768px;
  --dyss-breakpoint-md: 1024px;
  --dyss-breakpoint-lg: 1200px;
  --dyss-breakpoint-xl: 1440px;
}

/* 반응형 패딩 시스템 */
.dyss-container {
  padding-left: var(--dyss-space-md);
  padding-right: var(--dyss-space-md);
}

@media (min-width: 768px) {
  .dyss-container {
    padding-left: var(--dyss-space-lg);
    padding-right: var(--dyss-space-lg);
  }
}

@media (min-width: 1200px) {
  .dyss-container {
    padding-left: var(--dyss-space-xl);
    padding-right: var(--dyss-space-xl);
  }
}
```

### 1.3 전체 레이아웃 구조

```html
<!-- 전체 레이아웃 구조 -->
<div class="dyss-layout" style="min-height:100vh">
  <!-- 헤더 영역 -->
  <header class="dyss-header" role="banner">
    <div class="dyss-header-content" style="height:64px; z-index:1000">
      <!-- 네비게이션 및 브랜딩 -->
    </div>
  </header>
  
  <!-- 메인 콘텐츠 -->
  <main class="dyss-main" role="main">
    <div class="dyss-content-wrapper" style="padding-top:64px">
      <div class="dyss-container">
        <!-- 메인 콘텐츠 그리드 -->
      </div>
    </div>
  </main>
  
  <!-- 푸터 -->
  <footer class="dyss-footer" role="contentinfo">
    <!-- 푸터 콘텐츠 -->
  </footer>
</div>
```

---

## 2. 영역별 디자인 시스템

### 2.1 Public 영역 (Home, Pricing, Auth) - dys_advanced_design_system.md 기반

#### 2.1.1 Hero 섹션 (Home용)
```css
.dys-hero {
  position: relative;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.dys-hero__content {
  text-align: center;
  z-index: 10;
  max-width: 80rem;
}

.dys-hero__background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(135, 92, 255, 0.1) 0%,
    rgba(245, 245, 220, 0.3) 100%
  );
}
```

#### 2.1.2 Pricing 카드 시스템
```css
.dys-pricing-card {
  background: var(--dys-white);
  border-radius: var(--dys-radius-lg);
  box-shadow: var(--dys-shadow-md);
  overflow: hidden;
  transition: all var(--dys-transition-normal);
  position: relative;
}

.dys-pricing-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--dys-shadow-xl);
}

.dys-pricing-card--featured {
  border: 2px solid var(--dys-primary);
  transform: scale(1.05);
}
```

#### 2.1.3 Auth 폼 시스템
```css
.dys-auth-form {
  max-width: 400px;
  margin: 0 auto;
  padding: var(--dys-space-8);
  background: var(--dys-white);
  border-radius: var(--dys-radius-xl);
  box-shadow: var(--dys-shadow-lg);
}

.dys-form-group {
  margin-bottom: var(--dys-space-4);
}

.dys-input {
  width: 100%;
  height: 4.8rem;
  padding: 0 1.6rem;
  border: 1px solid var(--dys-medium-gray);
  border-radius: var(--dys-radius-md);
  font-family: 'NanumSquareRound', sans-serif;
  font-size: var(--dys-text-base);
  transition: all var(--dys-transition-fast);
}

.dys-input:focus {
  outline: none;
  border-color: var(--dys-primary);
  box-shadow: 0 0 0 3px rgba(135, 92, 255, 0.1);
}
```

### 2.2 Studio 영역 - dys_advanced_design_system.md 기반

#### 2.2.1 업로드 인터페이스
```css
.dys-upload-zone {
  border: 2px dashed var(--dys-medium-gray);
  border-radius: var(--dys-radius-lg);
  padding: var(--dys-space-12);
  text-align: center;
  transition: all var(--dys-transition-normal);
  cursor: pointer;
}

.dys-upload-zone:hover,
.dys-upload-zone.dragover {
  border-color: var(--dys-primary);
  background: rgba(135, 92, 255, 0.05);
}

.dys-upload-zone__icon {
  width: 4.8rem;
  height: 4.8rem;
  color: var(--dys-primary);
  margin-bottom: var(--dys-space-4);
}
```

#### 2.2.2 결과 카드 시스템
```css
.dys-result-card {
  background: var(--dys-white);
  border-radius: var(--dys-radius-lg);
  box-shadow: var(--dys-shadow-md);
  overflow: hidden;
  margin-bottom: var(--dys-space-4);
}

.dys-result-card__header {
  padding: var(--dys-space-4);
  background: var(--dys-light-gray);
  border-bottom: 1px solid var(--dys-medium-gray);
}

.dys-result-card__score {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 8rem;
  height: 8rem;
  border-radius: 50%;
  background: var(--dys-primary);
  color: var(--dys-white);
  font-size: var(--dys-text-2xl);
  font-weight: 700;
  margin: 0 auto var(--dys-space-4);
}
```

#### 2.2.3 상세 패널 시스템
```css
.dys-detail-panel {
  position: fixed;
  top: 0;
  right: -400px;
  width: 400px;
  height: 100vh;
  background: var(--dys-white);
  box-shadow: var(--dys-shadow-xl);
  transition: right var(--dys-transition-slow);
  z-index: 1000;
  overflow-y: auto;
}

.dys-detail-panel.open {
  right: 0;
}

.dys-detail-panel__content {
  padding: var(--dys-space-6);
}

.dys-evidence-item {
  padding: var(--dys-space-3);
  margin-bottom: var(--dys-space-3);
  background: var(--dys-light-gray);
  border-radius: var(--dys-radius-md);
  border-left: 4px solid var(--dys-primary);
}
```

### 2.3 Core App 영역 (Search, Archive, Me) - DYSS_Design_System_Architecture.md 기반

#### 2.3.1 검색 인터페이스
```css
.dyss-search-container {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--dyss-space-lg);
  height: calc(100vh - 64px);
}

.dyss-search-filters {
  padding: var(--dyss-space-lg);
  background: var(--dyss-surface-color);
  border-radius: var(--dyss-border-radius-md);
}

.dyss-search-results {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--dyss-space-md);
  padding: var(--dyss-space-lg);
}
```

#### 2.3.2 Archive 대시보드
```css
.dyss-archive-dashboard {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--dyss-space-md);
  padding: var(--dyss-space-lg);
}

.dyss-metrics-card {
  grid-column: span 4;
  background: var(--dyss-surface-color);
  padding: var(--dyss-space-lg);
  border-radius: var(--dyss-border-radius-md);
  box-shadow: var(--dyss-shadow-sm);
}

.dyss-chart-container {
  grid-column: span 8;
  background: var(--dyss-surface-color);
  padding: var(--dyss-space-lg);
  border-radius: var(--dyss-border-radius-md);
  box-shadow: var(--dyss-shadow-sm);
}
```

### 2.4 Settings 영역 - dys_advanced_design_system.md 기반

#### 2.4.1 설정 레이아웃
```css
.dys-settings-layout {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: var(--dys-space-6);
  min-height: calc(100vh - 64px);
}

.dys-settings-nav {
  background: var(--dys-light-gray);
  padding: var(--dys-space-4);
  border-radius: var(--dys-radius-lg);
}

.dys-settings-content {
  background: var(--dys-white);
  padding: var(--dys-space-6);
  border-radius: var(--dys-radius-lg);
  box-shadow: var(--dys-shadow-md);
}
```

#### 2.4.2 DNA Suite 고급 인터페이스
```css
.dys-dna-suite {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  color: var(--dys-white);
  border-radius: var(--dys-radius-xl);
  padding: var(--dys-space-8);
  position: relative;
  overflow: hidden;
}

.dys-dna-suite::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(135,92,255,0.1)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
  pointer-events: none;
}

.dys-ontology-viewer {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(135, 92, 255, 0.3);
  border-radius: var(--dys-radius-lg);
  padding: var(--dys-space-6);
  backdrop-filter: blur(10px);
}

.dys-knowledge-graph {
  position: relative;
  height: 400px;
  border-radius: var(--dys-radius-lg);
  overflow: hidden;
  background: rgba(0, 0, 0, 0.2);
}
```

---

## 3. 통합 CSS 아키텍처

### 3.1 통일된 CSS 변수 시스템 (md-1 강점 반영)

```css
/* 🎨 DYSS 통합 컬러 팔레트 - 완전 통일 시스템 */
:root {
  /* Primary Colors - 보라색 계열 (기존 DYSS 유지) */
  --dyss-color-primary: #8B5CF6;
  --dyss-color-primary-50: #F5F3FF;
  --dyss-color-primary-100: #EDE9FE;
  --dyss-color-primary-200: #DDD6FE;
  --dyss-color-primary-300: #C4B5FD;
  --dyss-color-primary-400: #A78BFA;
  --dyss-color-primary-500: #8B5CF6;
  --dyss-color-primary-600: #7C3AED;
  --dyss-color-primary-700: #6D28D9;
  --dyss-color-primary-800: #5B21B6;
  --dyss-color-primary-900: #4C1D95;

  /* Secondary Colors - 연한 노란색 계열 (기존 DYSS 유지) */
  --dyss-color-secondary: #F3F5DC;
  --dyss-color-secondary-50: #FEFEF9;
  --dyss-color-secondary-100: #F3F5DC;
  --dyss-color-secondary-200: #E8EBCD;
  --dyss-color-secondary-300: #DDE1BE;
  --dyss-color-secondary-400: #D2D7AF;
  --dyss-color-secondary-500: #C7CDA0;

  /* Neutral Colors - 그레이스케일 (통일) */
  --dyss-color-white: #FFFFFF;
  --dyss-color-gray-50: #F9FAFB;
  --dyss-color-gray-100: #F3F4F6;
  --dyss-color-gray-200: #E5E7EB;
  --dyss-color-gray-300: #D1D5DB;
  --dyss-color-gray-400: #9CA3AF;
  --dyss-color-gray-500: #6B7280;
  --dyss-color-gray-600: #4B5563;
  --dyss-color-gray-700: #374151;
  --dyss-color-gray-800: #1F2937;
  --dyss-color-gray-900: #111827;
  --dyss-color-black: #000000;

  /* Semantic Colors */
  --dyss-color-success: #10B981;
  --dyss-color-warning: #F59E0B;
  --dyss-color-error: #EF4444;
  --dyss-color-info: #3B82F6;

  /* Background Colors */
  --dyss-color-bg-primary: var(--dyss-color-white);
  --dyss-color-bg-secondary: var(--dyss-color-gray-50);
  --dyss-color-bg-tertiary: var(--dyss-color-gray-100);

  /* Text Colors */
  --dyss-color-text-primary: var(--dyss-color-gray-900);
  --dyss-color-text-secondary: var(--dyss-color-gray-600);
  --dyss-color-text-tertiary: var(--dyss-color-gray-400);
  --dyss-color-text-inverse: var(--dyss-color-white);

  /* Border Colors */
  --dyss-color-border-primary: var(--dyss-color-gray-200);
  --dyss-color-border-secondary: var(--dyss-color-gray-100);
  --dyss-color-border-focus: var(--dyss-color-primary);

  /* Legacy DYS Colors (하위 호환성) */
  --dys-primary: var(--dyss-color-primary);
  --dys-secondary: var(--dyss-color-secondary);
  --dyss-primary-color: var(--dyss-color-primary);
  --dyss-secondary-color: var(--dyss-color-secondary);
  --dyss-background-color: var(--dyss-color-bg-primary);
  --dyss-surface-color: var(--dyss-color-bg-secondary);
  --dyss-text-primary: var(--dyss-color-text-primary);
  --dyss-text-secondary: var(--dyss-color-text-secondary);
  
  /* 🎯 통일된 스페이싱 시스템 - 8px 기반 */
  --dyss-space-0: 0px;
  --dyss-space-1: 0.4rem;   /* 4px */
  --dyss-space-2: 0.8rem;   /* 8px */
  --dyss-space-3: 1.2rem;   /* 12px */
  --dyss-space-4: 1.6rem;   /* 16px */
  --dyss-space-5: 2.0rem;   /* 20px */
  --dyss-space-6: 2.4rem;   /* 24px */
  --dyss-space-8: 3.2rem;   /* 32px */
  --dyss-space-10: 4.0rem;  /* 40px */
  --dyss-space-12: 4.8rem;  /* 48px */
  --dyss-space-16: 6.4rem;  /* 64px */
  --dyss-space-20: 8.0rem;  /* 80px */
  --dyss-space-24: 9.6rem;  /* 96px */
  --dyss-space-32: 12.8rem; /* 128px */

  /* 시맨틱 스페이싱 */
  --dyss-space-xs: var(--dyss-space-2);  /* 8px */
  --dyss-space-sm: var(--dyss-space-3);  /* 12px */
  --dyss-space-md: var(--dyss-space-4);  /* 16px */
  --dyss-space-lg: var(--dyss-space-6);  /* 24px */
  --dyss-space-xl: var(--dyss-space-8);  /* 32px */
  --dyss-space-2xl: var(--dyss-space-12); /* 48px */
  --dyss-space-3xl: var(--dyss-space-16); /* 64px */

  /* Legacy DYS Spacing (하위 호환성) */
  --dys-space-1: var(--dyss-space-2);
  --dys-space-2: var(--dyss-space-4);
  --dys-space-3: var(--dyss-space-6);
  --dys-space-4: var(--dyss-space-8);
  --dys-space-5: var(--dyss-space-10);
  --dys-space-6: var(--dyss-space-12);
  --dys-space-8: var(--dyss-space-16);
  --dys-space-10: var(--dyss-space-20);
  --dys-space-12: var(--dyss-space-24);
  --dys-space-16: var(--dyss-space-32);
  
  /* 🔄 통일된 Border Radius */
  --dyss-radius-none: 0px;
  --dyss-radius-sm: 0.4rem;  /* 4px */
  --dyss-radius-md: 0.8rem;  /* 8px */
  --dyss-radius-lg: 1.2rem;  /* 12px */
  --dyss-radius-xl: 1.6rem;  /* 16px */
  --dyss-radius-2xl: 2.0rem; /* 20px */
  --dyss-radius-full: 9999px;

  /* Legacy Support */
  --dyss-border-radius-sm: var(--dyss-radius-sm);
  --dyss-border-radius-md: var(--dyss-radius-md);
  --dyss-border-radius-lg: var(--dyss-radius-lg);
  --dyss-border-radius-xl: var(--dyss-radius-xl);
  --dys-radius-sm: var(--dyss-radius-sm);
  --dys-radius-md: var(--dyss-radius-md);
  --dys-radius-lg: var(--dyss-radius-lg);
  --dys-radius-xl: var(--dyss-radius-xl);
  --dys-radius-full: var(--dyss-radius-full);
  
  /* ✨ 통일된 Shadow 시스템 */
  --dyss-shadow-none: none;
  --dyss-shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --dyss-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --dyss-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --dyss-shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --dyss-shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  --dyss-shadow-primary: 0 10px 25px -5px rgba(139, 92, 246, 0.3);
  --dyss-shadow-inner: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);

  /* Legacy Shadow Support */
  --dys-shadow-sm: var(--dyss-shadow-sm);
  --dys-shadow-md: var(--dyss-shadow-md);
  --dys-shadow-lg: var(--dyss-shadow-lg);
  --dys-shadow-xl: var(--dyss-shadow-xl);
  --dys-shadow-primary: var(--dyss-shadow-primary);
  
  /* ⚡ 고급 트랜지션 시스템 (md-1 강점 적용) */
  --dyss-transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --dyss-transition-normal: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --dyss-transition-slow: 500ms cubic-bezier(0.4, 0, 0.2, 1);
  --dyss-transition-slower: 700ms cubic-bezier(0.4, 0, 0.2, 1);

  /* 고급 이징 함수 (고급 영역용) */
  --dyss-ease-in-quad: cubic-bezier(0.55, 0.085, 0.68, 0.53);
  --dyss-ease-out-quad: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --dyss-ease-in-out-quad: cubic-bezier(0.455, 0.03, 0.515, 0.955);
  --dyss-ease-in-cubic: cubic-bezier(0.55, 0.055, 0.675, 0.19);
  --dyss-ease-out-cubic: cubic-bezier(0.215, 0.61, 0.355, 1);
  --dyss-ease-in-out-cubic: cubic-bezier(0.645, 0.045, 0.355, 1);
  --dyss-ease-in-quart: cubic-bezier(0.895, 0.03, 0.685, 0.22);
  --dyss-ease-out-quart: cubic-bezier(0.165, 0.84, 0.44, 1);
  --dyss-ease-in-out-quart: cubic-bezier(0.77, 0, 0.175, 1);
  --dyss-ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);

  /* Legacy Transition Support */
  --dys-transition-fast: var(--dyss-transition-fast);
  --dys-transition-normal: var(--dyss-transition-normal);
  --dys-transition-slow: var(--dyss-transition-slow);
  --dys-transition-slower: var(--dyss-transition-slower);
  
  /* 🔤 통일된 타이포그래피 시스템 */
  --dyss-font-family-primary:
    "NanumSquareRound", "Zen Maru Gothic",
    -apple-system, BlinkMacSystemFont,
    "Segoe UI", "Noto Sans KR", sans-serif;

  --dyss-font-family-heading:
    "Zen Maru Gothic", "NanumSquareRound",
    -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;

  --dyss-font-family-mono:
    "JetBrains Mono", "Fira Code",
    "SF Mono", "Monaco", "Consolas",
    "Ubuntu Mono", monospace;

  /* Font Sizes - 통일된 스케일 */
  --dyss-font-size-xs: 0.75rem;    /* 12px */
  --dyss-font-size-sm: 0.875rem;   /* 14px */
  --dyss-font-size-base: 1rem;     /* 16px */
  --dyss-font-size-lg: 1.125rem;   /* 18px */
  --dyss-font-size-xl: 1.25rem;    /* 20px */
  --dyss-font-size-2xl: 1.5rem;    /* 24px */
  --dyss-font-size-3xl: 1.875rem;  /* 30px */
  --dyss-font-size-4xl: 2.25rem;   /* 36px */
  --dyss-font-size-5xl: 3rem;      /* 48px */
  --dyss-font-size-6xl: 3.75rem;   /* 60px */
  --dyss-font-size-7xl: 4.5rem;    /* 72px */
  --dyss-font-size-8xl: 6rem;      /* 96px */
  --dyss-font-size-9xl: 8rem;      /* 128px */

  /* Font Weights */
  --dyss-font-weight-light: 300;
  --dyss-font-weight-normal: 400;
  --dyss-font-weight-medium: 500;
  --dyss-font-weight-semibold: 600;
  --dyss-font-weight-bold: 700;
  --dyss-font-weight-extrabold: 800;
  --dyss-font-weight-black: 900;

  /* Line Heights */
  --dyss-line-height-none: 1;
  --dyss-line-height-tight: 1.25;
  --dyss-line-height-snug: 1.375;
  --dyss-line-height-normal: 1.5;
  --dyss-line-height-relaxed: 1.625;
  --dyss-line-height-loose: 2;

  /* Letter Spacing */
  --dyss-letter-spacing-tighter: -0.05em;
  --dyss-letter-spacing-tight: -0.025em;
  --dyss-letter-spacing-normal: 0em;
  --dyss-letter-spacing-wide: 0.025em;
  --dyss-letter-spacing-wider: 0.05em;
  --dyss-letter-spacing-widest: 0.1em;
}
```

### 3.2 다크 모드 지원

```css
[data-theme="dark"] {
  --dyss-background-color: #0F172A;
  --dyss-surface-color: #1E293B;
  --dyss-text-primary: #F1F5F9;
  --dyss-text-secondary: #94A3B8;
  --dys-primary: #9B73FF;
  --dys-secondary: #2D2D2D;
}

@media (prefers-color-scheme: dark) {
  :root {
    --dyss-background-color: #0F172A;
    --dyss-surface-color: #1E293B;
    --dyss-text-primary: #F1F5F9;
    --dyss-text-secondary: #94A3B8;
  }
}
```

---

## 4. 통합 타이포그래피 시스템

### 4.1 폰트 로딩 최적화

```css
/* 폰트 최적화 로딩 */
@font-face {
  font-family: 'NanumSquareRound';
  src: url('./fonts/NanumSquareRoundR.woff2') format('woff2'),
       url('./fonts/NanumSquareRoundR.woff') format('woff');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'NanumSquareRound';
  src: url('./fonts/NanumSquareRoundB.woff2') format('woff2'),
       url('./fonts/NanumSquareRoundB.woff') format('woff');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Zen Maru Gothic';
  src: url('./fonts/ZenMaruGothic-Regular.woff2') format('woff2'),
       url('./fonts/ZenMaruGothic-Regular.woff') format('woff');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Zen Maru Gothic';
  src: url('./fonts/ZenMaruGothic-Bold.woff2') format('woff2'),
       url('./fonts/ZenMaruGothic-Bold.woff') format('woff');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
```

### 4.2 타이포그래피 스케일

```css
:root {
  /* Font Size Scale */
  --dyss-text-xs: 12px;
  --dyss-text-sm: 14px;
  --dyss-text-base: 16px;
  --dyss-text-lg: 18px;
  --dyss-text-xl: 20px;
  --dyss-text-2xl: 24px;
  --dyss-text-3xl: 30px;
  --dyss-text-4xl: 36px;
  --dyss-text-5xl: 48px;
  --dyss-text-6xl: 60px;
  
  /* Advanced Font Size Scale (DYS) */
  --dys-text-xs: 1.2rem;    /* 12px */
  --dys-text-sm: 1.4rem;    /* 14px */
  --dys-text-base: 1.6rem;  /* 16px */
  --dys-text-lg: 1.8rem;    /* 18px */
  --dys-text-xl: 2.0rem;    /* 20px */
  --dys-text-2xl: 2.4rem;   /* 24px */
  --dys-text-3xl: 3.0rem;   /* 30px */
  --dys-text-4xl: 3.6rem;   /* 36px */
  --dys-text-5xl: 4.8rem;   /* 48px */
  --dys-text-6xl: 6.0rem;   /* 60px */
  --dys-text-7xl: 7.2rem;   /* 72px */
  --dys-text-8xl: 9.6rem;   /* 96px */
  --dys-text-9xl: 12.8rem;  /* 128px */
  
  /* Line Height */
  --dyss-leading-tight: 1.25;
  --dyss-leading-normal: 1.5;
  --dyss-leading-relaxed: 1.625;
  
  /* Letter Spacing */
  --dys-tracking-tighter: -0.05em;
  --dys-tracking-tight: -0.025em;
  --dys-tracking-normal: 0em;
  --dys-tracking-wide: 0.025em;
  --dys-tracking-wider: 0.05em;
  --dys-tracking-widest: 0.1em;
}
```

### 4.3 헤딩 시스템

```css
/* 기본 헤딩 스타일 */
.dyss-heading,
.dys-heading {
  font-family: var(--dyss-font-family-heading);
  font-weight: 700;
  line-height: var(--dyss-leading-tight);
  letter-spacing: -0.025em;
  color: var(--dyss-text-primary);
  margin: 0;
}

/* 헤딩 크기별 스타일 */
.dyss-h1, .dys-h1 {
  font-size: var(--dyss-text-5xl);
  line-height: 1;
  margin-bottom: var(--dyss-space-xl);
}

.dyss-h2, .dys-h2 {
  font-size: var(--dyss-text-4xl);
  margin-bottom: var(--dyss-space-lg);
}

.dyss-h3, .dys-h3 {
  font-size: var(--dyss-text-3xl);
  margin-bottom: var(--dyss-space-lg);
}

.dyss-h4, .dys-h4 {
  font-size: var(--dyss-text-2xl);
  margin-bottom: var(--dyss-space-md);
}

.dyss-h5, .dys-h5 {
  font-size: var(--dyss-text-xl);
  margin-bottom: var(--dyss-space-md);
}

.dyss-h6, .dys-h6 {
  font-size: var(--dyss-text-lg);
  margin-bottom: var(--dyss-space-sm);
}

/* 반응형 헤딩 */
@media (min-width: 768px) {
  .dyss-h1, .dys-h1 { font-size: var(--dys-text-6xl, var(--dyss-text-6xl)); }
  .dyss-h2, .dys-h2 { font-size: var(--dys-text-5xl, var(--dyss-text-5xl)); }
  .dyss-h3, .dys-h3 { font-size: var(--dys-text-4xl, var(--dyss-text-4xl)); }
}

@media (min-width: 1024px) {
  .dyss-h1, .dys-h1 { font-size: var(--dys-text-8xl, var(--dyss-text-6xl)); }
  .dyss-h2, .dys-h2 { font-size: var(--dys-text-7xl, var(--dyss-text-5xl)); }
  .dyss-h3, .dys-h3 { font-size: var(--dys-text-6xl, var(--dyss-text-4xl)); }
}
```

### 4.4 본문 텍스트 시스템

```css
/* 기본 본문 스타일 */
.dyss-body, .dys-body {
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-text-base);
  font-weight: 400;
  line-height: var(--dyss-leading-relaxed);
  color: var(--dyss-text-secondary);
  margin: 0 0 var(--dyss-space-md) 0;
}

/* 본문 크기 변형 */
.dyss-body--small, .dys-body--small {
  font-size: var(--dyss-text-sm);
  line-height: var(--dyss-leading-normal);
}

.dyss-body--large, .dys-body--large {
  font-size: var(--dyss-text-lg);
  line-height: var(--dyss-leading-relaxed);
}

/* 리드 텍스트 */
.dyss-lead, .dys-lead {
  font-size: var(--dyss-text-xl);
  font-weight: 400;
  line-height: var(--dyss-leading-relaxed);
  color: var(--dyss-text-primary);
  margin-bottom: var(--dyss-space-2xl);
}

/* 라벨 & 캡션 */
.dyss-label, .dys-label {
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-text-sm);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  color: var(--dyss-primary-color);
  margin-bottom: var(--dyss-space-sm);
}

.dyss-caption, .dys-caption {
  font-size: var(--dyss-text-xs);
  color: var(--dyss-text-secondary);
  line-height: var(--dyss-leading-normal);
}
```

---

## 5. 컴포넌트 시스템

### 5.1 버튼 시스템

```css
/* 기본 버튼 구조 */
.dyss-btn, .dys-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  padding: 0 24px;
  font-size: var(--dyss-text-base);
  font-weight: 500;
  font-family: var(--dyss-font-family-primary);
  border-radius: var(--dyss-border-radius-md);
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  user-select: none;
  position: relative;
  overflow: hidden;
  transition: all var(--dyss-transition-normal);
}

/* 버튼 변형 */
.dyss-btn--primary, .dys-btn--primary {
  background-color: var(--dyss-primary-color);
  color: var(--dyss-background-color);
  border-color: var(--dyss-primary-color);
  box-shadow: var(--dyss-shadow-md);
}

.dyss-btn--primary:hover, .dys-btn--primary:hover {
  background-color: var(--dys-primary-dark, #7349E6);
  border-color: var(--dys-primary-dark, #7349E6);
  transform: translateY(-2px);
  box-shadow: var(--dyss-shadow-lg);
}

.dyss-btn--secondary, .dys-btn--secondary {
  background-color: transparent;
  color: var(--dyss-primary-color);
  border-color: var(--dyss-primary-color);
}

.dyss-btn--secondary:hover, .dys-btn--secondary:hover {
  background-color: var(--dyss-primary-color);
  color: var(--dyss-background-color);
}

/* 버튼 크기 */
.dyss-btn--small, .dys-btn--small {
  height: 36px;
  padding: 0 16px;
  font-size: var(--dyss-text-sm);
}

.dyss-btn--large, .dys-btn--large {
  height: 56px;
  padding: 0 32px;
  font-size: var(--dyss-text-lg);
}
```

### 5.2 카드 시스템

```css
.dyss-card, .dys-card {
  background: var(--dyss-surface-color);
  border-radius: var(--dyss-border-radius-lg);
  box-shadow: var(--dyss-shadow-sm);
  overflow: hidden;
  transition: all var(--dyss-transition-normal);
  position: relative;
}

.dyss-card:hover, .dys-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--dyss-shadow-md);
}

.dyss-card__header, .dys-card__header {
  padding: var(--dyss-space-lg);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.dyss-card__body, .dys-card__body {
  padding: var(--dyss-space-lg);
}

.dyss-card__footer, .dys-card__footer {
  padding: var(--dyss-space-lg);
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(0, 0, 0, 0.02);
}
```

### 5.3 폼 요소

```css
.dyss-form-group, .dys-form-group {
  margin-bottom: var(--dyss-space-lg);
}

.dyss-label, .dys-label {
  display: block;
  font-size: var(--dyss-text-sm);
  font-weight: 500;
  color: var(--dyss-text-primary);
  margin-bottom: var(--dyss-space-xs);
}

.dyss-input, .dys-input {
  width: 100%;
  height: 48px;
  padding: 0 16px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: var(--dyss-border-radius-md);
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-text-base);
  background: var(--dyss-background-color);
  color: var(--dyss-text-primary);
  transition: all var(--dyss-transition-fast);
}

.dyss-input:focus, .dys-input:focus {
  outline: none;
  border-color: var(--dyss-primary-color);
  box-shadow: 0 0 0 3px rgba(135, 92, 255, 0.1);
}

.dyss-textarea, .dys-textarea {
  width: 100%;
  min-height: 120px;
  padding: 16px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: var(--dyss-border-radius-md);
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-text-base);
  background: var(--dyss-background-color);
  color: var(--dyss-text-primary);
  resize: vertical;
  transition: all var(--dyss-transition-fast);
}

.dyss-textarea:focus, .dys-textarea:focus {
  outline: none;
  border-color: var(--dyss-primary-color);
  box-shadow: 0 0 0 3px rgba(135, 92, 255, 0.1);
}
```

---

## 6. 인터랙션 & 애니메이션

### 6.1 고급 이징 함수

```css
:root {
  /* Easing Functions */
  --dys-ease-in-quad: cubic-bezier(0.55, 0.085, 0.68, 0.53);
  --dys-ease-in-cubic: cubic-bezier(0.55, 0.055, 0.675, 0.19);
  --dys-ease-in-quart: cubic-bezier(0.895, 0.03, 0.685, 0.22);
  --dys-ease-in-quint: cubic-bezier(0.755, 0.05, 0.855, 0.06);
  
  --dys-ease-out-quad: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --dys-ease-out-cubic: cubic-bezier(0.215, 0.61, 0.355, 1);
  --dys-ease-out-quart: cubic-bezier(0.165, 0.84, 0.44, 1);
  --dys-ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1);
  
  --dys-ease-in-out-quad: cubic-bezier(0.455, 0.03, 0.515, 0.955);
  --dys-ease-in-out-cubic: cubic-bezier(0.645, 0.045, 0.355, 1);
  --dys-ease-in-out-quart: cubic-bezier(0.77, 0, 0.175, 1);
}
```

### 6.2 스크롤 기반 애니메이션

```css
/* 페이드 인 애니메이션 */
.dyss-fade-in, .dys-fade-in {
  opacity: 0;
  transform: translateY(40px);
  transition: all 0.8s var(--dys-ease-out-quart, ease-out);
}

.dyss-fade-in.in-view, .dys-fade-in.in-view {
  opacity: 1;
  transform: translateY(0);
}

/* 스케일 애니메이션 */
.dyss-scale-in, .dys-scale-in {
  opacity: 0;
  transform: scale(0.8);
  transition: all 0.6s var(--dys-ease-out-cubic, ease-out);
}

.dyss-scale-in.in-view, .dys-scale-in.in-view {
  opacity: 1;
  transform: scale(1);
}

/* 슬라이드 인 애니메이션 */
.dyss-slide-in-left, .dys-slide-in-left {
  opacity: 0;
  transform: translateX(-60px);
  transition: all 0.8s var(--dys-ease-out-quart, ease-out);
}

.dyss-slide-in-left.in-view, .dys-slide-in-left.in-view {
  opacity: 1;
  transform: translateX(0);
}

.dyss-slide-in-right, .dys-slide-in-right {
  opacity: 0;
  transform: translateX(60px);
  transition: all 0.8s var(--dys-ease-out-quart, ease-out);
}

.dyss-slide-in-right.in-view, .dys-slide-in-right.in-view {
  opacity: 1;
  transform: translateX(0);
}
```

### 6.3 호버 효과

```css
/* 언더라인 애니메이션 */
.dyss-link, .dys-link {
  position: relative;
  display: inline-block;
  color: var(--dyss-primary-color);
  text-decoration: none;
  overflow: hidden;
}

.dyss-link::before, .dys-link::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--dyss-primary-color);
  transform: translateX(-100%);
  transition: transform 0.6s var(--dys-ease-out-quart, ease-out);
}

.dyss-link:hover::before, .dys-link:hover::before {
  transform: translateX(0);
}

/* 카드 틸트 효과 */
.dyss-card--tilt, .dys-card--tilt {
  transition: transform 0.3s var(--dys-ease-out-cubic, ease-out);
  transform-style: preserve-3d;
}

.dyss-card--tilt:hover, .dys-card--tilt:hover {
  transform: perspective(1000px) rotateX(5deg) rotateY(5deg) translateZ(20px);
}
```

---

## 7. 접근성 & 성능

### 7.1 접근성 (A11y)

```css
/* 포커스 표시 */
.dyss-focus-visible, .dys-focus-visible {
  outline: 2px solid var(--dyss-primary-color);
  outline-offset: 2px;
  border-radius: var(--dyss-border-radius-sm);
}

/* 키보드 네비게이션 */
.dyss-btn:focus-visible,
.dys-btn:focus-visible,
.dyss-link:focus-visible,
.dys-link:focus-visible {
  outline: 2px solid var(--dyss-primary-color);
  outline-offset: 2px;
}

/* 고대비 모드 지원 */
@media (prefers-contrast: high) {
  :root {
    --dyss-primary-color: #5A2FC2;
    --dyss-text-primary: #000000;
    --dyss-background-color: #FFFFFF;
  }
}

/* 감소된 모션 선호도 지원 */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* 스크린 리더 전용 텍스트 */
.dyss-sr-only, .dys-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.dyss-sr-only:focus, .dys-sr-only:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}
```

### 7.2 성능 최적화

```css
/* GPU 가속 최적화 */
.dyss-gpu-accelerated, .dys-gpu-accelerated {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

/* 애니메이션 최적화 */
.dyss-optimized-animation, .dys-optimized-animation {
  will-change: transform, opacity;
  transform: translateZ(0);
  backface-visibility: hidden;
  perspective: 1000px;
}

/* Critical CSS */
.dyss-critical, .dys-critical {
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-text-base);
  line-height: var(--dyss-leading-normal);
  color: var(--dyss-text-primary);
}

/* 지연 로딩 컨텐츠 */
.dyss-lazy-load, .dys-lazy-load {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s var(--dys-ease-out-cubic, ease-out);
}

.dyss-lazy-load.loaded, .dys-lazy-load.loaded {
  opacity: 1;
  transform: translateY(0);
}
```

---

## 8. 구현 가이드

### 8.1 개발 환경 설정

#### 필수 도구 및 라이브러리
```json
{
  "devDependencies": {
    "@tailwindcss/typography": "^0.5.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.3.0",
    "@headlessui/react": "^1.7.0",
    "framer-motion": "^10.0.0",
    "intersection-observer": "^0.12.0"
  },
  "dependencies": {
    "clsx": "^1.2.0",
    "focus-visible": "^5.2.0",
    "lenis": "^1.0.0",
    "gsap": "^3.12.0"
  }
}
```

#### Tailwind CSS 설정
```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F6F7FF',
          100: '#EBEDFF',
          200: '#D6DAFF',
          300: '#B8BFFF',
          400: '#9B73FF',
          500: '#875CFF',
          600: '#7349E6',
          700: '#5A2FC2',
          800: '#4A1FA3',
          900: '#3D1785'
        },
        secondary: {
          50: '#FAFAF0',
          100: '#F5F5DC',
          200: '#EEEECC',
          300: '#E8E8C8',
          400: '#E1E1B8',
          500: '#DADAA8',
          600: '#C8C898',
          700: '#B5B588',
          800: '#A3A378',
          900: '#909068'
        }
      },
      fontFamily: {
        sans: ['NanumSquareRound', 'system-ui', 'sans-serif'],
        serif: ['Zen Maru Gothic', 'serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'scale-in': 'scaleIn 0.4s ease-out',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
}
```

### 8.2 성능 최적화 체크리스트

#### 이미지 최적화
- [ ] WebP/AVIF 포맷 사용
- [ ] 반응형 이미지 (srcset) 구현
- [ ] 지연 로딩 (lazy loading) 적용
- [ ] 이미지 압축 자동화
- [ ] CDN을 통한 이미지 제공
- [ ] Critical 이미지 preload

#### 폰트 최적화
- [ ] WOFF2 포맷 사용
- [ ] font-display: swap 적용
- [ ] 폰트 서브셋팅
- [ ] 폰트 preload
- [ ] 시스템 폰트 fallback

#### CSS 최적화
- [ ] Critical CSS 인라인
- [ ] 미사용 CSS 제거
- [ ] CSS 압축 및 minify
- [ ] CSS-in-JS 최적화
- [ ] 벤더 프리픽스 자동화

### 8.3 브라우저 호환성

#### 모던 브라우저 지원
- [ ] Chrome 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Edge 90+

#### 폴백 및 프로그레시브 인핸스먼트
- [ ] CSS Grid 폴백 (Flexbox)
- [ ] CSS 변수 폴백
- [ ] IntersectionObserver 폴리필
- [ ] ResizeObserver 폴리필
- [ ] 점진적 향상 적용

### 8.4 구현 우선순위 및 로드맵

#### Phase 1: 기초 설정 (1-2주)
1. **Public 영역** (Home, Pricing, Auth)
   - Hero 섹션 구현
   - Pricing 카드 시스템
   - Auth 폼 시스템
2. **기본 컴포넌트**
   - 버튼 시스템
   - 카드 시스템
   - 폼 요소

#### Phase 2: Core App 구현 (2-3주)
1. **Studio 영역**
   - 업로드 인터페이스
   - 결과 카드 시스템
   - 상세 패널 시스템
2. **Archive, Search, Me 영역**
   - 대시보드 레이아웃
   - 검색 인터페이스
   - 프로필 시스템

#### Phase 3: 고급 기능 (1-2주)
1. **Settings 영역**
   - 설정 레이아웃
   - DNA Suite 고급 인터페이스
2. **인터랙션 & 애니메이션**
   - 스크롤 기반 애니메이션
   - 호버 효과
   - 마이크로인터랙션

#### Phase 4: 최적화 및 테스트 (1주)
- 성능 최적화
- 접근성 개선
- 크로스 브라우저 테스트
- 문서화 완성

---

## 통합 디자인 시스템 요약

### 🎨 브랜드 아이덴티티
- **Primary Color**: #875CFF (Dynamic Purple) - 혁신과 창의성
- **Secondary Color**: #F5F5DC (Warm Beige) - 안정감과 신뢰성
- **Typography**: NanumSquareRound (본문) + Zen Maru Gothic (헤딩)

### 🏗️ 기술 아키텍처
- **그리드 시스템**: 12컬럼 기본 (DYSS) + 24열 고급 (DYS Public/Studio/Settings)
- **CSS 방법론**: CSS 변수 + Utility Classes
- **애니메이션**: GPU 가속 + 고급 이징 함수
- **접근성**: WCAG 2.1 AA 준수

### 📱 반응형 전략
- **모바일**: 4-6열, 터치 중심
- **태블릿**: 12열, 하이브리드 인터랙션
- **데스크톱**: 12-24열, 풍부한 인터랙션

### ⚡ 성능 목표
- **Lighthouse Score**: 90+ (모든 카테고리)
- **First Contentful Paint**: < 1.5초
- **Largest Contentful Paint**: < 2.5초

---

**📋 0930 Master Design System v2.0** *(md-1 강점 통합 완료)*
**Generated**: 2024-09-30
**Updated**: 2024-09-30 (md-1 강점 반영)
**Status**: ✅ **최종 채택 완료** - 즉시 구현 가능

### 🚀 즉시 실행 Action Items
1. **통일된 CSS 변수 시스템 구축** (md-1 완벽한 토큰 시스템)
2. **완벽한 접근성 기반 구조 수립** (WCAG 2.1 AA 완전 준수)
3. **체계적 애니메이션 라이브러리 구축** (md-1 키프레임 시스템)
4. **영역별 특화 시스템 개발** (기존 강점 유지)

**다음 단계**: 통합 디자인 토큰 시스템 구축 → 핵심 컴포넌트 개발 → 영역별 특화 구현 시작
