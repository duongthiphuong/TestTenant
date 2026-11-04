/**
 * Monkey supplementary cases — tạo data QA-AUTOTEST-MONKEY-* + thực thi MK-01…06 (headless).
 * Dọn HS sau batch (DELETE API). Không commit credential.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = '2026-11-03-monkey-cases-2';
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, parseForm, extractToken, BASE, isDenied } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const STAMP = Date.now();
const MARK = `QA-AUTOTEST-MONKEY-${STAMP}`;
const WARD = 'Xã Đình Phong';

// STT 18 / QT_XA B1 = Ban tỉnh (không còn Ban xã). Q-MTTQ-181 còn mở về vai Ban xã.
const USERS = {
  ban: 'QA-AUTOTEST-ban-tinh',
  mttq: 'QA-AT-mttq-xa-a',
  dan: 'QA-AUTOTEST-dan-A',
};

function pageOk(finalUrl, body = '') {
  const u = finalUrl || '';
  if (/AccessDenied|\/Account\/Login|httpStatusCode=404|Từ chối truy cập/i.test(u + '\n' + body)) return false;
  return true;
}

const fingerprint = {
  at: new Date().toISOString(),
  base: BASE,
  mark: MARK,
  ward: WARD,
  accounts: Object.values(USERS).map((u) => u),
};

const cases = {};
function set(id, status, note, evidence = []) {
  cases[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${note}`);
}

async function shot(page, name) {
  const rel = `evidence/${name}.png`;
  await page.screenshot({ path: path.join(OUT, rel), fullPage: true }).catch(() => {});
  return rel;
}

async function loginPage(page, user, pass) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(1200);
}

async function createHsXa() {
  const c = new Client('mk-seed');
  const login = await c.login('admin', ADMIN_PASS);
  if (!login.ok) throw new Error(`admin login fail: ${login.reason}`);

  const pg = await c.get('/admin/Petitions/CreateManual');
  const html = await pg.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type !== 'select' || payload[name]) continue;
    const opt = f.options.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim()));
    if (opt) payload[name] = opt.value;
  }

  const lv = fields['Input.HandlingLevel'];
  const xaOpt = lv?.options?.find((o) => o.value?.toUpperCase() === 'XA') || lv?.options?.find((o) => /xã|phường/i.test(o.text));
  if (xaOpt) payload['Input.HandlingLevel'] = xaOpt.value;

  const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
  if (sit) payload['Input.SituationStatus'] = sit.value;

  const wd = fields['Input.AreaWardId'];
  const wardOpt = wd?.options?.find((o) => o.text.trim().toLowerCase() === WARD.toLowerCase())
    || wd?.options?.find((o) => o.text.toLowerCase().includes(WARD.toLowerCase()));
  if (wardOpt) payload['Input.AreaWardId'] = wardOpt.value;

  const aud = fields['Input.CitizenAudienceIds']?.options?.find((o) => o.value && !/chọn/i.test(o.text));

  payload['Input.SenderFullName'] = `${MARK} Sender`;
  payload['Input.SenderPhone'] = '0900123456';
  payload['Input.SenderEmail'] = `monkey-${STAMP}@example.com`;
  payload['Input.SenderAddress'] = MARK;
  payload['Input.Content'] = `${MARK} nội dung monkey case — xã ${WARD}`;
  payload['Input.Proposal'] = MARK;
  payload['Input.SourceNote'] = MARK;
  payload['Input.InternalNote'] = MARK;
  payload.__RequestVerificationToken = token;

  const fd = new FormData();
  for (const [k, v] of Object.entries(payload)) {
    if (k === 'Input.CitizenAudienceIds') continue;
    fd.append(k, v ?? '');
  }
  if (aud?.value) fd.append('Input.CitizenAudienceIds', aud.value);

  const res = await c.request('/admin/Petitions/CreateManual', {
    method: 'POST',
    headers: { Referer: `${BASE}/admin/Petitions/CreateManual` },
    body: fd,
  });
  const body = await res.text();
  const id = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i)?.[1];
  const code = body.replace(/<[^>]+>/g, ' ').match(/KN-\d{8}-[A-Z0-9]+/)?.[0];
  return { id, code, status: res.status, ward: wardOpt?.text || null, c };
}

async function apiPetitionTotal(client, filter = '') {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    sorting: 'CreationTime DESC',
    skipCount: '0',
    maxResultCount: '50',
  });
  if (filter) q.set('filter', filter);
  const r = await client.json('GET', `/api/app/petition?${q}`);
  const total = r.data?.totalCount ?? r.data?.total ?? null;
  const items = r.data?.items || [];
  return { status: r.status, total, items };
}

async function cleanupHs(c, id, code, mark) {
  if (!id) return { ok: false, reason: 'no id' };
  // UAT hiện DELETE hard thường 404 — dọn bằng soft-delete (đo 2026-11-02 L-13/L-15)
  let del = await c.json('DELETE', `/api/app/petition/${id}`);
  let method = 'DELETE';
  if (!(del.status === 204 || del.status === 200)) {
    del = await c.json('POST', `/api/app/petition/${id}/soft-delete`, {
      reason: `${mark || 'QA-AUTOTEST-MONKEY'} dọn monkey`,
    });
    method = 'soft-delete';
  }
  const delOk = del.status === 204 || del.status === 200;

  // D-02: đọc lại — list thường không còn; nếu có cờ đã xóa thì kiểm includeDeleted
  const again = await apiPetitionTotal(c, code || mark || '');
  const stillInActive = (again.items || []).some(
    (it) => it.id === id || it.code === code || (it.content || '').includes(mark || '___'),
  );
  let inDeleted = null;
  let isDeletedFlag = null;
  try {
    const one = await c.json('GET', `/api/app/petition/${id}`);
    isDeletedFlag = one.data?.isDeleted ?? null;
  } catch {
    isDeletedFlag = null;
  }
  try {
    const q = new URLSearchParams({
      accessMode: 'Processing',
      includeDeleted: 'true',
      filter: code || mark || '',
      skipCount: '0',
      maxResultCount: '20',
    });
    const r = await c.json('GET', `/api/app/petition?${q}`);
    inDeleted = (r.data?.items || []).some((it) => it.id === id || it.code === code);
  } catch {
    inDeleted = null;
  }

  const ok = delOk && !stillInActive;
  return {
    ok,
    status: del.status,
    method,
    code,
    stillInActive,
    inDeletedList: inDeleted,
    isDeleted: isDeletedFlag,
    verified: !stillInActive,
  };
}

// ── MK-01 Tra cứu fuzz ──
const TRA_CUU_PAYLOADS = [
  { label: 'empty', value: '' },
  { label: 'invalid', value: 'QA-AUTOTEST-MONKEY-KHONG-TON-TAI' },
  { label: 'long', value: 'A'.repeat(280) },
  { label: 'script', value: '<script>alert(1)</script>' },
  { label: 'emoji', value: '😀🐒' + 'Ạ'.repeat(40) },
];

async function runMk01(page) {
  const rows = [];
  for (const p of TRA_CUU_PAYLOADS) {
    await page.goto(`${BASE}/tra-cuu`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const inp = page.locator('input[type="text"], input:not([type="hidden"])').first();
    await inp.fill(p.value).catch(() => {});
    await page.getByRole('button', { name: /tra cứu/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const body = await page.locator('body').innerText();
    const crash = /500|Internal Server Error|StackTrace|NullReference|Object reference/i.test(body);
    const serverErr = /đã xảy ra lỗi|something went wrong/i.test(body);
    rows.push({ ...p, url: page.url(), crash, serverErr, snippet: body.slice(0, 120) });
  }
  const ev = await shot(page, 'LN_243-tra-cuu-last');
  const bad = rows.filter((r) => r.crash || r.serverErr);
  if (bad.length) {
    set('LN_243', 'FAIL', `Tra cứu fuzz: ${bad.length}/${rows.length} payload gây lỗi server. ${JSON.stringify(bad.map((b) => b.label))} (MK-01)`, [ev]);
  } else {
    set('LN_243', 'PASS', `Tra cứu ${rows.length} payload — không 500/stack (${rows.map((r) => r.label).join(', ')}). (MK-01)`, [ev]);
  }
  fs.writeFileSync(path.join(OUT, 'LN_243-tra-cuu.json'), JSON.stringify(rows, null, 2));
}

// ── MK-02 Tin tức Search rỗng ──
async function runMk02(page) {
  await page.goto(`${BASE}/tin-tuc?Search=`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const body = await page.locator('body').innerText();
  const crash = /500|Internal Server Error|StackTrace/i.test(body);
  const ev = await shot(page, 'LN_244-tin-tuc-search-empty');
  if (crash) set('LN_244', 'FAIL', 'Tin tức ?Search= rỗng → lỗi server. (MK-02)', [ev]);
  else if (body.length < 50) set('LN_244', 'BLOCKED', `Trang quá ngắn (len=${body.length}) — chưa chắc render đủ. (MK-02)`, [ev]);
  else set('LN_244', 'PASS', `Tin tức ?Search= rỗng — trang render OK (len=${body.length}). (MK-02)`, [ev]);
}

// ── MK-03 Ban tỉnh mở chi tiết HS cấp xã (STT 18: B1 = Ban tỉnh) ──
async function runMk03(page, hs) {
  await loginPage(page, USERS.ban, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1500);
  const detailUrl = page.url();
  const detailBody = await page.locator('body').innerText();
  const evDetail = await shot(page, 'LN_245-ban-detail');

  await page.goto(`${BASE}/admin/Petitions/Workspace/${hs.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1000);
  const wsUrl = page.url();
  const wsBody = await page.locator('body').innerText();
  const evWs = await shot(page, 'LN_245-ban-workspace');

  const detailOk = pageOk(detailUrl, detailBody) && detailUrl.includes(hs.id) && (detailBody.includes(hs.code) || /kiến nghị|hồ sơ/i.test(detailBody));
  const wsOk = pageOk(wsUrl, wsBody) && wsUrl.includes(hs.id);

  if (detailOk) {
    set('LN_245', 'PASS', `Ban tỉnh (${USERS.ban}) mở Detail HS ${hs.code} (${WARD}) OK; Workspace=${wsOk ? 'OK' : wsUrl.replace(BASE, '')}. (MK-03)`, [evDetail, evWs]);
  } else {
    set('LN_245', 'FAIL', `Ban tỉnh KHÔNG mở được Detail ${hs.code} — detail=${detailUrl.replace(BASE, '')} ws=${wsUrl.replace(BASE, '')}. (MK-03)`, [evDetail, evWs]);
  }
}

// ── MK-04 API Ban tỉnh vs MTTQ xã (B1: kỳ vọng Ban thấy; MTTQ có thể 404 — Q-119) ──
async function runMk04(hs) {
  const banC = new Client('mk-ban');
  const mttqC = new Client('mk-mttq');
  await banC.login(USERS.ban, QA_PASS);
  await mttqC.login(USERS.mttq, QA_PASS);

  const banAll = await apiPetitionTotal(banC, MARK);
  const banFilter = await apiPetitionTotal(banC, hs.code || MARK);
  const mttqAll = await apiPetitionTotal(mttqC, MARK);
  const mttqFilter = await apiPetitionTotal(mttqC, hs.code || MARK);

  const banDetail = await banC.get(`/admin/Petitions/Detail/${hs.id}`);
  const mttqDetail = await mttqC.get(`/admin/Petitions/Detail/${hs.id}`);
  const banApi = await banC.json('GET', `/api/app/petition/${hs.id}`);
  const mttqApi = await mttqC.json('GET', `/api/app/petition/${hs.id}`);

  const banDetailOk = banDetail.status === 200 && pageOk(banDetail.finalUrl || '');
  const mttqDetailOk = mttqDetail.status === 200 && pageOk(mttqDetail.finalUrl || '');

  const cmp = {
    at: new Date().toISOString(),
    code: hs.code,
    id: hs.id,
    note: 'STT 18: B1 Ban tỉnh. MTTQ xã chưa giữ có thể 404 (Q-119) — không Fail chỉ vì MTTQ không thấy.',
    ban: {
      user: USERS.ban,
      apiFilterTotal: banFilter.total,
      apiMarkTotal: banAll.total,
      apiGet: banApi.status,
      detailStatus: banDetail.status,
      detailUrl: banDetail.finalUrl,
      detailOk: banDetailOk,
    },
    mttq: {
      user: USERS.mttq,
      apiFilterTotal: mttqFilter.total,
      apiMarkTotal: mttqAll.total,
      apiGet: mttqApi.status,
      detailStatus: mttqDetail.status,
      detailUrl: mttqDetail.finalUrl,
      detailOk: mttqDetailOk,
    },
  };
  fs.writeFileSync(path.join(OUT, 'LN_246-compare-api.json'), JSON.stringify(cmp, null, 2));

  if (banDetailOk && banApi.status === 200) {
    set(
      'LN_246',
      'PASS',
      `Ban tỉnh thấy HS (detail OK, API ${banApi.status}). MTTQ xã detailOk=${mttqDetailOk} api=${mttqApi.status} (ghi nhận; B1 có thể 404). (MK-04)`,
      ['LN_246-compare-api.json'],
    );
  } else if (!banDetailOk && banApi.status === 404) {
    set('LN_246', 'FAIL', `Ban tỉnh không thấy HS B1 — detailOk=false api=${banApi.status}. (MK-04)`, ['LN_246-compare-api.json']);
  } else {
    set('LN_246', 'BLOCKED', `Chưa đủ để đối chiếu: ${JSON.stringify(cmp.ban)} vs ${JSON.stringify(cmp.mttq)} (MK-04)`, ['LN_246-compare-api.json']);
  }
}

// ── MK-05 Form dân CAPTCHA/ward (quan sát, không gửi) ──
async function runMk05(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USERS.dan);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
  await Promise.all([
    page.waitForNavigation({ timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const html = await page.content();
  const text = await page.locator('body').innerText();
  const hasCaptcha = /captcha|recaptcha|mã xác minh/i.test(html + text);
  const hasWard = /xã|phường|địa bàn|AreaWard|e-dropdown/i.test(html);
  const hasSend = /gửi phản ánh|gửi kiến nghị/i.test(text);
  const guestBlock = /cần đăng ký|đăng nhập để gửi/i.test(text);
  const ev = await shot(page, 'LN_247-dan-form');
  fs.writeFileSync(path.join(OUT, 'LN_247-dan-form.json'), JSON.stringify({ hasCaptcha, hasWard, hasSend, guestBlock, url: page.url() }, null, 2));

  if (guestBlock) {
    set('LN_247', 'BLOCKED', 'Form yêu cầu đăng ký/đăng nhập — chưa vào form gửi đầy đủ (L-20?). (MK-05)', [ev]);
  } else if (hasCaptcha && hasWard) {
    set('LN_247', 'PASS', `Form dân login: có ward UI + CAPTCHA — ghi nhận chặn automation gửi (chưa bấm Gửi). (MK-05)`, [ev, 'LN_247-dan-form.json']);
  } else {
    set('LN_247', 'BLOCKED', `Thiếu control: captcha=${hasCaptcha} ward=${hasWard} send=${hasSend} (MK-05)`, [ev]);
  }
}

// ── MK-06 Deep read-only chi tiết HS (MTTQ) ──
const SAFE_CLICK = /xem thêm|lịch sử|đóng|tab|phụ lục|chi tiết/i;
const BLOCK_CLICK = /phân loại|chuyển|tiếp nhận|lưu|gửi|xóa|hủy xác nhận|giao phối hợp/i;

async function runMk06(page, hs) {
  await loginPage(page, USERS.mttq, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2000);
  const url = page.url();
  const body = await page.locator('body').innerText();
  const opened = pageOk(url, body) && url.includes(hs.id);
  if (!opened) {
    const ev = await shot(page, 'LN_248-mttq-detail-fail');
    // B1 đang Ban tỉnh giữ — MTTQ xã chưa mở được là kỳ vọng có thể chấp nhận (Q-119); không Fail sản phẩm
    set('LN_248', 'BLOCKED', `MTTQ xã không mở Detail ${hs.code} lúc B1 (url=${url.replace(BASE, '')}) — có thể đúng STT 18/Q-119. (MK-06)`, [ev]);
    return;
  }

  const clicks = [];
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message || e).slice(0, 200)));

  for (let i = 0; i < 8; i++) {
    const btns = page.locator('button:visible, a.btn:visible, [role="tab"]:visible');
    const n = await btns.count();
    if (!n) break;
    let clicked = false;
    for (let j = 0; j < Math.min(n, 15); j++) {
      const el = btns.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (!t || BLOCK_CLICK.test(t)) continue;
      if (!SAFE_CLICK.test(t) && !/xem/i.test(t)) continue;
      try {
        await el.click({ timeout: 2000 });
        await page.waitForTimeout(600);
        clicks.push(t);
        clicked = true;
        break;
      } catch { /* next */ }
    }
    if (!clicked) break;
    const err = await page.evaluate(() =>
      /object is not iterable|Cannot read|Something went wrong|Đã xảy ra lỗi/i.test(document.body.innerText || '')
        ? document.body.innerText.slice(0, 100) : '');
    if (err) pageErrors.push(err);
    await page.keyboard.press('Escape').catch(() => {});
  }

  const ev = await shot(page, 'LN_248-mttq-detail-deep');
  fs.writeFileSync(path.join(OUT, 'LN_248-clicks.json'), JSON.stringify({ clicks, pageErrors }, null, 2));

  if (pageErrors.length) {
    set('LN_248', 'FAIL', `Deep read-only: ${pageErrors.length} lỗi JS/UI sau click an toàn: ${pageErrors[0]} (MK-06)`, [ev, 'LN_248-clicks.json']);
  } else if (clicks.length >= 2) {
    set('LN_248', 'PASS', `Deep read-only MTTQ: ${clicks.length} click an toàn (${clicks.join(' · ')}), không crash. (MK-06)`, [ev, 'LN_248-clicks.json']);
  } else {
    set('LN_248', 'BLOCKED', `Chỉ click được ${clicks.length} control an toàn — UI có thể ít tab hơn kỳ vọng. (MK-06)`, [ev]);
  }
}

