import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

/**
 * Cloud Functions 호출 유틸리티
 * 
 * 모든 Cloud Functions는 asia-northeast3 리전에 배포됩니다.
 * Functions 초기화는 firebase.js에서 수행됩니다.
 */

/**
 * testOpenAI 함수 호출
 * 
 * OpenAI API Key가 Secret Manager에 올바르게 설정되어 있는지 테스트합니다.
 * 
 * @returns {Promise<{message: string}>} OpenAI 연동 준비 상태 메시지
 * @throws {Error} 함수 호출 실패 시 에러
 * 
 * @example
 * ```javascript
 * import { callTestOpenAI } from "@/lib/functions";
 * 
 * try {
 *   const result = await callTestOpenAI();
 *   console.log(result.message); // "OpenAI integration ready (Secret Key Loaded)"
 * } catch (error) {
 *   console.error("Failed to call testOpenAI:", error);
 * }
 * ```
 */
export const callTestOpenAI = async () => {
  if (!functions) {
    throw new Error("Firebase Functions not initialized");
  }

  const testOpenAI = httpsCallable(functions, "testOpenAI");
  const result = await testOpenAI();
  return result.data;
};

/**
 * helloWorld 함수 호출 (예제)
 * 
 * HTTP 함수 호출 예제입니다.
 * 
 * @returns {Promise<string>} "Hello from Firebase!" 메시지
 * @throws {Error} 함수 호출 실패 시 에러
 */
export const callHelloWorld = async () => {
  if (!functions) {
    throw new Error("Firebase Functions not initialized");
  }

  const helloWorld = httpsCallable(functions, "helloWorld");
  const result = await helloWorld();
  return result.data;
};

