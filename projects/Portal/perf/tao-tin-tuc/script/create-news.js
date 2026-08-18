import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';

// ============================================================
// Load test: luồng "Tạo bài viết" (TinTuc) — 631 TENANT THẬT (*.langson.edu.vn)
// Login (SSO) -> GET Create (lay antiforgery token) -> POST Save (multipart/form-data)
//
// CHI TAO, KHONG XOA: script nay do THUAN tai tao tin DONG THOI tren toan bo
// tenant (muc tieu cua bai test la do he thong chiu duoc bao nhieu tenant tao
// tin CUNG LUC — neu xen them request xoa ngay sau moi lan tao, traffic xoa
// cua tenant nay se chong len traffic tao cua cac tenant khac con dang chay,
// lam nhieu ket qua do). Sau khi chay xong, chay rieng cleanup-news.js de don
// dep toan bo tin [LoadTest] da tao (khong can nho contentItemId — cleanup
// tim theo tieu de).
//
// KHAC BAN CU: ban cu chi test 1 host qc-test.qchub.vn, ramp CCU tang dan tren
// CUNG 1 tenant. Ban nay: 633 tenant that (truong hoc that sau sap xep tinh
// Lang Son, lay tu shared-data/full_tenant.xlsx -> shared-data/tenants.json),
// MOI TENANT DUNG DUNG 1 VU, TAT CA VU CHAY CUNG LUC (executor
// per-vu-iterations, khong ramp).
//
// !!! CANH BAO PRODUCTION !!!
// Cac domain *.langson.edu.vn la tenant PRODUCTION THAT (khac qc-test.qchub.vn
// la staging) — xem memory production-target-caution. Truoc khi chay full 633
// tenant, NEN smoke-test vai tenant truoc (chay tu thu muc goc project):
//   k6 run -e QC_USER=... -e QC_PASS=... -e TENANT_LIMIT=5 tao-tin-tuc/script/create-news.js
// va xac nhan lai voi stakeholder ve rui ro/tac dong truoc khi chay full. NHO
// chay cleanup-news.js ngay sau do de don rac tren production.
//
// LENH CHAY CHUAN (quy mo da chot — 300 CCU tren danh sach tenant pass):
//   k6 run -e QC_USER=... -e QC_PASS=... -e MAX_DURATION=30m tao-tin-tuc/script/create-news.js
// (khong can -e TENANT_SET / -e TENANT_LIMIT: mac dinh da la pass + 300 tenant)
//
// DANG NHAP — XAC NHAN 2026-08-05: tenant production (*.langson.edu.vn)
// KHONG dung form thuong o /Login (GET /Login chi 302 redirect ve trang chu,
// khong co form/token gi ca — da kiem chung bang curl tren mnquocviet).
// Login that dung SSO qua auth.qchub.vn, entry point la GET /Portal/Sso/SignIn
// (link "Dang nhap" that tren trang chu, class btn-login-icon) — k6 tu dong
// follow redirect qua 2 hop (auth.qchub.vn/{tenant}/connect/authorize ->
// auth.qchub.vn/Account/Login?tenant=...) va dung lai o form login that su
// (co __RequestVerificationToken, ReturnUrl, ReturnUrlHash, SelectedTenant,
// prefix — GIONG HET cau truc form trong doLoginSSO() cua create-tkb.js, chi
// khac buoc 1: khong can POST ExternalLogin truoc, GET thang /Portal/Sso/SignIn
// la du de k6 tu dong redirect toi form nay). doLogin() ben duoi hien thuc
// dung luong nay (3 buoc thay vi 4 nhu TKB). Da smoke-test thanh cong 100%
// tren 3 tenant that (mnquocviet, ththcsquocviet, mndaovien) — 2026-08-05.
//
// 1 DIEM CON LAI CHUA XAC MINH cho lan chay dau tien (theo doi console.error
// de phat hien som, dung TENANT_LIMIT nho de kiem tra truoc):
//   1) CHUYEN_MUC_TERM_ID (category "Thong bao") lay tu payload that CUA
//      qc-test.qchub.vn — moi tenant Orchard Core co DB/taxonomy rieng nen
//      term ID CO THE khac nhau giua cac tenant. Neu Save loi lien quan
//      ChuyenMuc, can verify lai ID nay (co the phai lay rieng cho tung
//      tenant, file full_tenant.xlsx khong co cot nay).
// ============================================================

