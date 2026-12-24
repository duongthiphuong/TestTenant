/**
 * Ma trận chấm công buổi sáng — trường hthvietteltest, HS sẵn có PIN 1000, mặt.
 * node --use-system-ca projects/SmartAttend/automation/run-matrix-hth.mjs
 * --tc=V01,V04  --headed
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { CASES, validate, SHIFT } = require('../testcases/smartattend/tc-data/matrix-sang-hth.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '91828678';
const SERIAL = '8465561899';
const PIN = '1000';
const HS = 'hthvietteltest-00-70';
const RUN_ID = `matrix-hth-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const args = process.argv.slice(2);
const HEADED = args.includes('--headed');
const tcArg = args.find((a) => a.startsWith('--tc='));
const TC_FILTER = tcArg ? tcArg.slice(5).split(',').map((s) => s.trim()).filter(Boolean) : null;

validate();

const ctx = { noLateOn: false, lastActual: '' };

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  if (!admin || !term) throw new Error('Thiếu admin_A hoặc terminal_sim_A trong account.md');
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
function mask(s) {
  return String(s || '')
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/admin@gmail\.com/gi, 'adm***');
}
function result(id, status, actual, evidence = [], extra = {}) {
  return { id, status, actual: mask(actual), evidence, at: new Date().toISOString(), ...extra };
}
function dmy(ymd) {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}
function normLabel(s) {
  const t = String(s || '').toLowerCase();
  if (t.includes('về sớm')) return 'Về sớm';
  if (t.includes('ngoài ca')) return 'Ngoài ca';
  if (t.includes('muộn')) return 'Muộn';
  if (t.includes('đúng giờ')) return 'Đúng giờ';
  return '';
}
function timeInRow(row, time) {
  const hhmmss = time.length === 8 ? time : `${time}:00`;
  const hhmm = time.slice(0, 5);
  return row.includes(hhmmss) || row.includes(` ${hhmm}:`) || row.includes(` ${hhmm} `);
}

async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.addStyleTag({
    content: `
      .ant-table-tbody td:nth-child(2),
      .ant-drawer-body, .ant-modal-body { filter: blur(6px); }
      .ant-layout-header { filter: none !important; }
    `,
  }).catch(() => {});
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ');
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await page.waitForTimeout(800);
}
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function waitForList(page, ms = 18000) {
  await page.waitForTimeout(800);
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) {
      const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
      if (n > 0) return n;
      const empty = await page.getByText(/Không có dữ liệu|Không tìm thấy|Chưa có kết quả/i).first().isVisible().catch(() => false);
      if (empty) return 0;
    }
    await page.waitForTimeout(400);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}

async function openMachine(term) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(600);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
}
async function punch(term, { date, time, state }) {
  await openMachine(term);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);
  await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Khuôn mặt' });
  await term.locator('select[name="state"]').selectOption({ label: state });
  const at = `${date}T${time}`;
  const atInp = term.locator('input[name="at"]');
  await atInp.evaluate((el, v) => {
    el.step = '1';
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, at);
  const filled = await atInp.inputValue();
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1400);
  const toast = await toastText(term);
  const body = await pageText(term);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1200);
  await term.getByText('Đẩy log ngay').first().click().catch(() => {});
  await term.waitForTimeout(1800);
  const ok = /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`) && !/chưa đăng ký|PIN chỉ gồm/i.test(`${toast} ${body}`);
  return { toast, body: mask(body.slice(0, 280)), ok, filled, at };
}

async function setHistoryDate(web, ymd) {
  const want = dmy(ymd);
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
      const inp = web.locator(`input[placeholder="${ph}"]`).first();
      await inp.click({ force: true });
      await web.waitForTimeout(150);
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await web.waitForTimeout(200);
    }
    await web.keyboard.press('Escape').catch(() => {});
    const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
    const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
    if (a.includes(want) && b.includes(want)) return { ok: true, a, b };
  }
  const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
  const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
  return { ok: false, a, b };
}

async function readHistory(web, ymd, { needRows }) {
  let last = { rows: [], text: '', filter: null, datesOk: false };
  for (let i = 0; i < 12; i++) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(900);
    await pickSchool(web);
    const filter = await setHistoryDate(web, ymd);
    const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
    if (await search.isVisible().catch(() => false)) await search.fill(HS);
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitForList(web, 12000);
    const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
    const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
    const datesOk = a.includes(dmy(ymd)) && b.includes(dmy(ymd));
    const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => mask(t.replace(/\s+/g, ' ').trim()))
      .filter((t) => t.includes(HS));
    last = { rows, text: mask(await pageText(web)), filter: { ...filter, a, b }, datesOk };
    if (!datesOk) {
      await web.waitForTimeout(800);
      continue;
    }
    if (rows.length) return last;
    if (!needRows && i >= 2) return last;
    if (needRows && i >= 8) return last;
    await web.waitForTimeout(4000);
  }
  return last;
}

async function readCaRows(web) {
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  return (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
}

async function clickLuuModal(page) {
  await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).first().click();
  await page.waitForTimeout(1800);
}

async function setSangNoLate(web, on) {
  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await waitForList(web);
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: 'Buổi sáng' }).filter({ hasText: 'Học sinh' }).first();
  await row.locator('button').first().click({ force: true });
  const m = web.locator('.ant-modal:visible').last();
  await m.waitFor({ timeout: 10000 });
  const box = m.locator('.ant-checkbox-wrapper, label').filter({ hasText: /Không có giờ muộn/i }).first();
  const checked = await m.locator('input[type="checkbox"]').first().isChecked().catch(() => false);
  if (on && !checked) await box.click();
  if (!on && checked) await box.click();
  await web.waitForTimeout(400);
  if (!on) {
    const late = m.locator('#lateFrom');
    if (await late.isVisible().catch(() => false)) {
      await late.click({ force: true });
      await web.waitForTimeout(300);
      const panel = web.locator('.ant-picker-dropdown:visible').last();
      const cols = panel.locator('.ant-picker-time-panel-column');
      await cols.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: /^07$/ }).first().click();
      await cols.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: /^15$/ }).first().click();
      await panel.locator('button').filter({ hasText: /OK|Ok/i }).first().click();
    }
  }
  await clickLuuModal(web);
  const toast = await toastText(web);
  const rows = await readCaRows(web);
  const sang = rows.find((r) => /Buổi sáng/.test(r) && /Học sinh/.test(r)) || '';
  ctx.noLateOn = on;
  return { toast, sang, rows };
}

function pickByTime(rows, time) {
  return rows.find((r) => timeInRow(r, time)) || '';
}

function scoreRows(c, rows) {
  if (c.kind === 'special' || c.kind === 'gv') {
    return {
      status: 'NOT TEST',
      actual: `Quy tắc chưa chốt — ghi nhận: ${rows.join(' || ') || '(không có hàng lịch sử)'}`,
    };
  }
  if (c.id === 'Q11') {
    if (!rows.length) return { status: 'PASS', actual: `Ngày ${c.date} không có lượt chấm của HS` };
    return { status: 'FAIL', actual: `Kỳ vọng chưa có lượt; thấy ${rows.join(' || ')}` };
  }
  const parts = [];
  let ok = true;
  const inPunch = (c.punches || []).find((p) => p.state === 'Vào');
  const outPunch = (c.punches || []).find((p) => p.state === 'Ra');
  if (c.expectIn === 'Chưa có') {
    if (inPunch) { ok = false; parts.push('case quên vào nhưng vẫn có punch vào'); }
    else parts.push(`vào=Chưa có (không gửi lượt Vào; số hàng=${rows.length})`);
  } else if (c.expectIn) {
    if (!inPunch) { ok = false; parts.push('thiếu punch vào trong case'); }
    else {
      const row = pickByTime(rows, inPunch.time);
      const lab = normLabel(row);
      parts.push(`vào ${inPunch.time} nhãn=${lab || '(không đọc)'} hàng=${row.slice(0, 180) || '(không hàng)'}`);
      if (!row || lab !== c.expectIn) ok = false;
    }
  }
  if (c.expectOut === 'Chưa có') {
    if (outPunch) { ok = false; parts.push('case quên ra nhưng vẫn có punch ra'); }
    else parts.push('ra=Chưa có (không gửi lượt Ra)');
  } else if (c.expectOut) {
    const row = pickByTime(rows, outPunch?.time);
    const lab = normLabel(row);
    parts.push(`ra ${outPunch?.time} nhãn=${lab || '(không đọc)'} hàng=${row.slice(0, 180) || '(không hàng)'}`);
    if (!row || lab !== c.expectOut) ok = false;
  }
  if (!rows.length && ((c.expectIn && c.expectIn !== 'Chưa có') || (c.expectOut && c.expectOut !== 'Chưa có'))) {
    return { status: 'FAIL', actual: `không thấy hàng lịch sử ngày ${c.date}; ${parts.join('; ')}` };
  }
  return { status: ok ? 'PASS' : 'FAIL', actual: `ngày=${c.date}; ${parts.join('; ')}` };
}

async function runOne(web, term, c) {
  const ev = [];
  if (c.id === 'S05') {
    return result(c.id, 'BLOCKED', 'S05 cần GV/NV có PIN trên máy trường này — chưa thấy hồ sơ nhân viên đã đăng ký mặt trong lượt probe', ev, { blockedCause: 'DATA' });
  }

  for (let i = 0; i < (c.punches || []).length; i++) {
    const p = c.punches[i];
    const punched = await punch(term, { date: c.date, time: p.time, state: p.state });
    ev.push(await shot(term, c.id, `punch-${i + 1}`));
    if (!punched.ok) {
      return result(c.id, 'FAIL', `punch ${p.state} ${c.date} ${p.time} lỗi toast=${punched.toast}; filled=${punched.filled}; body=${punched.body}`, ev);
    }
    if (punched.filled && !String(punched.filled).startsWith(c.date)) {
      return result(c.id, 'BLOCKED', `ô giờ không nhận ngày ${c.date}: filled=${punched.filled}`, ev, { blockedCause: 'TOOL' });
    }
  }

  const needRows = (c.punches || []).length > 0;
  const hist = await readHistory(web, c.date, { needRows });
  ev.push(await shot(web, c.id, 'history'));
  if (!hist.datesOk) {
    return result(c.id, 'INVALIDATED', `bộ lọc ngày không khớp ${c.date}: ${JSON.stringify(hist.filter)} hàng=${hist.rows.join(' || ')}`, ev, { blockedCause: 'TOOL' });
  }
  if (needRows && !hist.rows.length) {
    return result(c.id, 'FAIL', `không thấy hàng lịch sử ngày ${c.date} sau punch; HS=${HS}`, ev);
  }
  const scored = scoreRows(c, hist.rows);
  const actual = `${scored.actual}; HS=${HS}; pin=${PIN}; hàng=${hist.rows.join(' || ').slice(0, 500) || '(trống)'}`;
  if ((scored.status === 'PASS' || scored.status === 'FAIL') && !ev.length) {
    return result(c.id, 'BLOCKED', 'thiếu ảnh bằng chứng', ev, { blockedCause: 'TOOL' });
  }
  if (ctx.lastActual && ctx.lastActual === actual && c.id !== 'Q11') {
    return result(c.id, 'INVALIDATED', `E-01b kết quả trùng case trước từng byte: ${actual}`, ev);
  }
  ctx.lastActual = actual;
  return result(c.id, scored.status, actual, ev);
}

function writeQuestions() {
  const md = `# Sổ câu hỏi — ma trận điểm danh hthvietteltest

## Dấu vân tay
- URL: \`${BASE}\` · trường \`91828678\`
- Run: \`${RUN_ID}\`

### Q1 — Expected Excel ca 07:00–12:00 không áp được cho trường này
- Phát sinh ở: toàn bộ ma trận V/R/M/Q/K
- Vấn đề: \`docs/test_cham_cong_buoi_sang.md\` gắn ca 07:00–12:00 · muộn 07:15 · về sớm 11:30. Ca thật trường hthvietteltest: 06:30–11:30 · muộn 07:15 · về sớm 10:45.
- Ảnh hưởng: 52 case chấm nhãn (trừ S01–S05)
- Cách xử lý lượt này: giữ ý BVA, dời mốc giờ theo ca thật + D-08. Không chấm theo expected Excel gốc.
- Cần ai trả lời: BA / QA — xác nhận bộ case điểm danh trường này lấy mốc ca trên \`/thiet-lap/ca\`

### Q2 — Chỉ 1/81 học sinh có PIN + khuôn mặt
- Phát sinh ở: seed dữ liệu sẵn có
- Vấn đề: 80 HS còn lại chưa đăng ký mặt/PIN → không chấm được trên máy.
- Ảnh hưởng: mọi case cần HS thứ hai / lớp đông
- Cần ai trả lời: QA — có đăng ký thêm HS sẵn có không, hay chỉ đo HS đã có mặt

### Q3 — Lùi ngày quá khứ không vào lịch sử
- Phát sinh ở: canary 21/12, 22/12, 02/06/2025
- Vấn đề: giả lập ghi + ADMS 200 OK nhưng \`/bao-cao/diem-danh\` không có hàng. Ngày tương lai 05/01/2027 và giờ máy hiện tại thì vào.
- Ảnh hưởng: không dùng được pool ngày quá khứ của ma trận gốc
- Cần ai trả lời: Dev — server có cắt ATTLOG cũ hơn mốc nào không

### Q4 — S01–S05 expected chưa chốt
- Phát sinh ở: UC-MS-06
- Ảnh hưởng: 5 case chỉ ghi nhận
- Cần ai trả lời: BA
`;
  fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), md);
  fs.writeFileSync(path.join(ROOT, 'results', 'QUESTIONS-HTH.md'), md);
}

function writeReport(results, meta) {
  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: meta.user,
    runId: RUN_ID,
    ghiChu: 'Ma trận ca Buổi sáng trường hthvietteltest · HS sẵn có PIN 1000 · mặt · ngày tương lai',
  });
  const n = (st) => results.filter((x) => x.status === st).length;
  const lines = [];
  lines.push(khoiMarkdown(vt).trimEnd());
  lines.push('');
  lines.push('# Báo cáo kiểm thử — SmartAttend điểm danh hthvietteltest');
  lines.push('');
  lines.push(`- **Tiến độ:** ${results.length}/${meta.total} · PASS ${n('PASS')} · FAIL ${n('FAIL')} · BLOCKED ${n('BLOCKED')} · INVALIDATED ${n('INVALIDATED')} · chưa chấm ${n('NOT TEST')}`);
  lines.push(`- **Cổng dụng cụ đo:** ${meta.self}`);
  lines.push(`- **Canary:** ${meta.canary || ''}`);
  lines.push(`- **Ca Buổi sáng:** ${meta.sang || ''}`);
  lines.push(`- **Mốc chấm:** ${SHIFT.start}–${SHIFT.end} · muộn ${SHIFT.late} · về sớm ${SHIFT.early}`);
  lines.push('');
  lines.push('## Giới hạn');
  lines.push('- Chỉ 1 HS sẵn có đăng ký mặt. Không tạo HS mới theo yêu cầu dùng bộ dữ liệu sẵn.');
  lines.push('- Lịch sử không xóa được — lượt canary và lượt case còn trên HS sẵn có.');
  lines.push('- Expected Excel 07:00–12:00 không dùng để chấm trường này.');
  lines.push('');
  lines.push('## FAIL');
  for (const r of results.filter((x) => x.status === 'FAIL')) {
    lines.push(`### ${r.id}`);
    lines.push(`- ${r.actual}`);
    lines.push(`- Evidence: ${(r.evidence || []).join(' · ')}`);
    lines.push('');
  }
  if (!results.some((x) => x.status === 'FAIL')) lines.push('(không)', '');
  lines.push('## BLOCKED');
  for (const r of results.filter((x) => x.status === 'BLOCKED')) {
    lines.push(`### ${r.id} — ${r.blockedCause || ''}`);
    lines.push(`- ${r.actual}`, '');
  }
  if (!results.some((x) => x.status === 'BLOCKED')) lines.push('(không)', '');
  lines.push('## INVALIDATED');
  for (const r of results.filter((x) => x.status === 'INVALIDATED')) {
    lines.push(`### ${r.id}`);
    lines.push(`- ${r.actual}`, '');
  }
  if (!results.some((x) => x.status === 'INVALIDATED')) lines.push('(không)', '');
  lines.push('## Chưa chấm');
  for (const r of results.filter((x) => x.status === 'NOT TEST')) lines.push(`- ${r.id}: ${r.actual}`);
  if (!results.some((x) => x.status === 'NOT TEST')) lines.push('(không)');
  lines.push('', '## PASS', results.filter((x) => x.status === 'PASS').map((x) => x.id).join(', ') || '(không)');
  lines.push('', '## Bảng', '| ID | Status | Actual |', '|---|---|---|');
  for (const r of results) lines.push(`| ${r.id} | ${r.status} | ${String(r.actual).replace(/\|/g, '/')} |`);
  lines.push('', '## Dọn dẹp');
  lines.push('- Không tạo HS/TB `QA-AUTOTEST`. Ca Buổi sáng phải được trả về muộn 07:15 nếu nhóm K đã tick noLate.');
  lines.push(`- noLate còn bật: ${ctx.noLateOn ? 'CÓ — chưa trả lại' : 'không'}`);
  lines.push('- Lượt điểm danh trên HS sẵn có không xóa được trên UI.');
  lines.push('', '## Bài học UI / TC đề xuất');
  lines.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
  lines.push('|---|---|---|---|');
  lines.push('| L1 | Lịch sử điểm danh trường này không hiện cột Vào/Ra; chấm theo giờ trên hàng | TC: đối chiếu `/bao-cao/theo-buoi` giờ vào/giờ ra | chưa |');
  lines.push('| L2 | Punch lùi ngày quá khứ ADMS 200 nhưng lịch sử trống; ngày tương lai vào | TC canary ingest theo tuổi timestamp | chưa |');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, results, meta, ctx }, null, 2));
  fs.writeFileSync(path.join(ROOT, 'results', 'MATRIX-HTH-LATEST.md'), lines.join('\n'));
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const self = (() => {
    try {
      const { execSync } = require('child_process');
      return execSync('node shared/measurement-integrity/selftest.js', { cwd: path.join(ROOT, '..', '..'), encoding: 'utf8' }).trim();
    } catch (e) {
      return String(e.stdout || e.message);
    }
  })();
  if (!/0 hỏng/.test(self)) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), self);
    throw new Error('Cổng dụng cụ đo KHÔNG ĐẠT');
  }

  writeQuestions();

  const browser = await chromium.launch({ headless: !HEADED });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 900 } });
  const web = await context.newPage();
  const term = await context.newPage();
  const results = [];
  let sang = '';

  try {
    await loginWeb(web, cred.user, cred.pass);
    await pickSchool(web);
    await loginTerm(term, cred.termKey);

    const caRows = await readCaRows(web);
    sang = caRows.find((r) => /Buổi sáng/.test(r) && /Học sinh/.test(r)) || '';
    await shot(web, 'SEED', 'ca');
    if (!/06:30:00/.test(sang) || !/07:15:00/.test(sang) || !/10:45:00/.test(sang) || !/11:30:00/.test(sang)) {
      throw new Error(`Ca Buổi sáng lệch mốc đã probe: ${sang}`);
    }

    const canaryHist = await readHistory(web, '2027-01-05', { needRows: true });
    await shot(web, 'CANARY', 'hist-0501');
    const canaryOk = canaryHist.datesOk && canaryHist.rows.some((r) => /08:00:00/.test(r) && /Muộn/.test(r));
    if (!canaryOk) {
      fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), JSON.stringify({ canaryHist }, null, 2));
      throw new Error('Canary lịch sử 05/01/2027 08:00 không đạt');
    }

    let cases = CASES;
    if (TC_FILTER) cases = cases.filter((c) => TC_FILTER.includes(c.id));
    let kPrepared = false;
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      if (c.noLate && !kPrepared) {
        const prep = await setSangNoLate(web, true);
        await shot(web, 'K-PREP', 'nolate');
        kPrepared = true;
        if (!/Buổi sáng/.test(prep.sang)) {
          results.push(result(c.id, 'BLOCKED', `không tick được noLate; sang=${prep.sang}; toast=${prep.toast}`, [], { blockedCause: 'TOOL' }));
          writeReport(results, { total: cases.length, self, canary: '05/01/2027 08:00 Muộn', sang, user: cred.user });
          continue;
        }
      }
      if (!c.noLate && kPrepared && ctx.noLateOn) {
        await setSangNoLate(web, false);
      }
      let r;
      try {
        r = await runOne(web, term, c);
      } catch (e) {
        r = result(c.id, 'BLOCKED', `lỗi chạy: ${e.message}`, [], { blockedCause: 'TOOL' });
      }
      results.push(r);
      console.log(`${r.id} ${r.status} ${String(r.actual).slice(0, 160)}`);
      writeReport(results, { total: cases.length, self, canary: '05/01/2027 08:00 Muộn đạt', sang, user: cred.user });

      if (r.status === 'INVALIDATED') {
        fs.writeFileSync(path.join(OUT, 'INVALIDATED.md'), `${r.id}\n${r.actual}\n`);
        break;
      }
      if ((i + 1) % 10 === 0) {
        const blocked = results.filter((x) => x.status === 'BLOCKED');
        const by = {};
        for (const b of blocked) by[b.blockedCause || 'Unknown'] = (by[b.blockedCause || 'Unknown'] || 0) + 1;
        let tripped = false;
        for (const [cause, n] of Object.entries(by)) {
          if (n / results.length > 0.3) {
            fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `cause=${cause} n=${n}/${results.length}\n`);
            tripped = true;
            break;
          }
        }
        if (tripped) break;
      }
    }
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'RUN-ERROR.md'), String(e && e.stack ? e.stack : e));
    console.error(e);
  } finally {
    if (ctx.noLateOn) {
      try { await setSangNoLate(web, false); } catch { /* giữ cờ trong báo cáo */ }
    }
    writeReport(results, { total: (TC_FILTER ? TC_FILTER.length : CASES.length), self, canary: 'xem CANARY evidence', sang, user: cred.user });
    await browser.close();
  }
}

await main();
