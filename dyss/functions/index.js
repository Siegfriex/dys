const { onObjectFinalized } = require("firebase-functions/v2/storage");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getStorage } = require("firebase-admin/storage");
const { logger } = require("firebase-functions");
const OpenAI = require("openai");
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');

// Initialize Firebase Admin with explicit bucket
initializeApp();
const db = getFirestore();
const storage = getStorage();

// Use default Firebase Storage bucket
const bucket = storage.bucket();

// Initialize Secret Manager Client
const secretManagerClient = new SecretManagerServiceClient();

/**
 * Secret Manager에서 OpenAI API 키를 가져오는 함수
 * @returns {Promise<string>} OpenAI API 키
 */
async function getOpenAiApiKey() {
  try {
    const [version] = await secretManagerClient.accessSecretVersion({
      name: 'projects/dyss-7374/secrets/openai-api-key/versions/latest',
    });
    const rawKey = version.payload.data.toString();
    
    // API 키 정리: 공백, 개행 문자 제거
    const cleanKey = rawKey.trim().replace(/[\r\n\s]/g, '');
    
    // API 키 유효성 검증
    if (!cleanKey.startsWith('sk-')) {
      throw new Error('Invalid OpenAI API key format');
    }
    
    logger.info('API key retrieved and validated successfully');
    return cleanKey;
  } catch (error) {
    logger.error('Failed to retrieve OpenAI API key from Secret Manager:', error);
    throw new Error('Failed to retrieve API key');
  }
}

/**
 * Cloud Storage 트리거: 이미지가 업로드되면 AI 분석을 시작
 * 트리거 경로: images/ 폴더의 모든 파일
 */
exports.analyzeImageOnUpload = onObjectFinalized(
  {
    cpu: 2,
    memory: "1GiB",
    timeoutSeconds: 540,
    region: "asia-northeast3",  // 서울 리전으로 통일
    // Firebase 기본 버킷 사용 (자동 감지)
  },
  async (event) => {
    const fileBucket = event.data.bucket;
    const filePath = event.data.name;
    const contentType = event.data.contentType;

    logger.info("Processing file:", { filePath, contentType });

    // images/ 폴더의 이미지 파일만 처리
    if (!filePath.startsWith("images/") || !contentType?.startsWith("image/")) {
      logger.info("Skipping non-image file or file outside images/ folder");
      return null;
    }

    // 파일명에서 확장자를 제외한 순수 이름을 documentId로 사용
    const fileName = filePath.split("/").pop();
    const documentId = fileName.split(".")[0];

    try {
      // Firestore에 분석 시작 상태 기록
      await db.collection("analyses").doc(documentId).set({
        fileName: fileName,
        filePath: filePath,
        status: "analyzing",
        createdAt: new Date(),
        updatedAt: new Date()
      });

      logger.info("Started analysis for:", documentId);

      // Cloud Storage에서 이미지 파일 다운로드 및 base64 변환
      const file = bucket.file(filePath);
      
      // 파일을 메모리로 다운로드
      const [fileBuffer] = await file.download();
      const base64Image = fileBuffer.toString('base64');
      const mimeType = contentType || 'image/jpeg';
      const dataUrl = `data:${mimeType};base64,${base64Image}`;

      logger.info("Downloaded and converted image to base64 for analysis");

      // 1단계: OpenAI Vision API로 이미지 분석 (base64 사용)
      const analysisResult = await analyzeImageWithAI(dataUrl);
      logger.info("AI analysis completed");

      // 2단계: JSON 결과를 자연어 요약으로 변환
      const summary = await generateNaturalLanguageSummary(analysisResult);
      logger.info("Natural language summary generated");

      // 3단계: Firestore에 최종 결과 저장
      await db.collection("analyses").doc(documentId).update({
        status: "completed",
        analysisResult: analysisResult,
        summary: summary,
        updatedAt: new Date(),
        completedAt: new Date()
      });

      logger.info("Analysis completed and saved for:", documentId);
      return { success: true, documentId };

    } catch (error) {
      logger.error("Error during analysis:", error);

      // 에러 발생 시 실패 상태로 업데이트
      await db.collection("analyses").doc(documentId).update({
        status: "failed",
        error: error.message,
        updatedAt: new Date(),
        failedAt: new Date()
      });

      throw error;
    }
  }
);

