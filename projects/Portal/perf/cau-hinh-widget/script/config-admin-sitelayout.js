import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// --- Metrics riêng ---
const viewDuration = new Trend('admin_view_sitelayout_duration', true);
const saveDuration = new Trend('admin_save_sitelayout_duration', true);
const revertDuration = new Trend('admin_revert_sitelayout_duration', true);
const successfulOperations = new Counter('admin_sitelayout_success_ops');
const failedOperations = new Counter('admin_sitelayout_failed_ops');
const errorRate = new Rate('admin_sitelayout_error_rate');

// --- Cấu hình môi trường ---
const BASE_URL = __ENV.TARGET_URL || 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER || 'quantriqc';
const PASSWORD = __ENV.QC_PASS || '';

const TEST_MODE = __ENV.TEST_MODE || 'smoke';
const TARGET_CCU = Number(__ENV.TARGET_CCU || 300);
const HOLD_DURATION = __ENV.HOLD_DURATION || '5m';

// --- Các profile kịch bản kiểm thử tải ---
export const options = TEST_MODE === 'load'
  ? {
      stages: [
        { duration: '1m', target: Math.floor(TARGET_CCU * 0.3) }, // Ramp 30% (90 VUs)
        { duration: '2m', target: TARGET_CCU },                   // Ramp 100% CCU (300 VUs)
        { duration: HOLD_DURATION, target: TARGET_CCU },           // Giữ tải đỉnh 300 CCU
        { duration: '1m', target: 0 },                            // Hạ tải về 0
      ],
      thresholds: {
        http_req_failed: ['rate<0.05'], // Tỷ lệ lỗi HTTP dưới 5%
        'admin_view_sitelayout_duration': ['p(95)<3000'], // Xem trang cấu hình dưới 3s
        'admin_save_sitelayout_duration': ['p(95)<4000'], // Lưu cấu hình dưới 4s
        'admin_sitelayout_error_rate': ['rate<0.05'],
      },
    }
  : {
      scenarios: {
        smoke: {
          executor: 'per-vu-iterations',
          vus: 1,
          iterations: 1,
          maxDuration: '2m',
          startTime: '0s',
        },
      },
      thresholds: {
        http_req_failed: ['rate<0.05'],
        'admin_view_sitelayout_duration': ['p(95)<2500'],
        'admin_save_sitelayout_duration': ['p(95)<3000'],
        'admin_sitelayout_error_rate': ['rate<0.05'],
      },
    };

/**
 * Hàm hỗ trợ parse toàn bộ form fields từ HTML form của SiteLayout
 */
