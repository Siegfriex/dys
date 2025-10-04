import React, { useState, useEffect } from 'react';

/**
 * HypothesisSelector 컴포넌트
 * 3가지 타입의 가설 카드: safe, innovative, alternative
 */
const HypothesisSelector = ({ hypotheses, onSelect, selectedHypothesis }) => {
    const [hoveredCard, setHoveredCard] = useState(null);

    // 가설 타입별 아이콘 매핑
    const getIcon = (type) => {
        switch (type) {
            case 'safe': return '🛡️';
            case 'innovative': return '🚀';
            case 'alternative': return '💡';
            default: return '❓';
        }
    };

    // 가설 타입별 색상 매핑 (dyss-unified.css 변수 사용)
    const getTypeColor = (type) => {
        switch (type) {
            case 'safe': return 'var(--dyss-color-success)';
            case 'innovative': return 'var(--dyss-color-primary)';
            case 'alternative': return 'var(--dyss-color-warning)';
            default: return 'var(--dyss-color-gray-500)';
        }
    };

    // 가설 타입별 배지 텍스트
    const getTypeLabel = (type) => {
        switch (type) {
            case 'safe': return '안전한 개선';
            case 'innovative': return '도전적 혁신';
            case 'alternative': return '대안적 접근';
            default: return '기타';
        }
    };

    const handleCardClick = (hypothesis) => {
        if (onSelect) {
            onSelect(hypothesis);
        }
    };

    const handleKeyDown = (event, hypothesis) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleCardClick(hypothesis);
        }
    };

    if (!hypotheses || hypotheses.length === 0) {
        return (
            <div className="dyss-hypothesis-selector">
                <div className="dyss-hypothesis-selector__empty">
                    <p className="dyss-body">분석 중입니다...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dyss-hypothesis-selector">
            <div className="dyss-hypothesis-selector__grid">
                {hypotheses.map((hypothesis) => (
                    <div
                        key={hypothesis.id}
                        className={`dyss-hypothesis-card ${
                            selectedHypothesis?.id === hypothesis.id
                                ? 'dyss-hypothesis-card--selected'
                                : ''
                        } ${
                            hoveredCard === hypothesis.id
                                ? 'dyss-hypothesis-card--hover'
                                : ''
                        }`}
                        onClick={() => handleCardClick(hypothesis)}
                        onKeyDown={(e) => handleKeyDown(e, hypothesis)}
                        onMouseEnter={() => setHoveredCard(hypothesis.id)}
                        onMouseLeave={() => setHoveredCard(null)}
                        tabIndex={0}
                        role="button"
                        aria-pressed={selectedHypothesis?.id === hypothesis.id}
                        aria-label={`${hypothesis.title} - ${getTypeLabel(hypothesis.type)}`}
                    >
                        <header className="dyss-hypothesis-card__header">
                            <span
                                className="dyss-hypothesis-card__icon"
                                style={{ color: getTypeColor(hypothesis.type) }}
                                role="img"
                                aria-label={`${hypothesis.type} 아이콘`}
                            >
                                {getIcon(hypothesis.type)}
                            </span>
                            <h3 className="dyss-hypothesis-card__title">
                                {hypothesis.title}
                            </h3>
                            <span
                                className="dyss-badge"
                                style={{
                                    backgroundColor: getTypeColor(hypothesis.type),
                                    color: 'white'
                                }}
                            >
                                {getTypeLabel(hypothesis.type)}
                            </span>
                        </header>

                        <div className="dyss-hypothesis-card__metrics">
                            <div className="dyss-metric">
                                <span className="dyss-metric__label">신뢰도</span>
                                <div className="dyss-progress">
                                    <div
                                        className="dyss-progress__bar"
                                        style={{
                                            '--progress': `${hypothesis.confidence}%`,
                                            backgroundColor: getTypeColor(hypothesis.type)
                                        }}
                                    ></div>
                                    <span className="dyss-progress__value">
                                        {hypothesis.confidence}%
                                    </span>
                                </div>
                            </div>

                            <div className="dyss-metric">
                                <span className="dyss-metric__label">예상 기간</span>
                                <span className="dyss-metric__value">
                                    {hypothesis.timeframe}
                                </span>
                            </div>
                        </div>

                        <p className="dyss-hypothesis-card__description">
                            {hypothesis.description}
                        </p>

                        <button
                            className="dyss-btn dyss-btn--primary dyss-btn--full"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCardClick(hypothesis);
                            }}
                            aria-label={`${hypothesis.title} 선택`}
                        >
                            이 접근법 선택
                        </button>
                    </div>
                ))}
            </div>

            <style jsx>{`
                .dyss-hypothesis-selector__grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
                    gap: var(--dyss-space-lg);
                    margin-top: var(--dyss-space-xl);
                }

                .dyss-hypothesis-selector__empty {
                    text-align: center;
                    padding: var(--dyss-space-3xl);
                    color: var(--dyss-color-text-secondary);
                }

                .dyss-hypothesis-card {
                    background: var(--dyss-color-white);
                    border-radius: var(--dyss-radius-lg);
                    box-shadow: var(--dyss-shadow-md);
                    padding: var(--dyss-space-lg);
                    cursor: pointer;
                    transition: all var(--dyss-transition-normal);
                    border: 2px solid var(--dyss-color-border-primary);
                    position: relative;
                    overflow: hidden;
                }

                .dyss-hypothesis-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: var(--dyss-color-primary);
                    opacity: 0;
                    transition: opacity var(--dyss-transition-fast);
                }

                .dyss-hypothesis-card--hover,
                .dyss-hypothesis-card:hover {
                    transform: translateY(-4px);
                    box-shadow: var(--dyss-shadow-xl);
                    border-color: var(--dyss-color-primary);
                }

                .dyss-hypothesis-card--hover::before,
                .dyss-hypothesis-card:hover::before {
                    opacity: 1;
                }

                .dyss-hypothesis-card--selected {
                    border-color: var(--dyss-color-primary);
                    background: rgba(139, 92, 246, 0.05);
                }

                .dyss-hypothesis-card--selected::before {
                    opacity: 1;
                }

                .dyss-hypothesis-card__header {
                    display: flex;
                    align-items: flex-start;
                    gap: var(--dyss-space-md);
                    margin-bottom: var(--dyss-space-lg);
                }

                .dyss-hypothesis-card__icon {
                    font-size: var(--dyss-font-size-2xl);
                    flex-shrink: 0;
                }

                .dyss-hypothesis-card__title {
                    font-size: var(--dyss-font-size-lg);
                    font-weight: var(--dyss-font-weight-semibold);
                    color: var(--dyss-color-text-primary);
                    margin: 0;
                    flex: 1;
                    line-height: var(--dyss-line-height-snug);
                }

                .dyss-badge {
                    display: inline-block;
                    padding: var(--dyss-space-1) var(--dyss-space-3);
                    border-radius: var(--dyss-radius-full);
                    font-size: var(--dyss-font-size-xs);
                    font-weight: var(--dyss-font-weight-medium);
                    text-transform: uppercase;
                    letter-spacing: var(--dyss-letter-spacing-wide);
                    flex-shrink: 0;
                }

                .dyss-hypothesis-card__metrics {
                    display: flex;
                    flex-direction: column;
                    gap: var(--dyss-space-md);
                    margin-bottom: var(--dyss-space-lg);
                }

                .dyss-metric {
                    display: flex;
                    flex-direction: column;
                    gap: var(--dyss-space-xs);
                }

                .dyss-metric__label {
                    font-size: var(--dyss-font-size-sm);
                    font-weight: var(--dyss-font-weight-medium);
                    color: var(--dyss-color-text-secondary);
                }

                .dyss-metric__value {
                    font-size: var(--dyss-font-size-sm);
                    color: var(--dyss-color-text-primary);
                    font-weight: var(--dyss-font-weight-medium);
                }

                .dyss-progress {
                    position: relative;
                    height: 8px;
                    background: var(--dyss-color-gray-200);
                    border-radius: var(--dyss-radius-full);
                    overflow: hidden;
                }

                .dyss-progress__bar {
                    position: absolute;
                    top: 0;
                    left: 0;
                    height: 100%;
                    width: var(--progress, 0%);
                    border-radius: var(--dyss-radius-full);
                    transition: width var(--dyss-transition-slow);
                }

                .dyss-progress__value {
                    position: absolute;
                    top: 50%;
                    right: var(--dyss-space-xs);
                    transform: translateY(-50%);
                    font-size: var(--dyss-font-size-xs);
                    font-weight: var(--dyss-font-weight-semibold);
                    color: var(--dyss-color-text-primary);
                    background: var(--dyss-color-white);
                    padding: 0 var(--dyss-space-1);
                    border-radius: var(--dyss-radius-sm);
                }

                .dyss-hypothesis-card__description {
                    font-size: var(--dyss-font-size-sm);
                    line-height: var(--dyss-line-height-relaxed);
                    color: var(--dyss-color-text-secondary);
                    margin-bottom: var(--dyss-space-lg);
                }

                /* 접근성 향상 */
                .dyss-hypothesis-card:focus-visible {
                    outline: 2px solid var(--dyss-color-primary);
                    outline-offset: 2px;
                }

                /* 반응형 디자인 */
                @media (max-width: 768px) {
                    .dyss-hypothesis-selector__grid {
                        grid-template-columns: 1fr;
                        gap: var(--dyss-space-md);
                    }

                    .dyss-hypothesis-card {
                        padding: var(--dyss-space-md);
                    }

                    .dyss-hypothesis-card__header {
                        flex-direction: column;
                        align-items: center;
                        text-align: center;
                        gap: var(--dyss-space-sm);
                    }
                }
            `}</style>
        </div>
    );
};

export default HypothesisSelector;
