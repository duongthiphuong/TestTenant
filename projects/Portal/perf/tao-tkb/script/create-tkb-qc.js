import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Counter } from 'k6/metrics';

// ============================================================
// Load test: Luồng "Tạo Thời khóa biểu" trên qc-test.qchub.vn
// ConfigId: 76b1cad2-59a9-4e7c-a35e-a56a35e71530
// Login: Direct form login (/Login)
// ============================================================

const BASE_URL = __ENV.TARGET_URL || __ENV.BASE_URL || 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER || 'quantriqc';
const PASSWORD = __ENV.QC_PASS || '';
const CONFIG_ID = __ENV.TKB_CONFIG_ID || '76b1cad2-59a9-4e7c-a35e-a56a35e71530';

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu biến môi trường QC_USER / QC_PASS.');
}

const TARGET_CCU = Number(__ENV.TARGET_CCU || 4);
const TEST_MODE = __ENV.TEST_MODE || 'smoke';

const jobDuration = new Trend('tkb_job_duration_seconds', true);
const preflightDuration = new Trend('tkb_preflight_duration_ms', true);
const generateDuration = new Trend('tkb_generate_duration_ms', true);

export const options = TEST_MODE === 'load'
  ? {
      scenarios: {
        tkb_load: {
          executor: 'per-vu-iterations',
          vus: TARGET_CCU,
          iterations: 1,
          maxDuration: '10m',
        },
      },
      thresholds: {
        http_req_failed: ['rate<0.05'],
        'tkb_preflight_duration_ms': ['p(95)<3000'],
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
      },
    };

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

export default function () {
  // 1. Login Direct Form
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

  // 2. Lấy Antiforgery token từ trang Create Schedule
  const createPage = http.get(`${BASE_URL}/Admin/EducationTrainingPortal/Schedule/Create`, {
    tags: { name: 'GetScheduleCreate' },
  });
  const schedToken = extractToken(createPage.body) || loginToken;

  // 3. Preflight
  const preflightUrl = `${BASE_URL}/Admin/EducationTrainingPortal/Schedule/Config/${CONFIG_ID}/Preflight`;
  const t0Preflight = Date.now();
  const preflightRes = http.post(preflightUrl, null, {
    headers: {
      RequestVerificationToken: schedToken,
      'X-Requested-With': 'XMLHttpRequest',
    },
    tags: { name: 'Preflight' },
    timeout: '30s',
  });
  preflightDuration.add(Date.now() - t0Preflight);

  const preflightOk = check(preflightRes, {
    'Preflight -> 200': (r) => r.status === 200,
    'Preflight canGenerate = true': (r) => {
      try {
        const d = r.json();
        return d && d.result && d.result.canGenerate === true;
      } catch (_) {
        return false;
      }
    },
  });

  if (!preflightOk) {
    console.error(`[VU ${__VU}] Preflight không đạt: ${preflightRes.body}`);
    return;
  }

  // 4. Generate
  const generateUrl = `${BASE_URL}/Admin/EducationTrainingPortal/Schedule/Config/${CONFIG_ID}/Generate`;
  const t0Gen = Date.now();
  const genRes = http.post(generateUrl, null, {
    headers: {
      RequestVerificationToken: schedToken,
      'X-Requested-With': 'XMLHttpRequest',
    },
    tags: { name: 'Generate' },
    timeout: '30s',
    redirects: 0,
  });
  generateDuration.add(Date.now() - t0Gen);

  const location = genRes.headers['Location'] || '';
  const genOk = check(genRes, {
    'Generate -> 302 redirect': (r) => r.status === 302,
  });

  const jobIdMatch = location.match(/\/Schedule\/Processing\/([^/?]+)/);
  const jobId = jobIdMatch ? jobIdMatch[1] : null;

  if (jobId) {
    console.log(`[VU ${__VU}] Khởi tạo Job TKB thành công, JobId: ${jobId}`);
    // Poll job status
    const statusUrl = `${BASE_URL}/Admin/EducationTrainingPortal/Schedule/JobStatus/${jobId}`;
    const t0Job = Date.now();
    let waited = 0;
    while (waited < 180) {
      sleep(3);
      waited += 3;
      const sRes = http.get(statusUrl, { tags: { name: 'JobStatus' } });
      try {
        const sData = sRes.json();
        if (sData.status === 'Done') {
          jobDuration.add((Date.now() - t0Job) / 1000);
          console.log(`[VU ${__VU}] Job ${jobId} hoàn thành trong ${(Date.now() - t0Job) / 1000}s!`);
          break;
        } else if (['Failed', 'Cancelled', 'TimedOut'].includes(sData.status)) {
          console.error(`[VU ${__VU}] Job ${jobId} kết thúc với trạng thái: ${sData.status}`);
          break;
        }
      } catch (_) {}
    }
  }

  // 5. Verify kết quả
  const verifyUrl = `${BASE_URL}/Admin/EducationTrainingPortal/Schedule/Config/${CONFIG_ID}/Verify`;
  const vRes = http.get(verifyUrl, { tags: { name: 'Verify' } });
  check(vRes, {
    'Verify -> 200': (r) => r.status === 200,
  });
}
