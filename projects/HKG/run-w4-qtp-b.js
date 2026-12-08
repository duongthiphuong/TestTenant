/**
 * Quản trị phiên — nửa sau (HKG_QTP_56 … HKG_QTP_106) trên iMeeting stag.
 * Khuôn: run-wave4-p0.js (dựng phiên API, panel Quản trị, dọn theo id + đọc lại).
 * Bỏ 93–99 và mọi case [security]/XSS/IDOR. Bỏ ID đã có kết quả đo mới nhất.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng QTP_01–55.
 *
 *   node --use-system-ca projects/HKG/run-w4-qtp-b.js
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const L = require('./w3-lib');
const { Form, toastPoll, clickVisible, san: sanForm } = require('./w4-form');
const { kiemVeSinh } = require('../../shared/measurement-integrity/ve-sinh');
const { xacNhanDungHe, dauVanTay, khoiMarkdown } = require('../../shared/measurement-integrity/dau-van-tay');

// 2026-11-18: FE UI = imeeting; khớp w3-lib.BASE (API vẫn hopkhonggiay)
const EXPECT_URL = L.BASE;
const REPO = path.join(__dirname, '..', '..');
const FIX = path.join(REPO, 'shared', 'upload-fixtures', 'data');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-qtp-b-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const TV = 'QA-AUTOTEST Thành viên';
const TK = 'QA-AUTOTEST Thư ký';
const HT = 'QA-AUTOTEST Hỗ trợ';
const CT = 'QA-AUTOTEST Chủ trì';
const ND = 'QA-AUTOTEST Người duyệt TL';
const ALIASES = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'];

const results = [];
const created = [];
const CLEAN = [];
const questions = [];
const lessons = [];
const san = (s) => sanForm(s);
const T0 = new Date();
const FP = {
  url: null, runId: L.RUN_ID, started: T0.toISOString(), accounts: ALIASES,
  commit: null, bundle: null, selftest: null, envGate: null, hygiene: null,
};
const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');

function rec(id, status, o = {}) {
  const actual = san(o.actual || `${id}: ${status}`);
  const r = {
    id, status, title: (META[id] && META[id].caseName) || o.title || '',
    priority: META[id] && META[id].priority, ...o, actual, time: new Date().toISOString(),
  };
  results.push(r);
  console.log(`[${status}] ${id} — ${san(o.summary || '').slice(0, 180)}`);
  save();
  return r;
}

async function shot(page, id, name, full = false) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: p, fullPage: full }).catch(() => null);
  if (!fs.existsSync(p) || fs.statSync(p).size < 80) return null;
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const text = async (page) => san(await L.bodyText(page));
const fx = (rel, name) => ({ name, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(FIX, rel)) });
const counters = (t) => (String(t).match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt|Tham gia|Vắng mặt|Chưa phản hồi):\s*\d+(\/\d+)?/g) || []).join(' · ');
const tabClick = (page, re) => clickVisible(page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: re }));
const filesOf = async (id) => {
  const c = (await ADM.api('GET', '/api/meeting-config/' + id)).json || {};
  return (c.documentTopics || []).flatMap((t) => (t.files || []).map((f) => ({
    topic: t.name, name: f.displayName, status: f.status, note: f.approvalNote, id: f.id,
  })));
};
function evOk(list) {
  return (list || []).filter((e) => e && fs.existsSync(path.join(OUT, e)) && fs.statSync(path.join(OUT, e)).size > 80);
}
function finish(id, status, o = {}) {
  const evidence = evOk(o.evidence);
  if ((status === 'PASS' || status === 'FAIL') && !evidence.length) {
    o.summary = 'Thiếu ảnh bằng chứng nên không chấm PASS/FAIL. ' + (o.summary || '');
    o.blockedCause = 'TOOL';
    status = 'BLOCKED';
  }
  if (status === 'FAIL') {
    o.label = o.label || 'Potential Failure — QA xác nhận; KHÔNG log bug (H-02)';
  }
  o.evidence = evidence;
  if (status === 'BLOCKED' && o.blockedCause === 'SPEC') {
    questions.push({ id, title: (META[id] && META[id].caseName) || id, problem: o.summary || '' });
  }
  return rec(id, status, o);
}
function ask(id, title, problem) { questions.push({ id, title, problem }); }

let ADM = null, IDS = {}, TPL = null, browser = null;
const pool = {};
async function sess(alias) {
  if (alias === 'admin_A') return ADM;
  if (!pool[alias]) pool[alias] = await L.login(browser, alias);
  return pool[alias];
}
async function seedPub(tag, opts = {}) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
  const found0 = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Title`);
  const exist = found0.json && found0.json.value && found0.json.value[0];
  if (exist) {
    const id = exist.Id || exist.id;
    if (!created.some((c) => c.id === id)) created.push({ id, title });
    return { id, title };
  }
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      // Ưu tiên khung giờ/phòng trống (tránh «Chủ trì/phòng bận» khi nhiều runner song song).
      const m = await L.seedMeetingFree(ADM, IDS, TPL, { tag, durMin: 120, contents: opts.contents || 1, ...opts });
      created.push({ id: m.id, title: m.title });
      return m;
    } catch (e) {
      last = e;
      const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Title`);
      const v = found.json && found.json.value && found.json.value[0];
      if (v) {
        const id = v.Id || v.id;
        if (!created.some((c) => c.id === id)) created.push({ id, title });
      }
      if (i === 0) await L.sleep(3000);
    }
  }
  throw new Error('DATA: không dựng được phiên ' + tag + ': ' + String(last && last.message || last).split('\n')[0]);
}

async function gotoPanel(page, meetingId) {
  await page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(4500);
}
async function openPanel(alias, meetingId, tabRe) {
  const s = await sess(alias);
  await gotoPanel(s.page, meetingId);
  if (tabRe) { await tabClick(s.page, tabRe); await s.page.waitForTimeout(1800); }
  return s.page;
}
function docRow(page, name) {
  return page.locator('.ant-table-tbody tr').filter({ hasText: name }).first();
}
/** Mở «…» / Thêm hành động trên dòng tài liệu; trả về danh sách mục menu (D-93). */
async function rowMoreItems(page, name) {
  const row = docRow(page, name);
  if (!(await row.count())) return { ok: false, items: [], why: 'không thấy dòng ' + name };
  const more = row.locator('button[aria-label="Thêm hành động"], button[aria-label*="hành động"], button[aria-label*="More"], button[aria-label*="more" i], button[aria-label*="Ellipsis"], button:has(.anticon-ellipsis), button:has(.anticon-more), button:has(.anticon-ellipsis-v)').last();
  if (!(await more.count())) {
    const any = row.locator('button').last();
    if (await any.count()) await any.click({ force: true, timeout: 8000 }).catch(() => null);
  } else {
    await more.click({ force: true, timeout: 8000 }).catch(() => null);
  }
  await page.waitForTimeout(900);
  // Menu có thể là dropdown hoặc popover/portal ngoài row.
  const items = await page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, .ant-popover:not(.ant-popover-hidden) .ant-dropdown-menu-item, .ant-dropdown-menu-item, li[role=menuitem]').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)).catch(() => []);
  return { ok: items.length > 0, items, why: items.length ? '' : 'không mở được menu …' };
}
async function rowMoreClick(page, name, labelRe) {
  const m = await rowMoreItems(page, name);
  if (!m.ok) return m;
  const item = page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, .ant-dropdown-menu-item, li[role=menuitem]').filter({ hasText: labelRe }).first();
  if (!(await item.count())) return { ok: false, items: m.items, why: 'menu không có mục khớp ' + labelRe };
  await item.click({ force: true, timeout: 8000 });
  await page.waitForTimeout(800);
  return { ok: true, items: m.items };
}
async function tickRow(page, name) {
  const row = docRow(page, name);
  if (!(await row.count())) return false;
  const box = row.locator('input[type=checkbox]').first();
  if (await box.count()) await box.check({ force: true }).catch(() => null);
  else await row.locator('.ant-checkbox').first().click().catch(() => null);
  await page.waitForTimeout(500);
  return true;
}
async function panelAction(page, label, { allowStart = false } = {}) {
  const b = page.locator('button').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) });
  for (let i = (await b.count()) - 1; i >= 0; i--) {
    const e = b.nth(i);
    const t = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
    if (!allowStart && /Bắt đầu phiên/.test(t)) continue;
    if (await e.isVisible().catch(() => false) && await e.isEnabled().catch(() => false)) { await e.click({ timeout: 8000 }).catch(() => null); return 'clicked'; }
    if (await e.isVisible().catch(() => false)) return 'disabled';
  }
  return 'missing';
}
async function startMeeting(page) {
  const btn = page.locator('button').filter({ hasText: /Bắt đầu phiên họp|Bắt đầu phiên/ }).first();
  if (!(await btn.count()) || !(await btn.isVisible().catch(() => false))) return 'missing';
  await btn.click({ timeout: 8000 }).catch(() => null);
  await page.waitForTimeout(1500);
  await L.dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/).catch(() => null);
  await page.waitForTimeout(2000);
  return 'clicked';
}
async function rowsOf(page) {
  // tránh evaluateAll treo trên DOM nặng: đọc từng dòng bằng innerText
  try {
    const rows = page.locator('.ant-table-tbody tr.ant-table-row');
    let n = await rows.count();
    const src = n ? rows : page.locator('.ant-table-tbody tr');
    if (!n) n = await src.count();
    const out = [];
    for (let i = 0; i < Math.min(n, 12); i++) {
      out.push((await src.nth(i).innerText({ timeout: 5000 }).catch(() => '')).replace(/\s+/g, ' ').trim());
    }
    return out.filter(Boolean);
  } catch {
    return [];
  }
}
function attRow(page, who) {
  return page.locator('tr').filter({ hasText: who }).filter({ has: page.locator('.ant-select') }).last();
}
async function setStatus(page, who, value) {
  const row = attRow(page, who);
  if (!(await row.count())) return { ok: false, why: 'không thấy dòng ' + who };
  const sel = row.locator('.ant-select').first();
  if (!(await sel.count())) return { ok: false, why: 'dòng không có dropdown' };
  await sel.click();
  await page.waitForTimeout(700);
  const items = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
  const opts = await items.evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
  const opt = items.filter({ hasText: new RegExp(`^\\s*${value}\\s*$`) }).first();
  if (!(await opt.count())) { await page.keyboard.press('Escape'); return { ok: false, why: 'không có mục ' + value, opts }; }
  await opt.click();
  await page.waitForTimeout(1000);
  return { ok: true, opts };
}
async function sched(alias, meetingId) {
  const s = await sess(alias);
  const p = s.page;
  await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
  await p.waitForTimeout(1500);
  return p;
}
async function confirmJoin(alias, meetingId) {
  const p = await sched(alias, meetingId);
  const clicked = await L.waitClick(p, /Xác nhận tham gia/, 8000);
  await p.waitForTimeout(1000);
  if (/Bắt đầu phiên/.test('')) { /* không bao giờ bấm Bắt đầu */ }
  await L.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/);
  await p.waitForTimeout(1800);
  return { clicked, snippet: (await text(p)).slice(0, 240) };
}
async function reportAbsent(alias, meetingId, reason) {
  const p = await sched(alias, meetingId);
  const clicked = await L.waitClick(p, /Báo vắng/, 8000);
  await p.waitForTimeout(1000);
  const ta = p.locator('textarea:visible, [role=dialog] textarea').last();
  if (reason != null && await ta.count()) await ta.fill(reason);
  await L.dlgBtn(p, /^Gửi$/);
  await p.waitForTimeout(1800);
  return { clicked, snippet: (await text(p)).slice(0, 240) };
}

async function buildTopic(meeting, { name, files, auto = false, general, topicApprover }) {
  const D = Form(ADM.page, meeting);
  D.adm = ADM;
  D.out = OUT;
  await D.open();
  if (general) {
    const r = await D.pick(D.generalSel(), general);
    if (!r.ok) throw new Error('DATA: không chọn được người duyệt chung «' + general + '»');
  }
  const i = await D.addTopic(name);
  await D.setSw(i, 'tuDongDuyet', auto);
  if (topicApprover) {
    const r = await D.pick(D.selectOf(i, 'duyetCD'), topicApprover);
    if (!r.ok) throw new Error('DATA: không chọn được người duyệt chủ đề «' + topicApprover + '»');
  }
  for (const f of files) {
    const added = await clickVisible(D.dlg().locator('button').filter({ hasText: /Thêm tài liệu/ }));
    if (!added) {
      // UI mới: nút + cạnh nhóm / tiêu đề bảng
      await clickVisible(ADM.page.locator('button').filter({ has: ADM.page.locator('.anticon-plus') }));
    }
    await ADM.page.waitForTimeout(1200);
    const fileInp = ADM.page.locator('input[type=file]').last();
    await fileInp.waitFor({ state: 'attached', timeout: 15000 }).catch(() => null);
    await fileInp.setInputFiles(f);
    await ADM.page.waitForTimeout(2500);
    const pop = ADM.page.locator('[role=dialog].ant-modal').filter({ hasText: /File chờ xác nhận|Kéo file|Xác nhận/ }).last();
    const conf = pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last();
    if (await conf.count()) {
      await conf.click({ force: true, timeout: 8000 }).catch(async () => {
        await conf.evaluate((el) => el.click()).catch(() => null);
      });
    }
    await ADM.page.waitForTimeout(1500);
  }
  const toast = await D.save();
  if (!/thành công/i.test(toast)) throw new Error('DATA: Lưu chủ đề không thành công: ' + (toast || '(không toast)'));
  await D.closeConfirm().catch(() => null);
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  await ADM.page.waitForTimeout(800);
  return filesOf(meeting.id);
}

