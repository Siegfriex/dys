// frontend/src/components/PromptInput.js
import React, { useRef } from 'react';
import './styles.css';

function PromptInput({ onSearch, onFileSelect, isLoading, onReset, selectedFile }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  const handleReset = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onReset) {
      onReset();
    }
  };

  return (
    <div className="prompt-input-container">
      <div className="input-group">
        <div className="file-upload-section">
          <input
            ref={fileInputRef}
            type="file"
            className="file-input"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isLoading}
            id="file-upload"
          />
          <label htmlFor="file-upload" className="file-label">
            {selectedFile ? selectedFile.name : '이미지 파일을 선택하세요'}
          </label>
        </div>
        
        <div className="button-group">
          <button
            className="search-button"
            onClick={onSearch}
            disabled={isLoading || !selectedFile}
          >
            {isLoading ? '분석 중...' : '분석 시작'}
          </button>
          
          {(selectedFile || isLoading) && (
            <button
              className="reset-button"
              onClick={handleReset}
              disabled={isLoading}
            >
              초기화
            </button>
          )}
        </div>
      </div>
      
      {isLoading && (
        <div className="loading-indicator">
          <div className="spinner"></div>
          <p>AI가 이미지를 분석하고 있습니다. 잠시만 기다려주세요...</p>
        </div>
      )}
    </div>
  );
}

export default PromptInput;