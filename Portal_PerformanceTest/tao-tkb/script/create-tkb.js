import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { SharedArray } from 'k6/data';

// ============================================================
// Load test: luồng "Tạo Thời khóa biểu" (TKB) — 631 tenant that (*.langson.edu.vn,
// lay tu 600_tenants.xlsx -> tenants.json, giong create-news.js), moi tenant 1 job
// Login → Preflight (kiểm tra config) → Generate (tạo TKB) → Polling
// JobStatus → Verify (kiểm tra ràng buộc trên kết quả đã tạo)
//
// SUA 2026-08-03: mo rong tu 4 tenant hardcode sang doc toan bo 631 tenant tu
// tenants.json (dung chung file voi create-news.js). NHUNG TKB — khac soan
// tin — can ConfigId (du lieu lop/nam hoc/phan cong/rang buoc/chuong trinh
// hoc DA SETUP SAN cho tung truong) thi Preflight/Generate moi chay duoc.
// ConfigId CHUA CO cho phan lon 631 truong. Theo nguoi dung xac nhan
// (2026-08-03): dev se MIGRATE du lieu setup sang toan bo cac tenant, va
// ConfigId sinh ra se GIONG NHAU cho tat ca (khong phai rieng tung tenant
// nhu 4 tenant cu ban dau) — truyen 1 lan qua bien moi truong TKB_CONFIG_ID,
// ap dung cho ca 631 tenant. Chua co TKB_CONFIG_ID (dev chua migrate xong)
// -> tat ca tenant thieu configId TU BO QUA (khong loi, khong throw), script
// khong can sua gi them, chi can chay lai voi -e TKB_CONFIG_ID=... khi dev
// bao xong.
//
// Bối cảnh nghiệp vụ (xem thêm trong project memory):
//   - Tạo TKB không dùng AI, chỉ là thuật toán tính toán (CPU-bound)
//   - Mỗi tenant chỉ xử lý 1 job tại 1 thời điểm, request thêm sẽ vào queue
//   - Queue tối đa ~200 job toàn hệ thống
//   - Timeout mỗi job: 1800s (30 phút) -> Failed nếu quá hạn
//   - Dữ liệu cấu hình (lớp, năm học, phân công, ràng buộc...) đã được
//     chuẩn bị sẵn theo từng tenant -> script dùng lại ConfigId có sẵn,
//     KHÔNG tự tạo Config mới.
//
// Đã xác nhận qua capture DevTools thật (2026-07-23):
//   - Preflight/Generate: header antiforgery tên "Requestverificationtoken",
//     lấy value từ trang Schedule/Create — đúng như giả định ban đầu.
//   - Verify: GET /Schedule/Config/{ConfigId}/Verify, không cần header
//     antiforgery, chỉ dựa vào cookie session.
//
// Đăng nhập — KHÔNG dùng form thường (đã xác nhận tài khoản SSO bị tu choi
// boi form /Login thuong, bao "Cố gắng đăng nhập không hợp lệ"). Đây là
// OpenID Connect thật qua identity server trung tâm auth.qchub.vn, dùng
// chung 1 tài khoản cho cả 4 tenant. Đã tái tạo và verify từng bước bằng
// curl (2026-07-24) — lấy được id_token hợp lệ, cookie auth đúng cấu trúc
// chunk (chunks-3 + C1/C2/C3), khớp với capture thật trước đó. doLoginSSO()
// bên dưới hiện thực 4 request (k6 tự follow redirect giữa các bước):
//   1. GET  {tenant}/Login                                   -> lay token
//   2. POST {tenant}/OrchardCore.Users/.../ExternalLogin      -> redirect
//      toi trang login cua auth.qchub.vn (qua nhieu hop, k6 tu theo)
//   3. POST lai trang login do (LoginInput.UserNameOrEmailAddress/Password)
//      -> redirect ve toi trang HTML auto-submit (response_mode=form_post)
//   4. POST cac hidden field (code/id_token/state/iss) cua trang do ve
//      {tenant}/signin-oidc -> k6 tu follow redirect ve trang chu, hoan
//      tat dang nhap (cookie orchauth_... duoc thiet lap)
// CHUA CHAY THU TRONG K6 THAT — verify bang curl bi vuong gioi han cua
// curl khi doc cookie tu file (chi gui duoc 1/4 phan cookie da chia chunk),
// khong phai loi logic luong dang nhap. k6 dung cookie jar trong bo nho
// nen nhieu kha nang khong gap gioi han nay, nhung LAN CHAY DAU TIEN can
// duoc coi la buoc verify cuoi cung — neu doLoginSSO() van that bai, kiem
// tra lai o day truoc.
//
// CHƯA XÁC NHẬN — cần verify trước khi tin tưởng kết quả test:
//   1) Trạng thái Failed thực tế trông như thế nào (status string, có thể
//      không phải 'Failed' — theo pattern status thành công là 'Done' chứ
//      không phải 'Completed' như đoán ban đầu, nên 'Failed' cũng có thể
//      sai). Status 'Done' đã XÁC NHẬN qua smoke test k6 thật 2026-07-24
//      (tenant huulung, jobId fafbddcc-c854-41d9-96c7-1ac0a3d5ae23, job
//      xong trong ~4s). Chưa có lần nào job Failed để đối chiếu.
// ============================================================

