import http from 'k6/http';
import { check, sleep } from 'k6';

// ============================================================
// Load test: Luồng "Chỉnh sửa Widget trên Trang chủ & Bấm Save" (Portal Flow Widget)
// Tenant mục tiêu: Staging https://qc-test.qchub.vn
// Kiểu luồng: B (Ghi đồng bộ / Mutate cấu hình Layout & Widget Trang chủ)
// Nguồn bóc tách:
//   - Screenshot_1.png (URL: ?flowEdit=1, Popup "Lưu nháp" & Nút checkmark "Phát hành")
//   - Script frontend: /Portal.FlowWidget/js/portal-flow-widget-edit.js
//
// CƠ CHẾ HOẠT ĐỘNG THỰC TẾ:
//   1. Đăng nhập Form trực tiếp: POST /Login?returnurl=%2FAdmin
//   2. Tải trang chủ chế độ chỉnh sửa: GET /?flowEdit=1 -> lấy RequestVerificationToken
//   3. Lấy layout snapshot hiện tại: GET /api/portal-flow-widget/snapshot?pageId=4etp00001homepage0000001
//   4. Chỉnh sửa thuộc tính widget / layout (đổi size, alignment, thông số hiển thị)
//   5. Gửi request Lưu (Bấm Save):
//      - Chế độ LƯU NHÁP (Mặc định - khớp Screenshot_1.png):
//        POST /api/portal-flow-widget/snapshot { pageId, layout, widgets, publish: false }
//      - Chế độ PHÁT HÀNH (Lưu hẳn - nút tick xanh):
//        POST /api/portal-flow-widget/snapshot { pageId, layout, widgets, publish: true }
// ============================================================

const BASE_URL = __ENV.BASE_URL || 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu biến môi trường QC_USER / QC_PASS. Chạy: k6 run -e QC_USER=... -e QC_PASS=... config-widget.js');
}

// Chế độ lưu: 'draft' (Lưu nháp - mặc định) hoặc 'publish' (Lưu hẳn / Phát hành)
const SAVE_ACTION = __ENV.SAVE_ACTION || 'draft';
const SHOULD_PUBLISH = SAVE_ACTION.toLowerCase() === 'publish';

// Chế độ đo tải: 'smoke' (1 VU) hoặc 'load' (ramp-up CCU)
const TEST_MODE = __ENV.TEST_MODE || 'smoke';
const TARGET_CCU = Number(__ENV.TARGET_CCU || 300);
const HOLD_DURATION = __ENV.HOLD_DURATION || '5m';

const PAGE_ID = __ENV.PAGE_ID || '4etp00001homepage0000001';

export const options = TEST_MODE === 'load'
  ? {
      stages: [
        { duration: '1m', target: Math.floor(TARGET_CCU * 0.3) }, // Ramp 30%
        { duration: '2m', target: TARGET_CCU },                   // Ramp 100% CCU
        { duration: HOLD_DURATION, target: TARGET_CCU },           // Giữ tải ổn định
        { duration: '1m', target: 0 },                            // Hạ tải về 0
      ],
      thresholds: {
        http_req_failed: ['rate<0.05'], // Tỷ lệ lỗi < 5%
        'http_req_duration{name:SaveWidgetSnapshot}': ['p(95)<3000'], // Thời gian Lưu widget p95 < 3s
        'http_req_duration{name:GetSnapshot}': ['p(95)<2000'],        // Lấy snapshot p95 < 2s
        'http_req_duration{name:Login}': ['p(95)<2000'],              // Đăng nhập p95 < 2s
      },
    }
  : {
      scenarios: {
        smoke: {
          executor: 'per-vu-iterations',
          vus: 1,
          iterations: 1,
          maxDuration: '5m',
        },
      },
      thresholds: {
        http_req_failed: ['rate<0.05'],
        'http_req_duration{name:SaveWidgetSnapshot}': ['p(95)<3000'],
      },
    };

// Guard regex an toàn tránh crash VU
function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

// ============================================================
// BƯỚC 1: ĐĂNG NHẬP DIRECT FORM
// ============================================================
function doLoginDirect() {
  const loginUrl = `${BASE_URL}/Login?returnurl=%2FAdmin`;
  
  const getLoginRes = http.get(loginUrl, {
    tags: { name: 'GetLoginPage' },
    timeout: '30s',
  });

  const getLoginOk = check(getLoginRes, {
    'GET /Login -> 200': (r) => r.status === 200,
  });

  const token = extractToken(getLoginRes.body);
  if (!getLoginOk || !token) {
    console.error(`[VU ${__VU}] Không tải được trang login hoặc thiếu token (status: ${getLoginRes.status})`);
    return false;
  }

  const postLoginRes = http.post(
    loginUrl,
    {
      'LoginForm.UserName': USERNAME,
      'LoginForm.Password': PASSWORD,
      'LoginForm.RememberMe': 'false',
      __RequestVerificationToken: token,
    },
    {
      tags: { name: 'Login' },
      timeout: '30s',
      redirects: 2,
    }
  );

  const loginSuccess = check(postLoginRes, {
    'Đăng nhập thành công': (r) => r.status === 200 && !r.body.includes('LoginForm.Password'),
  });

  if (!loginSuccess) {
    console.error(`[VU ${__VU}] Đăng nhập thất bại (status: ${postLoginRes.status})`);
    return false;
  }

  return true;
}

