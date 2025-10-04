/**
 * TransitionManager 클래스
 * 300ms 시작 → 800ms 완료 애니메이션 관리
 * cubic-bezier(0.4, 0, 0.2, 1) easing 사용
 */
class TransitionManager {
    constructor() {
        this.activeTransitions = new Map();
        this.transitionQueue = [];
        this.isProcessing = false;

        // 기본 설정
        this.defaultConfig = {
            startDelay: 300,    // 시작 지연 (ms)
            duration: 800,      // 전체 지속 시간 (ms)
            easing: [0.4, 0, 0.2, 1], // cubic-bezier
            interruptible: true // 인터럽트 가능 여부
        };

        // 성능 최적화를 위한 설정
        this.frameRate = 60;
        this.frameInterval = 1000 / this.frameRate;
    }

    /**
     * 전환 애니메이션 시작
     */
    startTransition(element, options = {}) {
        const config = { ...this.defaultConfig, ...options };
        const transitionId = this.generateTransitionId(element);

        // 기존 전환 중단 확인
        if (this.activeTransitions.has(transitionId) && !config.interruptible) {
            return Promise.resolve();
        }

        // 활성 전환 등록
        this.activeTransitions.set(transitionId, {
            element,
            config,
            startTime: null,
            currentFrame: 0,
            isActive: true
        });

        return new Promise((resolve) => {
            this.executeTransition(transitionId, resolve);
        });
    }

    /**
     * 전환 실행
     */
    async executeTransition(transitionId, resolve) {
        const transition = this.activeTransitions.get(transitionId);
        if (!transition || !transition.isActive) {
            resolve();
            return;
        }

        const { element, config } = transition;

        // 시작 지연
        await this.delay(config.startDelay);

        if (!transition.isActive) {
            resolve();
            return;
        }

        // 전환 시작 시간 기록
        transition.startTime = performance.now();

        // 애니메이션 프레임 실행
        const animate = (currentTime) => {
            if (!transition.isActive) {
                resolve();
                return;
            }

            const elapsed = currentTime - transition.startTime;
            const progress = Math.min(elapsed / config.duration, 1);

            // cubic-bezier easing 적용
            const easedProgress = this.applyEasing(progress, config.easing);

            // 전환 효과 적용
            this.applyTransitionEffect(element, easedProgress, config);

            if (progress < 1) {
                // 다음 프레임 요청
                setTimeout(() => {
                    requestAnimationFrame(animate);
                }, this.frameInterval);
            } else {
                // 전환 완료
                this.completeTransition(transitionId);
                resolve();
            }
        };

        // 첫 프레임 시작
        requestAnimationFrame(animate);
    }

    /**
     * cubic-bezier easing 적용
     */
    applyEasing(t, easing) {
        const [x1, y1, x2, y2] = easing;

        // cubic-bezier 곡선 계산
        const u = 1 - t;
        const u2 = u * u;
        const u3 = u2 * u;
        const t2 = t * t;
        const t3 = t2 * t;

        return u3 * 0 + 3 * u2 * t * y1 + 3 * u * t2 * y2 + t3 * 1;
    }

    /**
     * 전환 효과 적용
     */
    applyTransitionEffect(element, progress, config) {
        const effect = config.effect || 'fade';

        switch (effect) {
            case 'fade':
                this.applyFadeEffect(element, progress, config);
                break;
            case 'slide':
                this.applySlideEffect(element, progress, config);
                break;
            case 'scale':
                this.applyScaleEffect(element, progress, config);
                break;
            case 'morph':
                this.applyMorphEffect(element, progress, config);
                break;
            default:
                this.applyCustomEffect(element, progress, config);
        }

        // 진행률 콜백 호출
        if (config.onProgress) {
            config.onProgress(progress, element);
        }
    }

    /**
     * 페이드 효과
     */
    applyFadeEffect(element, progress, config) {
        const opacity = config.direction === 'out' ? 1 - progress : progress;
        element.style.opacity = opacity;

        // 트랜지션 CSS 속성 설정
        element.style.transition = `opacity ${config.duration}ms cubic-bezier(${config.easing.join(', ')})`;
    }

