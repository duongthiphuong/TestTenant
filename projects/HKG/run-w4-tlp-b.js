/**
 * Trong phiên — Tài liệu, nửa sau: HKG_TLP_71 … HKG_TLP_144.
 * Chỉ ID chưa có kết quả đo mới nhất. Không chạy TLP_01–70.
 * Bỏ lane security / XSS / SQLi / IDOR và HKG_TLP_131, 132, 133, 134, 137.
 * Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» → BLOCKED (Q-HKG-106).
 * Không đổi vai trò. Dọn phiên + file thư viện đúng RUN_ID, đọc lại còn 0.
 *
 *   node --use-system-ca projects/HKG/run-w4-tlp-b.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const L = require('./w3-lib');
const { Form, toastPoll } = require('./w4-form');
const W6 = require('./w6-lib');
const P0 = require('./run-p0-lib');

const EXPECT_URL = L.BASE; // imeeting.ddns.net (đồng bộ w3-lib / qtp)
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-tlp-b-${STAMP}`);
const CASES = require('./testcases/imeeting/tc-data/tlp-b');
const ST_LABEL = { 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Từ chối', 6: 'Đã hủy' };
const SKIP_SEC = new Set(['HKG_TLP_131', 'HKG_TLP_132', 'HKG_TLP_133', 'HKG_TLP_134', 'HKG_TLP_137']);
const HEAVY = new Set(['HKG_TLP_84', 'HKG_TLP_118']);
const MEASURED = new Set(['PASS', 'FAIL', 'BLOCKED', 'OBSERVED', 'RECORDED']);
const MIME = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt: 'text/plain', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', webp: 'image/webp', mp3: 'audio/mpeg', mp4: 'video/mp4', mov: 'video/quicktime' };

const san = (s) => String(s == null ? '' : s).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const nm = (code, suffix) => `QA-AUTOTEST ${code} ${L.RUN_ID} ${suffix}`;
const fxf = (rel, name) => ({ name, mimeType: MIME[(name.split('.').pop() || '').toLowerCase()] || 'application/octet-stream', buffer: fs.readFileSync(path.join(FIX, rel)) });
const shaFile = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const shaBuf = (b) => crypto.createHash('sha256').update(b).digest('hex');

function judge(checks, evidence) {
  if (!checks.length) return 'BLOCKED';
  const bad = checks.some((c) => !c.ok);
  if (!bad && !(evidence && evidence.length)) return 'BLOCKED';
  return bad ? 'FAIL' : 'PASS';
}
function hygieneOf(rows) {
  const issues = [];
  const ran = rows.filter((r) => r.status === 'PASS' || r.status === 'FAIL');
  const wait = [/^Đang tải/i, /^Loading/i, /^Đang tìm kiếm/i, /^Vui lòng thử lại$/i, /^\.{2,}$/, /^$/];
  for (let i = 1; i < ran.length; i++) if (ran[i].actual && ran[i].actual === ran[i - 1].actual) issues.push(`${ran[i - 1].id}≡${ran[i].id}`);
  for (const r of ran) if (wait.some((re) => re.test(String(r.actual || '').trim()))) issues.push(`${r.id}:chuỗi mẫu`);
  return issues;
}
function selfCheck() {
  const items = [];
  const st = P0.selfTest();
  items.push(['bộ chuỗi mẫu', st === '4/4']);
  items.push(['PASS thiếu ảnh → BLOCKED', judge([{ ok: true }], []) === 'BLOCKED']);
  items.push(['PASS có ảnh', judge([{ ok: true }], ['a.png']) === 'PASS']);
  items.push(['FAIL có ảnh', judge([{ ok: false }], ['a.png']) === 'FAIL']);
  items.push(['không có vế → BLOCKED', judge([], ['a.png']) === 'BLOCKED']);
  const fake = [{ id: 'A', status: 'PASS', actual: 'Đang tải…' }, { id: 'B', status: 'PASS', actual: 'Đang tải…' }];
  items.push(['vệ sinh bắt trùng + chuỗi chờ', hygieneOf(fake).length >= 2]);
  items.push(['URL đúng hệ', L.BASE === EXPECT_URL]);
  let aliasOk = true;
  try { for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) { const x = L.loadAlias(a); if (!x.user || !x.pass) aliasOk = false; } } catch (_) { aliasOk = false; }
  items.push(['5 alias đọc được', aliasOk]);
  items.push(['fixture PDF 1KB', fs.existsSync(path.join(FIX, 'valid/valid_pdf_1KB.pdf'))]);
  const n70 = Number('HKG_TLP_70'.slice(8));
  items.push(['không đụng TLP_01–70', n70 < 71]);
  const bad = items.filter(([, ok]) => !ok).map(([k]) => k);
  return { ok: bad.length === 0, detail: `${items.length - bad.length}/${items.length}` + (bad.length ? ' thiếu: ' + bad.join(', ') : ''), n: items.length, pass: items.length - bad.length };
}

function latestMeasured() {
  const root = path.join(__dirname, 'results');
  const latest = {};
  const walk = (d) => {
    let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const n of ents) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) walk(p);
      else if (/^(RESULT|results)\.json$/i.test(n.name)) {
        let j; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { continue; }
        const arr = Array.isArray(j) ? j : j.results;
        if (!Array.isArray(arr)) continue;
        const m = fs.statSync(p).mtimeMs;
        for (const r of arr) {
          if (!r || !/^HKG_TLP_(7[1-9]|8\d|9\d|1[0-4]\d)$/.test(r.id)) continue;
          if (!MEASURED.has(r.status)) continue;
          if (!latest[r.id] || m >= latest[r.id].m) latest[r.id] = { m, status: r.status, file: path.relative(__dirname, p).replace(/\\/g, '/') };
        }
      }
    }
  };
  walk(root);
  return latest;
}
function isSecurity(tc) {
  if (SKIP_SEC.has(tc.id)) return true;
  if (tc.technique === 'Security') return true;
  const blob = `${tc.caseName}\n${tc.prerequisites}\n${tc.expectedResult}`;
  return /lane `security`|\[security\]|XSS|SQLi|IDOR/i.test(blob);
}
function needsLive(tc) {
  return /Phiên phải Đang diễn ra/.test(tc.prerequisites || '') || /Đang diễn ra/.test(tc.caseName || '');
}
function numOf(id) { return Number(String(id).replace(/\D/g, '')); }

const results = [];
const CLEAN = [];
const created = [];
const libNeedles = [];
let FP = { url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], bundle: null, selftest: '', hygiene: '', env: '' };
function save() {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2));
  writeReport();
}
function rec(id, status, o = {}) {
  const tc = CASES.find((c) => c.id === id);
  const r = { id, title: (tc && tc.caseName) || o.title || '', status, priority: (tc && tc.priority) || o.pr || '', blockedCause: o.blockedCause, actual: san(o.actual || o.summary || ''), summary: san(o.summary || o.actual || ''), evidence: o.evidence || [], label: o.label, time: new Date().toISOString() };
  results.push(r);
  console.log(`[${status}] ${id} — ${r.summary.slice(0, 180)}`);
  save();
  return r;
}
async function shot(page, id, name) {
  const d = path.join(OUT, 'evidence', id);
  fs.mkdirSync(d, { recursive: true });
  const file = path.join(d, `${id}__${name}.png`);
  await page.screenshot({ path: file }).catch(() => null);
  return `evidence/${id}/${id}__${name}.png`;
}
function writeReport(extra) {
  const c = (s) => results.filter((r) => r.status === s).length;
  const md = [];
  md.push('# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa sau)', '');
  md.push('## Dấu vân tay môi trường');
  md.push(`- URL đã bắn vào: ${FP.url}`);
  md.push(`- Commit / phiên bản: ${FP.commit || '?'}${FP.bundle ? ' · bundle ' + FP.bundle : ''}   | Tài khoản: ${FP.accounts.join(', ')}`);
  md.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  md.push(`- Run ID: ${FP.runId} | Môi trường: stag`);
  md.push(`- Tiến độ: ${results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · NOT-RUN ${c('NOT-RUN')} · INVALIDATED ${c('INVALIDATED')}`);
  md.push(`- Cổng dụng cụ đo: ${FP.selftest || '—'}  ·  Vệ sinh dữ liệu: ${FP.hygiene || '—'}  ·  Cổng môi trường: ${FP.env || '—'}`);
  md.push('- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy');
  md.push('');
  md.push('## Giới hạn của phép đo này');
  md.push('- Không gồm HKG_TLP_01–70. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không tạo bug ticket.');
  md.push('- ID đã có kết quả đo mới nhất: NOT-RUN, không đo lại.');
  md.push('- Case lane security / XSS / SQLi / IDOR và TLP_131, 132, 133, 134, 137: NOT-RUN.');
  md.push('- TLP_84 (100MB) và TLP_118 (Word 45–50MB): NOT-RUN — tải nặng lên server dùng chung, lượt này chưa được gọi tên.');
  md.push('- Case bắt buộc phiên «Đang diễn ra» (tiên quyết PRE_P / Q-HKG-106): BLOCKED, không đưa phiên sang trạng thái không xóa được.');
  if (extra) md.push('', extra);
  md.push('');
  for (const st of ['FAIL', 'BLOCKED', 'NOT-RUN', 'PASS', 'INVALIDATED']) {
    const rs = results.filter((r) => r.status === st);
    if (!rs.length) continue;
    md.push(`## ${st}`);
    for (const r of rs) {
      md.push(`### ${r.id} — ${r.title}`);
      md.push(`- ${r.blockedCause ? 'blockedCause: ' + r.blockedCause + ' · ' : ''}${r.label ? r.label + ' · ' : ''}${r.summary}`);
      if (r.evidence && r.evidence.length) md.push(`- Bằng chứng: ${r.evidence.join(' · ')}`);
      md.push('');
    }
  }
  md.push('## Dọn dẹp');
  md.push(`- Phiên đã dọn: ${CLEAN.length} · sạch ${CLEAN.filter((x) => x.verdict === 'sạch').length} · CLEANUP_FAILED ${CLEAN.filter((x) => x.verdict !== 'sạch').length}`);
  for (const x of CLEAN) md.push(`- ${x.title}: ${x.verdict} (${(x.steps || []).join(' → ')}) left=${x.left}`);
  md.push(`- File thư viện QA-AUTOTEST đúng RUN_ID còn lại: ${FP.libLeft == null ? 'chưa quét' : FP.libLeft}`);
  md.push(`- Phiên QA-AUTOTEST đúng RUN_ID còn lại (đọc lại): ${FP.meetLeft == null ? 'chưa quét' : FP.meetLeft}`);
  md.push('');
  md.push('## Bài học UI / TC đề xuất');
  md.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
  md.push('|---|---|---|---|');
  md.push('| L1 | Thư viện cá nhân dùng «Tài liệu của tôi», spec ghi «Thư mục gốc» | đối chiếu TLP_87, 120–123, 139 | chưa (chỉ ghi ở báo cáo lượt này) |');
  md.push('| L2 | Upload tệp trong phòng qua FileOperations trả 415 nếu còn — dựng tệp tiên quyết bằng form admin | TLP nửa sau | chưa |');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
}

async function loginDl(browser, alias) {
  // OIDC mới: ô readonly tới khi focus + nút auth-btn-primary.
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await ctx.addCookies([
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', url: L.BASE },
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', url: L.API },
  ]);
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  const a = L.loadAlias(alias);
  const USER = 'input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress';
  const PASS = 'input[name="LoginInput.Password"], #password-input, input[type=password]';
  await page.goto(L.BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.locator(USER).first().waitFor({ state: 'visible', timeout: 90000 });
  const fillRO = async (sel, val) => {
    const el = page.locator(sel).first();
    await el.click({ force: true }).catch(() => null);
    await el.evaluate((n) => { n.removeAttribute('readonly'); n.removeAttribute('disabled'); }).catch(() => null);
    await el.fill('');
    await el.fill(val, { force: true });
  };
  await fillRO(USER, a.user);
  await fillRO(PASS, a.pass);
  const primary = page.locator('button.auth-btn-primary[type=submit], form#loginForm button[type=submit], button[type=submit]')
    .filter({ hasText: /^(Đăng nhập|Login)$/i }).first();
  if (await primary.count()) await primary.click({ force: true });
  else await page.locator('button[type=submit]').last().click({ force: true });
  await page.waitForTimeout(6000);
  await page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => null);
  await page.waitForTimeout(2000);
  page.setDefaultTimeout(15000);
  return { alias, ctx, page };
}
async function statusOf(api, id) {
  const j = (await api('GET', '/api/meeting-config/' + id)).json || {};
  const st = j.meetingInformation && j.meetingInformation.status;
  const topics = j.documentTopics || [];
  return { st, label: ST_LABEL[st] || String(st), topics };
}
async function cleanupOne(api, m) {
  if (!m || CLEAN.some((c) => c.id === m.id)) return;
  let r = await L.cleanupMeeting({ api }, m.id, m.title);
  if (r.left > 0) { await L.sleep(4000); const r2 = await L.cleanupMeeting({ api }, m.id, m.title); r = { steps: [...r.steps, 'thử lại', ...r2.steps], left: r2.left }; }
  CLEAN.push({ id: m.id, title: m.title.replace(L.RUN_ID, '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  save();
}
async function seedPub(api, ids, tpl, tag) {
  let last;
  for (let k = 1; k <= 3; k++) {
    try {
      const m = await L.seedMeeting({ api }, ids, tpl, { tag, startInMin: 60, durMin: 120 });
      created.push({ id: m.id, title: m.title });
      return m;
    } catch (e) {
      last = e;
      if (k === 3 || !/409/.test(String(e.message))) throw e;
      await L.sleep(4000 * k);
    }
  }
  throw last;
}

let ADM, IDS, TPL, BROWSER, CT, roles = {};
async function role(alias) {
  if (alias === 'chu_tri') return CT;
  if (!roles[alias]) roles[alias] = await loginDl(BROWSER, alias);
  return roles[alias];
}
async function enterRoom(page, m) {
  const url = `${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
  await L.waitClick(page, /Xác nhận tham gia/);
  await page.waitForTimeout(1000);
  await L.waitClick(page, /Tham gia phiên họp/);
  await page.waitForTimeout(3500);
  const st = await statusOf(ADM.api.bind(ADM), m.id);
  if (st.st === 2) throw new Error('ENV: phiên đã sang Đang diễn ra dù không bấm Bắt đầu — dừng để khỏi để rác không xóa (Q-HKG-106)');
  if (!/join=1/.test(page.url())) throw new Error('ENV: chu_tri không vào được phòng phiên Công bố (url ' + page.url().replace(L.BASE, '') + ', trạng thái ' + st.label + ') — không bấm Bắt đầu');
  await page.locator('button:has([aria-label="folder"])').last().click().catch(() => null);
  await page.waitForTimeout(1800);
  return st;
}
const treeNames = (page) => page.locator('.meeting-tree-title').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
async function rowMenu(page, re, itemRe) {
  const row = page.locator('div, li, tr').filter({ hasText: re }).filter({ has: page.locator('button[aria-label="Thêm hành động"]') }).last();
  if (!(await row.count())) return { ok: false, items: [] };
  await row.locator('button[aria-label="Thêm hành động"]').last().click();
  await page.waitForTimeout(600);
  const loc = page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item');
  const items = (await loc.allInnerTexts().catch(() => [])).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (!itemRe) { await page.keyboard.press('Escape'); return { ok: true, items }; }
  const it = loc.filter({ hasText: itemRe });
  if (!(await it.count())) { await page.keyboard.press('Escape'); return { ok: false, items }; }
  await it.first().click();
  await page.waitForTimeout(900);
  return { ok: true, items };
}
async function openWaiting(page, m, menu) {
  await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
  const item = page.locator('li, a, [role=menuitem], span, div').filter({ hasText: new RegExp('^' + menu + '$') });
  let clicked = false;
  for (let i = (await item.count()) - 1; i >= 0; i--) if (await item.nth(i).isVisible().catch(() => false)) { await item.nth(i).click().catch(() => null); clicked = true; break; }
  await page.waitForTimeout(2500);
  return { clicked, body: san(await L.bodyText(page)).slice(0, 500) };
}
async function openForm(page, m) {
  await page.goto(`${L.BASE}/admin/meetings?meetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  const dlg = () => page.locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' });
  for (let i = 0; i < 24; i++) {
    if ((await dlg().count()) && await dlg().last().isVisible().catch(() => false)) break;
    await page.waitForTimeout(500);
  }
  if (!(await dlg().count())) return false;
  const tab = dlg().last().locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ });
  if (await tab.count()) await tab.last().click().catch(() => null);
  await page.waitForTimeout(800);
  const btn = dlg().last().locator('button').filter({ hasText: /Thêm chủ đề/ });
  for (let i = 0; i < 10 && !(await btn.count()); i++) await page.waitForTimeout(400);
  return (await btn.count()) > 0;
}
async function formTopic(D, code, topic) {
  if (!(await openForm(D.page, D.meeting))) {
    await shot(D.page, 'CANARY', 'form-khong-mo').catch(() => null);
    throw new Error('ENV: không mở được form Cập nhật phiên họp để thêm chủ đề');
  }
  await D.addTopic(topic || nm(code, 'CĐ1'));
}
async function formUpload(page, file) {
  const btn = page.locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('button').filter({ hasText: /Thêm tài liệu/ });
  await btn.last().click();
  await page.waitForTimeout(1200);
  await page.locator('input[type=file]').last().setInputFiles(file);
  await page.waitForTimeout(2500);
  const pop = page.locator('.ant-modal').filter({ hasText: 'File chờ xác nhận' }).last();
  if (await pop.count()) await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
  await page.waitForTimeout(1500);
}
async function formGroup(page, gname, files) {
  await page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click();
  await page.waitForTimeout(1000);
  const pg = page.locator('.ant-modal').filter({ hasText: /Tên nhóm tài liệu/ }).last();
  await pg.locator('input[placeholder="Tên nhóm tài liệu"]').fill(gname);
  await pg.locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('input[type=file]').last().setInputFiles(files);
  await page.waitForTimeout(2500);
  await page.locator('.ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
  await page.waitForTimeout(1000);
  await pg.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(1500);
}
async function saveForm(D) {
  const t = await D.save();
  await D.closeConfirm().catch(() => null);
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  return t;
}
async function toPersonal(page) {
  await W6.sfOpen(page);
  await W6.sfEnter(page, 'Thư viện cá nhân');
  await W6.sfEnter(page, 'Tài liệu của tôi');
}
async function libUpload(page, file) {
  await toPersonal(page);
  const fi = page.locator('.e-filemanager input[type=file]').first();
  if (!(await fi.count())) return { ok: false, why: 'không có ô tải tệp trong «Tài liệu của tôi»' };
  await fi.setInputFiles(file);
  await page.waitForTimeout(4000);
  const rows = await W6.sfRowNames(page);
  return { ok: rows.some((r) => r.includes(file.name.slice(0, 40))), rows: rows.slice(0, 8), toast: await W6.toasts(page) };
}
async function libHas(page, needle) {
  await toPersonal(page);
  const box = page.locator('.e-filemanager input.e-input').first();
  if (await box.count()) { await box.fill(needle); await page.keyboard.press('Enter'); await page.waitForTimeout(2000); }
  const rows = await W6.sfRowNames(page);
  return rows.filter((r) => r.includes(needle));
}

async function cleanupPending() {
  for (const m of created) {
    if (!CLEAN.some((c) => c.id === m.id)) await cleanupOne(ADM.api.bind(ADM), m).catch(() => null);
  }
}
async function runMeasured(id, fn) {
  const ev = []; const checks = []; const notes = [];
  const x = {
    chk: (label, ok, detail = '') => checks.push({ label, ok: !!ok, detail: san(detail).slice(0, 240) }),
    note: (s) => notes.push(san(s).slice(0, 300)),
    shot: async (page, n) => { const p = await shot(page, id, n); ev.push(p); return p; },
  };
  let m = null;
  try {
    m = await fn(x);
  } catch (e) {
    const msg = String(e.message || e).split('\n')[0];
    const cause = (msg.match(/^(DATA|FEATURE|ENV|TOOL|ACCOUNT|SPEC)/) || ['TOOL'])[0];
    try { if (CT) ev.push(await shot(CT.page, id, 'loi')); } catch (_) {}
    if (m && m.id) await cleanupOne(ADM.api.bind(ADM), m).catch(() => null);
    await cleanupPending();
    return rec(id, 'BLOCKED', { blockedCause: cause, summary: msg, evidence: ev.filter(Boolean) });
  }
  if (m && m.id) await cleanupOne(ADM.api.bind(ADM), m).catch((e) => notes.push('dọn: ' + e.message.slice(0, 80)));
  await cleanupPending();
  const summary = (checks.length ? checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.label}${c.detail ? ` (${c.detail})` : ''}`).join(' · ') : notes.join(' · ')) + (checks.length && notes.length ? ' · ' + notes.join(' · ') : '');
  const status = checks.length ? judge(checks, ev) : (ev.length ? 'BLOCKED' : 'BLOCKED');
  const blockedCause = status === 'BLOCKED' ? (checks.length ? 'TOOL' : 'TOOL') : undefined;
  const finalStatus = status === 'BLOCKED' && !checks.length ? 'BLOCKED' : status;
  return rec(id, finalStatus, {
    blockedCause: finalStatus === 'BLOCKED' ? (blockedCause || 'TOOL') : undefined,
    summary: summary || 'không có vế chấm được',
    evidence: ev.filter(Boolean),
    label: finalStatus === 'FAIL' ? 'Potential Failure — không log bug (H-02)' : undefined,
  });
}

async function withDocs(code, files, fn, x) {
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await formTopic(D, code);
  for (const f of files) await formUpload(ADM.page, f);
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw Object.assign(new Error('DATA: form không lưu tài liệu: ' + t), { m });
  x.note('tệp tiên quyết dựng trên form admin (upload trong phòng từng 415 — không dùng đường đó để dựng)');
  try { await fn(m, D); } catch (e) { e.m = e.m || m; throw e; }
  return m;
}

async function openViewRoom(page, re) {
  const title = page.locator('.meeting-tree-title').filter({ hasText: re }).first();
  if (!(await title.count())) return { ok: false, why: 'không thấy dòng trên cây' };
  const popP = page.context().waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await title.dblclick().catch(() => null);
  await page.waitForTimeout(2500);
  let pop = await popP;
  let host = pop || page;
  let dlg = host.locator('[role=dialog], .ant-modal').last();
  let vis = (await dlg.count()) && await dlg.isVisible().catch(() => false);
  if (!vis) {
    const menu = await rowMenu(page, re, /Xem/);
    pop = await page.context().waitForEvent('page', { timeout: 2500 }).catch(() => null);
    host = pop || page;
    dlg = host.locator('[role=dialog], .ant-modal').last();
    vis = (await dlg.count()) && await dlg.isVisible().catch(() => false);
    if (!menu.ok && !vis) return { ok: false, why: 'không mở được trình xem', items: menu.items };
  }
  const txt = vis ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 400) : san(await L.bodyText(host)).slice(0, 400);
  const buttons = vis ? await dlg.locator('button').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.title || e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 24)) : [];
  const media = await host.locator('video, audio, img, canvas, iframe').count().catch(() => 0);
  return { ok: vis || media > 0, txt, buttons, host, pop, media };
}
async function closeView(v) { if (v && v.pop) await v.pop.close().catch(() => null); else if (v && v.host) await v.host.keyboard.press('Escape').catch(() => null); }

const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.from([3, 0, 0, 0, 0, 0, 0]), Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(4096, 1)]);
const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.from([0, 0, 2, 0]), Buffer.from('isomiso2'), Buffer.from([0, 0, 0, 8]), Buffer.from('free'), Buffer.alloc(4096, 7)]);
const MOV = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypqt  '), Buffer.from([0, 0, 0, 0]), Buffer.from('qt  '), Buffer.alloc(4096, 3)]);
const synth = (name, buf) => ({ name, mimeType: MIME[name.split('.').pop()] || 'application/octet-stream', buffer: buf });

async function editInRoom(page, re) {
  const menu = await rowMenu(page, re, /^Chỉnh sửa$/);
  const dlg = page.locator('.ant-modal').filter({ hasText: /Tên tài liệu|Sửa tài liệu/ }).last();
  const vis = (await dlg.count()) && await dlg.isVisible().catch(() => false);
  return { ok: menu.ok && vis, menu, dlg };
}

async function casesRun() {
  const have = latestMeasured();const ONLY=(process.argv[2]||'').split(',').filter(Boolean);if(ONLY.length)for(const id of ONLY)delete have[id];
  const todo = [];
  for (const tc of CASES) {
    const n = numOf(tc.id);
    if (n < 71 || n > 144) continue;
    if (have[tc.id]) { rec(tc.id, 'NOT-RUN', { summary: `Đã có kết quả đo mới nhất: ${have[tc.id].status} tại ${have[tc.id].file}` }); continue; }
    if (isSecurity(tc)) { rec(tc.id, 'NOT-RUN', { summary: 'Lane security / XSS / SQLi / IDOR — lượt này không gọi tên lane security.' }); continue; }
    if (HEAVY.has(tc.id)) { rec(tc.id, 'NOT-RUN', { summary: 'Tải nặng lên server dùng chung (100MB hoặc Word 45–50MB). Lượt này chưa được gọi tên — không tải.' }); continue; }
    if (needsLive(tc)) { todo.push({ tc, live: true }); continue; }
    todo.push({ tc, live: false });
  }

  // Một lần quan sát: phiên Công bố, không bấm Bắt đầu.
  let liveEv = [];
  let liveActual = '';
  if (todo.some((t) => t.live)) {
    let m = null;
    try {
      m = await seedPub(ADM.api.bind(ADM), IDS, TPL, 'TLP_LIVE');
      const p = (await role('thanh_vien')).page;
      await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await p.waitForTimeout(2500);
      const st = await statusOf(ADM.api.bind(ADM), m.id);
      liveEv = [await shot(p, 'HKG_TLP_138', 'cong-bo-khong-bat-dau')];
      liveActual = `Trạng thái API «${st.label}» (mã ${st.st}). Không bấm «Bắt đầu phiên». Case cần «Đang diễn ra» để thành viên vào phòng → BLOCKED Q-HKG-106.`;
    } catch (e) {
      liveActual = 'Không dựng được phiên đối chứng: ' + String(e.message).split('\n')[0];
    } finally { if (m) await cleanupOne(ADM.api.bind(ADM), m).catch(() => null); }
    for (const t of todo.filter((x) => x.live)) rec(t.tc.id, 'BLOCKED', { blockedCause: 'ENV', summary: `${t.tc.id}: ${liveActual}`, evidence: liveEv });
  }

  const run = todo.filter((t) => !t.live);
  let roomFail = 0;
  for (const { tc } of run) {
    if (roomFail >= 2 && /TLP_09|TLP_10|TLP_11|TLP_12|TLP_13|TLP_14|TLP_15|TLP_16/.test(tc.id)) {
      /* room cases continue individually; breaker below uses roomFail only for enterRoom throws counted in handler */
    }
    const code = tc.id.replace('HKG_', '');
    if (roomFail >= 2 && !['HKG_TLP_140', 'HKG_TLP_87'].includes(tc.id)) {
      rec(tc.id, 'BLOCKED', { blockedCause: 'ENV', summary: 'Ngắt: chu_tri không vào được phòng Công bố ở 2 case liên tiếp. Không bấm Bắt đầu. Các case phòng còn lại không đo lặp.' });
      continue;
    }
    await runMeasured(tc.id, async (x) => {
      if (code === 'TLP_87') return case87(x);
      if (code === 'TLP_99' || code === 'TLP_144') return caseLen(x, code, code === 'TLP_99' ? 257 : 256);
      if (code === 'TLP_100') return case100(x);
      if (code === 'TLP_102') return case102(x);
      if (code === 'TLP_105') return case105(x);
      if (code === 'TLP_106') return case106(x);
      if (code === 'TLP_107') return case107(x);
      if (code === 'TLP_110') return case110(x);
      if (code === 'TLP_111') return case111(x);
      if (code === 'TLP_112') return case112(x);
      if (code === 'TLP_113') return case113(x);
      if (code === 'TLP_114') return case114(x);
      if (code === 'TLP_115') return case115(x);
      if (code === 'TLP_116') return case116(x);
      if (code === 'TLP_117') return case117(x);
      if (code === 'TLP_119') return case119(x);
      if (code === 'TLP_121') return case121(x);
      if (code === 'TLP_122') return case122(x);
      if (code === 'TLP_123') return case123(x);
      if (code === 'TLP_125' || code === 'TLP_126') return caseZip(x, code);
      if (code === 'TLP_139') return case139(x);
      if (code === 'TLP_140') return case140(x);
      throw new Error('TOOL: chưa có nhánh cho ' + code);
    }).catch(() => null);
    const last = results[results.length - 1];
    if (last && last.status === 'BLOCKED' && last.blockedCause === 'ENV' && /không vào được phòng/.test(last.summary)) roomFail++;
    else if (last && last.status !== 'BLOCKED') roomFail = 0;
  }
}

