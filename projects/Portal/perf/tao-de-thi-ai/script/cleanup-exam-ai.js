import http from 'k6/http';
import { check, sleep } from 'k6';
import crypto from 'k6/crypto';
import encoding from 'k6/encoding';

// ============================================================
// Dọn dẹp yêu cầu "Tạo đề thi bằng AI" còn sót lại sau khi chạy
// kịch bản create-exam-ai.js trên EdTech (eserver.qchub.vn).
// Tuân thủ quy tắc D-01 (dọn dẹp dữ liệu test) & D-02 (verify sau cleanup).
// Môi trường: Sở GD&ĐT Lạng Sơn (EdTech eserver.qchub.vn)
// Tenant mục tiêu: sgddt-langson (qc-sgddt-langson.qchub.vn)
// ============================================================

const USERNAME = __ENV.QC_USER || 'quantri';
const PASSWORD = __ENV.QC_PASS || '';

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu biến môi trường QC_USER / QC_PASS. Chạy: k6 run -e QC_USER=... -e QC_PASS=... cleanup-exam-ai.js');
}

const TENANT_SLUG = __ENV.TENANT_SLUG || 'sgddt-langson';
const CLIENT_ID = `edtech-client-${TENANT_SLUG}`;
const REDIRECT_URI = `https://${TENANT_SLUG}-etest.qchub.vn/auth/callback`;
const ESERVER_HOST = 'https://eserver.qchub.vn';

const TITLE_FILTER = __ENV.TITLE_FILTER || 'LoadTest';

