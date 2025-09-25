// frontend/src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Firebase 설정 - 수정된 Storage 버킷
const firebaseConfig = {
  apiKey: "AIzaSyDHdRDaX335FV0hnRv_Bp_EG9FQeU6UWms",
  authDomain: "dyss-7374.firebaseapp.com",
  projectId: "dyss-7374",
  storageBucket: "dyss-7374.firebasestorage.app",  // Firebase Storage 기본 버킷
  messagingSenderId: "551486028791",
  appId: "1:551486028791:web:87a33abfe406b6ae400cf2",
  measurementId: "G-T6CLCZKZF2"
};

// Firebase 초기화 with 강화된 에러 처리
let app;
let storage;
let db;
let analytics = null;

try {
  console.log('🔥 Firebase 초기화 시작...');
  console.log('📋 설정:', {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    storageBucket: firebaseConfig.storageBucket
  });
  
  app = initializeApp(firebaseConfig);
  console.log('✅ Firebase App 초기화 성공');
  
  // Storage 초기화
  try {
    storage = getStorage(app);
    console.log('✅ Firebase Storage 초기화 성공');
  } catch (storageError) {
    console.error('❌ Firebase Storage 초기화 실패:', storageError);
  }
  
  // Firestore 초기화
  try {
    db = getFirestore(app);
    console.log('✅ Firebase Firestore 초기화 성공');
    console.log('📊 Firestore 설정:', {
      app: db.app.name,
      settings: db._settings || 'default'
    });
  } catch (firestoreError) {
    console.error('❌ Firebase Firestore 초기화 실패:', firestoreError);
    throw new Error(`Firestore 초기화 실패: ${firestoreError.message}`);
  }
  
  // Analytics 초기화 (프로덕션에서만)
  if (typeof window !== 'undefined') {
    try {
      analytics = getAnalytics(app);
      console.log('✅ Firebase Analytics 초기화 성공');
    } catch (error) {
      console.log('⚠️ Analytics 사용 불가:', error.message);
    }
  }
  
} catch (initError) {
  console.error('🚨 Firebase 초기화 치명적 오류:', initError);
  console.error('설정 정보:', firebaseConfig);
  
  // 사용자에게 표시할 에러 메시지
  if (typeof window !== 'undefined') {
    window.firebaseInitError = `데이터베이스 연결 실패: ${initError.message}`;
  }
  throw initError;
}

export { storage, db, analytics };

export default app;