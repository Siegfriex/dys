# DYSS 디자인 시스템 아키텍처

## 사이트맵 구조

```
DYSS 웹 애플리케이션
├── 인증 시스템 (Auth)
│   ├── 로그인/회원가입
│   └── 사용자 인증 상태 관리
├── 대시보드 (Dashboard)
│   ├── 메인 콘텐츠 그리드
│   ├── 데이터 시각화 컴포넌트
│   └── 개인화된 대시보드
├── 탐색/검색 (Explore/Search)
│   ├── 카테고리별 탐색
│   ├── 필터링 기능
│   └── 고급 검색 기능
├── 프로필 (Profile)
│   ├── 사용자 프로필
│   ├── 설정 관리
│   └── 활동 히스토리
└── 관리 도구 (Admin Tools)
    ├── 콘텐츠 관리
    ├── 사용자 관리
    └── 시스템 설정
```

---

## 1. 레이아웃·그리드 시스템

### 글로벌 그리드 구조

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

### 주요 구역 분할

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

### Breakpoints 및 반응형 구조

```css
/* DYSS Breakpoints */
--dyss-breakpoint-xs: 480px;
--dyss-breakpoint-sm: 768px;
--dyss-breakpoint-md: 1024px;
--dyss-breakpoint-lg: 1200px;
--dyss-breakpoint-xl: 1440px;

/* 반응형 패딩 시스템 */
.dyss-content-wrapper {
  padding: var(--dyss-space-lg); /* 24px */
  transition: padding 0.3s ease-in-out;
}

@media (max-width: 768px) {
  .dyss-content-wrapper {
    padding: var(--dyss-space-md); /* 16px */
  }
}
```

---

## 2. 비주얼·이미지 배치

### Hero 영역 및 이미지 시스템

DYSS는 **Aspect Ratio 기반 이미지 배치**를 사용합니다:

```css
/* 이미지 컨테이너 */
.dyss-image-container {
  aspect-ratio: 16/9;
  position: relative;
  overflow: hidden;
  border-radius: var(--dyss-radius-md);
}

/* 반응형 이미지 */
.dyss-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.dyss-image:hover {
  transform: scale(1.05);
}
```

### 이미지 해상도 대응

DYSS는 **다중 해상도 이미지 시스템**을 구현:

```html
<!-- Responsive 이미지 srcset -->
<img class="dyss-image"
     src="/images/content-md.jpg"
     srcset="/images/content-sm.jpg 480w,
             /images/content-md.jpg 768w,
             /images/content-lg.jpg 1024w,
             /images/content-xl.jpg 1440w"
     sizes="(max-width: 480px) 100vw,
            (max-width: 768px) 50vw,
            33vw"
     alt="콘텐츠 이미지">
```

### 아이콘 시스템

```html
<!-- 일관된 아이콘 사용 -->
<svg class="dyss-icon dyss-icon--md" 
     width="24" height="24" viewBox="0 0 24 24" 
     fill="currentColor">
  <path d="M12 2L2 7v10c0 5.55 3.84 9.739 9 11 5.16-1.261 9-5.45 9-11V7l-10-5z"/>
</svg>
```

---

## 3. 타이포그래피 스타일

### Font Family 시스템

DYSS는 이미지에서 확인된 **한글과 영문 폰트 조합**을 사용:

```css
/* 한글 폰트 - 나눔스퀘어라운드 */
--dyss-font-family-korean: 
  "NanumSquareRound", "Noto Sans KR", 
  -apple-system, BlinkMacSystemFont, 
  "Apple SD Gothic Neo", "Malgun Gothic", 
  sans-serif;

/* 영문 폰트 - Zen Maru Gothic */
--dyss-font-family-english: 
  "Zen Maru Gothic", "Inter", "Roboto", 
  -apple-system, BlinkMacSystemFont, 
  "Segoe UI", sans-serif;

/* 기본 폰트 패밀리 */
--dyss-font-family-primary: 
  "NanumSquareRound", "Zen Maru Gothic", 
  -apple-system, BlinkMacSystemFont, 
  "Segoe UI", "Noto Sans KR", sans-serif;

/* 코드 폰트 */
--dyss-font-family-mono: 
  "JetBrains Mono", "Fira Code", 
  "SF Mono", "Monaco", "Consolas", 
  "Ubuntu Mono", monospace;
```

