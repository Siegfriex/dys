// dys - Dys is your style - 인터랙션 & 네비게이션

class DysApp {
    constructor() {
        this.currentPage = 'home';
        this.isNavOpen = false;
        this.uploadedFiles = [];
        this.analysisResults = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupIntersectionObserver();
        this.setupNavigation();
        this.setupUploadZone();
        this.setupAnimationCounters();
        this.setupTabSystems();
        this.loadMockData();
        
        // 페이지 로드 시 애니메이션 트리거
        setTimeout(() => {
            this.triggerAnimations();
        }, 100);
    }

    // ========================================
    // 이벤트 리스너 설정
    // ========================================
    setupEventListeners() {
        // 네비게이션 토글
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                this.toggleNavigation();
            });
        }

        // 네비게이션 링크
        document.querySelectorAll('.dyss-nav__link[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.navigateTo(page);
            });
        });

        // 윈도우 리사이즈
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // 스크롤 이벤트
        window.addEventListener('scroll', () => {
            this.handleScroll();
        });

        // 파일 업로드 관련
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFileSelect(e.target.files);
            });
        }

        // 디테일 패널 닫기
        const closePanelBtn = document.getElementById('closePanelBtn');
        if (closePanelBtn) {
            closePanelBtn.addEventListener('click', () => {
                this.closeDetailPanel();
            });
        }

        // 색상 필터
        document.querySelectorAll('.dyss-color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.handleColorFilter(e.target);
            });
        });

        // 검색 필터
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.handleCategoryFilter(e.target.value);
            });
        }
    }

    // ========================================
    // 네비게이션 시스템
    // ========================================
    setupNavigation() {
        // 초기 페이지 설정
        this.showPage(this.currentPage);
    }

    navigateTo(page) {
        if (page === this.currentPage) return;

        // 현재 페이지 숨기기
        this.hidePage(this.currentPage);
        
        // 새 페이지 보여주기
        setTimeout(() => {
            this.showPage(page);
            this.currentPage = page;
            this.updateActiveNavLink(page);
            
            // 모바일에서 네비게이션 닫기
            if (this.isNavOpen) {
                this.toggleNavigation();
            }
            
            // 페이지별 초기화
            this.initializePage(page);
        }, 150);

        // URL 업데이트 (히스토리 API 사용)
        history.pushState({ page }, '', `#${page}`);
    }

    showPage(page) {
        const pageElement = document.getElementById(page);
        if (pageElement) {
            pageElement.classList.add('dyss-page--active');
            this.triggerPageAnimations(pageElement);
        }
    }

    hidePage(page) {
        const pageElement = document.getElementById(page);
        if (pageElement) {
            pageElement.classList.remove('dyss-page--active');
        }
    }

    updateActiveNavLink(page) {
        document.querySelectorAll('.dyss-nav__link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`.dyss-nav__link[data-page="${page}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    toggleNavigation() {
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        this.isNavOpen = !this.isNavOpen;
        
        if (navToggle) {
            navToggle.classList.toggle('active', this.isNavOpen);
        }
        
        if (navMenu) {
            navMenu.classList.toggle('active', this.isNavOpen);
        }
    }

    initializePage(page) {
        switch (page) {
            case 'studio':
                this.initializeStudio();
                break;
            case 'search':
                this.initializeSearch();
                break;
            case 'archive':
                this.initializeArchive();
                break;
            case 'me':
                this.initializeProfile();
                break;
            case 'pricing':
                this.initializePricing();
                break;
            case 'auth':
                this.initializeAuth();
                break;
        }
    }

    // ========================================
    // 인터섹션 옵저버 (스크롤 애니메이션)
    // ========================================
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                }
            });
        }, observerOptions);

        // 애니메이션 요소들 관찰 시작
        this.observeAnimationElements();
    }

    observeAnimationElements() {
        const animationClasses = [
            '.dyss-fade-in',
            '.dyss-scale-in',
            '.dyss-slide-in-left',
            '.dyss-slide-in-right',
            '.dyss-slide-in-up',
            '.dyss-slide-in-down',
            '.dyss-rotate-in',
            '.dyss-flip-in-x',
            '.dyss-flip-in-y'
        ];

        animationClasses.forEach(className => {
            document.querySelectorAll(className).forEach(element => {
                this.observer.observe(element);
            });
        });
    }

    triggerAnimations() {
        // 현재 뷰포트에 있는 애니메이션 요소들 즉시 트리거
        const elements = document.querySelectorAll('.dyss-fade-in, .dyss-scale-in, .dyss-slide-in-left, .dyss-slide-in-right');
        elements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('in-view');
            }, index * 100);
        });
    }

    triggerPageAnimations(pageElement) {
        const animationElements = pageElement.querySelectorAll('[class*="dyss-fade-in"], [class*="dyss-scale-in"], [class*="dyss-slide-in"]');
        animationElements.forEach((element, index) => {
            element.classList.remove('in-view');
            setTimeout(() => {
                element.classList.add('in-view');
            }, index * 100);
        });
    }

    // ========================================
    // 파일 업로드 시스템
    // ========================================
    setupUploadZone() {
        const uploadZone = document.getElementById('uploadZone');
        if (!uploadZone) return;

        // 드래그 앤 드롭 이벤트
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });

        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            this.handleFileSelect(e.dataTransfer.files);
        });

        // 클릭으로 파일 선택
        uploadZone.addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });
    }

    handleFileSelect(files) {
        if (!files || files.length === 0) return;

        this.uploadedFiles = Array.from(files);
        this.startAnalysis();
    }

    startAnalysis() {
        const progressSection = document.getElementById('analysisProgress');
        const resultsSection = document.getElementById('resultsSection');
        
        if (progressSection) {
            progressSection.style.display = 'block';
            this.animateProgress();
        }

        // 분석 시뮬레이션 (3초)
        setTimeout(() => {
            if (progressSection) {
                progressSection.style.display = 'none';
            }
            this.showAnalysisResults();
        }, 3000);
    }

    animateProgress() {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        if (!progressFill || !progressText) return;

        const steps = [
            { progress: 20, text: '이미지 전처리 중...' },
            { progress: 40, text: 'AI 기반 스타일 분석 중...' },
            { progress: 70, text: '미학 점수 계산 중...' },
            { progress: 90, text: '원형 진단 수행 중...' },
            { progress: 100, text: '스타일 분석 완료!' }
        ];

        let currentStep = 0;
        
        const updateProgress = () => {
            if (currentStep < steps.length) {
                const step = steps[currentStep];
                progressFill.style.width = `${step.progress}%`;
                progressText.textContent = step.text;
                currentStep++;
                setTimeout(updateProgress, 600);
            }
        };

        updateProgress();
    }

    showAnalysisResults() {
        const resultsSection = document.getElementById('resultsSection');
        const resultsGrid = document.getElementById('resultsGrid');
        
        if (!resultsSection || !resultsGrid) return;

        // 목업 결과 생성
        this.analysisResults = this.uploadedFiles.map((file, index) => ({
            id: Date.now() + index,
            filename: file.name,
            score: Math.floor(Math.random() * 30) + 70, // 70-100 점수
            aesthetics: {
                colorHarmony: Math.floor(Math.random() * 30) + 70,
                composition: Math.floor(Math.random() * 30) + 70,
                visualImpact: Math.floor(Math.random() * 30) + 70
            },
            insights: [
                '디자인 스타일: 모던 미니멀리즘 계열',
                '색상 조화도가 우수합니다',
                '구성 균형이 잘 맞습니다',
                '원형 진단: 스위스 스타일 영향'
            ]
        }));

        // 결과 카드 렌더링
        resultsGrid.innerHTML = '';
        this.analysisResults.forEach((result, index) => {
            const card = this.createResultCard(result);
            resultsGrid.appendChild(card);
            
            // 순차적 애니메이션
            setTimeout(() => {
                card.classList.add('in-view');
            }, index * 200);
        });

        resultsSection.style.display = 'block';
    }

    createResultCard(result) {
        const card = document.createElement('div');
        card.className = 'dyss-card dyss-analysis-card dyss-fade-in';
        card.onclick = () => this.showDetailPanel(result);

        card.innerHTML = `
            <div class="dyss-card__header">
                <h3 class="dyss-h5">${result.filename}</h3>
            </div>
            <div class="dyss-card__body">
                <div class="dyss-score-circle">
                    <span class="dyss-score">${result.score}</span>
                </div>
                <div class="dyss-analysis-details">
                    <div class="dyss-analysis-item">
                        <span class="dyss-analysis-label">미학 점수</span>
                        <div class="dyss-progress-mini">
                            <div class="dyss-progress-mini-fill" style="width: ${result.aesthetics.colorHarmony}%"></div>
                        </div>
                    </div>
                    <div class="dyss-analysis-item">
                        <span class="dyss-analysis-label">구성 균형</span>
                        <div class="dyss-progress-mini">
                            <div class="dyss-progress-mini-fill" style="width: ${result.aesthetics.composition}%"></div>
                        </div>
                    </div>
                    <div class="dyss-analysis-item">
                        <span class="dyss-analysis-label">스타일 매칭</span>
                        <div class="dyss-progress-mini">
                            <div class="dyss-progress-mini-fill" style="width: ${result.aesthetics.visualImpact}%"></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="dyss-card__footer">
                <button class="dyss-btn dyss-btn--secondary dyss-btn--small dyss-btn--full">
                    상세 분석 보기
                </button>
            </div>
        `;

        return card;
    }

    showDetailPanel(result) {
        const detailPanel = document.getElementById('detailPanel');
        const panelContent = document.getElementById('panelContent');
        
        if (!detailPanel || !panelContent) return;

        // 패널 내용 생성
        panelContent.innerHTML = `
            <div class="dyss-detail-section">
                <h4 class="dyss-h4">${result.filename}</h4>
                <div class="dyss-score-circle" style="margin: 20px auto;">
                    <span class="dyss-score">${result.score}</span>
                </div>
            </div>
            
            <div class="dyss-detail-section">
                <h5 class="dyss-h5">스타일 분석 결과</h5>
                ${result.insights.map(insight => `
                    <div class="dyss-evidence-item">
                        <div class="dyss-evidence-title">인사이트</div>
                        <p class="dyss-evidence-description">${insight}</p>
                    </div>
                `).join('')}
            </div>

            <div class="dyss-detail-section">
                <h5 class="dyss-h5">디자인 스타일 개선 제안</h5>
                <div class="dyss-evidence-item">
                    <div class="dyss-evidence-title">미학 진화</div>
                    <p class="dyss-evidence-description">현재 디자인 스타일은 모던 미니멀리즘 계열입니다. 보완 색상을 활용하면 더욱 강력한 미학적 임팩트를 만들 수 있습니다.</p>
                </div>
                <div class="dyss-evidence-item">
                    <div class="dyss-evidence-title">원형 진단</div>
                    <p class="dyss-evidence-description">스위스 디자인 원형과 96% 일치합니다. 황금 비율을 활용한 레이아웃이 잘 적용되어 있습니다.</p>
                </div>
            </div>
        `;

        // 패널 열기
        detailPanel.classList.add('open');
    }

    closeDetailPanel() {
        const detailPanel = document.getElementById('detailPanel');
        if (detailPanel) {
            detailPanel.classList.remove('open');
        }
    }

    // ========================================
    // 탭 시스템
    // ========================================
    setupTabSystems() {
        // Archive 탭
        document.querySelectorAll('[data-archive-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('data-archive-tab');
                this.switchArchiveTab(tabName);
            });
        });

        // Me 탭
        document.querySelectorAll('[data-me-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('data-me-tab');
                this.switchMeTab(tabName);
            });
        });
    }

    switchArchiveTab(tabName) {
        // 탭 버튼 활성화
        document.querySelectorAll('[data-archive-tab]').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-archive-tab="${tabName}"]`).classList.add('active');

        // 탭 내용 전환
        document.querySelectorAll('.dyss-archive__tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // 탭별 초기화
        if (tabName === 'dashboard') {
            this.animateMetrics();
        }
    }

    switchMeTab(tabName) {
        // 탭 버튼 활성화
        document.querySelectorAll('[data-me-tab]').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-me-tab="${tabName}"]`).classList.add('active');

        // 탭 내용 전환
        document.querySelectorAll('.dyss-me__tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    }

    // ========================================
    // 검색 및 필터
    // ========================================
    handleColorFilter(colorElement) {
        // 색상 선택 토글
        document.querySelectorAll('.dyss-color-option').forEach(option => {
            option.classList.remove('selected');
        });
        colorElement.classList.add('selected');

        // 검색 결과 필터링 (목업)
        this.filterSearchResults();
    }

    handleCategoryFilter(category) {
        this.filterSearchResults();
    }

    filterSearchResults() {
        // 목업 검색 결과 생성
        const searchResults = document.getElementById('searchResults');
        if (!searchResults) return;

        const mockResults = [
            { title: 'Modern UI Design', category: 'ui', emoji: '🎨' },
            { title: 'Brand Identity', category: 'branding', emoji: '🏢' },
            { title: 'Digital Illustration', category: 'illustration', emoji: '✨' },
            { title: 'Product Photography', category: 'photography', emoji: '📸' },
            { title: 'Website Layout', category: 'ui', emoji: '💻' },
            { title: 'Logo Design', category: 'branding', emoji: '🎯' }
        ];

        searchResults.innerHTML = '';
        mockResults.forEach((result, index) => {
            const item = document.createElement('div');
            item.className = 'dyss-search-item dyss-fade-in';
            item.innerHTML = `
                <div class="dyss-search-item__image">${result.emoji}</div>
                <div class="dyss-search-item__content">
                    <h4 class="dyss-search-item__title">${result.title}</h4>
                    <p class="dyss-search-item__meta">${result.category}</p>
                </div>
            `;
            
            searchResults.appendChild(item);
            
            setTimeout(() => {
                item.classList.add('in-view');
            }, index * 100);
        });
    }

    // ========================================
    // 애니메이션 카운터
    // ========================================
    setupAnimationCounters() {
        this.animateCounters();
    }

    animateCounters() {
        const counters = document.querySelectorAll('[data-count]');
        counters.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-count'));
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const updateCounter = () => {
                current += step;
                if (current >= target) {
                    counter.textContent = target % 1 === 0 ? target : target.toFixed(1);
                } else {
                    counter.textContent = current % 1 === 0 ? Math.floor(current) : current.toFixed(1);
                    requestAnimationFrame(updateCounter);
                }
            };

            // 요소가 뷰포트에 들어올 때 애니메이션 시작
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        updateCounter();
                        observer.unobserve(entry.target);
                    }
                });
            });

            observer.observe(counter);
        });
    }

    animateMetrics() {
        // 메트릭 카드 애니메이션
        const metricCards = document.querySelectorAll('.dyss-metric-card');
        metricCards.forEach((card, index) => {
            card.classList.remove('in-view');
            setTimeout(() => {
                card.classList.add('in-view');
            }, index * 200);
        });

        // 카운터 애니메이션 재시작
        this.animateCounters();
    }

    // ========================================
    // 페이지별 초기화
    // ========================================
    initializeStudio() {
        // 스튜디오 페이지 특별 초기화
        console.log('Studio initialized');
    }

    initializeSearch() {
        // 검색 결과 로드
        this.filterSearchResults();
    }

    initializeArchive() {
        // 아카이브 데이터 로드
        this.loadArchiveData();
    }

    initializeProfile() {
        // 프로필 데이터 로드
        this.loadProfileData();
    }

    initializePricing() {
        // 프라이싱 애니메이션
        const pricingCards = document.querySelectorAll('.dyss-pricing-card');
        pricingCards.forEach((card, index) => {
            card.classList.remove('in-view');
            setTimeout(() => {
                card.classList.add('in-view');
            }, index * 200);
        });
    }

    initializeAuth() {
        // 인증 폼 이벤트
        const authForm = document.getElementById('authForm');
        if (authForm) {
            authForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAuth();
            });
        }
    }

    // ========================================
    // 데이터 로딩 (목업)
    // ========================================
    loadMockData() {
        // 초기 목업 데이터 로드
        this.mockData = {
            userStats: {
                totalAnalyses: 24,
                averageScore: 82.5,
                favorites: 12
            },
            recentWorks: [],
            collections: []
        };
    }

    loadArchiveData() {
        const worksGrid = document.getElementById('worksGrid');
        const collectionsGrid = document.getElementById('collectionsGrid');

        if (worksGrid) {
            worksGrid.innerHTML = this.generateMockWorks();
        }

        if (collectionsGrid) {
            collectionsGrid.innerHTML = this.generateMockCollections();
        }
    }

    loadProfileData() {
        // 프로필 데이터는 이미 HTML에 하드코딩됨
    }

    generateMockWorks() {
        const works = [
            { title: 'UI Design Project', score: 85, date: '2024-01-15' },
            { title: 'Brand Identity', score: 92, date: '2024-01-10' },
            { title: 'Web Layout', score: 78, date: '2024-01-05' },
            { title: 'Mobile App Design', score: 88, date: '2024-01-01' }
        ];

        return works.map(work => `
            <div class="dyss-card dyss-fade-in">
                <div class="dyss-card__body">
                    <h4 class="dyss-h5">${work.title}</h4>
                    <div class="dyss-metric-value" style="font-size: 2rem; margin: 10px 0;">${work.score}</div>
                    <p class="dyss-caption">${work.date}</p>
                </div>
            </div>
        `).join('');
    }

    generateMockCollections() {
        const collections = [
            { name: 'Minimalist Designs', count: 8 },
            { name: 'Color Inspirations', count: 15 },
            { name: 'Typography Samples', count: 6 },
            { name: 'Layout Examples', count: 12 }
        ];

        return collections.map(collection => `
            <div class="dyss-card dyss-fade-in">
                <div class="dyss-card__body">
                    <h4 class="dyss-h5">${collection.name}</h4>
                    <p class="dyss-body">${collection.count}개 아이템</p>
                </div>
            </div>
        `).join('');
    }

    // ========================================
    // 유틸리티 함수
    // ========================================
    handleResize() {
        // 리사이즈 시 네비게이션 초기화
        if (window.innerWidth > 768 && this.isNavOpen) {
            this.toggleNavigation();
        }
    }

    handleScroll() {
        const nav = document.getElementById('mainNav');
        if (nav) {
            if (window.scrollY > 50) {
                nav.style.background = 'rgba(255, 255, 255, 0.98)';
                nav.style.backdropFilter = 'blur(15px)';
            } else {
                nav.style.background = 'rgba(255, 255, 255, 0.95)';
                nav.style.backdropFilter = 'blur(10px)';
            }
        }
    }

    handleAuth() {
        // 로그인 처리 (목업)
        this.showLoading();
        
        setTimeout(() => {
            this.hideLoading();
            this.navigateTo('studio');
        }, 2000);
    }

    showLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('active');
        }
    }

    hideLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.classList.remove('active');
        }
    }

    // 스크롤 유틸리티
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    }
}

// ========================================
// 전역 함수 (HTML에서 호출)
// ========================================
function navigateTo(page) {
    if (window.dyssApp) {
        window.dyssApp.navigateTo(page);
    }
}

function scrollToSection(sectionId) {
    if (window.dyssApp) {
        window.dyssApp.scrollToSection(sectionId);
    }
}

// ========================================
// 앱 초기화
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    window.dysApp = new DysApp();
    
    // 브라우저 뒤로가기/앞으로가기 처리
    window.addEventListener('popstate', (e) => {
        if (e.state && e.state.page) {
            window.dysApp.navigateTo(e.state.page);
        }
    });
    
    console.log('dys - 스타일 분석 시스템 준비 완료! 🎨');
});
