import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';

// ============================================================
// Don dep tin [LoadTest] con sot lai tren tenant that (*.langson.edu.vn) sau
// khi chay create-news.js. Chay RIENG, SAU KHI create-news.js da chay xong
// het — khong chay chung 1 luc voi create-news.js, vi muc dich cua
// create-news.js la do tai tao tin DONG THOI, xen them traffic xoa vao se
// lam nhieu ket qua do (xem comment dau file create-news.js).
//
// Khong can biet truoc contentItemId: moi tenant tu GET danh sach tin voi bo
// loc tieu de (query "ten", da xac nhan qua network capture Playwright thuc
// te 2026-08-05), lay TAT CA tin co tieu de khop TITLE_FILTER, roi xoa vinh
// vien tung tin mot bang route that:
//   POST /Admin/EducationTrainingPortal/TinTuc/Delete/{contentItemId}
// (nut "Xoa vinh vien" trong dropdown "Hanh dong quy trinh" o man danh sach —
// KHONG PHAI route chung /Admin/Contents/ContentItems/{id}/Remove cua
// OrchardCore.Contents, da thu va nhan 404 truoc do).
//
// Lap lai (GET danh sach -> xoa 1 tin dau tien tim thay) cho toi khi danh
// sach rong, thay vi thu thap het ID roi xoa hang loat — moi lan xoa lay
// token MOI tu trang danh sach vua tai, giong dung thao tac that tren UI
// (bam xoa -> redirect ve danh sach -> bam xoa tiep), tranh rui ro antiforgery
// token bi stale khi tai su dung nhieu lan.
//
// Vi du chay (tu thu muc goc project):
//   k6 run -e QC_USER=... -e QC_PASS=... tao-tin-tuc/script/cleanup-news.js   # 300 tenant pass — khop create-news.js
//   k6 run -e QC_USER=... -e QC_PASS=... -e TENANT_LIMIT=5 tao-tin-tuc/script/cleanup-news.js
//   k6 run -e QC_USER=... -e QC_PASS=... -e TITLE_FILTER="LoadTest600-mnquocviet" tao-tin-tuc/script/cleanup-news.js
// ============================================================

const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;

if (!USERNAME || !PASSWORD) {
  throw new Error('Thieu QC_USER / QC_PASS — chay: k6 run -e QC_USER=... -e QC_PASS=... tao-tin-tuc/script/cleanup-news.js');
}

// Tu khoa loc tieu de — MAC DINH 'LoadTest600', khop DUY NHAT voi tieu de do
// create-news.js sinh ra: "[LoadTest] Tin tuc LoadTest600-{tenant}-VU{n}-...".
//
// SIET LAI 2026-08-10 (truoc do la 'LoadTest'): tren tenant that con ton tai
// tin cua mot bo load test KHAC, tieu de dang "[LoadTest PRO lt-300-2]
// thtranyen VU121" — chuoi "LoadTest PRO" khong ton tai o bat ky dau trong
// repo nay. Bo loc cu 'LoadTest' khop ca chung, nghia la cleanup dang xoa du
// lieu KHONG PHAI cua minh. Dot 2026-08-10 xoa 461 tin nhung chi 278 la cua
// dot do, 183 tin con lai khong xac dinh duoc nguon (log cu chi ghi ID, khong
// ghi tieu de — nay da ghi ca ten, xem deleteOneMatch).
const TITLE_FILTER = __ENV.TITLE_FILTER || 'LoadTest600';

// Gioi han so tenant xu ly — mac dinh 300, KHOP voi quy mo chot cua
// create-news.js (300 CCU tren danh sach pass) de don dung nhung tenant vua
// tao tin. Neu lan chay tao dung quy mo khac thi cleanup phai truyen dung quy
// mo do, vd -e TENANT_LIMIT=all khi da tao tren ca 633 tenant.
const TENANT_LIMIT_RAW = __ENV.TENANT_LIMIT === undefined ? '300' : String(__ENV.TENANT_LIMIT);
const TENANT_LIMIT =
  TENANT_LIMIT_RAW === '0' || TENANT_LIMIT_RAW.toLowerCase() === 'all' ? null : Number(TENANT_LIMIT_RAW);