export const options = {
  scenarios: {
    cleanup: {
      executor: 'per-vu-iterations',
      vus: 1,
      iterations: 1,
      maxDuration: '3m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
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
    console.error(`[Cleanup] Đăng nhập IDP thất bại`);
    return null;
  }
  if (!redirectUrl.startsWith('http')) {
    redirectUrl = `https://auth.qchub.vn${redirectUrl}`;
  }

  const codeRes = http.get(redirectUrl, { redirects: 0, tags: { name: 'GetAuthCode' } });
  const callbackLoc = codeRes.headers['Location'] || '';
  const m = callbackLoc.match(/[?&]code=([^&]+)/);
  if (!m) {
    console.error(`[Cleanup] Không lấy được code từ callback`);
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
    console.error(`[Cleanup] Không lấy được access_token từ IDP`);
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
  console.log(`[Cleanup] Bắt đầu dọn dẹp các yêu cầu tạo đề AI (Filter: "${TITLE_FILTER}")...`);
  const bearerToken = getEdTechBearerToken();
  const authOk = check(bearerToken, {
    'Xác thực OAuth2 EdTech thành công': (t) => !!t,
  });

  if (!authOk || !bearerToken) {
    console.error(`[Cleanup] Không lấy được Bearer Token`);
    return;
  }

  // 1. Lấy danh sách in-progress
  const listRes = http.get(`${ESERVER_HOST}/api/app/exam-bank-analysis/in-progress`, {
    headers: { Authorization: `Bearer ${bearerToken}` },
    tags: { name: 'GetInProgressList' },
  });

  if (listRes.status !== 200) {
    console.error(`[Cleanup] GET in-progress thất bại, status: ${listRes.status}`);
    return;
  }

  let list = [];
  try {
    list = listRes.json();
  } catch (e) {
    console.error(`[Cleanup] Lỗi parse JSON list in-progress`);
    return;
  }

  if (!Array.isArray(list)) {
    console.error(`[Cleanup] Danh sách in-progress không phải array: ${JSON.stringify(list)}`);
    return;
  }

  console.log(`[Cleanup] Tổng số yêu cầu đang có trên hệ thống: ${list.length}`);
  const matches = list.filter((item) => {
    const titleMatch = item.title && item.title.includes(TITLE_FILTER);
    const examTitleMatch = item.examTitle && item.examTitle.includes(TITLE_FILTER);
    return titleMatch || examTitleMatch;
  });

  if (matches.length === 0) {
    console.log(`[Cleanup] Không có yêu cầu nào chứa "${TITLE_FILTER}". Hệ thống sạch!`);
    return;
  }

  console.log(`[Cleanup] Tìm thấy ${matches.length} yêu cầu khớp "${TITLE_FILTER}". Đang tiến hành xóa...`);
  let deletedCount = 0;

  for (let item of matches) {
    // Nếu yêu cầu đang ở trạng thái status = 1 (Submitted), backend chặn xóa (Study:ExamBankAnalysisDeleteNotAllowed)
    // Cần chờ background AI worker xử lý xong (chuyển sang status != 1)
    let retries = 0;
    while (item.status === 1 && retries < 6) {
      console.log(`[Cleanup] Yêu cầu ${item.id} đang ở trạng thái Submitted (status=1). Đang đợi AI xử lý xong (lần thử ${retries + 1}/6)...`);
      sleep(5);
      retries++;
      const pollRes = http.get(`${ESERVER_HOST}/api/app/exam-bank-analysis/in-progress`, {
        headers: { Authorization: `Bearer ${bearerToken}` },
      });
      if (pollRes.status === 200) {
        const freshList = pollRes.json() || [];
        const freshItem = freshList.find((x) => x.id === item.id);
        if (!freshItem) {
          item = null;
          break;
        }
        item = freshItem;
      }
    }

    if (!item) {
      console.log(`[Cleanup] Yêu cầu đã tự hoàn thành hoặc không còn trong danh sách in-progress.`);
      continue;
    }

    if (item.status === 1) {
      console.warn(`[Cleanup] Yêu cầu ${item.id} vẫn đang ở trạng thái Submitted (trong hàng đợi AI). Backend EdTech không cho phép xóa khi đang xử lý (Study:ExamBankAnalysisDeleteNotAllowed). Hãy chạy lại cleanup sau vài phút.`);
      continue;
    }

    const delRes = http.del(`${ESERVER_HOST}/api/app/exam-bank-analysis/${item.id}`, null, {
      headers: { Authorization: `Bearer ${bearerToken}` },
      tags: { name: 'DeleteExamAiRequest' },
    });

    const isDeleted = check(delRes, {
      'Delete yêu cầu AI -> 200 hoặc 204': (r) => r.status === 200 || r.status === 204,
    });

    if (isDeleted) {
      deletedCount++;
      console.log(`[Cleanup] ✓ Đã xóa yêu cầu: id=${item.id}, title="${item.title || item.examTitle}"`);
    } else {
      console.error(`[Cleanup] ✗ Xóa thất bại id=${item.id}, status=${delRes.status}, body=${delRes.body}`);
    }
  }

  console.log(`[Cleanup] Đã xóa ${deletedCount}/${matches.length} yêu cầu.`);

  // D-02: VERIFY CLEANUP (delete() -> đọc lại -> xác nhận đã mất)
  const verifyRes = http.get(`${ESERVER_HOST}/api/app/exam-bank-analysis/in-progress`, {
    headers: { Authorization: `Bearer ${bearerToken}` },
    tags: { name: 'VerifyCleanup' },
  });

  if (verifyRes.status === 200) {
    const remainingList = verifyRes.json() || [];
    const remainingMatches = remainingList.filter((item) => {
      const titleMatch = item.title && item.title.includes(TITLE_FILTER);
      const examTitleMatch = item.examTitle && item.examTitle.includes(TITLE_FILTER);
      return titleMatch || examTitleMatch;
    });

    const verifyOk = check(remainingMatches, {
      'D-02 Verify Cleanup: Toàn bộ dữ liệu test LoadTest đã được dọn sạch': (rem) => rem.length === 0,
    });

    if (verifyOk) {
      console.log(`[Cleanup] D-02 Verified: Đã xác nhận hệ thống hoàn toàn sạch các bản ghi test!`);
    } else {
      console.error(`[Cleanup] D-02 Cảnh báo: Vẫn còn ${remainingMatches.length} bản ghi chưa được dọn!`);
    }
  }
}