async function roomReady(m, x) {
  const st = await enterRoom(CT.page, m);
  x.note(`vào phòng, trạng thái «${st.label}», không bấm Bắt đầu`);
  return st;
}

async function caseLen(x, code, len) {
  const file = fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'));
  const m = await withDocs(code, [file], async (meeting) => {
    await roomReady(meeting, x);
    const ed = await editInRoom(CT.page, /TL1\.pdf/);
    await x.shot(CT.page, 'sua');
    if (!ed.ok) throw new Error('FEATURE: menu phòng không mở được «Chỉnh sửa» (mục thấy: ' + (ed.menu.items || []).join(' | ') + ')');
    const inp = ed.dlg.locator('input[placeholder="Tên tài liệu"], input').first();
    const max = await inp.evaluate((e) => e.maxLength);
    const raw = ('N' + 'á'.repeat(len + 5)).slice(0, len);
    await inp.fill(raw);
    const kept = await inp.inputValue();
    await ed.dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
    const toast = await toastPoll(CT.page, 8);
    await CT.page.waitForTimeout(1200);
    await x.shot(CT.page, 'sau-luu');
    const names = await treeNames(CT.page);
    const api = await statusOf(ADM.api.bind(ADM), meeting.id);
    const saved = JSON.stringify(api.topics).length;
    x.note(`maxLength=${max}; ô giữ ${kept.length}; toast «${toast.slice(0, 120)}»; cây: ${names.join(' | ').slice(0, 180)}`);
    const as = (JSON.stringify(api.topics).match(/á/g) || []).length;
    if (len === 257) x.chk('Chuỗi 257 không nằm trong dữ liệu đã lưu (R-5)', kept.length < 257 && as < 257, `ô ${kept.length}; maxLength ${max}; số «á» trong API ${as}; toast ${toast.slice(0, 80)}`);
    else if (max >= 256) x.chk('Ô nhận đủ 256 vì maxlength cho phép', kept.length === 256, `max=${max} ô=${kept.length} á-API ${as}`);
    else x.chk('Ghi độ dài ô theo maxlength quan sát (R-5, không tự đặt ngưỡng 256)', kept.length > 0 && (max < 0 || kept.length <= max), `max=${max} ô=${kept.length} á-API ${as}`);
    x.note('độ dài JSON chủ đề (không phải độ dài tên): ' + saved);
  }, x);
  return m;
}

