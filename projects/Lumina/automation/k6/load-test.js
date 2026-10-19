// Lumina k6 load test — bản hợp nhất hỗ trợ cả full workflow (upload, ingest, AI chat) và CRUD.
// Tích hợp: upload file mẫu, ingest tài liệu, chat SSE, xác thực câu trả lời, đối chiếu tham chiếu, và cleanup đa tầng.
import http from 'k6/http';
import { sleep } from 'k6';
import exec from 'k6/execution';
import { Counter, Rate, Trend } from 'k6/metrics';
import { sha256 } from 'k6/crypto';
import { chatWorkflow, validateChatContract } from './chat-adapter.js';
import { parseJSON, objectId, listData, documentState } from './protocol.mjs';

// ---------------------------------------------------------------------------
// Cấu hình
// ---------------------------------------------------------------------------
const c = JSON.parse(open(__ENV.LUMINA_CONFIG || './config.json'));
const vus = Number(__ENV.VUS || c.vus);
const mode = __ENV.MODE || c.mode || 'full';
const base = (__ENV.LUMINA_BASE_URL || c.baseUrl).replace(/\/$/, '');
const runId = __ENV.RUN_ID || '';
const authMode = __ENV.AUTH_MODE || 'per-vu';
const expectedEntry = c.frontendEntry;

const logHttp = (__ENV.LOG_HTTP || (c.logHttp ? '1' : '0')) === '1';
const sweepEachIteration = (__ENV.SWEEP_EACH_ITERATION || (c.sweepEachIteration ? '1' : '0')) === '1';

const ref = Object.assign(
  { uploadP95Ms: 5000, processingP95Ms: 120000, aiP95Ms: 20000, errorRate: 0.05 },
  c.reference || {}
);

const users = Array.from({ length: vus }, (_, i) => ({
  alias: 'user_' + (i + 1),
  email: __ENV['LUMINA_USER_' + (i + 1) + '_EMAIL'],
  loginPassword: __ENV['LUMINA_USER_' + (i + 1) + '_LOGIN_PASSWORD'],
  authorization: __ENV['LUMINA_USER_' + (i + 1) + '_AUTHORIZATION'],
}));

const fixtures = JSON.parse(open('../../../../shared/lumina-performance/manifest.json')).map((f) => ({
  ...f,
  bytes: open('../../../../shared/lumina-performance/' + f.file, 'b'),
}));

// ---------------------------------------------------------------------------
// Metrics
// ---------------------------------------------------------------------------
const NON_TIME_TRENDS = ['ai_answer_chars', 'load_request_start_epoch_ms', 'load_request_end_epoch_ms'];
const trends = {};
for (const name of [
  'upload_response_ms', 'processing_complete_ms', 'processing_after_ingest_ms', 'processing_attempt_ms',
  'ai_response_ms', 'ai_attempt_ms', 'workflow_ms', 'ai_answer_chars',
  'load_request_start_epoch_ms', 'load_request_end_epoch_ms',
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
const referenceMatch = new Rate('answer_reference_match');

// ---------------------------------------------------------------------------
// Trạng thái theo VU
// ---------------------------------------------------------------------------
let phase = 'gate';
let inCleanup = false;
let authorization = null;
let currentAlias = null;
let previousAnswer = null;
let previousQuestion = null;
const started = new Date().toISOString();

const effectivePhase = () => (inCleanup ? 'cleanup' : phase);
const scope = () => phase === 'load' && !inCleanup;
const add = (name, value, tags = {}) => {
  if (scope()) (trends[name] || counters[name]).add(value, tags);
};
const metricContext = {};
for (const name of Object.keys(trends)) metricContext[name] = { add: (v) => add(name, v) };

const rampUp = __ENV.RAMP_UP || c.rampUp || '30s';
const hold = __ENV.HOLD_DURATION || __ENV.DURATION || c.hold || '5m';
const rampDown = __ENV.RAMP_DOWN || c.rampDown || '30s';

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------
export const options = {
  scenarios: {
    users: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: rampUp, target: vus },
        { duration: hold, target: vus },
        { duration: rampDown, target: 0 },
      ],
      gracefulRampDown: c.gracefulStop || '15m',
      gracefulStop: c.gracefulStop || '15m',
    },
  },
  thresholds: {},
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
  if (!['full', 'upload-processing', 'crud'].includes(mode)) throw new Error('MODE không hợp lệ.');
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
  for (const key of ['requestTimeoutSeconds', 'aiTimeoutSeconds', 'processingTimeoutSeconds', 'pollSeconds']) {
    if (!(Number(c[key]) > 0)) throw new Error('Thời gian cấu hình không hợp lệ: ' + key);
  }
  if (users.some((u) => !u.authorization && !(u.email && u.loginPassword))) {
    throw new Error('Thiếu credential cho từng VU. Dùng run.ps1 để mã hoá mật khẩu.');
  }
  if (!['per-vu', 'shared-token'].includes(authMode)) throw new Error('AUTH_MODE không hợp lệ.');
  if (authMode === 'shared-token' && users.some((u) => !u.authorization || u.authorization !== users[0].authorization)) {
    throw new Error('Cần một token chung hợp lệ từ launcher.');
  }
  if (authMode !== 'shared-token' && users.some((u) => !u.authorization && !(u.email && u.loginPassword))) {
    throw new Error('Thiếu credential cho từng VU.');
  }
  if (mode === 'full') validateChatContract();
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
  counters.cleanup_failed.add(1);
  event({ event: 'CLEANUP_FAILED' });
}

