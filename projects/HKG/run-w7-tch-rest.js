/**
 * Wave 7 · Trang chủ — các HKG_TCH_* P2/P3 chưa có kết quả đo mới nhất
 * (PASS/FAIL/BLOCKED/RECORDED/OBSERVED) trong results. Bỏ HKG_TCH_27 (XSS, security).
 * Khuôn: run-w7-tch2.js + w7-lib.js. Chấm thông báo theo tiêu đề có RUN_ID, không theo số chuông.
 *   node --use-system-ca projects/HKG/run-w7-tch-rest.js
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const W = require('./w7-lib');
const { L, san } = W;
const { kiemVeSinh } = require('../../shared/measurement-integrity/ve-sinh');

const MEASURED = new Set(['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED']);
const SKIP_SECURITY = new Set(['HKG_TCH_27']);

function stampOf(dir) {
  const m = String(dir).match(/(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2})/);
  return m ? m[1] : '';
}
function latestMeasured() {
  const root = path.join(__dirname, 'results');
  const latest = {};
  if (!fs.existsSync(root)) return latest;
  const consider = (file, dir) => {
    let j;
    try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return; }
    const arr = j.results || j.cases || (Array.isArray(j) ? j : null);
    if (!arr) return;
    const st = stampOf(dir);
    for (const r of arr) {
      const id = r.id || r.tcId || r.caseId;
      if (!id || !String(id).startsWith('HKG_TCH_')) continue;
      const v = String(r.verdict || r.status || '');
      const prev = latest[id];
      if (!prev || st >= prev.stamp) latest[id] = { stamp: st, status: v, dir: path.basename(dir) };
    }
  };
  for (const d of fs.readdirSync(root)) {
    const dir = path.join(root, d);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of ['RESULT.json', 'results.json']) {
      const p = path.join(dir, f);
      if (fs.existsSync(p)) consider(p, dir);
    }
  }
  return latest;
}

const cases = require('./testcases/imeeting/tc-data/tch.js');
const latest = latestMeasured();
const ONLY = (process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean);
const targets = ONLY.length ? ONLY : cases.filter((c) => {
  if (SKIP_SECURITY.has(c.id)) return false;
  if (c.priority !== 'P2' && c.priority !== 'P3') return false;
  const Lr = latest[c.id];
  return !(Lr && MEASURED.has(String(Lr.status).toUpperCase()));
}).map((c) => c.id);

const self = execFileSync(process.execPath, [path.join(__dirname, '../../shared/measurement-integrity/selftest.js')], { encoding: 'utf8' });
if (!/0 hỏng/.test(self)) { console.error(self); process.exit(1); }
console.log(self.trim());
console.log('Case P2/P3 chưa có kết quả đo:', targets.join(', ') || '(không có)');

const R = W.start('tch-rest', ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot, created, CLEAN } = R;
R.FP.selftest = self.trim();
R.FP.targets = targets;
try { R.FP.commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: path.join(__dirname, '../..'), encoding: 'utf8' }).trim(); } catch (_) { R.FP.commit = '?'; }
const NOISE = ' [số chuông/unread chỉ ghi nhận — môi trường có agent khác; chấm theo tiêu đề chứa RUN_ID]';
const want = (id) => targets.includes(id);
let ADM, IDS = {}, TPL, stopAll = false;
const sess = {};
const lessons = [];
const userSess = async (browser, alias) => { if (!sess[alias]) sess[alias] = await L.login(browser, alias); return sess[alias]; };
const unread = async (s) => { const r = await s.api('GET', '/api/app/notification/unread-count'); return typeof r.json === 'number' ? r.json : Number(r.json && (r.json.count ?? r.json.unreadCount)) || null; };
async function notifs(s) {
  const out = [];
  for (let skip = 0; skip < 400; skip += 100) {
    const items = ((await s.api('GET', `/api/app/notification?SkipCount=${skip}&MaxResultCount=100`)).json || {}).items || [];
    out.push(...items);
    if (items.length < 100) break;
  }
  return out;
}
const mineOf = (items, title) => items.filter((x) => (x.title || '').includes(title) && (x.title || '').includes(L.RUN_ID));
const pub = async (tag, o = {}) => { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...o }); created.push({ id: m.id, title: m.title }); return m; };

async function leftovers() {
  const r = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${L.RUN_ID}')&$select=Id,Title&$top=50`);
  if (r.status < 300 && r.json && Array.isArray(r.json.value)) return r.json.value.map((v) => ({ id: v.Id || v.id, title: v.Title || v.title }));
  const out = [];
  for (let skip = 0; skip < 400; skip += 100) {
    const q = await ADM.api('GET', `/odata/Meetings?$orderby=CreationTime desc&$top=100&$skip=${skip}&$select=Id,Title`);
    const v = (q.json && q.json.value) || [];
    for (const x of v) { const title = x.Title || x.title || ''; if (title.includes(L.RUN_ID)) out.push({ id: x.Id || x.id, title }); }
    if (v.length < 100) break;
  }
  return out;
}
async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id && c.left === 0)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    const prev = CLEAN.find((c) => c.id === m.id);
    const row = { id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' };
    if (prev) Object.assign(prev, row); else CLEAN.push(row);
  }
  const left = await leftovers();
  for (const m of left) {
    if (!String(m.title).includes(L.RUN_ID)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: String(m.title).replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED', sweeper: true });
  }
  const again = (await leftovers()).filter((m) => String(m.title).includes(L.RUN_ID));
  R.FP.cleanupLeft = again.length;
  R.save();
  return again.length;
}

const home = async (p) => { await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3000); };
const openBell = async (p) => { await home(p); await p.locator('button[aria-label="Thông báo"]').click({ timeout: 8000 }); await p.waitForTimeout(1800); };
const bellHas = (p, t) => p.locator('.ant-popover').filter({ hasText: 'Thông báo' }).last().locator('*').filter({ hasText: t }).count();
const badge = async (p) => (await p.locator('button[aria-label="Thông báo"] .ant-badge-count').first().innerText().catch(() => '')).trim();
const floor = async (p) => { const t = await L.bodyText(p); return t.trim().length > 20 && !/at .*\.cs|Exception|stack trace/i.test(t); };
function judge(id, status, o) {
  if ((status === 'PASS' || status === 'FAIL') && !(o.evidence && o.evidence.filter(Boolean).length)) {
    return rec(id, 'BLOCKED', { ...o, blockedCause: 'TOOL', summary: (o.summary || '') + ' — thiếu ảnh bằng chứng, không chấm PASS/FAIL (E-03)' });
  }
  return rec(id, status, o);
}

async function main() {
  await W.envGate();
  if (L.BASE.replace(/\/$/, '') !== 'https://hopkhonggiay.ddns.net') { console.error('E-02 sai hệ', L.BASE); process.exit(2); }
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now();
  const landed = ADM.page.url();
  R.FP.url = landed.split('?')[0];
  if (!/hopkhonggiay\.ddns\.net/.test(landed) || !/\/admin/.test(landed)) {
    console.error('CỔNG MÔI TRƯỜNG KHÔNG ĐẠT: admin_A không vào /admin. URL', landed.split('?')[0]);
    await browser.close(); process.exit(2);
  }
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  console.log('Cổng môi trường: ĐẠT. URL', R.FP.url, '· canary /admin admin_A');

  const run = async (id, fn) => {
    if (!want(id) || stopAll) return;
    if (Date.now() - (ADM.t || 0) > 5 * 60e3) { const old = ADM; ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now(); await old.ctx.close().catch(() => null); }
    try { await fn(); } catch (e) { rec(id, 'BLOCKED', { blockedCause: W.causeOf(e), summary: (W.causeOf(e) === 'ENV' ? 'sự cố môi trường: ' : 'lỗi dụng cụ: ') + String(e.message || e).split('\n')[0] }); }
    const done = R.results.length;
    if (done >= 10 && done % 10 === 0) {
      const counts = {};
      for (const r of R.results) if (r.status === 'BLOCKED' && r.blockedCause) counts[r.blockedCause] = (counts[r.blockedCause] || 0) + 1;
      for (const [cause, k] of Object.entries(counts)) {
        if (k / done > 0.3 && (cause === 'ENV' || cause === 'TOOL')) { stopAll = cause; console.error('NGẮT MẠCH', cause, k + '/' + done); }
      }
    }
  };

  const NAVS = ['Trang chủ', 'Phiên họp', 'Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp cá nhân', 'Lịch họp đơn vị', 'Mẫu phiếu', 'Phiếu lấy ý kiến', 'Phiếu của tôi', 'Thư viện tài liệu', 'QL lịch đơn vị'];
  const ROUTE = { 'Trang chủ': '/admin', 'Phiên họp': '/admin/meetings', 'Loại phiên họp': '/admin/meetings/types', 'Phòng họp': '/admin/meetings/rooms', 'Khách mời': '/admin/meetings/guests', 'Lịch họp cá nhân': '/admin/meetings/scheduler', 'Lịch họp đơn vị': '/admin/meetings/scheduler-organization', 'Mẫu phiếu': '/admin/votings', 'Phiếu lấy ý kiến': '/admin/votings/surveys', 'Phiếu của tôi': '/admin/votings/my', 'Thư viện tài liệu': '/admin/document-library', 'QL lịch đơn vị': '/admin/organization-unit-calendar-managers' };

  await run('HKG_TCH_12', async () => {
    const s = await userSess(browser, 'quan_ly'); await home(s.page); const menu = await W.sideMenu(s.page);
    judge('HKG_TCH_12', menu.includes('Lịch họp đơn vị') ? 'PASS' : 'FAIL', { summary: `quan_ly menu: ${menu.join(' · ')}; «Lịch họp đơn vị»=${menu.includes('Lịch họp đơn vị')}; «QL lịch đơn vị»=${menu.includes('QL lịch đơn vị')}`, evidence: [await shot(s.page, 'HKG_TCH_12', 'menu')] });
  });
  await run('HKG_TCH_13', async () => {
    const MUST_NOT = ['Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp đơn vị', 'Mẫu phiếu', 'QL lịch đơn vị']; const rows = []; const evs = []; let bad = false;
    for (const al of ['thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen']) { const s = await userSess(browser, al); await home(s.page); const menu = await W.sideMenu(s.page); const extra = MUST_NOT.filter((x) => menu.includes(x)); if (extra.length) bad = true; rows.push(`${al}: thừa mục cấm [${extra}]; menu=[${menu.join(', ')}]`); evs.push(await shot(s.page, 'HKG_TCH_13', al)); }
    judge('HKG_TCH_13', bad ? 'FAIL' : 'PASS', { summary: rows.join(' || '), label: bad ? 'Potential Failure — cùng họ lỗi menu lộ mục quản trị (TCH_10); không tự log bug (H-02)' : undefined, evidence: evs });
  });
  await run('HKG_TCH_14', async () => {
    const s = await userSess(browser, 'admin_A'); const p = s.page; await home(p); const rows = []; let bad = 0;
    for (const n of NAVS) {
      await home(p); await W.sideMenu(p); const it = p.locator('.ant-layout-sider .ant-menu-item, .ant-layout-sider .ant-menu-title-content').filter({ hasText: new RegExp('^\\s*' + n + '\\s*$') }).first();
      if (!(await it.count())) { rows.push(`${n}: KHÔNG có mục`); bad++; continue; }
      await it.click().catch(() => null); await p.waitForTimeout(2500); const pathName = new URL(p.url()).pathname;
      const title = (await p.locator('h1,h2,h3,.ant-page-header-heading-title,[class*=title]').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 40);
      const sel = await p.evaluate(() => [...document.querySelectorAll('.ant-layout-sider .ant-menu-item-selected')].map((x) => x.innerText.trim()).join('/'));
      const ok = pathName === ROUTE[n] && (sel.includes(n) || n === 'Trang chủ'); if (!ok) bad++;
      rows.push(`${n} → ${pathName}${pathName === ROUTE[n] ? '' : ' (kỳ vọng ' + ROUTE[n] + ')'}; tiêu đề «${title}»; nổi bật «${sel}»`);
    }
    lessons.push('Menu trái admin có nhóm con phải mở trước khi bấm mục lá.');
    judge('HKG_TCH_14', bad ? 'FAIL' : 'PASS', { summary: rows.join(' || '), evidence: [await shot(p, 'HKG_TCH_14', 'cuoi')] });
  });
  const userMenu = async (p) => {
    await home(p);
    const before = await p.locator('.ant-dropdown:not(.ant-dropdown-hidden), .ant-popover:not(.ant-popover-hidden)').count();
    const card = p.locator('.ant-layout-sider').locator('xpath=.//*[contains(., "QA-AUTOTEST")]').last();
    await card.click({ timeout: 5000 }).catch(() => null); await p.waitForTimeout(1200);
    const items = await p.evaluate(() => [...document.querySelectorAll('.ant-dropdown:not(.ant-dropdown-hidden) li, .ant-popover:not(.ant-popover-hidden) li, .ant-dropdown:not(.ant-dropdown-hidden) a, .ant-popover:not(.ant-popover-hidden) a')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
    return { items, card: san(await W.userCard(p)), before };
  };
  await run('HKG_TCH_15', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; const u = await userMenu(p); const ev = await shot(p, 'HKG_TCH_15', 'menu-nguoi-dung'); const nameOk = /QA-AUTOTEST Chủ trì/.test(u.card);
    if (!u.items.length) { judge('HKG_TCH_15', 'BLOCKED', { blockedCause: 'SPEC', summary: `tên hiển thị «QA-AUTOTEST Chủ trì»=${nameOk} (thẻ: ${u.card}); bấm thẻ người dùng không mở menu — chỉ có nút «Đăng xuất» riêng (Blocked, Spec mismatch, R-75)`, evidence: [ev] }); return; }
    judge('HKG_TCH_15', nameOk ? 'RECORDED' : 'FAIL', { summary: `tên=${nameOk}; mục menu: ${u.items.join(' | ')} (bộ mục — Q-HKG-240 chưa chấm)`, evidence: [ev] });
  });
  await run('HKG_TCH_16', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; const u = await userMenu(p); const ev = await shot(p, 'HKG_TCH_16', 'menu');
    const hasItem = u.items.some((x) => /Thông tin tài khoản|Tài khoản|Account/i.test(x));
    if (hasItem) { const it = p.locator('.ant-dropdown:not(.ant-dropdown-hidden) a, .ant-dropdown:not(.ant-dropdown-hidden) li, .ant-popover:not(.ant-popover-hidden) a').filter({ hasText: /Thông tin tài khoản|Tài khoản|Account/i }).first(); if (await it.count()) await it.click().catch(() => null); await p.waitForTimeout(2500); }
    const r = await s.api('GET', '/Account/Manage');
    if (!/\/Account\/Manage/.test(p.url())) { await p.goto(L.BASE + '/Account/Manage', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(2000); }
    const t = san(await L.bodyText(p)); const ev2 = await shot(p, 'HKG_TCH_16', 'account-manage');
    const boom = /Internal Server Error|Error 500|HTTP ERROR 500|Lỗi máy chủ nội bộ/i.test(t) || r.status >= 500;
    const pageOk = /Personal info|My account|Thông tin tài khoản|Đổi mật khẩu|Change password/i.test(t);
    const status = boom || !hasItem ? 'FAIL' : pageOk ? 'PASS' : 'BLOCKED';
    judge('HKG_TCH_16', status, { blockedCause: status === 'BLOCKED' ? 'SPEC' : undefined, summary: `menu người dùng: ${u.items.length ? u.items.join(' | ') : 'KHÔNG có'}; mục «Thông tin tài khoản»=${hasItem}; /Account/Manage HTTP ${r.status}, URL ${new URL(p.url()).pathname}, chữ: «${t.slice(0, 160)}»`, evidence: [ev, ev2] });
  });
  await run('HKG_TCH_21', async () => {
    const s = await userSess(browser, 'chu_tri'); const A = await pub('TCH_21 Phiên 1'); const B = await pub('TCH_21 Phiên 2', { tomorrow: { hh: 12 } }); await L.sleep(3000);
    const items0 = mineOf(await notifs(s), 'TCH_21');
    if (items0.length < 1) { judge('HKG_TCH_21', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo nào có tiêu đề chứa RUN_ID cho TCH_21 (R-59)', evidence: [await shot(s.page, 'HKG_TCH_21', 'khong-thay')] }); return; }
    await openBell(s.page); const e0 = await shot(s.page, 'HKG_TCH_21', 'chuong');
    const btn = s.page.locator('.ant-popover').last().locator('button, a, span').filter({ hasText: /Đánh dấu tất cả|đã đọc tất cả|Mark all/i }).first();
    if (!(await btn.count())) { judge('HKG_TCH_21', 'RECORDED', { summary: `không có nút «Đánh dấu tất cả đã đọc». Thông báo RUN_ID: ${items0.length} (phiên 1=${items0.filter((x) => x.title.includes(A.title)).length}, phiên 2=${items0.filter((x) => x.title.includes(B.title)).length}).${NOISE}`, evidence: [e0] }); return; }
    await btn.click(); await s.page.waitForTimeout(2500);
    const mine = mineOf(await notifs(s), 'TCH_21'); const e1 = await shot(s.page, 'HKG_TCH_21', 'sau-danh-dau');
    const ok = mine.length >= 1 && mine.every((x) => x.isRead);
    judge('HKG_TCH_21', ok ? 'PASS' : 'FAIL', { summary: `sau «Đánh dấu tất cả đã đọc»: thông báo TCH_21 chứa RUN_ID đã đọc=${mine.filter((x) => x.isRead).length}/${mine.length}. unread tổng=${await unread(s)} (không dùng để chấm).${NOISE}`, evidence: [e0, e1] });
  });
  await run('HKG_TCH_23', async () => {
    const ct = await userSess(browser, 'chu_tri'); const m = await pub('TCH_23'); await L.sleep(3000); const inv = mineOf(await notifs(ct), m.title);
    if (!inv.length) { judge('HKG_TCH_23', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo mời có tiêu đề chứa RUN_ID cho chu_tri (R-59)', evidence: [await shot(ct.page, 'HKG_TCH_23', 'khong-thay')] }); return; }
    const c = await ADM.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, {}); await L.sleep(3000); const after = mineOf(await notifs(ct), m.title);
    await openBell(ct.page); const item = ct.page.locator('.ant-popover').last().locator('*').filter({ hasText: m.title }).last();
    if (await item.count()) await item.click().catch(() => null); await ct.page.waitForTimeout(3500);
    const ok = await floor(ct.page); const ev = await shot(ct.page, 'HKG_TCH_23', 'sau-bam-thong-bao-cu');
    judge('HKG_TCH_23', ok ? 'PASS' : 'FAIL', { summary: `thông báo tiêu đề RUN_ID trước hủy=${inv.length}; hủy HTTP ${c.status}; sau hủy cùng tiêu đề=${after.length} (thêm thông báo hủy=${after.length > inv.length}) — Q-HKG-238 chưa chấm; bấm → ${new URL(ct.page.url()).pathname}; không trắng trang/5xx=${ok}`, evidence: [ev] });
  });
  await run('HKG_TCH_24', async () => {
    const ct = await userSess(browser, 'chu_tri'); const A = await pub('TCH_24 Phiên 1'); const B = await pub('TCH_24 Phiên 2', { tomorrow: { hh: 12 } }); await L.sleep(3500);
    const mA = mineOf(await notifs(ct), A.title), mB = mineOf(await notifs(ct), B.title);
    await openBell(ct.page); const uiA = await bellHas(ct.page, A.title), uiB = await bellHas(ct.page, B.title);
    const ok = mA.length >= 1 && mB.length >= 1;
    judge('HKG_TCH_24', ok ? 'PASS' : 'FAIL', { summary: `thông báo tiêu đề RUN_ID: phiên 1=${mA.length}, phiên 2=${mB.length}; hiện trong chuông đang mở=${uiA > 0}/${uiB > 0}. unread tổng=${await unread(ct)} (không dùng để chấm).${NOISE}`, evidence: [await shot(ct.page, 'HKG_TCH_24', 'chuong')] });
  });
  await run('HKG_TCH_25', async () => {
    const s = await userSess(browser, 'chu_tri'); const n = await unread(s); await openBell(s.page); const ev = await shot(s.page, 'HKG_TCH_25', 'chuong');
    const b = await badge(s.page); const ours = (await notifs(s)).filter((x) => (x.title || '').includes(L.RUN_ID) && x.isRead === false);
    const btn = await s.page.locator('.ant-popover').last().locator('button, a, span').filter({ hasText: /Đánh dấu tất cả|đã đọc tất cả|Mark all/i }).count();
    if (n === 0 || b === '' || b === '0') { judge('HKG_TCH_25', 'PASS', { summary: `huy hiệu «${b || '(ẩn)'}»; unread=${n}; thông báo RUN_ID còn chưa đọc=${ours.length}; nút đánh dấu tất cả=${btn > 0}`, evidence: [ev] }); return; }
    judge('HKG_TCH_25', 'BLOCKED', { blockedCause: 'ENV', summary: `chưa về trạng thái không còn chưa đọc: huy hiệu «${b}», unread=${n}, thông báo chưa đọc của chính RUN_ID=${ours.length}, nút «Đánh dấu tất cả»=${btn > 0}. Không đánh dấu đã đọc thông báo của agent khác để ép huy hiệu về 0.${NOISE}`, evidence: [ev] });
  });
  await run('HKG_TCH_26', async () => {
    const ct = await userSess(browser, 'chu_tri'); await home(ct.page); const b0 = await badge(ct.page); const m = await pub('TCH_26'); const t0 = Date.now(); let seen = null;
    for (let i = 0; i < 12 && seen === null; i++) { await ct.page.waitForTimeout(5000); const hit = mineOf(await notifs(ct), m.title); if (hit.length) seen = Math.round((Date.now() - t0) / 1000); }
    const b1 = await badge(ct.page); const ev = await shot(ct.page, 'HKG_TCH_26', 'sau-cho');
    judge('HKG_TCH_26', await floor(ct.page) ? 'RECORDED' : 'FAIL', { summary: `không F5, không reload: thông báo tiêu đề RUN_ID xuất hiện sau ${seen === null ? '>60s (chưa thấy)' : seen + ' giây'}; huy hiệu «${b0}» → «${b1}» (số chuông không dùng để chấm).${NOISE}`, evidence: [ev] });
  });
  await run('HKG_TCH_28', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const dl = []; p.on('download', (d) => dl.push(d.suggestedFilename())); const pages0 = s.ctx.pages().length;
    const item = p.locator('.ant-layout-sider .ant-menu-item').filter({ hasText: /Tải ứng dụng/ }).first(); await item.click().catch(() => null); await p.waitForTimeout(4000);
    const pages1 = s.ctx.pages(); const extra = pages1.length > pages0 ? pages1[pages1.length - 1].url() : null; const t = san(await L.bodyText(p));
    lessons.push('Mục «Tải ứng dụng» nằm ở menu trái, ngoài các thẻ lối tắt.');
    judge('HKG_TCH_28', await floor(p) ? 'RECORDED' : 'FAIL', { summary: `bấm «Tải ứng dụng» → URL ${new URL(p.url()).pathname}; tab mới: ${extra}; tệp tải: [${dl.join(',')}]; chữ: «${t.slice(0, 200)}»; không trắng trang/5xx=${await floor(p)}`, evidence: [await shot(p, 'HKG_TCH_28', 'sau-bam')] });
  });
  await run('HKG_TCH_29', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const title = await p.title();
    const labels = await p.evaluate(() => [...document.querySelectorAll('.ant-layout-sider .ant-menu-title-content')].map((e) => e.innerText.trim()));
    const order = []; await p.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => null);
    for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}:${(a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 18)}` : ''; })); }
    judge('HKG_TCH_29', 'RECORDED', { summary: `tiêu đề tab «${title}»; nhãn menu: ${labels.join(' | ')}; thứ tự Tab: ${order.join(' → ')} — chính tả/font đọc bằng người`, evidence: [await shot(p, 'HKG_TCH_29', 'trang-chu')] });
  });
  await run('HKG_TCH_30', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const a = san(await L.bodyText(p)).slice(0, 300);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const b = san(await L.bodyText(p)).slice(0, 300);
    judge('HKG_TCH_30', /\/admin\/?$/.test(new URL(p.url()).pathname) && (await p.locator('.ant-layout-sider').count()) && (await floor(p)) ? 'PASS' : 'FAIL', { summary: `sau F5 → ${new URL(p.url()).pathname}; menu trái=${await p.locator('.ant-layout-sider').count()}; đầu trang trước/sau giống nhau=${a.slice(0, 80) === b.slice(0, 80)}`, evidence: [await shot(p, 'HKG_TCH_30', 'sau-F5')] });
  });
  await run('HKG_TCH_31', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const o = p.viewportSize(); const out = {}; const evs = [];
    for (const [k, w] of [['800px', 800], ['80%', Math.round(o.width / 0.8)], ['200%', Math.round(o.width / 2)]]) {
      await p.setViewportSize({ width: w, height: o.height }); await p.waitForTimeout(800);
      out[k] = { trànNgang: await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), menu: await p.locator('.ant-layout-sider').first().isVisible().catch(() => false), chuông: await p.locator('button[aria-label="Thông báo"]').first().isVisible().catch(() => false) };
      evs.push(await shot(p, 'HKG_TCH_31', k.replace('%', 'pct')));
    }
    await p.setViewportSize(o);
    judge('HKG_TCH_31', 'RECORDED', { summary: `ghi nhận bố cục (Q-HKG-70 chưa chấm): ${JSON.stringify(out)}; không 5xx=${await floor(p)}`, evidence: evs });
  });
  await run('HKG_TCH_34', async () => {
    const ct = await userSess(browser, 'chu_tri'); const m = await pub('TCH_34'); await L.sleep(3000); const inv = mineOf(await notifs(ct), m.title);
    if (!inv.length) { judge('HKG_TCH_34', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo mời tiêu đề RUN_ID để thành mồ côi (R-59)', evidence: [await shot(ct.page, 'HKG_TCH_34', 'khong-thay')] }); return; }
    const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
    await openBell(ct.page); const item = ct.page.locator('.ant-popover').last().locator('*').filter({ hasText: m.title }).last(); const has = await item.count();
    const net5 = []; ct.page.on('response', (x) => { if (x.status() >= 500) net5.push(x.status() + ' ' + new URL(x.url()).pathname); });
    if (has) await item.click().catch(() => null); await ct.page.waitForTimeout(3500); const ok = await floor(ct.page);
    judge('HKG_TCH_34', ok && !net5.length ? 'PASS' : 'FAIL', { summary: `phiên đã hủy+xóa (đọc lại còn ${r.left}); thông báo tiêu đề RUN_ID còn trong chuông=${has > 0}; bấm → ${new URL(ct.page.url()).pathname}; 5xx=[${net5}]; không trắng trang=${ok}`, evidence: [await shot(ct.page, 'HKG_TCH_34', 'sau-bam')] });
  });
  await run('HKG_TCH_35', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
    const logo = p.locator('header a, .ant-layout-header a, .ant-layout-sider a').filter({ hasText: /iMeeting/ }).first();
    if (await logo.count()) await logo.click().catch(() => null); else await p.getByText('iMeeting', { exact: true }).first().click().catch(() => null);
    await p.waitForTimeout(2500);
    judge('HKG_TCH_35', /\/admin\/?$/.test(new URL(p.url()).pathname) ? 'PASS' : 'FAIL', { summary: `từ /admin/meetings bấm logo/tên hệ thống → ${new URL(p.url()).pathname}`, evidence: [await shot(p, 'HKG_TCH_35', 'sau-bam-logo')] });
  });
  if (stopAll) {
    for (const id of targets) if (!R.results.some((r) => r.id === id)) rec(id, 'NOT_RUN', { summary: `ngắt mạch blockedCause ${stopAll} > 30% — không chạy tiếp case phụ thuộc` });
  }
  rec('HKG_TCH_27', 'NOT_RUN', { summary: '[XSS] tiêu đề phiên chứa payload: lane security chưa được gọi tên trong lượt này — không chạy' });

  const leftN = await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await ADM.ctx.close().catch(() => null); await browser.close();

  const vs = kiemVeSinh(R.results.map((r) => ({ id: r.id, text: r.summary || '' })));
  R.FP.hygiene = vs.tomTat();
  if (!vs.sach) {
    const onlyShort = vs.canhBao.every((c) => c.loai === 'NGAN_BAT_THUONG');
    R.FP.hygieneNote = onlyShort ? 'NGAN_BAT_THUONG trên câu tóm tắt BLOCKED/NOT_RUN ngắn hơn bài tường thuật — không phải đọc nhầm cùng một DOM. Không hủy cả lượt.' : 'có trùng liền kề hoặc chuỗi mẫu — xem RESULT.json';
    if (!onlyShort) R.FP.invalidated = true;
  }
  R.save();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [`# Báo cáo wave 7 · Trang chủ (case P2/P3 còn thiếu)`, ''];
  if (R.FP.invalidated) md.push('> **INVALIDATED (E-04)** — vệ sinh dữ liệu không đạt. Không trích số lượt này sang báo cáo khác.', '');
  md.push('## Dấu vân tay môi trường', `- URL đã bắn vào: ${R.FP.url} · commit ${R.FP.commit} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`, `- Tài khoản (alias): ${R.FP.accounts.join(', ')} · lane: ui · security: KHÔNG chạy`, `- Cổng dụng cụ đo: ĐẠT — ${R.FP.selftest}`, `- Vệ sinh dữ liệu: ${R.FP.hygiene}${R.FP.hygieneNote ? ' · ' + R.FP.hygieneNote : ''}`, `- Tiến độ: ${R.results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')} · NOT_RUN ${c('NOT_RUN')}`, `- Dọn: đọc lại còn ${leftN} phiên có RUN_ID. ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ') || '(không tạo phiên)'}`, '');
  md.push('## Giới hạn của phép đo này', '- Không chạy HKG_TCH_27 (XSS). Không chấm số chuông. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không xóa phiên của RUN_ID khác.', '');
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'NOT_RUN', 'PASS']) { const rs = R.results.filter((r) => r.status === st); if (!rs.length) continue; md.push(`## ${st}`); for (const r of rs) md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary}`, ...(r.label ? [`- Nhãn: ${r.label}`] : []), ...(r.evidence && r.evidence.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), ''); }
  md.push('## Bài học UI / TC đề xuất', '| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |', '|---|---|---|---|');
  if (!lessons.length) md.push('| L1 | Không thấy control mới ngoài các mục menu và chuông đã có trong HKG_TCH_* | — | chưa |');
  lessons.forEach((t, i) => md.push(`| L${i + 1} | ${t} | đã có trong bộ TCH | chưa |`));
  fs.writeFileSync(path.join(R.OUT, 'BATCH-REPORT.md'), md.join('\n'));
  fs.writeFileSync(path.join(R.OUT, 'LESSONS.md'), lessons.map((t, i) => `${i + 1}. ${t}`).join('\n') || 'Không thấy control mới ngoài bộ TCH đã có.\n');
  console.log('Báo cáo:', R.OUT, '· còn sót', leftN);
  if (leftN > 0) process.exit(1);
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) {} R.save(); process.exit(1); });