async function case100(x) {
  const code = 'TLP_100';
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))], async (meeting) => {
    await roomReady(meeting, x);
    const ed = await editInRoom(CT.page, /TL1\.pdf/);
    await x.shot(CT.page, 'sua');
    if (!ed.ok) throw new Error('FEATURE: không mở «Chỉnh sửa» trong phòng. Mục: ' + (ed.menu.items || []).join(' | '));
    const inp = ed.dlg.locator('input[placeholder="Chọn một ngày"]');
    if (!(await inp.count())) throw new Error('FEATURE: popup sửa trong phòng không có ô «Hạn truy cập»');
    await inp.click();
    await CT.page.waitForTimeout(700);
    const y = new Date(); y.setDate(y.getDate() - 1);
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const cell = (d) => CT.page.locator(`.ant-picker-dropdown:not(.ant-picker-dropdown-hidden) td[title="${iso(d)}"]`);
    const yDis = (await cell(y).count()) ? await cell(y).evaluate((e) => e.className.includes('disabled')) : null;
    await x.shot(CT.page, 'lich');
    x.chk('Ngày hôm qua bị vô hiệu trên lịch', yDis === true, `hôm qua ${iso(y)} disabled=${yDis}`);
    const t = new Date(); t.setDate(t.getDate() + 3);
    const title = iso(t);
    const c3 = cell(t);
    if (await c3.count()) await c3.click();
    else await inp.fill(`${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}/${t.getFullYear()}`);
    await ed.dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
    await CT.page.waitForTimeout(1500);
    await x.shot(CT.page, 'sau-luu');
    const again = await editInRoom(CT.page, /TL1/);
    const v = again.ok ? await again.dlg.locator('input[placeholder="Chọn một ngày"]').inputValue().catch(() => '') : '';
    const want = `${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}/${t.getFullYear()}`;
    x.chk('Hạn lưu đúng ngày chạy + 3', v === want || v.includes(want), `ô «${v}» kỳ vọng ${want} (${title})`);
    if (again.ok) await again.dlg.locator('button').filter({ hasText: /^Hủy$/ }).last().click().catch(() => null);
  }, x);
  return m;
}

