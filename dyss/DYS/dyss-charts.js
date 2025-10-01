// dys - Dys is your style - 차트 & 데이터 시각화

class DysCharts {
    constructor() {
        this.charts = new Map();
        this.colors = {
            primary: 'rgb(139, 92, 246)',
            primaryLight: 'rgba(139, 92, 246, 0.1)',
            secondary: 'rgb(243, 245, 220)',
            success: 'rgb(16, 185, 129)',
            warning: 'rgb(245, 158, 11)',
            error: 'rgb(239, 68, 68)',
            gray: 'rgb(107, 114, 128)'
        };
        this.init();
    }

    init() {
        this.createScoreChart();
        this.createRadarChart();
        this.createProgressCharts();
        this.createMetricAnimations();
        
        // 리사이즈 시 차트 업데이트
        window.addEventListener('resize', this.debounce(() => {
            this.resizeCharts();
        }, 250));
    }

    // ========================================
    // 점수 변화 차트 (라인 차트)
    // ========================================
    createScoreChart() {
        const chartContainer = document.getElementById('scoreChart');
        if (!chartContainer) return;

        const data = this.generateScoreData();
        this.renderLineChart(chartContainer, data);
    }

    generateScoreData() {
        const months = ['1월', '2월', '3월', '4월', '5월', '6월'];
        const scores = [72, 78, 85, 82, 88, 92];
        
        return {
            labels: months,
            datasets: [{
                label: '미학 점수',
                data: scores,
                borderColor: this.colors.primary,
                backgroundColor: this.colors.primaryLight,
                tension: 0.4,
                fill: true
            }]
        };
    }

    renderLineChart(container, data) {
        const canvas = document.createElement('canvas');
        canvas.width = container.clientWidth;
        canvas.height = 300;
        container.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        this.drawLineChart(ctx, data, canvas.width, canvas.height);
        
        this.charts.set('scoreChart', { canvas, data, type: 'line' });
    }

