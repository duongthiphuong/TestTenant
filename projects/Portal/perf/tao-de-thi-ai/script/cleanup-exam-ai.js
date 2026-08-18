import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import crypto from 'k6/crypto';
import encoding from 'k6/encoding';

// ============================================================
// Don dep yeu cau "Tao de thi bang AI" con sot lai sau khi chay
// create-exam-ai.js. Chay RIENG, SAU KHI create-exam-ai.js da chay xong het
// — xem comment dau file create-exam-ai.js de biet ly do (backend
// eserver.qchub.vn dung CHUNG cho tat ca tenant, khong nen xen traffic xoa
// vao luc dang do tai submit dong thoi).
//
// Nhan dien yeu cau cua load test qua truong "title" (suy tu ten file, LUON
// bat dau bang "LoadTest" — xem create-exam-ai.js) tren danh sach tra ve tu
// GET /api/app/exam-bank-analysis/in-progress (endpoint nay tra ve CA cac
// yeu cau da THAT BAI/THANH CONG, khong chi dang xu ly — da xac nhan qua
// capture thuc te 2026-08-05). Xoa tung yeu cau bang:
//   DELETE /api/app/exam-bank-analysis/{requestId}
//
// CHUA XAC MINH: endpoint in-progress co phan trang (pagination) hay tra ve
// TOAN BO trong 1 lan goi khong. Neu so luong yeu cau con sot rat lon (chay
// full tenant nhieu lan khong dep don), can kiem tra lai — hien tai script
// gia dinh tra ve day du.
//
// Vi du chay:
//   k6 run -e QC_USER=... -e QC_PASS=... tao-de-thi-ai/script/cleanup-exam-ai.js
//   k6 run -e QC_USER=... -e QC_PASS=... -e TENANT_LIMIT=1 tao-de-thi-ai/script/cleanup-exam-ai.js
// ============================================================

const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;

if (!USERNAME || !PASSWORD) {
  throw new Error('Thieu QC_USER / QC_PASS — chay: k6 run -e QC_USER=... -e QC_PASS=... tao-de-thi-ai/script/cleanup-exam-ai.js');
}

const TITLE_FILTER = __ENV.TITLE_FILTER || 'LoadTest';
const TENANT_LIMIT = __ENV.TENANT_LIMIT ? Number(__ENV.TENANT_LIMIT) : null;

// MAC DINH dung tenants-khongmn.json — xem giai thich trong create-exam-ai.js.
// Dat -e TENANTS_FILE=full neu can quet dep tren toan bo 633 tenant.
const TENANTS = new SharedArray('tenants', function () {
  const raw = __ENV.TENANTS_FILE === 'full' ? open('../../shared-data/tenants.json') : open('../../shared-data/tenants-khongmn.json');
  const data = JSON.parse(raw);
  return TENANT_LIMIT ? data.slice(0, TENANT_LIMIT) : data;
});

export const options = {
  scenarios: {
    all_tenants_at_once: {
      executor: 'per-vu-iterations',
      exec: 'cleanupFlow',
      vus: TENANTS.length,
      iterations: 1,
      maxDuration: __ENV.MAX_DURATION || '15m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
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

// ---- Login SSO vao Portal — giong het create-exam-ai.js ----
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

// ---- OAuth2 Authorization Code + PKCE cua app EdTech — giong het create-exam-ai.js ----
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
    redirects: 0,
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

export function cleanupFlow() {
  const tenant = TENANTS[(__VU - 1) % TENANTS.length];

  const login = doLogin(tenant);
  if (!login.ok) {
    return;
  }

  const token = getExamAppToken(tenant, login.oidcTenantSlug);
  if (!token) {
    return;
  }

  const listRes = http.get('https://eserver.qchub.vn/api/app/exam-bank-analysis/in-progress', {
    headers: { Authorization: `Bearer ${token}` },
    tags: { name: 'GetInProgressList', tenant: tenant.key },
    timeout: '15s',
  });
  if (listRes.status !== 200) {
    console.error(`[${tenant.key}] GET in-progress that bai — status: ${listRes.status}`);
    return;
  }

  let list;
  try {
    list = listRes.json();
  } catch (e) {
    console.error(`[${tenant.key}] in-progress response khong phai JSON`);
    return;
  }
  if (!Array.isArray(list)) {
    console.error(`[${tenant.key}] in-progress response khong phai mang`);
    return;
  }

  const matches = list.filter((item) => item.title && item.title.startsWith(TITLE_FILTER));
  if (matches.length === 0) {
    console.log(`[${tenant.key}] Khong co yeu cau nao khop "${TITLE_FILTER}" — khong co gi de xoa`);
    return;
  }

  let deletedCount = 0;
  for (const item of matches) {
    const deleteRes = http.del(`https://eserver.qchub.vn/api/app/exam-bank-analysis/${item.id}`, null, {
      headers: { Authorization: `Bearer ${token}` },
      tags: { name: 'DeleteExamAiRequest', tenant: tenant.key },
      timeout: '15s',
    });
    const ok = check(deleteRes, { 'Delete -> 204': (r) => r.status === 204 });
    if (ok) {
      deletedCount += 1;
      console.log(`[${tenant.key}] Da xoa yeu cau ${item.id} (title="${item.title}")`);
    } else {
      console.error(`[${tenant.key}] Xoa that bai requestId=${item.id} — status: ${deleteRes.status}`);
    }
  }

  console.log(`[${tenant.key}] Hoan tat cleanup — da xoa ${deletedCount}/${matches.length} yeu cau khop "${TITLE_FILTER}"`);
}