const TERMINAL_STATUSES = ['Done', 'Failed', 'Cancelled', 'TimedOut'];
const POLL_INTERVAL_SECONDS = Number(__ENV.POLL_INTERVAL_SECONDS || 5);
const JOB_TIME_LIMIT_SECONDS = 1800;
const POLL_SAFETY_BUFFER_SECONDS = 60; // dừng poll sớm hơn maxDuration một chút để job có cơ hội tự báo Failed do timeout

const jobDuration = new Trend('tkb_job_duration_seconds', true);
const jobWaitInQueue = new Trend('tkb_job_queue_wait_seconds', true);

// Thoi gian cho thuc te trong queue = startedAt - queuedAt (lay tu timestamp
// server tra ve trong JobStatus), chinh xac hon nhieu so voi suy doan tu
// queueNumber (chi la vi tri xep hang, khong phai thoi gian).
function computeQueueWaitSeconds(data) {
  if (!data || !data.queuedAt || !data.startedAt) return null;
  const q = Date.parse(data.queuedAt);
  const s = Date.parse(data.startedAt);
  if (isNaN(q) || isNaN(s)) return null;
  return (s - q) / 1000;
}

// ============================================================
// Tai khoan SSO dung chung cho tat ca tenant, truyen qua env var — KHONG
// hardcode. ConfigId cung dung CHUNG 1 GIA TRI cho toan bo tenant (xac nhan
// 2026-08-03 — dev migrate du lieu setup dong loat, sinh ra ConfigId giong
// nhau moi noi), truyen qua TKB_CONFIG_ID:
//   k6 run -e SSO_USER=quantri -e SSO_PASS=... -e TKB_CONFIG_ID=... tao-tkb/script/create-tkb.js
//
// 4 tenant cu (nhattien/tanthanh/cva/huulung) van con cach override rieng
// (NHATTIEN_CONFIG_ID/...) phong truong hop can giu ConfigId rieng da test
// truoc do thay vi dung gia tri chung — env var rieng nay UU TIEN hon
// TKB_CONFIG_ID neu ca hai cung duoc truyen.
// ============================================================
const SSO_USER = __ENV.SSO_USER;
const SSO_PASS = __ENV.SSO_PASS;
const SHARED_CONFIG_ID = __ENV.TKB_CONFIG_ID || null;

// Gioi han so tenant dua vao scenario, dung de smoke-test truoc khi chay full:
//   k6 run -e SSO_USER=... -e SSO_PASS=... -e TENANT_LIMIT=10 tao-tkb/script/create-tkb.js
const TENANT_LIMIT = __ENV.TENANT_LIMIT ? Number(__ENV.TENANT_LIMIT) : null;

// ============================================================
// 4 TENANT DA BIET TRUOC (co ConfigId rieng tu smoke-test end-to-end truoc
// day) — giu nguyen key/baseUrl nhu cu de khong pha workflow hien tai. Neu
// khong truyen env var rieng (NHATTIEN_CONFIG_ID/...), fallback ve
// SHARED_CONFIG_ID giong cac tenant khac.
// ============================================================
const KNOWN_TENANTS = [
  {
    key: 'nhattien',
    name: 'THCS Nhat Tien',
    baseUrl: 'https://thcsnhattien.langson.edu.vn',
    configId: __ENV.NHATTIEN_CONFIG_ID || SHARED_CONFIG_ID,
  },
  {
    key: 'tanthanh',
    name: 'Tieu hoc Tan Thanh',
    baseUrl: 'https://thtanthanhhvt.langson.edu.vn',
    configId: __ENV.TANTHANH_CONFIG_ID || SHARED_CONFIG_ID,
  },
  {
    key: 'cva',
    name: 'THPT Chuyen Chu Van An',
    baseUrl: 'https://thptchuyenchuvanan.langson.edu.vn',
    configId: __ENV.CVA_CONFIG_ID || SHARED_CONFIG_ID,
  },
  {
    key: 'huulung',
    name: 'GDTX Huu Lung',
    baseUrl: 'https://trungtamgdtx2.langson.edu.vn',
    configId: __ENV.HUULUNG_CONFIG_ID || SHARED_CONFIG_ID,
  },
];

// ============================================================
// 631 TENANT — nap tu tenants.json (dung chung voi create-news.js, xem file
// do de biet cach tenants.json duoc tao tu 600_tenants.xlsx). Tat ca tenant
// ngoai 4 tenant da biet dung chung SHARED_CONFIG_ID — chua co gia tri nay
// (dev chua migrate xong) thi TU DONG BI BO QUA trong runTenantFlow(),
// KHONG can sua script khi dev bao xong, chi can chay lai voi -e
// TKB_CONFIG_ID=... duoc dien.
// ============================================================
const TENANTS = new SharedArray('tenants', function () {
  const allTenants = JSON.parse(open('../../shared-data/tenants.json'));

  const knownBaseUrls = new Set(KNOWN_TENANTS.map((t) => t.baseUrl));
  const otherTenants = allTenants
    .filter((t) => !knownBaseUrls.has(t.baseUrl))
    .map((t) => ({
      key: t.key,
      name: t.name,
      baseUrl: t.baseUrl,
      configId: SHARED_CONFIG_ID,
    }));

  const merged = [...KNOWN_TENANTS, ...otherTenants];
  return TENANT_LIMIT ? merged.slice(0, TENANT_LIMIT) : merged;
});

if (!SSO_USER || !SSO_PASS) {
  console.warn('Thieu SSO_USER / SSO_PASS — tat ca tenant se bi bo qua khi chay');
}

// ConfigId thuong chua co san (cho toi khi setup xong du lieu tung truong) —
// khong throw o day, chi canh bao. Tung tenant se tu bo qua iteration cua
// minh trong runTenantFlow() neu thieu du lieu, cac tenant da san sang van
// chay binh thuong. Voi so luong tenant lon (631), in tom tat thay vi liet ke
// tung dong de log khong bi ngap.
const readyTenants = TENANTS.filter((t) => t.configId);
const skippedTenants = TENANTS.filter((t) => !t.configId);
console.warn(
  `${readyTenants.length}/${TENANTS.length} tenant co ConfigId, se chay day du (Preflight+Generate+Verify). ` +
    `${skippedTenants.length} tenant se bi bo qua vi thieu ConfigId (chay lai voi -e TKB_CONFIG_ID=... khi dev bao migrate xong).`
);
if (skippedTenants.length > 0 && skippedTenants.length <= 20) {
  console.warn(`Tenant bi bo qua: ${skippedTenants.map((t) => t.key).join(', ')}`);
}

// ============================================================
// SCENARIOS — 1 scenario doc lap MOI TENANT (toi da 631, hoac it hon neu
// dat TENANT_LIMIT), moi scenario 1 VU, 1 iteration, bat dau CUNG LUC
// (startTime: '0s'). Tenant thieu ConfigId van co scenario/VU rieng nhung
// se tu thoat ngay dau runTenantFlow() (khong goi request nao ca) — chi
// nhung tenant co ConfigId moi thuc su tao tai (Login+Preflight+Generate+
// Verify). Truoc khi co TKB_CONFIG_ID, gan nhu toan bo 631 tenant se bo qua
// ngay lap tuc; sau khi dev migrate xong va TKB_CONFIG_ID duoc truyen, ca
// 631 tenant chay day du cung mot luc.
// maxDuration du dai de cho het thoi gian poll (30 phut + buffer).
//
// Scenario "queue_test" (tuy chon, bat qua -e ENABLE_QUEUE_TEST=true):
// 1 tenant gui nhieu request Generate lien tiep, kiem tra job co xep hang
// va xu ly tuan tu dung khong (xem runQueueTestFlow). Mac dinh dung tenant
// huulung, 5 job — doi bang QUEUE_TEST_TENANT_KEY / QUEUE_TEST_JOB_COUNT.
//   k6 run -e SSO_USER=... -e SSO_PASS=... -e ENABLE_QUEUE_TEST=true \
//     -e HUULUNG_CONFIG_ID=... tao-tkb/script/create-tkb.js
// ============================================================
export const options = {
  scenarios: {
    // Dat -e DISABLE_TENANT_SCENARIOS=true khi chi muon chay rieng queue_test
    // (VD: queue_test dung tenant huulung, khong muon them 1 job thu 6 tu
    // scenario tkb_huulung goc lam nhieu ket qua kiem tra FIFO/serialize).
    ...(__ENV.DISABLE_TENANT_SCENARIOS === 'true'
      ? {}
      : Object.fromEntries(
          TENANTS.map((t) => [
            `tkb_${t.key}`,
            {
              executor: 'per-vu-iterations',
              exec: 'runTenantFlow',
              vus: 1,
              iterations: 1,
              maxDuration: '32m',
              startTime: '0s',
              env: { TENANT_KEY: t.key },
              tags: { tenant: t.key },
            },
          ])
        )),
    ...(__ENV.ENABLE_QUEUE_TEST === 'true'
      ? {
          queue_test: {
            executor: 'per-vu-iterations',
            exec: 'runQueueTestFlow',
            vus: 1,
            iterations: 1,
            maxDuration: '32m',
            startTime: '0s',
            tags: { scenario: 'queue_test' },
          },
        }
      : {}),
  },
};

function extractToken(html) {
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

// Lay value cua 1 hidden input theo ten field, vd extractInputValue(html, 'ReturnUrl')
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

// Dang nhap qua OpenID Connect (identity server trung tam auth.qchub.vn) —
// xem giai thich chi tiet o comment dau file. k6 tu dong follow redirect
// giua cac hop cung domain/khac domain (giong browser), nen chi can 4
// request tuong minh; nhung cho HTML auto-submit (response_mode=form_post)
// thi phai tu parse va POST lai vi k6 khong chay JS.
function doLoginSSO(tenant) {
  // Buoc 1: GET trang Login cua tenant, lay antiforgery token
  const loginPage = http.get(`${tenant.baseUrl}/Login`, {
    tags: { name: 'GetLoginPage', tenant: tenant.key },
    timeout: '15s',
  });
  check(loginPage, { 'GET Login -> 200': (r) => r.status === 200 });
  const token1 = extractToken(loginPage.body);
  if (!token1) {
    console.error(`[${tenant.key}] Khong tim thay antiforgery token tren trang Login`);
    return false;
  }

  // Buoc 2: POST ExternalLogin (provider=OpenIdConnect) -> k6 tu follow
  // redirect qua auth.qchub.vn, dung lai o trang login cua identity server
  const idpLoginPage = http.post(
    `${tenant.baseUrl}/OrchardCore.Users/ExternalAuthentications/ExternalLogin`,
    { provider: 'OpenIdConnect', __RequestVerificationToken: token1 },
    { tags: { name: 'ExternalLoginRedirect', tenant: tenant.key }, timeout: '15s' }
  );
  const onIdpLoginPage = check(idpLoginPage, {
    'Redirect toi trang login cua identity server': (r) => r.url.includes('auth.qchub.vn/Account/Login'),
  });
  if (!onIdpLoginPage) {
    console.error(`[${tenant.key}] Khong redirect toi identity server nhu ky vong — status: ${idpLoginPage.status}, url: ${idpLoginPage.url}`);
    return false;
  }

  // Buoc 3: parse form login cua identity server, POST dang nhap voi tai
  // khoan SSO chung -> k6 tu follow redirect ve lai /connect/authorize,
  // dung lai o trang HTML auto-submit (response_mode=form_post)
  const token2 = extractToken(idpLoginPage.body);
  const returnUrl = extractInputValue(idpLoginPage.body, 'ReturnUrl');
  const returnUrlHash = extractInputValue(idpLoginPage.body, 'ReturnUrlHash') || '';
  const selectedTenant = extractInputValue(idpLoginPage.body, 'SelectedTenant');
  const prefix = extractInputValue(idpLoginPage.body, 'prefix') || '';
  if (!token2 || !returnUrl || !selectedTenant) {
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
      'LoginInput.UserNameOrEmailAddress': SSO_USER,
      'LoginInput.Password': SSO_PASS,
      'LoginInput.RememberMe': 'false',
      Action: 'Login',
      __RequestVerificationToken: token2,
    },
    { tags: { name: 'IdpLogin', tenant: tenant.key }, timeout: '15s' }
  );

  const formAction = extractFormAction(oidcFormPage.body);
  const code = extractInputValue(oidcFormPage.body, 'code');
  const idToken = extractInputValue(oidcFormPage.body, 'id_token');
  const state = extractInputValue(oidcFormPage.body, 'state');
  const iss = extractInputValue(oidcFormPage.body, 'iss');
  if (!formAction || !code || !idToken) {
    console.error(
      `[${tenant.key}] Dang nhap identity server that bai hoac khong nhan duoc form_post callback — status: ${oidcFormPage.status}, url: ${oidcFormPage.url}`
    );
    return false;
  }

  // Buoc 4: POST cac hidden field cua form_post ve {tenant}/signin-oidc ->
  // k6 tu follow redirect ve trang chu, hoan tat dang nhap (cookie auth
  // orchauth_... duoc thiet lap trong cookie jar cua VU)
  const finalPage = http.post(
    formAction,
    { code, id_token: idToken, state, iss, culture: 'en', 'ui-culture': 'en' },
    { tags: { name: 'SigninOidcCallback', tenant: tenant.key }, timeout: '15s' }
  );

  const loginOk = check(finalPage, {
    'Dang nhap SSO thanh cong (khong con o trang Login)': (r) => !r.url.includes('/Login'),
  });
  if (!loginOk) {
    console.error(`[${tenant.key}] SSO callback that bai — status: ${finalPage.status}, url: ${finalPage.url}`);
  }
  return loginOk;
}

function getAntiforgeryToken(tenant) {
  const createPageUrl = `${tenant.baseUrl}/Admin/EducationTrainingPortal/Schedule/Create`;
  const createPage = http.get(createPageUrl, { tags: { name: 'GetSchedulePage', tenant: tenant.key }, timeout: '10s' });
  check(createPage, { 'GET Schedule/Create -> 200': (r) => r.status === 200 });
  return extractToken(createPage.body);
}

function runPreflight(tenant, token) {
  const url = `${tenant.baseUrl}/Admin/EducationTrainingPortal/Schedule/Config/${tenant.configId}/Preflight`;
  const res = http.post(url, null, {
    headers: token ? { RequestVerificationToken: token } : {},
    tags: { name: 'Preflight', tenant: tenant.key },
    timeout: '30s',
  });

  const ok = check(res, {
    'Preflight -> 200': (r) => r.status === 200,
  });
  if (!ok) {
    console.error(`[${tenant.key}] Preflight that bai — status: ${res.status}, body: ${res.body}`);
    return null;
  }

  let data;
  try {
    data = res.json();
  } catch (e) {
    console.error(`[${tenant.key}] Preflight response khong phai JSON: ${res.body}`);
    return null;
  }

  const canGenerate = data && data.result && data.result.canGenerate === true;
  check(data, { 'Preflight canGenerate = true': () => canGenerate });
  if (!canGenerate) {
    console.error(`[${tenant.key}] Preflight canGenerate=false — issues: ${JSON.stringify(data && data.result && data.result.issues)}`);
  }
  return canGenerate;
}

function startGenerate(tenant, token) {
  const url = `${tenant.baseUrl}/Admin/EducationTrainingPortal/Schedule/Config/${tenant.configId}/Generate`;
  const res = http.post(url, null, {
    headers: token ? { RequestVerificationToken: token } : {},
    tags: { name: 'Generate', tenant: tenant.key },
    timeout: '30s',
    redirects: 0,
  });

  const location = res.headers['Location'] || '';
  const ok = check(res, {
    'Generate -> 302 redirect sang Processing/<jobId>': (r) => r.status === 302 && location.includes('/Schedule/Processing/'),
  });
  if (!ok) {
    console.error(`[${tenant.key}] Generate that bai — status: ${res.status}, location: ${location}, body: ${res.body}`);
    return null;
  }

  const m = location.match(/\/Schedule\/Processing\/([^/?]+)/);
  return m ? m[1] : null;
}

// Tra ve { data, gaveUpReason }. gaveUpReason = null neu poll ket thuc dung
// cach (thay terminal status). Neu khac null ('timeout' hoac 'network'),
// nghia la SCRIPT ngung theo doi — KHONG duoc dien giai la "job bi treo",
// vi job co the van dang chay binh thuong tren server, script chi la het
// kien nhan/gap loi mang ma thoi. Phai phan biet 2 truong hop nay ro rang
// khi bao cao ket qua.
function pollJobStatus(tenant, jobId) {
  const url = `${tenant.baseUrl}/Admin/EducationTrainingPortal/Schedule/JobStatus/${jobId}`;
  const maxWaitSeconds = JOB_TIME_LIMIT_SECONDS + POLL_SAFETY_BUFFER_SECONDS;

  let lastData = null;
  let waited = 0;
  let consecutiveFailures = 0;
  const MAX_CONSECUTIVE_FAILURES = 5; // vai request loi mang thoang qua (status 0, timeout...) khong duoc lam hong ca 1 lan poll dai — chi bo cuoc neu loi lien tuc nhieu lan

  while (waited < maxWaitSeconds) {
    const res = http.get(url, { tags: { name: 'JobStatus', tenant: tenant.key }, timeout: '10s' });
    const ok = check(res, { 'JobStatus -> 200': (r) => r.status === 200 });
    if (!ok) {
      consecutiveFailures += 1;
      console.error(
        `[${tenant.key}] JobStatus loi (lan ${consecutiveFailures}/${MAX_CONSECUTIVE_FAILURES}) — status: ${res.status}, body: ${res.body}`
      );
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        console.error(`[${tenant.key}] JobStatus loi lien tuc ${MAX_CONSECUTIVE_FAILURES} lan — bo cuoc poll (KHONG ket luan job that bai)`);
        return { data: lastData, gaveUpReason: 'network' };
      }
      sleep(POLL_INTERVAL_SECONDS);
      waited += POLL_INTERVAL_SECONDS;
      continue;
    }
    consecutiveFailures = 0;

    try {
      lastData = res.json();
    } catch (e) {
      console.error(`[${tenant.key}] JobStatus response khong phai JSON: ${res.body}`);
      sleep(POLL_INTERVAL_SECONDS);
      waited += POLL_INTERVAL_SECONDS;
      continue;
    }

    console.log(
      `[${tenant.key}] JobStatus — status=${lastData.status}, queueNumber=${lastData.queueNumber}, elapsedSeconds=${lastData.elapsedSeconds}`
    );

    if (TERMINAL_STATUSES.includes(lastData.status)) {
      return { data: lastData, gaveUpReason: null };
    }

    sleep(POLL_INTERVAL_SECONDS);
    waited += POLL_INTERVAL_SECONDS;
  }

  console.error(`[${tenant.key}] Het thoi gian cho toi da (${maxWaitSeconds}s) ma job chua ve trang thai cuoi cung — bo cuoc poll (KHONG ket luan job that bai)`);
  return { data: lastData, gaveUpReason: 'timeout' };
}

