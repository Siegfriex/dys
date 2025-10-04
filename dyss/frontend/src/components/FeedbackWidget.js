import React, { useState, useEffect } from 'react';

/**
 * FeedbackWidget 컴포넌트
 * 별점 평가, 태그 선택, 코멘트 입력 기능
 */
const FeedbackWidget = ({
    onSubmit,
    initialRating = 0,
    initialTags = [],
    initialComment = '',
    isSubmitting = false
}) => {
    const [rating, setRating] = useState(initialRating);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [selectedTags, setSelectedTags] = useState(initialTags);
    const [comment, setComment] = useState(initialComment);
    const [errors, setErrors] = useState({});

    // 사용 가능한 태그들
    const availableTags = [
        { id: 'practical', label: '실용적', icon: '💼' },
        { id: 'creative', label: '창의적', icon: '🎨' },
        { id: 'clear', label: '명확함', icon: '🔍' },
        { id: 'complex', label: '복잡함', icon: '🧩' }
    ];

    // 별점 핸들러
    const handleRatingClick = (newRating) => {
        setRating(newRating);
        setErrors(prev => ({ ...prev, rating: null }));
    };

    const handleRatingHover = (hoveredRating) => {
        setHoveredRating(hoveredRating);
    };

    const handleRatingLeave = () => {
        setHoveredRating(0);
    };

    // 태그 핸들러
    const handleTagToggle = (tagId) => {
        setSelectedTags(prev => {
            const isSelected = prev.includes(tagId);
            if (isSelected) {
                return prev.filter(id => id !== tagId);
            } else {
                return [...prev, tagId];
            }
        });
        setErrors(prev => ({ ...prev, tags: null }));
    };

    // 코멘트 핸들러
    const handleCommentChange = (value) => {
        setComment(value);
        if (value.trim().length > 0) {
            setErrors(prev => ({ ...prev, comment: null }));
        }
    };

    // 폼 제출 핸들러
    const handleSubmit = (e) => {
        e.preventDefault();

        const newErrors = {};

        // 유효성 검사
        if (rating === 0) {
            newErrors.rating = '별점을 선택해주세요.';
        }

        if (selectedTags.length === 0) {
            newErrors.tags = '최소 하나의 태그를 선택해주세요.';
        }

        if (comment.trim().length < 10) {
            newErrors.comment = '코멘트는 최소 10자 이상 입력해주세요.';
        }

        setErrors(newErrors);

        // 에러가 없으면 제출
        if (Object.keys(newErrors).length === 0 && onSubmit) {
            onSubmit({
                rating,
                tags: selectedTags,
                comment: comment.trim()
            });
        }
    };

    // 별점 표시 컴포넌트
    const StarRating = () => (
        <div className="dyss-feedback__rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    className={`dyss-star ${
                        star <= (hoveredRating || rating) ? 'dyss-star--active' : ''
                    }`}
                    onClick={() => handleRatingClick(star)}
                    onMouseEnter={() => handleRatingHover(star)}
                    onMouseLeave={handleRatingLeave}
                    aria-label={`${star}점`}
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleRatingClick(star);
                        }
                    }}
                >
                    ★
                </button>
            ))}
        </div>
    );

    // 태그 선택 컴포넌트
    const TagSelector = () => (
        <div className="dyss-feedback__tags">
            {availableTags.map((tag) => {
                const isSelected = selectedTags.includes(tag.id);
                return (
                    <button
                        key={tag.id}
                        type="button"
                        className={`dyss-tag ${isSelected ? 'dyss-tag--active' : ''}`}
                        onClick={() => handleTagToggle(tag.id)}
                        aria-pressed={isSelected}
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleTagToggle(tag.id);
                            }
                        }}
                    >
                        <span className="dyss-tag__icon" role="img" aria-label={tag.label}>
                            {tag.icon}
                        </span>
                        <span className="dyss-tag__label">{tag.label}</span>
                    </button>
                );
            })}
        </div>
    );

    return (
        <div className="dyss-feedback">
            <h3 className="dyss-feedback__title">이 제안이 도움이 되었나요?</h3>

            <form onSubmit={handleSubmit} className="dyss-feedback__form">
                {/* 별점 평가 */}
                <div className="dyss-form-group">
                    <label className="dyss-label" id="rating-label">
                        만족도 평가
                    </label>
                    <StarRating />
                    {errors.rating && (
                        <span className="dyss-form-error" role="alert">
                            {errors.rating}
                        </span>
                    )}
                </div>

                {/* 태그 선택 */}
                <div className="dyss-form-group">
                    <label className="dyss-label" id="tags-label">
                        어떤 점이 좋았나요? (복수 선택 가능)
                    </label>
                    <TagSelector />
                    {errors.tags && (
                        <span className="dyss-form-error" role="alert">
                            {errors.tags}
                        </span>
                    )}
                </div>

                {/* 코멘트 입력 */}
                <div className="dyss-form-group">
                    <label className="dyss-label" htmlFor="feedback-comment">
                        추가 의견
                    </label>
                    <textarea
                        id="feedback-comment"
                        className={`dyss-textarea ${errors.comment ? 'dyss-textarea--error' : ''}`}
                        placeholder="이 제안에 대한 구체적인 의견을 들려주세요..."
                        value={comment}
                        onChange={(e) => handleCommentChange(e.target.value)}
                        rows={4}
                        aria-describedby={errors.comment ? 'comment-error' : undefined}
                    />
                    {errors.comment && (
                        <span id="comment-error" className="dyss-form-error" role="alert">
                            {errors.comment}
                        </span>
                    )}
                    <div className="dyss-textarea__helper">
                        {comment.length}/500자
                    </div>
                </div>

                {/* 제출 버튼 */}
                <button
                    type="submit"
                    className="dyss-btn dyss-btn--primary dyss-btn--full"
                    disabled={isSubmitting}
                    aria-describedby="submit-status"
                >
                    {isSubmitting ? '제출 중...' : '피드백 제출'}
                </button>

                {isSubmitting && (
                    <div id="submit-status" className="dyss-sr-only" aria-live="polite">
                        피드백을 제출하고 있습니다
                    </div>
                )}
            </form>

            <style jsx>{`
                .dyss-feedback {
                    background: var(--dyss-color-white);
                    border-radius: var(--dyss-radius-lg);
                    box-shadow: var(--dyss-shadow-md);
                    padding: var(--dyss-space-xl);
                    max-width: 600px;
                    margin: 0 auto;
                }

                .dyss-feedback__title {
                    font-size: var(--dyss-font-size-xl);
                    font-weight: var(--dyss-font-weight-semibold);
                    color: var(--dyss-color-text-primary);
                    margin-bottom: var(--dyss-space-xl);
                    text-align: center;
                }

                .dyss-feedback__form {
                    display: flex;
                    flex-direction: column;
                    gap: var(--dyss-space-lg);
                }

                .dyss-feedback__rating {
                    display: flex;
                    gap: var(--dyss-space-sm);
                    justify-content: center;
                    margin-top: var(--dyss-space-md);
                }

                .dyss-star {
                    background: none;
                    border: none;
                    font-size: var(--dyss-font-size-3xl);
                    cursor: pointer;
                    padding: var(--dyss-space-xs);
                    border-radius: var(--dyss-radius-md);
                    transition: all var(--dyss-transition-fast);
                    color: var(--dyss-color-gray-300);
                }

                .dyss-star:hover,
                .dyss-star:focus-visible {
                    background: var(--dyss-color-primary-50);
                    transform: scale(1.1);
                }

                .dyss-star--active {
                    color: var(--dyss-color-warning);
                }

                .dyss-feedback__tags {
                    display: flex;
                    gap: var(--dyss-space-sm);
                    flex-wrap: wrap;
                    justify-content: center;
                    margin-top: var(--dyss-space-md);
                }

                .dyss-tag {
                    display: flex;
                    align-items: center;
                    gap: var(--dyss-space-xs);
                    padding: var(--dyss-space-sm) var(--dyss-space-md);
                    border: 2px solid var(--dyss-color-border-primary);
                    border-radius: var(--dyss-radius-full);
                    background: var(--dyss-color-white);
                    color: var(--dyss-color-text-secondary);
                    font-size: var(--dyss-font-size-sm);
                    font-weight: var(--dyss-font-weight-medium);
                    cursor: pointer;
                    transition: all var(--dyss-transition-fast);
                }

                .dyss-tag:hover,
                .dyss-tag:focus-visible {
                    border-color: var(--dyss-color-primary);
                    background: var(--dyss-color-primary-50);
                    transform: translateY(-1px);
                }

                .dyss-tag--active {
                    background: var(--dyss-color-primary);
                    color: var(--dyss-color-white);
                    border-color: var(--dyss-color-primary);
                }

                .dyss-tag__icon {
                    font-size: var(--dyss-font-size-sm);
                }

                .dyss-tag__label {
                    white-space: nowrap;
                }

                .dyss-textarea {
                    resize: vertical;
                    min-height: 100px;
                    font-family: var(--dyss-font-family-primary);
                }

                .dyss-textarea--error {
                    border-color: var(--dyss-color-error);
                    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
                }

                .dyss-textarea__helper {
                    font-size: var(--dyss-font-size-xs);
                    color: var(--dyss-color-text-tertiary);
                    text-align: right;
                    margin-top: var(--dyss-space-xs);
                }

                .dyss-form-error {
                    display: block;
                    font-size: var(--dyss-font-size-sm);
                    color: var(--dyss-color-error);
                    margin-top: var(--dyss-space-xs);
                }

                /* 접근성 향상 */
                .dyss-star:focus-visible,
                .dyss-tag:focus-visible {
                    outline: 2px solid var(--dyss-color-primary);
                    outline-offset: 2px;
                }

                /* 반응형 디자인 */
                @media (max-width: 768px) {
                    .dyss-feedback {
                        padding: var(--dyss-space-lg);
                        margin: 0 var(--dyss-space-md);
                    }

                    .dyss-feedback__rating {
                        gap: var(--dyss-space-xs);
                    }

                    .dyss-star {
                        font-size: var(--dyss-font-size-2xl);
                    }

                    .dyss-feedback__tags {
                        gap: var(--dyss-space-xs);
                    }

                    .dyss-tag {
                        padding: var(--dyss-space-xs) var(--dyss-space-sm);
                        font-size: var(--dyss-font-size-xs);
                    }
                }

                @media (max-width: 480px) {
                    .dyss-feedback__tags {
                        flex-direction: column;
                        align-items: center;
                    }

                    .dyss-tag {
                        width: 100%;
                        justify-content: center;
                        max-width: 200px;
                    }
                }
            `}</style>
        </div>
    );
};

export default FeedbackWidget;
