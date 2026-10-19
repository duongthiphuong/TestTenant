import http from 'k6/http';
import { check } from 'k6';

// ============================================================
// Dọn dẹp / Hoàn nguyên Widget Trang chủ sau khi chạy test tải
// Gọi API discard-draft để xóa toàn bộ bản nháp và đưa trang chủ về nguyên bản.
// ============================================================

const BASE_URL = __ENV.BASE_URL || 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu QC_USER / QC_PASS. Chạy: k6 run -e QC_USER=... -e QC_PASS=... cleanup-widget.js');
}

const PAGE_ID = __ENV.PAGE_ID || '4etp00001homepage0000001';

export const options = {
  scenarios: {
    cleanup: {
      executor: 'per-vu-iterations',
      vus: 1,
      iterations: 1,
      maxDuration: '2m',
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

function doLoginDirect() {
  const loginUrl = `${BASE_URL}/Login?returnurl=%2FAdmin`;
  const getLoginRes = http.get(loginUrl, { timeout: '30s' });
  const token = extractToken(getLoginRes.body);

  const postLoginRes = http.post(
    loginUrl,
    {
      'LoginForm.UserName': USERNAME,
      'LoginForm.Password': PASSWORD,
      'LoginForm.RememberMe': 'false',
      __RequestVerificationToken: token,
    },
    { timeout: '30s', redirects: 2 }
  );

  return postLoginRes.status === 200 && !postLoginRes.body.includes('LoginForm.Password');
}

export default function () {
  console.log(`[CLEANUP] Bắt đầu hoàn nguyên trang chủ ${BASE_URL}...`);

  const loggedIn = doLoginDirect();
  if (!loggedIn) {
    console.error('[CLEANUP] Đăng nhập thất bại.');
    return;
  }

  // 1. Lấy token từ trang chủ
  const homeEditRes = http.get(`${BASE_URL}/?flowEdit=1`, { timeout: '30s' });
  const token = extractToken(homeEditRes.body);
  if (!token) {
    console.error('[CLEANUP] Không lấy được RequestVerificationToken.');
    return;
  }

  // 2. Gọi API discard-draft để xóa mọi bản nháp widget test
  const discardRes = http.post(
    `${BASE_URL}/api/portal-flow-widget/snapshot/discard-draft`,
    JSON.stringify({ pageId: PAGE_ID }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'RequestVerificationToken': token,
      },
      timeout: '30s',
    }
  );

  const success = check(discardRes, {
    'POST Discard draft thành công (200 OK)': (r) => r.status === 200,
  });

  if (success) {
    console.log(`[CLEANUP THÀNH CÔNG] Đã xóa toàn bộ bản nháp và khôi phục trang chủ sạch 100%!`);
  } else {
    console.error(`[CLEANUP LỖI] HTTP status: ${discardRes.status}, body: ${discardRes.body}`);
  }
}