// ============================================================
// BƯỚC 2: MỞ TRANG CHỦ CHẾ ĐỘ FLOW EDIT & LẤY TOKEN
// ============================================================
function getFlowEditContext() {
  const homeEditRes = http.get(`${BASE_URL}/?flowEdit=1`, {
    tags: { name: 'GetFlowEditHome' },
    timeout: '30s',
  });

  const homeOk = check(homeEditRes, {
    'GET /?flowEdit=1 -> 200': (r) => r.status === 200,
    'Trang có container Flow': (r) => r.body.includes('data-portal-flow-preview') || r.body.includes('portal-flow-widget'),
  });

  const token = extractToken(homeEditRes.body);
  return { homeOk, token };
}

// ============================================================
// BƯỚC 3 & 4: TẢI SNAPSHOT & LƯU THAY ĐỔI WIDGET
// ============================================================
function testWidgetSaveFlow(token) {
  // 1. GET Snapshot layout hiện tại
  const snapshotUrl = `${BASE_URL}/api/portal-flow-widget/snapshot?pageId=${PAGE_ID}`;
  const snapshotRes = http.get(snapshotUrl, {
    tags: { name: 'GetSnapshot' },
    timeout: '30s',
  });

  const getSnapshotOk = check(snapshotRes, {
    'GET Snapshot layout -> 200': (r) => r.status === 200,
  });

  if (!getSnapshotOk) {
    console.error(`[VU ${__VU}] Không thể tải snapshot widget trang chủ (status: ${snapshotRes.status})`);
    return false;
  }

  const snapshotData = snapshotRes.json();
  if (!snapshotData || !snapshotData.layout) {
    console.error(`[VU ${__VU}] Dữ liệu snapshot rỗng`);
    return false;
  }

  // 2. Chỉnh sửa nhẹ cấu hình widget (mô phỏng thao tác sửa trên giao diện)
  // Thêm tag timestamp nhận dạng đợt test tải
  const uniqueTag = `LoadTest-VU${__VU}-iter${__ITER}-${Date.now()}`;
  const widgets = snapshotData.widgets || {};
  
  // 3. Chuẩn bị payload Save Snapshot khớp 100% portal-flow-widget-edit.js
  const savePayload = JSON.stringify({
    pageId: snapshotData.pageId || PAGE_ID,
    layout: snapshotData.layout,
    widgets: widgets,
    sizeGrid: snapshotData.sizeGrid,
    publish: SHOULD_PUBLISH,
  });

  // 4. POST Lưu widget (Bấm Save nháp hoặc Lưu hẳn)
  const saveRes = http.post(
    `${BASE_URL}/api/portal-flow-widget/snapshot`,
    savePayload,
    {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'RequestVerificationToken': token,
      },
      tags: { name: 'SaveWidgetSnapshot', action: SAVE_ACTION },
      timeout: '30s',
    }
  );

  const saveSuccess = check(saveRes, {
    'Bấm Save Widget Snapshot thành công (200 OK)': (r) => r.status === 200,
  });

  if (saveSuccess) {
    console.log(`[VU ${__VU}] Bấm Save Widget (${SAVE_ACTION}) thành công -> HTTP 200 [Tag: ${uniqueTag}]`);
  } else {
    console.error(`[VU ${__VU}] Bấm Save Widget thất bại — status: ${saveRes.status}, body: ${saveRes.body}`);
  }

  return saveSuccess;
}

// ============================================================
// MAIN EXECUTION
// ============================================================
export default function () {
  // 1. Đăng nhập
  const loggedIn = doLoginDirect();
  if (!loggedIn) {
    console.error(`[VU ${__VU}] Bỏ qua iteration do login thất bại.`);
    return;
  }

  sleep(1);

  // 2. Mở trang chủ chế độ flowEdit
  const { homeOk, token } = getFlowEditContext();
  if (!homeOk || !token) {
    console.error(`[VU ${__VU}] Không lấy được context hoặc token từ trang chủ.`);
    return;
  }

  sleep(1);

  // 3. Thực hiện sửa và bấm Save Widget
  testWidgetSaveFlow(token);

  // Nghỉ 1-3 giây mô phỏng thao tác người dùng
  sleep(Math.random() * 2 + 1);
}