// Tai khoan test — KHONG hardcode, truyen qua bien moi truong khi chay (tu
// thu muc goc project):
//   k6 run -e QC_USER=quantrivien -e QC_PASS=Admin@123 tao-tin-tuc/script/create-news.js
const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;

if (!USERNAME || !PASSWORD) {
  throw new Error('Thieu QC_USER / QC_PASS — chay: k6 run -e QC_USER=... -e QC_PASS=... tao-tin-tuc/script/create-news.js');
}

// Category "Thong bao" — xem canh bao (1) o tren, co the can gia tri khac nhau theo tenant
const CHUYEN_MUC_TERM_ID = __ENV.CHUYEN_MUC_TERM_ID || '4etp40ttskthongbao00001';

// So iteration moi VU thuc hien (moi VU = 1 tenant) — mac dinh moi VU tao 1 bai
const ITERATIONS_PER_VU = Number(__ENV.ITERATIONS || 1);

// QUY MO CHOT 2026-08-10: kiem thu tren danh sach tenant PASS (tenant_pass.xlsx
// -> tenants-pass.json) o 300 CCU. Vi 1 VU = 1 tenant nen 300 CCU = 300 tenant
// dau cua danh sach pass -> TENANT_LIMIT mac dinh la 300, khong con la "chay het".
// Muon quy mo khac thi truyen tay, vd:
//   -e TENANT_LIMIT=1     smoke 1 tenant (bat buoc cho lan chay dau, xem PROMPT-load-test.md)
//   -e TENANT_LIMIT=all   chay het danh sach (633 tenant) — CAN CAN NHAC, xem canh bao 502 duoi day
const TENANT_LIMIT_RAW = __ENV.TENANT_LIMIT === undefined ? '300' : String(__ENV.TENANT_LIMIT);
const TENANT_LIMIT =
  TENANT_LIMIT_RAW === '0' || TENANT_LIMIT_RAW.toLowerCase() === 'all' ? null : Number(TENANT_LIMIT_RAW);
if (TENANT_LIMIT !== null && (!Number.isFinite(TENANT_LIMIT) || TENANT_LIMIT < 1)) {
  throw new Error(`TENANT_LIMIT khong hop le: "${TENANT_LIMIT_RAW}" — dung so nguyen >= 1, hoac "all" de chay het`);
}

// Danh sach tenant nap 1 lan, dung chung giua cac VU (SharedArray — khong copy
// rieng cho tung VU, quan trong khi co toi 631 VU song song)
// Nguon tenant — CHOT 2026-08-10: kiem thu tren danh sach tenant PASS
// (shared-data/tenant_pass.xlsx -> shared-data/tenants-pass.json). Day la mac
// dinh, khong can truyen gi. -e TENANT_SET=full chi dung khi co yeu cau rieng
// phai chay tren tenants.json. Xem shared-data/tenants-pass-README.md.
const TENANT_SET = __ENV.TENANT_SET || 'pass';
const TENANTS = new SharedArray('tenants', function () {
  const raw = TENANT_SET === 'full'
    ? open('../../shared-data/tenants.json')
    : open('../../shared-data/tenants-pass.json');
  const data = JSON.parse(raw);
  return TENANT_LIMIT ? data.slice(0, TENANT_LIMIT) : data;
});