    drawLineChart(ctx, data, width, height) {
        const padding = 60;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        // 배경
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        
        // 그리드 그리기
        this.drawGrid(ctx, padding, chartWidth, chartHeight, data.labels.length);
        
        // 데이터 그리기
        const dataset = data.datasets[0];
        const points = this.calculatePoints(dataset.data, data.labels.length, chartWidth, chartHeight, padding);
        
        // 영역 채우기
        if (dataset.fill) {
            ctx.beginPath();
            ctx.moveTo(points[0].x, height - padding);
            points.forEach(point => ctx.lineTo(point.x, point.y));
            ctx.lineTo(points[points.length - 1].x, height - padding);
            ctx.closePath();
            ctx.fillStyle = dataset.backgroundColor;
            ctx.fill();
        }
        
        // 라인 그리기
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach(point => ctx.lineTo(point.x, point.y));
        ctx.strokeStyle = dataset.borderColor;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 포인트 그리기
        points.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = dataset.borderColor;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
        });
        
        // 라벨 그리기
        this.drawLabels(ctx, data.labels, points, padding, height);
        
        // Y축 라벨 그리기
        this.drawYAxisLabels(ctx, dataset.data, padding, chartHeight);
    }

    drawGrid(ctx, padding, width, height, segments) {
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        
        // 수직 그리드
        for (let i = 0; i <= segments; i++) {
            const x = padding + (width / segments) * i;
            ctx.beginPath();
            ctx.moveTo(x, padding);
            ctx.lineTo(x, padding + height);
            ctx.stroke();
        }
        
        // 수평 그리드
        for (let i = 0; i <= 5; i++) {
            const y = padding + (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(padding + width, y);
            ctx.stroke();
        }
    }

    calculatePoints(data, segments, width, height, padding) {
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;
        
        return data.map((value, index) => ({
            x: padding + (width / (segments - 1)) * index,
            y: padding + height - ((value - min) / range) * height
        }));
    }

    drawLabels(ctx, labels, points, padding, height) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        
        labels.forEach((label, index) => {
            if (points[index]) {
                ctx.fillText(label, points[index].x, height - padding + 20);
            }
        });
    }

    drawYAxisLabels(ctx, data, padding, height) {
        const max = Math.max(...data);
        const min = Math.min(...data);
        
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        
        for (let i = 0; i <= 5; i++) {
            const value = min + ((max - min) / 5) * (5 - i);
            const y = padding + (height / 5) * i;
            ctx.fillText(Math.round(value), padding - 10, y + 4);
        }
    }

    // ========================================
    // 레이더 차트 (스타일 분석)
    // ========================================
    createRadarChart() {
        const chartContainer = document.getElementById('styleRadar');
        if (!chartContainer) return;

        const data = this.generateRadarData();
        this.renderRadarChart(chartContainer, data);
    }

    generateRadarData() {
        return {
            labels: ['미니멀', '모던', '클래식', '컬러풀', '타이포그래피', '레이아웃'],
            datasets: [{
                label: '나의 스타일',
                data: [85, 92, 65, 78, 88, 82],
                borderColor: this.colors.primary,
                backgroundColor: this.colors.primaryLight,
                pointBackgroundColor: this.colors.primary
            }]
        };
    }

    renderRadarChart(container, data) {
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 300;
        container.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        this.drawRadarChart(ctx, data, 300, 300);
        
        this.charts.set('styleRadar', { canvas, data, type: 'radar' });
    }

    drawRadarChart(ctx, data, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 40;
        const labels = data.labels;
        const values = data.datasets[0].data;
        const maxValue = 100;

        // 배경
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 웹 그리기 (배경 그리드)
        this.drawRadarWeb(ctx, centerX, centerY, radius, labels.length);

        // 데이터 영역 그리기
        ctx.beginPath();
        values.forEach((value, index) => {
            const angle = (Math.PI * 2 / labels.length) * index - Math.PI / 2;
            const r = (value / maxValue) * radius;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.closePath();
        ctx.fillStyle = data.datasets[0].backgroundColor;
        ctx.fill();
        ctx.strokeStyle = data.datasets[0].borderColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // 포인트 그리기
        values.forEach((value, index) => {
            const angle = (Math.PI * 2 / labels.length) * index - Math.PI / 2;
            const r = (value / maxValue) * radius;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = data.datasets[0].pointBackgroundColor;
            ctx.fill();
        });

        // 라벨 그리기
        this.drawRadarLabels(ctx, labels, centerX, centerY, radius + 20);
    }

    drawRadarWeb(ctx, centerX, centerY, radius, segments) {
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;

        // 동심원 그리기
        for (let i = 1; i <= 5; i++) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, (radius / 5) * i, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 방사선 그리기
        for (let i = 0; i < segments; i++) {
            const angle = (Math.PI * 2 / segments) * i - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
    }

    drawRadarLabels(ctx, labels, centerX, centerY, radius) {
        ctx.fillStyle = '#374151';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';

        labels.forEach((label, index) => {
            const angle = (Math.PI * 2 / labels.length) * index - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            ctx.fillText(label, x, y + 4);
        });
    }

    // ========================================
    // 프로그레스 차트
    // ========================================
    createProgressCharts() {
        const progressElements = document.querySelectorAll('.dyss-progress-mini');
        
        progressElements.forEach(element => {
            this.animateProgressBar(element);
        });
    }

    animateProgressBar(element) {
        const fill = element.querySelector('.dyss-progress-mini-fill');
        if (!fill) return;

        const targetWidth = fill.style.width;
        fill.style.width = '0%';
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        fill.style.transition = 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
                        fill.style.width = targetWidth;
                    }, 300);
                    observer.unobserve(entry.target);
                }
            });
        });

        observer.observe(element);
    }

    // ========================================
    // 메트릭 애니메이션
    // ========================================
    createMetricAnimations() {
        this.setupCounterAnimations();
        this.setupMetricCards();
    }

    setupCounterAnimations() {
        const counters = document.querySelectorAll('[data-count]');
        
        counters.forEach(counter => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            observer.observe(counter);
        });
    }

    animateCounter(element) {
        const target = parseFloat(element.getAttribute('data-count'));
        const duration = 2000;
        const isDecimal = target % 1 !== 0;
        
        let current = 0;
        const increment = target / (duration / 16);
        const startTime = performance.now();
        
        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // 이징 함수 적용
            const easedProgress = this.easeOutCubic(progress);
            current = target * easedProgress;
            
            if (progress >= 1) {
                element.textContent = isDecimal ? target.toFixed(1) : target;
            } else {
                element.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
                requestAnimationFrame(updateCounter);
            }
        };
        
        requestAnimationFrame(updateCounter);
    }

    setupMetricCards() {
        const metricCards = document.querySelectorAll('.dyss-metric-card');
        
        metricCards.forEach((card, index) => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            card.classList.add('in-view');
                        }, index * 200);
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            observer.observe(card);
        });
    }

    // ========================================
    // 도넛 차트 (스코어 원형)
    // ========================================
    createDonutChart(container, value, maxValue = 100) {
        const canvas = document.createElement('canvas');
        canvas.width = 120;
        canvas.height = 120;
        container.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        this.drawDonutChart(ctx, value, maxValue, 120, 120);
        
        return canvas;
    }

    drawDonutChart(ctx, value, maxValue, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 10;
        const innerRadius = radius * 0.6;
        
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (Math.PI * 2 * value / maxValue);

        // 배경 원
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2, true);
        ctx.fillStyle = '#f3f4f6';
        ctx.fill();

        // 진행률 원
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = this.colors.primary;
        ctx.fill();

        // 텍스트
        ctx.fillStyle = '#374151';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(value, centerX, centerY + 5);
    }

    // ========================================
    // 히트맵 차트
    // ========================================
    createHeatmap(container, data) {
        const canvas = document.createElement('canvas');
        canvas.width = container.clientWidth;
        canvas.height = 200;
        container.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        this.drawHeatmap(ctx, data, canvas.width, canvas.height);
        
        return canvas;
    }

    drawHeatmap(ctx, data, width, height) {
        const rows = data.length;
        const cols = data[0].length;
        const cellWidth = width / cols;
        const cellHeight = height / rows;

        data.forEach((row, rowIndex) => {
            row.forEach((value, colIndex) => {
                const x = colIndex * cellWidth;
                const y = rowIndex * cellHeight;
                
                // 값에 따른 색상 계산
                const intensity = value / 100;
                const color = this.interpolateColor('#f3f4f6', this.colors.primary, intensity);
                
                ctx.fillStyle = color;
                ctx.fillRect(x, y, cellWidth, cellHeight);
                
                // 테두리
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, cellWidth, cellHeight);
            });
        });
    }

    // ========================================
    // 유틸리티 함수
    // ========================================
    interpolateColor(color1, color2, factor) {
        const rgb1 = this.hexToRgb(color1);
        const rgb2 = this.hexToRgb(color2);
        
        if (!rgb1 || !rgb2) return color1;
        
        const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * factor);
        const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * factor);
        const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * factor);
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // ========================================
    // 차트 관리
    // ========================================
    resizeCharts() {
        this.charts.forEach((chart, id) => {
            if (chart.type === 'line') {
                const container = chart.canvas.parentElement;
                chart.canvas.width = container.clientWidth;
                const ctx = chart.canvas.getContext('2d');
                this.drawLineChart(ctx, chart.data, chart.canvas.width, chart.canvas.height);
            }
        });
    }

    updateChart(id, newData) {
        const chart = this.charts.get(id);
        if (!chart) return;

        chart.data = newData;
        const ctx = chart.canvas.getContext('2d');
        
        if (chart.type === 'line') {
            this.drawLineChart(ctx, newData, chart.canvas.width, chart.canvas.height);
        } else if (chart.type === 'radar') {
            this.drawRadarChart(ctx, newData, chart.canvas.width, chart.canvas.height);
        }
    }

    destroyChart(id) {
        const chart = this.charts.get(id);
        if (chart && chart.canvas) {
            chart.canvas.remove();
            this.charts.delete(id);
        }
    }

    // ========================================
    // 데이터 내보내기
    // ========================================
    exportChart(id, format = 'png') {
        const chart = this.charts.get(id);
        if (!chart || !chart.canvas) return null;

        if (format === 'png') {
            return chart.canvas.toDataURL('image/png');
        } else if (format === 'jpg') {
            return chart.canvas.toDataURL('image/jpeg', 0.9);
        }
        
        return null;
    }

    getChartData(id) {
        const chart = this.charts.get(id);
        return chart ? chart.data : null;
    }
}

// ========================================
// 전역 함수들
// ========================================
function createScoreCircle(container, score) {
    if (!window.dyssCharts) return;
    return window.dyssCharts.createDonutChart(container, score);
}

function updateMetrics() {
    if (!window.dyssCharts) return;
    window.dyssCharts.setupCounterAnimations();
}

// ========================================
// 초기화
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    window.dysCharts = new DysCharts();

    console.log('dys Charts - 스타일 분석 준비 완료! 📊');
});

// 페이지 가시성 변경 시 애니메이션 일시정지/재개
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 페이지가 숨겨질 때 애니메이션 일시정지
        document.querySelectorAll('canvas').forEach(canvas => {
            canvas.style.animationPlayState = 'paused';
        });
    } else {
        // 페이지가 다시 보일 때 애니메이션 재개
        document.querySelectorAll('canvas').forEach(canvas => {
            canvas.style.animationPlayState = 'running';
        });
    }
});