### 타이포그래피 스케일

```css
/* Heading 시스템 */
--dyss-font-size-h1: 2.5rem;    /* 40px - 메인 타이틀 */
--dyss-font-size-h2: 2rem;      /* 32px - 서브 타이틀 */
--dyss-font-size-h3: 1.75rem;   /* 28px - 섹션 헤더 */
--dyss-font-size-h4: 1.5rem;    /* 24px - 카드 타이틀 */
--dyss-font-size-h5: 1.25rem;   /* 20px - 소제목 */
--dyss-font-size-h6: 1.125rem;  /* 18px - 작은 제목 */

/* Body 텍스트 */
--dyss-font-size-body-lg: 1.125rem; /* 18px - 큰 본문 */
--dyss-font-size-body-md: 1rem;     /* 16px - 기본 본문 */
--dyss-font-size-body-sm: 0.875rem; /* 14px - 작은 본문 */
--dyss-font-size-body-xs: 0.75rem;  /* 12px - 캡션 */

/* UI 텍스트 */
--dyss-font-size-ui-lg: 1rem;       /* 16px - 큰 버튼 */
--dyss-font-size-ui-md: 0.875rem;   /* 14px - 기본 버튼 */
--dyss-font-size-ui-sm: 0.75rem;    /* 12px - 작은 버튼 */
--dyss-font-size-ui-xs: 0.625rem;   /* 10px - 라벨 */
```

### Font Weight 시스템

```css
/* 이미지 기반 Font Weight */
--dyss-font-weight-regular: 400;  /* Regular */
--dyss-font-weight-semibold: 600; /* Semibold */
--dyss-font-weight-bold: 700;     /* Bold */

/* 사용 예시 */
.dyss-text-regular {
  font-weight: var(--dyss-font-weight-regular);
}

.dyss-text-semibold {
  font-weight: var(--dyss-font-weight-semibold);
}

.dyss-text-bold {
  font-weight: var(--dyss-font-weight-bold);
}
```

### Line Height 시스템

```css
--dyss-line-height-tight: 1.2;   /* 제목용 */
--dyss-line-height-normal: 1.5;  /* 본문용 */
--dyss-line-height-relaxed: 1.6; /* 긴 텍스트용 */
--dyss-line-height-loose: 1.8;   /* 읽기 전용 */
```

---

## 4. 컬러 팔레트·스타일 요소

### 주요 색상 시스템

이미지에서 확인된 **DYSS 브랜드 컬러**를 반영:

```css
/* 메인 컬러 - 보라색 계열 */
--dyss-color-primary: #8B5CF6;        /* Main Color #8B5CF6 */
--dyss-color-primary-50: #F5F3FF;     /* 매우 연한 보라 */
--dyss-color-primary-100: #EDE9FE;    /* 연한 보라 */
--dyss-color-primary-200: #DDD6FE;    /* 보라 200 */
--dyss-color-primary-300: #C4B5FD;    /* 보라 300 */
--dyss-color-primary-400: #A78BFA;    /* 보라 400 */
--dyss-color-primary-500: #8B5CF6;    /* 메인 보라 */
--dyss-color-primary-600: #7C3AED;    /* 진한 보라 */
--dyss-color-primary-700: #6D28D9;    /* 더 진한 보라 */
--dyss-color-primary-800: #5B21B6;    /* 매우 진한 보라 */
--dyss-color-primary-900: #4C1D95;    /* 가장 진한 보라 */

/* 서브 컬러 - 연한 노란색 계열 */
--dyss-color-secondary: #F3F5DC;      /* Sub Color #F3F5DC */
--dyss-color-secondary-50: #FEFEF9;   /* 매우 연한 노란 */
--dyss-color-secondary-100: #F3F5DC;  /* 서브 노란 */
--dyss-color-secondary-200: #E8EBCD;  /* 노란 200 */
--dyss-color-secondary-300: #DDE1BE;  /* 노란 300 */
--dyss-color-secondary-400: #D2D7AF;  /* 노란 400 */
--dyss-color-secondary-500: #C7CDA0;  /* 노란 500 */

/* 그레이스케일 */
--dyss-color-gray-50: #F9FAFB;        /* 가장 연한 회색 */
--dyss-color-gray-100: #F3F4F6;       /* 매우 연한 회색 */
--dyss-color-gray-200: #E5E7EB;       /* 연한 회색 */
--dyss-color-gray-300: #D1D5DB;       /* 회색 300 */
--dyss-color-gray-400: #9CA3AF;       /* 회색 400 */
--dyss-color-gray-500: #6B7280;       /* 중간 회색 */
--dyss-color-gray-600: #4B5563;       /* 진한 회색 */
--dyss-color-gray-700: #374151;       /* 더 진한 회색 */
--dyss-color-gray-800: #1F2937;       /* 매우 진한 회색 */
--dyss-color-gray-900: #111827;       /* 가장 진한 회색 */

/* 기능별 컬러 */
--dyss-color-success: #10B981;        /* 성공 */
--dyss-color-warning: #F59E0B;        /* 경고 */
--dyss-color-error: #EF4444;          /* 에러 */
--dyss-color-info: #3B82F6;           /* 정보 */

/* 텍스트 컬러 */
--dyss-color-text-primary: #111827;   /* 주요 텍스트 */
--dyss-color-text-secondary: #6B7280; /* 보조 텍스트 */
--dyss-color-text-tertiary: #9CA3AF;  /* 3차 텍스트 */
--dyss-color-text-inverse: #FFFFFF;   /* 역전 텍스트 */

/* 배경 컬러 */
--dyss-color-bg-primary: #FFFFFF;     /* 주요 배경 */
--dyss-color-bg-secondary: #F9FAFB;   /* 보조 배경 */
--dyss-color-bg-tertiary: #F3F4F6;    /* 3차 배경 */
```

### 인터랙션 상태 컬러

```css
/* Hover 상태 */
--dyss-color-primary-hover: #7C3AED;
--dyss-color-secondary-hover: #E8EBCD;

/* Active/Pressed 상태 */
--dyss-color-primary-active: #6D28D9;
--dyss-color-secondary-active: #DDE1BE;

/* Focus 상태 */
--dyss-color-focus: #3B82F6;
--dyss-color-focus-ring: rgba(59, 130, 246, 0.3);

/* Disabled 상태 */
--dyss-color-disabled: #D1D5DB;
--dyss-color-disabled-text: #9CA3AF;
```

### 그림자 시스템

```css
--dyss-shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--dyss-shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
--dyss-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
--dyss-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
--dyss-shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
--dyss-shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
--dyss-shadow-inner: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);
```

### Border Radius 시스템

```css
--dyss-radius-none: 0px;
--dyss-radius-xs: 2px;
--dyss-radius-sm: 4px;
--dyss-radius-md: 6px;
--dyss-radius-lg: 8px;
--dyss-radius-xl: 12px;
--dyss-radius-2xl: 16px;
--dyss-radius-3xl: 24px;
--dyss-radius-full: 9999px;
```

---

## 5. 인터랙션·애니메이션

### 트랜지션 시스템

DYSS는 **일관된 이징과 지속시간**을 사용:

```css
/* 기본 트랜지션 */
--dyss-transition-fast: 150ms ease-in-out;
--dyss-transition-normal: 300ms ease-in-out;
--dyss-transition-slow: 500ms ease-in-out;

/* 이징 함수 */
--dyss-easing-linear: linear;
--dyss-easing-ease-in: cubic-bezier(0.4, 0, 1, 1);
--dyss-easing-ease-out: cubic-bezier(0, 0, 0.2, 1);
--dyss-easing-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--dyss-easing-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);

/* 공통 트랜지션 클래스 */
.dyss-transition {
  transition: all var(--dyss-transition-normal);
}

.dyss-transition-colors {
  transition: color var(--dyss-transition-fast),
              background-color var(--dyss-transition-fast),
              border-color var(--dyss-transition-fast);
}

.dyss-transition-transform {
  transition: transform var(--dyss-transition-normal);
}
```