// ============================================================
// SCENARIOS
// ============================================================
export const options = {
  scenarios: {
    // Moi VU (= 1 tenant) chay ITERATIONS_PER_VU lan, TAT CA VU bat dau CUNG LUC
    all_tenants_at_once: {
      executor: 'per-vu-iterations',
      exec: 'createNewsFlow',
      vus: TENANTS.length,
      iterations: ITERATIONS_PER_VU,
      // 30m thay vi 15m: sau khi nang timeout (240+240+180+60+60), worst-case 1
      // iteration da la ~13 phut, sat nut 15m — VU cham nhat se bi executor cat
      // giua chung va lam hong so do.
      maxDuration: __ENV.MAX_DURATION || '30m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    'http_req_duration{name:SaveTinTuc}': ['p(95)<3000'],
    'http_req_duration{name:Login}': ['p(95)<2000'],
  },
};

// Ca 3 ham extract* deu guard html falsy (null/undefined/'') truoc khi goi
// .match() — request that bai hoan toan (timeout, connection refused...) khien
// res.body la undefined thay vi chuoi rong, neu khong guard se crash VU voi
// TypeError thay vi cho phep code goi ham tu kiem tra ket qua null va log loi
// gon gang (da gap that te khi chay full 634 tenant, 2026-08-05).
function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

// Lay value cua 1 hidden input theo ten field, vd extractInputValue(html, 'ReturnUrl')
function extractInputValue(html, name) {
  if (!html) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`name="${escaped}"[^>]*?value="([^"]*)"`);
  const m = html.match(re);
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function extractFormAction(html) {
  if (!html) return null;
  const m = html.match(/<form[^>]*action="([^"]+)"/);
  return m ? m[1] : null;
}

// ---- Buoc dung chung: Login SSO vao 1 tenant cu the, tra ve true/false ----
// Xac nhan 2026-08-05 (xem canh bao DANG NHAP o dau file): GET /Portal/Sso/SignIn
// -> k6 tu follow redirect qua auth.qchub.vn, dung lai o form login that su.
//
// TIMEOUT (cap nhat 2026-08-10): 3 buoc SSO deu di qua auth.qchub.vn — identity
// server la diem nghen khi hang tram tenant login cung luc, nen cho lau hon de
// phan biet "cham" voi "that bai": Login 240s, IdpLogin 240s,
// SigninOidcCallback 180s.
function doLogin(tenant) {
  const signInUrl = `${tenant.baseUrl}/Portal/Sso/SignIn`;
  console.log(`[VU ${__VU} / ${tenant.key}] Bat dau iteration — GET ${signInUrl}`);
  const idpLoginPage = http.get(signInUrl, { tags: { name: 'Login', tenant: tenant.key }, timeout: '240s' });
  console.log(`[VU ${__VU} / ${tenant.key}] GET SignIn xong — status: ${idpLoginPage.status}, url: ${idpLoginPage.url}`);

  const onIdpLoginPage = check(idpLoginPage, {
    'Redirect toi trang login cua identity server': (r) => r.url.includes('auth.qchub.vn/Account/Login'),
  });
  if (!onIdpLoginPage) {
    console.error(`[VU ${__VU} / ${tenant.key}] Khong redirect toi identity server nhu ky vong — status: ${idpLoginPage.status}, url: ${idpLoginPage.url}`);
    return false;
  }

  const token = extractToken(idpLoginPage.body);
  const returnUrl = extractInputValue(idpLoginPage.body, 'ReturnUrl');
  const returnUrlHash = extractInputValue(idpLoginPage.body, 'ReturnUrlHash') || '';
  const selectedTenant = extractInputValue(idpLoginPage.body, 'SelectedTenant');
  const prefix = extractInputValue(idpLoginPage.body, 'prefix') || '';
  if (!token || !returnUrl || !selectedTenant) {
    console.error(`[VU ${__VU} / ${tenant.key}] Khong parse duoc form login cua identity server`);
    return false;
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
    { tags: { name: 'IdpLogin', tenant: tenant.key }, timeout: '240s' }
  );

  const formAction = extractFormAction(oidcFormPage.body);
  const code = extractInputValue(oidcFormPage.body, 'code');
  const idToken = extractInputValue(oidcFormPage.body, 'id_token');
  const state = extractInputValue(oidcFormPage.body, 'state');
  const iss = extractInputValue(oidcFormPage.body, 'iss');
  if (!formAction || !code || !idToken) {
    console.error(
      `[VU ${__VU} / ${tenant.key}] Dang nhap identity server that bai hoac khong nhan duoc form_post callback — status: ${oidcFormPage.status}, url: ${oidcFormPage.url}`
    );
    return false;
  }

  const finalPage = http.post(
    formAction,
    { code, id_token: idToken, state, iss, culture: 'en', 'ui-culture': 'en' },
    { tags: { name: 'SigninOidcCallback', tenant: tenant.key }, timeout: '180s' }
  );
  console.log(`[VU ${__VU} / ${tenant.key}] POST signin-oidc xong — status: ${finalPage.status}, url: ${finalPage.url}`);

  const loginOk = check(finalPage, {
    'Dang nhap SSO thanh cong (khong con o trang Login)': (r) => !r.url.includes('/Account/Login'),
  });
  if (!loginOk) {
    console.error(`[VU ${__VU} / ${tenant.key}] SSO callback that bai — status: ${finalPage.status}, url: ${finalPage.url}`);
  }
  return loginOk;
}

