/**
 * Chạy bổ sung 20 case /admin/Home trước đây ghi Blocked vì cần chuột/bàn phím (lượt 2026-10-06).
 * Chỉ đọc: không bấm Tạo hồ sơ, không tạo dữ liệu. Ảnh chỉ chụp vùng bộ lọc (không chụp bảng hồ sơ).
 *   node chay-home-bosung.mjs [--day-sheet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadEnv, ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/qctec/Downloads/QC/node_modules/playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const OUT = path.join(repo, 'projects/MTTQ/results/tongquan/2026-10-06-bosung');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const SHEET = 'Dashboard tổng quan';
const BASE = 'https://ubmattran-caobang.ddns.net';
const HOME = BASE + '/admin/Home';
const md = fs.readFileSync(path.join(repo, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const AP = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
if (!AP) throw new Error('BLOCKED: không đọc được mật khẩu admin từ account.md');
const DROPS = [
  ['cvAdminHomeField', 'Lĩnh vực', 'TQ01_033', 'TQ01_045'],
  ['cvAdminHomeArea', 'Địa bàn', 'TQ01_049', 'TQ01_061'],
  ['cvAdminHomeStatus', 'Trạng thái', 'TQ01_065', 'TQ01_077'],
  ['cvAdminHomeUnit', 'Đơn vị xử lý', 'TQ01_081', 'TQ01_093'],
  ['cvAdminHomeLevel', 'Cấp giải quyết', 'TQ01_097', 'TQ01_109'],
];
const DMY = /^\d{2}\/\d{2}\/\d{4}$/;

function giao(a, b) { return a && b && a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1; }
function selfTest() {
  if (!giao({ x: 0, y: 0, width: 10, height: 10 }, { x: 5, y: 5, width: 10, height: 10 })) throw new Error('self-test giao');
  if (giao({ x: 0, y: 0, width: 10, height: 10 }, { x: 10, y: 0, width: 10, height: 10 })) throw new Error('self-test giao sát mép');
  if (!DMY.test('06/10/2026') || DMY.test('2026-10-06')) throw new Error('self-test dd/MM/yyyy');
}
selfTest();

const cong = await fetch(BASE + '/admin/Account/Login');
if (cong.status !== 200) throw new Error('Cổng môi trường: HTTP ' + cong.status);
let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim(); } catch { commit = '?'; }

const kq = [];
const put = (id, trangThai, bangChung) => { kq.push({ id, trangThai, bangChung }); console.log(id, trangThai, bangChung.slice(0, 170)); };

const browser = await chromium.launch({ headless: true });
let context; let page;
const s500 = [];
async function moContext(viewport = { width: 1366, height: 800 }, deviceScaleFactor = 1) {
  if (context) await context.close();
  context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN', viewport, deviceScaleFactor });
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('response', (r) => { if (r.status() >= 500) s500.push(r.status() + ' ' + r.url().replace(BASE, '')); });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress', 'admin');
  await page.fill('#password-input', AP);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !/Account\/Login/i.test(u.href), { timeout: 30000 });
}
async function moHome() {
  await page.goto(HOME, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator('#cvAdminHomePeriod').waitFor({ state: 'attached' });
  await page.locator('#Filter').scrollIntoViewIfNeeded();
  if (/CreateManual/i.test(page.url())) throw new Error('Mở nhầm Tạo hồ sơ');
}
const wrap = (id) => page.locator(`#${id}`).locator('xpath=ancestor::span[contains(@class,"e-input-group")][1]');
const popup = (id) => page.locator(`#${id}_popup`);
async function popupMo(id) {
  return page.evaluate((pid) => { const e = document.getElementById(pid); if (!e) return false; const r = e.getBoundingClientRect(); return e.classList.contains('e-popup-open') && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }, id + '_popup');
}
async function hienThi(id) {
  return page.evaluate((i) => { const w = document.getElementById(i).closest('.e-input-group'); const inp = w.querySelector('input.e-input, input'); return (inp && (inp.value || inp.getAttribute('placeholder'))) || w.innerText.trim(); }, id);
}
async function moTa() {
  return page.evaluate(() => {
    const a = document.activeElement;
    if (!a || a === document.body) return 'body';
    const w = a.closest('.e-input-group');
    const inner = w && w.querySelector('select[id^=cvAdminHome], input[id^=cvAdminHome]');
    if (inner) return '#' + inner.id.replace(/_hidden$/, '');
    if (a.id) return '#' + a.id;
    if (a.tagName === 'BUTTON') return 'button«' + a.innerText.trim() + '»';
    return a.tagName.toLowerCase() + '«' + (a.innerText || '').trim().slice(0, 20) + '»';
  });
}
async function diemTrong() {
  return page.evaluate(() => {
    const form = document.getElementById('Filter').closest('form') || document.body;
    const fr = form.getBoundingClientRect();
    const tuongTac = 'a,button,input,select,textarea,label,[tabindex],[role=button],.e-input-group,.e-popup';
    const thu = [];
    for (let y = Math.max(fr.top - 120, 60); y < Math.min(fr.top - 10, innerHeight); y += 15) for (let x = 260; x < innerWidth - 80; x += 40) thu.push([x, y]);
    for (let y = fr.top + 4; y < fr.bottom; y += 6) for (let x = fr.left + 2; x < fr.right; x += 20) thu.push([x, y]);
    for (const [x, y] of thu) {
      const e = document.elementFromPoint(x, y);
      if (e && !e.closest(tuongTac) && !e.closest('svg,canvas,table')) return { x, y, tag: e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] };
    }
    return null;
  });
}
async function khung(ids) {
  return page.evaluate((list) => Object.fromEntries(list.map(([k, sel]) => {
    const e = document.querySelector(sel); if (!e) return [k, null];
    const t = e.matches('select,input[type=hidden]') || e.getBoundingClientRect().width === 0 ? e.closest('.e-input-group') || e : e.closest('.e-input-group') || e;
    const r = t.getBoundingClientRect(); return [k, { x: r.x, y: r.y, width: r.width, height: r.height }];
  })), ids);
}
const CONTROLS = [['Filter', '#Filter'], ...DROPS.map(([id, ten]) => [ten, '#' + id]), ['Khoảng ngày', '#cvAdminHomePeriod'], ['Lọc', 'button.cv-ah-btn--primary'], ['Xóa bộ lọc', '#cvAdminHomeClearFilter']];
function chongNhau(b) {
  const ten = Object.keys(b); const loi = [];
  for (let i = 0; i < ten.length; i++) for (let j = i + 1; j < ten.length; j++) if (giao(b[ten[i]], b[ten[j]])) loi.push(`${ten[i]}×${ten[j]}`);
  return loi;
}
async function chupLoc(file, them = []) {
  const box = await page.evaluate((ext) => {
    const els = [document.getElementById('Filter').closest('form') || document.getElementById('Filter').parentElement, ...ext.map((s) => document.querySelector(s)).filter(Boolean)];
    const rs = els.map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0);
    const x = Math.min(...rs.map((r) => r.left)); const y = Math.min(...rs.map((r) => r.top)) + scrollY;
    return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), width: Math.max(...rs.map((r) => r.right)) - x + 16, height: Math.max(...rs.map((r) => r.bottom)) + scrollY - y + 16 };
  }, them);
  await page.screenshot({ path: path.join(EV, file), clip: box, fullPage: true }).catch(() => {});
  return 'evidence/' + file;
}
async function moLich() {
  await page.locator('#cvAdminHomePeriod').locator('xpath=..').locator('.e-range-icon, .e-input-group-icon').first().click();
  await page.waitForTimeout(700);
}

await moContext();

{
  await moHome();
  const p = await diemTrong();
  if (!p) put('TQ01_008', 'Blocked', 'Không tìm được vùng trống không phải control để bấm.');
  else {
    const urlTruoc = page.url();
    let dieuHuong = [];
    const nghe = (r) => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) dieuHuong.push(r.method() + ' ' + r.url().replace(BASE, '')); };
    page.on('request', nghe);
    await page.mouse.click(p.x, p.y);
    const focus = await moTa();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    await page.waitForLoadState('networkidle').catch(() => {});
    page.off('request', nghe);
    const tao = /CreateManual/i.test(page.url()) || dieuHuong.some((d) => /CreateManual/i.test(d));
    const taiLai = dieuHuong.some((d) => /\/admin\/Home/i.test(d));
    put('TQ01_008', !tao && taiLai ? 'Passed' : 'Failed', `bấm vùng trống ${p.tag} (${Math.round(p.x)},${Math.round(p.y)}) → focus=${focus} · Enter → điều hướng: ${dieuHuong.join(', ') || 'không có'} · mở Tạo hồ sơ=${tao} · URL ${urlTruoc.replace(BASE, '')} → ${page.url().replace(BASE, '')} · kỳ vọng TC: danh sách tải lại${taiLai ? '' : ' — KHÔNG thấy tải lại. Đề xuất phân loại: Testcase Issue/Requirement Unclear — QC-CHUNG-13 nói Enter kích hoạt tìm nhưng không nói khi focus ở vùng trống (trình duyệt mặc định không gửi form khi focus ở body); Enter trong ô Filter và ở nút Lọc đã Passed. Chờ QA xác nhận'}`);
  }
}

{
  await moHome();
  await page.locator('#Filter').click();
  const f1 = await moTa();
  await page.keyboard.type('QA-AUTOTEST');
  const v1 = await page.locator('#Filter').inputValue();
  await page.keyboard.press('Backspace');
  const v2 = await page.locator('#Filter').inputValue();
  put('TQ01_012', f1 === '#Filter' && v1 === 'QA-AUTOTEST' && v2 === 'QA-AUTOTES' ? 'Passed' : 'Failed', `focus=${f1} · sau khi gõ «${v1}» · sau Backspace «${v2}» · không bấm Lọc`);
}

{
  await moHome();
  await page.locator('#Filter').focus();
  const seq = [await moTa()];
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); const d = await moTa(); seq.push(d); if (/Lọc/.test(d)) break; }
  const ky = ['#Filter', ...DROPS.map(([id]) => '#' + id), '#cvAdminHomePeriod', 'button«Lọc»'];
  const b = await khung(CONTROLS.slice(0, 8));
  const theoMat = Object.entries(b).filter(([, r]) => r).sort((x, y) => (Math.abs(x[1].y - y[1].y) > 10 ? x[1].y - y[1].y : x[1].x - y[1].x)).map(([k]) => k);
  const khop = JSON.stringify(seq) === JSON.stringify(ky);
  put('TQ01_014', khop ? 'Passed' : 'Failed', `thứ tự Tab: ${seq.join(' → ')} · thứ tự hiển thị (trên→dưới, trái→phải): ${theoMat.join(' → ')}`);
  await page.keyboard.press('Shift+Tab');
  const lui = await moTa();
  put('TQ01_015', /Lọc/.test(seq.at(-1)) && lui === '#cvAdminHomePeriod' ? 'Passed' : 'Failed', `đứng ở ${seq.at(-1)} nhấn Shift+Tab → ${lui} (control ngay trước Lọc theo Tab: ${seq.at(-2)})`);
}

for (const [id, ten, idDong, idLe] of DROPS) {
  await moHome();
  const truoc = await hienThi(id);
  const urlTruoc = page.url();
  await wrap(id).click();
  await page.waitForTimeout(600);
  const moDuoc = await popupMo(id);
  const items = moDuoc ? await popup(id).locator('li').count() : 0;
  const p = await diemTrong();
  if (!moDuoc || !p) { put(idDong, 'Blocked', `popup mở=${moDuoc} · vùng trống=${Boolean(p)}`); continue; }
  const anh = await chupLoc(`${idDong}_mo.png`, [`#${id}_popup`]);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(600);
  const conMo = await popupMo(id);
  const sau = await hienThi(id);
  put(idDong, !conMo && sau === truoc && page.url() === urlTruoc ? 'Passed' : 'Failed', `mở ${ten}: popup ${items} mục (ảnh ${anh}) · bấm vùng trống ${p.tag} → popup còn mở=${conMo} · giá trị ô «${truoc}» → «${sau}» · URL đổi=${page.url() !== urlTruoc}`);

  await moHome();
  const b = await khung(CONTROLS);
  const dinh = chongNhau(b).filter((x) => x.split('×').includes(ten));
  const o = await page.evaluate((i) => { const w = document.getElementById(i).closest('.e-input-group'); const inp = w.querySelector('input.e-input'); const cs = getComputedStyle(inp); return { cat: inp.scrollWidth > inp.clientWidth + 1, font: cs.fontSize, align: cs.textAlign, mau: cs.color }; }, id);
  await wrap(id).click();
  await page.waitForTimeout(600);
  const ds = await page.evaluate((pid) => {
    const e = document.getElementById(pid); if (!e) return null;
    const li = [...e.querySelectorAll('li')];
    const cs = li[0] ? getComputedStyle(li[0]) : null;
    return { n: li.length, rong: li.filter((x) => x.scrollWidth > x.clientWidth + 1).length, rongNhat: Math.max(0, ...li.map((x) => x.innerText.trim().length)), font: cs && cs.fontSize, align: cs && cs.textAlign, an: li.filter((x) => x.getBoundingClientRect().height === 0).length, popupRong: Math.round(e.getBoundingClientRect().width) };
  }, id + '_popup');
  const anh2 = await chupLoc(`${idLe}_danh-sach.png`, [`#${id}_popup`]);
  await page.keyboard.press('Escape');
  const docDuoc = ds && ds.n > 0 && parseFloat(ds.font) > 0 && parseFloat(o.font) > 0;
  put(idLe, docDuoc && !dinh.length ? 'Passed' : 'Failed', `ô: cỡ chữ ${o.font}, căn ${o.align}, đè control bên cạnh=${dinh.join(', ') || 'không'} · danh sách: ${ds ? ds.n : 0} mục, cỡ chữ ${ds && ds.font}, căn ${ds && ds.align}, popup rộng ${ds && ds.popupRong}px · [ghi nhận] mục bị cắt chữ=${ds ? ds.rong : '?'}, tên dài nhất ${ds ? ds.rongNhat : '?'} ký tự, chữ trong ô bị cắt=${o.cat} · ảnh ${anh2}`);
}

{
  await moHome();
  await page.locator('#cvAdminHomePeriod').click();
  await page.waitForTimeout(700);
  const moBangO = await popupMo('cvAdminHomePeriod');
  if (moBangO) await page.keyboard.press('Escape');
  const val0 = await page.locator('#cvAdminHomePeriod').inputValue();
  await moLich();
  const moBangIcon = await popupMo('cvAdminHomePeriod');
  const anh = await chupLoc('TQ01_113_lich.png', ['#cvAdminHomePeriod_popup']);
  const nut = await page.locator('#cvAdminHomePeriod_popup button').allInnerTexts();
  put('TQ01_113', val0 === '' && (moBangO || moBangIcon) ? 'Passed' : 'Failed', `ô đang trống=${val0 === ''} · lịch mở khi bấm biểu tượng lịch=${moBangIcon} · [ghi nhận] bấm vào phần chữ của ô mở lịch=${moBangO} · nút trên lịch: ${nut.map((s) => s.trim()).filter(Boolean).join('/')} · ảnh ${anh}`);

  const cell = page.locator('#cvAdminHomePeriod_popup td.e-today').first();
  await cell.click();
  await page.waitForTimeout(400);
  const mo1 = await popupMo('cvAdminHomePeriod');
  await cell.click();
  await page.waitForTimeout(400);
  const mo2 = await popupMo('cvAdminHomePeriod');
  await page.locator('#cvAdminHomePeriod_popup button.e-apply').click();
  await page.waitForTimeout(500);
  const dong = !(await popupMo('cvAdminHomePeriod'));
  const v = (await page.locator('#cvAdminHomePeriod').inputValue()).replace(/\s+/g, ' ').trim();
  const moc = v.split(' - ');
  const dung = moc.length === 2 && moc.every((m) => DMY.test(m));
  const an = await page.evaluate(() => [...document.querySelectorAll('input[type=hidden]')].filter((e) => /^(FromDate|ToDate)$/.test(e.name)).map((e) => e.name + '=' + e.value).join(', '));
  put('TQ01_114', dong && dung ? 'Passed' : 'Failed', `ô là chọn khoảng ngày: bấm ngày hôm nay → lịch còn mở=${mo1}; bấm lại làm mốc cuối → còn mở=${mo2}; bấm «Áp dụng» → lịch đóng=${dong} · ô hiện «${v}» (dd/MM/yyyy=${dung}) · trường ẩn ${an} · không bấm Lọc · đề xuất sửa bước TC: chọn mốc đầu, mốc cuối rồi «Áp dụng»`);

  await moLich();
  const moLai = await popupMo('cvAdminHomePeriod');
  const o = page.locator('#cvAdminHomePeriod_popup td.e-cell:not(.e-other-month):not(.e-today)').first();
  await o.click();
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  const dongEsc = !(await popupMo('cvAdminHomePeriod'));
  const vEsc = (await page.locator('#cvAdminHomePeriod').inputValue()).replace(/\s+/g, ' ').trim();
  put('TQ01_125', moLai && dongEsc && vEsc === v ? 'Passed' : 'Failed', `ô đang «${v}» · mở lịch=${moLai}, bấm một ngày khác (chưa Áp dụng) rồi Esc → lịch đóng=${dongEsc} · ô còn «${vEsc}» (giữ giá trị cũ=${vEsc === v})`);

  await moLich();
  const mo3 = await popupMo('cvAdminHomePeriod');
  const p = await diemTrong();
  if (!mo3 || !p) put('TQ01_124', 'Blocked', `lịch mở=${mo3} · vùng trống=${Boolean(p)}`);
  else {
    await page.mouse.click(p.x, p.y);
    await page.waitForTimeout(600);
    const dongNgoai = !(await popupMo('cvAdminHomePeriod'));
    put('TQ01_124', dongNgoai ? 'Passed' : 'Failed', `lịch đang mở → bấm vùng trống ${p.tag} (${Math.round(p.x)},${Math.round(p.y)}) → lịch đóng=${dongNgoai} · ô «${(await page.locator('#cvAdminHomePeriod').inputValue()).replace(/\s+/g, ' ').trim()}»`);
  }
}

{
  await moContext({ width: 683, height: 400 }, 2);
  await moHome();
  const b = await khung(CONTROLS);
  const thieu = Object.entries(b).filter(([, r]) => !r || r.width === 0).map(([k]) => k);
  const loi = chongNhau(b);
  const bang = await page.evaluate(() => { const f = (document.getElementById('Filter').closest('form') || document.getElementById('Filter').parentElement).getBoundingClientRect(); const t = document.querySelector('table'); const r = t && t.getBoundingClientRect(); return { de: Boolean(r && r.top < f.bottom - 1 && r.bottom > f.top), ngang: document.documentElement.scrollWidth > innerWidth + 1 }; });
  const anh = await chupLoc('TQ01_016_zoom200.png');
  await page.locator('#Filter').click();
  await page.keyboard.type('QA-AUTOTEST');
  const go = await page.locator('#Filter').inputValue();
  await Promise.all([page.waitForURL(/Filter=QA-AUTOTEST/i, { timeout: 30000 }).catch(() => {}), page.locator('button.cv-ah-btn--primary').click()]);
  const loc = /Filter=QA-AUTOTEST/i.test(page.url());
  put('TQ01_016', !thieu.length && !loi.length && !bang.de && go === 'QA-AUTOTEST' && loc ? 'Passed' : 'Failed', `mô phỏng zoom 200% (khung 683×400 CSS px, tỉ lệ điểm ảnh 2) · control chồng nhau: ${loi.join(', ') || 'không'} · bảng đè vùng lọc=${bang.de} · thiếu control=${thieu.join(', ') || 'không'} · [ghi nhận] có thanh cuộn ngang=${bang.ngang} · gõ ô Filter «${go}» · bấm Lọc → URL có Filter=${loc} · ảnh ${anh}`);
}

{
  await moContext({ width: 1280, height: 800 });
  await moHome();
  const b = await khung(CONTROLS);
  const loi = chongNhau(b);
  const nhan = await page.evaluate((ids) => ids.map((sel) => {
    const e = document.querySelector(sel); const w = e.closest('.e-input-group') || e; const inp = w.matches('input') ? w : w.querySelector('input.e-input, input');
    const r = w.getBoundingClientRect(); const ri = inp.getBoundingClientRect();
    const trong = ri.left >= r.left - 1 && ri.right <= r.right + 1 && ri.top >= r.top - 1 && ri.bottom <= r.bottom + 1;
    return `${inp.getAttribute('placeholder') || inp.value}:${trong ? 'trong ô' : 'LỆCH'}`;
  }), ['#Filter', ...DROPS.map(([id]) => '#' + id), '#cvAdminHomePeriod']);
  const deNgay = ['Lọc', 'Xóa bộ lọc'].filter((k) => giao(b[k], b['Khoảng ngày']));
  const anh = await chupLoc('TQ01_017_1280.png');
  put('TQ01_017', !loi.length && !deNgay.length && !nhan.some((x) => x.endsWith('LỆCH')) ? 'Passed' : 'Failed', `khung 1280px · nhãn: ${nhan.join(', ')} · Lọc/Xóa bộ lọc đè khoảng ngày: ${deNgay.join(', ') || 'không'} · control chồng nhau: ${loi.join(', ') || 'không'} · ảnh ${anh}`);
}

await browser.close();

const loiVeSinh = [];
for (let i = 1; i < kq.length; i++) if (kq[i].bangChung === kq[i - 1].bangChung) loiVeSinh.push(kq[i].id + ' trùng bằng chứng với ' + kq[i - 1].id);
for (const r of kq) if (!r.bangChung || r.bangChung.length < 30 || /Đang tải|Loading/.test(r.bangChung) || r.bangChung.includes(AP)) loiVeSinh.push(r.id + ' bằng chứng rỗng/ngắn/mẫu/lộ mật khẩu');
if (kq.length !== 20) loiVeSinh.push(`thu được ${kq.length}/20 case`);
if (s500.length) loiVeSinh.push('có phản hồi 5xx: ' + s500.slice(0, 3).join(', '));
const dem = kq.reduce((a, r) => ((a[r.trangThai] = (a[r.trangThai] || 0) + 1), a), {});
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ dem, kq }, null, 2));
const bc = [
  '# Báo cáo kiểm thử — MTTQ Dashboard tổng quan (bổ sung 20 case cần chuột/bàn phím)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${HOME} (cổng đăng nhập HTTP ${cong.status})`,
  `- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: ${commit}`,
  `- Thời điểm: ${new Date().toISOString()}`,
  '- Tài khoản: admin (alias quản trị UAT; TC ghi «ví dụ QA-AT-mttq-tinh», các case này không phụ thuộc phạm vi dữ liệu). Mật khẩu đọc từ account.md, không ghi ra file',
  '- Trình duyệt: Chromium headless, khung 1366×800 (TQ01_016: 683×400 tỉ lệ 2; TQ01_017: 1280×800). Lane: ui',
  '',
  '## Cổng',
  `- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: ${loiVeSinh.length ? 'KHÔNG SẠCH — ' + loiVeSinh.join('; ') : 'SẠCH'}`,
  '- Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu, không có QA-AUTOTEST cần dọn (chuỗi QA-AUTOTEST chỉ gõ vào ô tìm). Ảnh chụp vùng bộ lọc và popup; popup có thể che một phần bảng phía sau (bảng không có cột họ tên/liên hệ). Ảnh không commit.',
  '',
  '## Số liệu',
  `- ${kq.length} case · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '- Phần «[ghi nhận]»: quy chuẩn không chấm (cắt chữ, căn lề, thanh cuộn ngang) — chỉ ghi số đo.',
  '',
  '## Chi tiết',
  ...kq.map((r) => `- ${r.id} **${r.trangThai}**: ${r.bangChung}`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), bc);
console.log(JSON.stringify(dem), loiVeSinh.length ? 'VE SINH: ' + loiVeSinh.join('; ') : 've sinh sach');

if (process.argv.includes('--day-sheet')) {
  if (loiVeSinh.length) throw new Error('Không đẩy sheet khi vệ sinh dữ liệu không sạch');
  loadEnv();
  const goi = async (a, b) => { for (let i = 1; ; i++) { try { return await ghiSheet(a, b); } catch (e) { if (i >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 15000 * i)); } } };
  const xem = await goi('xemSheet', { chucNang: SHEET });
  if (!xem.ok || xem.meta.statusCol !== 11) throw new Error('Cấu trúc tab khác dự kiến');
  for (const r of kq) await goi('ghiKetQua', { chucNang: SHEET, id: r.id, trangThai: r.trangThai, moiTruong: BASE, taiKhoan: 'admin', bangChung: r.bangChung });
  console.log('sheet', JSON.stringify((await goi('xemSheet', { chucNang: SHEET })).dem));
}
