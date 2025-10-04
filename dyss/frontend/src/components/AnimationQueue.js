/**
 * AnimationQueue 클래스
 * 프레임 기반 애니메이션 실행 및 우선순위 관리
 */
class AnimationQueue {
    constructor() {
        this.animationQueue = [];
        this.isProcessing = false;
        this.currentFrame = 0;
        this.lastFrameTime = 0;

        // 우선순위 설정
        this.priorityLevels = {
            critical: 0,    // 즉시 실행 (사용자 인터랙션)
            high: 1,        // 높은 우선순위 (전환 효과)
            normal: 2,      // 일반 우선순위 (데이터 업데이트)
            low: 3          // 낮은 우선순위 (배경 효과)
        };

        // 프레임 제한 설정
        this.maxFrameTime = 1000 / 60; // 60fps
        this.maxAnimationsPerFrame = 10;

        // 성능 모니터링
        this.performanceStats = {
            totalAnimations: 0,
            completedAnimations: 0,
            averageFrameTime: 0,
            droppedFrames: 0
        };

        this.init();
    }

    /**
     * 초기화
     */
    init() {
        this.startAnimationLoop();

        // 페이지 숨김/표시 상태 감지
        this.setupVisibilityDetection();

        // 메모리 관리
        this.setupMemoryManagement();
    }

