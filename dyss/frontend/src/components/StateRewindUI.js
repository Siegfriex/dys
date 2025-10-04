import React, { useState, useEffect } from 'react';

/**
 * StateRewindUI 컴포넌트
 * 상태 히스토리 타임라인과 되돌리기 기능
 */
const StateRewindUI = ({
    history = [],
    currentIndex = -1,
    onRewind,
    onEdit,
    isLoading = false
}) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedState, setSelectedState] = useState(null);

    // 상태 타입별 정보
    const getStateInfo = (state) => {
        const stateMap = {
            'observing': {
                label: '관찰',
                icon: '👁️',
                color: 'var(--dyss-color-info)',
                description: '디자인 요소 분석 중'
            },
            'clarifying_domain': {
                label: '도메인 명확화',
                icon: '🎯',
                color: 'var(--dyss-color-primary)',
                description: '문제 영역 정의'
            },
            'clarifying_issue': {
                label: '이슈 분석',
                icon: '🔍',
                color: 'var(--dyss-color-warning)',
                description: '구체적인 문제 파악'
            },
            'generating_hypotheses': {
                label: '가설 생성',
                icon: '💡',
                color: 'var(--dyss-color-success)',
                description: '해결 방안 도출'
            },
            'evaluating_hypotheses': {
                label: '가설 평가',
                icon: '⚖️',
                color: 'var(--dyss-color-secondary)',
                description: '방안 타당성 검증'
            },
            'providing_solution': {
                label: '해결책 제시',
                icon: '🚀',
                color: 'var(--dyss-color-primary)',
                description: '최종 해결 방안'
            }
        };

        return stateMap[state] || {
            label: '알 수 없음',
            icon: '❓',
            color: 'var(--dyss-color-gray-500)',
            description: '상태 정보 없음'
        };
    };

    // 되돌리기 핸들러
    const handleRewind = (targetIndex) => {
        if (onRewind && targetIndex <= currentIndex) {
            onRewind(targetIndex);
        }
    };

    // 편집 핸들러
    const handleEdit = (state) => {
        if (onEdit) {
            setSelectedState(state);
            setIsEditMode(true);
            onEdit(state);
        }
    };

    // 타임라인 아이템 컴포넌트
    const TimelineItem = ({ state, index, isActive, isPast, canRewind }) => {
        const stateInfo = getStateInfo(state.state?.current || state.state);

        return (
            <div
                className={`dyss-timeline-item ${
                    isActive ? 'dyss-timeline-item--active' : ''
                } ${
                    isPast ? 'dyss-timeline-item--past' : ''
                } ${
                    canRewind ? 'dyss-timeline-item--can-rewind' : ''
                }`}
            >
                <div className="dyss-timeline-item__connector">
                    <div className="dyss-timeline-item__line"></div>
                    <div className="dyss-timeline-item__dot"></div>
                </div>

                <div className="dyss-timeline-item__content">
                    <div className="dyss-timeline-item__header">
                        <span
                            className="dyss-timeline-item__icon"
                            style={{ color: stateInfo.color }}
                        >
                            {stateInfo.icon}
                        </span>
                        <div className="dyss-timeline-item__info">
                            <h4 className="dyss-timeline-item__title">
                                {stateInfo.label}
                            </h4>
                            <p className="dyss-timeline-item__description">
                                {stateInfo.description}
                            </p>
                        </div>
                        <div className="dyss-timeline-item__meta">
                            <span className="dyss-timeline-item__time">
                                {new Date(state.timestamp).toLocaleTimeString('ko-KR', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                            {isActive && (
                                <span className="dyss-badge dyss-badge--current">
                                    현재
                                </span>
                            )}
                        </div>
                    </div>

                    {state.context && (
                        <div className="dyss-timeline-item__context">
                            <p className="dyss-timeline-item__context-text">
                                {state.context.reason || '상태 변경'}
                            </p>
                        </div>
                    )}

                    <div className="dyss-timeline-item__actions">
                        {canRewind && (
                            <button
                                className="dyss-btn dyss-btn--small dyss-btn--outline"
                                onClick={() => handleRewind(index)}
                                disabled={isLoading}
                                aria-label={`${index}단계로 되돌리기`}
                            >
                                ↩️ 되돌리기
                            </button>
                        )}

                        {isPast && (
                            <button
                                className="dyss-btn dyss-btn--small dyss-btn--secondary"
                                onClick={() => handleEdit(state)}
                                disabled={isLoading}
                                aria-label={`${index}단계 편집`}
                            >
                                ✏️ 편집
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // 히스토리가 없을 때
    if (!history || history.length === 0) {
        return (
            <div className="dyss-state-rewind">
                <div className="dyss-state-rewind__empty">
                    <p className="dyss-body">아직 상태 변경 이력이 없습니다.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dyss-state-rewind">
            <div className="dyss-state-rewind__header">
                <h3 className="dyss-state-rewind__title">대화 진행 상태</h3>
                <div className="dyss-state-rewind__controls">
                    <button
                        className={`dyss-btn dyss-btn--small ${
                            isEditMode ? 'dyss-btn--secondary' : 'dyss-btn--outline'
                        }`}
                        onClick={() => setIsEditMode(!isEditMode)}
                        aria-pressed={isEditMode}
                    >
                        {isEditMode ? '✏️ 편집 모드' : '👁️ 보기 모드'}
                    </button>
                </div>
            </div>

            <div className="dyss-state-rewind__timeline">
                {history.map((state, index) => {
                    const isActive = index === currentIndex;
                    const isPast = index <= currentIndex;
                    const canRewind = index < currentIndex;

                    return (
                        <TimelineItem
                            key={index}
                            state={state}
                            index={index}
                            isActive={isActive}
                            isPast={isPast}
                            canRewind={canRewind}
                        />
                    );
                })}
            </div>

            {isEditMode && selectedState && (
                <div className="dyss-state-rewind__edit-panel">
                    <h4 className="dyss-state-rewind__edit-title">
                        상태 편집: {getStateInfo(selectedState.state?.current || selectedState.state).label}
                    </h4>
                    <p className="dyss-state-rewind__edit-description">
                        이 단계의 분석 결과나 결정을 수정할 수 있습니다.
                    </p>
                    <div className="dyss-state-rewind__edit-actions">
                        <button className="dyss-btn dyss-btn--primary">
                            수정 내용 저장
                        </button>
                        <button
                            className="dyss-btn dyss-btn--outline"
                            onClick={() => setIsEditMode(false)}
                        >
                            취소
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
                .dyss-state-rewind {
                    background: var(--dyss-color-white);
                    border-radius: var(--dyss-radius-lg);
                    box-shadow: var(--dyss-shadow-md);
                    max-width: 800px;
                    margin: 0 auto;
                }

                .dyss-state-rewind__header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: var(--dyss-space-lg);
                    border-bottom: 1px solid var(--dyss-color-border-primary);
                }

                .dyss-state-rewind__title {
                    font-size: var(--dyss-font-size-lg);
                    font-weight: var(--dyss-font-weight-semibold);
                    color: var(--dyss-color-text-primary);
                    margin: 0;
                }

                .dyss-state-rewind__controls {
                    display: flex;
                    gap: var(--dyss-space-sm);
                }

                .dyss-state-rewind__timeline {
                    position: relative;
                    padding: var(--dyss-space-lg);
                }

                .dyss-state-rewind__empty {
                    text-align: center;
                    padding: var(--dyss-space-3xl);
                    color: var(--dyss-color-text-secondary);
                }

                .dyss-timeline-item {
                    display: flex;
                    gap: var(--dyss-space-lg);
                    padding: var(--dyss-space-lg) 0;
                    position: relative;
                }

                .dyss-timeline-item__connector {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    flex-shrink: 0;
                    width: 40px;
                }

                .dyss-timeline-item__line {
                    width: 2px;
                    height: 100%;
                    background: var(--dyss-color-border-primary);
                    position: absolute;
                    top: 0;
                    left: 50%;
                    transform: translateX(-50%);
                    z-index: 1;
                }

                .dyss-timeline-item__dot {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: var(--dyss-color-white);
                    border: 3px solid var(--dyss-color-border-primary);
                    z-index: 2;
                    margin-top: var(--dyss-space-xs);
                }

                .dyss-timeline-item--active .dyss-timeline-item__dot {
                    background: var(--dyss-color-primary);
                    border-color: var(--dyss-color-primary);
                    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
                }

                .dyss-timeline-item--past .dyss-timeline-item__dot {
                    background: var(--dyss-color-success);
                    border-color: var(--dyss-color-success);
                }

                .dyss-timeline-item--can-rewind {
                    cursor: pointer;
                }

                .dyss-timeline-item--can-rewind:hover {
                    background: rgba(139, 92, 246, 0.05);
                    border-radius: var(--dyss-radius-md);
                }

                .dyss-timeline-item__content {
                    flex: 1;
                    min-width: 0;
                }

                .dyss-timeline-item__header {
                    display: flex;
                    align-items: flex-start;
                    gap: var(--dyss-space-md);
                    margin-bottom: var(--dyss-space-sm);
                }

                .dyss-timeline-item__icon {
                    font-size: var(--dyss-font-size-xl);
                    flex-shrink: 0;
                    margin-top: var(--dyss-space-xs);
                }

                .dyss-timeline-item__info {
                    flex: 1;
                    min-width: 0;
                }

                .dyss-timeline-item__title {
                    font-size: var(--dyss-font-size-base);
                    font-weight: var(--dyss-font-weight-semibold);
                    color: var(--dyss-color-text-primary);
                    margin: 0 0 var(--dyss-space-xs) 0;
                }

                .dyss-timeline-item__description {
                    font-size: var(--dyss-font-size-sm);
                    color: var(--dyss-color-text-secondary);
                    margin: 0;
                    line-height: var(--dyss-line-height-relaxed);
                }

                .dyss-timeline-item__meta {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                    gap: var(--dyss-space-xs);
                    flex-shrink: 0;
                }

                .dyss-timeline-item__time {
                    font-size: var(--dyss-font-size-xs);
                    color: var(--dyss-color-text-tertiary);
                }

                .dyss-badge {
                    display: inline-block;
                    padding: var(--dyss-space-1) var(--dyss-space-2);
                    border-radius: var(--dyss-radius-sm);
                    font-size: var(--dyss-font-size-xs);
                    font-weight: var(--dyss-font-weight-medium);
                }

                .dyss-badge--current {
                    background: var(--dyss-color-primary);
                    color: var(--dyss-color-white);
                }

                .dyss-timeline-item__context {
                    background: var(--dyss-color-bg-secondary);
                    border-radius: var(--dyss-radius-md);
                    padding: var(--dyss-space-sm);
                    margin-bottom: var(--dyss-space-sm);
                }

                .dyss-timeline-item__context-text {
                    font-size: var(--dyss-font-size-sm);
                    color: var(--dyss-color-text-secondary);
                    margin: 0;
                    font-style: italic;
                }

                .dyss-timeline-item__actions {
                    display: flex;
                    gap: var(--dyss-space-sm);
                    flex-wrap: wrap;
                }

                .dyss-state-rewind__edit-panel {
                    background: var(--dyss-color-bg-secondary);
                    border-top: 1px solid var(--dyss-color-border-primary);
                    padding: var(--dyss-space-lg);
                }

                .dyss-state-rewind__edit-title {
                    font-size: var(--dyss-font-size-base);
                    font-weight: var(--dyss-font-weight-semibold);
                    color: var(--dyss-color-text-primary);
                    margin: 0 0 var(--dyss-space-sm) 0;
                }

                .dyss-state-rewind__edit-description {
                    font-size: var(--dyss-font-size-sm);
                    color: var(--dyss-color-text-secondary);
                    margin: 0 0 var(--dyss-space-lg) 0;
                }

                .dyss-state-rewind__edit-actions {
                    display: flex;
                    gap: var(--dyss-space-sm);
                }

                /* 접근성 향상 */
                .dyss-timeline-item--can-rewind:focus-within {
                    outline: 2px solid var(--dyss-color-primary);
                    outline-offset: 2px;
                }

                /* 반응형 디자인 */
                @media (max-width: 768px) {
                    .dyss-state-rewind__header {
                        flex-direction: column;
                        gap: var(--dyss-space-md);
                        align-items: stretch;
                    }

                    .dyss-timeline-item {
                        gap: var(--dyss-space-md);
                    }

                    .dyss-timeline-item__connector {
                        width: 30px;
                    }

                    .dyss-timeline-item__header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: var(--dyss-space-sm);
                    }

                    .dyss-timeline-item__meta {
                        align-items: flex-start;
                    }

                    .dyss-state-rewind__edit-actions {
                        flex-direction: column;
                    }
                }
            `}</style>
        </div>
    );
};

export default StateRewindUI;