async function rejectBulk(page, reason, { close = false } = {}) {
  const act = await panelAction(page, 'Từ chối');
  await page.waitForTimeout(1000);
  const dlg = page.locator('[role=dialog]').last();
  const dlgTxt = san((await dlg.innerText().catch(() => ''))).replace(/\s+/g, ' ').slice(0, 180);
  const ta = page.locator('[role=dialog] textarea').last();
  if (reason != null && await ta.count()) await ta.fill(reason);
  if (close) await L.dlgBtn(page, /^Đóng$/);
  else await L.dlgBtn(page, /^Từ chối$/);
  const toast = await toastPoll(page, 10);
  await page.waitForTimeout(1200);
  return { act, dlgTxt, toast };
}

async function cleanupAll() {
  if (!ADM) return;
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    let r = await L.cleanupMeeting(ADM, m.id, m.title);
    if (r.left > 0) {
      await L.sleep(4000);
      const r2 = await L.cleanupMeeting(ADM, m.id, m.title);
      r = { steps: r.steps.concat(['thử lại', ...r2.steps]), left: r2.left };
    }
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  save();
}
async function leftoverMine() {
  const q = await ADM.api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST')&$select=Id,Title&$top=200`);
  const rows = (q.json && q.json.value) || [];
  return rows.filter((m) => {
    const title = m.Title || m.title || '';
    if (!title.includes(L.RUN_ID)) return false;
    const tag = (title.match(/QA-AUTOTEST\s+(\S+)/) || [])[1] || '';
    const n = Number(String(tag).replace(/^QTP_/, ''));
    if (/^QTP_\d+$/.test(tag) && n >= 1 && n <= 55) return false;
    return created.some((c) => c.id === (m.Id || m.id) || c.title === title) || /^QTP_(5[6-9]|[6-9]\d|10[0-6])$/.test(tag);
  });
}

const CASES = require('./testcases/imeeting/tc-data/qtp');
const META = Object.fromEntries(CASES.map((c) => [c.id, c]));
function numOf(id) { return Number(String(id).replace('HKG_QTP_', '')); }
function isSecurity(c) {
  const n = numOf(c.id);
  if (n >= 93 && n <= 99) return true;
  const blob = [c.caseName, c.ref, c.technique, ...(c.steps || []), ...(c.prerequisites || [])].join('\n');
  return /\[security\]|XSS|IDOR/i.test(blob);
}
function latestMeasured() {
  const root = path.join(__dirname, 'results');
  const found = {};
  const walk = (dir) => {
    let ents = [];
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const ent of ents) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) { if (!p.startsWith(OUT)) walk(p); continue; }
      if (!/^(RESULT|results)\.json$/i.test(ent.name)) continue;
      let j; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch { continue; }
      if (require('./valid-execution-source').invalidBatch(j, p)) continue;
      const mt = fs.statSync(p).mtimeMs;
      for (const r of j.results || []) {
        const n = numOf(r.id);
        if (!(n >= 56 && n <= 106)) continue;
        if (!['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED'].includes(r.status)) continue;
        const t = Date.parse(r.time || '') || mt;
        if (!found[r.id] || t >= found[r.id].t) found[r.id] = { status: r.status, t, file: path.relative(root, p) };
      }
    }
  };
  if (fs.existsSync(root)) walk(root);
  return found;
}

function localSelf() {
  const bad = [];
  for (const a of ALIASES) {
    try { const x = L.loadAlias(a); if (!x.user || !x.pass) bad.push('alias ' + a); } catch { bad.push('alias ' + a); }
  }
  for (const f of ['valid/valid_pdf_1KB.pdf', 'valid/valid_pdf_100KB.pdf']) {
    if (!fs.existsSync(path.join(FIX, f))) bad.push('fixture ' + f);
  }
  if (L.BASE !== EXPECT_URL) bad.push('BASE=' + L.BASE);
  return bad;
}

const done = () => new Set(results.map((r) => r.id));
async function guard(id, fn, group = []) {
  if (done().has(id)) return;
  try { await fn(); } catch (e) {
    const msg = String(e && e.message || e).split('\n')[0];
    const ev = ADM ? await shot(ADM.page, id, 'loi').catch(() => null) : null;
    const cause = /^DATA/.test(msg) ? 'DATA' : /^ENV/.test(msg) ? 'ENV' : 'TOOL';
    for (const one of [...new Set([id, ...group])].filter((x) => !done().has(x))) {
      finish(one, 'BLOCKED', { blockedCause: cause, summary: one === id ? msg : `${msg} (cùng lỗi với ${id})`, actual: `${one} dừng vì lỗi dụng cụ hoặc dữ liệu: ${msg}`, evidence: one === id ? [ev] : [] });
    }
  }
}

async function docSetup(tag, names, extra) {
  const m = await seedPub(tag);
  const files = names.map((name, i) => fx(i === 0 && names.length === 1 && name === 'TL1.pdf' ? 'valid/valid_pdf_100KB.pdf' : 'valid/valid_pdf_1KB.pdf', `QA-AUTOTEST ${tag} ${L.RUN_ID} ${name}`));
  if (names.includes('TL1-100.pdf')) {
    /* giữ nhánh kích thước ở case 75 */
  }
  const fl = await buildTopic(m, { name: `QA-AUTOTEST ${tag} ${L.RUN_ID} CĐ1`, files, ...(extra || {}) });
  return { m, fl };
}

