// frontend/src/components/ReportDisplay.js
import React from 'react';
import './styles.css';

function ReportDisplay({ result, isLoading, error }) {
  return (
    <div className="report-display-container">
      <div className="report-header">
        <h2>🎨 현대미술 작가 평가 리포트</h2>
      </div>
      <div className="report-content">
        {isLoading && (
          <div className="loading-message">
            <div className="loading-spinner">
              <div className="spinner"></div>
            </div>
            <p>AI가 작품을 분석하고 있습니다...</p>
            <p className="loading-sub">작가 식별 및 4대 축 평가 진행 중 (30초 내외 소요)</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="error-display">
            <h3>⚠️ 분석 오류</h3>
            <p className="error-text">{error}</p>
          </div>
        )}

        {result && !isLoading && (
          <div className="analysis-results">
            <div className="result-metadata">
              <p className="file-info">
                <strong>분석 파일:</strong> {result.fileName}
              </p>
              {result.completedAt && (
                <p className="completion-time">
                  <strong>분석 완료:</strong> {new Date(result.completedAt?.toDate ? result.completedAt.toDate() : result.completedAt).toLocaleString('ko-KR')}
                </p>
              )}
            </div>

            {/* 투자 리포트 요약 */}
            <div className="natural-language-report">
              <h3>📋 투자 어드바이저 리포트</h3>
              <div className="summary-box">
                <pre className="report-text">{result.summary}</pre>
              </div>
            </div>

            {/* 작가 식별 섹션 */}
            {result.jsonResult?.artist_identification && (
              <div className="artist-identification">
                <h3>🎭 작가 식별</h3>
                <div className="artist-card">
                  <div className="artist-name">
                    <strong>작가명:</strong> {result.jsonResult.artist_identification.name}
                  </div>
                  <div className="confidence-badge">
                    <span className={`confidence-level ${result.jsonResult.artist_identification.confidence}`}>
                      확신도: {result.jsonResult.artist_identification.confidence.toUpperCase()}
                    </span>
                  </div>
                  <div className="reasoning">
                    <strong>식별 근거:</strong> {result.jsonResult.artist_identification.reasoning}
                  </div>
                </div>
              </div>
            )}

            {/* 4대 축 평가 레이더 차트 */}
            {result.jsonResult?.four_pillars_analysis && (
              <div className="four-pillars-analysis">
                <h3>📊 4대 축 평가</h3>
                <div className="pillars-grid">
                  <div className="pillar-item institution">
                    <div className="pillar-header">
                      <h4>🏛️ 제도 (Institution)</h4>
                      <span className="score">{result.jsonResult.four_pillars_analysis.institution.score}/100</span>
                    </div>
                    <div className="score-bar">
                      <div 
                        className="score-fill institution-fill" 
                        style={{width: `${result.jsonResult.four_pillars_analysis.institution.score}%`}}
                      ></div>
                    </div>
                    <p className="pillar-summary">{result.jsonResult.four_pillars_analysis.institution.summary}</p>
                    <div className="key-indicators">
                      {result.jsonResult.four_pillars_analysis.institution.key_indicators?.map((indicator, index) => (
                        <span key={index} className="indicator-tag">{indicator}</span>
                      ))}
                    </div>
                  </div>

                  <div className="pillar-item academia">
                    <div className="pillar-header">
                      <h4>🎓 학술 (Academia)</h4>
                      <span className="score">{result.jsonResult.four_pillars_analysis.academia.score}/100</span>
                    </div>
                    <div className="score-bar">
                      <div 
                        className="score-fill academia-fill" 
                        style={{width: `${result.jsonResult.four_pillars_analysis.academia.score}%`}}
                      ></div>
                    </div>
                    <p className="pillar-summary">{result.jsonResult.four_pillars_analysis.academia.summary}</p>
                    <div className="key-indicators">
                      {result.jsonResult.four_pillars_analysis.academia.key_indicators?.map((indicator, index) => (
                        <span key={index} className="indicator-tag">{indicator}</span>
                      ))}
                    </div>
                  </div>

                  <div className="pillar-item discourse">
                    <div className="pillar-header">
                      <h4>💬 담론 (Discourse)</h4>
                      <span className="score">{result.jsonResult.four_pillars_analysis.discourse.score}/100</span>
                    </div>
                    <div className="score-bar">
                      <div 
                        className="score-fill discourse-fill" 
                        style={{width: `${result.jsonResult.four_pillars_analysis.discourse.score}%`}}
                      ></div>
                    </div>
                    <p className="pillar-summary">{result.jsonResult.four_pillars_analysis.discourse.summary}</p>
                    <div className="key-indicators">
                      {result.jsonResult.four_pillars_analysis.discourse.key_indicators?.map((indicator, index) => (
                        <span key={index} className="indicator-tag">{indicator}</span>
                      ))}
                    </div>
                  </div>

                  <div className="pillar-item network">
                    <div className="pillar-header">
                      <h4>🌐 네트워크 (Network)</h4>
                      <span className="score">{result.jsonResult.four_pillars_analysis.network.score}/100</span>
                    </div>
                    <div className="score-bar">
                      <div 
                        className="score-fill network-fill" 
                        style={{width: `${result.jsonResult.four_pillars_analysis.network.score}%`}}
                      ></div>
                    </div>
                    <p className="pillar-summary">{result.jsonResult.four_pillars_analysis.network.summary}</p>
                    <div className="key-indicators">
                      {result.jsonResult.four_pillars_analysis.network.key_indicators?.map((indicator, index) => (
                        <span key={index} className="indicator-tag">{indicator}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 종합 점수 */}
                <div className="total-score">
                  <h4>📈 종합 평가 점수</h4>
                  <div className="total-score-display">
                    {Math.round(
                      (result.jsonResult.four_pillars_analysis.institution.score +
                       result.jsonResult.four_pillars_analysis.academia.score +
                       result.jsonResult.four_pillars_analysis.discourse.score +
                       result.jsonResult.four_pillars_analysis.network.score) / 4
                    )}/100
                  </div>
                </div>
              </div>
            )}

            {/* 작품 상세 정보 */}
            {result.jsonResult?.artwork_details && (
              <div className="artwork-details">
                <h3>🖼️ 작품 상세 정보</h3>
                <div className="artwork-grid">
                  <div className="artwork-item">
                    <strong>추정 작품명:</strong> {result.jsonResult.artwork_details.title_estimate}
                  </div>
                  <div className="artwork-item">
                    <strong>제작 시기:</strong> {result.jsonResult.artwork_details.period}
                  </div>
                  <div className="artwork-item">
                    <strong>재료/기법:</strong> {result.jsonResult.artwork_details.medium}
                  </div>
                  <div className="artwork-item">
                    <strong>미술 사조:</strong> {result.jsonResult.artwork_details.style_movement}
                  </div>
                </div>
                {result.jsonResult.artwork_details.visual_elements && (
                  <div className="visual-elements">
                    <strong>주요 시각 요소:</strong>
                    <div className="elements-tags">
                      {result.jsonResult.artwork_details.visual_elements.map((element, index) => (
                        <span key={index} className="element-tag">{element}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 시장 포지션 */}
            {result.jsonResult?.market_position && (
              <div className="market-position">
                <h3>💰 시장 포지션 & 투자 등급</h3>
                <div className="market-grid">
                  <div className="market-item">
                    <strong>경력 단계:</strong> 
                    <span className={`career-stage ${result.jsonResult.market_position.career_stage}`}>
                      {result.jsonResult.market_position.career_stage}
                    </span>
                  </div>
                  <div className="market-item">
                    <strong>추정 가격대:</strong> {result.jsonResult.market_position.price_range_usd}
                  </div>
                  <div className="market-item">
                    <strong>시장 트렌드:</strong> 
                    <span className={`trend ${result.jsonResult.market_position.trend}`}>
                      {result.jsonResult.market_position.trend}
                    </span>
                  </div>
                  <div className="market-item">
                    <strong>투자 등급:</strong> 
                    <span className={`investment-rating rating-${result.jsonResult.market_position.investment_rating?.split('-')[0]}`}>
                      {result.jsonResult.market_position.investment_rating}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 상세 JSON 데이터 (접기/펼치기) */}
            <details className="json-report">
              <summary>📄 상세 JSON 데이터 보기</summary>
              <div className="json-container">
                <pre className="json-display">
                  {JSON.stringify(result.jsonResult, null, 2)}
                </pre>
              </div>
            </details>
          </div>
        )}

        {!result && !isLoading && !error && (
          <div className="empty-state">
            <div className="empty-icon">🎨</div>
            <h3>현대미술 작품 분석 준비 완료</h3>
            <p>작품 이미지를 업로드하여 작가 식별 및 4대 축 평가를 시작하세요.</p>
            <p className="empty-sub">AI가 제도·학술·담론·네트워크 관점에서 종합 분석합니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportDisplay;