import React, { useState, useEffect, useRef } from 'react';

/**
 * ChatInterface 컴포넌트
 * 메시지 버블, 타이핑 인디케이터, 이미지 미리보기
 */
const ChatInterface = ({
    messages = [],
    onSendMessage,
    isTyping = false,
    placeholder = "메시지를 입력하세요...",
    disabled = false
}) => {
    const [inputValue, setInputValue] = useState('');
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    // 메시지 전송 핸들러
    const handleSendMessage = () => {
        if (inputValue.trim() && onSendMessage && !disabled) {
            onSendMessage(inputValue.trim());
            setInputValue('');
            // 텍스트아리아 높이 초기화
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    // 키보드 핸들러
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // 입력값 변경 핸들러 (자동 높이 조절)
    const handleInputChange = (e) => {
        const value = e.target.value;
        setInputValue(value);

        // 자동 높이 조절
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
        }
    };

    // 메시지 타입별 아이콘
    const getMessageIcon = (type) => {
        switch (type) {
            case 'user': return '👤';
            case 'assistant': return '🤖';
            case 'system': return '⚙️';
            default: return '💬';
        }
    };

    // 메시지 타입별 스타일
    const getMessageStyle = (type) => {
        switch (type) {
            case 'user':
                return {
                    background: 'var(--dyss-color-primary)',
                    color: 'white',
                    alignSelf: 'flex-end'
                };
            case 'assistant':
                return {
                    background: 'var(--dyss-color-bg-secondary)',
                    color: 'var(--dyss-color-text-primary)',
                    alignSelf: 'flex-start'
                };
            case 'system':
                return {
                    background: 'var(--dyss-color-warning)',
                    color: 'white',
                    alignSelf: 'center',
                    textAlign: 'center'
                };
            default:
                return {
                    background: 'var(--dyss-color-gray-100)',
                    color: 'var(--dyss-color-text-primary)',
                    alignSelf: 'flex-start'
                };
        }
    };

    // 메시지 아이템 컴포넌트
    const MessageItem = ({ message, isLast }) => {
        const isUser = message.type === 'user';
        const messageStyle = getMessageStyle(message.type);

        return (
            <div className={`dyss-message-item ${isUser ? 'dyss-message-item--user' : 'dyss-message-item--assistant'}`}>
                <div className="dyss-message-item__avatar">
                    <span role="img" aria-label={message.type}>
                        {getMessageIcon(message.type)}
                    </span>
                </div>

                <div className="dyss-message-item__content">
                    <div
                        className="dyss-message-bubble"
                        style={messageStyle}
                    >
                        {message.content}

                        {/* 이미지 첨부 */}
                        {message.images && message.images.length > 0 && (
                            <div className="dyss-message-images">
                                {message.images.map((image, index) => (
                                    <div key={index} className="dyss-message-image">
                                        <img
                                            src={image.url}
                                            alt={image.alt || '업로드된 이미지'}
                                            loading="lazy"
                                            onClick={() => setIsPreviewMode(true)}
                                        />
                                        {image.caption && (
                                            <p className="dyss-message-image__caption">
                                                {image.caption}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* 코드 블록 */}
                        {message.code && (
                            <div className="dyss-message-code">
                                <pre><code>{message.code}</code></pre>
                                <button
                                    className="dyss-message-code__copy"
                                    onClick={() => navigator.clipboard.writeText(message.code)}
                                    aria-label="코드 복사"
                                >
                                    📋
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="dyss-message-item__meta">
                        <span className="dyss-message-item__time">
                            {new Date(message.timestamp).toLocaleTimeString('ko-KR', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </span>
                        {message.status && (
                            <span className={`dyss-message-status dyss-message-status--${message.status}`}>
                                {message.status === 'sending' && '전송 중...'}
                                {message.status === 'sent' && '✓'}
                                {message.status === 'error' && '⚠️ 오류'}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // 타이핑 인디케이터 컴포넌트
    const TypingIndicator = () => (
        <div className="dyss-typing-indicator">
            <div className="dyss-typing-indicator__avatar">
                <span role="img" aria-label="assistant">🤖</span>
            </div>
            <div className="dyss-typing-indicator__content">
                <div className="dyss-typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    );

    // 메시지 목록 끝으로 스크롤
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    return (
        <div className="dyss-chat-interface">
            {/* 메시지 목록 */}
            <div className="dyss-chat-messages">
                {messages.length === 0 ? (
                    <div className="dyss-chat-empty">
                        <p className="dyss-chat-empty__text">
                            대화를 시작해보세요! 💬
                        </p>
                    </div>
                ) : (
                    messages.map((message, index) => (
                        <MessageItem
                            key={message.id || index}
                            message={message}
                            isLast={index === messages.length - 1}
                        />
                    ))
                )}

                {isTyping && <TypingIndicator />}
                <div ref={messagesEndRef} />
            </div>

            {/* 메시지 입력 */}
            <div className="dyss-chat-input">
                <div className="dyss-chat-input__container">
                    <textarea
                        ref={textareaRef}
                        className="dyss-chat-input__textarea"
                        placeholder={placeholder}
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        disabled={disabled}
                        rows={1}
                        maxLength={2000}
                        aria-label="메시지 입력"
                    />

                    <div className="dyss-chat-input__actions">
                        <button
                            className="dyss-chat-input__send"
                            onClick={handleSendMessage}
                            disabled={!inputValue.trim() || disabled}
                            aria-label="메시지 전송"
                        >
                            🚀
                        </button>
                    </div>
                </div>

                <div className="dyss-chat-input__helper">
                    <span className="dyss-chat-input__counter">
                        {inputValue.length}/2000
                    </span>
                    <span className="dyss-chat-input__tip">
                        Shift + Enter로 줄바꿈
                    </span>
                </div>
            </div>

            {/* 이미지 미리보기 모달 */}
            {isPreviewMode && (
                <div className="dyss-image-preview">
                    <div className="dyss-image-preview__backdrop" onClick={() => setIsPreviewMode(false)} />
                    <div className="dyss-image-preview__modal">
                        <button
                            className="dyss-image-preview__close"
                            onClick={() => setIsPreviewMode(false)}
                            aria-label="미리보기 닫기"
                        >
                            ✕
                        </button>
                        <img
                            src="preview-image-url"
                            alt="이미지 미리보기"
                            className="dyss-image-preview__image"
                        />
                    </div>
                </div>
            )}

            <style jsx>{`
                .dyss-chat-interface {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    max-height: 600px;
                }

                .dyss-chat-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: var(--dyss-space-lg);
                    display: flex;
                    flex-direction: column;
                    gap: var(--dyss-space-lg);
                }

                .dyss-chat-empty {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    min-height: 200px;
                }

                .dyss-chat-empty__text {
                    font-size: var(--dyss-font-size-lg);
                    color: var(--dyss-color-text-secondary);
                    text-align: center;
                }

                .dyss-message-item {
                    display: flex;
                    gap: var(--dyss-space-md);
                    max-width: 80%;
                }

                .dyss-message-item--user {
                    align-self: flex-end;
                    flex-direction: row-reverse;
                }

                .dyss-message-item__avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: var(--dyss-color-bg-secondary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: var(--dyss-font-size-sm);
                    flex-shrink: 0;
                }

                .dyss-message-item__content {
                    display: flex;
                    flex-direction: column;
                    gap: var(--dyss-space-xs);
                }

                .dyss-message-bubble {
                    padding: var(--dyss-space-md) var(--dyss-space-lg);
                    border-radius: var(--dyss-radius-lg);
                    max-width: 400px;
                    word-wrap: break-word;
                    white-space: pre-wrap;
                    line-height: var(--dyss-line-height-relaxed);
                }

                .dyss-message-bubble p {
                    margin: 0 0 var(--dyss-space-sm) 0;
                }

                .dyss-message-bubble p:last-child {
                    margin-bottom: 0;
                }

                .dyss-message-images {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: var(--dyss-space-sm);
                    margin-top: var(--dyss-space-md);
                }

                .dyss-message-image img {
                    width: 100%;
                    height: auto;
                    border-radius: var(--dyss-radius-md);
                    cursor: pointer;
                    transition: transform var(--dyss-transition-fast);
                }

                .dyss-message-image img:hover {
                    transform: scale(1.02);
                }

                .dyss-message-image__caption {
                    font-size: var(--dyss-font-size-xs);
                    color: var(--dyss-color-text-secondary);
                    margin-top: var(--dyss-space-xs);
                    font-style: italic;
                }

                .dyss-message-code {
                    background: var(--dyss-color-gray-900);
                    color: var(--dyss-color-gray-100);
                    padding: var(--dyss-space-md);
                    border-radius: var(--dyss-radius-md);
                    margin-top: var(--dyss-space-md);
                    position: relative;
                    overflow-x: auto;
                }

                .dyss-message-code pre {
                    margin: 0;
                    font-family: var(--dyss-font-family-mono);
                    font-size: var(--dyss-font-size-sm);
                }

                .dyss-message-code code {
                    white-space: pre;
                }

                .dyss-message-code__copy {
                    position: absolute;
                    top: var(--dyss-space-xs);
                    right: var(--dyss-space-xs);
                    background: none;
                    border: none;
                    color: var(--dyss-color-gray-400);
                    cursor: pointer;
                    font-size: var(--dyss-font-size-sm);
                    padding: var(--dyss-space-xs);
                    border-radius: var(--dyss-radius-sm);
                    transition: all var(--dyss-transition-fast);
                }

                .dyss-message-code__copy:hover {
                    background: var(--dyss-color-gray-800);
                    color: var(--dyss-color-gray-100);
                }

                .dyss-message-item__meta {
                    display: flex;
                    align-items: center;
                    gap: var(--dyss-space-xs);
                    font-size: var(--dyss-font-size-xs);
                    color: var(--dyss-color-text-tertiary);
                }

                .dyss-message-status {
                    font-size: var(--dyss-font-size-xs);
                }

                .dyss-message-status--sending {
                    color: var(--dyss-color-warning);
                }

                .dyss-message-status--sent {
                    color: var(--dyss-color-success);
                }

                .dyss-message-status--error {
                    color: var(--dyss-color-error);
                }

                .dyss-typing-indicator {
                    display: flex;
                    gap: var(--dyss-space-md);
                    align-items: flex-start;
                    max-width: 80%;
                    align-self: flex-start;
                }

                .dyss-typing-indicator__avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: var(--dyss-color-bg-secondary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: var(--dyss-font-size-sm);
                    flex-shrink: 0;
                }

                .dyss-typing-indicator__content {
                    background: var(--dyss-color-bg-secondary);
                    padding: var(--dyss-space-md) var(--dyss-space-lg);
                    border-radius: var(--dyss-radius-lg);
                }

                .dyss-typing-dots {
                    display: flex;
                    gap: var(--dyss-space-xs);
                    align-items: center;
                }

                .dyss-typing-dots span {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: var(--dyss-color-text-secondary);
                    animation: typing-dot 1.4s infinite ease-in-out;
                }

                .dyss-typing-dots span:nth-child(2) {
                    animation-delay: 0.2s;
                }

                .dyss-typing-dots span:nth-child(3) {
                    animation-delay: 0.4s;
                }

                .dyss-chat-input {
                    border-top: 1px solid var(--dyss-color-border-primary);
                    padding: var(--dyss-space-lg);
                    background: var(--dyss-color-white);
                }

                .dyss-chat-input__container {
                    display: flex;
                    gap: var(--dyss-space-sm);
                    align-items: flex-end;
                }

                .dyss-chat-input__textarea {
                    flex: 1;
                    min-height: 44px;
                    max-height: 120px;
                    padding: var(--dyss-space-md);
                    border: 1px solid var(--dyss-color-border-primary);
                    border-radius: var(--dyss-radius-lg);
                    font-family: var(--dyss-font-family-primary);
                    font-size: var(--dyss-font-size-base);
                    line-height: var(--dyss-line-height-normal);
                    resize: none;
                    background: var(--dyss-color-white);
                    color: var(--dyss-color-text-primary);
                    transition: border-color var(--dyss-transition-fast);
                }

                .dyss-chat-input__textarea:focus {
                    outline: none;
                    border-color: var(--dyss-color-primary);
                    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
                }

                .dyss-chat-input__textarea:disabled {
                    background: var(--dyss-color-bg-secondary);
                    color: var(--dyss-color-text-tertiary);
                    cursor: not-allowed;
                }

                .dyss-chat-input__actions {
                    display: flex;
                    gap: var(--dyss-space-xs);
                }

                .dyss-chat-input__send {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: var(--dyss-color-primary);
                    color: white;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: var(--dyss-font-size-lg);
                    transition: all var(--dyss-transition-fast);
                    flex-shrink: 0;
                }

                .dyss-chat-input__send:hover:not(:disabled) {
                    background: var(--dyss-color-primary-600);
                    transform: scale(1.05);
                }

                .dyss-chat-input__send:disabled {
                    background: var(--dyss-color-gray-300);
                    cursor: not-allowed;
                    transform: none;
                }

                .dyss-chat-input__helper {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: var(--dyss-space-sm);
                    font-size: var(--dyss-font-size-xs);
                    color: var(--dyss-color-text-tertiary);
                }

                .dyss-chat-input__counter {
                    color: var(--dyss-color-warning);
                }

                .dyss-chat-input__tip {
                    opacity: 0.7;
                }

                .dyss-image-preview {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: var(--dyss-z-modal);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .dyss-image-preview__backdrop {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.8);
                }

                .dyss-image-preview__modal {
                    position: relative;
                    max-width: 90vw;
                    max-height: 90vh;
                    z-index: 2;
                }

                .dyss-image-preview__close {
                    position: absolute;
                    top: -40px;
                    right: 0;
                    background: none;
                    border: none;
                    color: white;
                    font-size: var(--dyss-font-size-xl);
                    cursor: pointer;
                    padding: var(--dyss-space-sm);
                }

                .dyss-image-preview__image {
                    max-width: 100%;
                    max-height: 100%;
                    border-radius: var(--dyss-radius-md);
                    box-shadow: var(--dyss-shadow-2xl);
                }

                /* 애니메이션 */
                @keyframes typing-dot {
                    0%, 60%, 100% {
                        transform: translateY(0);
                        opacity: 0.4;
                    }
                    30% {
                        transform: translateY(-10px);
                        opacity: 1;
                    }
                }

                /* 스크롤바 스타일링 */
                .dyss-chat-messages::-webkit-scrollbar {
                    width: 6px;
                }

                .dyss-chat-messages::-webkit-scrollbar-track {
                    background: var(--dyss-color-bg-secondary);
                }

                .dyss-chat-messages::-webkit-scrollbar-thumb {
                    background: var(--dyss-color-border-primary);
                    border-radius: var(--dyss-radius-full);
                }

                .dyss-chat-messages::-webkit-scrollbar-thumb:hover {
                    background: var(--dyss-color-gray-400);
                }

                /* 반응형 디자인 */
                @media (max-width: 768px) {
                    .dyss-chat-interface {
                        height: 100vh;
                        max-height: none;
                    }

                    .dyss-chat-messages {
                        padding: var(--dyss-space-md);
                        gap: var(--dyss-space-md);
                    }

                    .dyss-message-item {
                        max-width: 90%;
                    }

                    .dyss-message-bubble {
                        max-width: none;
                    }

                    .dyss-message-images {
                        grid-template-columns: 1fr;
                    }

                    .dyss-chat-input {
                        padding: var(--dyss-space-md);
                    }

                    .dyss-chat-input__container {
                        gap: var(--dyss-space-xs);
                    }

                    .dyss-chat-input__textarea {
                        min-height: 40px;
                        padding: var(--dyss-space-sm) var(--dyss-space-md);
                    }

                    .dyss-chat-input__send {
                        width: 40px;
                        height: 40px;
                        font-size: var(--dyss-font-size-base);
                    }
                }
            `}</style>
        </div>
    );
};

export default ChatInterface;
