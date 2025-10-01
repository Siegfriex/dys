// dys - Dys is your style - 고급 애니메이션 시스템

class DysAnimations {
    constructor() {
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.observers = new Map();
        this.animationQueue = [];
        this.init();
    }

    init() {
        this.setupScrollAnimations();
        this.setupParallaxEffects();
        this.setupHoverAnimations();
        this.setupLoadingAnimations();
        this.setupTextAnimations();
        this.setupParticleEffects();
        
        // 리사이즈 시 애니메이션 재계산
        window.addEventListener('resize', () => {
            this.recalculateAnimations();
        });
    }

    // ========================================
    // 스크롤 기반 애니메이션
    // ========================================
    setupScrollAnimations() {
        if (this.isReducedMotion) return;

        // 고급 인터섹션 옵저버 설정
        const observerOptions = {
            threshold: [0, 0.25, 0.5, 0.75, 1],
            rootMargin: '0px 0px -100px 0px'
        };

        this.scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                this.handleScrollAnimation(entry);
            });
        }, observerOptions);

        // 스크롤 애니메이션 요소들 등록
        this.registerScrollElements();
        
        // 스크롤 진행률 기반 애니메이션
        this.setupScrollProgress();
    }

    registerScrollElements() {
        const scrollElements = document.querySelectorAll(`
            .dyss-fade-in,
            .dyss-scale-in,
            .dyss-slide-in-left,
            .dyss-slide-in-right,
            .dyss-slide-in-up,
            .dyss-slide-in-down,
            .dyss-rotate-in,
            .dyss-flip-in-x,
            .dyss-flip-in-y,
            .dyss-scale-bounce
        `);

        scrollElements.forEach(element => {
            this.scrollObserver.observe(element);
            
            // 애니메이션 지연 설정
            const delay = element.getAttribute('data-delay') || 0;
            if (delay) {
                element.style.animationDelay = `${delay}ms`;
                element.style.transitionDelay = `${delay}ms`;
            }
        });
    }

    handleScrollAnimation(entry) {
        const element = entry.target;
        const intersectionRatio = entry.intersectionRatio;

        if (entry.isIntersecting) {
            // 요소가 보이기 시작할 때
            if (!element.classList.contains('in-view')) {
                element.classList.add('in-view');
                
                // 연쇄 애니메이션 트리거
                this.triggerChainAnimation(element);
            }
            
            // 스크롤 진행률에 따른 애니메이션
            this.updateScrollProgress(element, intersectionRatio);
        }
    }

    triggerChainAnimation(element) {
        // 형제 요소들 순차 애니메이션
        const siblings = element.parentElement.querySelectorAll('[class*="dyss-fade-in"], [class*="dyss-scale-in"], [class*="dyss-slide-in"]');
        const currentIndex = Array.from(siblings).indexOf(element);
        
        siblings.forEach((sibling, index) => {
            if (index > currentIndex && !sibling.classList.contains('in-view')) {
                setTimeout(() => {
                    sibling.classList.add('in-view');
                }, (index - currentIndex) * 150);
            }
        });
    }

    setupScrollProgress() {
        window.addEventListener('scroll', () => {
            this.updateScrollIndicators();
            this.updateParallaxElements();
        });
    }

    updateScrollIndicators() {
        const scrollTop = window.pageYOffset;
        const docHeight = document.body.scrollHeight - window.innerHeight;
        const scrollPercent = scrollTop / docHeight;

        // 스크롤 진행률 표시 (필요시 추가)
        document.documentElement.style.setProperty('--scroll-progress', scrollPercent);
    }

    // ========================================
    // 패럴랙스 효과
    // ========================================
    setupParallaxEffects() {
        if (this.isReducedMotion) return;

        this.parallaxElements = document.querySelectorAll('.dyss-parallax, .dyss-parallax-slow');
        
        if (this.parallaxElements.length > 0) {
            this.setupParallaxObserver();
        }
    }

    setupParallaxObserver() {
        const parallaxObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.enableParallax(entry.target);
                } else {
                    this.disableParallax(entry.target);
                }
            });
        });

        this.parallaxElements.forEach(element => {
            parallaxObserver.observe(element);
        });
    }

    enableParallax(element) {
        element.dataset.parallaxActive = 'true';
    }

    disableParallax(element) {
        element.dataset.parallaxActive = 'false';
    }

    updateParallaxElements() {
        if (this.isReducedMotion) return;

        this.parallaxElements.forEach(element => {
            if (element.dataset.parallaxActive === 'true') {
                const rect = element.getBoundingClientRect();
                const speed = element.classList.contains('dyss-parallax-slow') ? 0.3 : 0.5;
                const yPos = -(rect.top * speed);
                
                element.style.transform = `translate3d(0, ${yPos}px, 0)`;
            }
        });
    }

    // ========================================
    // 호버 애니메이션
    // ========================================
    setupHoverAnimations() {
        this.setupButtonHovers();
        this.setupCardHovers();
        this.setupLinkHovers();
        this.setupRippleEffect();
    }

    setupButtonHovers() {
        const buttons = document.querySelectorAll('.dyss-btn');
        
        buttons.forEach(button => {
            // 마우스 위치 기반 애니메이션
            button.addEventListener('mousemove', (e) => {
                if (this.isReducedMotion) return;
                
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                button.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = '';
            });
        });
    }

    setupCardHovers() {
        const cards = document.querySelectorAll('.dyss-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                if (this.isReducedMotion) return;
                this.animateCardHover(card, true);
            });
            
            card.addEventListener('mouseleave', () => {
                if (this.isReducedMotion) return;
                this.animateCardHover(card, false);
            });
        });
    }

    animateCardHover(card, isHover) {
        const tl = this.createTimeline();
        
        if (isHover) {
            tl.to(card, {
                y: -8,
                scale: 1.02,
                boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                duration: 0.3,
                ease: 'power2.out'
            });
        } else {
            tl.to(card, {
                y: 0,
                scale: 1,
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                duration: 0.3,
                ease: 'power2.out'
            });
        }
    }

    setupLinkHovers() {
        const links = document.querySelectorAll('.dyss-link');
        
        links.forEach(link => {
            const underline = document.createElement('span');
            underline.className = 'dyss-link-underline-animated';
            underline.style.cssText = `
                position: absolute;
                bottom: -2px;
                left: 0;
                width: 0;
                height: 2px;
                background: var(--dyss-color-primary);
                transition: width 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            `;
            
            link.style.position = 'relative';
            link.appendChild(underline);
            
            link.addEventListener('mouseenter', () => {
                underline.style.width = '100%';
            });
            
            link.addEventListener('mouseleave', () => {
                underline.style.width = '0';
            });
        });
    }

    setupRippleEffect() {
        const rippleElements = document.querySelectorAll('.dyss-btn, .dyss-card');
        
        rippleElements.forEach(element => {
            element.addEventListener('click', (e) => {
                if (this.isReducedMotion) return;
                this.createRipple(e, element);
            });
        });
    }

    createRipple(event, element) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: dyss-ripple-animation 0.6s ease-out;
            pointer-events: none;
            z-index: 1000;
        `;
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    // ========================================
    // 로딩 애니메이션
    // ========================================
    setupLoadingAnimations() {
        this.createLoadingSpinners();
        this.createProgressAnimations();
        this.createSkeletonLoaders();
    }

    createLoadingSpinners() {
        const spinners = document.querySelectorAll('.dyss-loading-spinner');
        
        spinners.forEach(spinner => {
            if (!this.isReducedMotion) {
                spinner.style.animation = 'dyss-spin 1s linear infinite';
            }
        });
    }

    createProgressAnimations() {
        const progressBars = document.querySelectorAll('.dyss-progress-fill');
        
        progressBars.forEach(bar => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !this.isReducedMotion) {
                        this.animateProgressBar(bar);
                    }
                });
            });
            
            observer.observe(bar);
        });
    }

    animateProgressBar(bar) {
        const targetWidth = bar.style.width || '0%';
        bar.style.width = '0%';
        
        setTimeout(() => {
            bar.style.width = targetWidth;
        }, 100);
    }

    createSkeletonLoaders() {
        const skeletons = document.querySelectorAll('.dyss-skeleton');
        
        skeletons.forEach(skeleton => {
            if (!this.isReducedMotion) {
                skeleton.style.background = `
                    linear-gradient(90deg, 
                        #f0f0f0 25%, 
                        #e0e0e0 50%, 
                        #f0f0f0 75%
                    )
                `;
                skeleton.style.backgroundSize = '200% 100%';
                skeleton.style.animation = 'dyss-skeleton-loading 2s infinite';
            }
        });
    }

    // ========================================
    // 텍스트 애니메이션
    // ========================================
    setupTextAnimations() {
        this.setupTypewriterEffect();
        this.setupTextReveal();
        this.setupCountingNumbers();
    }

    setupTypewriterEffect() {
        const typewriterElements = document.querySelectorAll('.dyss-typewriter');
        
        typewriterElements.forEach(element => {
            if (this.isReducedMotion) return;
            
            const text = element.textContent;
            element.textContent = '';
            element.style.borderRight = '3px solid var(--dyss-color-primary)';
            
            let i = 0;
            const typeInterval = setInterval(() => {
                element.textContent += text.charAt(i);
                i++;
                
                if (i >= text.length) {
                    clearInterval(typeInterval);
                    // 깜빡이는 커서 애니메이션
                    element.style.animation = 'dyss-blink-caret 1s step-end infinite';
                }
            }, 100);
        });
    }

    setupTextReveal() {
        const revealElements = document.querySelectorAll('.dyss-text-reveal');
        
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.isReducedMotion) {
                    this.animateTextReveal(entry.target);
                }
            });
        });
        
        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    }

    animateTextReveal(element) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--dyss-color-primary);
            transform: translateX(-100%);
            z-index: 1;
        `;
        
        element.style.position = 'relative';
        element.appendChild(overlay);
        
        // 오버레이 애니메이션
        setTimeout(() => {
            overlay.style.transform = 'translateX(100%)';
            overlay.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            
            setTimeout(() => {
                overlay.remove();
            }, 800);
        }, 100);
    }

    setupCountingNumbers() {
        const countElements = document.querySelectorAll('[data-count]');
        
        const countObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                }
            });
        });
        
        countElements.forEach(element => {
            countObserver.observe(element);
        });
    }

    animateCounter(element) {
        if (element.dataset.animated === 'true') return;
        
        const target = parseFloat(element.getAttribute('data-count'));
        const duration = parseInt(element.getAttribute('data-duration')) || 2000;
        const isDecimal = target % 1 !== 0;
        
        let current = 0;
        const increment = target / (duration / 16);
        
        const updateCounter = () => {
            current += increment;
            
            if (current >= target) {
                element.textContent = isDecimal ? target.toFixed(1) : target;
                element.dataset.animated = 'true';
            } else {
                element.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
                requestAnimationFrame(updateCounter);
            }
        };
        
        updateCounter();
    }

    // ========================================
    // 파티클 효과
    // ========================================
    setupParticleEffects() {
        if (this.isReducedMotion) return;
        
        this.createFloatingParticles();
        this.createMouseFollowParticles();
    }

    createFloatingParticles() {
        const particleContainers = document.querySelectorAll('.dyss-particles');
        
        particleContainers.forEach(container => {
            this.generateParticles(container, 20);
        });
    }

    generateParticles(container, count) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'dyss-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 2}px;
                height: ${Math.random() * 4 + 2}px;
                background: var(--dyss-color-primary);
                border-radius: 50%;
                opacity: ${Math.random() * 0.5 + 0.2};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: dyss-float ${Math.random() * 3 + 2}s ease-in-out infinite;
                animation-delay: ${Math.random() * 2}s;
            `;
            
            container.appendChild(particle);
        }
    }

    createMouseFollowParticles() {
        let particles = [];
        
        document.addEventListener('mousemove', (e) => {
            if (this.isReducedMotion) return;
            
            // 파티클 생성 빈도 제한
            if (Math.random() > 0.1) return;
            
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: var(--dyss-color-primary);
                border-radius: 50%;
                left: ${e.clientX}px;
                top: ${e.clientY}px;
                pointer-events: none;
                z-index: 9999;
                opacity: 0.7;
                animation: dyss-particle-fade 1s ease-out forwards;
            `;
            
            document.body.appendChild(particle);
            particles.push(particle);
            
            // 파티클 정리
            setTimeout(() => {
                particle.remove();
                particles = particles.filter(p => p !== particle);
            }, 1000);
            
            // 최대 파티클 수 제한
            if (particles.length > 50) {
                const oldParticle = particles.shift();
                oldParticle.remove();
            }
        });
    }

    // ========================================
    // 유틸리티 함수
    // ========================================
    createTimeline() {
        // 간단한 타임라인 시스템 (GSAP 대체)
        return {
            animations: [],
            to(element, properties) {
                this.animations.push({ element, properties });
                this.executeAnimation(element, properties);
                return this;
            },
            executeAnimation(element, properties) {
                const { duration = 0.3, ease = 'ease', delay = 0, ...styles } = properties;
                
                setTimeout(() => {
                    element.style.transition = `all ${duration}s ${ease}`;
                    Object.assign(element.style, styles);
                }, delay * 1000);
            }
        };
    }

    recalculateAnimations() {
        // 리사이즈 시 애니메이션 재계산
        this.parallaxElements = document.querySelectorAll('.dyss-parallax, .dyss-parallax-slow');
        this.registerScrollElements();
    }

    // 성능 최적화
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    debounce(func, wait, immediate) {
        let timeout;
        return function() {
            const context = this, args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }

    // 애니메이션 정리
    cleanup() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
    }
}

// ========================================
// CSS 애니메이션 키프레임 동적 생성
// ========================================
function injectAnimationKeyframes() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes dyss-ripple-animation {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
        
        @keyframes dyss-skeleton-loading {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }
        
        @keyframes dyss-particle-fade {
            0% {
                opacity: 0.7;
                transform: scale(1);
            }
            100% {
                opacity: 0;
                transform: scale(0) translateY(-50px);
            }
        }
        
        @keyframes dyss-float-random {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            25% { transform: translateY(-10px) rotate(90deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
            75% { transform: translateY(-10px) rotate(270deg); }
        }
    `;
    document.head.appendChild(style);
}

// ========================================
// 초기화
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    injectAnimationKeyframes();
    window.dysAnimations = new DysAnimations();

    console.log('dys 애니메이션 - 스타일 시각화 준비 완료! ✨');
});