### 애니메이션 시스템

```css
/* 키프레임 애니메이션 */
@keyframes dyss-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes dyss-slide-up {
  from { 
    opacity: 0; 
    transform: translateY(20px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
}

@keyframes dyss-scale-in {
  from { 
    opacity: 0; 
    transform: scale(0.95); 
  }
  to { 
    opacity: 1; 
    transform: scale(1); 
  }
}

@keyframes dyss-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 애니메이션 유틸리티 클래스 */
.dyss-animate-fade-in {
  animation: dyss-fade-in var(--dyss-transition-normal) ease-out;
}

.dyss-animate-slide-up {
  animation: dyss-slide-up var(--dyss-transition-normal) ease-out;
}

.dyss-animate-scale-in {
  animation: dyss-scale-in var(--dyss-transition-normal) ease-out;
}

.dyss-animate-pulse {
  animation: dyss-pulse 2s infinite;
}
```

### Transform 시스템

```css
/* 호버 효과 */
.dyss-hover-lift:hover {
  transform: translateY(-2px);
  box-shadow: var(--dyss-shadow-lg);
}

.dyss-hover-scale:hover {
  transform: scale(1.05);
}

/* 포커스 효과 */
.dyss-focus-ring:focus {
  outline: none;
  box-shadow: 0 0 0 3px var(--dyss-color-focus-ring);
}
```

---

## 6. 네비게이션·UI 흐름

### 메뉴 구조

```html
<!-- 메인 네비게이션 -->
<nav class="dyss-nav" role="navigation">
  <div class="dyss-nav-brand">
    <a href="/" class="dyss-nav-logo">
      <img src="/logo.svg" alt="DYSS">
    </a>
  </div>
  
  <ul class="dyss-nav-menu">
    <li><a href="/dashboard" class="dyss-nav-link">대시보드</a></li>
    <li><a href="/explore" class="dyss-nav-link">탐색</a></li>
    <li><a href="/profile" class="dyss-nav-link">프로필</a></li>
    <li><a href="/admin" class="dyss-nav-link">관리</a></li>
  </ul>
  
  <div class="dyss-nav-actions">
    <button class="dyss-btn dyss-btn-primary">로그인</button>
  </div>
</nav>
```

### 버튼 시스템

```css
/* 기본 버튼 스타일 */
.dyss-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-font-size-ui-md);
  font-weight: var(--dyss-font-weight-semibold);
  border-radius: var(--dyss-radius-md);
  border: 1px solid transparent;
  cursor: pointer;
  transition: var(--dyss-transition-colors);
  text-decoration: none;
}

/* Primary 버튼 */
.dyss-btn-primary {
  background-color: var(--dyss-color-primary);
  color: white;
}

.dyss-btn-primary:hover {
  background-color: var(--dyss-color-primary-hover);
}

.dyss-btn-primary:active {
  background-color: var(--dyss-color-primary-active);
}

/* Secondary 버튼 */
.dyss-btn-secondary {
  background-color: var(--dyss-color-secondary);
  color: var(--dyss-color-text-primary);
}

.dyss-btn-secondary:hover {
  background-color: var(--dyss-color-secondary-hover);
}

/* Outline 버튼 */
.dyss-btn-outline {
  background-color: transparent;
  color: var(--dyss-color-primary);
  border-color: var(--dyss-color-primary);
}

.dyss-btn-outline:hover {
  background-color: var(--dyss-color-primary);
  color: white;
}

/* 버튼 크기 */
.dyss-btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: var(--dyss-font-size-ui-sm);
}

.dyss-btn-lg {
  padding: 0.75rem 1.5rem;
  font-size: var(--dyss-font-size-ui-lg);
}
```

---

## 7. 반응형(Responsive)·적응형(Adaptive)

### 미디어 쿼리 전략

