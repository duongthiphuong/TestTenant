/**
 * Smoke prod HTTP-first (fallback khi Chromium timeout) — 2026-12-10
 * Evidence: HTML snippet + status + finalUrl (E-03). Thử Playwright ảnh nếu mạng cho phép.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TARGET = 'https://langnghedannoi.caobang.gov.vn';
const BASE = TARGET.replace(/\/+$/, '');
const EXPECTED = (process.env.MTTQ_TARGET_DU_KIEN || TARGET).replace(/\/+$/, '');
const MARK = 'QA-AUTOTEST-PROD-';
const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
const ALLOW = process.env.MTTQ_ALLOW_CREATE === '1';

if (!PASS) {
  console.error('BLOCKED: thiếu MTTQ_ADMIN_PASS');
  process.exit(1);
}
if (BASE !== EXPECTED) {
  console.error(`E-02 lệch: ${BASE} ≠ ${EXPECTED}`);
  process.exit(1);
}

process.env.MTTQ_BASE_URL = BASE;
const { Client, parseForm, extractToken, isDenied } = require('../lib/client');

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.resolve(__dirname, `../../results/lang-nghe-prod/${stamp}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const results = [];
const created = [];
const notes = [];
const fingerprint = {
  url: BASE,
  startedAt: new Date().toISOString(),
  accountAlias: 'admin_prod',
  mark: MARK,
  mode: 'http-first',
};

function record(id, status, detail, evidence) {
  results.push({ id, status, detail, evidence });
  console.log(`[${status}] ${id} — ${detail}`);
}

function saveHtml(name, html, meta = {}) {
  const p = path.join(EV, `${name}.html`);
  const head = `<!-- ${JSON.stringify(meta)} -->\n`;
  fs.writeFileSync(p, head + (html || ''), 'utf8');
  return path.relative(OUT, p).replace(/\\/g, '/');
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function withRetry(fn, tries = 4, delay = 3000) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      console.warn(`  retry ${i}/${tries}: ${e.message || e}`);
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

function plain(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

async function createManualPetition(c) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { ok: false, reason: `denied ${page.status}` };
  const html = await page.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  if (!token) return { ok: false, reason: 'no antiforgery' };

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
  const t = Date.now();
  const set = (name, v) => {
    if (name in payload) payload[name] = v;
  };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-prod-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi kiem thu`);
  set('Input.Content', `${MARK} noi dung kiem thu ${t} — ho so QA, vui long bo qua.`);
  set('Input.Proposal', `${MARK} kien nghi kiem thu ${t}`);
  set('Input.SourceNote', `${MARK} smoke-prod-http-20261210`);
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

  const { BASE: clientBase } = require('../lib/client');
  const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
    Referer: `${clientBase}/admin/Petitions/CreateManual`,
  });
  const body = await res.text();
  const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
  const codeMatch = body.match(/KN-\d{8}-[A-F0-9]+/) || plain(body).match(/KN-\d{8}-[A-F0-9]+/);
  if (res.status < 400 && (idMatch || codeMatch)) {
    return { ok: true, id: idMatch?.[1] || null, code: codeMatch?.[0] || null, url: res.finalUrl, html: body };
  }
  return {
    ok: false,
    reason: `status ${res.status} url=${res.finalUrl} plain=${plain(body).slice(0, 300)}`,
    html: body,
  };
}

async function softDelete(c, id) {
  const before = await c.json('GET', `/api/app/petition/${id}`);
  if (before.data?.isDeleted === true) return { ok: true, already: true };
  const res = await c.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: `${MARK} dọn dữ liệu kiểm thử smoke-prod`,
  });
  const after = await c.json('GET', `/api/app/petition/${id}`);
  const isDeleted = after.status === 404 || after.data?.isDeleted === true;
  return { ok: (res.status === 204 || res.status === 200) && isDeleted, status: res.status, isDeleted, after };
}

async function listByFilter(c, filter, includeDeleted) {
  return c.json(
    'GET',
    '/api/app/petition?' +
      new URLSearchParams({
        AccessMode: 'Processing',
        Filter: filter,
        IncludeDeleted: includeDeleted ? 'true' : 'false',
        MaxResultCount: '100',
        Sorting: 'CreationTime DESC',
      }),
  );
}

function writeReport(cleanupStatus) {
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const md = [];
  md.push('# BATCH-REPORT — Smoke prod Lắng nghe dân nói');
  md.push('');
  md.push('## Dấu vân tay môi trường (E-02)');
  md.push('');
  md.push('| | |');
  md.push('|---|---|');
  md.push(`| **URL** | \`${BASE}\` |`);
  md.push(`| **Thời điểm** | ${fingerprint.startedAt} → ${new Date().toISOString()} |`);
  md.push('| **Tài khoản** | alias `admin_prod` |');
  md.push(`| **Prefix** | \`${MARK}\` |`);
  md.push(`| **Mode** | HTTP-first (Playwright timeout mạng) |`);
  md.push(`| **Cleanup** | **${cleanupStatus}** |`);
  md.push('');
  md.push('## Tóm tắt');
  md.push('');
  md.push(`PASS **${pass}** · FAIL **${fail}** · BLOCKED **${blocked}** · Tổng ${results.length}`);
  md.push('');
  md.push('## Kết quả từng mục');
  md.push('');
  md.push('| Mã | TT | Chi tiết | Evidence |');
  md.push('|---|---|---|---|');
  for (const r of results) {
    md.push(
      `| ${r.id} | ${r.status} | ${r.detail.replace(/\|/g, '/')} | ${r.evidence ? `[file](${r.evidence})` : '—'} |`,
    );
  }
  md.push('');
  md.push('## Dữ liệu test đã tạo – dọn');
  md.push('');
  if (!created.length) md.push('_Không tạo hồ sơ._');
  else {
    md.push('| Mã HS | Id | Trạng thái dọn |');
    md.push('|---|---|---|');
    for (const p of created) md.push(`| ${p.code || '—'} | \`${p.id || '—'}\` | ${cleanupStatus} |`);
  }
  md.push('');
  md.push('## Ghi chú');
  md.push('');
  if (!notes.length) md.push('_Không có._');
  else notes.forEach((n) => md.push(`- ${n}`));
  md.push('');
  md.push('## Phạm vi');
  md.push('');
  md.push('- Theo `docs/ke-hoach-test-prod-lang-nghe-20261210.md`');
  md.push('- Không lane security · không xuất bản WorkflowConfig');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'results.json'),
    JSON.stringify({ fingerprint, results, created, notes, cleanupStatus }, null, 2),
  );
  fs.writeFileSync(path.join(OUT, 'created-petitions.json'), JSON.stringify(created, null, 2));
  console.log(`\n→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
  console.log(`Cleanup: ${cleanupStatus}`);
  if (cleanupStatus === 'CLEANUP_FAILED') process.exitCode = 2;
}

(async () => {
  fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));

  const c = new Client('admin_prod');
  const login = await withRetry(() => c.login(USER, PASS));
  if (!login.ok) {
    record('P0-LOGIN-HTTP', 'BLOCKED', `Login fail: ${login.reason}`, null);
    writeReport('CLEANUP_N/A');
    process.exit(1);
  }
  record('P0-LOGIN-HTTP', 'PASS', `Login OK user=${USER}`, null);
  record('P0-HOST', 'PASS', `TARGET=${BASE}`, null);

  // anonymous fetch for public pages
  async function anonGet(route) {
    const url = BASE + route;
    const res = await fetch(url, { redirect: 'follow' });
    const html = await res.text();
    return { status: res.status, url: res.url, html };
  }

  const publicRoutes = [
    ['P1-HOME', '/'],
    ['P1-GUI', '/gui-phan-anh'],
    ['P1-TRA-CUU', '/tra-cuu'],
    ['P1-TIN', '/tin-tuc'],
    ['P1-HD', '/huong-dan'],
  ];
  for (const [id, route] of publicRoutes) {
    try {
      const g = await withRetry(() => anonGet(route));
      const text = plain(g.html);
      const ev = saveHtml(id, g.html, { status: g.status, url: g.url });
      const notFound = g.status === 404 || /không tìm thấy|404/i.test(text);
      const stuckHome =
        id === 'P1-HOME' &&
        /Đang tải/i.test(text) &&
        !/Tổng kiến nghị|kiến nghị|lĩnh vực/i.test(text.replace(/Đang tải[^\n]*/gi, ''));
      // SPA may show "Đang tải" in static HTML before JS — only FAIL if body almost empty of stats labels
      if (notFound) record(id, 'FAIL', `404 status=${g.status} url=${g.url}`, ev);
      else if (stuckHome && text.length < 200) record(id, 'FAIL', 'Trang chủ gần trống / kẹt tải', ev);
      else record(id, 'PASS', `HTTP ${g.status} url=${g.url} len=${text.length}`, ev);
    } catch (e) {
      record(id, 'BLOCKED', String(e.message || e), null);
    }
  }

  const adminRoutes = [
    ['P1-ADMIN-HOME', '/admin/Home'],
    ['P1-PETITIONS', '/admin/Petitions'],
    ['P1-CREATE-OPEN', '/admin/Petitions/CreateManual'],
    ['P1-ROLES', '/admin/Identity/Roles'],
    ['P1-USERS', '/admin/Identity/Users'],
    ['P1-WFC', '/admin/WorkflowConfig'],
    ['P1-REPORTS', '/admin/Reports'],
  ];
  for (const [id, route] of adminRoutes) {
    try {
      const res = await withRetry(() => c.get(route));
      const html = await res.text();
      const denied = isDenied(res) || /AccessDenied|Từ chối truy cập/i.test(html + (res.finalUrl || ''));
      const ev = saveHtml(id, html, { status: res.status, url: res.finalUrl });
      if (denied) record(id, 'FAIL', `Denied status=${res.status} url=${res.finalUrl}`, ev);
      else record(id, 'PASS', `HTTP ${res.status} url=${res.finalUrl}`, ev);
    } catch (e) {
      record(id, 'BLOCKED', String(e.message || e), null);
    }
  }

  // logout/login cycle via HTTP
  await c.logout();
  const login2 = await withRetry(() => c.login(USER, PASS));
  record(
    'P0-RELOGIN',
    login2.ok ? 'PASS' : 'FAIL',
    login2.ok ? 'Logout rồi login lại OK' : `Relogin fail: ${login2.reason}`,
    null,
  );

  let cleanupStatus = 'CLEANUP_N/A';

  if (!ALLOW) {
    record('P1-CREATE', 'BLOCKED', 'MTTQ_ALLOW_CREATE≠1', null);
  } else {
    const createdRec = await withRetry(() => createManualPetition(c), 3, 4000);
    const ev = saveHtml('P1-CREATE', createdRec.html || '', { ok: createdRec.ok, code: createdRec.code });
    if (!createdRec.ok) {
      record('P1-CREATE', 'FAIL', createdRec.reason, ev);
    } else {
      created.push({
        id: createdRec.id,
        code: createdRec.code,
        prefix: MARK,
        createdAt: new Date().toISOString(),
        url: createdRec.url,
      });
      // mirror for cleanup.js
      const mirrorDir = path.resolve(__dirname, '../phanquyen/results');
      fs.mkdirSync(mirrorDir, { recursive: true });
      const mirrorFile = path.join(mirrorDir, 'created-petitions.json');
      let all = [];
      if (fs.existsSync(mirrorFile)) {
        try {
          all = JSON.parse(fs.readFileSync(mirrorFile, 'utf8'));
        } catch {
          all = [];
        }
      }
      all.push(...created);
      fs.writeFileSync(mirrorFile, JSON.stringify(all, null, 2));

      record('P1-CREATE', 'PASS', `Tạo ${createdRec.code} id=${createdRec.id}`, ev);

      if (createdRec.id) {
        const detail = await withRetry(() => c.get(`/admin/Petitions/Detail/${createdRec.id}`));
        const dhtml = await detail.text();
        const evD = saveHtml('P1-DETAIL', dhtml, { status: detail.status, url: detail.finalUrl });
        const denied = isDenied(detail);
        record(
          'P1-DETAIL',
          denied ? 'FAIL' : 'PASS',
          denied ? `Không mở Detail` : `Detail OK ${detail.finalUrl}`,
          evD,
        );

        const api = await c.json('GET', `/api/app/petition/${createdRec.id}`);
        fs.writeFileSync(path.join(EV, 'P1-API-DETAIL.json'), JSON.stringify(api, null, 2));
        record(
          'P1-API-DETAIL',
          api.status === 200 ? 'PASS' : 'FAIL',
          `GET petition ${api.status} code=${api.data?.code || createdRec.code}`,
          'evidence/P1-API-DETAIL.json',
        );

        const list = await listByFilter(c, createdRec.code || MARK, false);
        fs.writeFileSync(path.join(EV, 'P1-LIST-FILTER.json'), JSON.stringify(list, null, 2));
        const items = list.data?.items || [];
        const found = items.some((p) => p.id === createdRec.id || p.code === createdRec.code);
        record(
          'P1-LIST-FILTER',
          found ? 'PASS' : 'FAIL',
          found ? `Filter thấy HS` : `Filter không thấy (total=${list.data?.totalCount})`,
          'evidence/P1-LIST-FILTER.json',
        );

        notes.push(
          'Không tự chuyển bước trên prod bằng admin (tránh lệch holder). Case P1-ADVANCE quan sát = BLOCKED ACCOUNT/ROLE nếu không có tài khoản Ban/MTTQ.',
        );
        record(
          'P1-ADVANCE',
          'BLOCKED',
          'Chỉ có admin_prod — không chuyển 1 bước trên prod (an toàn holder)',
          null,
        );
      }

      // cleanup
      if (!createdRec.id) {
        cleanupStatus = 'CLEANUP_FAILED';
        record('P3-CLEANUP', 'FAIL', 'Thiếu id — không soft-delete API', null);
      } else {
        const del = await softDelete(c, createdRec.id);
        const live = await listByFilter(c, createdRec.code || MARK, false);
        const liveHit = (live.data?.items || []).filter(
          (p) =>
            p.id === createdRec.id ||
            String(p.senderDisplayName || '').startsWith(MARK) ||
            String(p.title || '').startsWith(MARK),
        );
        const deleted = await listByFilter(c, createdRec.code || MARK, true);
        fs.writeFileSync(
          path.join(EV, 'P3-CLEANUP.json'),
          JSON.stringify({ del, live: live.data, deleted: deleted.data }, null, 2),
        );
        if (!del.ok || liveHit.length > 0) {
          cleanupStatus = 'CLEANUP_FAILED';
          record(
            'P3-CLEANUP',
            'FAIL',
            `del.ok=${del.ok} stillLive=${liveHit.length}`,
            'evidence/P3-CLEANUP.json',
          );
        } else {
          cleanupStatus = 'CLEANUP_OK';
          record(
            'P3-CLEANUP',
            'PASS',
            `soft-delete OK · list sống=0 · includeDeleted total≈${deleted.data?.totalCount}`,
            'evidence/P3-CLEANUP.json',
          );
        }

        // sweeper mark
        const sweep = await listByFilter(c, MARK, false);
        const leftovers = (sweep.data?.items || []).filter(
          (p) =>
            String(p.senderDisplayName || '').startsWith(MARK) || String(p.title || '').startsWith(MARK),
        );
        for (const p of leftovers) {
          if (p.id === createdRec.id) continue;
          const d = await softDelete(c, p.id);
          notes.push(`Sweeper ${p.code || p.id}: ok=${d.ok}`);
        }
        const sweep2 = await listByFilter(c, MARK, false);
        const left2 = (sweep2.data?.items || []).filter(
          (p) =>
            String(p.senderDisplayName || '').startsWith(MARK) || String(p.title || '').startsWith(MARK),
        );
        if (left2.length) {
          cleanupStatus = 'CLEANUP_FAILED';
          record('P3-SWEEPER', 'FAIL', `Còn sót ${left2.map((p) => p.code || p.id).join(',')}`, null);
        } else {
          record('P3-SWEEPER', 'PASS', 'Không còn HS sống prefix QA-AUTOTEST-PROD-', null);
        }
      }
    }
  }

  // try optional playwright screenshots (non-fatal)
  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    page.setDefaultTimeout(20000);
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(2000);
    const shot = path.join(EV, 'P2-RESP-HOME.png');
    await page.screenshot({ path: shot, fullPage: true });
    record('P2-RESP-HOME', 'PASS', 'Screenshot trang chủ (Playwright)', 'evidence/P2-RESP-HOME.png');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(EV, 'P2-RESP-390.png'), fullPage: true });
    record('P2-RESP-390', 'PASS', 'Screenshot mobile 390', 'evidence/P2-RESP-390.png');
    await browser.close();
  } catch (e) {
    notes.push(`Playwright screenshot bỏ qua (mạng): ${e.message || e}`);
    record('P2-RESP', 'BLOCKED', `Không chụp được ảnh UI: ${e.message || e}`, null);
  }

  await c.logout();
  record('P0-LOGOUT', 'PASS', 'HTTP logout', null);

  writeReport(cleanupStatus);
})().catch((e) => {
  console.error(e);
  writeReport('CLEANUP_FAILED');
  process.exit(1);
});
