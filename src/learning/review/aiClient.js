// AI 모델 호출은 이 파일 한 곳에만 둔다. 다른 모델이나 서비스로 바꿀 때는 requestReview만 고치면 된다.
// 지금은 Firebase AI Logic(Gemini Developer API)을 Web SDK로 부른다. API 키는 Firebase가 관리하고,
// 이 사이트에는 공개해도 되는 Firebase 웹 설정만 들어간다. 설정 방법은 docs/ai-review.md.
//
// Firebase SDK는 버튼을 처음 눌렀을 때만 불러온다(import()). 설정이 없으면 아예 불러오지 않아서
// 키가 없는 빌드에서도 사이트가 그대로 동작한다.

import { REVIEW_SCHEMA } from './prompt.js';

const env = import.meta.env ?? {};

export const AI_MODEL = env.VITE_AI_MODEL || 'gemini-3.5-flash-lite';

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const aiConfigured = () => Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);

let modelTask = null;

async function loadModel() {
  const [{ initializeApp }, { getAI, getGenerativeModel, GoogleAIBackend }] = await Promise.all([
    import('firebase/app'),
    import('firebase/ai'),
  ]);
  const app = initializeApp(firebaseConfig, 'hangeoreum-ai');
  const siteKey = env.VITE_RECAPTCHA_SITE_KEY;
  if (siteKey) {
    const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check');
    // 로컬 개발: .env.local에 VITE_APPCHECK_DEBUG=true를 두면 콘솔에 디버그 토큰이 찍힌다.
    if (env.DEV && env.VITE_APPCHECK_DEBUG === 'true') self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(siteKey), isTokenAutoRefreshEnabled: true });
  }
  const ai = getAI(app, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: Boolean(siteKey) });
  return getGenerativeModel(ai, {
    model: AI_MODEL,
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: REVIEW_SCHEMA,
      temperature: 0.3,
      // 답이 길어 JSON이 중간에 잘리면 형식 오류가 되므로 여유를 둔다(retestInput은 프롬프트로 짧게 제한).
      maxOutputTokens: 1000,
    },
  });
}

// prompt 문자열을 보내고 모델이 돌려준 JSON 문자열을 돌려준다.
export async function requestReview(prompt) {
  if (!aiConfigured()) throw new Error('AI_NOT_CONFIGURED');
  modelTask ??= loadModel().catch(error => {
    modelTask = null;
    throw error;
  });
  const model = await modelTask;
  const result = await model.generateContent(prompt);
  return result.response.text();
}
