/**
 * CCU prod — Lắng nghe dân nói (Cao Bằng) 2026-12-10
 *
 * Scenario: login đồng thời · tin tức · tra cứu · mở/gửi form dân · CreateManual đồng thời
 * Prefix: QA-AUTOTEST-PROD-CCU-
 *
 *   $env:MTTQ_ADMIN_PASS='...'
 *   $env:MTTQ_ALLOW_CREATE='1'
 *   $env:MTTQ_CCU_VUS='5,10'   # mặc định
 *   node ccu-prod-20261210.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { Agent, setGlobalDispatcher } = require('undici');

// Prod hay ConnectTimeout 10s mặc định — nới ra cho CCU
setGlobalDispatcher(
  new Agent({
    connect: { timeout: 60_000 },
    headersTimeout: 120_000,
    bodyTimeout: 120_000,
    keepAliveTimeout: 30_000,
  }),
);

const TARGET = 'https://langnghedannoi.caobang.gov.vn';
const BASE = TARGET.replace(/\/+$/, '');
const EXPECTED = (process.env.MTTQ_TARGET_DU_KIEN || TARGET).replace(/\/+$/, '');
const MARK = 'QA-AUTOTEST-PROD-CCU-';
const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
const ALLOW = process.env.MTTQ_ALLOW_CREATE === '1';
const SKIP_CREATE = process.env.MTTQ_CCU_SKIP_CREATE === '1';
const VUS = (process.env.MTTQ_CCU_VUS || '5,10')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter((n) => n > 0 && n <= 250);

if (!PASS) {
  console.error('BLOCKED: thiếu MTTQ_ADMIN_PASS');
  process.exit(1);
}
if (BASE !== EXPECTED) {
  console.error(`E-02: ${BASE} ≠ ${EXPECTED}`);
  process.exit(1);
}
if (!VUS.length) {
  console.error('MTTQ_CCU_VUS không hợp lệ');
  process.exit(1);
}

process.env.MTTQ_BASE_URL = BASE;
const { Client, parseForm, extractToken, isDenied, BASE: clientBase } = require('../lib/client');

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.resolve(__dirname, `../../results/lang-nghe-prod-ccu/${stamp}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const created = [];
const waves = [];
const notes = [];

function pct(sorted, p) {
  if (!sorted.length) return null;
  const i = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, i)];
}

function summarize(samples) {
  const oks = samples.filter((s) => s.ok);
  const errs = samples.filter((s) => !s.ok);
  const ms = oks.map((s) => s.ms).sort((a, b) => a - b);
  return {
    n: samples.length,
    ok: oks.length,
    error: errs.length,
    errorRate: samples.length ? +(errs.length / samples.length).toFixed(4) : 0,
    p50: pct(ms, 50),
    p95: pct(ms, 95),
    max: ms.length ? ms[ms.length - 1] : null,
    min: ms.length ? ms[0] : null,
    errors: errs.slice(0, 8).map((e) => e.detail || e.error || 'fail'),
  };
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function withRetry(fn, tries = 3, delay = 2000) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      await sleep(delay * i);
    }
  }
  throw last;
}

function firstRealOption(field) {
  if (!field?.options) return null;
  return (
    field.options.find((o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(o.text.trim())) ||
    field.options.find((o) => o.value) ||
    null
  );
}

async function timed(fn) {
  const t0 = Date.now();
  try {
    const result = await fn();
    return { ok: true, ms: Date.now() - t0, result };
  } catch (e) {
    return { ok: false, ms: Date.now() - t0, error: String(e.message || e) };
  }
}

async function runParallel(n, worker) {
  const jobs = Array.from({ length: n }, (_, i) => worker(i));
  return Promise.all(jobs);
}

/** CCU-LOGIN: N Client login song song */
async function scenarioLogin(vu) {
  const samples = await runParallel(vu, async (i) => {
    const r = await timed(async () => {
      const c = new Client(`ccu-login-${i}`);
      const login = await c.login(USER, PASS);
      if (!login.ok) throw new Error(login.reason || 'login fail');
      await c.logout().catch(() => {});
      return true;
    });
    return { ...r, detail: r.ok ? 'login+logout' : r.error };
  });
  return { id: 'CCU-LOGIN', vu, ...summarize(samples), samples };
}

/** Public GET đồng thời */
async function scenarioPublicGet(id, route, vu) {
  const samples = await runParallel(vu, async () => {
    const r = await timed(async () => {
      const res = await fetch(BASE + route, { redirect: 'follow' });
      const text = await res.text();
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (res.status === 404) throw new Error('404');
      return { status: res.status, len: text.length };
    });
    return {
      ...r,
      detail: r.ok ? `HTTP ${r.result.status} len=${r.result.len}` : r.error,
    };
  });
  return { id, vu, route, ...summarize(samples), samples };
}

