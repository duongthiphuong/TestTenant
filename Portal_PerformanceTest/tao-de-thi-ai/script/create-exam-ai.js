import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import crypto from 'k6/crypto';
import encoding from 'k6/encoding';

// ============================================================
// Load test: luồng "Tạo đề thi bằng AI" — tính năng nay HOAN TOAN KHAC voi
// create-news.js / create-tkb.js, phat hien va xac nhan bang browser capture
// thuc te (Playwright) tren tenant ththcsquocviet, 2026-08-05:
//
//   1) KHONG PHAI module cua Portal chinh (*.langson.edu.vn) — day la 1 UNG
//      DUNG RIENG "EdTech" chay tren subdomain KHAC: {tenant}-etest.langson.edu.vn
//      (vao tu menu "Ngan hang de thi & cau hoi" > "Ngan hang de thi" > SSO
//      launch sang app nay). KHONG PHAI tenant nao cung co menu nay — chi
//      thay tren mot so truong (vd ththcsquocviet, THCS/THPT); cac truong mam
//      non nhu mnquocviet KHONG co.
//   2) !!! BACKEND DUNG CHUNG CHO TAT CA TENANT !!! Toan bo API nghiep vu
//      (submit/poll/xoa yeu cau AI) nam tren MOT HOST DUY NHAT
//      eserver.qchub.vn, KHONG PHAI rieng tung tenant nhu Portal chinh. Chay
//      dong thoi tren nhieu tenant = don dong thoi vao CUNG 1 backend trung
//      tam. RUI RO CAO HON han create-news.js/create-tkb.js:
//        - Co the goi AI/OCR THAT (xu ly file upload) -> co the TON PHI THAT
//          va/hoac co gioi han quota/rate (co endpoint rieng
//          /api/app/exam-bank-analysis/availability kiem tra "isAvailable"
//          truoc khi cho submit — CHUA RO gioi han cu the la gi).
//        - Anh huong toi TAT CA truong dang dung tinh nang nay, khong chi
//          tenant dang test.
//      BAT BUOC: chay TENANT_LIMIT=1 truoc, xac nhan voi stakeholder ve
//      chi phi AI/quota truoc khi tang so luong tenant.
//   3) Dang nhap khac han toan: KHONG dung cookie/antiforgery nhu Portal.
//      Sau khi login SSO vao Portal (nhu create-news.js), app EdTech tu lam
//      THEM 1 vong OAuth2 Authorization Code + PKCE rieng voi auth.qchub.vn
//      (client_id="edtech-client-{oidc_tenant_slug}", vd "edtech-client-
//      ththcs_quocviet" — LUU Y oidc_tenant_slug co dau "_" ngan cach theo
//      cap hoc, KHAC voi tenant.key khong co dau "_" dung trong subdomain,
//      vd "ththcsquocviet"; slug nay lay DONG tu URL redirect thuc te sau
//      buoc Portal SSO, KHONG suy doan tu tenant.key), roi doi access_token
//      NAY qua eserver.qchub.vn/api/app/fe-auth/sso-token-exchange de lay
//      access_token THU HAI (JWT khac, issuer "localhost:44348", aud
//      "EdTechStudy") — day moi la token dung cho MOI API nghiep vu ben duoi.
//   4) Payload submit KHONG PHAI multipart — file duoc encode BASE64 nhung
//      thang vao body JSON (truong fileDataBase64). File mac dinh trong
//      script la 1 anh PNG 1x1 placeholder (AN TOAN nhat de kiem tra ket
//      noi/co che, nhung xu ly AI se THAT BAI NGAY vi khong co du lieu de
//      thi that — "Phan tich thanh cong nhung khong co du lieu de", da xac
//      nhan qua test thuc te). File tri THUC TE (PDF/Word/anh de thi that)
//      se cho SO LIEU HIEU NANG THUC TE HON (thoi gian OCR/AI xu ly file
//      that co the lau hon nhieu so voi placeholder loi nhanh) NHUNG cung
//      TON PHI AI THAT NHIEU HON — dat qua SAMPLE_FILE_PATH neu muon dung
//      file that:
//        k6 run -e QC_USER=... -e QC_PASS=... -e TENANT_LIMIT=1 \
//          -e SAMPLE_FILE_PATH=./de-thi-mau.pdf tao-de-thi-ai/script/create-exam-ai.js
//        (SAMPLE_FILE_PATH duoc open() trong k6 nen phai la duong dan TUONG
//        DOI SO VOI VI TRI SCRIPT nay, tuc thu muc tao-de-thi-ai/script/ —
//        vd dat file mau ngay trong thu muc do va dung "./de-thi-mau.pdf")
//   5) Trang thai xu ly (status field tren /exam-bank-analysis/in-progress)
//      la SO NGUYEN (vd 1 khi dang xu ly) nhung CHUA XAC MINH duoc toan bo
//      bang enum (khong biet gia tri nao la "Done"/"Failed"). Script nay
//      DUNG TIN HIEU AN TOAN HON de xac dinh ket thuc: item.errorMessage
//      khac null (THAT BAI) HOAC item.edTechExamId khac null (THANH CONG) —
//      khong phu thuoc vao gia tri enum cu the.
//
// Sau khi chay xong, chay RIENG cleanup-exam-ai.js de xoa cac yeu cau
// [LoadTest] con sot (xem file do de biet chi tiet).
//
// !!! CANH BAO PRODUCTION !!! Tenant *.langson.edu.vn la production that.
// ============================================================