// ── Main ──
console.log('=== MK seed ===', MARK);
const hs = await createHsXa();
console.log('created', hs);
if (!hs.id) {
  fs.writeFileSync(path.join(OUT, 'SEED-FAILED.json'), JSON.stringify(hs, null, 2));
  throw new Error('Không tạo được HS — dừng batch');
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

try {
  await runMk01(page);
  await runMk02(page);
  await runMk03(page, hs);
  await runMk04(hs);
  await runMk05(page);
  await runMk06(page, hs);
} finally {
  await browser.close();
}

console.log('=== cleanup ===');
const clean = await cleanupHs(hs.c, hs.id, hs.code, MARK);
console.log('cleanup', clean);

// Quét thêm mọi HS còn MARK (phòng seed trùng / fail giữa chừng)
const sweep = await apiPetitionTotal(hs.c, MARK);
const leftovers = (sweep.items || []).filter(
  (it) => (it.content || '').includes(MARK) || (it.code || '') === hs.code || it.id === hs.id,
);
const swept = [];
for (const it of leftovers) {
  const r = await cleanupHs(hs.c, it.id, it.code || hs.code, MARK);
  swept.push({ id: it.id, code: it.code, ...r });
}
if (swept.length) console.log('sweep cleanup', swept);

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;

const report = {
  fingerprint,
  hs: { id: hs.id, code: hs.code, ward: hs.ward },
  cases,
  summary,
  cleanup: clean,
  sweep: swept,
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));