/**
 * OpenAI Vision API를 사용하여 이미지 분석
 * @param {string} imageUrl - 분석할 이미지의 URL
 * @returns {Object} - 구조화된 분석 결과
 */
async function analyzeImageWithAI(imageUrl) {
  // Secret Manager에서 API 키 가져오기
  const apiKey = await getOpenAiApiKey();
  const openai = new OpenAI({ apiKey });
  
  const prompt = `
이미지를 자세히 분석하고 다음 JSON 형식으로 응답해주세요:

{
  "mainSubject": "이미지의 주요 주제나 객체",
  "description": "이미지에 대한 상세한 설명",
  "colors": ["주요 색상들을 배열로"],
  "mood": "이미지의 전반적인 분위기나 느낌",
  "objects": ["식별된 객체들을 배열로"],
  "setting": "이미지의 배경이나 환경",
  "style": "이미지의 스타일이나 유형 (사진, 일러스트, 그림 등)",
  "quality": "이미지의 품질 평가",
  "suggestions": "이 이미지의 용도나 활용 방안에 대한 제안들을 배열로"
}

정확한 JSON 형식으로만 응답하고, 추가 설명은 하지 마세요.
`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // GPT-4 Turbo with vision
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    const content = response.choices[0].message.content;
    
    // JSON 파싱 시도 (```json 태그 제거)
    try {
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanContent);
    } catch (parseError) {
      logger.error("Failed to parse AI response as JSON:", content);
      // JSON 파싱 실패 시 기본 구조 반환
      return {
        mainSubject: "분석 결과 파싱 오류",
        description: content,
        error: "AI 응답을 JSON으로 파싱할 수 없습니다."
      };
    }

  } catch (error) {
    logger.error("OpenAI API call failed:", error);
    throw new Error(`AI 분석 실패: ${error.message}`);
  }
}

/**
 * JSON 분석 결과를 자연어 요약으로 변환
 * @param {Object} analysisResult - AI 분석 결과 JSON
 * @returns {string} - 자연어 요약
 */
async function generateNaturalLanguageSummary(analysisResult) {
  // Secret Manager에서 API 키 가져오기
  const apiKey = await getOpenAiApiKey();
  const openai = new OpenAI({ apiKey });
  
  const prompt = `
다음은 이미지 분석 결과입니다. 이 JSON 데이터를 바탕으로 일반 사용자가 이해하기 쉬운 자연어 요약을 작성해주세요.
요약은 친근하고 이해하기 쉬운 톤으로 작성하되, 200자 이내로 간결하게 작성해주세요.

분석 결과:
${JSON.stringify(analysisResult, null, 2)}

요약 작성 시 다음 사항을 포함해주세요:
1. 이미지의 주요 내용
2. 색감이나 분위기
3. 특징적인 요소들
4. 전반적인 인상

자연스러운 문장으로 작성하고, JSON이나 기술적인 용어는 사용하지 마세요.
`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // 요약은 더 가벼운 모델 사용
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 300,
      temperature: 0.8
    });

    return response.choices[0].message.content.trim();

  } catch (error) {
    logger.error("Failed to generate natural language summary:", error);
    
    // 실패 시 기본 요약 생성
    const mainSubject = analysisResult.mainSubject || "알 수 없는 내용";
    const mood = analysisResult.mood || "일반적인 분위기";
    return `이 이미지는 ${mainSubject}을(를) 담고 있으며, ${mood}의 느낌을 줍니다. 자세한 분석은 위의 상세 결과를 참조해주세요.`;
  }
}