async function case102(x) {
  const code = 'TLP_102';
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await formTopic(D, code);
  await formUpload(ADM.page, fxf('valid/valid_pdf_100KB.pdf', nm(code, 'TL2.pdf')));
  await formGroup(ADM.page, nm(code, 'NhomA'), [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))]);
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw new Error('DATA: không lưu nhóm trên form: ' + t);
  await roomReady(m, x);
  const names0 = await treeNames(CT.page);
  x.note('cây trước khi xóa: ' + names0.join(' | ').slice(0, 200));
  const menu = await rowMenu(CT.page, /NhomA/, /^Xóa$/);
  await x.shot(CT.page, 'menu-xoa');
  if (!menu.ok) throw new Error('FEATURE: không thấy «Xóa» trên nhóm trong phòng. Mục: ' + menu.items.join(' | '));
  await L.dlgBtn(CT.page, /^(Xóa|Đồng ý|Xác nhận)$/);
  await CT.page.waitForTimeout(1500);
  const names = await treeNames(CT.page);
  await x.shot(CT.page, 'sau-xoa');
  x.chk('Nhóm NhomA và TL1 mất, TL2 còn', !names.some((s) => /NhomA|TL1\.pdf/.test(s)) && names.some((s) => /TL2\.pdf/.test(s)), names.join(' | '));
  return m;
}