if (TENANT_LIMIT !== null && (!Number.isFinite(TENANT_LIMIT) || TENANT_LIMIT < 1)) {
  throw new Error(`TENANT_LIMIT khong hop le: "${TENANT_LIMIT_RAW}" — dung so nguyen >= 1, hoac "all" de chay het`);
}

// Chay DUNG mot so tenant chi dinh (danh sach key ngan cach bang dau phay), vd:
//   -e TENANT_KEYS=thquockhanh,ththcshongthai
// Dung de don not vai tin sot lai ma khong phai dong loat 300 login vao
// auth.qchub.vn — identity server tra 502 khi bi 300 login cung luc
// (do duoc 2026-08-07). Uu tien hon TENANT_LIMIT neu ca hai cung duoc dat.
const TENANT_KEYS = __ENV.TENANT_KEYS
  ? __ENV.TENANT_KEYS.split(',').map((s) => s.trim()).filter(Boolean)
  : null;

// So tin toi da xoa cho 1 tenant trong 1 lan chay — chan phong ngua vong lap
// vo han neu co loi logic khien danh sach khong bao gio rong
const MAX_ITEMS_PER_TENANT = Number(__ENV.MAX_ITEMS_PER_TENANT || 200);

// Nguon tenant — CHOT 2026-08-10: danh sach tenant PASS
// (shared-data/tenant_pass.xlsx -> shared-data/tenants-pass.json), giong
// create-news.js. Xem shared-data/tenants-pass-README.md.
const TENANT_SET = __ENV.TENANT_SET || 'pass';
const TENANTS = new SharedArray('tenants', function () {
  const raw = TENANT_SET === 'full'
    ? open('../../shared-data/tenants.json')
    : open('../../shared-data/tenants-pass.json');
  const data = JSON.parse(raw);
  if (TENANT_KEYS) {
    const picked = data.filter((t) => TENANT_KEYS.indexOf(t.key) >= 0);
    const missing = TENANT_KEYS.filter((k) => !data.some((t) => t.key === k));
    if (missing.length) {
      throw new Error(`TENANT_KEYS co key khong ton tai trong tenants.json: ${missing.join(',')}`);
    }
    return picked;
  }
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

// Ca 3 ham extract* guard html falsy — xem giai thich trong create-news.js
// (request that bai hoan toan khien res.body la undefined, khong phai chuoi rong)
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

function extractFormAction(html) {
  if (!html) return null;
  const m = html.match(/<form[^>]*action="([^"]+)"/);
  return m ? m[1] : null;
}

// Map contentItemId -> tieu de, doc tu checkbox chon dong o trang danh sach:
//   <input ... name="selectedContentItemIds" ... value="{id}" aria-label="Chon {tieu de}" />
// Da xac minh bang cach tai that trang danh sach cua thtranyen 2026-08-10.
// Dung de (1) chi xoa tin dung ten cua minh, (2) ghi ten vao log de sau nay
// con truy duoc da xoa cai gi — log cu chi co ID nen khong doi chieu duoc.
function extractTitles(html) {
  const titles = {};
  if (!html) return titles;
  const re = /name="selectedContentItemIds"[^>]*value="([a-zA-Z0-9]+)"[^>]*aria-label="([^"]*)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    // Bo tien to "Chon " (thuong bi encode thanh Ch&#x1ECD;n) o dau aria-label
    titles[m[1]] = m[2].replace(/^Ch[^ ]* /, '').replace(/&#x([0-9A-Fa-f]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  }
  return titles;
}