/** Tra cứu: GET trang + (nếu có mã) API filter — không cần login */
async function scenarioLookup(vu, sampleCode) {
  const samples = await runParallel(vu, async (i) => {
    const r = await timed(async () => {
      const page = await fetch(BASE + '/tra-cuu', { redirect: 'follow' });
      if (page.status >= 500) throw new Error(`tra-cuu ${page.status}`);
      await page.text();
      // API public list (dashboard) — đọc không ghi
      const api = await fetch(
        BASE +
          '/api/app/public-petition?' +
          new URLSearchParams({
            SkipCount: '0',
            MaxResultCount: '10',
            ...(sampleCode ? { Filter: sampleCode } : {}),
          }).toString(),
        { headers: { Accept: 'application/json' } },
      ).catch(() => null);
      // một số bản không có public-petition — không Fail cứng
      return { page: page.status, api: api ? api.status : null };
    });
    return {
      ...r,
      detail: r.ok ? `page=${r.result.page} api=${r.result.api}` : r.error,
    };
  });
  return { id: 'CCU-LOOKUP', vu, ...summarize(samples), samples };
}

/** Mở form gửi kiến nghị; thử POST chỉ khi MTTQ_CCU_CITIZEN_SUBMIT=1 và có session dân */
async function scenarioGui(vu) {
  const samples = await runParallel(vu, async () => {
    const r = await timed(async () => {
      const res = await fetch(BASE + '/gui-phan-anh', { redirect: 'follow' });
      const html = await res.text();
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      const needLogin = /Account\/Login|đăng nhập/i.test(html + res.url);
      const hasCaptcha = /captcha|mã xác minh|cvCaptcha/i.test(html);
      return { status: res.status, needLogin, hasCaptcha, url: res.url, len: html.length };
    });
    return {
      ...r,
      detail: r.ok
        ? `open status=${r.result.status} needLogin=${r.result.needLogin} captcha=${r.result.hasCaptcha}`
        : r.error,
    };
  });
  const summary = summarize(samples);
  if (samples.some((s) => s.ok && s.result?.hasCaptcha)) {
    notes.push('CCU-GUI: form có CAPTCHA/mã xác minh — không spam gửi dân trên prod trong đợt này');
  }
  if (samples.some((s) => s.ok && s.result?.needLogin)) {
    notes.push('CCU-GUI: yêu cầu đăng nhập công dân — chỉ đo mở trang / redirect login');
  }
  return { id: 'CCU-GUI-OPEN', vu, ...summary, samples };
}