const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;

if (!USERNAME || !PASSWORD) {
  throw new Error('Thieu QC_USER / QC_PASS — chay: k6 run -e QC_USER=... -e QC_PASS=... tao-de-thi-ai/script/create-exam-ai.js');
}

const TENANT_LIMIT = __ENV.TENANT_LIMIT ? Number(__ENV.TENANT_LIMIT) : null;
const ITERATIONS_PER_VU = Number(__ENV.ITERATIONS || 1);

// TITLE cua file upload PHAI bat dau bang "LoadTest" — day la tin hieu DUY
// NHAT de cleanup-exam-ai.js nhan dien duoc yeu cau nao la cua load test (API
// /exam-bank-analysis/in-progress KHONG tra ve examTitle, chi tra ve "title"
// suy tu TEN FILE, xem canh bao (4) o tren).
const SAMPLE_FILE_PATH = __ENV.SAMPLE_FILE_PATH || null;
const SAMPLE_FILE_NAME = SAMPLE_FILE_PATH
  ? `LoadTest-${SAMPLE_FILE_PATH.split(/[\\/]/).pop()}`
  : 'LoadTest-placeholder.png';
const SAMPLE_MIME_TYPE = __ENV.SAMPLE_MIME_TYPE || guessMimeType(SAMPLE_FILE_NAME);

// Placeholder PNG 1x1 trang — dung khi khong truyen SAMPLE_FILE_PATH
const PLACEHOLDER_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// open() chi chay duoc trong init context (top-level) — phai goi truc tiep o
// day, KHONG duoc goi trong ham chay luc runtime (vd trong export function)
const FILE_DATA_BASE64 = SAMPLE_FILE_PATH ? encoding.b64encode(open(SAMPLE_FILE_PATH, 'b')) : PLACEHOLDER_PNG_BASE64;

const EXAM_SUBJECT = __ENV.EXAM_SUBJECT || 'Toan';
const EXAM_GRADE = __ENV.EXAM_GRADE || '10';

// Thoi gian toi da (giay) cho 1 yeu cau AI xu ly xong truoc khi script bo
// cuoc theo doi (KHONG dong nghia job that bai — xem canh bao (5))
const POLL_TIMEOUT_SECONDS = Number(__ENV.POLL_TIMEOUT_SECONDS || 120);
const POLL_INTERVAL_SECONDS = Number(__ENV.POLL_INTERVAL_SECONDS || 3);

function guessMimeType(fileName) {
  const ext = fileName.split('.').pop().toLowerCase();
  const map = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
  return map[ext] || 'application/octet-stream';
}

// MAC DINH dung tenants-khongmn.json (633 - 225 tenant mam non = 408 tenant) —
// truong mam non KHONG CO menu "Ngan hang de thi & cau hoi" (xem canh bao (1)
// o dau file), chay tren tenant mam non se luon that bai ngay tu buoc dau.
// Dat -e TENANTS_FILE=full neu muon dung toan bo 633 tenant (vd de kiem tra
// lai gia dinh nay, hoac 1 truong mam non nao do thuc ra co tinh nang).
const TENANTS = new SharedArray('tenants', function () {
  const raw = __ENV.TENANTS_FILE === 'full' ? open('../../shared-data/tenants.json') : open('../../shared-data/tenants-khongmn.json');
  const data = JSON.parse(raw);
  return TENANT_LIMIT ? data.slice(0, TENANT_LIMIT) : data;
});