// ---- Login SSO — giong het create-news.js, xem comment o do de biet chi tiet ----
function doLogin(tenant) {
  const signInUrl = `${tenant.baseUrl}/Portal/Sso/SignIn`;
  const idpLoginPage = http.get(signInUrl, { tags: { name: 'Login', tenant: tenant.key }, timeout: '240s' });

  const onIdpLoginPage = check(idpLoginPage, {
    'Redirect toi trang login cua identity server': (r) => r.url.includes('auth.qchub.vn/Account/Login'),
  });
  if (!onIdpLoginPage) {
    console.error(`[${tenant.key}] Khong redirect toi identity server nhu ky vong — status: ${idpLoginPage.status}, url: ${idpLoginPage.url}`);
    return false;
  }

  const token = extractToken(idpLoginPage.body);
  const returnUrl = extractInputValue(idpLoginPage.body, 'ReturnUrl');
  const returnUrlHash = extractInputValue(idpLoginPage.body, 'ReturnUrlHash') || '';
  const selectedTenant = extractInputValue(idpLoginPage.body, 'SelectedTenant');
  const prefix = extractInputValue(idpLoginPage.body, 'prefix') || '';
  if (!token || !returnUrl || !selectedTenant) {
    console.error(`[${tenant.key}] Khong parse duoc form login cua identity server`);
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
    console.error(`[${tenant.key}] Dang nhap identity server that bai — status: ${oidcFormPage.status}, url: ${oidcFormPage.url}`);
    return false;
  }

  const finalPage = http.post(
    formAction,
    { code, id_token: idToken, state, iss, culture: 'en', 'ui-culture': 'en' },
    { tags: { name: 'SigninOidcCallback', tenant: tenant.key }, timeout: '180s' }
  );

  const loginOk = check(finalPage, {
    'Dang nhap SSO thanh cong (khong con o trang Login)': (r) => !r.url.includes('/Account/Login'),
  });
  if (!loginOk) {
    console.error(`[${tenant.key}] SSO callback that bai — status: ${finalPage.status}, url: ${finalPage.url}`);
  }
  return loginOk;
}