// ============================================================
// Moi VU = 1 tenant co dinh trong suot test (per-vu-iterations giu __VU
// khong doi cho VU do o moi iteration) -> luon map ve dung 1 tenant
// ============================================================
export function createNewsFlow() {
  const tenant = TENANTS[(__VU - 1) % TENANTS.length];

  // ---- BUOC 1: Login (lay cookie auth) ----
  const loginOk = doLogin(tenant);
  if (!loginOk) {
    return; // khong login duoc thi bo qua iteration nay, tranh spam request rac
  }

  // ---- BUOC 2: GET trang Create -> lay antiforgery token cho form Save ----
  const createUrl = `${tenant.baseUrl}/Admin/EducationTrainingPortal/TinTuc/Create`;
  const createPage = http.get(createUrl, { tags: { name: 'GetCreatePage', tenant: tenant.key }, timeout: '60s' });
  const createOk = check(createPage, { 'GET Create -> 200': (r) => r.status === 200 });

  const saveToken = extractToken(createPage.body);
  if (!createOk || !saveToken) {
    console.error(`[VU ${__VU} / ${tenant.key}] Khong lay duoc token tu trang Create — status: ${createPage.status}`);
    return;
  }

  // ---- BUOC 3: POST Save (multipart/form-data) ----
  const saveUrl = `${tenant.baseUrl}/Admin/EducationTrainingPortal/TinTuc/Save`;
  const now = new Date();
  const ngayXuatBan = now.toISOString().slice(0, 16); // yyyy-MM-ddTHH:mm
  const uniqueTag = `LoadTest600-${tenant.key}-VU${__VU}-iter${__ITER}-${Date.now()}`;

  const payload = {
    'EditorialStatusPart.TargetStepCode': 'ws-published',
    'EditorialStatusPart.TransitionNote': '',
    'ContentItemId': '',
    'EditorialStatusPart.NewStatus': 'published',
    'Title': `[LoadTest] Tin tuc ${uniqueTag}`,
    'ChuyenMucTermIds': CHUYEN_MUC_TERM_ID,
    'EtpArticleBodyPart.Summary.Html': '',
    'EtpTinTucBodyPart.NoiDung.Html': `<p>Noi dung load test — ${uniqueTag}</p>`,
    'tepDinhKem': http.file('', '', 'application/octet-stream'),
    'Slug': '',
    'NhuanBut.RecipientsJson': '[]',
    'NhuanBut.AutoTotal': 'true',
    'NhuanBut.TotalOverride': '',
    'anhDaiDien': http.file('', '', 'application/octet-stream'),
    'TrangThaiHienThi': 'visible',
    'NgayGhim': '',
    'NgayXuatBan': ngayXuatBan,
    'NgayHetHan': '',
    'ChoPhepBinhLuan': 'true',
    '__RequestVerificationToken': saveToken,
  };

  const saveRes = http.post(saveUrl, payload, {
    headers: { Referer: createUrl },
    tags: { name: 'SaveTinTuc', tenant: tenant.key },
    timeout: '60s',
    redirects: 0, // khong di theo redirect sang trang Edit — chi can do/kiem tra ban than request Save
  });
  console.log(`[VU ${__VU} / ${tenant.key}] POST Save xong — status: ${saveRes.status}, location: ${saveRes.headers['Location'] || ''}`);

  check(saveRes, {
    'Save -> tao tin thanh cong (302 redirect sang /TinTuc/Edit/<id>)': (r) =>
      r.status === 302 && (r.headers['Location'] || '').includes('/TinTuc/Edit/'),
  });

  sleep(1);
}