export const options = {
  scenarios: {
    all_tenants_at_once: {
      executor: 'per-vu-iterations',
      exec: 'createExamAiFlow',
      vus: TENANTS.length,
      iterations: ITERATIONS_PER_VU,
      maxDuration: __ENV.MAX_DURATION || '20m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    'http_req_duration{name:SubmitExamAiRequest}': ['p(95)<5000'],
  },
};

function extractToken(html) {
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

function extractInputValue(html, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`name="${escaped}"[^>]*?value="([^"]*)"`);
  const m = html.match(re);
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function extractFormAction(html) {
  const m = html.match(/<form[^>]*action="([^"]+)"/);
  return m ? m[1] : null;
}

// ---- Login SSO vao Portal — giong het create-news.js, NHUNG tra ve them
// oidc_tenant_slug (vd "ththcs_quocviet") de dung cho vong OAuth2/PKCE tiep
// theo voi app EdTech. Tra ve { ok, oidcTenantSlug }.
function doLogin(tenant) {
  const signInUrl = `${tenant.baseUrl}/Portal/Sso/SignIn`;
  const idpLoginPage = http.get(signInUrl, { tags: { name: 'Login', tenant: tenant.key }, timeout: '15s' });

  const onIdpLoginPage = check(idpLoginPage, {
    'Redirect toi trang login cua identity server': (r) => r.url.includes('auth.qchub.vn/'),
  });
  if (!onIdpLoginPage) {
    console.error(`[${tenant.key}] Khong redirect toi identity server nhu ky vong — status: ${idpLoginPage.status}, url: ${idpLoginPage.url}`);
    return { ok: false, oidcTenantSlug: null };
  }

  const token = extractToken(idpLoginPage.body);
  const returnUrl = extractInputValue(idpLoginPage.body, 'ReturnUrl');
  const returnUrlHash = extractInputValue(idpLoginPage.body, 'ReturnUrlHash') || '';
  const selectedTenant = extractInputValue(idpLoginPage.body, 'SelectedTenant');
  const prefix = extractInputValue(idpLoginPage.body, 'prefix') || '';
  if (!token || !returnUrl || !selectedTenant) {
    console.error(`[${tenant.key}] Khong parse duoc form login cua identity server`);
    return { ok: false, oidcTenantSlug: null };
  }

  const oidcFormPage = http.post(
    idpLoginPage.url,
    {
      ReturnUrl: returnUrl,
      ReturnUrlHash: returnUrlHash,
      SelectedTenant: selectedTenant,
      prefix: prefix,
      'LoginInput.UserNameOrEmailAddress': USERNAME,
      'LoginInput.Password': PASSWORD,
      'LoginInput.RememberMe': 'false',
      Action: 'Login',
      __RequestVerificationToken: token,
    },
    { tags: { name: 'IdpLogin', tenant: tenant.key }, timeout: '15s' }
  );

  const formAction = extractFormAction(oidcFormPage.body);
  const code = extractInputValue(oidcFormPage.body, 'code');
  const idToken = extractInputValue(oidcFormPage.body, 'id_token');
  const state = extractInputValue(oidcFormPage.body, 'state');
  const iss = extractInputValue(oidcFormPage.body, 'iss');
  if (!formAction || !code || !idToken) {
    console.error(`[${tenant.key}] Dang nhap identity server that bai — status: ${oidcFormPage.status}, url: ${oidcFormPage.url}`);
    return { ok: false, oidcTenantSlug: null };
  }

  const finalPage = http.post(
    formAction,
    { code, id_token: idToken, state, iss, culture: 'en', 'ui-culture': 'en' },
    { tags: { name: 'SigninOidcCallback', tenant: tenant.key }, timeout: '15s' }
  );

  const loginOk = check(finalPage, {
    'Dang nhap SSO thanh cong (khong con o trang Login)': (r) => !r.url.includes('/Account/Login'),
  });
  if (!loginOk) {
    console.error(`[${tenant.key}] SSO callback that bai — status: ${finalPage.status}, url: ${finalPage.url}`);
    return { ok: false, oidcTenantSlug: null };
  }
  return { ok: true, oidcTenantSlug: selectedTenant };
}

function base64UrlRandom(byteLen) {
  return encoding.b64encode(crypto.randomBytes(byteLen), 'rawurl');
}

// ---- Vong OAuth2 Authorization Code + PKCE rieng cua app EdTech (buoc 3 o
// dau file) -> tra ve access_token noi bo (dung cho moi API eserver.qchub.vn)
// hoac null neu that bai.
function getExamAppToken(tenant, oidcTenantSlug) {
  const clientId = `edtech-client-${oidcTenantSlug}`;
  const examBaseUrl = tenant.baseUrl.replace('.langson.edu.vn', '-etest.langson.edu.vn');
  const examHost = examBaseUrl.replace('https://', '');
  const redirectUri = `${examBaseUrl}/auth/callback`;

  const codeVerifier = base64UrlRandom(32);
  const codeChallenge = crypto.sha256(codeVerifier, 'base64rawurl');
  const state = base64UrlRandom(16);

  const authorizeUrl =
    `https://auth.qchub.vn/${oidcTenantSlug}/connect/authorize` +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&response_type=code` +
    `&scope=${encodeURIComponent('openid profile email roles')}` +
    `&state=${encodeURIComponent(state)}` +
    `&code_challenge=${encodeURIComponent(codeChallenge)}` +
    `&code_challenge_method=S256`;

  const authorizeRes = http.get(authorizeUrl, {
    tags: { name: 'OidcAuthorize', tenant: tenant.key },
    timeout: '15s',
    redirects: 0, // chi can Location header (co ?code=...), khong can toi trang callback that (SPA, khong lien quan toi API)
  });

  const location = authorizeRes.headers['Location'] || '';
  const codeMatch = location.match(/[?&]code=([^&]+)/);
  const authorizeOk = check(authorizeRes, {
    'connect/authorize -> 302 co code (SSO ngam dinh thanh cong)': () => authorizeRes.status === 302 && !!codeMatch,
  });
  if (!authorizeOk) {
    console.error(`[${tenant.key}] connect/authorize khong tra ve code — status: ${authorizeRes.status}, location: ${location}`);
    return null;
  }
  const code = decodeURIComponent(codeMatch[1]);

  const tokenRes = http.post(
    `https://auth.qchub.vn/${oidcTenantSlug}/connect/token`,
    {
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code,
      code_verifier: codeVerifier,
      client_id: clientId,
    },
    { tags: { name: 'OidcToken', tenant: tenant.key }, timeout: '15s' }
  );
  const tokenOk = check(tokenRes, { 'connect/token -> 200': (r) => r.status === 200 });
  if (!tokenOk) {
    console.error(`[${tenant.key}] connect/token that bai — status: ${tokenRes.status}, body: ${tokenRes.body}`);
    return null;
  }

  let tokenData;
  try {
    tokenData = tokenRes.json();
  } catch (e) {
    console.error(`[${tenant.key}] connect/token response khong phai JSON`);
    return null;
  }
  if (!tokenData.access_token || !tokenData.id_token) {
    console.error(`[${tenant.key}] connect/token thieu access_token/id_token`);
    return null;
  }

  const exchangeRes = http.post(
    'https://eserver.qchub.vn/api/app/fe-auth/sso-token-exchange',
    JSON.stringify({ accessToken: tokenData.access_token, idToken: tokenData.id_token, clientId, host: examHost }),
    { headers: { 'Content-Type': 'application/json' }, tags: { name: 'SsoTokenExchange', tenant: tenant.key }, timeout: '15s' }
  );
  const exchangeOk = check(exchangeRes, { 'sso-token-exchange -> 200': (r) => r.status === 200 });
  if (!exchangeOk) {
    console.error(`[${tenant.key}] sso-token-exchange that bai — status: ${exchangeRes.status}, body: ${exchangeRes.body}`);
    return null;
  }

  let exchangeData;
  try {
    exchangeData = exchangeRes.json();
  } catch (e) {
    console.error(`[${tenant.key}] sso-token-exchange response khong phai JSON`);
    return null;
  }
  if (!exchangeData.accessToken) {
    console.error(`[${tenant.key}] sso-token-exchange thieu accessToken`);
    return null;
  }
  return exchangeData.accessToken;
}

