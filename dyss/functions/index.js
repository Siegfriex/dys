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
당신은 미술 교육 전문가입니다. 제시된 작품 이미지를 학술적 관점에서 분석하여 다음 JSON 형식으로 응답해주세요:

{
  "artist_identification": {
    "name": "작가명 또는 Unknown Artist",
    "confidence": "high/medium/low",
    "reasoning": "스타일, 기법, 시대적 특징 등을 바탕으로 한 분석"
  },
  "four_pillars_analysis": {
    "institution": {
      "score": 75,
      "key_indicators": ["주요 미술관 전시", "국제 비엔날레 참여", "기관 컬렉션 포함"],
      "summary": "제도적 인정 수준에 대한 학술적 평가"
    },
    "academia": {
      "score": 68,
      "key_indicators": ["연구 논문 발표", "전문 서적 출간", "학술 담론 참여"],
      "summary": "학술계에서의 연구 가치와 중요성"
    },
    "discourse": {
      "score": 82,
      "key_indicators": ["비평 리뷰", "이론적 담론", "문화적 영향"],
      "summary": "현대 미술 담론에서의 위치와 기여"
    },
    "network": {
      "score": 71,
      "key_indicators": ["갤러리 관계", "컬렉터 네트워크", "예술계 영향력"],
      "summary": "예술계 내 네트워크와 관계성 분석"
    }
  },
  "artwork_details": {
    "title_estimate": "작품 제목 (추정)",
    "period": "제작 시기 (추정)",
    "medium": "사용된 재료와 기법",
    "style_movement": "관련 미술 사조나 스타일",
    "visual_elements": ["주요 시각적 특징들"]
  },
  "market_position": {
    "career_stage": "emerging/mid-career/established/legacy",
    "academic_significance": "높음/보통/낮음",
    "cultural_impact": "상승/안정/하락",
    "research_value": "A/B/C (학술적 가치)"
  }
}

분석 지침:
1. 교육적 목적의 학술적 분석에 집중
2. 투자나 상업적 조언은 제공하지 않음
3. 모든 점수는 예시이며 실제 데이터가 아닌 교육적 설명
4. JSON 형식으로만 응답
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
      max_tokens: 1500,
      temperature: 0.3
    });

    const content = response.choices[0].message.content;
    
    // JSON 파싱 시도 (```json 태그 제거)
    try {
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanContent);
    } catch (parseError) {
      logger.error("Failed to parse AI response as JSON:", content);
      
      // 콘텐츠 정책 위반 응답 감지
      if (content.includes("I'm sorry, I can't assist") || 
          content.includes("I cannot") || 
          content.includes("I'm not able to")) {
        logger.warn("Content policy violation detected, returning educational fallback");
        return {
          artist_identification: {
            name: "Unknown Artist",
            confidence: "low",
            reasoning: "이미지 분석이 제한되어 정확한 작가 식별이 어렵습니다."
          },
          four_pillars_analysis: {
            institution: {
              score: 50,
              key_indicators: ["분석 제한"],
              summary: "교육적 목적으로만 제공되는 예시 점수입니다."
            },
            academia: {
              score: 50,
              key_indicators: ["분석 제한"],
              summary: "교육적 목적으로만 제공되는 예시 점수입니다."
            },
            discourse: {
              score: 50,
              key_indicators: ["분석 제한"],
              summary: "교육적 목적으로만 제공되는 예시 점수입니다."
            },
            network: {
              score: 50,
              key_indicators: ["분석 제한"],
              summary: "교육적 목적으로만 제공되는 예시 점수입니다."
            }
          },
          artwork_details: {
            title_estimate: "분석 제한됨",
            period: "미상",
            medium: "미상",
            style_movement: "미상",
            visual_elements: ["분석이 제한되었습니다"]
          },
          market_position: {
            career_stage: "unknown",
            academic_significance: "보통",
            cultural_impact: "안정",
            research_value: "C"
          }
        };
      }
      
      // 일반적인 JSON 파싱 오류
      return {
        artist_identification: {
          name: "파싱 오류",
          confidence: "low",
          reasoning: "응답 형식 오류로 인한 분석 실패"
        },
        error: "AI 응답을 JSON으로 파싱할 수 없습니다.",
        raw_response: content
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
당신은 미술사 교육자입니다. 다음 분석 결과를 바탕으로 교육적 목적의 작품 해설을 작성하세요.

분석 데이터:
${JSON.stringify(analysisResult, null, 2)}

다음 구조로 400자 이내의 교육적이고 학술적인 해설을 작성하세요:

【작가 소개】
- 작가명과 주요 특징 1문장

【4대 축 학술 평가】
- 제도적 인정: 미술관 전시와 기관 소장 현황
- 학술적 가치: 연구와 출판 활동 분석  
- 담론적 위치: 비평과 이론적 논의에서의 역할
- 네트워크 영향: 예술계 내 관계와 영향력

【문화적 의미 분석】
- 현재 예술사적 위치: [신진/중견/거장/전설]
- 학술적 중요도: [높음/보통/낮음]
- 핵심 연구 가치: 작품의 미술사적 의미 1-2문장

【교육적 결론】
- 학습 권장도: [필수 학습/권장 학습/참고 학습]
- 근거: 교육적 가치의 핵심 포인트

학술적 용어를 사용하되 교육적 목적임을 명확히 하세요.
상업적 가치나 투자 조언은 포함하지 마세요.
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
      max_tokens: 600,
      temperature: 0.4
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
