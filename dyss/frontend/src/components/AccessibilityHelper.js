/**
 * 접근성 헬퍼 클래스
 * ARIA 라이브 리전, 키보드 내비게이션, 스크린 리더 지원
 */
class AccessibilityHelper {
    constructor() {
        this.liveRegion = null;
        this.focusableElements = [];
        this.currentFocusIndex = 0;
        this.init();
    }

    init() {
        // ARIA 라이브 리전 생성
        this.createLiveRegion();

        // 키보드 이벤트 리스너 설정
        this.setupKeyboardListeners();

        // 포커스 관리
        this.setupFocusManagement();
    }

    /**
     * ARIA 라이브 리전 생성
     */
    createLiveRegion() {
        if (document.getElementById('dyss-live-region')) return;

        this.liveRegion = document.createElement('div');
        this.liveRegion.id = 'dyss-live-region';
        this.liveRegion.className = 'dyss-sr-only';
        this.liveRegion.setAttribute('aria-live', 'polite');
        this.liveRegion.setAttribute('aria-atomic', 'true');
        this.liveRegion.setAttribute('role', 'status');

        document.body.appendChild(this.liveRegion);
    }

    /**
     * 상태 변경 알림
     */
    static announceChange(message, priority = 'polite') {
        const liveRegion = document.getElementById('dyss-live-region');
        if (!liveRegion) return;

        // 기존 메시지 초기화
        liveRegion.textContent = '';

        // 우선순위 설정
        liveRegion.setAttribute('aria-live', priority);

        // 짧은 지연 후 메시지 설정 (스크린 리더가 감지할 수 있도록)
        setTimeout(() => {
            liveRegion.textContent = message;
        }, 100);

        // 1초 후 메시지 초기화
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 3000);
    }

    /**
     * 차트 요소에 접근성 속성 설정
     */
    static setupChartAccessibility(chartElement, chartType, description) {
        if (!chartElement) return;

        // 기본 역할 및 설명 설정
        chartElement.setAttribute('role', 'img');
        chartElement.setAttribute('aria-label', `${chartType} 차트`);
        chartElement.setAttribute('aria-describedby', `chart-description-${chartType}`);

        // 설명 요소 생성
        const descriptionElement = document.createElement('div');
        descriptionElement.id = `chart-description-${chartType}`;
        descriptionElement.className = 'dyss-sr-only';
        descriptionElement.textContent = description;

        chartElement.parentElement.appendChild(descriptionElement);

        // 키보드 내비게이션 설정
        chartElement.setAttribute('tabindex', '0');
        chartElement.setAttribute('aria-keyshortcuts', 'Enter');

        return {
            updateDescription: (newDescription) => {
                descriptionElement.textContent = newDescription;
            },
            announceDataChange: (changeMessage) => {
                AccessibilityHelper.announceChange(changeMessage);
            }
        };
    }

    /**
     * 키보드 이벤트 리스너 설정
     */
    setupKeyboardListeners() {
        document.addEventListener('keydown', (e) => {
            this.handleGlobalKeyboard(e);
        });
    }

    /**
     * 전역 키보드 핸들러
     */
    handleGlobalKeyboard(e) {
        switch (e.key) {
            case 'Escape':
                this.handleEscape();
                break;
            case 'Tab':
                this.handleTabNavigation(e);
                break;
            case 'ArrowRight':
            case 'ArrowLeft':
            case 'ArrowUp':
            case 'ArrowDown':
                this.handleArrowNavigation(e);
                break;
        }
    }

    /**
     * ESC 키 핸들러
     */
    handleEscape() {
        // 모달이나 팝업 닫기
        const openModals = document.querySelectorAll('.dyss-modal--open');
        openModals.forEach(modal => {
            const closeButton = modal.querySelector('[aria-label*="닫기"], [data-dismiss="modal"]');
            if (closeButton) {
                closeButton.click();
            }
        });

        // 현재 포커스된 요소가 차트인 경우 포커스 해제
        const activeElement = document.activeElement;
        if (activeElement && activeElement.classList.contains('dyss-chart')) {
            activeElement.blur();
        }

        AccessibilityHelper.announceChange('모든 팝업이 닫혔습니다.');
    }

    /**
     * Tab 내비게이션 관리
     */
    handleTabNavigation(e) {
        const focusableElements = this.getFocusableElements();

        if (e.shiftKey) {
            // Shift + Tab (역방향)
            this.currentFocusIndex = this.currentFocusIndex > 0
                ? this.currentFocusIndex - 1
                : focusableElements.length - 1;
        } else {
            // Tab (순방향)
            this.currentFocusIndex = this.currentFocusIndex < focusableElements.length - 1
                ? this.currentFocusIndex + 1
                : 0;
        }

        const targetElement = focusableElements[this.currentFocusIndex];
        if (targetElement) {
            e.preventDefault();
            targetElement.focus();
        }
    }

    /**
     * 화살표 키 내비게이션
     */
    handleArrowNavigation(e) {
        const activeElement = document.activeElement;

        // 차트 내부 내비게이션
        if (activeElement && activeElement.classList.contains('dyss-chart')) {
            e.preventDefault();

            const chart = activeElement;
            const chartRect = chart.getBoundingClientRect();
            const stepSize = 20; // 이동 스텝 크기

            let newX = 0, newY = 0;

            switch (e.key) {
                case 'ArrowRight':
                    newX = stepSize;
                    break;
                case 'ArrowLeft':
                    newX = -stepSize;
                    break;
                case 'ArrowUp':
                    newY = -stepSize;
                    break;
                case 'ArrowDown':
                    newY = stepSize;
                    break;
            }

            // 차트 내부 좌표로 변환
            const rect = chart.getBoundingClientRect();
            const chartX = Math.max(0, Math.min(rect.width, e.clientX - rect.left + newX));
            const chartY = Math.max(0, Math.min(rect.height, e.clientY - rect.top + newY));

            // 차트의 onArrowMove 이벤트 호출
            if (chart.onArrowMove) {
                chart.onArrowMove({ x: chartX, y: chartY });
            }
        }
    }

    /**
     * 포커스 가능한 요소들 가져오기
     */
    getFocusableElements() {
        return Array.from(document.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), .dyss-chart'
        )).filter(el => {
            return el.offsetParent !== null && !el.disabled && !el.hasAttribute('aria-hidden');
        });
    }

    /**
     * 포커스 관리 설정
     */
    setupFocusManagement() {
        // 포커스 트랩 설정
        document.addEventListener('focusin', (e) => {
            this.handleFocusIn(e);
        });

        // 차트 포커스 설정
        this.setupChartFocus();
    }

    /**
     * 포커스 인 이벤트 핸들러
     */
    handleFocusIn(e) {
        const focusableElements = this.getFocusableElements();
        this.currentFocusIndex = focusableElements.indexOf(e.target);
    }

    /**
     * 차트 포커스 설정
     */
    setupChartFocus() {
        const charts = document.querySelectorAll('.dyss-chart');

        charts.forEach(chart => {
            // 포커스 이벤트
            chart.addEventListener('focus', () => {
                chart.classList.add('dyss-chart--focused');
                AccessibilityHelper.announceChange(
                    `${chart.getAttribute('aria-label')}에 포커스됨. 화살표 키로 탐색하세요.`
                );
            });

            chart.addEventListener('blur', () => {
                chart.classList.remove('dyss-chart--focused');
            });

            // 키보드 이벤트
            chart.addEventListener('keydown', (e) => {
                switch (e.key) {
                    case 'Enter':
                        this.handleChartActivation(chart);
                        break;
                    case ' ':
                        e.preventDefault();
                        this.handleChartActivation(chart);
                        break;
                }
            });
        });
    }

    /**
     * 차트 활성화 핸들러
     */
    handleChartActivation(chart) {
        const chartType = chart.id.replace('dyss-', '').replace('-chart', '');
        AccessibilityHelper.announceChange(`${chartType} 차트가 활성화되었습니다.`);

        // 차트의 onActivate 이벤트 호출
        if (chart.onActivate) {
            chart.onActivate();
        }
    }

    /**
     * 툴팁 접근성 설정
     */
    static setupTooltipAccessibility(tooltipElement) {
        if (!tooltipElement) return;

        tooltipElement.setAttribute('role', 'tooltip');
        tooltipElement.setAttribute('aria-hidden', 'true');

        // 툴팁 표시 시 aria-hidden을 false로 변경
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    const isVisible = tooltipElement.style.opacity !== '0';
                    tooltipElement.setAttribute('aria-hidden', !isVisible);
                }
            });
        });

        observer.observe(tooltipElement, { attributes: true });
    }

    /**
     * 데이터 테이블 접근성 설정
     */
    static setupDataTableAccessibility(tableElement, headers, data) {
        if (!tableElement) return;

        tableElement.setAttribute('role', 'table');
        tableElement.setAttribute('aria-label', '데이터 테이블');
        tableElement.setAttribute('aria-rowcount', data.length + 1);
        tableElement.setAttribute('aria-colcount', headers.length);

        // 헤더 행
        const headerRow = document.createElement('div');
        headerRow.setAttribute('role', 'row');
        headerRow.className = 'dyss-table-header';

        headers.forEach((header, index) => {
            const headerCell = document.createElement('div');
            headerCell.setAttribute('role', 'columnheader');
            headerCell.setAttribute('aria-colindex', index + 1);
            headerCell.textContent = header;
            headerCell.className = 'dyss-table-header-cell';
            headerRow.appendChild(headerCell);
        });

        tableElement.appendChild(headerRow);

        // 데이터 행들
        data.forEach((row, rowIndex) => {
            const dataRow = document.createElement('div');
            dataRow.setAttribute('role', 'row');
            dataRow.setAttribute('aria-rowindex', rowIndex + 2);
            dataRow.className = 'dyss-table-row';

            row.forEach((cell, cellIndex) => {
                const dataCell = document.createElement('div');
                dataCell.setAttribute('role', 'gridcell');
                dataCell.setAttribute('aria-colindex', cellIndex + 1);
                dataCell.textContent = cell;
                dataCell.className = 'dyss-table-cell';
                dataRow.appendChild(dataCell);
            });

            tableElement.appendChild(dataRow);
        });
    }

    /**
     * 폼 접근성 설정
     */
    static setupFormAccessibility(formElement) {
        if (!formElement) return;

        // 필수 필드 표시
        const requiredFields = formElement.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.setAttribute('aria-required', 'true');

            // 레이블에 필수 표시 추가
            const label = formElement.querySelector(`label[for="${field.id}"]`);
            if (label && !label.textContent.includes('*')) {
                label.innerHTML += ' <span aria-label="필수">*</span>';
            }
        });

        // 에러 메시지 연결
        const errorElements = formElement.querySelectorAll('.dyss-form-error');
        errorElements.forEach(error => {
            const fieldId = error.getAttribute('data-field-id');
            if (fieldId) {
                const field = document.getElementById(fieldId);
                if (field) {
                    field.setAttribute('aria-describedby', error.id);
                    field.setAttribute('aria-invalid', 'true');
                }
            }
        });
    }

    /**
     * 진행률 바 접근성 설정
     */
    static setupProgressAccessibility(progressElement, label, value, max = 100) {
        if (!progressElement) return;

        progressElement.setAttribute('role', 'progressbar');
        progressElement.setAttribute('aria-label', label);
        progressElement.setAttribute('aria-valuenow', value);
        progressElement.setAttribute('aria-valuemin', '0');
        progressElement.setAttribute('aria-valuemax', max.toString());
        progressElement.setAttribute('aria-valuetext', `${value}점`);

        // 값 변경 시 업데이트
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    const newValue = parseInt(progressElement.style.getPropertyValue('--progress') || '0');
                    progressElement.setAttribute('aria-valuenow', newValue);
                    progressElement.setAttribute('aria-valuetext', `${newValue}%`);
                }
            });
        });

        observer.observe(progressElement, { attributes: true });
    }

    /**
     * 고대비 모드 감지 및 적용
     */
    static detectHighContrast() {
        if (window.matchMedia && window.matchMedia('(prefers-contrast: high)').matches) {
            document.body.classList.add('dyss-high-contrast');
            AccessibilityHelper.announceChange('고대비 모드가 감지되어 적용되었습니다.');
        }
    }

    /**
     * 움직임 감소 모드 감지
     */
    static detectReducedMotion() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('dyss-reduced-motion');

            // 모든 애니메이션 비활성화
            const style = document.createElement('style');
            style.textContent = `
                .dyss-reduced-motion *,
                .dyss-reduced-motion *::before,
                .dyss-reduced-motion *::after {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                    scroll-behavior: auto !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * 색상 대비 검사
     */
    static checkColorContrast(foreground, background) {
        // 간단한 색상 대비 계산 (실제로는 더 복잡한 알고리즘 사용 권장)
        const getLuminance = (color) => {
            // HEX 색상을 RGB로 변환 후 휘도 계산
            const rgb = parseInt(color.slice(1), 16);
            const r = (rgb >> 16) & 0xff;
            const g = (rgb >>  8) & 0xff;
            const b = (rgb >>  0) & 0xff;

            const rsRGB = r / 255;
            const gsRGB = g / 255;
            const bsRGB = b / 255;

            const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
            const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
            const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

            return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
        };

        const l1 = getLuminance(foreground);
        const l2 = getLuminance(background);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

        return {
            ratio,
            AA: ratio >= 4.5,
            AAA: ratio >= 7,
            AALarge: ratio >= 3,
            AAALarge: ratio >= 4.5
        };
    }

    /**
     * 접근성 초기화 (앱 시작 시 호출)
     */
    static initialize() {
        // 컴포넌트 인스턴스 생성은 한 번만
        if (window.dyssAccessibilityHelper) return;

        window.dyssAccessibilityHelper = new AccessibilityHelper();

        // 고대비 및 움직임 감소 모드 감지
        AccessibilityHelper.detectHighContrast();
        AccessibilityHelper.detectReducedMotion();

        // 미디어 쿼리 리스너 설정
        if (window.matchMedia) {
            window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
                if (e.matches) {
                    document.body.classList.add('dyss-high-contrast');
                } else {
                    document.body.classList.remove('dyss-high-contrast');
                }
            });

            window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
                if (e.matches) {
                    document.body.classList.add('dyss-reduced-motion');
                } else {
                    document.body.classList.remove('dyss-reduced-motion');
                }
            });
        }

        AccessibilityHelper.announceChange('DYSS 접근성 시스템이 초기화되었습니다.');
    }
}

// 전역 초기화
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        AccessibilityHelper.initialize();
    });
}

export default AccessibilityHelper;