    /**
     * 슬라이드 효과
     */
    applySlideEffect(element, progress, config) {
        const direction = config.direction || 'up';
        const distance = config.distance || 50;

        let transform = '';
        const easedProgress = this.applyEasing(progress, config.easing);

        switch (direction) {
            case 'up':
                transform = `translateY(${(1 - easedProgress) * distance}px)`;
                break;
            case 'down':
                transform = `translateY(${(easedProgress - 1) * distance}px)`;
                break;
            case 'left':
                transform = `translateX(${(1 - easedProgress) * distance}px)`;
                break;
            case 'right':
                transform = `translateX(${(easedProgress - 1) * distance}px)`;
                break;
        }

        element.style.transform = transform;
        element.style.transition = `transform ${config.duration}ms cubic-bezier(${config.easing.join(', ')})`;
    }

    /**
     * 스케일 효과
     */
    applyScaleEffect(element, progress, config) {
        const scale = config.direction === 'out' ? 1 - progress * 0.1 : 0.9 + progress * 0.1;
        const easedProgress = this.applyEasing(progress, config.easing);

        element.style.transform = `scale(${scale})`;
        element.style.transition = `transform ${config.duration}ms cubic-bezier(${config.easing.join(', ')})`;
    }

    /**
     * 모프 효과 (차트 전환용)
     */
    applyMorphEffect(element, progress, config) {
        const easedProgress = this.applyEasing(progress, config.easing);

        // 불투명도 변경
        const opacity = config.direction === 'out' ? 1 - easedProgress : easedProgress;
        element.style.opacity = opacity;

        // 약간의 스케일 효과
        const scale = 0.95 + easedProgress * 0.05;
        element.style.transform = `scale(${scale})`;

        // 트랜지션 설정
        element.style.transition = `
            opacity ${config.duration}ms cubic-bezier(${config.easing.join(', ')}),
            transform ${config.duration}ms cubic-bezier(${config.easing.join(', ')})
        `;
    }

    /**
     * 커스텀 효과
     */
    applyCustomEffect(element, progress, config) {
        if (config.customEffect && typeof config.customEffect === 'function') {
            config.customEffect(element, progress, config);
        }
    }

    /**
     * 전환 완료 처리
     */
    completeTransition(transitionId) {
        const transition = this.activeTransitions.get(transitionId);
        if (transition) {
            transition.isActive = false;

            // 완료 콜백 호출
            if (transition.config.onComplete) {
                transition.config.onComplete(transition.element);
            }
        }

        // 활성 전환 목록에서 제거
        this.activeTransitions.delete(transitionId);

        // 큐에 대기 중인 전환 처리
        this.processQueue();
    }

    /**
     * 전환 중단
     */
    stopTransition(element, immediate = false) {
        const transitionId = this.generateTransitionId(element);
        const transition = this.activeTransitions.get(transitionId);

        if (transition) {
            transition.isActive = false;

            if (immediate) {
                // 즉시 완료
                this.applyTransitionEffect(element, 1, transition.config);

                if (transition.config.onComplete) {
                    transition.config.onComplete(element);
                }
            }

            this.activeTransitions.delete(transitionId);
        }
    }

    /**
     * 모든 활성 전환 중단
     */
    stopAllTransitions(immediate = false) {
        const transitionIds = Array.from(this.activeTransitions.keys());

        transitionIds.forEach(id => {
            const transition = this.activeTransitions.get(id);
            if (transition) {
                this.stopTransition(transition.element, immediate);
            }
        });
    }

