// frontend/src/components/ReportDisplay.js
import React from 'react';
import './styles.css';

function ReportDisplay({ result, isLoading, error }) {
  return (
    <div className="report-display-container">
      <div className="report-header">
        <h2>분석 결과</h2>
      </div>
      <div className="report-content">
        {isLoading && (
          <div className="loading-message">
            <div className="loading-spinner">
              <div className="spinner"></div>
            </div>
            <p>AI가 이미지를 분석하고 있습니다...</p>
            <p className="loading-sub">잠시만 기다려주세요. 보통 30초 내외로 완료됩니다.</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="error-display">
            <h3>⚠️ 오류 발생</h3>
            <p className="error-text">{error}</p>
          </div>
        )}

        {result && !isLoading && (
          <div className="analysis-results">
            <div className="result-metadata">
              <p className="file-info">
                <strong>파일명:</strong> {result.fileName}
              </p>
              {result.completedAt && (
                <p className="completion-time">
                  <strong>분석 완료:</strong> {new Date(result.completedAt?.toDate ? result.completedAt.toDate() : result.completedAt).toLocaleString('ko-KR')}
                </p>
              )}
            </div>

            <div className="natural-language-report">
              <h3>✨ AI 분석 요약</h3>
              <div className="summary-box">
                <p className="report-text">{result.summary}</p>
              </div>
            </div>

            <div className="json-report">
              <h3>📊 상세 분석 데이터</h3>
              <div className="json-container">
                <pre className="json-display">
                  {JSON.stringify(result.jsonResult, null, 2)}
                </pre>
              </div>
              
              {result.jsonResult && (
                <div className="parsed-details">
                  <div className="detail-grid">
                    {result.jsonResult.mainSubject && (
                      <div className="detail-item">
                        <strong>주요 주제:</strong> {result.jsonResult.mainSubject}
                      </div>
                    )}
                    {result.jsonResult.mood && (
                      <div className="detail-item">
                        <strong>분위기:</strong> {result.jsonResult.mood}
                      </div>
                    )}
                    {result.jsonResult.style && (
                      <div className="detail-item">
                        <strong>스타일:</strong> {result.jsonResult.style}
                      </div>
                    )}
                    {result.jsonResult.quality && (
                      <div className="detail-item">
                        <strong>품질:</strong> {result.jsonResult.quality}
                      </div>
                    )}
                  </div>
                  
                  {result.jsonResult.colors && result.jsonResult.colors.length > 0 && (
                    <div className="color-palette">
                      <strong>색상 팔레트:</strong>
                      <div className="colors">
                        {result.jsonResult.colors.map((color, index) => (
                          <span key={index} className="color-tag">
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {result.jsonResult.objects && result.jsonResult.objects.length > 0 && (
                    <div className="objects-list">
                      <strong>감지된 객체:</strong>
                      <div className="objects">
                        {result.jsonResult.objects.map((object, index) => (
                          <span key={index} className="object-tag">
                            {object}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {result.jsonResult.suggestions && result.jsonResult.suggestions.length > 0 && (
                    <div className="suggestions">
                      <strong>활용 제안:</strong>
                      <ul>
                        {result.jsonResult.suggestions.map((suggestion, index) => (
                          <li key={index}>{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {!result && !isLoading && !error && (
          <div className="empty-state">
            <div className="empty-icon">📷</div>
            <h3>이미지 분석 준비 완료</h3>
            <p>위에서 이미지를 선택하고 '분석 시작' 버튼을 클릭하세요.</p>
            <p className="empty-sub">AI가 이미지를 자세히 분석하여 유용한 정보를 제공합니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportDisplay;