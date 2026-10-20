import http from 'k6/http';
import { check, sleep } from 'k6';

// ============================================================
// Load test: Luồng "Tạo bài viết tin tức"
// Môi trường kiểm thử: https://qc-test.qchub.vn
// Đăng nhập: Direct Form Login (/Login)
// ============================================================

const BASE_URL = __ENV.TARGET_URL || __ENV.BASE_URL || 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER || 'quantriqc';
const PASSWORD = __ENV.QC_PASS || '';

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu biến môi trường QC_USER / QC_PASS. Chạy: k6 run -e QC_USER=... -e QC_PASS=... create-news.js');
}

// Chuyên mục: '4etp40ttskthongbao00001' (Thông báo)
const CHUYEN_MUC_TERM_ID = __ENV.CHUYEN_MUC_TERM_ID || '4etp40ttskthongbao00001';

const TEST_MODE = __ENV.TEST_MODE || 'smoke';
const TARGET_CCU = Number(__ENV.TARGET_CCU || 300);
const HOLD_DURATION = __ENV.HOLD_DURATION || '5m';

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
        'http_req_duration{name:SaveTinTuc}': ['p(95)<3000'],
      },
    }
  : {
      scenarios: {
        smoke: {
          executor: 'per-vu-iterations',
          vus: 1,
          iterations: 1,
          maxDuration: '2m',
        },
      },
      thresholds: {
        http_req_failed: ['rate<0.05'],
        'http_req_duration{name:SaveTinTuc}': ['p(95)<3000'],
      },
    };

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

export default function () {
  // 1. ĐĂNG NHẬP DIRECT FORM
  const loginPageRes = http.get(`${BASE_URL}/Login?returnurl=%2FAdmin`, {
    tags: { name: 'GetLoginPage' },
  });
  const loginToken = extractToken(loginPageRes.body);

  const loginRes = http.post(
    `${BASE_URL}/Login?returnurl=%2FAdmin`,
    {
      'LoginForm.UserName': USERNAME,
      'LoginForm.Password': PASSWORD,
      'LoginForm.RememberMe': 'false',
      __RequestVerificationToken: loginToken,
    },
    { redirects: 2, tags: { name: 'Login' } }
  );

  const loginOk = check(loginRes, {
    'Login successful': (r) => !r.url.includes('/Login'),
  });

  if (!loginOk) {
    console.error(`[VU ${__VU}] Đăng nhập thất bại (URL: ${loginRes.url})`);
    return;
  }

  // 2. GET TRANG CREATE ĐỂ LẤY FORM VÀ ANTIFORGERY TOKEN
  const createUrl = `${BASE_URL}/Admin/EducationTrainingPortal/TinTuc/Create`;
  const createPage = http.get(createUrl, {
    tags: { name: 'GetCreatePage' },
  });

  const createOk = check(createPage, {
    'GET TinTuc/Create -> 200': (r) => r.status === 200,
  });

  const saveToken = extractToken(createPage.body);
  if (!createOk || !saveToken) {
    console.error(`[VU ${__VU}] Không lấy được token từ trang Create (status: ${createPage.status})`);
    return;
  }

  // 3. POST TẠO BÀI VIẾT TIN TỨC MỚI
  const saveUrl = `${BASE_URL}/Admin/EducationTrainingPortal/TinTuc/Save`;
  const uniqueTag = `LoadTest-VU${__VU}-iter${__ITER}-${Date.now()}`;
  const now = new Date();
  const ngayXuatBan = now.toISOString().slice(0, 16);

  const payload = {
    'EditorialStatusPart.TargetStepCode': '',
    'EditorialStatusPart.TransitionNote': '',
    'ContentItemId': '',
    'EditorialStatusPart.NewStatus': '',
    'Title': `[QA-AUTOTEST] Tin tuc ${uniqueTag}`,
    'ChuyenMucTermIds': CHUYEN_MUC_TERM_ID,
    'EtpArticleBodyPart.Summary.Html': `<p>Tom tat bai viet ${uniqueTag}</p>`,
    'EtpTinTucBodyPart.NoiDung.Html': `<p>Noi dung bai viet kiem thu tai ${uniqueTag}</p>`,
    'tepDinhKem': http.file('', '', 'application/octet-stream'),
    'Slug': '',
    'anhDaiDien': http.file('', '', 'application/octet-stream'),
    'TinNoiBat': 'false',
    'TinTieuDiem': 'false',
    'DongBoTinTuc': 'false',
    'YeuCauDangNhap': 'false',
    'NgayGhim': '',
    'NgayXuatBan': ngayXuatBan,
    'NgayHetHan': '',
    'ChoPhepBinhLuan': 'false',
    'TrangThaiHienThi': 'visible',
    '__RequestVerificationToken': saveToken,
  };

  const saveRes = http.post(saveUrl, payload, {
    headers: { Referer: createUrl },
    tags: { name: 'SaveTinTuc' },
    redirects: 0,
  });

  check(saveRes, {
    'SaveTinTuc -> tao tin thanh cong (302 redirect)': (r) =>
      r.status === 302 && (r.headers['Location'] || '').includes('/TinTuc/Edit/'),
  });

  sleep(1);
}