function parseSiteLayoutForm(html) {
  const formStart = html.indexOf('<form method="post" enctype="multipart/form-data" class="no-multisubmit" action="/Admin/EducationTrainingPortal/Pages/SiteLayout">');
  if (formStart === -1) return null;
  const formEnd = html.indexOf('</form>', formStart);
  const formHtml = html.substring(formStart, formEnd);

  const fields = {};

  // Parse input tags
  const inputMatches = [...formHtml.matchAll(/<input[^>]+>/gi)];
  inputMatches.forEach(m => {
    const tag = m[0];
    const nameMatch = tag.match(/name="([^"]+)"/i);
    const valueMatch = tag.match(/value="([^"]*)"/i);
    const typeMatch = tag.match(/type="([^"]+)"/i);
    const checked = tag.includes('checked');
    if (nameMatch) {
      const name = nameMatch[1];
      const type = typeMatch ? typeMatch[1].toLowerCase() : 'text';
      const val = valueMatch ? valueMatch[1] : '';
      if (type === 'checkbox' || type === 'radio') {
        if (checked) fields[name] = val || 'true';
      } else {
        fields[name] = val;
      }
    }
  });

  // Parse textarea tags
  const textareaMatches = [...formHtml.matchAll(/<textarea[^>]+name="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/gi)];
  textareaMatches.forEach(m => {
    fields[m[1]] = m[2];
  });

  return fields;
}

export default function () {
  // 1. Đăng nhập hệ thống Admin
  const loginPageRes = http.get(`${BASE_URL}/Login?returnurl=%2FAdmin`);
  const tokenMatch = loginPageRes.body.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/i);
  const loginToken = tokenMatch ? tokenMatch[1] : '';

  const loginRes = http.post(
    `${BASE_URL}/Login?returnurl=%2FAdmin`,
    {
      'LoginForm.UserName': USERNAME,
      'LoginForm.Password': PASSWORD,
      'LoginForm.RememberMe': 'false',
      __RequestVerificationToken: loginToken,
    },
    { redirects: 2 }
  );

  const loginOk = check(loginRes, {
    'Admin Login successful (not redirected to /Login)': (r) => !r.url.includes('/Login'),
  });

  if (!loginOk) {
    errorRate.add(1);
    failedOperations.add(1);
    console.error('Đăng nhập Admin thất bại');
    return;
  }

  sleep(1);

  // 2. Truy cập trang Cấu hình giao diện (SiteLayout)
  const siteLayoutUrl = `${BASE_URL}/Admin/EducationTrainingPortal/Pages/SiteLayout`;
  const tViewStart = Date.now();
  const siteLayoutRes = http.get(siteLayoutUrl, {
    tags: { name: 'Admin_View_SiteLayout' },
  });
  viewDuration.add(Date.now() - tViewStart);

  const viewOk = check(siteLayoutRes, {
    'View SiteLayout status 200': (r) => r.status === 200,
    'SiteLayout form exists': (r) => r.body.includes('EtpSiteLayoutSettings'),
  });

  if (!viewOk) {
    errorRate.add(1);
    failedOperations.add(1);
    console.error('Truy cập trang Cấu hình giao diện thất bại');
    return;
  }

  // 3. Parse dữ liệu form hiện tại
  const originalFields = parseSiteLayoutForm(siteLayoutRes.body);
  if (!originalFields) {
    errorRate.add(1);
    failedOperations.add(1);
    console.error('Không trích xuất được form fields của SiteLayout');
    return;
  }

  // 4. Chuẩn bị payload thay đổi (chỉnh sửa một trường kiểm thử)
  const modifiedFields = Object.assign({}, originalFields);
  const originalPlaceholder = originalFields['EtpSiteLayoutChromePart.SearchPlaceholder.Text'] || '';
  const testTag = `[PERF_TEST_${Date.now()}]`;
  modifiedFields['EtpSiteLayoutChromePart.SearchPlaceholder.Text'] = `Tìm tài liệu... ${testTag}`;

  sleep(1);

  // 5. POST lưu cấu hình giao diện mới
  const tSaveStart = Date.now();
  const saveRes = http.post(siteLayoutUrl, modifiedFields, {
    redirects: 2,
    tags: { name: 'Admin_Save_SiteLayout' },
  });
  saveDuration.add(Date.now() - tSaveStart);

  const saveOk = check(saveRes, {
    'Save SiteLayout status 200': (r) => r.status === 200,
    'Save SiteLayout saved changes': (r) => r.body.includes(testTag),
  });

  if (saveOk) {
    successfulOperations.add(1);
    errorRate.add(0);
  } else {
    failedOperations.add(1);
    errorRate.add(1);
    console.error('Lưu cấu hình giao diện thất bại hoặc không phản ánh giá trị mới');
  }

  sleep(1);

  // 6. KHÔI PHỤC DỮ LIỆU BAN ĐẦU (Data Integrity - D-01, D-02)
  // Lấy token mới nhất từ trang phản hồi sau save
  const revertTokenMatch = saveRes.body.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/i);
  if (revertTokenMatch) {
    originalFields['__RequestVerificationToken'] = revertTokenMatch[1];
  }

  const tRevertStart = Date.now();
  const revertRes = http.post(siteLayoutUrl, originalFields, {
    redirects: 2,
    tags: { name: 'Admin_Revert_SiteLayout' },
  });
  revertDuration.add(Date.now() - tRevertStart);

  const revertOk = check(revertRes, {
    'Revert SiteLayout status 200': (r) => r.status === 200,
    'Original value restored': (r) => !r.body.includes(testTag),
  });

  if (!revertOk) {
    console.warn('Cảnh báo: Không thể hoàn nguyên cấu hình giao diện về giá trị gốc!');
  }
}