    /**
     * 전환 ID 생성
     */
    generateTransitionId(element) {
        return `transition_${element.id || element.className || Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 지연 함수
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 큐 처리
     */
    processQueue() {
        if (this.isProcessing || this.transitionQueue.length === 0) return;

        this.isProcessing = true;

        while (this.transitionQueue.length > 0) {
            const { element, options, resolve } = this.transitionQueue.shift();

            // 이미 활성 전환인지 확인
            const transitionId = this.generateTransitionId(element);
            if (this.activeTransitions.has(transitionId)) {
                continue;
            }

            // 새 전환 시작
            this.executeTransition(transitionId, resolve);
        }

        this.isProcessing = false;
    }

    /**
     * 큐에 전환 추가
     */
    queueTransition(element, options = {}) {
        return new Promise((resolve) => {
            this.transitionQueue.push({ element, options, resolve });
            this.processQueue();
        });
    }

    /**
     * 배치 전환 실행
     */
    async executeBatch(transitions) {
        const promises = transitions.map(({ element, options }) =>
            this.startTransition(element, options)
        );

        return Promise.all(promises);
    }

    /**
     * 전환 체이닝
     */
    async chainTransitions(transitions) {
        for (const { element, options } of transitions) {
            await this.startTransition(element, options);
        }
    }

    /**
     * 병렬 전환 실행
     */
    async executeParallel(transitions) {
        const promises = transitions.map(({ element, options }) =>
            this.startTransition(element, options)
        );

        return Promise.all(promises);
    }

    /**
     * 전환 상태 확인
     */
    isTransitionActive(element) {
        const transitionId = this.generateTransitionId(element);
        return this.activeTransitions.has(transitionId);
    }

    /**
     * 활성 전환 수 확인
     */
    getActiveTransitionCount() {
        return this.activeTransitions.size;
    }

    /**
     * 전환 관리자 초기화
     */
    static initialize() {
        if (window.dyssTransitionManager) return;

        window.dyssTransitionManager = new TransitionManager();

        // 페이지 언로드 시 정리
        window.addEventListener('beforeunload', () => {
            if (window.dyssTransitionManager) {
                window.dyssTransitionManager.stopAllTransitions(true);
            }
        });

        console.log('🎨 TransitionManager 초기화 완료');
    }

    /**
     * 전환 프리셋
     */
    static getTransitionPresets() {
        return {
            // 차트 전환 (Radar → Sunburst)
            chartTransition: {
                effect: 'morph',
                startDelay: 300,
                duration: 800,
                easing: [0.4, 0, 0.2, 1]
            },

            // 카드 호버 효과
            cardHover: {
                effect: 'scale',
                duration: 200,
                easing: [0.4, 0, 0.2, 1]
            },

            // 버튼 클릭 효과
            buttonPress: {
                effect: 'scale',
                direction: 'out',
                duration: 150,
                easing: [0.4, 0, 0.2, 1]
            },

            // 페이지 전환
            pageTransition: {
                effect: 'slide',
                direction: 'left',
                distance: 30,
                duration: 600,
                easing: [0.4, 0, 0.2, 1]
            },

            // 모달 나타남
            modalEnter: {
                effect: 'scale',
                duration: 300,
                easing: [0.4, 0, 0.2, 1],
                customEffect: (element, progress, config) => {
                    const easedProgress = TransitionManager.prototype.applyEasing(progress, config.easing);
                    const opacity = easedProgress;
                    const scale = 0.8 + easedProgress * 0.2;

                    element.style.opacity = opacity;
                    element.style.transform = `scale(${scale})`;
                }
            },

            // 로딩 상태
            loadingPulse: {
                duration: 1500,
                easing: [0.4, 0, 0.2, 1],
                customEffect: (element, progress, config) => {
                    const easedProgress = TransitionManager.prototype.applyEasing(progress, config.easing);
                    const opacity = 0.5 + Math.sin(easedProgress * Math.PI * 2) * 0.5;

                    element.style.opacity = opacity;
                }
            }
        };
    }

    /**
     * 전환 효과 미리보기
     */
    previewTransition(element, effectType, duration = 1000) {
        const originalStyle = {
            transition: element.style.transition,
            transform: element.style.transform,
            opacity: element.style.opacity
        };

        // 효과 적용
        this.applyTransitionEffect(element, 0, { effect: effectType, duration });

        // 잠시 후 원래 상태로 복원
        setTimeout(() => {
            Object.assign(element.style, originalStyle);
        }, 100);

        // 실제 효과 실행
        setTimeout(() => {
            this.startTransition(element, { effect: effectType, duration });
        }, 200);
    }
}

/**
 * 전역 초기화
 */
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        TransitionManager.initialize();
    });
}

export default TransitionManager;