    /**
     * 애니메이션 루프 시작
     */
    startAnimationLoop() {
        const animate = (currentTime) => {
            // 프레임 시간 계산
            const deltaTime = currentTime - this.lastFrameTime;

            // 프레임 드랍 감지
            if (deltaTime > this.maxFrameTime * 1.5) {
                this.performanceStats.droppedFrames++;
            }

            this.currentFrame++;
            this.lastFrameTime = currentTime;

            // 애니메이션 처리
            this.processAnimationQueue(currentTime);

            // 다음 프레임 요청
            requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
    }

    /**
     * 애니메이션 큐 처리
     */
    processAnimationQueue(currentTime) {
        if (this.animationQueue.length === 0 || this.isProcessing) return;

        this.isProcessing = true;

        // 페이지가 숨겨져 있으면 처리하지 않음
        if (document.hidden) {
            this.isProcessing = false;
            return;
        }

        // 우선순위별로 정렬
        const sortedQueue = this.sortAnimationsByPriority();

        let processedCount = 0;
        const frameStartTime = performance.now();

        // 각 애니메이션 처리
        for (let i = 0; i < sortedQueue.length && processedCount < this.maxAnimationsPerFrame; i++) {
            const animation = sortedQueue[i];

            if (this.shouldProcessAnimation(animation, currentTime)) {
                this.executeAnimation(animation, currentTime);
                processedCount++;
            }
        }

        // 프레임 시간 업데이트
        const frameTime = performance.now() - frameStartTime;
        this.updatePerformanceStats(frameTime);

        this.isProcessing = false;
    }

    /**
     * 우선순위별 정렬
     */
    sortAnimationsByPriority() {
        return this.animationQueue.sort((a, b) => {
            // 우선순위 비교
            if (a.priority !== b.priority) {
                return a.priority - b.priority;
            }

            // 우선순위가 같으면 추가 시간으로 정렬
            return a.addedTime - b.addedTime;
        });
    }

    /**
     * 애니메이션 처리 여부 결정
     */
    shouldProcessAnimation(animation, currentTime) {
        // 시작 시간이 아직 되지 않음
        if (animation.startTime && currentTime < animation.startTime) {
            return false;
        }

        // 최대 실행 시간 초과
        if (animation.maxDuration && currentTime - animation.startTime > animation.maxDuration) {
            this.removeAnimation(animation.id);
            return false;
        }

        // 반복 제한 초과
        if (animation.maxIterations && animation.currentIteration >= animation.maxIterations) {
            this.removeAnimation(animation.id);
            return false;
        }

        return true;
    }

    /**
     * 애니메이션 실행
     */
    executeAnimation(animation, currentTime) {
        try {
            // 애니메이션 함수 호출
            const shouldContinue = animation.animationFunction(currentTime, animation);

            if (shouldContinue === false) {
                // 애니메이션 완료
                this.completeAnimation(animation.id);
            } else {
                // 다음 반복을 위해 반복 횟수 증가
                animation.currentIteration++;
            }

            this.performanceStats.totalAnimations++;

        } catch (error) {
            console.error('Animation execution error:', error);
            this.removeAnimation(animation.id);
        }
    }

    /**
     * 애니메이션 추가
     */
    addAnimation(animationFunction, options = {}) {
        const animation = {
            id: this.generateAnimationId(),
            animationFunction,
            priority: options.priority || this.priorityLevels.normal,
            startTime: options.startTime || performance.now(),
            maxDuration: options.maxDuration || 5000, // 기본 5초 제한
            maxIterations: options.maxIterations || Infinity,
            currentIteration: 0,
            addedTime: performance.now(),
            metadata: options.metadata || {}
        };

        this.animationQueue.push(animation);

        // 즉시 처리 가능한 경우
        if (options.immediate) {
            this.processAnimationQueue(performance.now());
        }

        return animation.id;
    }

    /**
     * 우선순위별 애니메이션 추가 메서드
     */
    addCriticalAnimation(animationFunction, options = {}) {
        return this.addAnimation(animationFunction, {
            ...options,
            priority: this.priorityLevels.critical
        });
    }

    addHighPriorityAnimation(animationFunction, options = {}) {
        return this.addAnimation(animationFunction, {
            ...options,
            priority: this.priorityLevels.high
        });
    }

    addNormalAnimation(animationFunction, options = {}) {
        return this.addAnimation(animationFunction, {
            ...options,
            priority: this.priorityLevels.normal
        });
    }

    addLowPriorityAnimation(animationFunction, options = {}) {
        return this.addAnimation(animationFunction, {
            ...options,
            priority: this.priorityLevels.low
        });
    }

    /**
     * 애니메이션 제거
     */
    removeAnimation(animationId) {
        const index = this.animationQueue.findIndex(anim => anim.id === animationId);
        if (index > -1) {
            this.animationQueue.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * 애니메이션 완료 처리
     */
    completeAnimation(animationId) {
        this.removeAnimation(animationId);
        this.performanceStats.completedAnimations++;
    }

    /**
     * 모든 애니메이션 제거
     */
    clearAllAnimations() {
        this.animationQueue = [];
        this.performanceStats.totalAnimations = 0;
        this.performanceStats.completedAnimations = 0;
    }

    /**
     * 우선순위별 애니메이션 제거
     */
    clearAnimationsByPriority(priority) {
        this.animationQueue = this.animationQueue.filter(anim => anim.priority !== priority);
    }

    /**
     * 특정 요소의 모든 애니메이션 제거
     */
    clearAnimationsByElement(element) {
        this.animationQueue = this.animationQueue.filter(anim =>
            !anim.metadata.element || anim.metadata.element !== element
        );
    }

    /**
     * 애니메이션 ID 생성
     */
    generateAnimationId() {
        return `anim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 페이지 표시 상태 감지 설정
     */
    setupVisibilityDetection() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // 페이지가 숨겨지면 애니메이션 일시정지
                this.pauseAllAnimations();
            } else {
                // 페이지가 표시되면 애니메이션 재개
                this.resumeAllAnimations();
            }
        });
    }

    /**
     * 메모리 관리 설정
     */
    setupMemoryManagement() {
        // 주기적으로 오래된 애니메이션 정리
        setInterval(() => {
            this.cleanupOldAnimations();
        }, 30000); // 30초마다

        // 메모리 사용량 모니터링
        if ('memory' in performance) {
            setInterval(() => {
                this.monitorMemoryUsage();
            }, 10000); // 10초마다
        }
    }

    /**
     * 모든 애니메이션 일시정지
     */
    pauseAllAnimations() {
        this.animationQueue.forEach(animation => {
            animation.isPaused = true;
        });
    }

    /**
     * 모든 애니메이션 재개
     */
    resumeAllAnimations() {
        this.animationQueue.forEach(animation => {
            animation.isPaused = false;
        });
    }

    /**
     * 오래된 애니메이션 정리
     */
    cleanupOldAnimations() {
        const now = performance.now();
        const maxAge = 60000; // 1분

        this.animationQueue = this.animationQueue.filter(animation => {
            const age = now - animation.addedTime;
            return age < maxAge;
        });
    }

    /**
     * 메모리 사용량 모니터링
     */
    monitorMemoryUsage() {
        if ('memory' in performance) {
            const memoryInfo = performance.memory;
            const usageRatio = memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit;

            // 메모리 사용량이 80%를 초과하면 정리
            if (usageRatio > 0.8) {
                this.performMemoryCleanup();
            }
        }
    }

    /**
     * 메모리 정리 실행
     */
    performMemoryCleanup() {
        // 낮은 우선순위 애니메이션 제거
        this.clearAnimationsByPriority(this.priorityLevels.low);

        // 오래된 애니메이션 제거
        this.cleanupOldAnimations();

        // 이벤트 리스너 정리
        this.cleanupEventListeners();

        console.log('🧹 메모리 정리 완료');
    }

    /**
     * 이벤트 리스너 정리
     */
    cleanupEventListeners() {
        // 사용하지 않는 이벤트 리스너 제거 로직
        // 실제 구현에서는 WeakMap 등을 사용하여 정리
    }

    /**
     * 성능 통계 업데이트
     */
    updatePerformanceStats(frameTime) {
        // 평균 프레임 시간 계산 (단순 이동 평균)
        this.performanceStats.averageFrameTime =
            (this.performanceStats.averageFrameTime * 0.9) + (frameTime * 0.1);
    }

    /**
     * 애니메이션 대기열에 추가 (편의 메서드)
     */
    enqueueAnimation(animationFunction, options = {}) {
        return this.addAnimation(animationFunction, options);
    }

    /**
     * 배치 애니메이션 추가
     */
    addBatchAnimations(animations) {
        const ids = animations.map(({ animationFunction, options }) =>
            this.addAnimation(animationFunction, options)
        );

        return ids;
    }

    /**
     * 체인 애니메이션 추가
     */
    addChainAnimations(animations, staggerDelay = 100) {
        animations.forEach(({ animationFunction, options }, index) => {
            setTimeout(() => {
                this.addAnimation(animationFunction, {
                    ...options,
                    startTime: performance.now() + (index * staggerDelay)
                });
            }, index * staggerDelay);
        });
    }

    /**
     * 병렬 애니메이션 추가
     */
    addParallelAnimations(animations) {
        return animations.map(({ animationFunction, options }) =>
            this.addAnimation(animationFunction, options)
        );
    }

    /**
     * 애니메이션 상태 확인
     */
    getAnimationStatus(animationId) {
        const animation = this.animationQueue.find(anim => anim.id === animationId);
        return animation ? {
            isActive: true,
            priority: animation.priority,
            currentIteration: animation.currentIteration,
            age: performance.now() - animation.addedTime
        } : null;
    }

    /**
     * 큐 상태 확인
     */
    getQueueStatus() {
        const status = {
            totalAnimations: this.animationQueue.length,
            activeAnimations: 0,
            priorityBreakdown: {},
            performance: { ...this.performanceStats }
        };

        // 우선순위별 개수 계산
        this.animationQueue.forEach(animation => {
            status.activeAnimations++;
            const priorityName = Object.keys(this.priorityLevels).find(
                key => this.priorityLevels[key] === animation.priority
            );
            status.priorityBreakdown[priorityName] = (status.priorityBreakdown[priorityName] || 0) + 1;
        });

        return status;
    }

    /**
     * 디버그 정보 출력
     */
    printDebugInfo() {
        const status = this.getQueueStatus();
        console.group('🎬 AnimationQueue Debug Info');
        console.log('Queue Status:', status);
        console.log('Active Animations:', this.animationQueue.length);
        console.log('Performance Stats:', this.performanceStats);
        console.groupEnd();
    }

    /**
     * 애니메이션 큐 초기화
     */
    static initialize() {
        if (window.dyssAnimationQueue) return;

        window.dyssAnimationQueue = new AnimationQueue();

        // 개발 모드에서 디버그 정보 출력
        if (process.env.NODE_ENV === 'development') {
            // 5초마다 디버그 정보 출력
            setInterval(() => {
                window.dyssAnimationQueue.printDebugInfo();
            }, 5000);
        }

        console.log('🎬 AnimationQueue 초기화 완료');
    }

    /**
     * 유틸리티 애니메이션 함수들
     */
    static getAnimationPresets() {
        return {
            // 페이드 인/아웃
            fadeIn: (element, duration = 300) => ({
                animationFunction: (currentTime, animation) => {
                    const elapsed = currentTime - animation.startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    element.style.opacity = progress;
                    return progress < 1;
                }
            }),

            fadeOut: (element, duration = 300) => ({
                animationFunction: (currentTime, animation) => {
                    const elapsed = currentTime - animation.startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    element.style.opacity = 1 - progress;
                    return progress < 1;
                }
            }),

            // 슬라이드
            slideIn: (element, direction = 'left', distance = 100, duration = 400) => ({
                animationFunction: (currentTime, animation) => {
                    const elapsed = currentTime - animation.startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    let transform = '';
                    switch (direction) {
                        case 'left':
                            transform = `translateX(${(1 - progress) * distance}px)`;
                            break;
                        case 'right':
                            transform = `translateX(${(progress - 1) * distance}px)`;
                            break;
                        case 'up':
                            transform = `translateY(${(1 - progress) * distance}px)`;
                            break;
                        case 'down':
                            transform = `translateY(${(progress - 1) * distance}px)`;
                            break;
                    }

                    element.style.transform = transform;
                    element.style.opacity = progress;
                    return progress < 1;
                }
            }),

            // 바운스 효과
            bounce: (element, duration = 600) => ({
                animationFunction: (currentTime, animation) => {
                    const elapsed = currentTime - animation.startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    // easeOutBounce 함수
                    const bounceProgress = (() => {
                        const n1 = 7.5625;
                        const d1 = 2.75;

                        if (progress < 1 / d1) {
                            return n1 * progress * progress;
                        } else if (progress < 2 / d1) {
                            const p = progress - 1.5 / d1;
                            return n1 * p * p + 0.75;
                        } else if (progress < 2.5 / d1) {
                            const p = progress - 2.25 / d1;
                            return n1 * p * p + 0.9375;
                        } else {
                            const p = progress - 2.625 / d1;
                            return n1 * p * p + 0.984375;
                        }
                    })();

                    element.style.transform = `translateY(${(1 - bounceProgress) * 50}px)`;
                    return progress < 1;
                }
            }),

            // 회전
            rotate: (element, angle = 360, duration = 1000) => ({
                animationFunction: (currentTime, animation) => {
                    const elapsed = currentTime - animation.startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    element.style.transform = `rotate(${progress * angle}deg)`;
                    return progress < 1;
                }
            }),

            // 색상 변경
            colorTransition: (element, fromColor, toColor, duration = 500) => ({
                animationFunction: (currentTime, animation) => {
                    const elapsed = currentTime - animation.startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    // 색상 보간
                    const interpolatedColor = this.interpolateColor(fromColor, toColor, progress);
                    element.style.backgroundColor = interpolatedColor;
                    return progress < 1;
                }
            })
        };
    }

    /**
     * 색상 보간
     */
    interpolateColor(fromColor, toColor, progress) {
        const from = this.hexToRgb(fromColor);
        const to = this.hexToRgb(toColor);

        const r = Math.round(from.r + (to.r - from.r) * progress);
        const g = Math.round(from.g + (to.g - from.g) * progress);
        const b = Math.round(from.b + (to.b - from.b) * progress);

        return `rgb(${r}, ${g}, ${b})`;
    }

    /**
     * HEX 색상을 RGB로 변환
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
}

/**
 * 전역 초기화
 */
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        AnimationQueue.initialize();
    });
}

export default AnimationQueue;
