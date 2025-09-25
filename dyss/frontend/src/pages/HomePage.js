// frontend/src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { ref, uploadBytes } from 'firebase/storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { storage, db } from '../firebaseConfig';
import Header from '../components/Header';
import PromptInput from '../components/PromptInput';
import ReportDisplay from '../components/ReportDisplay';

function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docId, setDocId] = useState(null);
  const [firebaseStatus, setFirebaseStatus] = useState('checking');

  // Firebase 연결 상태 확인
  useEffect(() => {
    const checkFirebaseConnection = async () => {
      try {
        console.log('🔍 Firebase 연결 상태 확인 중...');
        
        // Firestore 초기화 오류 확인
        if (window.firebaseInitError) {
          console.error('🚨 Firebase 초기화 오류 감지:', window.firebaseInitError);
          setError(window.firebaseInitError);
          setFirebaseStatus('error');
          return;
        }
        
        // Firestore 연결 테스트
        if (!db) {
          throw new Error('Firestore 데이터베이스가 초기화되지 않았습니다.');
        }
        
        console.log('✅ Firebase 연결 상태 양호');
        setFirebaseStatus('connected');
        
      } catch (connectionError) {
        console.error('❌ Firebase 연결 테스트 실패:', connectionError);
        setError(`데이터베이스 연결 오류: ${connectionError.message}`);
        setFirebaseStatus('error');
      }
    };
    
    checkFirebaseConnection();
  }, []);

  // Firestore 실시간 리스너 설정
  useEffect(() => {
    if (!docId || firebaseStatus !== 'connected') return;

    // Firestore 문서를 실시간으로 감시
    const unsubscribe = onSnapshot(
      doc(db, 'analyses', docId),
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          console.log('Document data:', data);

          // 상태에 따른 처리
          if (data.status === 'completed') {
            setAnalysisResult({
              jsonResult: data.analysisResult,
              summary: data.summary,
              fileName: data.fileName,
              completedAt: data.completedAt
            });
            setIsLoading(false);
            setError(null);
          } else if (data.status === 'failed') {
            setError(data.error || '분석 중 오류가 발생했습니다.');
            setIsLoading(false);
            setAnalysisResult(null);
          } else if (data.status === 'analyzing') {
            console.log('분석 진행 중...');
            // 분석 중 상태는 유지
          }
        }
      },
      (error) => {
        console.error('Firestore 리스너 오류:', error);
        setError('데이터베이스 연결 오류가 발생했습니다.');
        setIsLoading(false);
      }
    );

    // 컴포넌트 언마운트 시 리스너 정리
    return () => unsubscribe();
  }, [docId]);

  // 파일 선택 핸들러
  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setError(null); // 파일 선택 시 이전 에러 초기화
  };

  // 검색(업로드 및 분석) 핸들러
  const handleSearch = async () => {
    if (!selectedFile) {
      setError('이미지 파일을 선택해주세요.');
      return;
    }

    // 파일 유효성 검사
    if (!selectedFile.type.startsWith('image/')) {
      setError('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // 파일 크기 제한 (10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('파일 크기는 10MB 이하여야 합니다.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setAnalysisResult(null);

      // 고유 문서 ID 생성 (타임스탬프 + 랜덤 문자열)
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const uniqueDocId = `${timestamp}_${randomString}`;
      setDocId(uniqueDocId);

      // 파일 확장자 추출
      const fileExtension = selectedFile.name.split('.').pop();
      const fileName = `${uniqueDocId}.${fileExtension}`;

      // Firebase Storage에 이미지 업로드
      const storageRef = ref(storage, `images/${fileName}`);
      
      console.log('이미지 업로드 시작:', fileName);
      const snapshot = await uploadBytes(storageRef, selectedFile);
      console.log('이미지 업로드 완료:', snapshot.metadata.fullPath);

      // 업로드 성공 메시지
      console.log(`이미지가 성공적으로 업로드되었습니다. 문서 ID: ${uniqueDocId}`);
      
      // Firestore 리스너가 자동으로 상태 변경을 감지할 것임
      // Cloud Function이 자동으로 트리거되어 분석을 시작함

    } catch (error) {
      console.error('업로드 오류:', error);
      setError(`업로드 실패: ${error.message}`);
      setIsLoading(false);
    }
  };

  // 새로운 분석 시작 (리셋)
  const handleReset = () => {
    setIsLoading(false);
    setAnalysisResult(null);
    setError(null);
    setSelectedFile(null);
    setDocId(null);
  };

  return (
    <div className="homepage">
      <Header />
      <main className="main-content">
        <div className="input-section">
          <PromptInput
            onSearch={handleSearch}
            onFileSelect={handleFileSelect}
            isLoading={isLoading}
            onReset={handleReset}
            selectedFile={selectedFile}
          />
          {error && (
            <div className="error-message" style={{
              color: '#ff4444',
              padding: '10px',
              marginTop: '10px',
              backgroundColor: '#ffeeee',
              borderRadius: '5px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}
        </div>
        <div className="results-section">
          <ReportDisplay
            result={analysisResult}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </main>
      
      {/* Firebase 연결 상태 표시 */}
      <div style={{
        position: 'fixed',
        bottom: 10,
        right: 10,
        padding: '10px',
        backgroundColor: firebaseStatus === 'connected' ? 'rgba(0,128,0,0.8)' : 
                        firebaseStatus === 'error' ? 'rgba(255,0,0,0.8)' : 
                        'rgba(255,165,0,0.8)',
        color: 'white',
        fontSize: '12px',
        borderRadius: '5px',
        maxWidth: '300px',
        zIndex: 1000
      }}>
        <div>🔥 Firebase: {
          firebaseStatus === 'connected' ? '✅ 연결됨' :
          firebaseStatus === 'error' ? '❌ 오류' :
          '🔄 확인 중...'
        }</div>
        {process.env.NODE_ENV === 'development' && (
          <>
            <div>상태: {isLoading ? '분석 중' : '대기'}</div>
            {docId && <div>문서 ID: {docId}</div>}
            {selectedFile && <div>파일: {selectedFile.name}</div>}
          </>
        )}
      </div>
    </div>
  );
}

export default HomePage;