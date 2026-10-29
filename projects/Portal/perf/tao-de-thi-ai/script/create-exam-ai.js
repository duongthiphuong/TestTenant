import http from 'k6/http';
import { check, sleep } from 'k6';
import crypto from 'k6/crypto';
import encoding from 'k6/encoding';

// ============================================================
// Load test: Luồng "Tạo đề thi bằng AI"
// Môi trường: Sở GD&ĐT Lạng Sơn (EdTech eserver.qchub.vn)
// Tenant mục tiêu: sgddt-langson (qc-sgddt-langson.qchub.vn)
// ============================================================

const USERNAME = __ENV.QC_USER || 'quantri';
const PASSWORD = __ENV.QC_PASS || '';

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu biến môi trường QC_USER / QC_PASS. Chạy: k6 run -e QC_USER=... -e QC_PASS=... create-exam-ai.js');
}

const TENANT_SLUG = __ENV.TENANT_SLUG || 'sgddt-langson';
const CLIENT_ID = `edtech-client-${TENANT_SLUG}`;
const REDIRECT_URI = `https://${TENANT_SLUG}-etest.qchub.vn/auth/callback`;
const ESERVER_HOST = 'https://eserver.qchub.vn';

const TEST_MODE = __ENV.TEST_MODE || 'smoke';
const TARGET_CCU = Number(__ENV.TARGET_CCU || 30);
const HOLD_DURATION = __ENV.HOLD_DURATION || '5m';

// File mẫu đề thi đính kèm (mặc định dùng ảnh PNG 1x1 test handshake an toàn)
const SAMPLE_FILE_PATH = __ENV.SAMPLE_FILE_PATH || null;
const SAMPLE_FILE_NAME = SAMPLE_FILE_PATH
  ? `LoadTest-${SAMPLE_FILE_PATH.split(/[\\/]/).pop()}`
  : 'LoadTest-placeholder.png';

const PLACEHOLDER_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const FILE_DATA_BASE64 = SAMPLE_FILE_PATH ? encoding.b64encode(open(SAMPLE_FILE_PATH, 'b')) : PLACEHOLDER_PNG_BASE64;

export const options = TEST_MODE === 'load'
  ? {
      stages: [
        { duration: '1m', target: Math.floor(TARGET_CCU * 0.3) },
        { duration: '2m', target: TARGET_CCU },
        { duration: HOLD_DURATION, target: TARGET_CCU },
        { duration: '1m', target: 0 },
      ],
      thresholds: {
        http_req_failed: ['rate<0.05'],
        'http_req_duration{name:SubmitExamAiRequest}': ['p(95)<5000'],
      },
    }
  : {
      scenarios: {
        smoke: {
          executor: 'per-vu-iterations',
          vus: 1,
          iterations: 1,
          maxDuration: '3m',
        },
      },
      thresholds: {
        http_req_failed: ['rate<0.05'],
        'http_req_duration{name:SubmitExamAiRequest}': ['p(95)<5000'],
      },
    };

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

function extractInputValue(html, name) {
  if (!html) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`name="${escaped}"[^>]*?value="([^"]*)"`);
  const m = html.match(re);
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function base64UrlRandom(byteLen) {
  return encoding.b64encode(crypto.randomBytes(byteLen), 'rawurl');
}

