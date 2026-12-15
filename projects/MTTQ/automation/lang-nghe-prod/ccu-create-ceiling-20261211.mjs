/**
 * CCU ceiling — Tạo hồ sơ trong trang quản trị (CreateManual) — Lắng nghe dân nói (Cao Bằng)
 * Mỗi mức VU chạy đủ số mẫu (tối thiểu MIN_SAMPLES request) để đo tỷ lệ lỗi chính xác,
 * dừng khi tỷ lệ lỗi >= 1% (hoặc chạy theo steps). Tự động cleanup sạch sau khi xong.
 *
 *   $env:MTTQ_ADMIN_PASS='...'
 *   node TestTenant\projects\MTTQ\automation\lang-nghe-prod\ccu-create-ceiling-20261211.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

try {
  const { Agent, setGlobalDispatcher } = require('undici');
  setGlobalDispatcher(
    new Agent({
      connect: { timeout: 60_000 },
      headersTimeout: 120_000,
      bodyTimeout: 120_000,
      keepAliveTimeout: 30_000,
    }),
  );
} catch {
  try {
    const reqRoot = createRequire(path.resolve(__dirname, '../../../../package.json'));
    const { Agent, setGlobalDispatcher } = reqRoot('undici');
    setGlobalDispatcher(
      new Agent({
        connect: { timeout: 60_000 },
        headersTimeout: 120_000,
        bodyTimeout: 120_000,
        keepAliveTimeout: 30_000,
      }),
    );
  } catch {
    // fallback built-in fetch
  }
}

const TARGET = process.env.MTTQ_TARGET || 'https://langnghedannoi.caobang.gov.vn';
const BASE = TARGET.replace(/\/+$/, '');
const MARK = 'QA-AUTOTEST-PROD-CCU-';
const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
const STOP_ERR_RATE = Number(process.env.MTTQ_STOP_ERR_RATE || '0.01'); // 1%
const MIN_SAMPLES = Number(process.env.MTTQ_MIN_SAMPLES || '20'); // ít nhất 20 req mỗi mức VU
const DEFAULT_STEPS = [1, 2, 5, 10, 20, 30, 50, 75, 100, 150, 200];
const STEPS = process.env.MTTQ_CCU_STEPS
  ? process.env.MTTQ_CCU_STEPS.split(',').map((s) => Number(s.trim())).filter((n) => n > 0)
  : DEFAULT_STEPS;

if (!PASS) {
  console.error('BLOCKED: thiếu MTTQ_ADMIN_PASS');
  process.exit(1);
}

process.env.MTTQ_BASE_URL = BASE;
const { Client, parseForm, extractToken, isDenied, BASE: clientBase } = require('../lib/client');

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.resolve(__dirname, `../../results/lang-nghe-prod-ccu/${stamp}-create-ceiling`);
fs.mkdirSync(OUT, { recursive: true });

const created = [];
const waves = [];

function pct(sorted, p) {
  if (!sorted.length) return null;
  const i = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, i)];
}

function formatErr(e) {
  const msg = String(e?.message || e);
  const cause = e?.cause ? ` (${e.cause.code || e.cause.message || e.cause})` : '';
  return msg + cause;
}

function summarize(samples) {
  const oks = samples.filter((s) => s.ok);
  const errs = samples.filter((s) => !s.ok);
  const ms = oks.map((s) => s.ms).sort((a, b) => a - b);
  const errCounts = {};
  for (const e of errs) {
    const k = (e.detail || e.error || 'fail').slice(0, 80);
    errCounts[k] = (errCounts[k] || 0) + 1;
  }
  return {
    n: samples.length,
    ok: oks.length,
    error: errs.length,
    errorRate: samples.length ? +(errs.length / samples.length).toFixed(4) : 0,
    p50: pct(ms, 50),
    p95: pct(ms, 95),
    max: ms.length ? ms[ms.length - 1] : null,
    min: ms.length ? ms[0] : null,
    errCounts,
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, tries = 5, delay = 2000) {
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
    return { ok: false, ms: Date.now() - t0, error: formatErr(e) };
  }
}

async function createOnePetition(c, vu, round, idx) {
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

  const t = `${Date.now()}-${vu}-r${round}-${idx}`;
  const set = (name, v) => {
    if (name in payload) payload[name] = v;
  };
  set('Input.SenderFullName', `${MARK} User ${idx}`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-ccu-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} noi dung ccu ${t}`);
  set('Input.Proposal', `${MARK} kien nghi ccu ${t}`);
  set('Input.SourceNote', `${MARK} ccu-create-ceiling-20261211`);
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
    throw new Error(`HTTP ${res.status}`);
  }
  return {
    id: idMatch?.[1] || null,
    code: codeMatch?.[0] || null,
    url: res.finalUrl,
  };
}

async function ensureClients(pool, vu) {
  for (let i = pool.length; i < vu; i++) {
    const c = new Client(`ccu-create-${i}`);
    await withRetry(async () => {
      const L = await c.login(USER, PASS);
      if (!L.ok) throw new Error(L.reason || 'login fail');
    }, 8, 2000);
    pool.push(c);
  }
  return pool.slice(0, vu);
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
  const login = await withRetry(async () => {
    const L = await c.login(USER, PASS);
    if (!L.ok) throw new Error(L.reason || 'login fail');
    return L;
  }, 5, 3000);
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

  for (let pass = 0; pass < 5; pass++) {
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
    if (!leftovers.length) break;
    for (const p of leftovers) {
      const d = await softDelete(c, p.id);
      results.push({ code: p.code, id: p.id, sweeper: true, ...d });
    }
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
  };
}

(async () => {
  console.log(
    `CCU CreateManual ceiling · ${BASE} · stop>=${(STOP_ERR_RATE * 100).toFixed(1)}% · minSamples=${MIN_SAMPLES} · steps=${STEPS.join(',')}`,
  );

  let stoppedAt = null;
  let lastPassVu = 0;
  const clientPool = [];

  for (const vu of STEPS) {
    const rounds = Math.max(1, Math.ceil(MIN_SAMPLES / vu));
    console.log(`\n=== WAVE ${vu} VU × ${rounds} rounds (${vu * rounds} req) ===`);
    const clients = await ensureClients(clientPool, vu);
    const allSamples = [];

    for (let r = 1; r <= rounds; r++) {
      const roundSamples = await Promise.all(
        clients.map((c, i) =>
          timed(async () => {
            const pet = await createOnePetition(c, vu, r, i);
            created.push({ ...pet, prefix: MARK, vu, round: r, createdAt: new Date().toISOString() });
            return pet;
          }).then((res) => ({
            ...res,
            detail: res.ok ? `created ${res.result.code || res.result.id}` : res.error,
          })),
        ),
      );
      allSamples.push(...roundSamples);
      if (r < rounds) await sleep(500);
    }

    const sum = summarize(allSamples);
    waves.push({ vu, rounds, ...sum });
    const errSummary = Object.entries(sum.errCounts)
      .map(([k, v]) => `${k}×${v}`)
      .join(' | ');
    console.log(
      `  VU=${vu}: ok=${sum.ok}/${sum.n} err=${sum.error} (${(sum.errorRate * 100).toFixed(1)}%) p50=${sum.p50}ms p95=${sum.p95}ms max=${sum.max}ms`,
    );
    if (errSummary) console.log(`  errors: ${errSummary}`);

    if (sum.errorRate >= STOP_ERR_RATE) {
      stoppedAt = { vu, rounds, ...sum };
      console.log(
        `⛔ DỪNG: VU=${vu} có tỷ lệ lỗi ${(sum.errorRate * 100).toFixed(1)}% >= ${(STOP_ERR_RATE * 100).toFixed(1)}%`,
      );
      break;
    }
    lastPassVu = vu;
    await sleep(1500);
  }

  await Promise.all(clientPool.map((c) => c.logout().catch(() => {})));

  console.log('\n=== CLEANUP ===');
  const cleanup = await cleanupAll();
  console.log(`Cleanup: ${cleanup.status} (deleted=${cleanup.deleted}, left=${cleanup.left.length})`);

  const md = [
    '# BATCH-REPORT — CCU Ceiling CreateManual (Tạo hồ sơ quản trị)',
    '',
    `- **URL:** \`${BASE}\``,
    `- **Ngưỡng dừng:** lỗi >= ${(STOP_ERR_RATE * 100).toFixed(1)}% (tối thiểu ${MIN_SAMPLES} req/mức VU)`,
    `- **Mức cao nhất < 1% lỗi:** **${lastPassVu} VU**`,
    `- **Mức chạm ngưỡng dừng:** ${stoppedAt ? `**${stoppedAt.vu} VU** (${(stoppedAt.errorRate * 100).toFixed(1)}% lỗi — ${stoppedAt.error}/${stoppedAt.n})` : 'Chưa chạm ngưỡng trong danh sách steps'}`,
    `- **Cleanup:** **${cleanup.status}** (đã xóa ${cleanup.deleted}, còn sót ${cleanup.left.length})`,
    '',
    '| VU | Rounds | N | OK | Err | Err% | p50 ms | p95 ms | max ms | Chi tiết lỗi |',
    '|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|',
    ...waves.map((w) => {
      const es = Object.entries(w.errCounts)
        .map(([k, v]) => `${k}×${v}`)
        .join('; ');
      return `| ${w.vu} | ${w.rounds} | ${w.n} | ${w.ok} | ${w.error} | ${(w.errorRate * 100).toFixed(1)}% | ${w.p50 ?? '—'} | ${w.p95 ?? '—'} | ${w.max ?? '—'} | ${es || '—'} |`;
    }),
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'results.json'),
    JSON.stringify({ base: BASE, stopErrRate: STOP_ERR_RATE, minSamples: MIN_SAMPLES, lastPassVu, stoppedAt, waves, cleanup }, null, 2),
  );
  console.log(`→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
})().catch(async (e) => {
  console.error(e);
  try {
    const cleanup = await cleanupAll();
    console.log('Emergency cleanup:', cleanup.status);
  } catch {}
  process.exit(1);
});