```css
/* 모바일 우선 접근법 */
.dyss-component {
  /* 모바일 스타일 (기본) */
  padding: var(--dyss-space-sm);
  font-size: var(--dyss-font-size-body-sm);
}

/* 태블릿 */
@media (min-width: 768px) {
  .dyss-component {
    padding: var(--dyss-space-md);
    font-size: var(--dyss-font-size-body-md);
  }
}

/* 데스크톱 */
@media (min-width: 1024px) {
  .dyss-component {
    padding: var(--dyss-space-lg);
    font-size: var(--dyss-font-size-body-lg);
  }
}

/* 대형 화면 */
@media (min-width: 1440px) {
  .dyss-component {
    padding: var(--dyss-space-xl);
  }
}
```

### 반응형 타이포그래피

```css
/* 반응형 제목 */
.dyss-heading-responsive {
  font-size: clamp(1.5rem, 4vw, 2.5rem);
  line-height: var(--dyss-line-height-tight);
}

/* 반응형 본문 */
.dyss-body-responsive {
  font-size: clamp(0.875rem, 2.5vw, 1.125rem);
  line-height: var(--dyss-line-height-normal);
}
```

### 적응형 레이아웃

```css
/* 컨테이너 쿼리 지원 */
@container (min-width: 400px) {
  .dyss-card {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: var(--dyss-space-md);
  }
}

/* 유연한 그리드 */
.dyss-grid-adaptive {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--dyss-space-md);
}
```

---

## 8. 접근성·기술적 구현

### ARIA 및 Semantic Tags

```html
<!-- 의미론적 HTML 구조 -->
<header role="banner">
  <nav role="navigation" aria-label="메인 네비게이션">
    <!-- 네비게이션 메뉴 -->
  </nav>
</header>

<main role="main" aria-labelledby="main-heading">
  <h1 id="main-heading">DYSS 대시보드</h1>
  <!-- 메인 콘텐츠 -->
</main>

<aside role="complementary" aria-label="사이드바">
  <!-- 보조 콘텐츠 -->
</aside>

<footer role="contentinfo">
  <!-- 푸터 콘텐츠 -->
</footer>

<!-- ARIA 레이블링 -->
<button aria-expanded="false" 
        aria-controls="dropdown-menu" 
        aria-haspopup="true">
  메뉴 열기
</button>

<div id="dropdown-menu" 
     role="menu" 
     aria-hidden="true">
  <!-- 드롭다운 메뉴 -->
</div>
```

### 키보드 네비게이션

```css
/* 포커스 스타일 */
.dyss-focusable:focus {
  outline: none;
  box-shadow: 0 0 0 3px var(--dyss-color-focus-ring);
  border-radius: var(--dyss-radius-sm);
}

/* 스킵 링크 */
.dyss-skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
  background: var(--dyss-color-primary);
  color: white;
  padding: 8px;
  text-decoration: none;
  border-radius: var(--dyss-radius-sm);
  z-index: 1000;
}

.dyss-skip-link:focus {
  top: 6px;
}
```

### 다크모드 지원

```css
/* 다크모드 컬러 변수 */
@media (prefers-color-scheme: dark) {
  :root {
    --dyss-color-bg-primary: #111827;
    --dyss-color-bg-secondary: #1F2937;
    --dyss-color-bg-tertiary: #374151;
    --dyss-color-text-primary: #F9FAFB;
    --dyss-color-text-secondary: #D1D5DB;
    --dyss-color-text-tertiary: #9CA3AF;
  }
}

/* 수동 다크모드 토글 */
[data-theme="dark"] {
  --dyss-color-bg-primary: #111827;
  --dyss-color-bg-secondary: #1F2937;
  --dyss-color-text-primary: #F9FAFB;
  /* ... 기타 다크모드 컬러 */
}
```

---

## 9. 스페이싱 시스템

### 공간 토큰