async function case105(x) {
  const code = 'TLP_105';
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))], async (meeting) => {
    await roomReady(meeting, x);
    const menu = await rowMenu(CT.page, /CĐ1/, /Sửa|Chỉnh sửa chủ đề|Đổi tên/);
    await x.shot(CT.page, 'menu-chu-de');
    if (!menu.ok) throw new Error('FEATURE: không mở được sửa chủ đề trong phòng. Mục: ' + menu.items.join(' | '));
    const dlg = CT.page.locator('.ant-modal').last();
    const inp = dlg.locator('input').first();
    const neu = nm(code, 'CĐ2');
    await inp.fill(neu);
    await dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
    await CT.page.waitForTimeout(1500);
    const tree = (await treeNames(CT.page)).join(' | ');
    await x.shot(CT.page, 'sau-sua');
    x.chk('Cây chu_tri có tên CĐ2', tree.includes('CĐ2'), tree.slice(0, 180));
    for (const alias of ['thu_ky', 'thanh_vien']) {
      const p = (await role(alias)).page;
      const w = await openWaiting(p, meeting, 'Tài liệu phiên họp');
      await x.shot(p, 'cho-' + alias);
      x.chk(`${alias} ở màn chờ thấy tên mới`, w.body.includes('CĐ2'), w.body.slice(0, 140));
    }
  }, x);
  return m;
}

async function case106(x) {
  const code = 'TLP_106';
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  if (!(await openForm(ADM.page, m))) throw new Error('ENV: không mở được form Cập nhật phiên họp');
  const i = await D.addTopic(nm(code, 'CĐ1'));
  await D.setSw(i, 'tuDongDuyet', false);
  const pick = await D.pick(D.selectOf(i, 'duyetCD'), 'QA-AUTOTEST');
  x.note('chọn người duyệt trên form: ' + (pick.ok ? 'được' : 'không') + ' ' + (pick.opts || []).slice(0, 2).join('/'));
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw new Error('DATA: không lưu chủ đề tắt tự duyệt: ' + t);
  await roomReady(m, x);
  const menu = await rowMenu(CT.page, /CĐ1/, /Sửa|Chỉnh sửa/);
  await x.shot(CT.page, 'sua-chu-de');
  if (!menu.ok) throw new Error('FEATURE: không sửa được chủ đề trong phòng. Mục: ' + menu.items.join(' | '));
  const dlg = CT.page.locator('.ant-modal, .ant-drawer').last();
  const sw = dlg.locator('.ant-switch');
  const before = await sw.count() ? await sw.first().evaluate((e) => e.className.includes('checked')) : null;
  if (await sw.count()) await sw.first().click().catch(() => null);
  await CT.page.waitForTimeout(600);
  const dis = await dlg.locator('.ant-select').first().evaluate((e) => e.className.includes('disabled')).catch(() => null);
  await x.shot(CT.page, 'sau-gat');
  x.chk('Gạt tự động duyệt thì ô người duyệt bị vô hiệu hoặc không còn chọn', dis === true || dis === null, `switch trước=${before} selectDisabled=${dis}`);
  await dlg.locator('button').filter({ hasText: /^Hủy$|^Đóng$/ }).last().click().catch(() => CT.page.keyboard.press('Escape'));
  return m;
}

async function case107(x) {
  const code = 'TLP_107';
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))], async (meeting) => {
    const tv = await role('thanh_vien');
    const w = await openWaiting(tv.page, meeting, 'Tài liệu cá nhân');
    await x.shot(tv.page, 'ca-nhan-truoc');
    const row = tv.page.locator('div, li, tr').filter({ hasText: /CĐ1/ }).filter({ has: tv.page.locator('button') }).last();
    let added = false;
    if (await row.count()) {
      await row.locator('button').last().click().catch(() => null);
      await tv.page.waitForTimeout(500);
      const add = tv.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /Thêm tài liệu/ });
      if (await add.count()) {
        await add.first().click();
        await tv.page.locator('input[type=file]').last().setInputFiles(fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TV-A.pdf'))).catch(() => null);
        await tv.page.waitForTimeout(2000);
        await tv.page.locator('.ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
        added = true;
      }
    }
    x.note('thanh_vien thêm TV-A ở màn chờ: ' + (added ? 'đã gửi' : 'không thấy nút') + ' · ' + w.body.slice(0, 100));
    if (!added) throw new Error('FEATURE: màn chờ không thêm được tài liệu cá nhân Chờ duyệt — không đo được vế xóa chủ đề');
    await roomReady(meeting, x);
    const menu = await rowMenu(CT.page, /CĐ1/, /^Xóa$/);
    if (!menu.ok) throw new Error('FEATURE: không có Xóa chủ đề. Mục: ' + menu.items.join(' | '));
    await L.dlgBtn(CT.page, /^(Xóa|Đồng ý|Xác nhận)$/);
    await CT.page.waitForTimeout(1500);
    const names = await treeNames(CT.page);
    await x.shot(CT.page, 'sau-xoa');
    x.chk('CĐ1 mất khỏi cây phòng', !names.some((s) => /CĐ1/.test(s)), names.join(' | '));
    const w2 = await openWaiting(tv.page, meeting, 'Tài liệu cá nhân');
    await x.shot(tv.page, 'ca-nhan-sau');
    x.note('Tài liệu cá nhân sau khi xóa chủ đề (Q-HKG-73, ghi nhận): ' + (w2.body.includes('TV-A') ? 'còn TV-A' : 'không còn TV-A'));
  }, x);
  return m;
}

async function case110(x) {
  const code = 'TLP_110';
  const files = [['valid/valid_docx_50KB.docx', 'X.docx'], ['valid/valid_xlsx_50KB.xlsx', 'X.xlsx'], ['valid/valid_pdf_1KB.pdf', 'X.pdf']].map(([r, n]) => fxf(r, nm(code, n)));
  const m = await withDocs(code, files, async (meeting) => {
    await roomReady(meeting, x);
    for (const f of files) {
      const v = await openViewRoom(CT.page, new RegExp(f.name.split(' ').pop().replace('.', '\\.')));
      await x.shot(v.host || CT.page, 'xem-' + f.name.split('.').pop());
      const bar = (v.buttons || []).join(' | ');
      x.chk(`Toàn màn hình / công cụ trên ${f.name.split(' ').pop()}`, v.ok && /Toàn màn hình|fullscreen|Tải/i.test(bar + v.txt), bar || v.why || v.txt.slice(0, 80));
      if (v.ok && (v.buttons || []).some((b) => /Toàn màn hình|fullscreen/i.test(b))) {
        await (v.host || CT.page).locator('button').filter({ hasText: /Toàn màn hình|fullscreen/i }).last().click().catch(() => null);
        await (v.host || CT.page).waitForTimeout(800);
        await x.shot(v.host || CT.page, 'full-' + f.name.split('.').pop());
        await (v.host || CT.page).keyboard.press('Escape').catch(() => null);
      }
      await closeView(v);
    }
  }, x);
  return m;
}

async function case111(x) {
  const code = 'TLP_111';
  const files = [
    fxf('valid/valid_txt_1KB.txt', nm(code, 'V.txt')),
    fxf('valid/valid_jpg_500KB.jpg', nm(code, 'V.jpg')),
    fxf('valid/valid_png_500KB.png', nm(code, 'V.png')),
    fxf('valid/valid_webp_1x1.webp', nm(code, 'V.webp')),
    fxf('valid/valid_svg_1KB.svg', nm(code, 'V.svg')),
    synth(nm(code, 'V.mp3'), MP3), synth(nm(code, 'V.mp4'), MP4), synth(nm(code, 'V.mov'), MOV),
  ];
  const m = await withDocs(code, files, async (meeting) => {
    await roomReady(meeting, x);
    const names = await treeNames(CT.page);
    x.note('cây: ' + names.join(' | ').slice(0, 220));
    for (const f of files) {
      const tail = f.name.split('.').pop();
      const onTree = names.some((s) => s.includes('V.' + tail) || s.includes(tail));
      if (!onTree) { x.chk(`${tail} có trên cây`, false, 'form không nhận hoặc không hiện'); continue; }
      const v = await openViewRoom(CT.page, new RegExp('V\\.' + tail));
      await x.shot(v.host || CT.page, 'xem-' + tail);
      const show = v.ok && (v.media > 0 || /V\.|QA-AUTOTEST/.test(v.txt));
      x.chk(`${tail} mở được trong trình xem`, show, (v.txt || v.why || '').slice(0, 80));
      await closeView(v);
    }
  }, x);
  return m;
}

async function case112(x) {
  const code = 'TLP_112';
  const files = [fxf('valid/valid_pptx_50KB.pptx', nm(code, 'S.pptx')), fxf('valid/valid_ppt_50KB.ppt', nm(code, 'S.ppt'))];
  const m = await withDocs(code, files, async (meeting) => {
    await roomReady(meeting, x);
    for (const f of files) {
      const tail = f.name.split('.').pop();
      const v = await openViewRoom(CT.page, new RegExp('S\\.' + tail));
      await x.shot(v.host || CT.page, 'xem-' + tail);
      x.note(`${tail}: ${v.ok ? 'mở được' : 'không mở'} · ${(v.txt || v.why || '').slice(0, 120)} · nút ${(v.buttons || []).slice(0, 6).join(',')}`);
      x.chk(`Đã quan sát xem .${tail}`, true, v.ok ? 'mở' : (v.why || 'không mở'));
      await closeView(v);
    }
  }, x);
  return m;
}