function sweep(prefix) {
  for (const chat of paged('/api/v1/chats', 'chats').filter((v) => typeof v.name === 'string' && v.name.startsWith(prefix))) {
    must(request('DELETE', '/api/v1/chats/' + chat.id, null, 'sweep_chat'));
    verifyGone('/api/v1/chats', 'chats', chat.id);
    add('swept_resources', 1);
  }
  for (const d of paged('/api/v1/datasets', 'datasets').filter((v) => typeof v.name === 'string' && v.name.startsWith(prefix))) {
    removeDataset(d.id, true);
    add('swept_resources', 1);
  }
}

// ---------------------------------------------------------------------------
// Quan sát đáp án AI
// ---------------------------------------------------------------------------
function observe(result, fixture) {
  const answer = result.answer;
  if (previousQuestion !== fixture.question && previousAnswer === answer) {
    counters.invalidated_answers.add(1);
    throw new Error('INVALIDATED_IDENTICAL_ANSWERS');
  }
  previousAnswer = answer;
  previousQuestion = fixture.question;
  add('ai_answer_chars', answer.length);
  const matched = answer.includes(fixture.expected);
  if (scope()) referenceMatch.add(matched);
  if (!matched) add('reference_mismatches', 1);
  event({
    event: 'ai_observation', events: result.events, final: result.final, terminal: result.terminal,
    answerHash: sha256(answer, 'hex'), answerChars: answer.length, referenceMatch: matched, fixture: fixture.file,
  });
}