```css
/* 8px 기반 스페이싱 시스템 */
--dyss-space-0: 0px;
--dyss-space-1: 0.125rem;  /* 2px */
--dyss-space-2: 0.25rem;   /* 4px */
--dyss-space-3: 0.375rem;  /* 6px */
--dyss-space-4: 0.5rem;    /* 8px */
--dyss-space-5: 0.625rem;  /* 10px */
--dyss-space-6: 0.75rem;   /* 12px */
--dyss-space-8: 1rem;      /* 16px */
--dyss-space-10: 1.25rem;  /* 20px */
--dyss-space-12: 1.5rem;   /* 24px */
--dyss-space-16: 2rem;     /* 32px */
--dyss-space-20: 2.5rem;   /* 40px */
--dyss-space-24: 3rem;     /* 48px */
--dyss-space-32: 4rem;     /* 64px */
--dyss-space-40: 5rem;     /* 80px */
--dyss-space-48: 6rem;     /* 96px */
--dyss-space-56: 7rem;     /* 112px */
--dyss-space-64: 8rem;     /* 128px */

/* 시맨틱 스페이싱 */
--dyss-space-xs: var(--dyss-space-4);   /* 8px */
--dyss-space-sm: var(--dyss-space-6);   /* 12px */
--dyss-space-md: var(--dyss-space-8);   /* 16px */
--dyss-space-lg: var(--dyss-space-12);  /* 24px */
--dyss-space-xl: var(--dyss-space-16);  /* 32px */
--dyss-space-2xl: var(--dyss-space-24); /* 48px */
--dyss-space-3xl: var(--dyss-space-32); /* 64px */
```

---

## 10. 컴포넌트 시스템

### 카드 컴포넌트

```css
.dyss-card {
  background: var(--dyss-color-bg-primary);
  border: 1px solid var(--dyss-color-gray-200);
  border-radius: var(--dyss-radius-lg);
  padding: var(--dyss-space-lg);
  box-shadow: var(--dyss-shadow-sm);
  transition: var(--dyss-transition-normal);
}

.dyss-card:hover {
  box-shadow: var(--dyss-shadow-md);
  transform: translateY(-2px);
}

.dyss-card-header {
  margin-bottom: var(--dyss-space-md);
  padding-bottom: var(--dyss-space-md);
  border-bottom: 1px solid var(--dyss-color-gray-200);
}

.dyss-card-title {
  font-size: var(--dyss-font-size-h5);
  font-weight: var(--dyss-font-weight-semibold);
  color: var(--dyss-color-text-primary);
  margin: 0;
}

.dyss-card-content {
  color: var(--dyss-color-text-secondary);
  line-height: var(--dyss-line-height-normal);
}
```

### 입력 컴포넌트

```css
.dyss-input {
  width: 100%;
  padding: var(--dyss-space-3) var(--dyss-space-4);
  font-family: var(--dyss-font-family-primary);
  font-size: var(--dyss-font-size-body-md);
  border: 1px solid var(--dyss-color-gray-300);
  border-radius: var(--dyss-radius-md);
  background: var(--dyss-color-bg-primary);
  color: var(--dyss-color-text-primary);
  transition: var(--dyss-transition-colors);
}

.dyss-input:focus {
  outline: none;
  border-color: var(--dyss-color-primary);
  box-shadow: 0 0 0 3px var(--dyss-color-focus-ring);
}

.dyss-input::placeholder {
  color: var(--dyss-color-text-tertiary);
}

.dyss-input:disabled {
  background: var(--dyss-color-disabled);
  color: var(--dyss-color-disabled-text);
  cursor: not-allowed;
}
```

---

## 결론

DYSS의 디자인 시스템은 **모던하고 접근 가능한 웹 경험**을 제공하기 위해 설계되었습니다. 주요 특징은 다음과 같습니다:

1. **브랜드 아이덴티티**: 보라색(#8B5CF6)과 연한 노란색(#F3F5DC)을 활용한 독특한 컬러 팔레트
2. **다국어 타이포그래피**: 나눔스퀘어라운드와 Zen Maru Gothic을 조합한 한글/영문 최적화
3. **반응형 디자인**: 모바일 우선 접근법과 유연한 그리드 시스템
4. **접근성 중심**: ARIA, 키보드 네비게이션, 다크모드 지원
5. **일관된 인터랙션**: 체계적인 애니메이션과 트랜지션 시스템
6. **확장 가능한 토큰**: CSS 커스텀 프로퍼티 기반의 디자인 토큰 시스템

이 디자인 시스템은 DYSS의 모든 디지털 터치포인트에서 일관된 사용자 경험을 보장하며, 개발팀과 디자인팀 간의 효율적인 협업을 지원합니다.