// GET trang danh sach (loc theo TITLE_FILTER) -> xoa tin DAU TIEN chua nam
// trong skipIds. skipIds chua nhung tin da xac dinh la khong co quyen xoa (403):
// neu khong bo qua chung, mot tin 403 nam dau danh sach se chan luon cac tin
// PHIA SAU no van xoa duoc (vd ththienthuat co 3 tin, 1 tin 403 o dau).
// Tra ve 'deleted' | 'empty' (het tin, dung lai) | 'forbidden' (khong co quyen,
// tin da duoc them vao skipIds — cu lap tiep) | 'error' (dung lai, co loi).
function deleteOneMatch(tenant, skipIds) {
  const listUrl = `${tenant.baseUrl}/Admin/EducationTrainingPortal/TinTuc?ten=${encodeURIComponent(TITLE_FILTER)}&sort=newest&page=1&pageSize=100`;
  const listPage = http.get(listUrl, { tags: { name: 'GetTinTucList', tenant: tenant.key }, timeout: '60s' });
  if (listPage.status !== 200) {
    console.error(`[${tenant.key}] GET danh sach that bai — status: ${listPage.status}`);
    return 'error';
  }

  // Lay TAT CA id tren trang roi chon id dau tien chua bi skip
  const allIds = [];
  const re = /\/TinTuc\/Edit\/([a-zA-Z0-9]+)\?/g;
  let m;
  while ((m = re.exec(listPage.body)) !== null) {
    if (allIds.indexOf(m[1]) < 0) allIds.push(m[1]);
  }

  // KIEM TRA TEN TRUOC KHI XOA. Bo loc "ten=" cua server la so khop chuoi con
  // nen van co the tra ve tin cua bo load test khac (xem ghi chu o TITLE_FILTER).
  // Chi xoa tin co tieu de that su chua TITLE_FILTER; tin khong doc duoc tieu de
  // thi BO QUA thay vi xoa mu — xoa nham du lieu nguoi khac khong hoan tac duoc.
  const titles = extractTitles(listPage.body);
  const contentItemId = allIds.find((id) => {
    if (skipIds.indexOf(id) >= 0) return false;
    const title = titles[id];
    if (!title) {
      console.error(`[${tenant.key}] BO QUA ${id} — khong doc duoc tieu de tu trang danh sach`);
      skipIds.push(id);
      return false;
    }
    if (title.indexOf(TITLE_FILTER) < 0) {
      console.log(`[${tenant.key}] BO QUA ${id} — tieu de khong phai cua script nay: "${title}"`);
      skipIds.push(id);
      return false;
    }
    return true;
  });
  if (!contentItemId) {
    return 'empty'; // khong con tin nao khop bo loc (hoac tat ca deu da bi skip)
  }
  const contentItemTitle = titles[contentItemId];

  const token = extractToken(listPage.body);
  if (!token) {
    console.error(`[${tenant.key}] Khong lay duoc token tu trang danh sach — contentItemId: ${contentItemId}`);
    return 'error';
  }

  const deleteUrl = `${tenant.baseUrl}/Admin/EducationTrainingPortal/TinTuc/Delete/${contentItemId}`;
  const deleteRes = http.post(
    deleteUrl,
    {
      ten: TITLE_FILTER,
      chuyenMuc: '',
      trangThaiBienTap: '',
      sort: 'newest',
      page: '1',
      pageSize: '100',
      hienThi: '',
      __RequestVerificationToken: token,
    },
    { headers: { Referer: listUrl }, tags: { name: 'DeleteTinTuc', tenant: tenant.key }, timeout: '60s', redirects: 0 }
  );

  // 302 KHONG du de ket luan xoa thanh cong: khi tai khoan khong co quyen xoa
  // vinh vien tin do, server cung tra 302 nhung Location tro ve /Error/403.
  // Ban cu chi check status===302 nen coi ca truong hop 403 la thanh cong ->
  // vong lap GET danh sach lai thay dung tin do, xoa lai, ... cho toi khi cham
  // MAX_ITEMS_PER_TENANT (da gap that: 1 tin bi "xoa" 1000 lan tren 1 tenant,
  // sinh ~16.000 request rac vao production, 2026-08-07).
  const location = deleteRes.headers['Location'] || '';
  const forbidden = location.includes('/Error/403');

  const ok = check(deleteRes, {
    'Delete -> xoa vinh vien thanh cong (302, khong phai 403)': (r) => r.status === 302 && !forbidden,
  });
  if (ok) {
    console.log(`[${tenant.key}] Da xoa vinh vien contentItemId=${contentItemId} | "${contentItemTitle}"`);
    return 'deleted';
  }
  if (forbidden) {
    console.error(`[${tenant.key}] KHONG CO QUYEN xoa contentItemId=${contentItemId} | "${contentItemTitle}" (302 -> /Error/403) — bo qua tin nay`);
    skipIds.push(contentItemId);
    return 'forbidden';
  }
  console.error(`[${tenant.key}] Xoa that bai contentItemId=${contentItemId} — status: ${deleteRes.status}`);
  return 'error';
}

export function cleanupFlow() {
  const tenant = TENANTS[(__VU - 1) % TENANTS.length];

  const loginOk = doLogin(tenant);
  if (!loginOk) {
    return;
  }

  let deletedCount = 0;
  const skipIds = []; // tin 403 — bo qua de khong chan cac tin phia sau
  for (let i = 0; i < MAX_ITEMS_PER_TENANT; i++) {
    const result = deleteOneMatch(tenant, skipIds);
    if (result === 'deleted') {
      deletedCount += 1;
      sleep(0.3);
      continue;
    }
    if (result === 'forbidden') {
      continue; // da ghi vao skipIds, thu tin tiep theo
    }
    if (result === 'empty') {
      break;
    }
    break; // 'error' — dung lai, tranh spam request loi lien tuc
  }

  const skipNote = skipIds.length ? `, ${skipIds.length} tin khong co quyen xoa (403): ${skipIds.join(',')}` : '';
  console.log(`[${tenant.key}] Hoan tat cleanup — da xoa ${deletedCount} tin khop "${TITLE_FILTER}"${skipNote}`);
}
