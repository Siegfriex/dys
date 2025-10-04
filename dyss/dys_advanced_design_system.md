# DYS - 고급 웹 디자인 시스템 & 구현 가이드

> 111 West 57th Street 웹사이트 구조 분석을 기반으로 한 전문적인 DYS 디자인 시스템

## 목차
1. [레이아웃 & 그리드 시스템](#1-레이아웃--그리드-시스템)
2. [CSS 스타일 아키텍처](#2-css-스타일-아키텍처)
3. [타이포그래피 시스템](#3-타이포그래피-시스템)
4. [이미지 & 비주얼 시스템](#4-이미지--비주얼-시스템)
5. [인터랙션 & 애니메이션](#5-인터랙션--애니메이션)
6. [접근성 & 기술 구현](#6-접근성--기술-구현)
7. [피그마 구현 가이드](#7-피그마-구현-가이드)
8. [구현 체크리스트](#8-구현-체크리스트)

---

## 1. 레이아웃 & 그리드 시스템

### 1.1 전체 구조 분석

#### 메인 컨테이너 아키텍처
```css
/* DYS 메인 컨테이너 */
.dys-container {
  margin: 0 auto;
  padding: 0 2rem;
  width: 100%;
  max-width: 1440px;
}

/* 섹션별 컨테이너 */
.dys-section {
  position: relative;
  width: 100%;
  min-height: 100vh;
}

.dys-content {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.4rem;
  padding: 2rem 0;
}
```

#### 반응형 그리드 시스템 (24열 기반)

| 디바이스 | 브레이크포인트 | 그리드 열 | 간격 | 여백 |
|---------|--------------|----------|------|------|
| 모바일 | ~649px | 4열 | 1.4rem | 2rem |
| 태블릿 | 650px~1024px | 12열 | 2rem | 3rem |
| 데스크톱 | 1025px+ | 24열 | 2rem | 4rem |
| 와이드 | 1440px+ | 24열 | 2.4rem | 6rem |

```css
/* 모바일 기본 */
.dys-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.4rem;
  padding: 0 2rem;
}

/* 태블릿 */
@media (min-width: 650px) {
  .dys-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 2rem;
    padding: 0 3rem;
  }
}

/* 데스크톱 */
@media (min-width: 1025px) {
  .dys-grid {
    grid-template-columns: repeat(24, minmax(0, 1fr));
    gap: 2rem;
    padding: 0 4rem;
  }
}

/* 와이드 스크린 */
@media (min-width: 1440px) {
  .dys-grid {
    gap: 2.4rem;
    padding: 0 6rem;
    max-width: 1440px;
    margin: 0 auto;
  }
}
```

### 1.2 주요 섹션별 레이아웃 구조

#### 헤더 (Header)
```css
.dys-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 8rem;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  transform: translateY(-100%);
  transition: transform 1s cubic-bezier(0.19, 1, 0.22, 1);
}

.dys-header.is-visible {
  transform: translateY(0);
}

.dys-header__content {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  height: 100%;
  padding: 0 2rem;
}
```

#### 히어로 섹션 (Hero)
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

### 1.3 레이아웃 유틸리티 클래스

```css
/* 그리드 스판 */
.col-span-1 { grid-column: span 1 / span 1; }
.col-span-2 { grid-column: span 2 / span 2; }
.col-span-3 { grid-column: span 3 / span 3; }
.col-span-4 { grid-column: span 4 / span 4; }
.col-span-full { grid-column: 1 / -1; }

/* 반응형 그리드 스판 */
@media (min-width: 650px) {
  .md\:col-span-6 { grid-column: span 6 / span 6; }
  .md\:col-span-8 { grid-column: span 8 / span 8; }
  .md\:col-span-12 { grid-column: span 12 / span 12; }
}

@media (min-width: 1025px) {
  .lg\:col-span-12 { grid-column: span 12 / span 12; }
  .lg\:col-span-16 { grid-column: span 16 / span 16; }
  .lg\:col-span-24 { grid-column: span 24 / span 24; }
}

/* 플렉스 유틸리티 */
.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-center { justify-content: center; }
.justify-between { justify-content: space-between; }

/* 포지셔닝 */
.relative { position: relative; }
.absolute { position: absolute; }
.fixed { position: fixed; }
.sticky { position: sticky; }
```

---

## 2. CSS 스타일 아키텍처

### 2.1 CSS 변수 시스템

#### 컬러 시스템 변수
```css
:root {
  /* Primary Colors */
  --dys-primary: #875CFF;
  --dys-primary-light: #9B73FF;
  --dys-primary-dark: #7349E6;
  --dys-primary-rgb: 135, 92, 255;
  
  /* Secondary Colors */
  --dys-secondary: #F5F5DC;
  --dys-secondary-light: #FAFAF0;
  --dys-secondary-dark: #E8E8C8;
  --dys-secondary-rgb: 245, 245, 220;
  
  /* Neutral Colors */
  --dys-white: #FFFFFF;
  --dys-light-gray: #F6F7FF;
  --dys-medium-gray: #EBEDFF;
  --dys-dark-gray: #6B7280;
  --dys-black: #1F2937;
  
  /* Semantic Colors */
  --dys-success: #10B981;
  --dys-warning: #F59E0B;
  --dys-error: #EF4444;
  --dys-info: #3B82F6;
}
```

#### 스페이싱 시스템
```css
:root {
  /* Spacing Scale (8px base unit) */
  --dys-space-1: 0.8rem;   /* 8px */
  --dys-space-2: 1.6rem;   /* 16px */
  --dys-space-3: 2.4rem;   /* 24px */
  --dys-space-4: 3.2rem;   /* 32px */
  --dys-space-5: 4.0rem;   /* 40px */
  --dys-space-6: 4.8rem;   /* 48px */
  --dys-space-8: 6.4rem;   /* 64px */
  --dys-space-10: 8.0rem;  /* 80px */
  --dys-space-12: 9.6rem;  /* 96px */
  --dys-space-16: 12.8rem; /* 128px */
  --dys-space-20: 16.0rem; /* 160px */
  
  /* Container Sizes */
  --dys-container-sm: 640px;
  --dys-container-md: 768px;
  --dys-container-lg: 1024px;
  --dys-container-xl: 1280px;
  --dys-container-2xl: 1440px;
}
```

#### 그림자 & 효과 시스템
```css
:root {
  /* Shadow System */
  --dys-shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --dys-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --dys-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --dys-shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --dys-shadow-primary: 0 10px 25px -5px rgba(135, 92, 255, 0.3);
  
  /* Border Radius */
  --dys-radius-sm: 0.4rem;
  --dys-radius-md: 0.8rem;
  --dys-radius-lg: 1.2rem;
  --dys-radius-xl: 2.0rem;
  --dys-radius-full: 9999px;
  
  /* Transitions */
  --dys-transition-fast: 150ms cubic-bezier(0.23, 1, 0.32, 1);
  --dys-transition-normal: 300ms cubic-bezier(0.23, 1, 0.32, 1);
  --dys-transition-slow: 500ms cubic-bezier(0.19, 1, 0.22, 1);
  --dys-transition-slower: 1000ms cubic-bezier(0.19, 1, 0.22, 1);
}
```

### 2.2 컴포넌트 스타일 시스템

#### 버튼 컴포넌트 아키텍처
```css
.dys-btn {
  /* 기본 구조 */
  --btn-height: 4.8rem;
  --btn-padding-x: 2.4rem;
  --btn-padding-y: 1.2rem;
  --btn-font-size: 1.6rem;
  --btn-font-weight: 500;
  --btn-border-radius: var(--dys-radius-md);
  --btn-transition: var(--dys-transition-normal);
  
  /* 기본 스타일 */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--btn-height);
  padding: var(--btn-padding-y) var(--btn-padding-x);
  font-size: var(--btn-font-size);
  font-weight: var(--btn-font-weight);
  font-family: 'NanumSquareRound', sans-serif;
  border-radius: var(--btn-border-radius);
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  user-select: none;
  position: relative;
  overflow: hidden;
  transition: all var(--btn-transition);
}

/* 버튼 변형 */
.dys-btn--primary {
  background-color: var(--dys-primary);
  color: var(--dys-white);
  border-color: var(--dys-primary);
  box-shadow: var(--dys-shadow-primary);
}

.dys-btn--primary:hover {
  background-color: var(--dys-primary-dark);
  border-color: var(--dys-primary-dark);
  transform: translateY(-2px);
  box-shadow: var(--dys-shadow-xl), var(--dys-shadow-primary);
}

.dys-btn--secondary {
  background-color: transparent;
  color: var(--dys-primary);
  border-color: var(--dys-primary);
}

.dys-btn--secondary:hover {
  background-color: var(--dys-primary);
  color: var(--dys-white);
}

/* 버튼 크기 */
.dys-btn--small {
  --btn-height: 3.6rem;
  --btn-padding-x: 1.6rem;
  --btn-font-size: 1.4rem;
}

.dys-btn--large {
  --btn-height: 5.6rem;
  --btn-padding-x: 3.2rem;
  --btn-font-size: 1.8rem;
}
```

#### 카드 컴포넌트 시스템
```css
.dys-card {
  background: var(--dys-white);
  border-radius: var(--dys-radius-lg);
  box-shadow: var(--dys-shadow-md);
  overflow: hidden;
  transition: all var(--dys-transition-normal);
  position: relative;
}

.dys-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--dys-shadow-xl);
}

.dys-card__header {
  padding: var(--dys-space-4);
  border-bottom: 1px solid var(--dys-light-gray);
}

.dys-card__body {
  padding: var(--dys-space-4);
}

.dys-card__footer {
  padding: var(--dys-space-4);
  border-top: 1px solid var(--dys-light-gray);
  background: var(--dys-light-gray);
}
```

---

## 3. 타이포그래피 시스템

### 3.1 폰트 로딩 & 최적화

#### 폰트 선언 및 로딩 전략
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

### 3.2 타이포그래피 스케일 시스템

#### 반응형 폰트 크기 시스템
```css
:root {
  /* Font Size Scale */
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
  
  /* Line Height Scale */
  --dys-leading-none: 1;
  --dys-leading-tight: 1.25;
  --dys-leading-snug: 1.375;
  --dys-leading-normal: 1.5;
  --dys-leading-relaxed: 1.625;
  --dys-leading-loose: 2;
  
  /* Letter Spacing */
  --dys-tracking-tighter: -0.05em;
  --dys-tracking-tight: -0.025em;
  --dys-tracking-normal: 0em;
  --dys-tracking-wide: 0.025em;
  --dys-tracking-wider: 0.05em;
  --dys-tracking-widest: 0.1em;
}
```

### 3.3 타이포그래피 컴포넌트

#### 헤딩 시스템
```css
/* 기본 헤딩 스타일 */
.dys-heading {
  font-family: 'Zen Maru Gothic', serif;
  font-weight: 700;
  line-height: var(--dys-leading-tight);
  letter-spacing: var(--dys-tracking-tight);
  color: var(--dys-black);
  margin: 0;
}

/* 헤딩 크기별 스타일 */
.dys-h1 {
  font-size: var(--dys-text-5xl);
  line-height: var(--dys-leading-none);
  margin-bottom: var(--dys-space-6);
}

.dys-h2 {
  font-size: var(--dys-text-4xl);
  margin-bottom: var(--dys-space-5);
}

.dys-h3 {
  font-size: var(--dys-text-3xl);
  margin-bottom: var(--dys-space-4);
}

.dys-h4 {
  font-size: var(--dys-text-2xl);
  margin-bottom: var(--dys-space-3);
}

.dys-h5 {
  font-size: var(--dys-text-xl);
  margin-bottom: var(--dys-space-3);
}

.dys-h6 {
  font-size: var(--dys-text-lg);
  margin-bottom: var(--dys-space-2);
}

/* 반응형 헤딩 */
@media (min-width: 650px) {
  .dys-h1 { font-size: var(--dys-text-6xl); }
  .dys-h2 { font-size: var(--dys-text-5xl); }
  .dys-h3 { font-size: var(--dys-text-4xl); }
}

@media (min-width: 1025px) {
  .dys-h1 { font-size: var(--dys-text-8xl); }
  .dys-h2 { font-size: var(--dys-text-7xl); }
  .dys-h3 { font-size: var(--dys-text-6xl); }
  .dys-h4 { font-size: var(--dys-text-3xl); }
}
```

#### 본문 텍스트 시스템
```css
/* 기본 본문 스타일 */
.dys-body {
  font-family: 'NanumSquareRound', sans-serif;
  font-size: var(--dys-text-base);
  font-weight: 400;
  line-height: var(--dys-leading-relaxed);
  color: var(--dys-dark-gray);
  margin: 0 0 var(--dys-space-4) 0;
}

/* 본문 크기 변형 */
.dys-body--small {
  font-size: var(--dys-text-sm);
  line-height: var(--dys-leading-normal);
}

.dys-body--large {
  font-size: var(--dys-text-lg);
  line-height: var(--dys-leading-relaxed);
}

/* 리드 텍스트 */
.dys-lead {
  font-size: var(--dys-text-xl);
  font-weight: 400;
  line-height: var(--dys-leading-relaxed);
  color: var(--dys-black);
  margin-bottom: var(--dys-space-6);
}

/* 라벨 & 캡션 */
.dys-label {
  font-family: 'NanumSquareRound', sans-serif;
  font-size: var(--dys-text-sm);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: var(--dys-tracking-wide);
  color: var(--dys-primary);
  margin-bottom: var(--dys-space-2);
}

.dys-caption {
  font-size: var(--dys-text-xs);
  color: var(--dys-dark-gray);
  line-height: var(--dys-leading-normal);
}
```

---

## 4. 이미지 & 비주얼 시스템

### 4.1 이미지 최적화 & 반응형 시스템

#### 반응형 이미지 컴포넌트
```css
.dys-image {
  position: relative;
  display: block;
  width: 100%;
  height: auto;
  overflow: hidden;
}

.dys-image__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform var(--dys-transition-slow);
}

.dys-image:hover .dys-image__img {
  transform: scale(1.05);
}

/* 이미지 비율 유지 */
.dys-image--16-9 {
  aspect-ratio: 16/9;
}

.dys-image--4-3 {
  aspect-ratio: 4/3;
}

.dys-image--1-1 {
  aspect-ratio: 1/1;
}

.dys-image--3-4 {
  aspect-ratio: 3/4;
}
```

#### 이미지 로딩 최적화
```css
/* 이미지 플레이스홀더 */
.dys-image__placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--dys-light-gray) 25%,
    var(--dys-medium-gray) 50%,
    var(--dys-light-gray) 75%
  );
  background-size: 200% 100%;
  animation: dys-shimmer 1.5s infinite;
}

@keyframes dys-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

/* 레이지 로딩 */
.dys-image__img[loading="lazy"] {
  opacity: 0;
  transition: opacity var(--dys-transition-normal);
}

.dys-image__img.loaded {
  opacity: 1;
}
```

### 4.2 아이콘 시스템

#### SVG 아이콘 컴포넌트
```css
.dys-icon {
  display: inline-block;
  width: 2.4rem;
  height: 2.4rem;
  fill: currentColor;
  flex-shrink: 0;
}

/* 아이콘 크기 */
.dys-icon--xs { width: 1.6rem; height: 1.6rem; }
.dys-icon--sm { width: 2.0rem; height: 2.0rem; }
.dys-icon--md { width: 2.4rem; height: 2.4rem; }
.dys-icon--lg { width: 3.2rem; height: 3.2rem; }
.dys-icon--xl { width: 4.0rem; height: 4.0rem; }

/* 아이콘 색상 */
.dys-icon--primary { color: var(--dys-primary); }
.dys-icon--secondary { color: var(--dys-secondary); }
.dys-icon--white { color: var(--dys-white); }
.dys-icon--gray { color: var(--dys-dark-gray); }
```

### 4.3 Hero 영역 비주얼 시스템

#### Hero 배경 시스템
```css
.dys-hero__background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

/* 그라데이션 오버레이 */
.dys-hero__overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(135, 92, 255, 0.8) 0%,
    rgba(245, 245, 220, 0.6) 50%,
    rgba(135, 92, 255, 0.4) 100%
  );
  z-index: 2;
}

/* 비디오 배경 */
.dys-hero__video {
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translate(-50%, -50%);
  z-index: 1;
}

/* 파티클 효과 */
.dys-hero__particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 3;
}
```

---

## 5. 인터랙션 & 애니메이션

### 5.1 트랜지션 & 이징 시스템

#### 고급 이징 함수
```css
:root {
  /* Easing Functions */
  --dys-ease-in-quad: cubic-bezier(0.55, 0.085, 0.68, 0.53);
  --dys-ease-in-cubic: cubic-bezier(0.55, 0.055, 0.675, 0.19);
  --dys-ease-in-quart: cubic-bezier(0.895, 0.03, 0.685, 0.22);
  --dys-ease-in-quint: cubic-bezier(0.755, 0.05, 0.855, 0.06);
  --dys-ease-in-expo: cubic-bezier(0.95, 0.05, 0.795, 0.035);
  
  --dys-ease-out-quad: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --dys-ease-out-cubic: cubic-bezier(0.215, 0.61, 0.355, 1);
  --dys-ease-out-quart: cubic-bezier(0.165, 0.84, 0.44, 1);
  --dys-ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1);
  --dys-ease-out-expo: cubic-bezier(0.19, 1, 0.22, 1);
  
  --dys-ease-in-out-quad: cubic-bezier(0.455, 0.03, 0.515, 0.955);
  --dys-ease-in-out-cubic: cubic-bezier(0.645, 0.045, 0.355, 1);
  --dys-ease-in-out-quart: cubic-bezier(0.77, 0, 0.175, 1);
  --dys-ease-in-out-quint: cubic-bezier(0.86, 0, 0.07, 1);
  --dys-ease-in-out-expo: cubic-bezier(1, 0, 0, 1);
}
```

### 5.2 스크롤 기반 애니메이션

#### 스크롤 트리거 애니메이션
```css
/* 페이드 인 애니메이션 */
.dys-fade-in {
  opacity: 0;
  transform: translateY(40px);
  transition: all 0.8s var(--dys-ease-out-quart);
}

.dys-fade-in.in-view {
  opacity: 1;
  transform: translateY(0);
}

/* 스케일 애니메이션 */
.dys-scale-in {
  opacity: 0;
  transform: scale(0.8);
  transition: all 0.6s var(--dys-ease-out-cubic);
}

.dys-scale-in.in-view {
  opacity: 1;
  transform: scale(1);
}

/* 슬라이드 인 애니메이션 */
.dys-slide-in-left {
  opacity: 0;
  transform: translateX(-60px);
  transition: all 0.8s var(--dys-ease-out-quart);
}

.dys-slide-in-left.in-view {
  opacity: 1;
  transform: translateX(0);
}

.dys-slide-in-right {
  opacity: 0;
  transform: translateX(60px);
  transition: all 0.8s var(--dys-ease-out-quart);
}

.dys-slide-in-right.in-view {
  opacity: 1;
  transform: translateX(0);
}
```

#### 패럴랙스 효과
```css
.dys-parallax {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.dys-parallax--slow {
  transform: translate3d(0, var(--parallax-y-slow, 0), 0);
}

.dys-parallax--medium {
  transform: translate3d(0, var(--parallax-y-medium, 0), 0);
}

.dys-parallax--fast {
  transform: translate3d(0, var(--parallax-y-fast, 0), 0);
}
```

### 5.3 호버 & 인터랙션 효과

#### 고급 호버 효과
```css
/* 언더라인 애니메이션 */
.dys-link {
  position: relative;
  display: inline-block;
  color: var(--dys-primary);
  text-decoration: none;
  overflow: hidden;
}

.dys-link::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--dys-primary);
  transform: translateX(-100%);
  transition: transform 0.6s var(--dys-ease-out-quart);
}

.dys-link:hover::before {
  transform: translateX(0);
}

/* 버튼 리플 효과 */
.dys-btn--ripple {
  position: relative;
  overflow: hidden;
}

.dys-btn--ripple::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: width 0.4s ease, height 0.4s ease;
}

.dys-btn--ripple:active::before {
  width: 300px;
  height: 300px;
}

/* 카드 틸트 효과 */
.dys-card--tilt {
  transition: transform 0.3s var(--dys-ease-out-cubic);
  transform-style: preserve-3d;
}

.dys-card--tilt:hover {
  transform: perspective(1000px) rotateX(5deg) rotateY(5deg) translateZ(20px);
}
```

---

## 6. 접근성 & 기술 구현

### 6.1 접근성 (A11y) 시스템

#### WCAG 2.1 AA 준수 가이드라인
```css
/* 포커스 표시 */
.dys-focus-visible {
  outline: 2px solid var(--dys-primary);
  outline-offset: 2px;
  border-radius: var(--dys-radius-sm);
}

/* 키보드 네비게이션 */
.dys-btn:focus-visible,
.dys-link:focus-visible {
  outline: 2px solid var(--dys-primary);
  outline-offset: 2px;
}

/* 고대비 모드 지원 */
@media (prefers-contrast: high) {
  :root {
    --dys-primary: #5A2FC2;
    --dys-secondary: #2D2D2D;
    --dys-black: #000000;
    --dys-white: #FFFFFF;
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
```

#### 스크린 리더 지원
```css
/* 스크린 리더 전용 텍스트 */
.dys-sr-only {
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

.dys-sr-only:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}

/* 건너뛰기 링크 */
.dys-skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
  background: var(--dys-primary);
  color: var(--dys-white);
  padding: 8px;
  text-decoration: none;
  border-radius: var(--dys-radius-sm);
  z-index: 10000;
  transition: top 0.3s;
}

.dys-skip-link:focus {
  top: 6px;
}
```

### 6.2 성능 최적화

#### Critical CSS & 레이지 로딩
```css
/* Critical CSS - Above the fold */
.dys-critical {
  /* 초기 뷰포트에 필요한 최소한의 스타일만 포함 */
  font-family: 'NanumSquareRound', sans-serif;
  font-size: var(--dys-text-base);
  line-height: var(--dys-leading-normal);
  color: var(--dys-black);
}

/* 지연 로딩 컨텐츠 */
.dys-lazy-load {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s var(--dys-ease-out-cubic);
}

.dys-lazy-load.loaded {
  opacity: 1;
  transform: translateY(0);
}
```

#### GPU 가속 최적화
```css
/* GPU 레이어 생성 */
.dys-gpu-accelerated {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

/* 애니메이션 최적화 */
.dys-optimized-animation {
  will-change: transform, opacity;
  transform: translateZ(0);
  backface-visibility: hidden;
  perspective: 1000px;
}
```

---

## 7. 피그마 구현 가이드

### 7.1 디자인 토큰 설정

#### 피그마 토큰 구조
| 카테고리 | 토큰명 | 값 | 사용처 |
|---------|--------|----|---------| 
| Color/Primary | primary-500 | #875CFF | 주요 버튼, 링크 |
| Color/Primary | primary-400 | #9B73FF | 호버 상태 |
| Color/Primary | primary-600 | #7349E6 | 액티브 상태 |
| Color/Secondary | secondary-500 | #F5F5DC | 배경, 카드 |
| Color/Neutral | neutral-50 | #F6F7FF | 라이트 배경 |
| Color/Neutral | neutral-100 | #EBEDFF | 보더, 구분선 |
| Color/Neutral | neutral-700 | #6B7280 | 본문 텍스트 |
| Color/Neutral | neutral-900 | #1F2937 | 헤딩 텍스트 |

#### 스페이싱 토큰
| 토큰명 | 값 | 용도 |
|--------|----|---------| 
| space-1 | 8px | 아이콘 간격 |
| space-2 | 16px | 텍스트 간격 |
| space-3 | 24px | 컴포넌트 내부 간격 |
| space-4 | 32px | 섹션 간격 |
| space-5 | 40px | 카드 패딩 |
| space-6 | 48px | 헤딩 마진 |
| space-8 | 64px | 섹션 패딩 |
| space-10 | 80px | 대형 섹션 간격 |
| space-12 | 96px | 히어로 패딩 |
| space-16 | 128px | 페이지 구분 |
| space-20 | 160px | 대형 여백 |

### 7.2 반응형 디자인 가이드

#### 브레이크포인트 설정
| 디바이스 | 너비 | 피그마 프레임 | 그리드 |
|---------|------|---------------|--------|
| Mobile | 375px | iPhone 14 | 4열 |
| Mobile L | 425px | iPhone 14 Plus | 4열 |
| Tablet | 768px | iPad | 12열 |
| Tablet L | 1024px | iPad Pro | 12열 |
| Desktop | 1440px | Desktop HD | 24열 |
| Desktop L | 1920px | Desktop FHD | 24열 |

---

## 8. 구현 체크리스트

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

### 8.3 접근성 구현 체크리스트

#### WCAG 2.1 AA 준수
- [ ] 색상 대비비 4.5:1 이상
- [ ] 키보드 네비게이션 지원
- [ ] 스크린 리더 호환성
- [ ] 포커스 표시 명확화
- [ ] ARIA 레이블 적용
- [ ] 의미론적 HTML 사용
- [ ] 대체 텍스트 제공
- [ ] 건너뛰기 링크 구현

### 8.4 브라우저 호환성 체크리스트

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

---

## DYS 디자인 시스템 구현 로드맵

### Phase 1: 기초 설정 (1-2주)
- 디자인 토큰 정의
- 기본 컴포넌트 구현
- 그리드 시스템 구축
- 타이포그래피 적용

### Phase 2: 고급 컴포넌트 (2-3주)
- 복합 컴포넌트 개발
- 인터랙션 효과 구현
- 반응형 최적화
- 접근성 개선

### Phase 3: 최적화 및 테스트 (1-2주)
- 성능 최적화
- 크로스 브라우저 테스트
- 문서화 완성
- 배포 준비

### Phase 4: 런칭 및 모니터링 (지속적)
- 사용자 피드백 수집
- 성능 모니터링
- 지속적 개선
- 디자인 시스템 확장

---

## DYS 디자인 시스템 핵심 요약

### 🎨 브랜드 아이덴티티
- **Primary Color**: #875CFF (Dynamic Purple) - 혁신과 창의성
- **Secondary Color**: #F5F5DC (Warm Beige) - 안정감과 신뢰성
- **Typography**: NanumSquareRound (본문) + Zen Maru Gothic (헤딩)
- **Voice & Tone**: 전문적이면서도 접근 가능한, 혁신적이지만 신뢰할 수 있는

### 🏗️ 기술 아키텍처
- **CSS 방법론**: Utility-First (Tailwind CSS 기반)
- **그리드 시스템**: 24열 반응형 그리드
- **애니메이션**: 고급 이징 함수와 GPU 가속 최적화
- **접근성**: WCAG 2.1 AA 준수
- **성능**: Core Web Vitals 최적화

### 📱 반응형 전략
| 디바이스 | 브레이크포인트 | 그리드 | 특징 |
|---------|--------------|-------|------|
| Mobile | ~649px | 4열 | Touch-first, 스택 레이아웃 |
| Tablet | 650-1024px | 12열 | 하이브리드 인터랙션 |
| Desktop | 1025px+ | 24열 | Rich 인터랙션, 복잡한 레이아웃 |

### ⚡ 성능 목표
- **Lighthouse Score**: 90+ (모든 카테고리)
- **First Contentful Paint**: < 1.5초
- **Largest Contentful Paint**: < 2.5초
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

### 🎯 구현 우선순위
1. **Core Components** (버튼, 카드, 폼 요소)
2. **Layout System** (그리드, 컨테이너, 스페이싱)
3. **Typography Scale** (반응형 텍스트 시스템)
4. **Animation Library** (마이크로인터랙션)
5. **Accessibility Features** (키보드 네비게이션, 스크린 리더)

이 고급 DYS 디자인 시스템은 현대적인 웹 표준을 준수하며, 확장 가능하고 유지보수가 용이한 구조로 설계되었습니다. 사용자 경험과 개발자 경험 모두를 고려한 종합적인 솔루션을 제공합니다.