// Poll dong thoi nhieu job cua CUNG 1 tenant (dung cho kich ban queue_test).
// Tra ve { results, maxConcurrentProcessing, gaveUp } — maxConcurrentProcessing
// dung de kiem tra tenant co thuc su serialize (chi 1 job Processing tai 1
// thoi diem) hay khong.
function pollMultipleJobs(tenant, jobs) {
  const maxWaitSeconds = JOB_TIME_LIMIT_SECONDS + POLL_SAFETY_BUFFER_SECONDS;
  const results = jobs.map((j) => ({ ...j, data: null }));
  let waited = 0;
  let maxConcurrentProcessing = 0;

  while (waited < maxWaitSeconds) {
    let processingCount = 0;
    let allTerminal = true;

    for (const r of results) {
      if (r.data && TERMINAL_STATUSES.includes(r.data.status)) {
        continue;
      }
      const url = `${tenant.baseUrl}/Admin/EducationTrainingPortal/Schedule/JobStatus/${r.jobId}`;
      const res = http.get(url, { tags: { name: 'JobStatus', tenant: tenant.key }, timeout: '10s' });
      if (res.status !== 200) {
        console.error(`[queue-test:${tenant.key}] job #${r.index} JobStatus loi — status: ${res.status}`);
        allTerminal = false;
        continue;
      }
      try {
        r.data = res.json();
      } catch (e) {
        console.error(`[queue-test:${tenant.key}] job #${r.index} JobStatus khong phai JSON`);
        allTerminal = false;
        continue;
      }
      if (r.data.status === 'Processing') processingCount += 1;
      if (!TERMINAL_STATUSES.includes(r.data.status)) allTerminal = false;
    }

    if (processingCount > maxConcurrentProcessing) maxConcurrentProcessing = processingCount;
    console.log(
      `[queue-test:${tenant.key}] poll round — waited=${waited}s, dang Processing=${processingCount}, statuses=[${results
        .map((r) => (r.data ? `#${r.index}:${r.data.status}` : `#${r.index}:?`))
        .join(', ')}]`
    );

    if (allTerminal) {
      return { results, maxConcurrentProcessing, gaveUp: false };
    }

    sleep(POLL_INTERVAL_SECONDS);
    waited += POLL_INTERVAL_SECONDS;
  }

  console.error(`[queue-test:${tenant.key}] Het thoi gian cho toi da — mot so job co the chua ve trang thai cuoi cung`);
  return { results, maxConcurrentProcessing, gaveUp: true };
}

function runVerify(tenant) {
  const url = `${tenant.baseUrl}/Admin/EducationTrainingPortal/Schedule/Config/${tenant.configId}/Verify`;
  const res = http.get(url, {
    headers: { Accept: 'application/json' },
    tags: { name: 'Verify', tenant: tenant.key },
    timeout: '30s',
  });

  const ok = check(res, { 'Verify -> 200': (r) => r.status === 200 });
  if (!ok) {
    console.error(`[${tenant.key}] Verify that bai — status: ${res.status}, body: ${res.body}`);
    return null;
  }

  let data;
  try {
    data = res.json();
  } catch (e) {
    console.error(`[${tenant.key}] Verify response khong phai JSON: ${res.body}`);
    return null;
  }

  const feasible = data && data.result && data.result.feasible === true;
  check(data, { 'Verify feasible = true': () => feasible });
  console.log(`[${tenant.key}] Verify — feasible=${feasible}, score=${data && data.result && data.result.score}`);
  return data;
}

// ============================================================
// FLOW CHINH — chay 1 lan cho 1 tenant
// ============================================================
export function runTenantFlow() {
  const tenant = TENANTS.find((t) => t.key === __ENV.TENANT_KEY);
  if (!tenant) {
    throw new Error(`Khong tim thay tenant cho key: ${__ENV.TENANT_KEY}`);
  }
  if (!SSO_USER || !SSO_PASS || !tenant.configId) {
    console.error(`[${tenant.key}] Bo qua — thieu SSO_USER/SSO_PASS/configId, xem canh bao luc khoi dong script`);
    return;
  }

  const loginOk = doLoginSSO(tenant);
  if (!loginOk) return;

  const token = getAntiforgeryToken(tenant);
  if (!token) {
    console.error(`[${tenant.key}] Khong lay duoc antiforgery token tu trang Schedule/Create`);
    return;
  }

  const canGenerate = runPreflight(tenant, token);
  if (!canGenerate) return;

  if (__ENV.PREFLIGHT_ONLY === 'true') {
    console.log(`[${tenant.key}] PREFLIGHT_ONLY=true — dung lai sau Preflight, khong goi Generate`);
    return;
  }

  const jobId = startGenerate(tenant, token);
  if (!jobId) return;

  console.log(`[${tenant.key}] Job da tao — jobId: ${jobId}`);

  const { data: finalStatus, gaveUpReason } = pollJobStatus(tenant, jobId);

  check(
    { gaveUpReason },
    { 'Theo doi duoc job den ket qua cuoi cung (khong bi ngat giua chung)': (d) => d.gaveUpReason === null }
  );
  if (gaveUpReason) {
    console.error(
      `[${tenant.key}] KHONG XAC NHAN DUOC ket qua cuoi cung (ly do: ${gaveUpReason}) — job co the van dang chay tren server, day KHONG dong nghia job that bai. Trang thai cuoi quan sat duoc: ${finalStatus ? finalStatus.status : 'khong co du lieu'}`
    );
  }
  if (!finalStatus) return;

  check(finalStatus, {
    'Job ket thuc thanh cong (status Done)': (d) => d.status === 'Done',
  });

  if (typeof finalStatus.elapsedSeconds === 'number') {
    jobDuration.add(finalStatus.elapsedSeconds, { tenant: tenant.key });
  }
  const queueWaitSeconds = computeQueueWaitSeconds(finalStatus);
  if (queueWaitSeconds !== null) {
    jobWaitInQueue.add(queueWaitSeconds, { tenant: tenant.key });
  }

  console.log(
    `[${tenant.key}] Job ket thuc — status: ${finalStatus.status}, elapsedSeconds: ${finalStatus.elapsedSeconds}, queueWaitSeconds: ${queueWaitSeconds}`
  );

  if (finalStatus.status === 'Done') {
    runVerify(tenant);
  }
}

// ============================================================
// FLOW QUEUE TEST — 1 tenant gui nhieu request Generate lien tiep, kiem
// tra: (1) job co xep hang dung khong (chi 1 job Processing tai 1 thoi
// diem cho cung 1 tenant), (2) job hoan thanh dung thu tu da gui (FIFO),
// (3) khong job nao bi mat/treo — tat ca deu co ket qua cuoi cung.
// ============================================================
export function runQueueTestFlow() {
  const tenantKey = __ENV.QUEUE_TEST_TENANT_KEY || 'huulung';
  const jobCount = Number(__ENV.QUEUE_TEST_JOB_COUNT || 5);
  const tenant = TENANTS.find((t) => t.key === tenantKey);
  if (!tenant) {
    throw new Error(`Khong tim thay tenant cho QUEUE_TEST_TENANT_KEY: ${tenantKey}`);
  }
  if (!SSO_USER || !SSO_PASS || !tenant.configId) {
    console.error(`[queue-test:${tenant.key}] Bo qua — thieu SSO_USER/SSO_PASS/configId`);
    return;
  }

  const loginOk = doLoginSSO(tenant);
  if (!loginOk) return;

  const token = getAntiforgeryToken(tenant);
  if (!token) {
    console.error(`[queue-test:${tenant.key}] Khong lay duoc antiforgery token tu trang Schedule/Create`);
    return;
  }

  const canGenerate = runPreflight(tenant, token);
  if (!canGenerate) return;

  const jobs = [];
  for (let i = 1; i <= jobCount; i += 1) {
    const jobId = startGenerate(tenant, token);
    if (!jobId) {
      console.error(`[queue-test:${tenant.key}] Generate lan ${i}/${jobCount} that bai`);
      continue;
    }
    console.log(`[queue-test:${tenant.key}] Da tao job #${i}/${jobCount} — jobId: ${jobId}`);
    jobs.push({ index: i, jobId });
  }

  check({ createdCount: jobs.length }, { [`Tao duoc ca ${jobCount} job`]: (d) => d.createdCount === jobCount });
  if (jobs.length === 0) return;

  const { results, maxConcurrentProcessing, gaveUp } = pollMultipleJobs(tenant, jobs);

  check(
    { maxConcurrentProcessing },
    { 'Khong co qua 1 job Processing cung luc (dung serialize theo tenant)': (d) => d.maxConcurrentProcessing <= 1 }
  );

  const allReachedTerminal = results.every((r) => r.data && TERMINAL_STATUSES.includes(r.data.status));
  check(
    { allReachedTerminal },
    { 'Tat ca job deu co ket qua cuoi cung (khong bi mat/treo)': (d) => d.allReachedTerminal }
  );
  if (!allReachedTerminal && gaveUp) {
    console.error(
      `[queue-test:${tenant.key}] Mot so job KHONG XAC NHAN duoc ket qua cuoi cung do het thoi gian cho cua script — KHONG dong nghia cac job nay that bai, co the van dang chay tren server.`
    );
  }

  // Thu tu hoan thanh (theo completedAt) co khop thu tu gui (theo index) khong
  const withCompletedAt = results
    .filter((r) => r.data && r.data.completedAt)
    .map((r) => ({ index: r.index, completedAt: Date.parse(r.data.completedAt) }))
    .sort((a, b) => a.completedAt - b.completedAt);
  const completionOrder = withCompletedAt.map((r) => r.index);
  const expectedOrder = jobs.map((j) => j.index).filter((idx) => completionOrder.includes(idx));
  const fifoOk = JSON.stringify(completionOrder) === JSON.stringify(expectedOrder);
  check({ fifoOk }, { 'Job hoan thanh dung thu tu da gui (FIFO)': (d) => d.fifoOk });
  console.log(
    `[queue-test:${tenant.key}] Thu tu gui: [${jobs.map((j) => j.index).join(', ')}] — Thu tu hoan thanh: [${completionOrder.join(', ')}]`
  );

  for (const r of results) {
    if (r.data) {
      const waitSec = computeQueueWaitSeconds(r.data);
      if (waitSec !== null) jobWaitInQueue.add(waitSec, { tenant: tenant.key, scenario: 'queue_test' });
      if (typeof r.data.elapsedSeconds === 'number') {
        jobDuration.add(r.data.elapsedSeconds, { tenant: tenant.key, scenario: 'queue_test' });
      }
      console.log(
        `[queue-test:${tenant.key}] job #${r.index} — jobId=${r.jobId}, status=${r.data.status}, queueWaitSeconds=${waitSec}, elapsedSeconds=${r.data.elapsedSeconds}`
      );
    } else {
      console.error(`[queue-test:${tenant.key}] job #${r.index} — KHONG co du lieu cuoi cung (loi mang hoac script bo cuoc)`);
    }
  }
}
