/**
 * DarkModeManager 클래스
 * 시스템 설정 감지, 사용자 토글, CSS 변수 스위칭
 */
class DarkModeManager {
    constructor() {
        this.isDarkMode = false;
        this.mediaQuery = null;
        this.storageKey = 'dyss-dark-mode';

        // 다크모드 색상 팔레트
        this.darkModePalette = {
            // Primary Colors (다크모드에서는 더 어두운 보라색)
            '--dyss-color-primary': '#A78BFA',
            '--dyss-color-primary-50': '#2D1B69',
            '--dyss-color-primary-100': '#1E1338',
            '--dyss-color-primary-200': '#2D1B69',
            '--dyss-color-primary-300': '#4C1D95',
            '--dyss-color-primary-400': '#6D28D9',
            '--dyss-color-primary-500': '#8B5CF6',
            '--dyss-color-primary-600': '#A78BFA',
            '--dyss-color-primary-700': '#C4B5FD',
            '--dyss-color-primary-800': '#DDD6FE',
            '--dyss-color-primary-900': '#EDE9FE',

            // Secondary Colors (다크모드에서는 더 어두운 노란색)
            '--dyss-color-secondary': '#D2D7AF',
            '--dyss-color-secondary-50': '#1A1A0F',
            '--dyss-color-secondary-100': '#2D2D1A',
            '--dyss-color-secondary-200': '#4A4A2D',
            '--dyss-color-secondary-300': '#676740',
            '--dyss-color-secondary-400': '#848453',
            '--dyss-color-secondary-500': '#A1A166',

            // Background Colors (다크모드)
            '--dyss-color-bg-primary': '#0F0F0F',
            '--dyss-color-bg-secondary': '#1A1A1A',
            '--dyss-color-bg-tertiary': '#252525',

            // Text Colors (다크모드에서는 밝은 색상)
            '--dyss-color-text-primary': '#F9FAFB',
            '--dyss-color-text-secondary': '#D1D5DB',
            '--dyss-color-text-tertiary': '#9CA3AF',
            '--dyss-color-text-inverse': '#0F0F0F',

            // Border Colors (다크모드에서는 더 밝은 경계)
            '--dyss-color-border-primary': '#374151',
            '--dyss-color-border-secondary': '#4B5563',
            '--dyss-color-border-focus': '#A78BFA',

            // Neutral Colors (다크모드 그레이스케일)
            '--dyss-color-white': '#F9FAFB',
            '--dyss-color-gray-50': '#F9FAFB',
            '--dyss-color-gray-100': '#F3F4F6',
            '--dyss-color-gray-200': '#E5E7EB',
            '--dyss-color-gray-300': '#D1D5DB',
            '--dyss-color-gray-400': '#9CA3AF',
            '--dyss-color-gray-500': '#6B7280',
            '--dyss-color-gray-600': '#4B5563',
            '--dyss-color-gray-700': '#374151',
            '--dyss-color-gray-800': '#1F2937',
            '--dyss-color-gray-900': '#111827',
            '--dyss-color-black': '#000000',

            // Semantic Colors (다크모드)
            '--dyss-color-success': '#34D399',
            '--dyss-color-warning': '#FBBF24',
            '--dyss-color-error': '#F87171',
            '--dyss-color-info': '#60A5FA'
        };

        this.init();
    }

    /**
     * 초기화
     */
    init() {
        // 저장된 설정 로드
        this.loadSavedPreference();

        // 시스템 설정 감지
        this.setupSystemPreferenceDetection();

        // 토글 버튼 설정
        this.setupToggleButton();

        // 단축키 설정
        this.setupKeyboardShortcuts();

        console.log('🌙 DarkModeManager 초기화 완료');
    }