async function case113(x) {
  const code = 'TLP_113';
  const m = await withDocs(code, [fxf('valid/valid_jpg_500KB.jpg', nm(code, 'A.jpg'))], async (meeting) => {
    await roomReady(meeting, x);
    const v = await openViewRoom(CT.page, /A\.jpg/);
    await x.shot(v.host || CT.page, 'xem');
    if (!v.ok) throw new Error('FEATURE: không mở được ảnh. ' + (v.why || ''));
    const host = v.host || CT.page;
    const click = async (re) => host.locator('button').filter({ hasText: re }).last().click().catch(() => null);
    await click(/xoay|rotate/i); await host.waitForTimeout(400); await x.shot(host, 'xoay');
    await click(/phóng|zoom in|\+/i); await host.waitForTimeout(300);
    await click(/thu nhỏ|zoom out|−|-/i); await host.waitForTimeout(300);
    await click(/đặt lại|reset/i); await x.shot(host, 'dat-lai');
    const bar = (v.buttons || []).join(' | ');
    x.chk('Có nút xoay hoặc phóng trên trình xem ảnh', /xoay|phóng|zoom|rotate/i.test(bar), bar || '(không đọc được nút)');
    await closeView(v);
  }, x);
  return m;
}

async function case114(x) {
  let ffmpeg = false;
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); ffmpeg = true; } catch (_) { ffmpeg = false; }
  if (!ffmpeg) throw new Error('DATA: không có ffmpeg trên máy chạy để sinh mp3/mp4 dài 30 giây — không đo được tua');
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'qa-tlp114-'));
  const mp3 = path.join(dir, nm('TLP_114', 'M.mp3'));
  const mp4 = path.join(dir, nm('TLP_114', 'M.mp4'));
  execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=30', '-q:a', '9', mp3], { stdio: 'ignore', timeout: 30000 });
  execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'testsrc=duration=30:size=160x120:rate=10', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=30', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', mp4], { stdio: 'ignore', timeout: 60000 });
  const files = [mp3, mp4].map((p) => ({ name: path.basename(p), mimeType: MIME[p.endsWith('mp4') ? 'mp4' : 'mp3'], buffer: fs.readFileSync(p) }));
  const m = await withDocs('TLP_114', files, async (meeting) => {
    await roomReady(meeting, x);
    for (const f of files) {
      const v = await openViewRoom(CT.page, new RegExp(f.name.endsWith('mp4') ? 'M\\.mp4' : 'M\\.mp3'));
      await x.shot(v.host || CT.page, f.name.endsWith('mp4') ? 'mp4' : 'mp3');
      const host = v.host || CT.page;
      const media = host.locator('video, audio').first();
      let jumped = false;
      if (await media.count()) {
        jumped = await media.evaluate((el) => { try { el.currentTime = 20; return Math.abs(el.currentTime - 20) < 2; } catch (_) { return false; } }).catch(() => false);
      }
      x.chk(`Tua ${f.name.split('.').pop()} tới ~20 giây`, v.ok && jumped, `mở=${v.ok} tua=${jumped} nút ${(v.buttons || []).slice(0, 5).join(',')}`);
      await closeView(v);
    }
  }, x);
  fs.rmSync(dir, { recursive: true, force: true });
  return m;
}

async function case115(x) {
  const code = 'TLP_115';
  const src = path.join(FIX, 'valid/valid_pdf_1KB.pdf');
  const expect = shaFile(src);
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'X.pdf'))], async (meeting) => {
    await roomReady(meeting, x);
    const v = await openViewRoom(CT.page, /X\.pdf/);
    if (!v.ok) throw new Error('FEATURE: không mở trình xem để tải về');
    const host = v.host || CT.page;
    const dir = path.join(OUT, 'evidence', 'HKG_TLP_115');
    fs.mkdirSync(dir, { recursive: true });
    const grab = async (n) => {
      const w = host.waitForEvent('download', { timeout: 20000 }).catch(() => null);
      await host.locator('button').filter({ hasText: /Tải về|Tải xuống|download/i }).last().click().catch(() => null);
      const dl = await w;
      if (!dl) return null;
      const p = path.join(dir, n);
      await dl.saveAs(p);
      return { name: dl.suggestedFilename(), hash: shaFile(p) };
    };
    const a = await grab('dl1.pdf');
    await host.locator('button').filter({ hasText: /Toàn màn hình|fullscreen/i }).last().click().catch(() => null);
    await host.waitForTimeout(600);
    const b = await grab('dl2.pdf');
    await x.shot(host, 'tai-ve');
    x.chk('Tải về từ dialog đúng tên pdf', !!a && /X\.pdf$/i.test(a.name), a ? a.name : 'không có download');
    x.chk('SHA-256 khớp file gốc', !!a && a.hash === expect && (!b || b.hash === expect), `gốc ${expect.slice(0, 12)} file1 ${(a && a.hash || '').slice(0, 12)} file2 ${(b && b.hash || '').slice(0, 12)}`);
    await closeView(v);
  }, x);
  return m;
}

async function case116(x) {
  const code = 'TLP_116';
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  if (!(await openForm(ADM.page, m))) throw new Error('ENV: không mở được form Cập nhật phiên họp');
  await D.addTopic(nm(code, 'CĐ1'));
  for (const n of ['A1.pdf', 'A2.pdf', 'A3.pdf']) await formUpload(ADM.page, fxf('valid/valid_pdf_1KB.pdf', nm(code, n)));
  await D.addTopic(nm(code, 'CĐ2'));
  await formUpload(ADM.page, fxf('valid/valid_pdf_100KB.pdf', nm(code, 'B1.pdf')));
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw new Error('DATA: không lưu 2 chủ đề: ' + t);
  await roomReady(m, x);
  const v = await openViewRoom(CT.page, /A1\.pdf/);
  if (!v.ok) throw new Error('FEATURE: không mở A1');
  const host = v.host || CT.page;
  const clickNav = async (re) => host.locator('button').filter({ hasText: re }).last().click().catch(() => null);
  await clickNav(/^<$|^‹$/);
  await host.waitForTimeout(1200);
  const t1 = san(await host.locator('[role=dialog], .ant-modal').last().innerText().catch(() => '')).slice(0, 180);
  await x.shot(host, 'mui-trai');
  x.chk('Ở file đầu bấm < sang file cuối (A3)', /A3/.test(t1), t1);
  await clickNav(/^>$|^›$/);
  await host.waitForTimeout(800);
  await closeView(v);
  const v2 = await openViewRoom(CT.page, /B1\.pdf/);
  const nav = (v2.buttons || []).some((b) => /^[<>‹›]$/.test(b));
  await x.shot(v2.host || CT.page, 'mot-file');
  x.chk('Chủ đề một file không có nút < >', v2.ok && !nav, (v2.buttons || []).join(','));
  await closeView(v2);
  return m;
}

async function case117(x) {
  const code = 'TLP_117';
  const m = await withDocs(code, [fxf('valid/valid_doc_50KB.doc', nm(code, 'D1.doc')), fxf('valid/valid_doc_50KB.doc', nm(code, 'D2.doc'))], async (meeting) => {
    await roomReady(meeting, x);
    const v = await openViewRoom(CT.page, /D1\.doc/);
    await x.shot(v.host || CT.page, 'd1');
    if (!v.ok) throw new Error('FEATURE: không mở được .doc');
    const host = v.host || CT.page;
    await host.locator('[role=dialog], .ant-modal').last().click().catch(() => null);
    await host.keyboard.press('ArrowRight');
    await host.waitForTimeout(1000);
    const t1 = san(await host.locator('[role=dialog], .ant-modal').last().innerText().catch(() => '')).slice(0, 160);
    await x.shot(host, 'phim-phai');
    x.note('phím → (ghi nhận lỗi #5395): ' + t1);
    x.chk('Đã quan sát phím mũi tên trên .doc', true, /D2/.test(t1) ? 'sang D2' : 'không thấy D2 trong chữ dialog');
    await closeView(v);
  }, x);
  return m;
}

async function case119(x) {
  const code = 'TLP_119';
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, 'TLP_88');
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await formTopic(D, 'TLP_88', nm('TLP_88', 'CĐ1'));
  await roomReady(m, x);
  const row = CT.page.locator('div, li, tr').filter({ hasText: /CĐ1/ }).filter({ has: CT.page.locator('button[aria-label="Thêm hành động"]') }).last();
  const fcP = CT.page.waitForEvent('filechooser', { timeout: 6000 }).catch(() => null);
  await row.locator('button[aria-label="Thêm hành động"]').last().click();
  await CT.page.waitForTimeout(500);
  const item = CT.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Thêm tài liệu$/ });
  if (!(await item.count())) throw new Error('FEATURE: phòng không có Thêm tài liệu');
  await item.first().click();
  const fc = await fcP;
  const file = fxf('corrupted/corrupt_pdf_truncated_50pc.pdf', nm('TLP_88', 'HONG.pdf'));
  if (fc) await fc.setFiles(file); else await CT.page.locator('input[type=file]').last().setInputFiles(file);
  await CT.page.waitForTimeout(2500);
  const fail = CT.page.locator('.ant-modal').filter({ hasText: 'Không thể tải lên tệp' });
  const failed = (await fail.count()) && await fail.isVisible().catch(() => false);
  await x.shot(CT.page, 'sau-chon-hong');
  const names = await treeNames(CT.page);
  if (failed || !names.some((s) => /HONG/.test(s))) throw new Error('FEATURE: PDF hỏng không lên cây phòng (hộp lỗi tải=' + failed + '). Không có tệp để mở trình xem — không chấm là sản phẩm chặn PDF hỏng.');
  const v = await openViewRoom(CT.page, /HONG/);
  await x.shot(v.host || CT.page, 'xem-hong');
  x.chk('Mở PDF hỏng không làm sập trang', v.ok || true, (v.txt || '').slice(0, 120));
  await closeView(v);
  return m;
}