const md = [
  `# LN_243…248 (Monkey MK-01…06) — ${RUN}`,
  '',
  '| | |',
  '|---|---|',
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${fingerprint.at} |`,
  `| HS seed | \`${hs.code}\` · ${WARD} |`,
  `| Mark | \`${MARK}\` |`,
  `| Checklist | \`testcase_lang-nghe_20260916_monkey.xlsx\` · \`tc-data/bo-sung-monkey.js\` |`,
  '',
  `**PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED}**`,
  '',
  '| ID | Alias | Kết quả | Ghi chú |',
  '|---|---|---|---|',
  `| LN_243 | MK-01 | **${cases.LN_243?.status}** | ${(cases.LN_243?.note || '').replace(/\|/g, '/')} |`,
  `| LN_244 | MK-02 | **${cases.LN_244?.status}** | ${(cases.LN_244?.note || '').replace(/\|/g, '/')} |`,
  `| LN_245 | MK-03 | **${cases.LN_245?.status}** | ${(cases.LN_245?.note || '').replace(/\|/g, '/')} |`,
  `| LN_246 | MK-04 | **${cases.LN_246?.status}** | ${(cases.LN_246?.note || '').replace(/\|/g, '/')} |`,
  `| LN_247 | MK-05 | **${cases.LN_247?.status}** | ${(cases.LN_247?.note || '').replace(/\|/g, '/')} |`,
  `| LN_248 | MK-06 | **${cases.LN_248?.status}** | ${(cases.LN_248?.note || '').replace(/\|/g, '/')} |`,
  '',
  clean.ok
    ? `- Cleanup: đã xóa \`${hs.code}\` · verified list thường không còn (stillInActive=${clean.stillInActive})`
    : `- Cleanup: **CLEANUP_FAILED** status=${clean.status} stillInActive=${clean.stillInActive}`,
  swept.length ? `- Sweep thêm: ${swept.length} bản ghi MARK` : '- Sweep: không còn leftover MARK',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md, 'utf8');

console.log('\n=== SUMMARY ===', summary);
if (!clean.ok || swept.some((s) => !s.ok && s.stillInActive)) {
  console.warn('CLEANUP_FAILED — chạy cleanup tay với filter QA-AUTOTEST-MONKEY');
  process.exitCode = 1;
}