    /**
     * 저장된 설정 로드
     */
    loadSavedPreference() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved !== null) {
                this.isDarkMode = saved === 'true';
                this.applyDarkMode(this.isDarkMode);
            }
        } catch (error) {
            console.warn('다크모드 설정 로드 실패:', error);
        }
    }

    /**
     * 시스템 설정 감지 설정
     */
    setupSystemPreferenceDetection() {
        // prefers-color-scheme 미디어 쿼리 사용
        if (window.matchMedia) {
            this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

            // 초기 시스템 설정에 따라 다크모드 적용 (사용자 설정이 없는 경우)
            if (localStorage.getItem(this.storageKey) === null) {
                this.isDarkMode = this.mediaQuery.matches;
                this.applyDarkMode(this.isDarkMode);
            }

            // 시스템 설정 변경 감지
            this.mediaQuery.addEventListener('change', (e) => {
                // 사용자 설정이 없는 경우에만 시스템 설정 따름
                if (localStorage.getItem(this.storageKey) === null) {
                    this.isDarkMode = e.matches;
                    this.applyDarkMode(this.isDarkMode);
                    this.announceModeChange();
                }
            });
        }
    }

    /**
     * 토글 버튼 설정
     */
    setupToggleButton() {
        // 기존 토글 버튼 찾기
        const toggleButton = document.getElementById('dyss-dark-mode-toggle');
        if (toggleButton) {
            this.updateToggleButton(toggleButton);
            toggleButton.addEventListener('click', () => this.toggle());
        }

        // 토글 버튼이 없는 경우 생성
        if (!toggleButton) {
            this.createToggleButton();
        }
    }

    /**
     * 토글 버튼 생성
     */
    createToggleButton() {
        const toggleButton = document.createElement('button');
        toggleButton.id = 'dyss-dark-mode-toggle';
        toggleButton.className = 'dyss-dark-mode-toggle';
        toggleButton.setAttribute('aria-label', '다크모드 토글');
        toggleButton.innerHTML = this.isDarkMode ? '☀️' : '🌙';

        // 스타일 설정
        toggleButton.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: var(--dyss-color-primary);
            color: white;
            border: none;
            cursor: pointer;
            font-size: 20px;
            z-index: var(--dyss-z-fixed);
            box-shadow: var(--dyss-shadow-lg);
            transition: all var(--dyss-transition-fast);
        `;

        toggleButton.addEventListener('click', () => this.toggle());

        // 호버 효과
        toggleButton.addEventListener('mouseenter', () => {
            toggleButton.style.transform = 'scale(1.1)';
        });

        toggleButton.addEventListener('mouseleave', () => {
            toggleButton.style.transform = 'scale(1)';
        });

        document.body.appendChild(toggleButton);
        this.updateToggleButton(toggleButton);
    }

    /**
     * 토글 버튼 업데이트
     */
    updateToggleButton(button) {
        if (!button) return;

        button.innerHTML = this.isDarkMode ? '☀️' : '🌙';
        button.setAttribute('aria-label',
            this.isDarkMode ? '라이트모드로 변경' : '다크모드로 변경'
        );
        button.setAttribute('title',
            this.isDarkMode ? '라이트모드로 변경' : '다크모드로 변경'
        );
    }

    /**
     * 키보드 단축키 설정
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Shift + D
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                this.toggle();
            }
        });
    }

    /**
     * 다크모드 토글
     */
    toggle() {
        this.isDarkMode = !this.isDarkMode;
        this.applyDarkMode(this.isDarkMode);
        this.savePreference();
        this.announceModeChange();
    }

    /**
     * 다크모드 활성화
     */
    enable() {
        if (!this.isDarkMode) {
            this.toggle();
        }
    }

    /**
     * 다크모드 비활성화
     */
    disable() {
        if (this.isDarkMode) {
            this.toggle();
        }
    }

    /**
     * 시스템 설정 따르기
     */
    followSystem() {
        localStorage.removeItem(this.storageKey);

        if (this.mediaQuery) {
            this.isDarkMode = this.mediaQuery.matches;
            this.applyDarkMode(this.isDarkMode);
            this.announceModeChange();
        }
    }

    /**
     * 현재 모드 확인
     */
    isEnabled() {
        return this.isDarkMode;
    }

    /**
     * 다크모드 적용
     */
    applyDarkMode(isDark) {
        const root = document.documentElement;

        if (isDark) {
            // 다크모드 색상 적용
            Object.entries(this.darkModePalette).forEach(([property, value]) => {
                root.style.setProperty(property, value);
            });

            // 다크모드 클래스 추가
            document.body.classList.add('dyss-dark-mode');
            document.body.classList.remove('dyss-light-mode');

            // 데이터 속성 설정
            root.setAttribute('data-theme', 'dark');

        } else {
            // 라이트모드 색상 복원 (기본값)
            Object.entries(this.darkModePalette).forEach(([property]) => {
                root.style.removeProperty(property);
            });

            // 라이트모드 클래스 추가
            document.body.classList.add('dyss-light-mode');
            document.body.classList.remove('dyss-dark-mode');

            // 데이터 속성 설정
            root.setAttribute('data-theme', 'light');
        }

        // 전환 애니메이션
        this.animateModeTransition(isDark);

        // 이벤트 발생
        window.dispatchEvent(new CustomEvent('dyssDarkModeChange', {
            detail: { isDark, mode: isDark ? 'dark' : 'light' }
        }));
    }

    /**
     * 모드 전환 애니메이션
     */
    animateModeTransition(isDark) {
        const body = document.body;

        // 플래시 효과 방지
        body.style.transition = 'background-color 0.3s ease, color 0.3s ease';

        // 잠시 후 전환 완료 표시
        setTimeout(() => {
            body.classList.add('dyss-theme-transitioning');

            setTimeout(() => {
                body.classList.remove('dyss-theme-transitioning');
                body.style.transition = '';
            }, 300);
        }, 50);
    }

    /**
     * 설정 저장
     */
    savePreference() {
        try {
            localStorage.setItem(this.storageKey, this.isDarkMode.toString());
        } catch (error) {
            console.warn('다크모드 설정 저장 실패:', error);
        }
    }

    /**
     * 모드 변경 알림
     */
    announceModeChange() {
        const mode = this.isDarkMode ? '다크모드' : '라이트모드';
        const message = `${mode}로 변경되었습니다.`;

        // 접근성 헬퍼를 통한 알림
        if (window.dyssAccessibilityHelper) {
            window.dyssAccessibilityHelper.constructor.announceChange(message);
        } else {
            // 폴백: 직접 라이브 리전 사용
            const liveRegion = document.getElementById('dyss-live-region');
            if (liveRegion) {
                liveRegion.textContent = message;
                setTimeout(() => {
                    liveRegion.textContent = '';
                }, 3000);
            }
        }
    }

    /**
     * 현재 색상 팔레트 가져오기
     */
    getCurrentPalette() {
        const root = document.documentElement;
        const palette = {};

        if (this.isDarkMode) {
            Object.keys(this.darkModePalette).forEach(property => {
                palette[property] = root.style.getPropertyValue(property) || this.darkModePalette[property];
            });
        } else {
            // 라이트모드의 경우 기본 CSS 변수값을 가져옴
            Object.keys(this.darkModePalette).forEach(property => {
                palette[property] = root.style.getPropertyValue(property) || getComputedStyle(root).getPropertyValue(property);
            });
        }

        return palette;
    }

    /**
     * 색상 변수 업데이트
     */
    updateColorVariable(property, value) {
        const root = document.documentElement;
        root.style.setProperty(property, value);

        // 저장된 설정이 있는 경우에만 영구 저장
        if (localStorage.getItem(this.storageKey) !== null) {
            this.saveCustomPalette();
        }
    }

    /**
     * 커스텀 팔레트 저장
     */
    saveCustomPalette() {
        try {
            const customPalette = {};
            const root = document.documentElement;

            Object.keys(this.darkModePalette).forEach(property => {
                const value = root.style.getPropertyValue(property);
                if (value) {
                    customPalette[property] = value;
                }
            });

            localStorage.setItem('dyss-custom-palette', JSON.stringify(customPalette));
        } catch (error) {
            console.warn('커스텀 팔레트 저장 실패:', error);
        }
    }

    /**
     * 커스텀 팔레트 로드
     */
    loadCustomPalette() {
        try {
            const saved = localStorage.getItem('dyss-custom-palette');
            if (saved) {
                const customPalette = JSON.parse(saved);
                const root = document.documentElement;

                Object.entries(customPalette).forEach(([property, value]) => {
                    root.style.setProperty(property, value);
                });

                return true;
            }
        } catch (error) {
            console.warn('커스텀 팔레트 로드 실패:', error);
        }
        return false;
    }

    /**
     * 고대비 모드 지원
     */
    enableHighContrast() {
        const highContrastPalette = {
            '--dyss-color-primary': '#FFFFFF',
            '--dyss-color-bg-primary': '#000000',
            '--dyss-color-text-primary': '#FFFFFF',
            '--dyss-color-border-primary': '#FFFFFF'
        };

        const root = document.documentElement;
        Object.entries(highContrastPalette).forEach(([property, value]) => {
            root.style.setProperty(property, value);
        });

        document.body.classList.add('dyss-high-contrast');
    }

    /**
     * 고대비 모드 해제
     */
    disableHighContrast() {
        const root = document.documentElement;

        // 고대비 색상 제거
        root.style.removeProperty('--dyss-color-primary');
        root.style.removeProperty('--dyss-color-bg-primary');
        root.style.removeProperty('--dyss-color-text-primary');
        root.style.removeProperty('--dyss-color-border-primary');

        document.body.classList.remove('dyss-high-contrast');
    }

    /**
     * 색상 팔레트 미리보기
     */
    previewPalette(palette) {
        const root = document.documentElement;
        const originalPalette = {};

        // 현재 색상 저장
        Object.keys(palette).forEach(property => {
            originalPalette[property] = root.style.getPropertyValue(property);
        });

        // 새 색상 적용
        Object.entries(palette).forEach(([property, value]) => {
            root.style.setProperty(property, value);
        });

        // 3초 후 원래 색상 복원
        setTimeout(() => {
            Object.entries(originalPalette).forEach(([property, value]) => {
                if (value) {
                    root.style.setProperty(property, value);
                } else {
                    root.style.removeProperty(property);
                }
            });
        }, 3000);

        return originalPalette;
    }

    /**
     * 디버그 정보 출력
     */
    printDebugInfo() {
        console.group('🌙 DarkModeManager Debug Info');
        console.log('Current Mode:', this.isDarkMode ? 'Dark' : 'Light');
        console.log('System Preference:', this.mediaQuery ? this.mediaQuery.matches : 'Unknown');
        console.log('Saved Preference:', localStorage.getItem(this.storageKey));
        console.log('Current Palette:', this.getCurrentPalette());
        console.groupEnd();
    }

    /**
     * 다크모드 관리자 초기화
     */
    static initialize() {
        if (window.dyssDarkModeManager) return;

        window.dyssDarkModeManager = new DarkModeManager();

        // 개발 모드에서 디버그 정보 출력
        if (process.env.NODE_ENV === 'development') {
            window.dyssDarkModeManager.printDebugInfo();
        }

        console.log('🌙 DarkModeManager 초기화 완료');
    }

    /**
     * 전역 접근 메서드들
     */
    static toggle() {
        if (window.dyssDarkModeManager) {
            window.dyssDarkModeManager.toggle();
        }
    }

    static enable() {
        if (window.dyssDarkModeManager) {
            window.dyssDarkModeManager.enable();
        }
    }

    static disable() {
        if (window.dyssDarkModeManager) {
            window.dyssDarkModeManager.disable();
        }
    }

    static isEnabled() {
        return window.dyssDarkModeManager ? window.dyssDarkModeManager.isEnabled() : false;
    }
}

/**
 * 전역 초기화
 */
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        DarkModeManager.initialize();
    });
}

export default DarkModeManager;
