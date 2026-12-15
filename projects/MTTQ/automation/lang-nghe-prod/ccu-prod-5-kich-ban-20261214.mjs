/**
 * CCU prod — 5 kịch bản giống đợt 5 kịch bản:
 * đăng nhập, vào trang chủ, tra cứu theo mã, đọc tin tức, tạo hồ sơ kiến nghị.
 * 200 VU, 3 lần, lấy trung bình. Chỉ bắn vào prod.
 * Prefix hồ sơ: QA-AUTOTEST-PROD-CCU-
 * Mật khẩu chỉ đọc từ MTTQ_ADMIN_PASS.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { Agent, setGlobalDispatcher } = require('undici');
setGlobalDispatcher(new Agent({
  connect: { timeout: 60_000 },
  headersTimeout: 180_000,
  bodyTimeout: 180_000,
  keepAliveTimeout: 30_000,
}));

const TARGET = 'https://langnghedannoi.caobang.gov.vn';
const HOST = 'langnghedannoi.caobang.gov.vn';
const BASE = TARGET.replace(/\/+$/, '');
const EXPECTED = (process.env.MTTQ_TARGET_DU_KIEN || TARGET).replace(/\/+$/, '');
const MARK = 'QA-AUTOTEST-PROD-CCU-';
const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
const VU = Number(process.env.MTTQ_CCU_VU || 200);
const RUNS = Number(process.env.MTTQ_CCU_RUNS || 3);
const CANARY_ONLY = process.env.MTTQ_CCU_CANARY === '1';
const REMEASURE = process.env.MTTQ_CCU_REMEASURE === '1';

if (!PASS) {
  console.error('BLOCKED: thiếu MTTQ_ADMIN_PASS');
  process.exit(1);
}
if (BASE !== EXPECTED) {
  console.error(`E-02: ${BASE} ≠ ${EXPECTED}`);
  process.exit(1);
}
if (!BASE.includes(HOST) || BASE.includes('ubmattran-caobang.ddns.net')) {
  console.error(`E-02: từ chối target không phải prod: ${BASE}`);
  process.exit(1);
}

process.env.MTTQ_BASE_URL = BASE;
const { Client, parseForm, extractToken, isDenied, BASE: clientBase } = require('../lib/client');

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.resolve(__dirname, `../../results/lang-nghe-prod-ccu/${stamp}-5kb-${VU}vu-${RUNS}lan${CANARY_ONLY ? '-canary' : ''}${REMEASURE ? '-do-lai-home-lookup' : ''}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const created = [];
const runs = [];
const notes = [];
const fingerprint = {
  url: BASE,
  expected: EXPECTED,
  startedAt: new Date().toISOString(),
  accountAlias: 'admin_prod',
  mark: MARK,
  vu: VU,
  runs: RUNS,
  canaryOnly: CANARY_ONLY,
  mode: 'ccu-http-prod-5-kich-ban',
  scenarios: ['CCU-LOGIN', 'CCU-HOME', 'CCU-LOOKUP-CODE', 'CCU-NEWS', 'CCU-CREATE'],
};

function pct(sorted, p) {
  if (!sorted.length) return null;
  const i = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, i)];
}

function average(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!nums.length) return null;
  return +(nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2);
}

function selfTest() {
  const sample = [10, 20, 30, 40, 50];
  if (pct(sample, 50) !== 30) throw new Error('self-test p50 sai');
  if (pct(sample, 95) !== 50) throw new Error('self-test p95 sai');
  if (average([1, 2, 3]) !== 2) throw new Error('self-test trung bình sai');
  if (pct([], 50) !== null) throw new Error('self-test p50 rỗng sai');
}

function errorKindsOf(samples) {
  const kinds = {};
  for (const s of samples.filter((x) => !x.ok)) {
    const key = String(s.detail || s.error || 'fail').replace(/\s+/g, ' ').slice(0, 120);
    kinds[key] = (kinds[key] || 0) + 1;
  }
  return kinds;
}

function summarize(samples) {
  const oks = samples.filter((s) => s.ok);
  const errs = samples.filter((s) => !s.ok);
  const ms = oks.map((s) => s.ms).sort((a, b) => a - b);
  const lens = oks.map((s) => s.len).filter((n) => typeof n === 'number');
  return {
    n: samples.length,
    ok: oks.length,
    error: errs.length,
    errorRate: samples.length ? +(errs.length / samples.length).toFixed(4) : 0,
    p50: pct(ms, 50),
    p95: pct(ms, 95),
    max: ms.length ? ms[ms.length - 1] : null,
    min: ms.length ? ms[0] : null,
    lenMin: lens.length ? Math.min(...lens) : null,
    lenMax: lens.length ? Math.max(...lens) : null,
    errors: errs.slice(0, 8).map((e) => e.detail || e.error || 'fail'),
    errorKinds: errorKindsOf(samples),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, tries = 5, delay = 2000) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try { return await fn(); } catch (e) {
      last = e;
      await sleep(delay * i);
    }
  }
  throw last;
}

function firstRealOption(field) {
  if (!field?.options) return null;
  return (
    field.options.find((o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(String(o.text || '').trim())) ||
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
  return Promise.all(Array.from({ length: n }, (_, i) => worker(i)));
}

function remember(pet, run, scenario) {
  created.push({ ...pet, run, scenario, prefix: MARK, createdAt: new Date().toISOString() });
  fs.writeFileSync(path.join(OUT, 'created-petitions.json'), JSON.stringify(created, null, 2));
}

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
  return { id: 'CCU-LOGIN', vu, ...summarize(samples) };
}

async function scenarioPublicGet(id, route, vu) {
  const samples = await runParallel(vu, async () => {
    const r = await timed(async () => {
      const res = await fetch(BASE + route, { redirect: 'follow' });
      const text = await res.text();
      if (!String(res.url || '').includes(HOST)) {
        throw new Error(`E-02 lệch host ${res.url}`);
      }
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (res.status === 404) throw new Error('404');
      if (!text.length) throw new Error('body rỗng');
      const trimmed = text.trim();
      if (trimmed === 'Đang tải…' || trimmed === 'Đang tìm kiếm' || /^Loading$/i.test(trimmed)) {
        throw new Error('chuỗi chờ');
      }
      return { status: res.status, len: text.length };
    });
    return { ...r, len: r.ok ? r.result.len : null, detail: r.ok ? `HTTP ${r.result.status} len=${r.result.len}` : r.error };
  });
  return { id, vu, route, ...summarize(samples) };
}

async function scenarioLookup(vu, sampleCode, id = 'CCU-LOOKUP-CODE') {
  const samples = await runParallel(vu, async () => {
    const r = await timed(async () => {
      const page = await fetch(BASE + '/tra-cuu?code=' + encodeURIComponent(sampleCode || ''), { redirect: 'follow' });
      if (!String(page.url || '').includes(HOST)) throw new Error(`E-02 lệch host ${page.url}`);
      if (page.status >= 500) throw new Error(`tra-cuu ${page.status}`);
      const html = await page.text();
      if (!html.length) throw new Error('tra-cuu body rỗng');
      if (!sampleCode) throw new Error('thiếu mã hồ sơ');
      const api = await fetch(
        BASE + '/api/public/petitions/' + encodeURIComponent(sampleCode),
        { headers: { Accept: 'application/json' } },
      );
      const body = await api.text();
      if (api.status >= 500) throw new Error(`lookup api ${api.status}`);
      if (api.status !== 200) throw new Error(`lookup api ${api.status}`);
      if (!body.includes(sampleCode)) throw new Error('lookup không chứa mã hồ sơ');
      return { page: page.status, api: api.status, len: html.length + body.length, body };
    });
    return { ...r, len: r.ok ? r.result.len : null, detail: r.ok ? `page=${r.result.page} api=${r.result.api}` : r.error };
  });
  const summary = summarize(samples);
  summary.sampleCode = sampleCode || null;
  summary.lookupPath = '/api/public/petitions/{code}';
  return { id, vu, ...summary };
}

async function createOnePetition(c, idx, run) {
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
  const t = `${Date.now()}-${run}-${idx}`;
  const set = (name, v) => { if (name in payload) payload[name] = v; };
  set('Input.SenderFullName', `${MARK} User ${idx}`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-ccu-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} noi dung ccu ${t}`);
  set('Input.Proposal', `${MARK} kien nghi ccu ${t}`);
  set('Input.SourceNote', `${MARK} ccu-prod-5kb`);
  set('Input.ResultContent', '');
  const lv = fields['Input.HandlingLevel'];
  if (lv?.type === 'select') {
    const opt = lv.options.find((o) => String(o.value).toUpperCase() === 'TINH') || lv.options.find((o) => /tỉnh/i.test(o.text));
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
    const hint = body.replace(/\s+/g, ' ').slice(0, 140);
    throw new Error(`create fail status=${res.status} url=${String(res.finalUrl || '').slice(0, 120)} ${hint}`);
  }
  return { id: idMatch?.[1] || null, code: codeMatch?.[0] || null };
}

async function scenarioCreate(vu, run) {
  const samples = await runParallel(vu, async (i) => {
    const r = await timed(async () => {
      const c = new Client(`ccu-create-${run}-${i}`);
      const login = await c.login(USER, PASS);
      if (!login.ok) throw new Error(login.reason || 'login');
      const pet = await createOnePetition(c, i, run);
      remember(pet, run, 'CCU-CREATE');
      await c.logout().catch(() => {});
      return pet;
    });
    return { ...r, detail: r.ok ? `created ${r.result.code || r.result.id}` : r.error };
  });
  return { id: 'CCU-CREATE', vu, ...summarize(samples), codes: samples.filter((s) => s.ok).map((s) => s.result?.code).filter(Boolean) };
}

async function resolveIdByCode(c, code) {
  const list = await c.json('GET', '/api/app/petition?' + new URLSearchParams({
    AccessMode: 'Processing',
    Filter: code,
    IncludeDeleted: 'false',
    MaxResultCount: '20',
  }));
  const hit = (list.data?.items || []).find((p) => p.code === code || p.petitionId === code);
  return hit?.id || null;
}

async function seedLookupCode(run) {
  const c = new Client(`seed-${run}`);
  const login = await c.login(USER, PASS);
  if (!login.ok) throw new Error(login.reason || 'login seed');
  const pet = await createOnePetition(c, `seed-${run}`, run);
  remember(pet, run, 'SEED-LOOKUP');
  await c.logout().catch(() => {});
  if (!pet.code) throw new Error('seed không có mã hồ sơ');
  return pet.code;
}

async function softDelete(c, id) {
  const before = await c.json('GET', `/api/app/petition/${id}`);
  if (before.data?.isDeleted === true) return { ok: true, already: true };
  const res = await c.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn CCU prod` });
  const after = await c.json('GET', `/api/app/petition/${id}`);
  const isDeleted = after.status === 404 || after.data?.isDeleted === true;
  return { ok: (res.status === 204 || res.status === 200 || res.status === 404) && isDeleted, status: res.status };
}

async function listByFilter(c, includeDeleted) {
  const items = [];
  for (let skip = 0; skip < 2000; skip += 100) {
    const live = await c.json('GET', '/api/app/petition?' + new URLSearchParams({
      AccessMode: 'Processing',
      Filter: MARK,
      IncludeDeleted: includeDeleted ? 'true' : 'false',
      MaxResultCount: '100',
      SkipCount: String(skip),
    }));
    const page = live.data?.items || [];
    items.push(...page);
    if (page.length < 100) break;
  }
  return items.filter((p) =>
    String(p.senderDisplayName || '').includes(MARK) ||
    String(p.title || '').includes(MARK) ||
    String(p.content || '').includes(MARK) ||
    String(p.code || '').includes(MARK) ||
    String(p.senderFullName || '').includes(MARK),
  );
}

async function cleanupAll() {
  const c = new Client('ccu-cleanup');
  const login = await withRetry(() => c.login(USER, PASS), 6, 3000);
  if (!login.ok) return { status: 'CLEANUP_FAILED', reason: login.reason, left: created.map((p) => p.code || p.id) };

  const results = [];
  for (const p of created) {
    let id = p.id;
    if (!id && p.code) id = await resolveIdByCode(c, p.code);
    if (!id) {
      results.push({ code: p.code, ok: false, reason: 'no id' });
      continue;
    }
    p.id = id;
    results.push({ code: p.code, id, ...(await softDelete(c, id)) });
  }

  const leftovers = await listByFilter(c, false);
  for (const p of leftovers) {
    results.push({ code: p.code, id: p.id, sweeper: true, ...(await softDelete(c, p.id)) });
  }
  const leftLive = await listByFilter(c, false);
  const deletedView = await listByFilter(c, true);
  const createdStillLive = [];
  for (const p of created) {
    if (!p.id) continue;
    const after = await c.json('GET', `/api/app/petition/${p.id}`);
    if (!(after.status === 404 || after.data?.isDeleted === true)) createdStillLive.push(p.code || p.id);
  }
  await c.logout().catch(() => {});
  const left = [...new Set([...leftLive.map((p) => p.code || p.id), ...createdStillLive])];
  return {
    status: left.length ? 'CLEANUP_FAILED' : 'CLEANUP_OK',
    deleted: results.filter((r) => r.ok).length,
    failed: results.filter((r) => r.ok === false).length,
    left,
    deletedVisibleWhenIncluded: deletedView.length,
    results,
  };
}

function averagesOf(runRows) {
  const ids = [...new Set(runRows.flatMap((r) => r.scenarios.map((s) => s.id)))];
  return ids.map((id) => {
    const rows = runRows.map((r) => r.scenarios.find((s) => s.id === id)).filter(Boolean);
    return {
      id,
      runs: rows.length,
      ok: average(rows.map((s) => s.ok)),
      error: average(rows.map((s) => s.error)),
      errorRate: average(rows.map((s) => s.errorRate)),
      p50: average(rows.map((s) => s.p50)),
      p95: average(rows.map((s) => s.p95)),
      max: average(rows.map((s) => s.max)),
      perRun: rows.map((s) => ({ ok: s.ok, error: s.error, errorRate: s.errorRate, p50: s.p50, p95: s.p95, max: s.max, blocked: s.blocked || null })),
    };
  });
}

function writeReport(cleanup, averages) {
  const md = [];
  md.push('# BATCH-REPORT — CCU prod, 5 kịch bản, trung bình 3 lần');
  md.push('');
  md.push('## Dấu vân tay môi trường');
  md.push('');
  md.push(`- URL đã bắn vào: \`${BASE}\``);
  md.push(`- URL dự kiến: \`${EXPECTED}\``);
  md.push('- Commit / phiên bản: không đọc được từ trang công khai');
  md.push(`- Thời điểm: ${fingerprint.startedAt} → ${new Date().toISOString()}`);
  md.push('- Tài khoản: alias `admin_prod`');
  md.push(`- VU: **${VU}** cho mọi kịch bản`);
  md.push(`- Số lần chạy: **${RUNS}**, kết quả lấy trung bình cộng`);
  md.push(`- Prefix: \`${MARK}\``);
  md.push(`- Cleanup: **${cleanup.status}**`);
  md.push('- Chấm: **OBSERVATION** — chưa có SLA khách, không chấm đạt/không đạt');
  md.push('- Kịch bản: CCU-LOGIN · CCU-HOME · CCU-LOOKUP-CODE · CCU-NEWS · CCU-CREATE');
  md.push('');
  md.push('## Trung bình các lần');
  md.push('');
  md.push('| Scenario | Lần | OK TB | Err TB | Err% TB | p50 TB ms | p95 TB ms | max TB ms |');
  md.push('|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const a of averages) {
    md.push(`| ${a.id} | ${a.runs} | ${a.ok ?? '—'} | ${a.error ?? '—'} | ${a.errorRate == null ? '—' : (a.errorRate * 100).toFixed(1) + '%'} | ${a.p50 ?? '—'} | ${a.p95 ?? '—'} | ${a.max ?? '—'} |`);
  }
  md.push('');
  md.push('## Từng lần chạy');
  md.push('');
  md.push('| Lần | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |');
  md.push('|---:|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const r of runs) {
    for (const s of r.scenarios) {
      if (s.blocked) {
        md.push(`| ${r.run} | ${s.id} | — | — | — | — | — | — | BLOCKED: ${s.blocked} |`);
        continue;
      }
      md.push(`| ${r.run} | ${s.id} | ${s.n} | ${s.ok} | ${s.error} | ${(s.errorRate * 100).toFixed(1)}% | ${s.p50 ?? '—'} | ${s.p95 ?? '—'} | ${s.max ?? '—'} |`);
    }
  }
  md.push('');
  md.push('## Mẫu lỗi');
  md.push('');
  let anyKind = false;
  for (const r of runs) {
    for (const s of r.scenarios) {
      if (!s.errorKinds || !Object.keys(s.errorKinds).length) continue;
      anyKind = true;
      md.push(`- Lần ${r.run} ${s.id}: ${Object.entries(s.errorKinds).map(([k, n]) => `${n} × ${k}`).join('; ')}`);
    }
  }
  if (!anyKind) md.push('_Không có lỗi._');
  md.push('');
  md.push('## Dọn dẹp');
  md.push('');
  md.push(`- Hồ sơ đã ghi nhận: **${created.length}**`);
  md.push(`- Đã xác nhận xóa mềm: **${cleanup.deleted ?? 0}**`);
  md.push(`- Còn trên danh sách sống: **${(cleanup.left || []).length}** ${(cleanup.left || []).join(', ')}`);
  md.push(`- Số dòng tiền tố còn thấy khi gồm hồ sơ đã xóa: **${cleanup.deletedVisibleWhenIncluded ?? '—'}**`);
  md.push(`- Trạng thái: **${cleanup.status}**`);
  md.push('');
  md.push('## Ghi chú');
  md.push('');
  if (!notes.length) md.push('_Không có._');
  else [...new Set(notes)].forEach((n) => md.push(`- ${n}`));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ fingerprint, runs, averages, created, notes, cleanup }, null, 2));
  console.log(`\n→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
  console.log(`Cleanup: ${cleanup.status}`);
  if (cleanup.status === 'CLEANUP_FAILED') process.exitCode = 2;
}

selfTest();
fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));
console.log(`CCU prod ${BASE} · dự kiến ${EXPECTED} · ${VU} VU · ${RUNS} lần · mark ${MARK}`);
console.log('self-test đạt');

let cleanup = { status: 'CLEANUP_FAILED', left: [] };
try {
  const probe = await withRetry(async () => {
    const res = await fetch(BASE + '/', { redirect: 'follow' });
    if (!String(res.url || '').includes(HOST)) {
      throw new Error(`E-02 target thực tế ${res.url}`);
    }
    if (res.status < 200 || res.status >= 400) throw new Error(`cổng môi trường HTTP ${res.status}`);
    const text = await res.text();
    if (!text.length) throw new Error('trang chủ rỗng');
    return { status: res.status, url: res.url, len: text.length };
  }, 6, 4000);
  console.log(`✓ cổng môi trường HTTP ${probe.status} ${probe.url} len=${probe.len}`);
  fingerprint.actualUrl = probe.url;

  const traCuu = await fetch(BASE + '/tra-cuu', { redirect: 'follow' });
  const traHtml = await traCuu.text();
  const lookupMatch = traHtml.match(/lookupUrl:\s*"([^"]+)"/);
  fingerprint.lookupUrlOnPage = lookupMatch ? lookupMatch[1] : null;
  fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));
  if (lookupMatch && !String(lookupMatch[1]).includes('/api/public/petitions')) {
    throw new Error(`đường tra cứu trên /tra-cuu là ${lookupMatch[1]}, khác /api/public/petitions/`);
  }
  console.log(`✓ /tra-cuu HTTP ${traCuu.status} lookupUrl=${fingerprint.lookupUrlOnPage || 'không thấy khai báo'}`);

  await withRetry(async () => {
    const c = new Client('warmup');
    const L = await c.login(USER, PASS);
    if (!L.ok) throw new Error(L.reason || 'login fail');
    const page = await c.get('/admin/Petitions/CreateManual');
    if (isDenied(page)) throw new Error(`canary CreateManual denied ${page.status}`);
    const html = await page.text();
    if (!extractToken(html)) throw new Error('canary CreateManual không có antiforgery');
    await c.logout();
  }, 6, 4000);
  console.log('✓ warmup login + mở CreateManual');

  if (CANARY_ONLY) {
    const c = new Client('canary-create');
    const L = await c.login(USER, PASS);
    if (!L.ok) throw new Error(L.reason || 'canary login');
    const pet = await createOnePetition(c, 'canary', 0);
    remember(pet, 0, 'CANARY');
    const lookup = await fetch(BASE + '/api/public/petitions/' + encodeURIComponent(pet.code || ''), {
      headers: { Accept: 'application/json' },
    });
    const lookupBody = await lookup.text();
    if (lookup.status !== 200 || !(pet.code && lookupBody.includes(pet.code))) {
      throw new Error(`canary tra cứu HTTP ${lookup.status} không chứa mã`);
    }
    console.log(`✓ canary tra cứu HTTP ${lookup.status} ${pet.code}`);
    await c.logout().catch(() => {});
    console.log(`✓ canary tạo hồ sơ ${pet.code || pet.id}`);
    notes.push(`Canary tạo hồ sơ ${pet.code || pet.id}`);
    notes.push(`Canary tra cứu HTTP ${lookup.status}`);
    runs.push({
      run: 0,
      scenarios: [{ id: 'CANARY-CREATE', n: 1, ok: 1, error: 0, errorRate: 0, p50: null, p95: null, max: null }],
      at: new Date().toISOString(),
    });
  } else {
    if (REMEASURE) {
      notes.push('Đo lại CCU-HOME và CCU-LOOKUP-CODE sau khi lượt đầu bị INVALIDATED.');
    }
    for (let run = 1; run <= RUNS; run++) {
      console.log(`\n=== LẦN ${run}/${RUNS} · ${VU} VU ===`);
      const scenarios = [];

      if (!REMEASURE) {
        console.log(`→ CCU-LOGIN ×${VU}`);
        scenarios.push(await scenarioLogin(VU));
        await sleep(1500);
      }

      console.log(`→ CCU-HOME ×${VU}`);
      scenarios.push(await scenarioPublicGet('CCU-HOME', '/', VU));
      await sleep(1000);

      let sampleCode = null;
      try {
        sampleCode = await seedLookupCode(run);
        console.log(`→ seed tra cứu ${sampleCode}`);
      } catch (e) {
        scenarios.push({
          id: 'CCU-LOOKUP-CODE',
          vu: VU,
          blocked: String(e.message || e),
          n: 0, ok: 0, error: 0, errorRate: 0, p50: null, p95: null, max: null,
        });
      }
      if (sampleCode) {
        console.log(`→ CCU-LOOKUP-CODE ×${VU}`);
        scenarios.push(await scenarioLookup(VU, sampleCode, 'CCU-LOOKUP-CODE'));
      }
      await sleep(1000);

      if (!REMEASURE) {
        console.log(`→ CCU-NEWS ×${VU}`);
        scenarios.push(await scenarioPublicGet('CCU-NEWS', '/tin-tuc', VU));
        await sleep(1000);

        console.log(`→ CCU-CREATE ×${VU}`);
        scenarios.push(await scenarioCreate(VU, run));
        await sleep(2000);
      }

      const prev = runs[runs.length - 1];
      if (prev) {
        const a = JSON.stringify(prev.scenarios.map((s) => [s.id, s.ok, s.p50, s.p95, s.max]));
        const b = JSON.stringify(scenarios.map((s) => [s.id, s.ok, s.p50, s.p95, s.max]));
        if (a === b) notes.push(`Lần ${run} trùng từng số với lần trước — cần xem lại phép đo`);
      }

      runs.push({ run, scenarios, at: new Date().toISOString() });
      fs.writeFileSync(path.join(EV, `run-${run}.json`), JSON.stringify(scenarios, null, 2));
      for (const s of scenarios) {
        if (s.blocked) console.log(`  ${s.id}: BLOCKED ${s.blocked}`);
        else console.log(`  ${s.id}: ok=${s.ok}/${s.n} err%=${(s.errorRate * 100).toFixed(1)} p50=${s.p50} p95=${s.p95} max=${s.max}`);
      }

      console.log(`→ dọn sau lần ${run}`);
      const mid = await cleanupAll();
      fs.writeFileSync(path.join(EV, `cleanup-run-${run}.json`), JSON.stringify(mid, null, 2));
      console.log(`  ${mid.status} deleted≈${mid.deleted} left=${(mid.left || []).length}`);
      if (mid.status !== 'CLEANUP_OK') notes.push(`Dọn sau lần ${run}: ${mid.status}`);
      await sleep(3000);
    }
  }
} catch (e) {
  notes.push(`Dừng giữa chừng: ${String(e.message || e)}`);
  console.error(e);
  process.exitCode = 1;
} finally {
  console.log('\n=== CLEANUP CUỐI ===');
  cleanup = await cleanupAll().catch((e) => ({ status: 'CLEANUP_FAILED', reason: String(e.message || e), left: created.map((p) => p.code || p.id), deleted: 0 }));
  fs.writeFileSync(path.join(EV, 'cleanup.json'), JSON.stringify(cleanup, null, 2));
  console.log(cleanup.status, `deleted≈${cleanup.deleted} left=${(cleanup.left || []).length}`);
  writeReport(cleanup, averagesOf(runs));
}