function submitAiExamRequest(tenant, token, uniqueTag) {
  const payload = {
    title: SAMPLE_FILE_NAME.replace(/\.[^.]+$/, ''),
    examTitle: `[LoadTest] De thi ${uniqueTag}`,
    subject: EXAM_SUBJECT,
    grade: EXAM_GRADE,
    fileDataBase64: FILE_DATA_BASE64,
    fileMimeType: SAMPLE_MIME_TYPE,
    fileName: SAMPLE_FILE_NAME,
  };

  const res = http.post('https://eserver.qchub.vn/api/app/exam-bank-analysis/request', JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    tags: { name: 'SubmitExamAiRequest', tenant: tenant.key },
    timeout: '30s',
  });

  const ok = check(res, { 'Submit yeu cau tao de AI -> 200': (r) => r.status === 200 });
  if (!ok) {
    console.error(`[${tenant.key}] Submit AI exam that bai — status: ${res.status}, body: ${res.body}`);
    return null;
  }

  try {
    return res.json();
  } catch (e) {
    console.error(`[${tenant.key}] Submit response khong phai JSON`);
    return null;
  }
}

// Poll den khi item co errorMessage (THAT BAI) hoac edTechExamId (THANH CONG)
// — xem canh bao (5) o dau file ve ly do khong dung truc tiep gia tri status.
function pollExamRequest(tenant, token, requestId) {
  let waited = 0;
  while (waited < POLL_TIMEOUT_SECONDS) {
    const res = http.get('https://eserver.qchub.vn/api/app/exam-bank-analysis/in-progress', {
      headers: { Authorization: `Bearer ${token}` },
      tags: { name: 'PollExamAiInProgress', tenant: tenant.key },
      timeout: '15s',
    });
    if (res.status !== 200) {
      console.error(`[${tenant.key}] Poll in-progress loi — status: ${res.status}`);
      sleep(POLL_INTERVAL_SECONDS);
      waited += POLL_INTERVAL_SECONDS;
      continue;
    }

    let list;
    try {
      list = res.json();
    } catch (e) {
      list = null;
    }
    const item = Array.isArray(list) ? list.find((x) => x.id === requestId) : null;

    if (!item) {
      console.error(`[${tenant.key}] requestId ${requestId} khong con trong danh sach in-progress — khong the xac nhan ket qua cuoi`);
      return { terminal: false, gaveUpReason: 'not_found', item: null };
    }
    if (item.errorMessage || item.edTechExamId) {
      return { terminal: true, gaveUpReason: null, item };
    }

    sleep(POLL_INTERVAL_SECONDS);
    waited += POLL_INTERVAL_SECONDS;
  }

  console.error(`[${tenant.key}] Het thoi gian cho toi da (${POLL_TIMEOUT_SECONDS}s) — bo cuoc poll (KHONG ket luan job that bai, co the van dang xu ly tren server)`);
  return { terminal: false, gaveUpReason: 'timeout', item: null };
}

