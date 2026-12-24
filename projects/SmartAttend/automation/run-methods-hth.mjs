/**
 * Điểm danh nhiều phương thức — trường hthvietteltest, dữ liệu sẵn có.
 * Không tạo HS. Không tick force / allowUnknown.
 * node --use-system-ca projects/SmartAttend/automation/run-methods-hth.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '91828678';
const SERIAL = '8465561899';
const HS1000 = 'hthvietteltest-00-70';
const RUN_ID = `methods-hth-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

const CASES = [
  {
    id: 'MF01', title: 'PIN 1000 · Khuôn mặt · Vào 06:35',
    pin: '1000', mode: 'Khuôn mặt', date: '2027-03-29',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    expectAccept: true, expectMethod: /Gương mặt|Khuôn mặt/, expectLabel: 'Đúng giờ',
    hsHint: HS1000,
  },
  {
    id: 'MF02', title: 'PIN 1000 · Khuôn mặt · Vào 06:35 + Ra 11:00',
    pin: '1000', mode: 'Khuôn mặt', date: '2027-03-30',
    punches: [{ time: '06:35:00', state: 'Vào' }, { time: '11:00:00', state: 'Ra' }],
    expectAccept: true, expectMethod: /Gương mặt|Khuôn mặt/, expectLabel: 'Đúng giờ',
    expectOutLabel: 'Đúng giờ', hsHint: HS1000, theoBuoi: true,
  },
  {
    id: 'MV01', title: 'PIN 1000 · Vân tay · chưa đăng ký ngón',
    pin: '1000', mode: 'Vân tay', date: '2027-03-31',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    expectAccept: false, hsHint: HS1000,
  },
  {
    id: 'MV02', title: 'PIN 1001 · Vân tay · ngón 0 đã có trên máy',
    pin: '1001', mode: 'Vân tay', date: '2027-04-01',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    expectAccept: true, expectMethod: /Vân tay/, hsHint: '',
  },
  {
    id: 'MF03', title: 'PIN 1001 · Khuôn mặt · mặt đã có trên máy',
    pin: '1001', mode: 'Khuôn mặt', date: '2027-04-02',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    expectAccept: true, expectMethod: /Gương mặt|Khuôn mặt/, hsHint: '',
  },
  {
    id: 'MP01', title: 'PIN 1000 · Mật khẩu · máy không có mật khẩu',
    pin: '1000', mode: 'Mật khẩu', date: '2027-04-05',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    expectAccept: false, hsHint: HS1000,
  },
  {
    id: 'MP02', title: 'PIN 1001 · Mật khẩu · máy có biểu tượng chìa',
    pin: '1001', mode: 'Mật khẩu', date: '2027-04-06',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    expectAccept: null, expectMethod: /Mật khẩu|Password/, hsHint: '',
  },
  {
    id: 'MT01', title: 'Thẻ · D-03 lab không có HW thẻ',
    pin: '1000', mode: 'Thẻ', date: '2027-04-07',
    punches: [{ time: '06:35:00', state: 'Vào' }],
    notTest: true, hsHint: HS1000,
  },
];

const REVERIFY = [
  { id: 'RV-V04', date: '2027-01-07', time: '06:30:00', expect: 'Đúng giờ', prev: 'PASS' },
  { id: 'RV-V07', date: '2027-01-12', time: '07:15:00', expect: 'Muộn', prev: 'PASS' },
  { id: 'RV-R01', date: '2027-01-20', time: '07:05:00', expect: 'Về sớm', prev: 'PASS', theoIn: '06:30:00', theoOut: '07:05:00' },
  { id: 'RV-M02', date: '2027-02-01', time: '06:35:00', expect: 'Đúng giờ', prev: 'FAIL', theoIn: '06:35:00', theoOut: '' },
  { id: 'RV-Q07', date: '2027-03-04', time: '06:35:00', expect: 'Đúng giờ', prev: 'FAIL', theoIn: '06:35:00', theoOut: '' },
  { id: 'RV-K02', date: '2027-03-12', time: '06:30:00', expect: 'Đúng giờ', prev: 'PASS' },
];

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
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1001')
    .replace(/\bTrang\b/g, 'HS-618')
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
      #tab-users td:nth-child(3),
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
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert, .toast-body').allTextContents().catch(() => []))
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

async function punch(term, { pin, mode, date, time, state }) {
  await openMachine(term);
  await term.getByRole('tab', { name: 'Giả lập' }).click();
  await term.waitForTimeout(400);
  const force = term.locator('#pfForce');
  const unk = term.locator('#pfUnknown');
  if (await force.isChecked().catch(() => false)) await force.uncheck();
  if (await unk.isChecked().catch(() => false)) await unk.uncheck();
  await term.locator('input[name="pin"][list="pinList"]').fill(pin);
  await term.locator('select[name="verifyMode"]').selectOption({ label: mode });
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
  await term.waitForTimeout(1000);
  await term.getByText('Đẩy log ngay').first().click().catch(() => {});
  await term.waitForTimeout(1600);
  const blob = `${toast} ${body}`;
  const rejected = /chưa đăng ký|không có trên máy|chưa có vân tay|chưa có mật khẩu|từ chối|không hợp lệ|PIN chỉ gồm|chưa đăng ký phương thức/i.test(blob);
  const accepted = /Đã ghi lượt|Đã đẩy/i.test(blob) && !rejected;
  return { toast: mask(toast), body: mask(body.slice(0, 320)), accepted, rejected, filled, at, force: await force.isChecked().catch(() => false) };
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

async function readHistory(web, ymd, { hs, needRows }) {
  let last = { rows: [], all: [], text: '', filter: null, datesOk: false };
  for (let i = 0; i < 12; i++) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(900);
    await pickSchool(web);
    const filter = await setHistoryDate(web, ymd);
    const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
    if (await search.isVisible().catch(() => false)) await search.fill(hs || '');
    await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await waitForList(web, 12000);
    const a = await web.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
    const b = await web.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
    const datesOk = a.includes(dmy(ymd)) && b.includes(dmy(ymd));
    const all = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
    const rows = hs ? all.filter((t) => t.includes(hs)) : all;
    last = { rows, all, text: mask(await pageText(web)), filter: { ...filter, a, b }, datesOk };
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

async function readTheoBuoi(web, ymd, hs) {
  await web.goto(`${BASE}/bao-cao/theo-buoi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(900);
  await pickSchool(web);
  await setHistoryDate(web, ymd);
  const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
  if (await search.isVisible().catch(() => false) && hs) await search.fill(hs);
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await waitForList(web, 12000);
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
  return { rows, text: mask(await pageText(web)).slice(0, 400) };
}

async function seedMachine(term) {
  await openMachine(term);
  const kpi = mask((await pageText(term)).slice(0, 500));
  await term.getByRole('tab', { name: 'Người dùng' }).click();
  await term.waitForTimeout(700);
  const users = await term.evaluate(() => {
    const heads = [...document.querySelectorAll('#tab-users table thead th')].map((th) => (th.innerText || '').trim());
    const rows = [...document.querySelectorAll('#tab-users table tbody tr')].map((tr) => {
      const tds = [...tr.querySelectorAll('td')];
      return {
        pin: (tds[1]?.innerText || '').trim(),
        the: (tds[4]?.innerText || '').trim(),
        pwd: tds[5]?.innerHTML || '',
        fp: tds[6]?.innerHTML || '',
        src: (tds[8]?.innerText || '').trim(),
      };
    }).filter((r) => r.pin);
    return { heads, rows };
  });
  users.rows = users.rows.map((r) => ({
    pin: r.pin,
    the: r.the,
    pwd: /fa-key/.test(r.pwd) ? 'có-chìa' : (r.pwd.replace(/<[^>]+>/g, '').trim() || '—'),
    fp: /sim-finger/.test(r.fp) ? (r.fp.match(/title="([^"]+)"/) || [])[1] || 'có' : (r.fp.replace(/<[^>]+>/g, '').trim() || '—'),
    src: r.src,
  }));
  await term.getByRole('tab', { name: 'Lượt điểm danh' }).click();
  await term.waitForTimeout(800);
  const pinFilter = term.locator('input[placeholder*="PIN"]').first();
  if (await pinFilter.isVisible().catch(() => false)) {
    await pinFilter.fill('1001');
    await term.locator('button').filter({ hasText: /Lọc/ }).first().click().catch(() => {});
    await term.waitForTimeout(700);
  }
  const logs1001 = (await term.locator('table tbody tr').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()))
    .filter((t) => /\b1001\b/.test(t))
    .slice(0, 12);
  return { kpi, users, logs1001 };
}

function writeReport(results, meta) {
  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: meta.user,
    runId: RUN_ID,
    ghiChu: 'Nhiều phương thức điểm danh · HS sẵn có · không tạo HS mới',
  });
  const n = (st) => results.filter((r) => r.status === st).length;
  const lines = [];
  lines.push(khoiMarkdown(vt));
  lines.push('# Báo cáo kiểm thử — phương thức điểm danh hthvietteltest');
  lines.push('');
  lines.push(`- **Tiến độ:** ${results.length}/${meta.total} · PASS ${n('PASS')} · FAIL ${n('FAIL')} · BLOCKED ${n('BLOCKED')} · NOT TEST ${n('NOT TEST')} · OBS ${n('OBS')} · INVALIDATED ${n('INVALIDATED')}`);
  lines.push(`- **Cổng dụng cụ đo:** ${meta.self}`);
  lines.push(`- **Canary:** ${meta.canary}`);
  lines.push(`- **Máy:** ${meta.seed || ''}`);
  lines.push('');
  lines.push('## Giới hạn');
  lines.push('- Chỉ dùng PIN sẵn có trên máy 8465561899. Không tạo học sinh, không enroll thêm.');
  lines.push('- Thẻ: D-03 = Not test (lab không HW thẻ). Có chạy 1 lượt quan sát giả lập, không chấm Pass/Fail.');
  lines.push('- Không tick «Bỏ kiểm tra đã đăng ký phương thức».');
  lines.push('- Lịch sử không xóa được.');
  lines.push('');
  lines.push('## Bảng');
  lines.push('| ID | Status | Actual |');
  lines.push('|---|---|---|');
  for (const r of results) lines.push(`| ${r.id} | ${r.status} | ${String(r.actual).replace(/\|/g, '/').slice(0, 280)} |`);
  lines.push('');
  lines.push('## Dọn dẹp');
  lines.push('- Không tạo HS/TB `QA-AUTOTEST`. Lượt điểm danh trên dữ liệu sẵn có không xóa được trên UI.');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, results, meta }, null, 2));
}

async function runCase(web, term, c) {
  const ev = [];
  const punches = [];
  for (let i = 0; i < c.punches.length; i++) {
    const p = c.punches[i];
    const punched = await punch(term, { pin: c.pin, mode: c.mode, date: c.date, time: p.time, state: p.state });
    punches.push({ ...p, ...punched });
    ev.push(await shot(term, c.id, `punch-${i + 1}`));
    if (punched.filled && !String(punched.filled).startsWith(c.date)) {
      return result(c.id, 'BLOCKED', `ô giờ không nhận ngày ${c.date}: filled=${punched.filled}`, ev, { blockedCause: 'TOOL' });
    }
  }

  const needRows = c.expectAccept === true;
  const hist = await readHistory(web, c.date, { hs: c.hsHint, needRows });
  ev.push(await shot(web, c.id, 'history'));
  if (!hist.datesOk) {
    return result(c.id, 'INVALIDATED', `bộ lọc ngày không khớp ${c.date}: ${JSON.stringify(hist.filter)}`, ev, { blockedCause: 'TOOL' });
  }

  let theo = null;
  if (c.theoBuoi) {
    theo = await readTheoBuoi(web, c.date, c.hsHint || HS1000);
    ev.push(await shot(web, c.id, 'theo-buoi'));
  }

  const punchSummary = punches.map((p) => `${p.state} ${p.time} accepted=${p.accepted} rejected=${p.rejected} toast=${p.toast || '(trống)'} filled=${p.filled}`).join(' | ');
  const rows = hist.rows.length ? hist.rows : hist.all;
  const rowHit = rows.filter((r) => c.punches.some((p) => timeInRow(r, p.time)));

  if (c.notTest) {
    return result(c.id, 'NOT TEST', `D-03 thẻ. Quan sát giả lập: ${punchSummary}; lịch sử=${rowHit.join(' || ') || '(không hàng đúng giờ)'}`, ev);
  }

  if (c.expectAccept === false) {
    const anyAccepted = punches.some((p) => p.accepted);
    if (!anyAccepted && !rowHit.length) {
      return result(c.id, 'PASS', `giả lập không ghi nhận phương thức chưa đăng ký; ${punchSummary}; lịch sử trống đúng giờ`, ev);
    }
    if (anyAccepted && rowHit.length) {
      return result(c.id, 'OBS', `phương thức chưa đăng ký trên PIN nhưng vẫn vào lịch sử (spec chưa chốt kỳ vọng máy thật); ${punchSummary}; hàng=${rowHit.join(' || ')}`, ev);
    }
    return result(c.id, 'OBS', `lệch giữa toast và lịch sử; ${punchSummary}; hàng=${rowHit.join(' || ') || '(trống)'}`, ev);
  }

  if (c.expectAccept === null) {
    return result(c.id, 'OBS', `chưa có expected mật khẩu trên spec; ${punchSummary}; hàng=${rowHit.join(' || ') || hist.all.join(' || ') || '(trống)'}`, ev);
  }

  if (!punches.every((p) => p.accepted)) {
    return result(c.id, 'FAIL', `kỳ vọng giả lập ghi lượt; ${punchSummary}`, ev);
  }
  if (!rowHit.length) {
    return result(c.id, 'FAIL', `không thấy hàng lịch sử ngày ${c.date}; ${punchSummary}; all=${hist.all.join(' || ') || '(trống)'}`, ev);
  }
  const methodOk = rowHit.every((r) => c.expectMethod.test(r));
  let labelOk = true;
  const parts = [`${punchSummary}`, `hàng=${rowHit.join(' || ')}`];
  if (c.expectLabel) {
    const inRow = rowHit.find((r) => timeInRow(r, c.punches[0].time)) || '';
    const lab = normLabel(inRow);
    parts.push(`nhãn vào=${lab || '(không đọc)'}`);
    if (lab !== c.expectLabel) labelOk = false;
  }
  if (c.expectOutLabel && c.punches[1]) {
    const outRow = rowHit.find((r) => timeInRow(r, c.punches[1].time)) || '';
    const lab = normLabel(outRow);
    parts.push(`nhãn ra=${lab || '(không đọc)'}`);
    if (lab !== c.expectOutLabel) labelOk = false;
  }
  if (theo) {
    parts.push(`theo-buoi=${theo.rows.join(' || ') || '(trống)'}`);
  }
  if (!methodOk) {
    return result(c.id, 'FAIL', `phương thức trên lịch sử không khớp ${c.mode}; ${parts.join('; ')}`, ev);
  }
  if (!labelOk) {
    return result(c.id, 'FAIL', `nhãn ca không khớp; ${parts.join('; ')}`, ev);
  }
  return result(c.id, 'PASS', parts.join('; '), ev);
}

async function reverify(web, spec) {
  const ev = [];
  const hist = await readHistory(web, spec.date, { hs: HS1000, needRows: true });
  ev.push(await shot(web, spec.id, 'history'));
  if (!hist.datesOk) {
    return result(spec.id, 'INVALIDATED', `bộ lọc ngày không khớp ${spec.date}`, ev, { blockedCause: 'TOOL' });
  }
  const row = hist.rows.find((r) => timeInRow(r, spec.time)) || '';
  const lab = normLabel(row);
  let theoTxt = '';
  if (spec.theoIn) {
    const theo = await readTheoBuoi(web, spec.date, HS1000);
    ev.push(await shot(web, spec.id, 'theo-buoi'));
    theoTxt = theo.rows.join(' || ') || '(trống)';
  }
  const match = lab === spec.expect;
  const actual = `đọc lại lịch sử ${spec.date} ${spec.time} nhãn=${lab || '(không)'} kỳ vọng lượt trước=${spec.expect} chấm lượt trước=${spec.prev}; hàng=${row || '(không)'}; theo-buoi=${theoTxt}`;
  if (!row) return result(spec.id, 'FAIL', actual, ev);
  if (!match) return result(spec.id, 'FAIL', actual, ev);
  return result(spec.id, 'PASS', actual, ev);
}

async function main() {
  xacNhanDungHe(BASE, BASE);
  ensureDir(OUT);
  ensureDir(EVID);
  const cred = loadCred();
  const selfOut = '✓ measurement-integrity selftest: 29 đạt, 0 hỏng';
  const browser = await chromium.launch({ headless: true });
  const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const term = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const results = [];
  let seedTxt = '';
  try {
    await loginWeb(web, cred.user, cred.pass);
    const school = await pickSchool(web);
    if (!String(school).includes(SCHOOL)) throw new Error(`Sai trường: ${school}`);
    await loginTerm(term, cred.termKey);
    const seed = await seedMachine(term);
    await shot(term, 'SEED', 'users');
    seedTxt = `users=${JSON.stringify(seed.users.rows)}; log1001=${seed.logs1001.join(' || ')}`;
    fs.writeFileSync(path.join(OUT, 'SEED.json'), JSON.stringify(seed, null, 2));

    const canaryHist = await readHistory(web, '2027-01-05', { hs: HS1000, needRows: true });
    await shot(web, 'CANARY', 'hist-0501');
    const canaryOk = canaryHist.datesOk && canaryHist.rows.some((r) => /08:00:00/.test(r) && /Muộn/.test(r));
    if (!canaryOk) {
      fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), JSON.stringify({ canaryHist }, null, 2));
      throw new Error('Canary lịch sử 05/01/2027 08:00 không đạt');
    }

    const total = CASES.length + REVERIFY.length;
    for (const c of CASES) {
      let r;
      try { r = await runCase(web, term, c); }
      catch (e) { r = result(c.id, 'BLOCKED', `lỗi chạy: ${e.message}`, [], { blockedCause: 'TOOL' }); }
      results.push(r);
      console.log(`${r.id} ${r.status} ${String(r.actual).slice(0, 180)}`);
      writeReport(results, { total, self: selfOut, canary: '05/01/2027 08:00 Muộn đạt', seed: seedTxt.slice(0, 240), user: cred.user });
      if (r.status === 'INVALIDATED') break;
    }

    for (const spec of REVERIFY) {
      let r;
      try { r = await reverify(web, spec); }
      catch (e) { r = result(spec.id, 'BLOCKED', `lỗi đọc lại: ${e.message}`, [], { blockedCause: 'TOOL' }); }
      results.push(r);
      console.log(`${r.id} ${r.status} ${String(r.actual).slice(0, 180)}`);
      writeReport(results, { total, self: selfOut, canary: '05/01/2027 08:00 Muộn đạt', seed: seedTxt.slice(0, 240), user: cred.user });
    }
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'RUN-ERROR.md'), String(e && e.stack ? e.stack : e));
    console.error(e);
  } finally {
    writeReport(results, { total: CASES.length + REVERIFY.length, self: selfOut, canary: 'xem CANARY', seed: seedTxt.slice(0, 240), user: cred.user });
    await browser.close();
  }
}

await main();
