// Lumina k6 load test — bản hợp nhất.
// Nền: load-test.js (an toàn, cleanup, xác thực đáp án). Bổ sung: ngưỡng tham chiếu + báo cáo dễ đọc.
// CRUD bộ dữ liệu trống; không upload, ingest hoặc chat.
import http from 'k6/http';
import { sleep } from 'k6';
import exec from 'k6/execution';
import { Counter, Rate, Trend } from 'k6/metrics';
import { parseJSON, objectId, listData } from './protocol.mjs';

// ---------------------------------------------------------------------------
// Cấu hình
// ---------------------------------------------------------------------------
const c = JSON.parse(open(__ENV.LUMINA_CONFIG || './config.json'));
const vus = Number(__ENV.VUS || c.vus);
const mode = 'crud';
const base = (__ENV.LUMINA_BASE_URL || c.baseUrl).replace(/\/$/, '');
const runId = __ENV.RUN_ID || '';
const authMode = __ENV.AUTH_MODE || 'per-vu';
const expectedEntry = c.frontendEntry;

const logHttp = __ENV.LOG_HTTP === '1';

const users = Array.from({ length: vus }, (_, i) => ({
  alias: 'user_' + (i + 1),
  email: __ENV['LUMINA_USER_' + (i + 1) + '_EMAIL'],
  loginPassword: __ENV['LUMINA_USER_' + (i + 1) + '_LOGIN_PASSWORD'],
  authorization: __ENV['LUMINA_USER_' + (i + 1) + '_AUTHORIZATION'],
}));


// ---------------------------------------------------------------------------
// Metrics
// ---------------------------------------------------------------------------
const NON_TIME_TRENDS = ['load_request_start_epoch_ms', 'load_request_end_epoch_ms'];
const trends = {};
for (const name of [
  'workflow_ms', 'load_request_start_epoch_ms', 'load_request_end_epoch_ms',
]) {
  trends[name] = new Trend(name, !NON_TIME_TRENDS.includes(name));
}

const COUNTER_NAMES = [
  'observed_requests', 'successful_requests', 'failed_requests', 'transport_timeouts', 'processing_timeouts',
  'completed_workflows', 'workflow_errors', 'cleanup_failed', 'swept_resources', 'invalidated_answers',
  'reference_mismatches', 'http_status_0', 'http_status_429', 'http_status_500', 'http_status_502', 'http_status_503',
];
const counters = {};
for (const name of COUNTER_NAMES) counters[name] = new Counter(name);

const requestErrors = new Rate('observed_error_rate');
const workflowErrors = new Rate('workflow_error_rate');

// ---------------------------------------------------------------------------
// Trạng thái theo VU (mỗi VU có runtime JS riêng)
// ---------------------------------------------------------------------------
let phase = 'gate';
let inCleanup = false; // request dọn dẹp KHÔNG được tính vào metric tải
let authorization = null;
let currentAlias = null;
const started = new Date().toISOString();

const effectivePhase = () => (inCleanup ? 'cleanup' : phase);
const scope = () => phase === 'load' && !inCleanup;
const add = (name, value, tags = {}) => {
  if (scope()) (trends[name] || counters[name]).add(value, tags);
};
const metricContext = {};
for (const name of Object.keys(trends)) metricContext[name] = { add: (v) => add(name, v) };

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------
export const options = {
  scenarios: {
    users: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: c.rampUp, target: vus },
        { duration: c.hold, target: vus },
        { duration: c.rampDown, target: 0 },
      ],
      gracefulRampDown: c.gracefulStop,
      gracefulStop: c.gracefulStop, // nên >= processingTimeout + aiTimeout + cleanup
    },
  },
  thresholds: {}, // Chưa có SLA CRUD được QA duyệt.
  setupTimeout: '15m',
  teardownTimeout: '15m',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  systemTags: ['status', 'method', 'name', 'scenario', 'expected_response'],
  maxRedirects: 0,
};