export function createExamAiFlow() {
  const tenant = TENANTS[(__VU - 1) % TENANTS.length];

  // ---- BUOC 1: Login SSO vao Portal ----
  const login = doLogin(tenant);
  if (!login.ok) {
    return;
  }

  // ---- BUOC 2: Doi lay access_token noi bo cua app EdTech (OAuth2+PKCE + sso-token-exchange) ----
  const token = getExamAppToken(tenant, login.oidcTenantSlug);
  if (!token) {
    return;
  }

  // ---- BUOC 3: Gui yeu cau tao de thi bang AI ----
  const uniqueTag = `${tenant.key}-VU${__VU}-iter${__ITER}-${Date.now()}`;
  const result = submitAiExamRequest(tenant, token, uniqueTag);
  if (!result || !result.requestId) {
    return;
  }
  console.log(`[${tenant.key}] Da gui yeu cau tao de AI — requestId: ${result.requestId}, status: ${result.status}`);

  // ---- BUOC 4 (tuy chon): Poll den khi AI xu ly xong ----
  if (__ENV.SKIP_POLL === 'true') {
    return;
  }
  const pollResult = pollExamRequest(tenant, token, result.requestId);
  check(pollResult, { 'AI xu ly xong (co ket qua ro rang, khong bi ngat giua chung)': (r) => r.terminal });
  if (pollResult.terminal) {
    const outcome = pollResult.item.edTechExamId ? 'THANH CONG' : 'THAT BAI';
    console.log(`[${tenant.key}] AI xu ly xong — outcome: ${outcome}${pollResult.item.errorMessage ? `, loi: ${pollResult.item.errorMessage}` : ''}`);
  }
}
