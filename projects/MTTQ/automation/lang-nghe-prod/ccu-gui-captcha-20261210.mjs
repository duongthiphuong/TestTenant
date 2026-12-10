/**
 * CCU gửi kiến nghị công dân — đọc CAPTCHA SVG từ API (cách QA sẵn có), không tắt captcha.
 * Prefix: QA-AUTOTEST-PROD-CCU-
 *
 *   $env:MTTQ_ADMIN_PASS='...'
 *   $env:MTTQ_CCU_VUS='10,50,100'
 *   node ccu-gui-captcha-20261210.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { Agent, setGlobalDispatcher } = require('undici');
setGlobalDispatcher(
  new Agent({ connect: { timeout: 60_000 }, headersTimeout: 180_000, bodyTimeout: 180_000 }),
);

const TARGET = 'https://langnghedannoi.caobang.gov.vn';
const BASE = TARGET.replace(/\/+$/, '');
const EXPECTED = (process.env.MTTQ_TARGET_DU_KIEN || TARGET).replace(/\/+$/, '');
const MARK = 'QA-AUTOTEST-PROD-CCU-';
const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
const VUS = (process.env.MTTQ_CCU_VUS || '10,50,100')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter((n) => n > 0 && n <= 250);

if (!PASS) {
  console.error('thiếu MTTQ_ADMIN_PASS');
  process.exit(1);
}
if (BASE !== EXPECTED) {
  console.error(`E-02 ${BASE} ≠ ${EXPECTED}`);
  process.exit(1);
}

process.env.MTTQ_BASE_URL = BASE;
const { Client } = require('../lib/client');

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.resolve(__dirname, `../../results/lang-nghe-prod-ccu/${stamp}-gui-captcha`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const created = [];
const waves = [];
const notes = [
  'CAPTCHA: GET /api/public/captcha → đọc chữ trong SVG base64 → POST /api/public/captcha/verify {captchaId,answer} → CaptchaToken',
  'Submit: POST /api/public/petitions (PascalCase) với session đã login (admin_prod đứng vai người gửi đã xác thực)',
];

function readCode(dataUrl) {
  const s = String(dataUrl || '');
  const i = s.indexOf('base64,');
  if (i < 0) return null;
  const xml = Buffer.from(s.slice(i + 7), 'base64').toString('utf8');
  return (
    [...xml.matchAll(/<text\b[^>]*>([^<]+)<\/text>/gi)]
      .map((m) => m[1].trim())
      .find((t) => /^[A-Za-z0-9]{4,8}$/.test(t)) || null
  );
}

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
    errors: errs.slice(0, 10).map((e) => e.detail || e.error),
  };
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function retry(fn, n = 8) {
  let last;
  for (let i = 1; i <= n; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      await sleep(2500 * i);
    }
  }
  throw last;
}

async function softDelete(c, id) {
  const before = await c.json('GET', `/api/app/petition/${id}`);
  if (before.data?.isDeleted === true) return { ok: true };
  const res = await c.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: `${MARK} dọn CCU gui-captcha`,
  });
  const after = await c.json('GET', `/api/app/petition/${id}`);
  const isDeleted = after.status === 404 || after.data?.isDeleted === true;
  return { ok: (res.status === 204 || res.status === 200) && isDeleted };
}

async function resolveIdByCode(c, code) {
  const list = await c.json(
    'GET',
    '/api/app/petition?' +
      new URLSearchParams({
        AccessMode: 'Processing',
        Filter: code,
        IncludeDeleted: 'false',
        MaxResultCount: '20',
      }),
  );
  const hit = (list.data?.items || []).find((p) => p.code === code || p.petitionId === code);
  return hit?.id || null;
}

async function submitOne(idx, formOpts) {
  const t0 = Date.now();
  const c = new Client(`gui-${idx}`);
  try {
    const login = await c.login(USER, PASS);
    if (!login.ok) throw new Error(`login ${login.reason}`);

    const cap = await c.json('GET', '/api/public/captcha');
    if (cap.status >= 300) throw new Error(`captcha ${cap.status}`);
    const answer = readCode(cap.data?.imageBase64);
    if (!answer) throw new Error('không đọc được chữ SVG captcha');

    const ver = await c.json('POST', '/api/public/captcha/verify', {
      captchaId: cap.data.captchaId,
      answer,
    });
    if (ver.status >= 300 || !ver.data?.captchaToken) {
      throw new Error(`verify ${ver.status} ${(ver.text || '').slice(0, 120)}`);
    }

    const t = `${Date.now()}-${idx}`;
    const body = {
      SenderFullName: `${MARK} Cong Dan ${idx}`,
      SenderPhone: '0901234567',
      SenderEmail: `qa-ccu-gui-${t}@example.com`,
      SenderAddress: `${MARK} dia chi`,
      Content: `${MARK} noi dung gui kn captcha ${t}`,
      Proposal: `${MARK} de xuat ${t}`,
      CategoryId: formOpts.defaultCategoryId,
      AreaWardId: formOpts.defaultWardId,
      CitizenAudienceIds: [formOpts.citizenAudiences[0].value],
      HandlingLevel: 'TINH',
      CaptchaToken: ver.data.captchaToken,
      IsAnonymous: false,
    };
    const res = await c.json('POST', '/api/public/petitions', body);
    if (res.status >= 300) throw new Error(`submit ${res.status} ${(res.text || '').slice(0, 160)}`);

    const code = res.data?.petitionId || res.data?.code;
    let id = res.data?.id || null;
    if (!id && code) id = await resolveIdByCode(c, code);
    created.push({ id, code, captchaAnswer: answer, createdAt: new Date().toISOString(), vuWorker: idx });
    await c.logout().catch(() => {});
    return { ok: true, ms: Date.now() - t0, detail: `OK ${code}`, result: { code, id } };
  } catch (e) {
    return { ok: false, ms: Date.now() - t0, detail: String(e.message || e), error: String(e.message || e) };
  }
}

async function cleanupAll() {
  const c = new Client('cleanup-gui');
  const login = await retry(() => c.login(USER, PASS));
  if (!login.ok) return { status: 'CLEANUP_FAILED', reason: login.reason };

  const results = [];
  for (const p of created) {
    let id = p.id;
    if (!id && p.code) id = await resolveIdByCode(c, p.code);
    if (!id) {
      results.push({ code: p.code, ok: false, reason: 'no id' });
      continue;
    }
    const d = await softDelete(c, id);
    results.push({ code: p.code, id, ...d });
  }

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
      String(p.senderDisplayName || '').startsWith(MARK) ||
      String(p.content || '').startsWith(MARK) ||
      String(p.title || '').startsWith(MARK),
  );
  for (const p of leftovers) {
    if (created.some((x) => x.id === p.id || x.code === p.code)) continue;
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
      String(p.senderDisplayName || '').startsWith(MARK) ||
      String(p.content || '').startsWith(MARK) ||
      String(p.title || '').startsWith(MARK),
  );
  await c.logout().catch(() => {});
  return {
    status: left.length ? 'CLEANUP_FAILED' : 'CLEANUP_OK',
    deleted: results.filter((r) => r.ok).length,
    left: left.map((p) => p.code || p.id),
    results,
  };
}

function writeReport(cleanup) {
  const md = [];
  md.push('# BATCH-REPORT — CCU gửi KN + vượt CAPTCHA (đọc SVG)');
  md.push('');
  md.push('## Fingerprint');
  md.push(`- URL: \`${BASE}\``);
  md.push(`- VU: ${VUS.join(' → ')}`);
  md.push(`- Prefix: \`${MARK}\``);
  md.push(`- Cleanup: **${cleanup.status}**`);
  md.push('- Chấm: **OBSERVATION**');
  md.push('');
  md.push('| VU | N | OK | Err | Err% | p50 | p95 | max |');
  md.push('|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const w of waves) {
    const s = w.summary;
    md.push(
      `| ${w.vu} | ${s.n} | ${s.ok} | ${s.error} | ${(s.errorRate * 100).toFixed(1)}% | ${s.p50 ?? '—'} | ${s.p95 ?? '—'} | ${s.max ?? '—'} |`,
    );
  }
  md.push('');
  md.push('## HS tạo');
  md.push(`Tổng **${created.length}**`);
  for (const p of created) md.push(`- ${p.code || '—'} \`${p.id || ''}\``);
  md.push('');
  md.push('## Ghi chú');
  notes.forEach((n) => md.push(`- ${n}`));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'results.json'),
    JSON.stringify({ waves, created, notes, cleanup }, null, 2),
  );
  console.log(`\n→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
  if (cleanup.status === 'CLEANUP_FAILED') process.exitCode = 2;
}

const fingerprint = { url: BASE, startedAt: new Date().toISOString(), vus: VUS, mark: MARK };
fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));

(async () => {
  console.log(`CCU GUI+CAPTCHA ${BASE} · VU ${VUS.join(',')}`);
  const boot = new Client('boot');
  await retry(() => boot.login(USER, PASS));
  const opts = await retry(() => boot.json('GET', '/api/public/petitions/form-options'));
  if (opts.status >= 300) throw new Error('form-options fail');
  await boot.logout().catch(() => {});

  // dọn HS probe trước nếu còn
  const cleaner = new Client('pre');
  await retry(() => cleaner.login(USER, PASS));
  for (const code of ['KN-20261210-56249E75']) {
    const id = await resolveIdByCode(cleaner, code);
    if (id) {
      const d = await softDelete(cleaner, id);
      notes.push(`Pre-clean probe ${code}: ${d.ok}`);
    }
  }
  await cleaner.logout().catch(() => {});

  for (const vu of VUS) {
    console.log(`\n=== CCU-GUI-SUBMIT × ${vu} ===`);
    const samples = await Promise.all(Array.from({ length: vu }, (_, i) => submitOne(i, opts.data)));
    const summary = summarize(samples);
    waves.push({ vu, summary, samples });
    fs.writeFileSync(path.join(EV, `wave-${vu}.json`), JSON.stringify({ summary, samples }, null, 2));
    console.log(
      `ok=${summary.ok}/${summary.n} err%=${(summary.errorRate * 100).toFixed(1)} p50=${summary.p50} p95=${summary.p95} max=${summary.max}`,
    );
    if (summary.errors?.length) console.log('  errors sample:', summary.errors.slice(0, 3));
    await sleep(2000);
  }

  console.log('\n=== CLEANUP ===');
  const cleanup = await cleanupAll();
  fs.writeFileSync(path.join(EV, 'cleanup.json'), JSON.stringify(cleanup, null, 2));
  console.log(cleanup.status, `deleted≈${cleanup.deleted} left=${(cleanup.left || []).length}`);
  writeReport(cleanup);
})().catch((e) => {
  console.error(e);
  writeReport({ status: 'CLEANUP_FAILED', reason: String(e.message || e) });
  process.exit(1);
});