// ---------------------------------------------------------------------------
// Workflow của một VU: dataset → (upload) → (ingest) → (polling) → (chat) → cleanup
// ---------------------------------------------------------------------------
function workflow(u, slot, iteration) {
  const t0 = Date.now();
  const prefix = 'QA-AUTOTEST-K6-' + runId + '-' + slot + '-';
  const name = prefix + iteration;
  const fixture = fixtures[(Math.max(0, Number(slot) || 0) + iteration) % fixtures.length];

  let datasetId = null;
  let success = false;
  let deleted = false;

  try {
    login(u);

    // Ghi tên trước khi POST: nếu timeout chưa trả ID vẫn tìm lại để dọn.
    event({ event: 'resource_intent', kind: 'dataset', name });
    datasetId = objectId(must(request('POST', '/api/v1/datasets', { name, scope: 'personal' }, 'create_dataset')));
    if (!datasetId) throw new Error('MISSING_DATASET_ID');
    event({ event: 'created', kind: 'dataset', id: datasetId, name });

    if (mode === 'crud') {
      const url = '/api/v1/datasets/' + encodeURIComponent(datasetId);
      const created = must(request('GET', url, null, 'read_dataset')).data;
      if (!created || String(created.id) !== String(datasetId) || !(created.name === name || created.name.includes(name))) throw new Error('CREATE_READ_MISMATCH');
      const updatedName = name + '-updated';
      must(request('PUT', url, { name: updatedName }, 'update_dataset'));
      const updated = must(request('GET', url, null, 'verify_update_dataset')).data;
      if (!updated || String(updated.id) !== String(datasetId) || !(updated.name === updatedName || updated.name.includes(updatedName))) throw new Error('UPDATE_READ_MISMATCH');
      removeDataset(datasetId, true);
      deleted = true;
    } else {
      // mode === 'full' hoặc 'upload-processing': thực hiện Read và Update dataset để bảo đảm trọn vẹn CRUD
      const url = '/api/v1/datasets/' + encodeURIComponent(datasetId);
      const created = must(request('GET', url, null, 'read_dataset')).data;
      if (!created || String(created.id) !== String(datasetId) || !(created.name === name || created.name.includes(name))) throw new Error('CREATE_READ_MISMATCH');
      const updatedName = name + '-active';
      must(request('PUT', url, { name: updatedName }, 'update_dataset'));
      const updated = must(request('GET', url, null, 'verify_update_dataset')).data;
      if (!updated || String(updated.id) !== String(datasetId) || !(updated.name === updatedName || updated.name.includes(updatedName))) throw new Error('UPDATE_READ_MISMATCH');

      const beginUpload = Date.now();
      const x = request(
        'POST', '/api/v1/datasets/' + datasetId + '/documents',
        { file: http.file(fixture.bytes, name + '-' + fixture.file, fixture.mime) },
        'upload', true
      );
      add('upload_response_ms', x.r.timings.duration);
      const uploaded = must(x);
      const doc = Array.isArray(uploaded.data) ? uploaded.data[0] : uploaded.data;
      const documentId = doc && doc.id;
      if (!documentId) throw new Error('MISSING_DOCUMENT_ID');

      const beginIngest = Date.now();
      must(request('POST', '/api/v1/documents/ingest', { doc_ids: [documentId], run: 1 }, 'ingest'));

      const deadline = beginIngest + c.processingTimeoutSeconds * 1000;
      let ready = false;
      try {
        while (Date.now() < deadline) {
          const remaining = Math.max(0.001, (deadline - Date.now()) / 1000);
          const status = must(request(
            'GET', '/api/v1/datasets/' + datasetId + '/documents/status?ids=' + encodeURIComponent(documentId),
            null, 'document_status', false, Math.min(c.requestTimeoutSeconds, remaining)
          ));
          const d = listData(status, 'documents').find((v) => String(v.id) === String(documentId));
          if (d) {
            const state = documentState(d);
            if (logHttp) {
              event({ event: 'processing', documentId, run: String(d.run), progress: typeof d.progress === 'number' ? d.progress : null });
            }
            if (state === 'error') throw new Error('DOCUMENT_PROCESSING_ERROR');
            if (state === 'ready') { ready = true; break; }
          }
          sleep(Math.max(0, Math.min(c.pollSeconds, (deadline - Date.now()) / 1000)));
        }
        if (!ready) { add('processing_timeouts', 1); throw new Error('PROCESSING_TIMEOUT'); }
        add('processing_complete_ms', Date.now() - beginUpload);
        add('processing_after_ingest_ms', Date.now() - beginIngest);
      } finally {
        add('processing_attempt_ms', Date.now() - beginIngest);
      }

      if (mode === 'full') {
        chatWorkflow({
          request, must, paged, verifyGone, datasetId, documentId, fixture, name, config: c,
          metrics: metricContext, observe,
          messageId: sha256(name + '-question', 'hex').slice(0, 32),
          register: (r) => event({ event: 'created', ...r, name }),
        });
      }
      removeDataset(datasetId, true);
      deleted = true;
    }

    success = true;
    add('completed_workflows', 1);
  } finally {
    const workMs = Date.now() - t0;
    const strict = phase !== 'load' || sweepEachIteration;
    let failed = false;

    inCleanup = true;
    try {
      try { if (datasetId && !deleted) removeDataset(datasetId, strict); } catch (_) { failed = true; }
      if (strict || !success) {
        try { sweep(prefix); } catch (_) { failed = true; }
      }
    } finally {
      inCleanup = false;
    }

    if (scope()) {
      add('workflow_ms', workMs);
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

  const page = http.get(base + '/', { tags: { name: 'target_frontend', phase: 'gate' }, redirects: 0 });
  if (page.status !== 200 || !page.body.includes(expectedEntry)) {
    throw new Error('FRONTEND_BUILD_CHANGED: cần khảo sát lại contract.');
  }

  const uniqueUsers = [];
  const seenIdentities = new Set();
  for (const u of authMode === 'shared-token' ? users.slice(0, 1) : users) {
    const id = u.authorization || u.email;
    if (!seenIdentities.has(id)) {
      seenIdentities.add(id);
      uniqueUsers.push(u);
    }
  }

  const fingerprint = {
    target: base, authMode, uniqueIdentities: uniqueUsers.length, frontendEntry: expectedEntry,
    serverVersion: __ENV.LUMINA_SERVER_VERSION || c.serverVersion || null, started, accounts: uniqueUsers.map((u) => u.alias),
  };
  event({ event: 'fingerprint', ...fingerprint });

  for (const u of uniqueUsers) {
    authorization = null;
    login(u);
    must(request('GET', '/api/v1/users/me', null, 'gate_me'));
  }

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
  sleep(c.thinkSeconds || 2);
}

export function teardown() {
  phase = 'cleanup';
  authorization = null;
  const uniqueUsers = [];
  const seenIdentities = new Set();
  for (const u of authMode === 'shared-token' ? users.slice(0, 1) : users) {
    const id = u.authorization || u.email;
    if (!seenIdentities.has(id)) {
      seenIdentities.add(id);
      uniqueUsers.push(u);
    }
  }
  for (const u of uniqueUsers) {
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
  const m = data.metrics;
  const status = cnt(data, 'invalidated_answers') ? 'INVALIDATED'
    : cnt(data, 'cleanup_failed') ? 'CLEANUP_FAILED'
    : cnt(data, 'observed_requests') ? 'MEASURED_NO_VERDICT'
    : 'NOT_RUN_OR_GATE_FAILED';

  const clockStart = m.load_request_start_epoch_ms && m.load_request_start_epoch_ms.values.min;
  const clockEnd = m.load_request_end_epoch_ms && m.load_request_end_epoch_ms.values.max;
  const observedSeconds = clockEnd > clockStart ? (clockEnd - clockStart) / 1000 : null;
  const workload = {
    requestCount: cnt(data, 'observed_requests'), successful: cnt(data, 'successful_requests'),
    failed: cnt(data, 'failed_requests'), observedSeconds,
    rps: observedSeconds ? cnt(data, 'observed_requests') / observedSeconds : null,
  };
  const fingerprint = {
    target: base, authMode, uniqueIdentities: authMode === 'shared-token' ? 1 : vus, frontendEntry: expectedEntry,
    serverVersion: __ENV.LUMINA_SERVER_VERSION || c.serverVersion || null, started, ended: new Date().toISOString(),
    accounts: users.map((u) => u.alias),
  };
  const caveats = [
    'Chưa có SLA/rubric QA; không kết luận PASS/FAIL. Cột "tham chiếu" chỉ để định hướng, không phải SLA.',
    'Metric custom chỉ tính pha load và KHÔNG gồm request cleanup/sweep/canary (trừ cleanup_failed, invalidated_answers ghi toàn phiên).',
    'http_* mặc định của k6 vẫn gồm setup/canary/cleanup; lọc scenario=users và phase=load trong raw JSON.',
    'TTFT không đo được: k6/http buffer toàn bộ SSE; không dùng TTFB thay TTFT.',
    'Polling làm thời gian "xử lý xong" có sai số tối đa ~pollSeconds; timeout đếm riêng, không giả làm sample hoàn tất.',
    'Graceful stop có thể kéo dài hơn lịch tải.',
    'Nếu INVALIDATED, cấm dùng số đo làm kết quả hiệu năng.',
  ];

  const p95 = (n) => num(m[n], 'p(95)');
  const errRate = num(m.observed_error_rate, 'rate');
  const wfErr = num(m.workflow_error_rate, 'rate');
  const refMatch = num(m.answer_reference_match, 'rate');

  const lines = [];
  lines.push('# Báo cáo tải Lumina (' + mode.toUpperCase() + ')');
  lines.push('');
  lines.push('- **Trạng thái:** ' + status + ' · **Chế độ:** ' + mode + ' · **VUs:** ' + vus + ' · Chưa chấm SLA');
  lines.push('- **Target:** `' + base + '` · **Run ID:** `' + runId + '` · **Server:** ' + (fingerprint.serverVersion || 'n/a'));
  lines.push('- **Bắt đầu:** ' + fingerprint.started + ' · **Kết thúc:** ' + fingerprint.ended);
  if (status === 'INVALIDATED') lines.push('', '**SỐ LIỆU BỊ HUỶ — KHÔNG TRÍCH DẪN.**');
  lines.push('', '## 1. Tổng quan', '');
  lines.push('| Chỉ số | Giá trị |', '|---|---|');
  lines.push('| Request quan sát (pha load) | ' + workload.requestCount + ' |');
  lines.push('| Thành công / Thất bại | ' + workload.successful + ' / ' + workload.failed + ' |');
  lines.push('| Thông lượng (req/s, cửa sổ quan sát) | ' + fmt(workload.rps) + ' |');
  lines.push('| Tỷ lệ request lỗi | ' + fmt(errRate, 100) + '% |');
  lines.push('| Workflow hoàn tất / lỗi | ' + cnt(data, 'completed_workflows') + ' / ' + cnt(data, 'workflow_errors') + ' (' + fmt(wfErr, 100, 1) + '% lỗi) |');
  if (mode === 'full') {
    lines.push('| Đáp án khớp tham chiếu | ' + fmt(refMatch, 100, 1) + '% |');
    lines.push('| Đáp án bị huỷ (INVALIDATED) | ' + cnt(data, 'invalidated_answers') + ' |');
  }
  lines.push('| Cleanup thất bại / tài nguyên đã quét | ' + cnt(data, 'cleanup_failed') + ' / ' + cnt(data, 'swept_resources') + ' |');

  lines.push('', '## 2. Độ trễ', '');
  lines.push('| Giai đoạn | Min | Med | P90 | P95 | P99 | Max | Avg | Đơn vị |', '|---|---:|---:|---:|---:|---:|---:|---:|:---:|');
  if (mode !== 'crud') {
    lines.push(latencyRow('Upload', m.upload_response_ms, 1, 0, 'ms'));
    lines.push(latencyRow('Xử lý sau ingest', m.processing_after_ingest_ms, 0.001, 1, 's'));
    lines.push(latencyRow('Upload → xử lý xong', m.processing_complete_ms, 0.001, 1, 's'));
    if (mode === 'full') {
      lines.push(latencyRow('AI chat (tổng, không phải TTFT)', m.ai_response_ms, 0.001, 2, 's'));
    }
  }
  lines.push(latencyRow('Toàn bộ workflow', m.workflow_ms, 0.001, 1, 's'));

  if (mode !== 'crud') {
    lines.push('', '## 3. So với ngưỡng tham chiếu (không phải SLA)', '');
    lines.push('| Chỉ số | Giá trị | Tham chiếu | Nhận xét |', '|---|---:|---:|---|');
    lines.push('| Upload P95 | ' + fmt(p95('upload_response_ms'), 1, 0) + ' ms | ' + ref.uploadP95Ms + ' ms | ' + refCell(p95('upload_response_ms'), ref.uploadP95Ms) + ' |');
    lines.push('| Xử lý P95 | ' + fmt(p95('processing_after_ingest_ms'), 0.001, 1) + ' s | ' + ref.processingP95Ms / 1000 + ' s | ' + refCell(p95('processing_after_ingest_ms'), ref.processingP95Ms) + ' |');
    if (mode === 'full') {
      lines.push('| AI chat P95 | ' + fmt(p95('ai_response_ms'), 0.001, 1) + ' s | ' + ref.aiP95Ms / 1000 + ' s | ' + refCell(p95('ai_response_ms'), ref.aiP95Ms) + ' |');
    }
    lines.push('| Tỷ lệ request lỗi | ' + fmt(errRate, 100) + '% | ' + ref.errorRate * 100 + '% | ' + refCell(errRate, ref.errorRate) + ' |');
  }

  lines.push('', '## 4. Mã trạng thái & lỗi', '');
  lines.push('| Mã / loại | Số lượng | Gợi ý |', '|---|---:|---|');
  lines.push('| HTTP 429 | ' + cnt(data, 'http_status_429') + ' | Chạm Rate limit / quota LLM |');
  lines.push('| HTTP 500 | ' + cnt(data, 'http_status_500') + ' | Lỗi backend, xem log server |');
  lines.push('| HTTP 502 / 503 | ' + (cnt(data, 'http_status_502') + cnt(data, 'http_status_503')) + ' | Gateway/worker quá tải |');
  lines.push('| HTTP 0 / transport timeout | ' + cnt(data, 'http_status_0') + ' / ' + cnt(data, 'transport_timeouts') + ' | Mất kết nối hoặc quá hạn chờ |');
  lines.push('| Processing timeout | ' + cnt(data, 'processing_timeouts') + ' | Hàng đợi bóc tách nghẽn |');

  lines.push('', '## 5. Lưu ý', '');
  for (const v of caveats) lines.push('- ' + v);
  const md = lines.join('\n') + '\n';

  const result = { workload, fingerprint, status, verdict: null, mode, ttft: { value: null, reason: 'k6/http buffered SSE; không dùng TTFB thay TTFT.' }, caveats, metrics: data.metrics };
  const dir = __ENV.REPORT_DIR || './reports';
  const id = runId || 'gate-failed';
  return { [dir + '/' + id + '.json']: JSON.stringify(result, null, 2), [dir + '/' + id + '.md']: md, stdout: md };
}