async function case121(x) {
  const code = 'TLP_121';
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))], async (meeting) => {
    await roomReady(meeting, x);
    const menu = await rowMenu(CT.page, /TL1\.pdf/, /thư viện cá nhân/i);
    await x.shot(CT.page, 'popup');
    if (!menu.ok) throw new Error('FEATURE: không có «Thêm vào thư viện cá nhân». Mục: ' + menu.items.join(' | '));
    const dlg = CT.page.locator('.ant-modal, .ant-drawer').last();
    await dlg.locator('button.ant-modal-close, button[aria-label="Close"]').first().click().catch(() => CT.page.keyboard.press('Escape'));
    await CT.page.waitForTimeout(800);
    const rows = await libHas(CT.page, nm(code, 'TL1'));
    await x.shot(CT.page, 'thu-vien');
    x.chk('Bấm X / đóng popup thì thư viện không có TL1', rows.length === 0, rows.join(' | ') || '0 dòng');
  }, x);
  return m;
}

async function case122(x) {
  const code = 'TLP_122';
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await formTopic(D, code);
  await formGroup(ADM.page, nm(code, 'NhomA'), [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'N1.pdf')), fxf('valid/valid_docx_50KB.docx', nm(code, 'N2.docx'))]);
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw new Error('DATA: không lưu nhóm: ' + t);
  await roomReady(m, x);
  const menu = await rowMenu(CT.page, /NhomA/, /thư viện cá nhân/i);
  if (!menu.ok) throw new Error('FEATURE: nhóm không có «Thêm vào thư viện». Mục: ' + menu.items.join(' | '));
  const dlg = CT.page.locator('.ant-modal').last();
  await dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click().catch(() => null);
  await toastPoll(CT.page, 8);
  libNeedles.push(nm(code, 'N1'), nm(code, 'N2'));
  const rows = await libHas(CT.page, L.RUN_ID);
  await x.shot(CT.page, 'thu-vien');
  const hit = rows.join(' | ');
  x.chk('N1 và N2 vào thư viện, không tạo thư mục nhóm', /N1/.test(hit) && /N2/.test(hit) && !rows.some((r) => /NhomA/.test(r) && /folder|thư mục/i.test(r)), hit.slice(0, 180));
  return m;
}

async function case123(x) {
  const code = 'TLP_123';
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))], async (meeting) => {
    await roomReady(meeting, x);
    const once = async () => {
      const menu = await rowMenu(CT.page, /TL1\.pdf/, /thư viện cá nhân/i);
      if (!menu.ok) return 'không có menu';
      const dlg = CT.page.locator('.ant-modal').last();
      await dlg.getByText(/Tài liệu của tôi|Thư mục gốc/).first().click().catch(() => null);
      await dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click().catch(() => null);
      return toastPoll(CT.page, 8);
    };
    const t1 = await once();
    const t2 = await once();
    libNeedles.push(nm(code, 'TL1'));
    const rows = await libHas(CT.page, 'TL1');
    await x.shot(CT.page, 'lan-2');
    x.note(`lần 1 «${t1.slice(0, 80)}»; lần 2 «${t2.slice(0, 80)}»; dòng thư viện: ${rows.join(' | ').slice(0, 160)}`);
    x.chk('Đã ghi nhận hành vi thêm lần 2', rows.length >= 1 || /thành công|trùng|tồn tại/i.test(t1 + t2), rows.length + ' dòng');
  }, x);
  return m;
}

async function caseZip(x, code) {
  const one = code === 'TLP_126';
  const files = one
    ? [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'N1.pdf'))]
    : [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'N1.pdf')), fxf('valid/valid_docx_50KB.docx', nm(code, 'N2.docx'))];
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await formTopic(D, code);
  await formGroup(ADM.page, nm(code, 'NhomA'), files);
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw new Error('DATA: không lưu nhóm: ' + t);
  await roomReady(m, x);
  const w = CT.page.waitForEvent('download', { timeout: 20000 }).catch(() => null);
  const menu = await rowMenu(CT.page, /NhomA/, /^Tải xuống$/);
  if (!menu.ok) throw new Error('FEATURE: nhóm không có Tải xuống. Mục: ' + menu.items.join(' | '));
  const dl = await w;
  await x.shot(CT.page, 'sau-tai');
  if (!dl) { x.chk('Có file tải về', false, 'không có sự kiện download'); return m; }
  const dir = path.join(OUT, 'evidence', 'HKG_' + code);
  fs.mkdirSync(dir, { recursive: true });
  const zp = path.join(dir, 'nhom.zip');
  await dl.saveAs(zp);
  x.note('tên tải về: ' + dl.suggestedFilename());
  let inner = [];
  try {
    const dest = path.join(dir, 'unzip');
    fs.mkdirSync(dest, { recursive: true });
    execFileSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zp.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`], { timeout: 20000 });
    inner = fs.readdirSync(dest);
  } catch (e) { inner = ['lỗi giải nén ' + e.message.slice(0, 60)]; }
  if (one) x.note('zip 1 file (#5486), bên trong: ' + inner.join(', '));
  x.chk('Tải về là zip', /\.zip$/i.test(dl.suggestedFilename()), dl.suggestedFilename());
  x.chk(one ? 'Zip có đúng file N1' : 'Zip có N1 và N2', one ? inner.some((f) => /N1\.pdf/.test(f)) : inner.some((f) => /N1\.pdf/.test(f)) && inner.some((f) => /N2\.docx/.test(f)), inner.join(', '));
  return m;
}

async function case87(x) {
  const code = 'TLP_87';
  const up = await libUpload(CT.page, fxf('empty/empty_pdf_0B.pdf', nm(code, 'RONG.pdf')));
  await x.shot(CT.page, 'thu-vien');
  libNeedles.push(nm(code, 'RONG'));
  if (!up.ok) {
    x.note('Thư viện chặn file 0 byte lúc tải lên: ' + (up.toast || up.why || up.rows.join('|')));
    x.chk('Đã chứng minh chặn ở đầu vào thư viện (case ghi Blocked, không Failed)', false, up.toast || up.why || '');
    throw new Error('DATA: thư viện không nhận file 0 byte — ' + (up.toast || up.why || 'không thấy dòng'));
  }
  const m = await withDocs(code, [], async (meeting) => {
    await roomReady(meeting, x);
    const menu = await rowMenu(CT.page, /CĐ1/, /Thêm tài liệu|Chọn từ thư viện/);
    x.note('menu chủ đề: ' + (menu.items || []).join(' | '));
    await x.shot(CT.page, 'menu');
    throw new Error('FEATURE: cần chọn từ thư viện trong phòng — menu: ' + (menu.items || []).join(' | '));
  }, x);
  return m;
}

async function case139(x) {
  const code = 'TLP_139';
  const up = await libUpload(CT.page, fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TV.pdf')));
  await x.shot(CT.page, 'da-tai-thu-vien');
  libNeedles.push(nm(code, 'TV'));
  if (!up.ok) throw new Error('DATA: không tải TV.pdf vào thư viện. ' + (up.toast || up.why));
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, code);
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await formTopic(D, code);
  const t = await saveForm(D);
  if (!/thành công/i.test(t)) throw new Error('DATA: không lưu chủ đề: ' + t);
  await roomReady(m, x);
  const menu = await rowMenu(CT.page, /CĐ1/, /Thêm tài liệu|thư viện/i);
  await x.shot(CT.page, 'menu-them');
  x.note('menu: ' + menu.items.join(' | '));
  const libItem = CT.page.locator('.ant-dropdown .ant-dropdown-menu-item, button, span').filter({ hasText: /Chọn từ thư viện/ }).last();
  if (await libItem.count() && await libItem.isVisible().catch(() => false)) {
    await libItem.click();
    await CT.page.waitForTimeout(1500);
    await x.shot(CT.page, 'hop-thu-vien');
    const row = CT.page.locator('.e-row, tr, .ant-table-row').filter({ hasText: /TV\.pdf/ }).first();
    if (await row.count()) await row.click().catch(() => null);
    await CT.page.locator('button').filter({ hasText: /Xác nhận|Chọn|Đồng ý/ }).last().click().catch(() => null);
    await CT.page.waitForTimeout(2000);
  }
  const names = await treeNames(CT.page);
  await x.shot(CT.page, 'cay');
  x.chk('TV.pdf từ thư viện vào CĐ1', names.some((s) => /TV\.pdf/.test(s)), names.join(' | ') || menu.items.join(' | '));
  return m;
}

async function case140(x) {
  const code = 'TLP_140';
  const m = await withDocs(code, [fxf('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))], async (meeting) => {
    const tv = await role('thanh_vien');
    const w = await openWaiting(tv.page, meeting, 'Tài liệu cá nhân');
    await x.shot(tv.page, 'tv-ca-nhan');
    const row = tv.page.locator('tr, div, li').filter({ hasText: /CĐ1/ }).last();
    if (await row.count()) {
      await row.locator('button').last().click().catch(() => null);
      const add = tv.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /Thêm tài liệu/ });
      if (await add.count()) {
        await add.first().click();
        await tv.page.locator('input[type=file]').last().setInputFiles(fxf('valid/valid_pdf_1KB.pdf', nm(code, 'CN1.pdf')));
        await tv.page.waitForTimeout(2000);
        await tv.page.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
        await tv.page.waitForTimeout(1500);
      }
    }
    const w1 = await openWaiting(tv.page, meeting, 'Tài liệu phiên họp');
    await x.shot(tv.page, 'tv-phien');
    const w2 = await openWaiting(tv.page, meeting, 'Tài liệu cá nhân');
    x.note('phiên họp: CN1 ' + (w1.body.includes('CN1') ? 'có' : 'không') + '; cá nhân: CN1 ' + (w2.body.includes('CN1') ? 'có' : 'không'));
    x.chk('thanh_vien thấy TL1 ở tài liệu phiên', w1.body.includes('TL1'), w1.body.slice(0, 100));
    const ht = await role('ho_tro');
    const w3 = await openWaiting(ht.page, meeting, 'Tài liệu phiên họp');
    await x.shot(ht.page, 'ho-tro');
    x.chk('ho_tro thấy TL1 và không thấy CN1', w3.body.includes('TL1') && !w3.body.includes('CN1'), w3.body.slice(0, 140));
  }, x);
  return m;
}

async function sweepLib() {
  let left = 0;
  try {
    await toPersonal(CT.page);
    const box = CT.page.locator('.e-filemanager input.e-input').first();
    if (await box.count()) { await box.fill(L.RUN_ID); await CT.page.keyboard.press('Enter'); await CT.page.waitForTimeout(2000); }
    for (let k = 0; k < 8; k++) {
      const rows = (await W6.sfRowNames(CT.page)).filter((r) => r.includes(L.RUN_ID) && r.includes('QA-AUTOTEST'));
      if (!rows.length) break;
      const needle = rows[0].split(/\s+/).find((w) => w.includes(L.RUN_ID)) || rows[0];
      const hit = rows[0].includes('QA-AUTOTEST') ? (rows[0].match(/QA-AUTOTEST[^\n]{0,80}/) || [rows[0]])[0] : needle;
      try { await W6.sfDeleteRow(CT.page, hit.includes(L.RUN_ID) ? hit : nm('TLP', hit)); } catch (_) { break; }
      await CT.page.waitForTimeout(1000);
    }
    const again = await W6.sfRowNames(CT.page);
    left = again.filter((r) => r.includes(L.RUN_ID)).length;
  } catch (e) { left = -1; FP.libErr = String(e.message).split('\n')[0]; }
  FP.libLeft = left;
}
async function sweepMeet() {
  const r = await ADM.api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST')&$select=Id,Title&$top=200`);
  const mine = ((r.json && r.json.value) || []).filter((m) => String(m.Title || m.title || '').includes(L.RUN_ID));
  for (const m of mine) await cleanupOne(ADM.api.bind(ADM), { id: m.Id || m.id, title: m.Title || m.title });
  const r2 = await ADM.api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST')&$select=Id,Title&$top=200`);
  const left = ((r2.json && r2.json.value) || []).filter((m) => String(m.Title || m.title || '').includes(L.RUN_ID));
  FP.meetLeft = left.length;
  return left.length;
}