// 1. Thực hiện OAuth2 PKCE lấy Bearer token của EdTech eserver.qchub.vn
function getEdTechBearerToken() {
  const codeVerifier = base64UrlRandom(32);
  const codeChallenge = crypto.sha256(codeVerifier, 'base64rawurl');
  const state = base64UrlRandom(16);

  const authUrl =
    `https://auth.qchub.vn/${TENANT_SLUG}/connect/authorize` +
    `?client_id=${encodeURIComponent(CLIENT_ID)}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&response_type=code` +
    `&scope=${encodeURIComponent('openid profile email roles')}` +
    `&state=${encodeURIComponent(state)}` +
    `&code_challenge=${encodeURIComponent(codeChallenge)}` +
    `&code_challenge_method=S256`;

  const authPage = http.get(authUrl, { tags: { name: 'GetAuthorizePage' } });
  const token = extractToken(authPage.body);
  const returnUrl = extractInputValue(authPage.body, 'ReturnUrl');

  const loginRes = http.post(
    authPage.url,
    {
      ReturnUrl: returnUrl,
      ReturnUrlHash: '',
      SelectedTenant: TENANT_SLUG,
      prefix: '',
      'LoginInput.UserNameOrEmailAddress': USERNAME,
      'LoginInput.Password': PASSWORD,
      'LoginInput.RememberMe': 'false',
      Action: 'Login',
      __RequestVerificationToken: token,
    },
    { redirects: 0, tags: { name: 'IdpLogin' } }
  );

  let redirectUrl = loginRes.headers['Location'];
  if (!redirectUrl) {
    console.error(`[VU ${__VU}] Đăng nhập IDP thất bại`);
    return null;
  }
  if (!redirectUrl.startsWith('http')) {
    redirectUrl = `https://auth.qchub.vn${redirectUrl}`;
  }

  const codeRes = http.get(redirectUrl, { redirects: 0, tags: { name: 'GetAuthCode' } });
  const callbackLoc = codeRes.headers['Location'] || '';
  const m = callbackLoc.match(/[?&]code=([^&]+)/);
  if (!m) {
    console.error(`[VU ${__VU}] Không lấy được code từ callback`);
    return null;
  }
  const code = decodeURIComponent(m[1]);

  // Đổi code lấy token từ auth.qchub.vn
  const tokenRes = http.post(
    `https://auth.qchub.vn/${TENANT_SLUG}/connect/token`,
    {
      grant_type: 'authorization_code',
      redirect_uri: REDIRECT_URI,
      code: code,
      code_verifier: codeVerifier,
      client_id: CLIENT_ID,
    },
    { tags: { name: 'OidcToken' } }
  );

  const tokenData = tokenRes.json();
  if (!tokenData || !tokenData.access_token) {
    console.error(`[VU ${__VU}] Không lấy được access_token từ IDP`);
    return null;
  }

  // Đổi token sang Bearer token nội bộ của EdTech eserver.qchub.vn
  const exchangeRes = http.post(
    `${ESERVER_HOST}/api/app/fe-auth/sso-token-exchange`,
    JSON.stringify({
      accessToken: tokenData.access_token,
      idToken: tokenData.id_token,
      clientId: CLIENT_ID,
      host: `${TENANT_SLUG}-etest.qchub.vn`,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'SsoTokenExchange' },
    }
  );

  const exchangeData = exchangeRes.json();
  return exchangeData ? exchangeData.accessToken : null;
}

export default function () {
  // BƯỚC 1: LẤY TOKEN XÁC THỰC EDTECH
  const bearerToken = getEdTechBearerToken();
  const authOk = check(bearerToken, {
    'Xác thực OAuth2 EdTech thành công (có Bearer Token)': (t) => !!t,
  });

  if (!authOk || !bearerToken) {
    console.error(`[VU ${__VU}] Lấy Bearer Token EdTech thất bại`);
    return;
  }

  // BƯỚC 2: KIỂM TRA TÍNH NĂNG AI SẴN SÀNG
  const availRes = http.get(`${ESERVER_HOST}/api/app/exam-bank-analysis/availability`, {
    headers: { Authorization: `Bearer ${bearerToken}` },
    tags: { name: 'CheckAiAvailability' },
  });

  const availOk = check(availRes, {
    'Tính năng AI sẵn sàng (isAvailable = true)': (r) => {
      if (r.status !== 200) return false;
      const data = r.json();
      return data && data.isAvailable === true;
    },
  });

  if (!availOk) {
    console.warn(`[VU ${__VU}] Tính năng Tạo đề thi AI tạm thời bận hoặc vượt quota`);
    return;
  }

  // BƯỚC 3: SUBMIT YÊU CẦU TẠO ĐỀ THI AI
  const uniqueTag = `VU${__VU}-iter${__ITER}-${Date.now()}`;
  const payload = {
    title: SAMPLE_FILE_NAME.replace(/\.[^.]+$/, ''),
    examTitle: `[LoadTest] De thi ${uniqueTag}`,
    subject: 'Toan',
    grade: '10',
    fileDataBase64: FILE_DATA_BASE64,
    fileMimeType: 'image/png',
    fileName: SAMPLE_FILE_NAME,
  };

  const submitRes = http.post(`${ESERVER_HOST}/api/app/exam-bank-analysis/request`, JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    tags: { name: 'SubmitExamAiRequest' },
  });

  const submitOk = check(submitRes, {
    'Submit yêu cầu tạo đề AI -> 200': (r) => r.status === 200,
  });

  if (submitOk) {
    const resData = submitRes.json();
    console.log(`[VU ${__VU}] Submit yêu cầu tạo đề AI thành công! RequestId: ${resData && resData.id}`);
  } else {
    console.error(`[VU ${__VU}] Submit yêu cầu tạo đề AI thất bại: status ${submitRes.status}, body: ${submitRes.body}`);
  }

  sleep(1);
}