async function createOnePetition(c, idx) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Error(`CreateManual denied ${page.status}`);
  const html = await page.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  if (!token) throw new Error('no antiforgery');

  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type !== 'select' || payload[name]) continue;
    const pick = firstRealOption(f);
    if (pick) payload[name] = pick.value;
  }
  const t = `${Date.now()}-${idx}`;
  const set = (name, v) => {
    if (name in payload) payload[name] = v;
  };
  set('Input.SenderFullName', `${MARK} User ${idx}`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-ccu-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} noi dung ccu ${t}`);
  set('Input.Proposal', `${MARK} kien nghi ccu ${t}`);
  set('Input.SourceNote', `${MARK} ccu-prod-20261210`);
  set('Input.ResultContent', '');
  const lv = fields['Input.HandlingLevel'];
  if (lv?.type === 'select') {
    const opt =
      lv.options.find((o) => o.value.toUpperCase() === 'TINH') ||
      lv.options.find((o) => /tỉnh/i.test(o.text));
    if (opt) payload['Input.HandlingLevel'] = opt.value;
  }
  const sit = fields['Input.SituationStatus'];
  if (sit?.type === 'select') {
    const opt = sit.options.find((o) => /mới tiếp nhận/i.test(o.text));
    if (opt) payload['Input.SituationStatus'] = opt.value;
  }
  payload.__RequestVerificationToken = token;

  const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
    Referer: `${clientBase}/admin/Petitions/CreateManual`,
  });
  const body = await res.text();
  const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
  const codeMatch = body.match(/KN-\d{8}-[A-F0-9]+/);
  if (res.status >= 400 || (!idMatch && !codeMatch)) {
    throw new Error(`create fail status=${res.status} url=${res.finalUrl}`);
  }
  return {
    id: idMatch?.[1] || null,
    code: codeMatch?.[0] || null,
    url: res.finalUrl,
  };
}

/** CreateManual: mỗi VU login riêng rồi tạo 1 HS — đúng «nhiều người tạo cùng lúc» */
async function scenarioCreate(vu) {
  if (!ALLOW || SKIP_CREATE) {
    notes.push('CCU-CREATE bỏ qua (ALLOW_CREATE hoặc SKIP_CREATE)');
    return {
      id: 'CCU-CREATE',
      vu,
      skipped: true,
      n: 0,
      ok: 0,
      error: 0,
      errorRate: 0,
      p50: null,
      p95: null,
      max: null,
      min: null,
      errors: [],
    };
  }
  const samples = await runParallel(vu, async (i) => {
    const r = await timed(async () => {
      const c = new Client(`ccu-create-${i}`);
      const login = await c.login(USER, PASS);
      if (!login.ok) throw new Error(login.reason || 'login');
      const pet = await createOnePetition(c, i);
      created.push({ ...pet, prefix: MARK, vu, createdAt: new Date().toISOString() });
      return pet;
    });
    return {
      ...r,
      detail: r.ok ? `created ${r.result.code || r.result.id}` : r.error,
    };
  });
  return { id: 'CCU-CREATE', vu, ...summarize(samples), samples };
}

async function softDelete(c, id) {
  const before = await c.json('GET', `/api/app/petition/${id}`);
  if (before.data?.isDeleted === true) return { ok: true, already: true };
  const res = await c.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: `${MARK} dọn CCU`,
  });
  const after = await c.json('GET', `/api/app/petition/${id}`);
  const isDeleted = after.status === 404 || after.data?.isDeleted === true;
  return { ok: (res.status === 204 || res.status === 200) && isDeleted, status: res.status };
}

async function cleanupAll() {
  const c = new Client('ccu-cleanup');
  const login = await withRetry(() => c.login(USER, PASS), 5, 3000);
  if (!login.ok) return { status: 'CLEANUP_FAILED', reason: login.reason, left: created.length };

  const results = [];
  for (const p of created) {
    if (!p.id) {
      results.push({ ...p, ok: false, reason: 'no id' });
      continue;
    }
    const d = await softDelete(c, p.id);
    results.push({ code: p.code, id: p.id, ...d });
  }

  // sweeper theo sender prefix
  const live = await c.json(
    'GET',
    '/api/app/petition?' +
      new URLSearchParams({
        AccessMode: 'Processing',
        Filter: MARK,
        IncludeDeleted: 'false',
        MaxResultCount: '100',
      }),
  );
  const leftovers = (live.data?.items || []).filter(
    (p) =>
      String(p.senderDisplayName || '').startsWith(MARK) || String(p.title || '').startsWith(MARK),
  );
  for (const p of leftovers) {
    if (created.some((x) => x.id === p.id)) continue;
    const d = await softDelete(c, p.id);
    results.push({ code: p.code, id: p.id, sweeper: true, ...d });
  }
  const live2 = await c.json(
    'GET',
    '/api/app/petition?' +
      new URLSearchParams({
        AccessMode: 'Processing',
        Filter: MARK,
        IncludeDeleted: 'false',
        MaxResultCount: '100',
      }),
  );
  const left = (live2.data?.items || []).filter(
    (p) =>
      String(p.senderDisplayName || '').startsWith(MARK) || String(p.title || '').startsWith(MARK),
  );
  await c.logout().catch(() => {});
  return {
    status: left.length ? 'CLEANUP_FAILED' : 'CLEANUP_OK',
    deleted: results.filter((r) => r.ok).length,
    failed: results.filter((r) => r.ok === false).length,
    left: left.map((p) => p.code || p.id),
    results,
  };
}

function writeReport(cleanup) {
  const md = [];
  md.push('# BATCH-REPORT — CCU prod Lắng nghe dân nói');
  md.push('');
  md.push('## Dấu vân tay (E-02)');
  md.push('');
  md.push('| | |');
  md.push('|---|---|');
  md.push(`| **URL** | \`${BASE}\` |`);
  md.push(`| **Bắt đầu** | ${fingerprint.startedAt} |`);
  md.push(`| **Alias** | \`admin_prod\` (nhiều session song song) |`);
  md.push(`| **VU waves** | ${VUS.join(' → ')} |`);
  md.push(`| **Prefix** | \`${MARK}\` |`);
  md.push(`| **Cleanup** | **${cleanup.status}** |`);
  md.push('| **Chấm** | **OBSERVATION** — chưa có SLA khách (`K-01`) |');
  md.push('');
  md.push('## Kết quả theo wave / scenario');
  md.push('');
  md.push('| Wave VU | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |');
  md.push('|---|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const w of waves) {
    for (const s of w.scenarios) {
      if (s.skipped) {
        md.push(`| ${w.vu} | ${s.id} | — | — | — | — | — | — | skipped |`);
        continue;
      }
      md.push(
        `| ${w.vu} | ${s.id} | ${s.n} | ${s.ok} | ${s.error} | ${(s.errorRate * 100).toFixed(1)}% | ${s.p50 ?? '—'} | ${s.p95 ?? '—'} | ${s.max ?? '—'} |`,
      );
    }
  }
  md.push('');
  md.push('## Hồ sơ tạo trong CCU – dọn');
  md.push('');
  if (!created.length) md.push('_Không tạo._');
  else {
    md.push(`Tổng tạo: **${created.length}** · Cleanup deleted≈${cleanup.deleted} · left=${(cleanup.left || []).join(',') || '0'}`);
    md.push('');
    md.push('| Mã | Id |');
    md.push('|---|---|');
    for (const p of created) md.push(`| ${p.code || '—'} | \`${p.id || '—'}\` |`);
  }
  md.push('');
  md.push('## Ghi chú');
  md.push('');
  if (!notes.length) md.push('_Không có._');
  else notes.forEach((n) => md.push(`- ${n}`));
  md.push('');
  md.push('## Phạm vi');
  md.push('');
  md.push('- Theo `docs/ke-hoach-test-ccu-prod-lang-nghe-20261210.md`');
  md.push('- Không spam gửi dân khi CAPTCHA; CreateManual = proxy «nhiều hồ sơ cùng lúc» phía cán bộ');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'results.json'),
    JSON.stringify({ fingerprint, waves, created, notes, cleanup }, null, 2),
  );
  fs.writeFileSync(path.join(OUT, 'created-petitions.json'), JSON.stringify(created, null, 2));
  console.log(`\n→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
  console.log(`Cleanup: ${cleanup.status}`);
  if (cleanup.status === 'CLEANUP_FAILED') process.exitCode = 2;
}

const fingerprint = {
  url: BASE,
  startedAt: new Date().toISOString(),
  accountAlias: 'admin_prod',
  mark: MARK,
  vus: VUS,
  mode: 'ccu-http',
};

(async () => {
  fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));
  console.log(`CCU prod ${BASE} · VU ${VUS.join(',')} · mark ${MARK}`);

  // warmup login (mạng prod không ổn định)
  await withRetry(async () => {
    const c = new Client('warmup');
    const L = await c.login(USER, PASS);
    if (!L.ok) throw new Error(L.reason || 'login fail');
    await c.logout();
  }, 8, 5000);
  console.log('✓ warmup login');

  let sampleCode = null;

  for (const vu of VUS) {
    console.log(`\n=== WAVE ${vu} VU ===`);
    const scenarios = [];

    console.log(`→ CCU-LOGIN ×${vu}`);
    scenarios.push(await scenarioLogin(vu));
    await sleep(1500);

    console.log(`→ CCU-NEWS ×${vu}`);
    scenarios.push(await scenarioPublicGet('CCU-NEWS', '/tin-tuc', vu));
    await sleep(1000);

    console.log(`→ CCU-HOME ×${vu}`);
    scenarios.push(await scenarioPublicGet('CCU-HOME', '/', vu));
    await sleep(1000);

    console.log(`→ CCU-LOOKUP ×${vu}`);
    scenarios.push(await scenarioLookup(vu, sampleCode));
    await sleep(1000);

    console.log(`→ CCU-GUI-OPEN ×${vu}`);
    scenarios.push(await scenarioGui(vu));
    await sleep(1000);

    console.log(`→ CCU-CREATE ×${vu}`);
    const createS = await scenarioCreate(vu);
    scenarios.push(createS);
    if (createS.samples) {
      const okCode = createS.samples.find((s) => s.ok && s.result?.code)?.result?.code;
      if (okCode) sampleCode = okCode;
    }
    await sleep(2000);

    // lookup lại với mã vừa tạo (nếu có)
    if (sampleCode) {
      console.log(`→ CCU-LOOKUP-CODE ×${vu} (${sampleCode})`);
      scenarios.push({ ...(await scenarioLookup(vu, sampleCode)), id: 'CCU-LOOKUP-CODE' });
    }

    waves.push({ vu, scenarios, at: new Date().toISOString() });
    fs.writeFileSync(path.join(EV, `wave-${vu}.json`), JSON.stringify(scenarios, null, 2));
    for (const s of scenarios) {
      if (s.skipped) console.log(`  ${s.id}: skipped`);
      else
        console.log(
          `  ${s.id}: ok=${s.ok}/${s.n} err%=${(s.errorRate * 100).toFixed(1)} p50=${s.p50} p95=${s.p95} max=${s.max}`,
        );
    }
  }

  console.log('\n=== CLEANUP ===');
  const cleanup = await cleanupAll();
  fs.writeFileSync(path.join(EV, 'cleanup.json'), JSON.stringify(cleanup, null, 2));
  console.log(cleanup.status, `deleted≈${cleanup.deleted} left=${(cleanup.left || []).length}`);

  writeReport(cleanup);
})().catch((e) => {
  console.error(e);
  writeReport({ status: 'CLEANUP_FAILED', reason: String(e.message || e), deleted: 0, left: created.map((p) => p.id) });
  process.exit(1);
});