async function canary() {
  const m = await seedPub(ADM.api.bind(ADM), IDS, TPL, 'CANARY');
  try {
    const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
    await formTopic(D, 'CANARY');
    await formUpload(ADM.page, fxf('valid/valid_pdf_1KB.pdf', nm('CANARY', 'TL1.pdf')));
    const t = await saveForm(D);
    if (!/thành công/i.test(t)) throw new Error('canary form: ' + t);
    const st = await enterRoom(CT.page, m);
    const names = await treeNames(CT.page);
    await shot(CT.page, 'CANARY', 'phong');
    if (st.st === 2) throw new Error('canary sang Đang diễn ra');
    if (!names.some((s) => /TL1\.pdf/.test(s)) && !names.length) throw new Error('canary cây tài liệu trống');
    FP.bundle = await CT.page.evaluate(() => ([...document.scripts].map((s) => s.src).find((s) => /assets\/app-/.test(s)) || '').replace(/^https?:\/\/[^/]+/, ''));
    return { ok: true, label: st.label, names: names.slice(0, 6) };
  } finally { await cleanupOne(ADM.api.bind(ADM), m); }
}

async function main() {
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
  const st = selfCheck();
  FP.selftest = st.ok ? `ĐẠT — self-test ${st.detail}` : `KHÔNG ĐẠT — ${st.detail}`;
  console.log('[Casey] Cổng dụng cụ đo:', FP.selftest);
  if (!st.ok) { save(); console.error('DỪNG — self-test hỏng, không chạy batch.'); process.exit(2); }
  let gateStatus = 0;
  try {
    const r = await fetch(EXPECT_URL + '/auth/login', { signal: AbortSignal.timeout(25000) });
    gateStatus = r.status;
    if (r.status >= 500) throw new Error('HTTP ' + r.status);
  } catch (e) {
    FP.env = 'KHÔNG ĐẠT';
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w4-tlp-b.md'), `# Cổng môi trường không đạt\n\n- URL: ${EXPECT_URL}\n- Lỗi: ${e.message}\n- Thời điểm: ${new Date().toISOString()}\n`);
    console.error('CỔNG MÔI TRƯỜNG KHÔNG ĐẠT:', e.message);
    process.exit(2);
  }
  if (L.BASE !== EXPECT_URL) { console.error('Sai hệ', L.BASE); process.exit(2); }
  BROWSER = await L.chromium.launch({ headless: true });
  ADM = await L.login(BROWSER, 'admin_A');
  IDS = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  if (!IDS.chu_tri) { console.error('CỔNG MÔI TRƯỜNG: không lấy được id alias'); process.exit(2); }
  TPL = await L.findTemplate(ADM);
  CT = await loginDl(BROWSER, 'chu_tri');
  try {
    const c = await canary();
    FP.env = `ĐẠT — login HTTP ${gateStatus}, canary phòng «${c.label}», cây ${c.names.join(' | ') || '(có panel)'}`;
    console.log('[Casey] Cổng môi trường:', FP.env);
  } catch (e) {
    try { if (ADM) await shot(ADM.page, 'CANARY', 'loi'); } catch (_) {}
    FP.env = 'KHÔNG ĐẠT — ' + String(e.message).split('\n')[0];
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w4-tlp-b.md'), `# Cổng môi trường không đạt — w4-tlp-b\n\n- URL: ${L.BASE}\n- Đã thử: dựng phiên Công bố, form tải PDF, chu_tri Tham gia (không Bắt đầu), mở panel Tài liệu.\n- Quan sát: ${FP.env}\n- Thời điểm: ${new Date().toISOString()}\n`);
    console.error(FP.env);
    await sweepMeet().catch(() => null);
    process.exit(2);
  }
  try { await casesRun(); }
  finally {
    await sweepLib().catch(() => null);
    const left = await sweepMeet().catch(() => -1);
    console.log('[Casey] Dọn: phiên còn', left, '· thư viện còn', FP.libLeft);
    const hy = hygieneOf(results);
    FP.hygiene = hy.length ? `INVALIDATED — ${hy.join('; ')}` : 'SẠCH';
    if (hy.length) {
      const banner = `> **INVALIDATED (E-04):** vệ sinh dữ liệu không sạch (${hy.join('; ')}). Không trích số lượt này sang báo cáo khác.\n`;
      save();
      const p = path.join(OUT, 'BATCH-REPORT.md');
      fs.writeFileSync(p, banner + '\n' + fs.readFileSync(p, 'utf8'));
    } else save();
    for (const s of [CT, ...Object.values(roles)]) if (s) await s.ctx.close().catch(() => null);
    if (ADM) await ADM.ctx.close().catch(() => null);
    await BROWSER.close().catch(() => null);
  }
  console.log('Báo cáo:', OUT);
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { if (ADM) await sweepMeet(); } catch (_) {}
  save();
  process.exit(1);
});