// ---------------------------------------------------------------------------
// Kiểm tra điều kiện chạy
// ---------------------------------------------------------------------------
function validate() {
  if (!Number.isSafeInteger(vus) || vus < 1) throw new Error('VUS phải là số nguyên dương.');
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(runId)) throw new Error('Cần RUN_ID duy nhất, tối đa 64 ký tự ASCII.');
  if (__ENV.LUMINA_TARGET_DU_KIEN !== base || !/^https:\/\//.test(base)) throw new Error('Thiếu/sai target dự kiến.');
  if (!c.loadAllowed || !c.mutationsAllowed || c.environment === 'prod') {
    throw new Error('QA cần cấu hình quyền chạy ở môi trường test.');
  }
  const now = Date.now();
  const from = Date.parse(c.approvedWindowStart);
  const to = Date.parse(c.approvedWindowEnd);
  if (!Number.isFinite(from) || !Number.isFinite(to) || now < from || now >= to) {
    throw new Error('Chưa có cửa sổ chạy được QA duyệt hoặc đã hết hạn.');
  }
  for (const key of ['requestTimeoutSeconds']) {
    if (!(Number(c[key]) > 0)) throw new Error('Thời gian cấu hình không hợp lệ: ' + key);
  }
  if (users.some((u) => !u.authorization && !(u.email && u.loginPassword))) {
    throw new Error('Thiếu credential cho từng VU. Dùng run.ps1 để mã hoá mật khẩu.');
  }
  if (!['per-vu', 'shared-token'].includes(authMode)) throw new Error('AUTH_MODE không hợp lệ.');
  if (authMode === 'shared-token' && users.some((u) => !u.authorization || u.authorization !== users[0].authorization)) {
    throw new Error('Cần một token chung hợp lệ từ launcher.');
  }
  if (authMode !== 'shared-token' && new Set(users.map((u) => u.authorization || u.email)).size !== vus) {
    throw new Error('Cần credential riêng cho từng VU.');
  }

}

function event(data) {
  console.log(JSON.stringify({
    time: new Date().toISOString(), runId, account: currentAlias, phase: effectivePhase(), ...data,
  }));
}

// ---------------------------------------------------------------------------
// HTTP wrapper
// ---------------------------------------------------------------------------
function request(method, path, data, name, multipart = false, timeout, decoder) {
  const headers = authorization ? { Authorization: authorization } : {};
  if (!multipart && data !== null) headers['Content-Type'] = 'application/json';
  if (name === 'ai_chat') headers.Accept = 'text/event-stream';

  const requestStarted = Date.now();
  const r = http.request(
    method,
    base + path,
    data === null ? null : multipart ? data : JSON.stringify(data),
    {
      headers,
      timeout: String(timeout || c.requestTimeoutSeconds) + 's',
      tags: { name, phase: effectivePhase() },
      responseType: 'text',
    }
  );
  add('load_request_start_epoch_ms', requestStarted);
  add('load_request_end_epoch_ms', Date.now());

  let b;
  try {
    b = decoder ? decoder(r.body, r) : parseJSON(r.body);
  } catch (_) {
    b = { code: -1, reason: 'DECODER_ERROR' };
  }
  const ok = r.status >= 200 && r.status < 300 && !r.error_code && b && b.code === 0;

  add('observed_requests', 1, { status: String(r.status), operation: name });
  add(ok ? 'successful_requests' : 'failed_requests', 1, { operation: name });
  if (scope()) requestErrors.add(!ok, { operation: name });
  if (counters['http_status_' + r.status]) add('http_status_' + r.status, 1);
  if (r.error_code === 1050) add('transport_timeouts', 1);

  // Mặc định chỉ log request lỗi để giảm overhead I/O; LOG_HTTP=1 để log tất cả.
  if (logHttp || !ok) {
    event({
      event: 'http', operation: name, status: r.status,
      code: b && typeof b.code === 'number' ? b.code : null,
      reason: (b && b.reason) || null, durationMs: r.timings.duration, errorCode: r.error_code || null,
    });
  }
  return { r, b, ok };
}

function must(x) {
  if (!x.ok) throw new Error((x.b && x.b.reason) || 'HTTP_OR_CONTRACT_ERROR');
  return x.b;
}

function login(u) {
  currentAlias = u.alias;
  if (authorization && phase === 'load') return;
  authorization = u.authorization || null;
  if (authorization) return;
  const x = request('POST', '/api/v1/auth/login', { email: u.email, password: u.loginPassword }, 'login');
  const b = must(x);
  const key = Object.keys(x.r.headers).find((k) => k.toLowerCase() === 'authorization');
  authorization = key ? x.r.headers[key] : b.data && b.data.authorization;
  if (!authorization) throw new Error('MISSING_AUTHORIZATION');
}

// ---------------------------------------------------------------------------
// Phân trang / dọn dẹp
// ---------------------------------------------------------------------------
function paged(path, kind) {
  const all = [];
  for (let page = 1; page <= 1000; page++) {
    const b = must(request('GET', path + (path.includes('?') ? '&' : '?') + 'page=' + page + '&page_size=100', null, 'list_' + kind));
    const rows = listData(b, kind);
    all.push(...rows);
    // Dùng total, không giả định server luôn tôn trọng page_size=100.
    const total = typeof b.total === 'number' ? b.total : b.data && typeof b.data.total === 'number' ? b.data.total : null;
    if (total !== null ? all.length >= total : rows.length < 100) return all;
    if (rows.length === 0) throw new Error('PAGINATION_INCONSISTENT');
  }
  throw new Error('PAGINATION_LIMIT');
}