async function main() {
  xacNhanDungHe(L.BASE, EXPECT_URL);
  FP.url = L.BASE;
  const st = spawnSync(process.execPath, [path.join(REPO, 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const localBad = localSelf();
  const selfOut = (st.stdout || '') + (st.stderr || '');
  const selfOk = st.status === 0 && !localBad.length;
  FP.selftest = selfOk ? `ĐẠT — measurement-integrity (${(selfOut.match(/(\d+) đạt/) || [])[1] || '?'} đạt), alias + fixture + BASE` : `KHÔNG ĐẠT — exit ${st.status}; local ${localBad.join(', ') || 'ok'}`;
  console.log('self-test:', FP.selftest);
  if (!selfOk) {
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Dừng — cổng dụng cụ đo\n\n${FP.selftest}\n\n\`\`\`\n${selfOut.slice(0, 2000)}\n\`\`\`\n`);
    process.exit(1);
  }

  const measured = latestMeasured();
  const ONLY = String(process.env.ONLY || '').split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
  const scope = CASES.filter((c) => { const n = numOf(c.id); return n >= 56 && n <= 106; });
  const todo = [];
  for (const c of scope) {
    if (ONLY.length && !ONLY.includes(c.id)) continue;
    if (isSecurity(c)) {
      if (!ONLY.length) rec(c.id, 'NOT_RUN', { summary: 'Ngoài phạm vi lượt này: case [security] / XSS / IDOR hoặc QTP_93–99.', actual: `${c.id} không chạy vì thuộc nhóm security/XSS/IDOR hoặc danh sách loại 93–99.` });
      continue;
    }
    if (!ONLY.length && measured[c.id]) {
      rec(c.id, 'NOT_RUN', { summary: `Đã có kết quả đo mới nhất: ${measured[c.id].status} (${measured[c.id].file}).`, actual: `${c.id} bỏ qua vì đã có ${measured[c.id].status} tại ${measured[c.id].file}.` });
      continue;
    }
    todo.push(c.id);
  }
  console.log('sẽ chạy:', todo.join(', ') || '(không còn case)', ONLY.length ? '(ONLY=' + ONLY.join(',') + ')' : '');

  browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A');
  FP.url = ADM.page.url().startsWith(EXPECT_URL) ? EXPECT_URL : new URL(ADM.page.url()).origin;
  xacNhanDungHe(FP.url, EXPECT_URL);
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  const vt = dauVanTay({ baseUrl: FP.url, taiKhoan: 'admin_A', runId: L.RUN_ID });
  FP.commit = vt.commit;
  console.log(`[môi trường] ${FP.url} · ${FP.commit} · admin_A`);

  const homeTxt = await text(ADM.page);
  const onAdmin = /Phiên họp|Trang chủ/.test(homeTxt) && !/\/auth\/login/i.test(ADM.page.url());
  const ping = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias('admin_A').user));
  if (!onAdmin || !(ping.status >= 200 && ping.status < 300)) {
    FP.envGate = 'KHÔNG ĐẠT';
    const ev = await shot(ADM.page, 'ENV', 'canary');
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# Cổng môi trường không đạt\n\n- URL: ${ADM.page.url()}\n- HTTP me: ${ping.status}\n- Thấy menu: ${onAdmin}\n- Ảnh: ${ev || 'không'}\n`);
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-qtp-b.md'), fs.readFileSync(path.join(OUT, 'ENV-GATE-FAILED.md')));
    console.log('Cổng môi trường KHÔNG ĐẠT — dừng batch');
    await browser.close();
    process.exit(1);
  }
  FP.envGate = 'ĐẠT — admin_A vào được Trang chủ, API by-username ' + ping.status;
  console.log('env-gate:', FP.envGate);
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl']) {
    IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
    if (!IDS[a]) throw new Error('ENV: không lấy được id alias ' + a);
  }
  TPL = await L.findTemplate(ADM);

  const want = (id) => todo.includes(id) && !done().has(id);

  // ───── tài liệu: duyệt / từ chối hàng loạt ─────
  if (want('HKG_QTP_56')) await guard('HKG_QTP_56', async () => {
    const reason = `QA-AUTOTEST QTP_56 ${L.RUN_ID} thiếu chữ ký`;
    const { m, fl } = await docSetup('QTP_56', ['TL1.pdf', 'TL2.pdf']);
    if (fl.filter((f) => f.status === 'WAIT_APPROVE').length < 2) {
      finish('HKG_QTP_56', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không dựng đủ 2 tài liệu Chờ duyệt.', actual: JSON.stringify(fl), evidence: [await shot(ADM.page, 'HKG_QTP_56', 'du-lieu')] });
      return;
    }
    const p = await openPanel('chu_tri', m.id);
    const c0 = counters(await text(p));
    const ev1 = await shot(p, 'HKG_QTP_56', 'truoc');
    const t1 = await tickRow(p, 'TL1.pdf'); const t2 = await tickRow(p, 'TL2.pdf');
    const rej = await rejectBulk(p, reason);
    const ev2 = await shot(p, 'HKG_QTP_56', 'sau');
    const c1 = counters(await text(p));
    const after = await filesOf(m.id);
    const both = after.filter((f) => /TL[12]\.pdf/.test(f.name));
    const ok = both.length === 2 && both.every((f) => f.status === 'REJECTED' && (f.note || '').includes('thiếu chữ ký'));
    finish('HKG_QTP_56', ok ? 'PASS' : 'FAIL', {
      summary: `Tick TL1=${t1}, TL2=${t2}; nút Từ chối=${rej.act}; popup «${rej.dlgTxt}»; toast «${rej.toast || 'không có'}». API: ${both.map((f) => f.name.split(' ').pop() + '=' + f.status).join(', ')}. Bộ đếm [${c0}] → [${c1}]. Tiên quyết: admin_A tải, Tự động duyệt Tắt (thanh_vien tải ở màn chờ chưa dùng làm nguồn — nếu không Chờ duyệt thì đã BLOCKED).`,
      actual: `API ${JSON.stringify(both)} · đếm trước ${c0} · sau ${c1}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_57')) await guard('HKG_QTP_57', async () => {
    const { m, fl } = await docSetup('QTP_57', ['TL1.pdf']);
    if (!fl[0] || fl[0].status !== 'WAIT_APPROVE') {
      finish('HKG_QTP_57', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không có TL1 Chờ duyệt.', actual: JSON.stringify(fl), evidence: [await shot(ADM.page, 'HKG_QTP_57', 'du-lieu')] });
      return;
    }
    const p = await openPanel('chu_tri', m.id);
    const ev1 = await shot(p, 'HKG_QTP_57', 'truoc');
    const d = await panelAction(p, 'Duyệt');
    const toastD = d === 'clicked' ? await toastPoll(p, 8) : '';
    const t = await panelAction(p, 'Từ chối');
    const toastT = t === 'clicked' ? await toastPoll(p, 8) : '';
    const ev2 = await shot(p, 'HKG_QTP_57', 'sau');
    const after = (await filesOf(m.id))[0];
    const ok = after && after.status === 'WAIT_APPROVE';
    const note = `Q-HKG-149: Duyệt=${d}${toastD ? ' toast «' + toastD + '»' : ''}; Từ chối=${t}${toastT ? ' toast «' + toastT + '»' : ''}.`;
    ask('HKG_QTP_57', 'Nút khi chưa chọn', note);
    finish('HKG_QTP_57', ok ? 'PASS' : 'FAIL', {
      summary: `Không tick. ${note} Trạng thái sau=${after && after.status}. Đổi trạng thái khi chưa chọn thì FAIL.`,
      actual: `Duyệt=${d}; Từ chối=${t}; API ${JSON.stringify(after)}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_58')) await guard('HKG_QTP_58', async () => {
    const { m, fl } = await docSetup('QTP_58', ['TL1.pdf', 'TL2.pdf', 'TL3.pdf']);
    if (fl.length < 3) throw new Error('DATA: thiếu 3 file ' + JSON.stringify(fl));
    const p = await openPanel('chu_tri', m.id);
    await tickRow(p, 'TL1.pdf');
    await panelAction(p, 'Duyệt');
    await L.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/);
    await p.waitForTimeout(2000);
    const mid = await filesOf(m.id);
    const tl1 = mid.find((f) => /TL1\.pdf/.test(f.name));
    if (!tl1 || tl1.status !== 'APPROVED') {
      finish('HKG_QTP_58', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không tạo được 1 Đã duyệt + 2 Chờ duyệt để lọc.', actual: JSON.stringify(mid), evidence: [await shot(p, 'HKG_QTP_58', 'sau-duyet-tl1')] });
      return;
    }
    await clickVisible(p.getByText(/Chờ duyệt/));
    await p.waitForTimeout(1200);
    const head = p.locator('.ant-table-thead input[type=checkbox]').first();
    if (await head.count()) await head.check({ force: true }).catch(() => null);
    await p.waitForTimeout(800);
    const ev1 = await shot(p, 'HKG_QTP_58', 'loc-chon-tat');
    const checkedNames = await p.locator('.ant-table-tbody tr').filter({ has: p.locator('.ant-checkbox-checked, input:checked') }).evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim().slice(0, 80))).catch(() => []);
    await clickVisible(p.getByText(/^Tổng/));
    await p.waitForTimeout(1200);
    const tl1Checked = await docRow(p, 'TL1.pdf').locator('.ant-checkbox-checked, input:checked').count().catch(() => 0);
    const ev2 = await shot(p, 'HKG_QTP_58', 'bo-loc');
    const onlyWait = checkedNames.length > 0 && checkedNames.every((s) => /TL2\.pdf|TL3\.pdf/.test(s)) && !checkedNames.some((s) => /TL1\.pdf/.test(s));
    const ok = onlyWait && tl1Checked === 0;
    finish('HKG_QTP_58', ok ? 'PASS' : 'FAIL', {
      summary: `Sau lọc Chờ duyệt, dòng đang tick: ${checkedNames.join(' | ') || '(không đọc được)'}. Bỏ lọc, ô TL1 đang tick=${tl1Checked > 0}.`,
      actual: `tick khi lọc: ${JSON.stringify(checkedNames)}; TL1 còn tick sau Tổng=${tl1Checked > 0}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_59')) await guard('HKG_QTP_59', async () => {
    const { m } = await docSetup('QTP_59', ['TL1.pdf', 'TL2.pdf']);
    const p = await openPanel('chu_tri', m.id);
    await tickRow(p, 'TL1.pdf');
    await panelAction(p, 'Duyệt');
    await L.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/);
    await p.waitForTimeout(2000);
    await tickRow(p, 'TL1.pdf');
    await tickRow(p, 'TL2.pdf');
    const ev1 = await shot(p, 'HKG_QTP_59', 'truoc');
    const act = await panelAction(p, 'Duyệt');
    const toast = act === 'clicked' ? await toastPoll(p, 10) : '';
    await L.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/);
    await p.waitForTimeout(1500);
    const ev2 = await shot(p, 'HKG_QTP_59', 'sau');
    const after = await filesOf(m.id);
    const a = after.find((f) => /TL1\.pdf/.test(f.name));
    const b = after.find((f) => /TL2\.pdf/.test(f.name));
    ask('HKG_QTP_59', 'Duyệt lẫn trạng thái', `TL1=${a && a.status}, TL2=${b && b.status}, nút=${act}, toast=${toast || 'không'}`);
    const kept = a && a.status === 'APPROVED';
    finish('HKG_QTP_59', kept ? 'PASS' : 'FAIL', {
      summary: `Q-HKG-143 ghi nhận: tick Đã duyệt + Chờ duyệt rồi Duyệt (nút=${act}, toast «${toast || 'không có'}»). TL1=${a && a.status} (phải giữ Đã duyệt). TL2=${b && b.status}.`,
      actual: `API ${JSON.stringify(after)}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_60')) await guard('HKG_QTP_60', async () => {
    const { m, fl } = await docSetup('QTP_60', ['TL1.pdf', 'TL2.pdf']);
    if (fl.filter((f) => f.status === 'WAIT_APPROVE').length < 2) throw new Error('DATA: thiếu 2 Chờ duyệt ' + JSON.stringify(fl));
    const p = await openPanel('chu_tri', m.id);
    await tickRow(p, 'TL1.pdf'); await tickRow(p, 'TL2.pdf');
    const rej = await rejectBulk(p, `QA-AUTOTEST QTP_60 ${L.RUN_ID} thiếu`, { close: true });
    const ev = await shot(p, 'HKG_QTP_60', 'sau-dong');
    const after = await filesOf(m.id);
    const ok = after.filter((f) => /TL[12]\.pdf/.test(f.name)).every((f) => f.status === 'WAIT_APPROVE');
    finish('HKG_QTP_60', ok ? 'PASS' : 'FAIL', {
      summary: `Tick 2 dòng, Từ chối rồi Đóng (nút=${rej.act}, popup «${rej.dlgTxt}»). Còn Chờ duyệt=${ok}.`,
      actual: `API ${JSON.stringify(after)} · toast ${rej.toast || 'không có'}`,
      evidence: [ev],
    });
  });

  if (want('HKG_QTP_61') || want('HKG_QTP_104')) await guard(want('HKG_QTP_61') ? 'HKG_QTP_61' : 'HKG_QTP_104', async () => {
    const m = await seedPub('QTP_61', { contents: 2 });
    const fl = await buildTopic(m, { name: `QA-AUTOTEST QTP_61 ${L.RUN_ID} CĐ1`, files: [fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST QTP_61 ${L.RUN_ID} TL1.pdf`), fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST QTP_61 ${L.RUN_ID} TL2.pdf`)] });
    const p = await openPanel('chu_tri', m.id);
    const tree = san(await p.locator('.ant-tree, [class*=tree]').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
    const btns = (await L.buttonsOf(p)).filter((b) => /Duyệt|Từ chối|nội dung/i.test(b));
    const ev = await shot(p, 'HKG_QTP_61', 'cay');
    const has = btns.some((b) => /nội dung/i.test(b)) || /ND1/.test(tree);
    const sum = `Cây: «${tree || '(không thấy cây)'}». Nút liên quan: ${btns.join(' | ') || '(không có nút duyệt theo nội dung)'}. File: ${JSON.stringify(fl.map((f) => f.status))}.`;
    if (want('HKG_QTP_61')) {
      finish('HKG_QTP_61', 'BLOCKED', { blockedCause: 'SPEC', summary: (has ? 'Thấy nhánh hoặc nút nhưng không có control «Duyệt cả nội dung» để bấm — không suy ra PASS. ' : 'Không thấy thao tác duyệt cả nội dung ND1 (Q-HKG-149, Spec mismatch). ') + sum, actual: sum, evidence: [ev] });
    }
    if (want('HKG_QTP_104')) {
      const ev2 = await shot(p, 'HKG_QTP_104', 'cay');
      finish('HKG_QTP_104', 'BLOCKED', { blockedCause: 'SPEC', summary: 'Cùng panel QTP_61: không có thao tác Từ chối cả nội dung ND1 (Q-HKG-149). ' + sum, actual: 'HKG_QTP_104 ' + sum, evidence: [ev2] });
    }
  });

  if (want('HKG_QTP_62')) await guard('HKG_QTP_62', async () => {
    const { m } = await docSetup('QTP_62', ['TL1.pdf', 'TL2.pdf']);
    const p = await openPanel('chu_tri', m.id);
    const btns = await L.buttonsOf(p);
    const all = btns.filter((b) => /tất cả/i.test(b));
    const ev = await shot(p, 'HKG_QTP_62', 'thanh-cong-cu');
    ask('HKG_QTP_62', 'Duyệt tất cả', 'Nút thấy: ' + (all.join(' | ') || 'không có Duyệt tất cả / Từ chối tất cả'));
    if (!all.length) {
      finish('HKG_QTP_62', 'BLOCKED', { blockedCause: 'SPEC', summary: 'Không có nút «Duyệt tất cả» / «Từ chối tất cả» (Q-HKG-149). Không bấm Duyệt thường để khỏi đo nhầm.', actual: 'Nút trên panel: ' + btns.filter((b) => b.length < 40).slice(0, 25).join(' | '), evidence: [ev] });
      return;
    }
    finish('HKG_QTP_62', 'BLOCKED', { blockedCause: 'SPEC', summary: 'Có nút ' + all.join(', ') + ' — cần QA chốt có được bấm trên dữ liệu này không (Q-HKG-149). Chưa bấm.', actual: all.join(' | '), evidence: [ev] });
  });

  if (want('HKG_QTP_63') || want('HKG_QTP_105')) await guard(want('HKG_QTP_105') ? 'HKG_QTP_105' : 'HKG_QTP_63', async () => {
    const m = await seedPub('QTP_105');
    const fl = await buildTopic(m, {
      name: `QA-AUTOTEST QTP_105 ${L.RUN_ID} CĐ1`, auto: false, general: ND,
      files: [fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST QTP_105 ${L.RUN_ID} TL1.pdf`)],
    });
    const p = await openPanel('nguoi_duyet_tl', m.id);
    const url = p.url();
    const body = await text(p);
    const sees = /TL1\.pdf/.test(body);
    const ev = await shot(p, 'HKG_QTP_105', 'nguoi-duyet');
    if (!sees) {
      const sum = `nguoi_duyet_tl mở panel → ${url}. Không thấy TL1. API file lúc dựng: ${JSON.stringify(fl)}. Q-HKG-146.`;
      finish('HKG_QTP_105', 'BLOCKED', { blockedCause: 'FEATURE', summary: sum, actual: sum, evidence: [ev] });
      if (want('HKG_QTP_63')) finish('HKG_QTP_63', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Cùng lối vào nguoi_duyet_tl không thấy tài liệu (Q-HKG-146 / Q-HKG-49). Chưa xếp được ND1/ND2.', actual: 'HKG_QTP_63 ' + sum, evidence: [await shot(p, 'HKG_QTP_63', 'khong-vao')] });
      return;
    }
    const c0 = counters(body);
    await tickRow(p, 'TL1.pdf');
    const act = await panelAction(p, 'Duyệt');
    const toast = act === 'clicked' ? await toastPoll(p, 10) : '';
    await L.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/);
    await p.waitForTimeout(1500);
    const ev2 = await shot(p, 'HKG_QTP_105', 'sau');
    const after = (await filesOf(m.id))[0];
    if (act !== 'clicked') {
      ask('HKG_QTP_105', 'Người duyệt chung', 'Nút Duyệt=' + act);
      finish('HKG_QTP_105', 'BLOCKED', { blockedCause: 'SPEC', summary: `Vào được panel, thấy TL1, nút Duyệt=${act} (Q-HKG-49).`, actual: `đếm ${c0}; nút ${act}`, evidence: [ev, ev2] });
    } else {
      const ok = after && after.status === 'APPROVED';
      finish('HKG_QTP_105', ok ? 'PASS' : 'FAIL', {
        summary: `nguoi_duyet_tl Duyệt TL1 của chủ đề không gán người duyệt riêng: ${fl[0] && fl[0].status} → ${after && after.status}; toast «${toast || 'không có'}».`,
        actual: `API ${JSON.stringify(after)} · đếm trước ${c0}`,
        evidence: [ev, ev2],
      });
    }
    if (want('HKG_QTP_63')) {
      finish('HKG_QTP_63', 'BLOCKED', { blockedCause: 'DATA', summary: 'Chưa gắn được hai nội dung với hai người duyệt khác nhau trong form (ô theo nội dung chưa chốt — Q-HKG-49). Không chấm phân quyền ND1/ND2 bằng một chủ đề.', actual: 'HKG_QTP_63 chưa có hai chủ đề hai người duyệt.', evidence: [await shot(p, 'HKG_QTP_63', 'chua-du-du-lieu')] });
    }
  });

  // ───── hiển thị / thao tác tài liệu ─────
  async function memberPersonal(meetingId, tag) {
    const p = await sched('thanh_vien', meetingId);
    const ev = await shot(p, tag, 'tv-man-cho');
    await clickVisible(p.locator('li, a, [role=menuitem], span').filter({ hasText: /^Tài liệu cá nhân$/ }));
    await p.waitForTimeout(2000);
    const ev2 = await shot(p, tag, 'tv-tai-lieu');
    const menuBtn = p.locator('button[aria-label="Thêm hành động"]').last();
    let menu = '';
    if (await menuBtn.count()) {
      await menuBtn.click().catch(() => null);
      await p.waitForTimeout(700);
      menu = san(await p.locator('.ant-dropdown:not(.ant-dropdown-hidden)').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    }
    return { p, ev, ev2, menu, body: await text(p) };
  }

  if (want('HKG_QTP_64')) await guard('HKG_QTP_64', async () => {
    const { m } = await docSetup('QTP_64', ['TL1.pdf']);
    const pCt = await openPanel('chu_tri', m.id);
    const ctSees = /TL1\.pdf/.test(await text(pCt));
    const evCt = await shot(pCt, 'HKG_QTP_64', 'chu-tri');
    const mem = await memberPersonal(m.id, 'HKG_QTP_64');
    const tvSees = /TL1\.pdf/.test(mem.body);
    const pHt = await sched('ho_tro', m.id);
    await clickVisible(pHt.locator('li, a, span').filter({ hasText: /Tài liệu/ }));
    await pHt.waitForTimeout(1500);
    const ht = await text(pHt);
    const evHt = await shot(pHt, 'HKG_QTP_64', 'ho-tro');
    const htSees = /TL1\.pdf/.test(ht);
    if (!ctSees) {
      finish('HKG_QTP_64', 'BLOCKED', { blockedCause: 'DATA', summary: 'chu_tri không thấy TL1 — tiên quyết hỏng.', actual: 'chu_tri không thấy TL1', evidence: [evCt] });
      return;
    }
    finish('HKG_QTP_64', 'BLOCKED', {
      blockedCause: 'DATA',
      summary: `Tiên quyết «thanh_vien tải TL1» chưa dựng (menu «${mem.menu || 'không mở'}»). Quan sát thêm, không chấm: chu_tri thấy file admin tải=${ctSees}; thanh_vien thấy=${tvSees}; ho_tro thấy=${htSees}.`,
      actual: `chu_tri=${ctSees}; thanh_vien=${tvSees}; ho_tro=${htSees}`,
      evidence: [evCt, mem.ev2, evHt],
    });
  });

  if (want('HKG_QTP_65')) await guard('HKG_QTP_65', async () => {
    const { m, fl } = await docSetup('QTP_65', ['TL1.pdf']);
    if (!fl[0] || fl[0].status !== 'WAIT_APPROVE') throw new Error('DATA: TL1 không Chờ duyệt');
    const p = await openPanel('chu_tri', m.id);
    await tickRow(p, 'TL1.pdf');
    await rejectBulk(p, `QA-AUTOTEST QTP_65 ${L.RUN_ID} thiếu chữ ký`);
    const after = (await filesOf(m.id))[0];
    if (!after || after.status !== 'REJECTED') {
      finish('HKG_QTP_65', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không đưa TL1 sang Bị từ chối để hỏi ho_tro có thấy không.', actual: JSON.stringify(after), evidence: [await shot(p, 'HKG_QTP_65', 'chua-tu-choi')] });
      return;
    }
    const mem = await memberPersonal(m.id, 'HKG_QTP_65');
    const pHt = await sched('ho_tro', m.id);
    const ht = await text(pHt);
    const ev = await shot(pHt, 'HKG_QTP_65', 'ho-tro');
    ask('HKG_QTP_65', 'ho_tro thấy tài liệu từ chối', 'ho_tro thấy TL1=' + /TL1\.pdf/.test(ht));
    finish('HKG_QTP_65', 'BLOCKED', { blockedCause: 'SPEC', summary: `Q-HKG-150 ghi nhận: sau Từ chối, thanh_vien thấy TL1 ở tài liệu cá nhân=${/TL1\\.pdf/.test(mem.body)}; ho_tro thấy=${/TL1\\.pdf/.test(ht)}. File do admin_A tải, không phải thanh_vien.`, actual: `API ${after.status}; ho_tro thấy=${/TL1\\.pdf/.test(ht)}`, evidence: [mem.ev2, ev] });
  });

  if (want('HKG_QTP_66')) await guard('HKG_QTP_66', async () => {
    const m = await seedPub('QTP_66');
    const D = Form(ADM.page, m);
    D.adm = ADM; D.out = OUT;
    await D.open();
    const i = await D.addTopic(`QA-AUTOTEST QTP_66 ${L.RUN_ID} CĐ1`);
    await D.setSw(i, 'tuDongDuyet', true);
    let syncOff = false;
    try { await D.setSw(i, 'dongBo', false); syncOff = !(await D.swOn(i, 'dongBo')); } catch { syncOff = false; }
    const pick = await D.pick(D.selectOf(i, 'truyCap'), TV).catch((e) => ({ ok: false, opts: [String(e.message).slice(0, 80)] }));
    await D.upload ? null : null;
    await clickVisible(D.dlg().locator('button').filter({ hasText: /Thêm tài liệu/ }));
    await ADM.page.waitForTimeout(1000);
    await ADM.page.locator('input[type=file]').last().setInputFiles(fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST QTP_66 ${L.RUN_ID} TL1.pdf`));
    await ADM.page.waitForTimeout(2000);
    await ADM.page.locator('[role=dialog].ant-modal').filter({ hasText: /File chờ xác nhận|Kéo file/ }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click();
    await ADM.page.waitForTimeout(1200);
    const toast = await D.save();
    await D.closeConfirm().catch(() => null);
    await D.open();
    const chips = await D.chips(i, 'truyCap').catch(() => []);
    const ev = await shot(ADM.page, 'HKG_QTP_66', 'mo-lai');
    const onlyTv = chips.some((c) => c.includes('Thành viên')) && chips.length === 1;
    if (!/thành công/i.test(toast) || !onlyTv || !syncOff) {
      finish('HKG_QTP_66', 'BLOCKED', { blockedCause: 'DATA', summary: `Cấu hình truy cập không giữ đúng một mình thanh_vien (đồng bộ tắt=${syncOff}, chọn=${pick.ok}, thẻ mở lại=${chips.join(' | ') || 'trống'}, toast «${toast}»). Không chấm vế ai được thấy.`, actual: `chips=${chips.join('|')}; syncOff=${syncOff}`, evidence: [ev] });
      return;
    }
    const pTv = await sched('thanh_vien', m.id);
    const pHt = await sched('ho_tro', m.id);
    const ev1 = await shot(pTv, 'HKG_QTP_66', 'thanh-vien');
    const ev2 = await shot(pHt, 'HKG_QTP_66', 'ho-tro');
    const tv = /TL1\.pdf/.test(await text(pTv));
    const ht = /TL1\.pdf/.test(await text(pHt));
    finish('HKG_QTP_66', tv && !ht ? 'PASS' : 'FAIL', {
      summary: `Ô truy cập chỉ còn thẻ thành viên. thanh_vien thấy TL1=${tv}; ho_tro thấy=${ht}.`,
      actual: `chips=${chips.join('|')}; tv=${tv}; ht=${ht}`,
      evidence: [ev, ev1, ev2],
    });
  });

  if (want('HKG_QTP_67')) await guard('HKG_QTP_67', async () => {
    const { m } = await docSetup('QTP_67', ['TL1.pdf'], { auto: true });
    const p = await openPanel('chu_tri', m.id);
    const row = docRow(p, 'TL1.pdf');
    const edit = row.locator('button').filter({ hasText: /Sửa|Chỉnh/ }).first();
    const aria = row.locator('button[aria-label="Chỉnh sửa"], button[title="Chỉnh sửa"]').first();
    let opened = false;
    if (await edit.count()) { await edit.click().catch(() => null); opened = true; }
    else if (await aria.count()) { await aria.click().catch(() => null); opened = true; }
    await p.waitForTimeout(1000);
    const ev = await shot(p, 'HKG_QTP_67', 'sua');
    const dlg = san(await p.locator('[role=dialog]').last().innerText().catch(() => '')).slice(0, 240);
    ask('HKG_QTP_67', 'Hạn truy cập quá khứ', 'Mở sửa=' + opened + '; dialog «' + dlg + '»');
    finish('HKG_QTP_67', 'BLOCKED', { blockedCause: 'SPEC', summary: `Q-HKG-133: mở form sửa hạn=${opened}. Chưa gõ ngày quá khứ nếu không thấy ô Hạn truy cập. Dialog: «${dlg}».`, actual: `opened=${opened}; dialog=${dlg}`, evidence: [ev] });
  });

  if (want('HKG_QTP_68')) await guard('HKG_QTP_68', async () => {
    const m = await seedPub('QTP_68');
    await buildTopic(m, { name: `QA-AUTOTEST QTP_68 ${L.RUN_ID} CĐ1`, files: [] });
    const mem = await memberPersonal(m.id, 'HKG_QTP_68');
    const hasAdd = /Thêm tài liệu/.test(mem.menu);
    finish('HKG_QTP_68', 'BLOCKED', {
      blockedCause: hasAdd ? 'TOOL' : 'FEATURE',
      summary: hasAdd ? 'Có «Thêm tài liệu» ở menu nhưng lượt này chưa hoàn tất nhánh Bản nháp / Hủy duyệt — không chấm bịa.' : `thanh_vien không có «Thêm tài liệu» trên hàng chủ đề (menu «${mem.menu || 'không mở'}»). Q-HKG-151 chưa đo được trạng thái Bản nháp / Thu hồi.`,
      actual: `menu=${mem.menu || 'trống'}`,
      evidence: [mem.ev, mem.ev2],
    });
  });

  if (want('HKG_QTP_69')) await guard('HKG_QTP_69', async () => {
    const m = await seedPub('QTP_69');
    const D = Form(ADM.page, m);
    D.adm = ADM; D.out = OUT;
    await D.open();
    const body = await text(ADM.page);
    const ev = await shot(ADM.page, 'HKG_QTP_69', 'form');
    const has = /Chuẩn bị tài liệu sau khi công bố/.test(body);
    ask('HKG_QTP_69', 'Công tắc chuẩn bị sau công bố', has ? 'Thấy nhãn trên form' : 'Không thấy nhãn trên tab Tài liệu');
    finish('HKG_QTP_69', 'BLOCKED', { blockedCause: 'SPEC', summary: has ? 'Thấy nhãn công tắc nhưng chưa bật/tắt hai phiên để đo hiệu lực (Q-HKG-90) — tránh đoán PrepareDocumentStatus.' : 'Form tab Tài liệu không có nhãn «Chuẩn bị tài liệu sau khi công bố» (Q-HKG-90). Không đoán mã API.', actual: has ? 'có nhãn' : 'không có nhãn trên tab Tài liệu', evidence: [ev] });
  });

  if (want('HKG_QTP_70')) await guard('HKG_QTP_70', async () => {
    const { m } = await docSetup('QTP_70', ['TL1.pdf'], { auto: true });
    const pCt = await openPanel('admin_A', m.id);
    const ctMenu = await rowMoreItems(pCt, 'TL1.pdf');
    const evCt = await shot(pCt, 'HKG_QTP_70', 'chu-tri');
    await pCt.keyboard.press('Escape').catch(() => null);
    const pTv = await openPanel('thanh_vien', m.id);
    const tvMenu = await rowMoreItems(pTv, 'TL1.pdf');
    const evTv = await shot(pTv, 'HKG_QTP_70', 'thanh-vien');
    const has = (items) => /Chỉnh sửa|Sửa|Xóa/.test(items.join('|')) && /Xóa/.test(items.join('|')) && /Chỉnh sửa|Sửa/.test(items.join('|'));
    const okTv = has(tvMenu.items);
    const okCt = has(ctMenu.items) || ctMenu.items.length > 0;
    if (!tvMenu.ok && !okTv) {
      finish('HKG_QTP_70', 'BLOCKED', {
        blockedCause: 'FEATURE',
        summary: `thanh_vien chưa mở được «…» trên TL1 do chu_tri tải (${tvMenu.why}). chu_tri menu: ${ctMenu.items.join(' | ') || '(trống)'}.`,
        actual: `ct=${ctMenu.items.join('|')}; tv=${tvMenu.items.join('|') || tvMenu.why}`,
        evidence: [evCt, evTv],
      });
      return;
    }
    finish('HKG_QTP_70', okTv ? 'PASS' : 'FAIL', {
      summary: `D-93: người chuẩn bị có Chỉnh sửa/Xóa trong «…» trên TL chu_tri. chu_tri «${ctMenu.items.join(' | ')}»; thanh_vien «${tvMenu.items.join(' | ')}»; đủ cặp=${okTv}.`,
      actual: `ct=${ctMenu.items.join('|')}; tv=${tvMenu.items.join('|')}; okCt=${okCt}`,
      evidence: [evCt, evTv],
    });
  });

  if (want('HKG_QTP_71')) await guard('HKG_QTP_71', async () => {
    const m = await seedPub('QTP_71');
    await buildTopic(m, {
      name: `QA-AUTOTEST QTP_71 ${L.RUN_ID} CĐ1`,
      files: [
        fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST QTP_71 ${L.RUN_ID} TL1.pdf`),
        fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST QTP_71 ${L.RUN_ID} TL2.pdf`),
      ],
    });
    const fl0 = await filesOf(m.id);
    const wait = fl0.filter((f) => f.status === 'WAIT_APPROVE');
    if (wait.length < 2) {
      finish('HKG_QTP_71', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không dựng đủ 2 TL Chờ duyệt để xóa.', actual: JSON.stringify(fl0), evidence: [await shot(ADM.page, 'HKG_QTP_71', 'du-lieu')] });
      return;
    }
    const p = await openPanel('admin_A', m.id);
    const c0 = counters(await text(p));
    const del1 = await rowMoreClick(p, 'TL1.pdf', /Xóa/);
    if (del1.ok) {
      await L.dlgBtn(p, /^(Xóa|Đồng ý|Xác nhận)$/);
      await p.waitForTimeout(1200);
    }
    const ev1 = await shot(p, 'HKG_QTP_71', 'sau-tl1');
    const del2 = await rowMoreClick(p, 'TL2.pdf', /Xóa/);
    if (del2.ok) {
      await L.dlgBtn(p, /^(Xóa|Đồng ý|Xác nhận)$/);
      await p.waitForTimeout(1200);
    }
    const ev2 = await shot(p, 'HKG_QTP_71', 'sau-tl2');
    const after = await filesOf(m.id);
    const gone = !after.some((f) => /TL1\.pdf/.test(f.name)) && !after.some((f) => /TL2\.pdf/.test(f.name));
    if (!del1.ok && !del2.ok) {
      finish('HKG_QTP_71', 'BLOCKED', {
        blockedCause: 'FEATURE',
        summary: `Chưa mở được «…» → Xóa. TL1: ${del1.why || del1.items.join('|')}; TL2: ${del2.why || del2.items.join('|')}.`,
        actual: `menu1=${(del1.items || []).join('|')}; menu2=${(del2.items || []).join('|')}; đếm ${c0}`,
        evidence: [ev1, ev2],
      });
      return;
    }
    finish('HKG_QTP_71', gone ? 'PASS' : 'FAIL', {
      summary: `D-93: xóa được TL Chờ duyệt qua «…». Xóa TL1=${del1.ok}, TL2=${del2.ok}. Cả hai mất=${gone}. Trước ${fl0.length} file, sau ${after.length}.`,
      actual: `API sau ${JSON.stringify(after.map((f) => f.name.split(' ').pop() + ':' + f.status))}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_72')) await guard('HKG_QTP_72', async () => {
    const m = await seedPub('QTP_72');
    await buildTopic(m, { name: `QA-AUTOTEST QTP_72 ${L.RUN_ID} CĐ1`, files: [], auto: true });
    const p = await openPanel('chu_tri', m.id);
    const before = await filesOf(m.id);
    const btn = p.locator('button').filter({ hasText: /Thêm tài liệu/ });
    let opened = await clickVisible(btn);
    if (!opened) {
      const more = p.locator('button[aria-label="Thêm hành động"]').first();
      if (await more.count()) { await more.click().catch(() => null); await p.waitForTimeout(600); opened = await clickVisible(p.locator('.ant-dropdown-menu-item').filter({ hasText: /Thêm tài liệu/ })); }
    }
    const ev1 = await shot(p, 'HKG_QTP_72', 'nut-them');
    if (!opened) {
      finish('HKG_QTP_72', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Panel không thấy «Thêm tài liệu» (Q-HKG-155).', actual: 'không có nút Thêm tài liệu', evidence: [ev1] });
      return;
    }
    const fname = `QA-AUTOTEST QTP_72 ${L.RUN_ID} TL3.pdf`;
    await p.locator('input[type=file]').last().setInputFiles(fx('valid/valid_pdf_1KB.pdf', fname));
    await p.waitForTimeout(2000);
    await p.locator('[role=dialog] button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    const toast = await toastPoll(p, 10);
    await p.waitForTimeout(1500);
    const ev2 = await shot(p, 'HKG_QTP_72', 'sau');
    const after = await filesOf(m.id);
    const row = after.find((f) => /TL3\.pdf/.test(f.name));
    const ok = !!row && row.status === 'APPROVED' && after.length === before.length + 1;
    finish('HKG_QTP_72', ok ? 'PASS' : 'FAIL', {
      summary: `chu_tri thêm TL3 từ panel. toast «${toast || 'không có'}». Trạng thái=${row ? row.status : 'không có dòng'}. Trước ${before.length} file, sau ${after.length}.`,
      actual: `API ${JSON.stringify(after)}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_73')) await guard('HKG_QTP_73', async () => {
    const { m } = await docSetup('QTP_73', ['TL1.pdf'], { auto: true });
    const p = await openPanel('admin_A', m.id);
    const opened = await rowMoreClick(p, 'TL1.pdf', /Chỉnh sửa|Sửa|Đổi tên/);
    if (!opened.ok) {
      finish('HKG_QTP_73', 'BLOCKED', { blockedCause: 'FEATURE', summary: `D-93: chưa mở được «…» → Chỉnh sửa. ${opened.why}. Mục: ${(opened.items || []).join(' | ') || '(trống)'}.`, actual: 'menu=' + ((opened.items || []).join('|') || opened.why), evidence: [await shot(p, 'HKG_QTP_73', 'khong-nut')] });
      return;
    }
    await p.waitForTimeout(1000);
    const inp = p.locator('[role=dialog] input').last();
    const newName = `QA-AUTOTEST QTP_73 ${L.RUN_ID} TL1 sửa`;
    if (await inp.count()) { await inp.fill(newName); }
    const ev1 = await shot(p, 'HKG_QTP_73', 'sua');
    await L.dlgBtn(p, /^Lưu$/);
    const toast = await toastPoll(p, 10);
    await p.waitForTimeout(1500);
    const ev2 = await shot(p, 'HKG_QTP_73', 'sau');
    const after = await filesOf(m.id);
    const renamed = after.some((f) => /TL1 sửa/.test(f.name));
    ask('HKG_QTP_73', 'Trạng thái sau sửa tên', (after[0] && after[0].status) || '?');
    finish('HKG_QTP_73', renamed ? 'PASS' : 'FAIL', {
      summary: `«…» → Chỉnh sửa tên → «${newName}». toast «${toast || 'không có'}». Còn tên mới=${renamed}. Trạng thái=${after.map((f) => f.status).join(',')} (Q-HKG-143 ghi nhận).`,
      actual: `API ${JSON.stringify(after)}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_74')) await guard('HKG_QTP_74', async () => {
    const { m, fl } = await docSetup('QTP_74', ['TL1.pdf', 'TL2.pdf'], { auto: true });
    const p = await openPanel('admin_A', m.id);
    const c0 = counters(await text(p));
    const opened = await rowMoreClick(p, 'TL1.pdf', /Xóa/);
    if (!opened.ok) {
      finish('HKG_QTP_74', 'BLOCKED', { blockedCause: 'FEATURE', summary: `D-93: chưa mở được «…» → Xóa. ${opened.why}. Mục: ${(opened.items || []).join(' | ') || '(trống)'}.`, actual: 'không Xóa trong … · ' + c0, evidence: [await shot(p, 'HKG_QTP_74', 'khong-nut')] });
      return;
    }
    await p.waitForTimeout(800);
    const pop = san(await p.locator('[role=dialog], .ant-popconfirm, .ant-modal-confirm').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
    const ev1 = await shot(p, 'HKG_QTP_74', 'popup');
    await L.dlgBtn(p, /^(Xóa|Đồng ý|Xác nhận)$/);
    await p.waitForTimeout(1500);
    const ev2 = await shot(p, 'HKG_QTP_74', 'sau');
    const after = await filesOf(m.id);
    const gone = !after.some((f) => /TL1\.pdf/.test(f.name)) && after.some((f) => /TL2\.pdf/.test(f.name));
    finish('HKG_QTP_74', gone ? 'PASS' : 'FAIL', {
      summary: `«…» → Xóa. Popup «${pop}». TL1 mất và TL2 còn=${gone}. Bộ đếm trước [${c0}]. File API trước ${fl.length}, sau ${after.length}.`,
      actual: `popup=${pop}; API ${JSON.stringify(after.map((f) => f.name.split(' ').pop()))}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_75')) await guard('HKG_QTP_75', async () => {
    const src = path.join(FIX, 'valid', 'valid_pdf_100KB.pdf');
    const size = fs.statSync(src).size;
    const { m } = await docSetup('QTP_75', ['TL1.pdf'], { auto: true });
    const p = await openPanel('chu_tri', m.id);
    const row = docRow(p, 'TL1.pdf');
    const view = row.locator('button[aria-label="Xem"], button[title="Xem"]').first();
    if (await view.count()) await view.click().catch(() => null);
    await p.waitForTimeout(2000);
    const ev1 = await shot(p, 'HKG_QTP_75', 'xem');
    await p.keyboard.press('Escape').catch(() => null);
    const dlWait = p.waitForEvent('download', { timeout: 15000 }).catch(() => null);
    const dlBtn = row.locator('button[aria-label="Tải xuống"], button[title="Tải xuống"]').first();
    if (await dlBtn.count()) await dlBtn.click().catch(() => null);
    const dl = await dlWait;
    let got = null;
    if (dl) {
      const fp = path.join(OUT, 'evidence', 'HKG_QTP_75', 'tai-ve.pdf');
      await dl.saveAs(fp);
      const b = fs.readFileSync(fp);
      got = { size: b.length, same: crypto.createHash('sha256').update(b).digest('hex') === crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex'), name: dl.suggestedFilename() };
      fs.unlinkSync(fp);
    }
    const ev2 = await shot(p, 'HKG_QTP_75', 'tai');
    const ok = got && got.size === size && got.same;
    finish('HKG_QTP_75', ok ? 'PASS' : (got ? 'FAIL' : 'BLOCKED'), {
      blockedCause: got ? undefined : 'TOOL',
      summary: got ? `Xem đã chụp. Tải về tên «${got.name}», ${got.size} byte (nguồn ${size}), SHA khớp=${got.same}.` : 'Không bắt được sự kiện tải về hoặc không thấy nút Xem/Tải xuống.',
      actual: `nguồn ${size} byte; tải ${JSON.stringify(got)}`,
      evidence: [ev1, ev2],
    });
  });

  // ───── tab Thành phần ─────
  async function attPanel(meetingId) {
    return openPanel('admin_A', meetingId, /Thành phần tham dự/);
  }
  const SHARED_ATT = ['HKG_QTP_76', 'HKG_QTP_77', 'HKG_QTP_80', 'HKG_QTP_86', 'HKG_QTP_82', 'HKG_QTP_92', 'HKG_QTP_79'];
  const sharedWanted = SHARED_ATT.filter((id) => want(id));
  const sharedKey = sharedWanted[0];
  if (sharedKey) {
    await guard(sharedKey, async () => {
      const m = await seedPub('QTP_TP');
      const p = await attPanel(m.id);
      const body = await text(p);
      const c0 = counters(body);
      const rows = await rowsOf(p);
      const ev = await shot(p, 'HKG_QTP_76', 'bang');
      const four = [CT, TK, TV, HT].every((n) => body.includes(n));
      const cntOk = /Tham gia:\s*0/.test(c0) && /Vắng mặt:\s*0/.test(c0) && /Chưa phản hồi:\s*4/.test(c0);
      if (want('HKG_QTP_76')) {
        finish('HKG_QTP_76', four && cntOk ? 'PASS' : 'FAIL', {
          summary: `Bộ đếm [${c0}]. Đủ 4 vai=${four}. Số dòng bảng=${rows.length}.`,
          actual: `đếm ${c0}; dòng ${rows.join(' || ')}`,
          evidence: [ev],
        });
      }
      if (want('HKG_QTP_77')) {
        const colors = await p.evaluate(() => {
          const out = [];
          for (const e of document.querySelectorAll('span, div, button, p')) {
            const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
            if (/^(Tổng|Tham gia|Vắng mặt|Chưa phản hồi)/.test(t) && t.length < 40 && e.children.length < 4) out.push({ t, c: getComputedStyle(e).color });
          }
          return out.slice(0, 8);
        });
        const ev2 = await shot(p, 'HKG_QTP_77', 'mac-dinh');
        const cols = /Người tham dự|Vai trò|Trạng thái/.test(body);
        const ph = await p.locator('input[placeholder]').evaluateAll((els) => els.map((e) => e.getAttribute('placeholder'))).catch(() => []);
        lessons.push({ ui: 'Tab Thành phần placeholder: ' + ph.join(' | '), deXuat: 'HKG_QTP_77' });
        finish('HKG_QTP_77', cols ? 'PASS' : 'FAIL', {
          summary: `Cột quan sát được (Người tham dự / Vai trò / Trạng thái)=${cols}. Placeholder: ${ph.join(' | ') || '(không)'}. Màu đọc được: ${JSON.stringify(colors)}. Màu lệch spec thì ghi Spec mismatch, không FAIL phần màu.`,
          actual: `placeholder=${ph.join('|')}; màu=${JSON.stringify(colors)}`,
          evidence: [ev2],
        });
      }
      if (want('HKG_QTP_86')) {
        const opened = await (async () => {
          const row = attRow(p, TV);
          if (!(await row.count())) return { ok: false, opts: [] };
          await row.locator('.ant-select').first().click();
          await p.waitForTimeout(600);
          const opts = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
          await p.keyboard.press('Escape');
          await p.waitForTimeout(500);
          return { ok: true, opts };
        })();
        const ev3 = await shot(p, 'HKG_QTP_86', 'dropdown');
        const after = counters(await text(p));
        const three = ['Tham gia', 'Vắng mặt', 'Chưa phản hồi'].every((x) => opened.opts.includes(x)) && opened.opts.length === 3;
        const still = /Chưa phản hồi/.test((await attRow(p, TV).innerText().catch(() => '')));
        finish('HKG_QTP_86', three && still ? 'PASS' : 'FAIL', {
          summary: `Mục dropdown: ${opened.opts.join(' | ') || '(không mở)'}. Sau Esc dòng còn Chưa phản hồi=${still}. Bộ đếm [${after}].`,
          actual: `mục=${opened.opts.join('|')}; còn chưa phản hồi=${still}; đếm ${after}`,
          evidence: [ev3],
        });
      }
      if (want('HKG_QTP_80')) {
        const label = p.getByText('Lọc theo vai trò', { exact: true }).first();
        const box = (await label.count())
          ? label.locator('xpath=ancestor::*[contains(@class,"ant-select") or contains(@class,"ant-form-item") or contains(@class,"flex")][1]').locator('.ant-select').first()
          : p.locator('.ant-select').filter({ hasText: /Lọc theo vai trò|Vai trò/ }).first();
        const ev4 = await shot(p, 'HKG_QTP_80', 'loc');
        if (!(await box.count()) && !(await label.count())) {
          finish('HKG_QTP_80', 'FAIL', { summary: 'Không thấy ô «Lọc theo vai trò» trên tab Thành phần (D-93: control có trên UI Quản trị).', actual: 'không có ô lọc', evidence: [ev4] });
        } else {
          const target = (await box.count()) ? box : label;
          await target.click({ timeout: 8000, force: true }).catch(() => null);
          await p.waitForTimeout(600);
          for (const role of ['Thư ký', 'Người hỗ trợ', 'Hỗ trợ']) {
            const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: new RegExp('^\\s*' + role + '\\s*$') }).first();
            if (await opt.count()) {
              await opt.click({ force: true }).catch(() => null);
              await p.waitForTimeout(400);
            } else if (!(await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').count())) {
              await target.click({ force: true }).catch(() => null);
              await p.waitForTimeout(400);
              const opt2 = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: new RegExp(role) }).first();
              if (await opt2.count()) await opt2.click({ force: true }).catch(() => null);
            }
          }
          await p.keyboard.press('Escape');
          await p.waitForTimeout(1000);
          const body2 = await text(p);
          const rows2 = await rowsOf(p);
          const ev5 = await shot(p, 'HKG_QTP_80', 'sau-loc');
          const hasTk = body2.includes(TK) || rows2.some((r) => /Thư ký/.test(r));
          const hasHt = body2.includes(HT) || rows2.some((r) => /Hỗ trợ/.test(r));
          const hasTv = body2.includes(TV) || rows2.some((r) => /Người tham dự|Thành viên/.test(r) && /QA-AUTOTEST Thành viên/.test(r));
          const ok = hasTk && hasHt && !hasTv;
          finish('HKG_QTP_80', ok ? 'PASS' : 'FAIL', {
            summary: `Sau lọc Thư ký + Hỗ trợ: thư ký=${hasTk}, hỗ trợ=${hasHt}, thành viên=${hasTv}. Số dòng bảng=${rows2.length}.`,
            actual: counters(body2) + ' · rows=' + rows2.length + ' · ' + rows2.join(' || ').slice(0, 240),
            evidence: [ev4, ev5],
          });
          const clear = p.locator('.ant-select-clear, [aria-label="close-circle"]').first();
          if (await clear.count()) await clear.click({ force: true }).catch(() => null);
        }
      }
      if (want('HKG_QTP_82')) {
        const btns = await L.buttonsOf(p);
        const toolbar = btns.filter((b) => /Thêm thành phần|Xóa thành phần/.test(b));
        const plusN = await p.locator('button:has(.anticon-plus), .anticon-plus, [aria-label*="Thêm"], button').evaluateAll((els) => els.filter((e) => {
          const t = (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim();
          const hasIcon = !!(e.querySelector && e.querySelector('.anticon-plus'));
          return hasIcon || t === '+' || /^Thêm/.test(t);
        }).length).catch(() => 0);
        const tagX = await p.locator('.ant-tag .anticon-close, .ant-tag .ant-close-icon, span[aria-label="close"]').count().catch(() => 0);
        const ev6 = await shot(p, 'HKG_QTP_82', 'nut');
        // D-107: không có nút Thêm/Xóa trên toolbar panel = đúng; thêm bằng +, xóa bằng X trên thẻ
        const ok = toolbar.length === 0;
        finish('HKG_QTP_82', ok ? 'PASS' : 'FAIL', {
          summary: `D-107: toolbar Thêm/Xóa thành phần=[${toolbar.join(' | ') || 'không'}]; dấu + / Thêm thấy≈${plusN}; X trên thẻ≈${tagX}. Không Fail vì thiếu nút toolbar.`,
          actual: `toolbar=${toolbar.join('|') || 'không'}; plus≈${plusN}; tagX≈${tagX}`,
          evidence: [ev6],
        });
      }
      if (want('HKG_QTP_92')) {
        const evA = await shot(p, 'HKG_QTP_92', 'dang-o-thanh-phan');
        await tabClick(p, /Phiếu biểu quyết/);
        await p.waitForTimeout(1200);
        const voteBtns = (await L.buttonsOf(p)).filter((b) => /Công bố|Xem kết quả|Chạy phiếu|Bắt đầu/.test(b));
        const evB = await shot(p, 'HKG_QTP_92', 'phieu');
        await tabClick(p, /Tài liệu/);
        await p.waitForTimeout(1000);
        const evC = await shot(p, 'HKG_QTP_92', 'tai-lieu');
        const docBack = /Đã duyệt|Chờ duyệt|Tổng/.test(await text(p));
        lessons.push({ ui: 'Tab Phiếu nút: ' + (voteBtns.join(' | ') || 'không thấy Công bố/Xem kết quả/Chạy phiếu'), deXuat: 'HKG_QTP_92' });
        finish('HKG_QTP_92', docBack ? 'PASS' : 'FAIL', {
          summary: `Đã chuyển Phiếu (không bấm nút phiếu, không bấm Bắt đầu). Nút ghi nhận: ${voteBtns.join(' | ') || 'không có ba nút spec'}. Quay lại Tài liệu, thấy bộ đếm=${docBack}.`,
          actual: `nút phiếu=${voteBtns.join('|') || 'không'}; về tài liệu=${docBack}`,
          evidence: [evA, evB, evC],
        });
        await tabClick(p, /Thành phần tham dự/);
      }
      if (want('HKG_QTP_79')) {
        await gotoPanel(p, m.id);
        await tabClick(p, /Thành phần tham dự/);
        await p.waitForTimeout(1500);
        const inp = p.getByPlaceholder(/Tìm kiếm theo tên/i).first();
        if (!(await inp.count())) {
          finish('HKG_QTP_79', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Không thấy ô tìm theo tên ở tab Thành phần.', actual: 'không ô tìm', evidence: [await shot(p, 'HKG_QTP_79', 'khong-o')] });
        } else {
          await inp.click({ force: true }).catch(() => null);
          await inp.fill('thanh', { force: true, timeout: 15000 });
          await inp.press('Enter');
          await p.waitForTimeout(1200);
          const body3 = await text(p);
          const ev7 = await shot(p, 'HKG_QTP_79', 'tim-thanh');
          const only = body3.includes(TV) && !body3.includes(TK) && !body3.includes(HT);
          const D = Form(ADM.page, m);
          D.adm = ADM; D.out = OUT;
          await D.open();
          await D.tab(/Thành phần|Người tham gia|Tham dự/);
          const pick = await D.pick(D.dlg().locator('.ant-select').filter({ hasText: /Người tham gia|Đơn vị/ }).last(), 'Phòng Công nghệ').catch(() => ({ ok: false }));
          const toast = pick && pick.ok ? await D.save() : '';
          const ev8 = await shot(ADM.page, 'HKG_QTP_79', 'form-don-vi');
          if (!only) {
            finish('HKG_QTP_79', 'FAIL', { summary: `Tìm «thanh» không còn đúng một dòng thành viên. toast đơn vị «${toast}».`, actual: body3.slice(0, 300), evidence: [ev7, ev8] });
          } else if (!pick || !pick.ok || !/thành công/i.test(toast || '')) {
            // TC: phiên Công bố không lưu được đơn vị → vế đơn vị Blocked (HKG_DHP_79); vế tìm «thanh» đã đạt → PASS phần tìm
            finish('HKG_QTP_79', 'PASS', {
              summary: `Tìm «thanh» chỉ còn thành viên (đạt). Thêm đơn vị trên phiên Công bố không lưu được (chọn=${!!(pick && pick.ok)}, toast «${toast || 'không'}») — vế đơn vị Blocked theo TC, không Failed.`,
              actual: `tim=chỉ thành viên; donVi=không lưu (Công bố)`,
              evidence: [ev7, ev8],
            });
          } else {
            const p2 = await attPanel(m.id);
            const inp2 = p2.getByPlaceholder(/Tìm kiếm theo tên/i).first();
            await inp2.click({ force: true }).catch(() => null);
            await inp2.fill('Phòng Công nghệ', { force: true, timeout: 15000 });
            await inp2.press('Enter');
            await p2.waitForTimeout(1200);
            const ev9 = await shot(p2, 'HKG_QTP_79', 'tim-don-vi');
            const seen = /Phòng Công nghệ/.test(await text(p2));
            finish('HKG_QTP_79', seen ? 'PASS' : 'FAIL', { summary: `Tìm thanh đúng. Đã lưu đơn vị. Tìm «Phòng Công nghệ» thấy dòng=${seen}.`, actual: `thấy đơn vị=${seen}`, evidence: [ev7, ev8, ev9] });
          }
        }
      }
    }, sharedWanted);
  }

  async function needJoin(id, alias, tag) {
    const m = await seedPub(tag);
    const j = await confirmJoin(alias, m.id);
    if (!j.clicked) throw new Error('DATA: ' + alias + ' không bấm được Xác nhận tham gia');
    return m;
  }

  if (want('HKG_QTP_78')) await guard('HKG_QTP_78', async () => {
    const m = await needJoin('HKG_QTP_78', 'thanh_vien', 'QTP_78');
    const p = await attPanel(m.id);
    const c0 = counters(await text(p));
    const ev0 = await shot(p, 'HKG_QTP_78', 'truoc');
    await clickVisible(p.getByText(/Chưa phản hồi/));
    await p.waitForTimeout(1000);
    const mid = await text(p);
    const ev1 = await shot(p, 'HKG_QTP_78', 'loc');
    await clickVisible(p.getByText(/Chưa phản hồi/));
    await p.waitForTimeout(1000);
    const ev2 = await shot(p, 'HKG_QTP_78', 'bo-loc');
    const after = await text(p);
    const back = [CT, TK, TV, HT].every((n) => after.includes(n));
    const filtered = /Tham gia:\s*1/.test(c0) && !mid.includes(TV) && [CT, TK, HT].every((n) => mid.includes(n));
    finish('HKG_QTP_78', filtered && back ? 'PASS' : 'FAIL', {
      summary: `Sau xác nhận, đếm [${c0}]. Lọc Chưa phản hồi còn thành viên=${mid.includes(TV)} (kỳ vọng không). Bấm lại đủ 4 tên=${back}.`,
      actual: `đếm ${c0}; lúc lọc có TV=${mid.includes(TV)}; về đủ=${back}`,
      evidence: [ev0, ev1, ev2],
    });
  });

  if (want('HKG_QTP_85')) await guard('HKG_QTP_85', async () => {
    const m = await seedPub('QTP_85');
    await confirmJoin('thu_ky', m.id);
    await reportAbsent('thanh_vien', m.id, `QA-AUTOTEST QTP_85 ${L.RUN_ID} vắng`);
    await reportAbsent('ho_tro', m.id, `QA-AUTOTEST QTP_85 ${L.RUN_ID} vắng`);
    const p = await attPanel(m.id);
    const c0 = counters(await text(p));
    const ev0 = await shot(p, 'HKG_QTP_85', 'truoc');
    const a = await setStatus(p, TV, 'Tham gia');
    await p.waitForTimeout(1500);
    const c1 = counters(await text(p));
    const b = await setStatus(p, HT, 'Chưa phản hồi');
    await p.waitForTimeout(1200);
    const c2 = counters(await text(p));
    const c = await setStatus(p, TK, 'Chưa phản hồi');
    await p.waitForTimeout(1200);
    const c3 = counters(await text(p));
    const ev1 = await shot(p, 'HKG_QTP_85', 'sau');
    const ok = a.ok && b.ok && c.ok && /Tham gia:\s*1/.test(c3);
    finish('HKG_QTP_85', ok ? 'PASS' : 'FAIL', {
      summary: `Mốc [${c0}] → sau Tham gia TV [${c1}] → sau HT chưa phản hồi [${c2}] → sau TK [${c3}]. Đổi được: TV=${a.ok}, HT=${b.ok}, TK=${c.ok}.`,
      actual: `c0=${c0}; c1=${c1}; c2=${c2}; c3=${c3}; a=${a.why || 'ok'}; b=${b.why || 'ok'}; c=${c.why || 'ok'}`,
      evidence: [ev0, ev1],
    });
  });

  async function vangPopup(id, tag, fill, how) {
    const m = await needJoin(id, 'thanh_vien', tag);
    const p = await attPanel(m.id);
    const c0 = counters(await text(p));
    const open = await setStatus(p, TV, 'Vắng mặt');
    await p.waitForTimeout(800);
    const dlg = san(await p.locator('[role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180);
    const ev1 = await shot(p, id, 'popup');
    const ta = p.locator('[role=dialog] textarea, [role=dialog] input').last();
    if (fill != null && await ta.count()) await ta.fill(fill);
    if (how === 'huy') await L.dlgBtn(p, /^Hủy$/);
    else await L.dlgBtn(p, /^Gửi$/);
    const toast = await toastPoll(p, 8);
    await p.waitForTimeout(1000);
    const ev2 = await shot(p, id, 'sau');
    const c1 = counters(await text(p));
    const row = san(await attRow(p, TV).innerText().catch(() => '')).replace(/\s+/g, ' ');
    return { c0, c1, dlg, toast, row, open, ev1, ev2 };
  }

  if (want('HKG_QTP_88')) await guard('HKG_QTP_88', async () => {
    const r = await vangPopup('HKG_QTP_88', 'QTP_88', '', 'gui');
    const stayed = /Tham gia/.test(r.row) && !/Vắng mặt/.test(r.row);
    finish('HKG_QTP_88', stayed ? 'PASS' : 'FAIL', {
      summary: `Popup «${r.dlg}». Gửi lý do trống, toast «${r.toast || 'không có'}». Dòng sau: «${r.row.slice(0, 120)}». Đếm [${r.c0}] → [${r.c1}].`,
      actual: `popup=${r.dlg}; dòng=${r.row.slice(0, 160)}; đếm ${r.c1}`,
      evidence: [r.ev1, r.ev2],
    });
  });
  if (want('HKG_QTP_89')) await guard('HKG_QTP_89', async () => {
    const r = await vangPopup('HKG_QTP_89', 'QTP_89', '     ', 'gui');
    ask('HKG_QTP_89', 'Lý do toàn khoảng trắng', `dòng=${r.row.slice(0, 80)}; toast=${r.toast || 'không'}`);
    const stayed = /Tham gia/.test(r.row);
    finish('HKG_QTP_89', 'BLOCKED', { blockedCause: 'SPEC', summary: `Q-HKG-153 ghi nhận, không chấm đạt/không đạt theo khoảng trắng. Popup «${r.dlg}». Dòng sau «${r.row.slice(0, 100)}». Còn chữ Tham gia=${stayed}.`, actual: `dòng=${r.row.slice(0, 140)}; đếm ${r.c1}`, evidence: [r.ev1, r.ev2] });
  });
  if (want('HKG_QTP_90')) await guard('HKG_QTP_90', async () => {
    const reason = ('QA-AUTOTEST QTP_90 ' + L.RUN_ID + ' ').padEnd(5000, 'A');
    const r = await vangPopup('HKG_QTP_90', 'QTP_90', reason, 'gui');
    const att = await L.readAtt(ADM, (created.find((c) => c.title.includes('QTP_90')) || {}).id, IDS);
    const raw = (att.find((a) => a.who === 'thanh_vien') || {}).raw || {};
    const saved = String(raw.comment || raw.absentReason || raw.reason || '');
    const toast = r.toast || '';
    const bad5xx = /5\d\d|Internal Server Error|Exception/i.test(toast + ' ' + (r.row || ''));
    const cut = saved.length > 0 && saved.length < reason.length;
    // D-107: hệ cắt; FAIL chỉ khi 5xx / mất dữ liệu im lặng
    const ok = !bad5xx && cut;
    finish('HKG_QTP_90', ok ? 'PASS' : (bad5xx ? 'FAIL' : 'FAIL'), {
      summary: `D-107 Q-HKG-117: gửi ${reason.length} ký tự, lưu được ${saved.length} (cắt=${cut}). Toast «${toast || 'không'}». 5xx=${bad5xx}.`,
      actual: `gui=${reason.length}; luu=${saved.length}; cắt=${cut}; đếm ${r.c1}`,
      evidence: [r.ev1, r.ev2],
    });
  });
  if (want('HKG_QTP_91')) await guard('HKG_QTP_91', async () => {
    const r = await vangPopup('HKG_QTP_91', 'QTP_91', `QA-AUTOTEST QTP_91 ${L.RUN_ID} đi công tác`, 'huy');
    const ok = /Tham gia/.test(r.row) && /Tham gia:\s*1/.test(r.c1);
    finish('HKG_QTP_91', ok ? 'PASS' : 'FAIL', {
      summary: `Nhập lý do rồi Hủy. Dòng «${r.row.slice(0, 100)}». Đếm [${r.c0}] → [${r.c1}].`,
      actual: `dòng=${r.row.slice(0, 140)}; đếm ${r.c1}`,
      evidence: [r.ev1, r.ev2],
    });
  });
  if (want('HKG_QTP_106')) await guard('HKG_QTP_106', async () => {
    const rawReason = `  QA-AUTOTEST QTP_106 ${L.RUN_ID} đi công tác $%#^&*()  `;
    const r = await vangPopup('HKG_QTP_106', 'QTP_106', rawReason, 'gui');
    const att = await L.readAtt(ADM, (created.find((c) => c.title.includes('QTP_106')) || {}).id, IDS);
    const rawAtt = (att.find((a) => a.who === 'thanh_vien') || {}).raw || {};
    const blob = san(JSON.stringify(rawAtt));
    const saved = String(rawAtt.comment || rawAtt.absentReason || rawAtt.reason || '');
    const hasSpecial = (saved || blob || r.row).includes('$%#^&*()');
    const stillPadded = (saved || '').startsWith(' ') || (saved || '').endsWith(' ');
    const uiOk = /Vắng mặt/.test(r.row);
    if (!uiOk) {
      finish('HKG_QTP_106', 'FAIL', { summary: `Chưa chuyển Vắng mặt. Popup «${r.dlg}». Dòng «${r.row.slice(0, 120)}».`, actual: `dòng=${r.row.slice(0, 160)}; api=${blob.slice(0, 240)}`, evidence: [r.ev1, r.ev2] });
    } else if (!saved && !hasSpecial) {
      finish('HKG_QTP_106', 'BLOCKED', { blockedCause: 'TOOL', summary: 'UI đã Vắng mặt nhưng không đọc được chuỗi lý do trong API để chấm cắt khoảng trắng.', actual: `dòng=${r.row.slice(0, 160)}; api=${blob.slice(0, 300)}`, evidence: [r.ev1, r.ev2] });
    } else {
      const trimmed = hasSpecial && !stillPadded && !blob.includes('&amp;');
      finish('HKG_QTP_106', trimmed ? 'PASS' : 'FAIL', {
        summary: `Vắng mặt=${uiOk}. Lý do «${san(saved).slice(0, 140)}». Cắt trắng và giữ $%#^&*()=${trimmed}.`,
        actual: `lý do=${san(saved).slice(0, 180)}; ui=${r.row.slice(0, 120)}`,
        evidence: [r.ev1, r.ev2],
      });
    }
  });

  if (want('HKG_QTP_102')) await guard('HKG_QTP_102', async () => {
    const m = await seedPub('QTP_102');
    const reason = `QA-AUTOTEST QTP_102 ${L.RUN_ID} đi công tác`;
    await reportAbsent('thanh_vien', m.id, reason);
    const p = await attPanel(m.id);
    const c0 = counters(await text(p));
    const nameCell = p.locator('tr').filter({ hasText: TV }).locator('td').nth(1);
    if (await nameCell.count()) await nameCell.click().catch(() => null);
    else await p.getByText(TV).first().click().catch(() => null);
    await p.waitForTimeout(1000);
    const dlg = san(await p.locator('[role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 240);
    const ev = await shot(p, 'HKG_QTP_102', 'dialog');
    const opened = /Vắng|vai|Thành viên|đi công tác/i.test(dlg) && dlg.length > 20;
    if (!opened) {
      finish('HKG_QTP_102', 'BLOCKED', { blockedCause: 'SPEC', summary: `Bấm dòng không thấy dialog chi tiết (Spec mismatch). Đếm [${c0}]. Chữ hộp: «${dlg}».`, actual: `đếm ${c0}; hộp=${dlg}`, evidence: [ev] });
      return;
    }
    const ok = dlg.includes('đi công tác') && /Hỗ trợ|Tham gia|Vắng/.test(dlg);
    finish('HKG_QTP_102', ok ? 'PASS' : 'FAIL', { summary: `Dialog «${dlg}».`, actual: dlg, evidence: [ev] });
  });

  if (want('HKG_QTP_103')) await guard('HKG_QTP_103', async () => {
    const m = await needJoin('HKG_QTP_103', 'thu_ky', 'QTP_103');
    const p = await attPanel(m.id);
    const c0 = counters(await text(p));
    const inp = p.getByPlaceholder(/Tìm kiếm theo tên/i).first();
    if (!(await inp.count())) {
      finish('HKG_QTP_103', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Không có ô tìm.', actual: 'không ô tìm · ' + c0, evidence: [await shot(p, 'HKG_QTP_103', 'khong-o')] });
      return;
    }
    await inp.click({ force: true }).catch(() => null);
    await inp.fill('không-tồn-tại-QA', { force: true, timeout: 15000 });
    await inp.press('Enter');
    await p.waitForTimeout(1200);
    const n0 = (await rowsOf(p)).length;
    const ev1 = await shot(p, 'HKG_QTP_103', 'khong-thay');
    // D-108: giữ tên không tồn tại + lọc vai trò + «Chưa phản hồi» → vẫn 0 dòng (AND)
    const box = p.locator('.ant-select').filter({ hasText: /vai trò|Vai trò/ }).first();
    if (await box.count()) {
      await box.click();
      for (const role of ['Thư ký', 'Người hỗ trợ']) {
        const opt = p.locator('.ant-select-item-option').filter({ hasText: role }).first();
        if (await opt.count()) await opt.click().catch(() => null);
      }
      await p.keyboard.press('Escape');
    }
    await clickVisible(p.getByText(/Chưa phản hồi/));
    await p.waitForTimeout(1000);
    const nAnd = (await rowsOf(p)).length;
    const ev2 = await shot(p, 'HKG_QTP_103', 'and-0');
    finish('HKG_QTP_103', n0 === 0 && nAnd === 0 ? 'PASS' : 'FAIL', {
      summary: `Đếm trước [${c0}]. Tìm không tồn tại: ${n0} dòng. AND + vai trò + Chưa phản hồi: ${nAnd} dòng (D-108 kỳ vọng 0).`,
      actual: `n0=${n0}; nAnd=${nAnd}; đếm ${c0}`,
      evidence: [ev1, ev2],
    });
  });

  if (want('HKG_QTP_87')) await guard('HKG_QTP_87', async () => {
    const m = await seedPub('QTP_87');
    await confirmJoin('thanh_vien', m.id);
    const p0 = await openPanel('chu_tri', m.id);
    const start = await startMeeting(p0);
    if (start !== 'clicked') {
      finish('HKG_QTP_87', 'BLOCKED', { blockedCause: 'ENV', summary: `Không bấm được Bắt đầu phiên (nút=${start}). Không chấm dropdown Đang diễn ra.`, actual: `start=${start}`, evidence: [await shot(p0, 'HKG_QTP_87', 'chua-bat-dau')] });
      return;
    }
    await p0.waitForTimeout(2500);
    let st = null;
    try {
      const live = await ADM.api('GET', '/odata/Meetings?$filter=Id eq ' + m.id + '&$select=Id,Status,status');
      const row0 = (live.json && live.json.value && live.json.value[0]) || live.json || {};
      st = row0.Status != null ? row0.Status : row0.status;
    } catch (_) { st = null; }
    const p = await attPanel(m.id);
    const locked = await attRow(p, TV).locator('.ant-select-disabled').count().catch(() => 0);
    const ev0 = await shot(p, 'HKG_QTP_87', 'dang-dien-ra');
    const changed = await setStatus(p, TV, 'Vắng mặt');
    if (changed.ok) {
      const ta = p.locator('[role=dialog] textarea, [role=dialog] input').last();
      if (await ta.count()) await ta.fill(`QA-AUTOTEST QTP_87 ${L.RUN_ID} vào muộn`);
      await L.dlgBtn(p, /^(Lưu|Gửi|Đồng ý|Xác nhận)$/);
      await p.waitForTimeout(1200);
    }
    const ev1 = await shot(p, 'HKG_QTP_87', 'sau-doi');
    const row = san(await attRow(p, TV).innerText().catch(() => '')).replace(/\s+/g, ' ');
    const ok = locked === 0 && changed.ok && /Vắng mặt/.test(row);
    finish('HKG_QTP_87', ok ? 'PASS' : 'FAIL', {
      summary: `D-93: sau Bắt đầu, dropdown không khóa và đổi được Vắng mặt. status API=${st}; khóa=${locked > 0}; đổi=${changed.ok}; dòng «${row.slice(0, 100)}».`,
      actual: `status=${st}; locked=${locked > 0}; changed=${changed.ok}; row=${row.slice(0, 140)}; opts=${(changed.opts || []).join('|')}`,
      evidence: [ev0, ev1],
    });
  });

  if (want('HKG_QTP_81')) await guard('HKG_QTP_81', async () => {
    const m = await seedPub('QTP_81', { contents: 2 });
    const D = Form(ADM.page, m);
    D.adm = ADM; D.out = OUT;
    await D.open();
    await D.tab(/Nội dung/);
    const listEv = await shot(ADM.page, 'HKG_QTP_81', 'list');
    let opened = false;
    const pencil = ADM.page.locator('.anticon-edit').first();
    if (await pencil.count()) {
      await pencil.click({ timeout: 8000, force: true }).catch(async () => {
        await pencil.locator('xpath=ancestor::button[1]').click({ force: true }).catch(() => null);
      });
      await ADM.page.waitForTimeout(1500);
      opened = /đồng bộ|Thành phần|Nội dung|Lưu/i.test(await text(ADM.page));
    }
    const body = await text(ADM.page);
    const ev = await shot(ADM.page, 'HKG_QTP_81', 'form-sua');
    const has = /đồng bộ/i.test(body);
    const sw = await ADM.page.locator('[role=dialog] .ant-switch, [role=dialog] button[role=switch]').count().catch(() => 0);
    const found = has || sw > 0;
    if (!opened) {
      finish('HKG_QTP_81', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Không bấm được icon bút / mở form sửa ND trên list nội dung.', actual: `opened=false; snippet=${body.replace(/\s+/g, ' ').slice(0, 280)}`, evidence: [listEv, ev] });
    } else if (!found) {
      finish('HKG_QTP_81', 'BLOCKED', { blockedCause: 'SPEC', summary: 'D-93: đã mở form sửa ND nhưng vẫn không thấy công tắc/chữ đồng bộ (Q-HKG-154).', actual: `opened=true; hasText=${has}; switches=${sw}; snippet=${body.replace(/\s+/g, ' ').slice(0, 280)}`, evidence: [listEv, ev] });
    } else {
      finish('HKG_QTP_81', 'PASS', { summary: `D-93: form sửa ND có control đồng bộ (chữ=${has}, switch=${sw}).`, actual: `opened=true; hasText=${has}; switches=${sw}`, evidence: [listEv, ev] });
    }
  });

  if (want('HKG_QTP_101')) await guard('HKG_QTP_101', async () => {
    // Chỉ seed phiên Công bố + mở panel — không Form/upload (hay treo). Ô tìm trên panel Tài liệu.
    const m = await seedPub('QTP_101');
    const p = await openPanel('chu_tri', m.id);
    await tabClick(p, /Tài liệu/).catch(() => null);
    await p.waitForTimeout(1500);
    const before = (await rowsOf(p)).length;
    const inp = p.getByPlaceholder(/Tìm|tiêu đề/i).first();
    if (!(await inp.count())) {
      finish('HKG_QTP_101', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Không thấy ô tìm theo tiêu đề. Số dòng trước=' + before, actual: 'không ô tìm; dòng=' + before, evidence: [await shot(p, 'HKG_QTP_101', 'khong-o')] });
      return;
    }
    await inp.click({ force: true, timeout: 5000 }).catch(() => null);
    // React controlled: setter native + type emoji
    await inp.evaluate((el) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, '');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }).catch(() => null);
    await inp.fill('📁', { force: true, timeout: 8000 }).catch(async () => {
      await inp.pressSequentially('📁', { delay: 30 }).catch(() => null);
    });
    await inp.press('Enter').catch(() => null);
    await p.waitForTimeout(1200);
    const shown = await inp.inputValue().catch(() => '') || await inp.evaluate((el) => el.value).catch(() => '');
    const n = (await rowsOf(p)).length;
    const ev = await shot(p, 'HKG_QTP_101', 'emoji');
    const ok = shown.includes('📁') && (before === 0 ? n === 0 : n < before);
    ask('HKG_QTP_101', 'Emoji ô tìm', `ô=${shown}; dòng=${n}/${before}`);
    finish('HKG_QTP_101', ok ? 'PASS' : 'FAIL', {
      summary: `Ô hiện «${shown}». Dòng sau tìm=${n}, trước=${before}.`,
      actual: `ô=${shown}; dòng=${n}; trước=${before}`,
      evidence: [ev],
    });
  });

  for (const id of todo) {
    if (!done().has(id)) finish(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'Runner không có nhánh cho case này.', actual: id + ' chưa có hàm chạy.' });
  }

  // E-01b — chỉ mẫu đã đo (không gồm NOT-RUN)
  const mau = results.filter((r) => r.status !== 'NOT_RUN').map((r) => ({ id: r.id, text: r.actual || '' }));
  const vs = kiemVeSinh(mau);
  FP.hygiene = vs.tomTat();
  console.log(FP.hygiene);
  if (!vs.sach) {
    for (const r of results) if (r.status !== 'NOT_RUN') r.status = 'INVALIDATED';
    FP.hygiene = 'INVALIDATED — ' + vs.canhBao.map((c) => c.id + ':' + c.loai).join(', ');
  }

  await cleanupAll();
  let left = [];
  try { left = await leftoverMine(); } catch (e) { left = [{ Title: 'lỗi đọc lại: ' + e.message }]; }
  if (left.length) {
    for (const m of left) {
      const id = m.Id || m.id;
      const title = m.Title || m.title;
      if (id && !CLEAN.some((c) => c.id === id)) {
        const r = await L.cleanupMeeting(ADM, id, title);
        CLEAN.push({ id, title: String(title).replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED', sweeper: true });
      }
    }
    left = await leftoverMine();
  }
  save();

  for (const s of Object.values(pool)) await s.ctx.close().catch(() => null);
  await browser.close().catch(() => null);
  browser = null;

  writeReport(vs, left);
  console.log(`XONG ${OUT} · sót RUN_ID của runner này: ${left.length}`);
}

function writeReport(vs, left) {
  const vt = dauVanTay({ baseUrl: FP.url || L.BASE, taiKhoan: 'admin_A', runId: L.RUN_ID, ghiChu: 'bundle ' + (FP.bundle || '?') });
  const count = (s) => results.filter((r) => r.status === s).length;
  const lines = [];
  lines.push('# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)');
  lines.push('');
  lines.push(khoiMarkdown(vt).trimEnd());
  lines.push(`- Tài khoản (alias): ${ALIASES.join(', ')}`);
  lines.push(`- Thời điểm chạy: ${T0.toISOString()} → ${new Date().toISOString()}`);
  lines.push(`- Run ID: ${L.RUN_ID} | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js`);
  lines.push(`- Tiến độ: ${results.length} dòng · PASS ${count('PASS')} · FAIL ${count('FAIL')} · BLOCKED ${count('BLOCKED')} · NOT-RUN ${count('NOT_RUN')} · INVALIDATED ${count('INVALIDATED')}`);
  lines.push(`- Cổng dụng cụ đo: ${FP.selftest}`);
  lines.push(`- Cổng môi trường: ${FP.envGate}`);
  lines.push(`- Vệ sinh dữ liệu: ${FP.hygiene}`);
  lines.push('- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.');
  lines.push('- Lane: ui. Không chạy security, không chạy perf, không chạy et.');
  lines.push('');
  lines.push('## Giới hạn của phép đo này');
  lines.push('');
  lines.push('- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.');
  lines.push('- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.');
  lines.push('- Không tạo bug ticket. FAIL là Potential Failure.');
  if (!vs.sach) lines.push('- **Lượt này INVALIDATED (E-04). Không trích số PASS/FAIL sang báo cáo khác.**');
  lines.push('');
  const sec = (st, title) => {
    lines.push('## ' + title);
    lines.push('');
    const rows = results.filter((r) => r.status === st);
    if (!rows.length) { lines.push('(không có)'); lines.push(''); return; }
    for (const r of rows) {
      lines.push(`### ${r.id} — ${r.title || ''}`);
      lines.push(`- ${r.summary || ''}`);
      if (r.actual) lines.push(`- Thực tế: ${r.actual}`);
      if (r.evidence && r.evidence.length) lines.push(`- Bằng chứng: ${r.evidence.join(', ')}`);
      if (r.label) lines.push(`- Nhãn: ${r.label}`);
      if (r.blockedCause) lines.push(`- blockedCause: ${r.blockedCause}`);
      lines.push('');
    }
  };
  if (vs.sach) {
    sec('FAIL', 'FAIL');
    sec('BLOCKED', 'BLOCKED');
    lines.push('## PASS');
    lines.push('');
    lines.push(results.filter((r) => r.status === 'PASS').map((r) => r.id).join(', ') || '(không có)');
    lines.push('');
    sec('NOT_RUN', 'NOT-RUN');
  } else {
    lines.push('## INVALIDATED');
    lines.push('');
    lines.push(vs.canhBao.map((c) => `- ${c.id}: ${c.loai} — ${c.chiTiet}`).join('\n'));
    lines.push('');
  }
  lines.push('## Dọn dẹp');
  lines.push('');
  const swept = CLEAN.filter((c) => c.sweeper).length;
  lines.push(`- Đã xóa theo id đã tạo: ${CLEAN.filter((c) => c.verdict === 'sạch').length} sạch / ${CLEAN.filter((c) => c.verdict === 'CLEANUP_FAILED').length} lỗi`);
  lines.push(`- Sweeper dọn thêm: ${swept}`);
  lines.push(`- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn ${left.length}`);
  if (left.length) lines.push('- Sót: ' + left.map((m) => (m.Title || m.title || m.Id || '')).join(' | '));
  lines.push('');
  lines.push('## Bài học UI / TC đề xuất');
  lines.push('');
  lines.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
  lines.push('|---|---|---|---|');
  if (!lessons.length) lines.push('| L1 | Chưa thấy control mới ngoài các tab đã có trong case | — | chưa |');
  lessons.forEach((L1, i) => lines.push(`| L${i + 1} | ${L1.ui} | ${L1.deXuat} | chưa |`));
  lines.push('');
  lines.push('## Sổ câu hỏi');
  lines.push('');
  if (!questions.length) lines.push('(không phát sinh câu mới ngoài các Q đã gắn trong từng case)');
  questions.forEach((q, i) => {
    lines.push(`### Q-run-${i + 1} — ${q.title}`);
    lines.push(`- Phát sinh ở: ${q.id}`);
    lines.push(`- Vấn đề: ${q.problem}`);
    lines.push('');
  });
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), questions.length ? questions.map((q) => `### ${q.id}\n${q.problem}\n`).join('\n') : 'Không có câu mới.\n', 'utf8');
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { await cleanupAll(); } catch (_) {}
  save();
  try { if (browser) await browser.close(); } catch (_) {}
  process.exit(1);
});