function verifyGone(path, kind, id) {
  if (paged(path, kind).some((v) => String(v.id) === String(id))) throw new Error('CLEANUP_FAILED');
}

function removeDataset(id, verify) {
  must(request('DELETE', '/api/v1/datasets', { ids: [id] }, 'delete_dataset'));
  if (verify) verifyGone('/api/v1/datasets', 'datasets', id);
}

function cleanupFailure() {
  counters.cleanup_failed.add(1); // ghi toàn phiên, kể cả ngoài pha load
  event({ event: 'CLEANUP_FAILED' });
}

function sweep(prefix) {
  for (const d of paged('/api/v1/datasets', 'datasets').filter((v) => typeof v.name === 'string' && v.name.startsWith(prefix))) {
    removeDataset(d.id, true);
    add('swept_resources', 1);
  }
}

// ---------------------------------------------------------------------------
// Workflow mỗi VU: tạo → đọc → cập nhật → đọc lại → xoá → xác minh đã mất.
// ---------------------------------------------------------------------------
function workflow(u, slot, iteration) {
  const t0 = Date.now();
  const prefix = 'QA-AUTOTEST-K6-' + runId + '-' + slot + '-';
  const name = prefix + iteration;
  let datasetId = null;
  let success = false;
  let deleted = false;
  try {
    login(u);
    event({ event: 'resource_intent', kind: 'dataset', name });
    datasetId = objectId(must(request('POST', '/api/v1/datasets', { name, scope: 'personal' }, 'create_dataset')));
    if (!datasetId) throw new Error('MISSING_DATASET_ID');
    event({ event: 'created', kind: 'dataset', id: datasetId, name });
    const url = '/api/v1/datasets/' + encodeURIComponent(datasetId);
    const created = must(request('GET', url, null, 'read_dataset')).data;
    if (!created || String(created.id) !== String(datasetId) || created.name !== name) throw new Error('CREATE_READ_MISMATCH');
    const updatedName = name + '-updated';
    must(request('PUT', url, { name: updatedName }, 'update_dataset'));
    const updated = must(request('GET', url, null, 'verify_update_dataset')).data;
    if (!updated || String(updated.id) !== String(datasetId) || updated.name !== updatedName) throw new Error('UPDATE_READ_MISMATCH');
    // DELETE và đọc lại là một phần CRUD, được tính vào metric tải.
    removeDataset(datasetId, true);
    deleted = true;
    success = true;
    add('completed_workflows', 1);
  } finally {
    inCleanup = true;
    let failed = false;
    try {
      if (datasetId && !deleted) {
        try { removeDataset(datasetId, true); } catch (_) { failed = true; }
      }
      // Kể cả POST timeout chưa có ID: tìm bằng prefix rồi xoá và xác minh.
      try { sweep(prefix); } catch (_) { failed = true; }
    } finally {
      inCleanup = false;
    }
    if (scope()) {
      add('workflow_ms', Date.now() - t0);
      workflowErrors.add(!success);
    }
    if (failed) {
      cleanupFailure();
      exec.test.abort('CLEANUP_FAILED: cần QA dọn theo RUN_ID.');
    }
  }
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------
export function setup() {
  validate();
  for (const metric of Object.values(counters)) metric.add(0);

  // Chặn khi contract frontend đổi, trước khi login hoặc mutate.
  const page = http.get(base + '/', { tags: { name: 'target_frontend', phase: 'gate' }, redirects: 0 });
  if (page.status !== 200 || !page.body.includes(expectedEntry)) {
    throw new Error('FRONTEND_BUILD_CHANGED: cần khảo sát lại contract.');
  }

  const fingerprint = {
    target: base, authMode, uniqueIdentities: authMode === 'shared-token' ? 1 : vus, frontendEntry: expectedEntry,
    serverVersion: __ENV.LUMINA_SERVER_VERSION || c.serverVersion || null, started, accounts: users.map((u) => u.alias),
  };
  event({ event: 'fingerprint', ...fingerprint });

  for (const u of authMode === 'shared-token' ? users.slice(0, 1) : users) {
    authorization = null;
    login(u);
    must(request('GET', '/api/v1/users/me', null, 'gate_me'));
  }

  // Một workflow canary trước tải (xác minh cleanup nghiêm ngặt), không tính vào metric.
  phase = 'canary';
  authorization = null;
  workflow(users[0], 'canary', 0);
  phase = 'gate';
  authorization = null;
  event({ event: 'canary_complete' });
  return { fingerprint, canaryComplete: true };
}

export default function (data) {
  if (!data || !data.canaryComplete) exec.test.abort('CANARY_NOT_COMPLETE');
  phase = 'load';
  try {
    workflow(users[exec.vu.idInTest - 1], String(exec.vu.idInTest), exec.vu.iterationInScenario);
  } catch (error) {
    add('workflow_errors', 1);
    const reason = String(error.message || 'WORKFLOW_ERROR').replace(/[^A-Z0-9_]/g, '').slice(0, 100);
    event({ event: 'workflow_error', reason });
    if (reason.startsWith('INVALIDATED')) exec.test.abort(reason);
  }
  sleep(c.thinkSeconds);
}

export function teardown() {
  phase = 'cleanup';
  authorization = null;
  // Quét + xác minh toàn bộ tài nguyên theo RUN_ID (setup fail thì teardown không chạy; canary đã tự dọn).
  for (const u of authMode === 'shared-token' ? users.slice(0, 1) : users) {
    try {
      authorization = null;
      login(u);
      sweep('QA-AUTOTEST-K6-' + runId + '-');
    } catch (_) {
      cleanupFailure();
    }
  }
  event({ event: 'sweeper_complete' });
}

// ---------------------------------------------------------------------------
// Báo cáo
// ---------------------------------------------------------------------------
const num = (m, key) => (m && m.values && typeof m.values[key] === 'number' ? m.values[key] : null);
const fmt = (v, mul = 1, fixed = 2) => (v === null ? '—' : (v * mul).toFixed(fixed));
const cnt = (data, n) => (data.metrics[n] ? data.metrics[n].values.count || 0 : 0);

function latencyRow(label, m, mul, fixed, unit) {
  const k = ['min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max', 'avg'].map((s) => fmt(num(m, s), mul, fixed));
  return '| ' + label + ' | ' + k[0] + ' | ' + k[1] + ' | ' + k[2] + ' | **' + k[3] + '** | ' + k[4] + ' | ' + k[5] + ' | ' + k[6] + ' | ' + unit + ' |';
}

function refCell(value, limit, mul = 1) {
  if (value === null) return 'n/a';
  return value * mul <= limit ? 'trong tham chiếu' : 'VƯỢT tham chiếu';
}

export function handleSummary(data) {
  const status = cnt(data, 'cleanup_failed') ? 'CLEANUP_FAILED'
    : cnt(data, 'observed_requests') ? 'MEASURED_NO_VERDICT' : 'NOT_RUN_OR_GATE_FAILED';
  const fingerprint = { target: base, authMode, uniqueIdentities: authMode === 'shared-token' ? 1 : vus,
    frontendEntry: expectedEntry, serverVersion: __ENV.LUMINA_SERVER_VERSION || c.serverVersion || null,
    started, ended: new Date().toISOString(), accounts: users.map(u => u.alias) };
  const md = ['# Báo cáo tải CRUD bộ dữ liệu Lumina', '',
    '- Target: ' + base + ' · Run ID: ' + runId + ' · Phiên bản: ' + (fingerprint.serverVersion || 'n/a'),
    '- Thời điểm: ' + started + ' → ' + fingerprint.ended,
    '- Tài khoản (alias): ' + fingerprint.accounts.join(', '),
    '- Trạng thái: ' + status + ' · VUs: ' + vus + ' · Danh tính: ' + fingerprint.uniqueIdentities,
    '- Request tải: ' + cnt(data, 'observed_requests') + ' · Lỗi: ' + cnt(data, 'failed_requests'),
    '- Workflow hoàn tất/lỗi: ' + cnt(data, 'completed_workflows') + '/' + cnt(data, 'workflow_errors'),
    '- Cleanup thất bại: ' + cnt(data, 'cleanup_failed'),
    '- Workflow P95 (ms, gồm xác minh cleanup): ' + fmt(num(data.metrics.workflow_ms, 'p(95)')),
    '', 'Phạm vi: tạo, đọc, đổi tên, đọc lại, xoá và xác minh đã mất bộ dữ liệu.',
    'Metric custom chỉ tính pha tải; cleanup dự phòng, canary và setup được tách riêng.',
    'Chưa có SLA được duyệt; không kết luận PASS/FAIL. Không upload, ingest hoặc gọi chat.', ''].join('\n');
  const dir = __ENV.REPORT_DIR || './reports';
  const id = runId || 'gate-failed';
  return { [dir + '/' + id + '.json']: JSON.stringify({ status, verdict: null, mode, fingerprint, metrics: data.metrics }, null, 2),
    [dir + '/' + id + '.md']: md, stdout: md };
}
