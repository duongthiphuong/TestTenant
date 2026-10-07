/**
 * D-21: đo lại TQ01_003, TQ01_066 (bộ trạng thái mới), TQ01_007 (bộ control), TQ01_020 (tìm theo nội dung có dấu/không dấu)
 * và chụp bằng chứng TQ01_120. Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu.
 *   node chay-tq-d21.mjs --tham-do      # in cấu trúc màn, không chấm
 *   node chay-tq-d21.mjs [--day-sheet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadEnv, ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_DIR || process.env.TEMP + '/qc-pw/node_modules/playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/[-T:]/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/tongquan', stamp + '-d21');
const EV = path.join(OUT, 'evidence');

const SHEET = 'Dashboard tổng quan';
const BASE = process.env.MTTQ_BASE_URL?.replace(/\/+$/, '') || 'https://ubmattran-caobang.ddns.net';
const HOME = BASE + '/admin/Home';
const USER = process.env.MTTQ_ADMIN_USER;
const PASS = process.env.MTTQ_ADMIN_PASS;
if (!USER || !PASS) throw new Error('BLOCKED: thiếu MTTQ_ADMIN_USER / MTTQ_ADMIN_PASS trong .env');
const thamDo = process.argv.includes('--tham-do');

const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function selfTest() {
  if (boDau('Chưa phân loại Đường') !== 'Chua phan loai Duong') throw new Error('self-test bỏ dấu');
}
selfTest();

const cong = await fetch(BASE + '/admin/Account/Login');
if (cong.status !== 200) throw new Error('Cổng môi trường: HTTP ' + cong.status);
let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim(); } catch { commit = '?'; }

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN', viewport: { width: 1366, height: 800 } });
const page = await context.newPage();
page.setDefaultTimeout(30000);
const s500 = [];
page.on('response', (r) => { if (r.status() >= 500) s500.push(r.status() + ' ' + r.url().replace(BASE, '')); });
await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
await page.fill('#password-input', PASS);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !/Account\/Login/i.test(u.href), { timeout: 30000 });

async function moHome(qs = '') {
  await page.goto(HOME + qs, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator('#Filter').waitFor({ state: 'attached' });
  if (/CreateManual/i.test(page.url())) throw new Error('Mở nhầm Tạo hồ sơ');
}
const optStatus = () => page.evaluate(() => [...document.querySelectorAll('#cvAdminHomeStatus option, #cvAdminHomeStatus_hidden option')].map((o) => ({ v: o.value, t: o.textContent.trim() })));
const bang = () => page.evaluate(() => {
  const t = [...document.querySelectorAll('table')].find((x) => x.querySelector('tbody tr td'));
  if (!t) return { cot: [], dong: [] };
  const cot = [...t.querySelectorAll('thead th')].map((th) => th.innerText.trim());
  const dong = [...t.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.innerText.trim())).filter((r) => r.length > 1);
  return { cot, dong };
});

await moHome();
const tieuDeTab = await page.title();
const tieuDeMan = await page.evaluate(() => (document.querySelector('h1, .content-header-title, .lpx-content h2') || {}).innerText?.trim() || '');
const controls = await page.evaluate(() => {
  const co = (sel) => !!document.querySelector(sel);
  const nhanDrop = [...document.querySelectorAll('select[id^=cvAdminHome], input[id^=cvAdminHome]')].map((e) => {
    const w = e.closest('.e-input-group') || e.parentElement;
    const inp = w.querySelector('input.e-input, input');
    return { id: e.id.replace(/_hidden$/, ''), ten: (inp && (inp.getAttribute('placeholder') || inp.value)) || '' };
  });
  const nut = [...document.querySelectorAll('a,button')].map((e) => e.innerText.trim()).filter(Boolean);
  return { filter: co('#Filter'), filterPh: document.getElementById('Filter')?.getAttribute('placeholder') || '', khoangNgay: co('#cvAdminHomePeriod'), nhanDrop, nut };
});
const opts = await optStatus();
const b0 = await bang();

const cat = await context.newPage();
await cat.goto(BASE + '/admin/Catalog/StatusConfigs', { waitUntil: 'networkidle', timeout: 60000 });
const danhMuc = { cot: [], dong: [], trang: 0 };
for (let i = 0; i < 10; i++) {
  const p = await cat.evaluate(() => {
    const t = [...document.querySelectorAll('table')].find((x) => x.querySelector('tbody tr td'));
    if (!t) return { cot: [], dong: [] };
    return { cot: [...t.querySelectorAll('thead th')].map((th) => th.innerText.trim()), dong: [...t.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.innerText.trim())) };
  });
  danhMuc.cot = p.cot;
  const moi = p.dong.filter((r) => !danhMuc.dong.some((d) => d.join('|') === r.join('|')));
  if (!moi.length) break;
  danhMuc.dong.push(...moi);
  danhMuc.trang++;
  const sau = cat.locator('.cv-al-pager .page-item:not(.disabled) .page-link', { hasText: '»' }).first();
  if (!(await sau.count())) break;
  await sau.click();
  await cat.waitForLoadState('networkidle');
  await cat.waitForTimeout(500);
}
const urlDanhMuc = cat.url();

if (thamDo) {
  console.log(JSON.stringify({ tieuDeTab, tieuDeMan, controls, opts, cotBang: b0.cot, dong1: b0.dong[0], soDong: b0.dong.length, urlDanhMuc, danhMuc }, null, 1));
  await browser.close();
  process.exit(0);
}

fs.mkdirSync(EV, { recursive: true });
const kq = [];
const chi = (process.argv.find((a) => a.startsWith('--chi=')) || '').slice(6).split(',').filter(Boolean);
const chay = (id) => !chi.length || chi.includes(id);
const put = (id, trangThai, bangChung) => { if (!chay(id)) return; kq.push({ id, trangThai, bangChung }); console.log(id, trangThai, bangChung.slice(0, 220)); };
const KY_VONG_TRANG_THAI = JSON.parse(fs.readFileSync(path.join(here, 'tc-data-d21-trang-thai.json'), 'utf8'));

// TQ01_003 / TQ01_066
{
  const nhan = opts.filter((o) => o.v).map((o) => o.t);
  const trung = nhan.filter((t, i) => nhan.indexOf(t) !== i);
  const thua = nhan.filter((t) => !KY_VONG_TRANG_THAI.includes(t));
  const thieu = KY_VONG_TRANG_THAI.filter((t) => !nhan.includes(t));
  await page.locator('#cvAdminHomeStatus').locator('xpath=ancestor::span[contains(@class,"e-input-group")][1]').click().catch(() => {});
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(EV, 'TQ01_066_trang-thai.png') }).catch(() => {});
  await page.keyboard.press('Escape');
  const iMaDm = danhMuc.cot.findIndex((c) => /Mã trạng thái/i.test(c));
  const iTtDm = danhMuc.cot.findIndex((c) => /^Trạng thái$/i.test(c));
  const maDangDung = danhMuc.dong.filter((r) => /Đang dùng/.test(r[iTtDm] || '')).map((r) => r[iMaDm]);
  const maDrop = opts.filter((o) => o.v).map((o) => o.v);
  const dmThieu = maDrop.filter((v) => !maDangDung.includes(v));
  const dropThieuMa = maDangDung.filter((v) => !maDrop.includes(v));
  const ok = !thua.length && !thieu.length && !trung.length;
  put('TQ01_066', ok ? 'Passed' : 'Failed', `droplist Trạng thái ${nhan.length} nhãn: ${nhan.join(' · ')} · thừa: ${thua.join(', ') || 'không'} · thiếu: ${thieu.join(', ') || 'không'} · trùng: ${trung.join(', ') || 'không'} · ảnh evidence/TQ01_066_trang-thai.png`);
  const okDm = maDangDung.length > 0 && !dmThieu.length && !dropThieuMa.length;
  put('TQ01_003', ok && okDm ? 'Passed' : 'Failed', `droplist ${maDrop.length} mã: ${maDrop.join(', ')} · khớp bộ ${KY_VONG_TRANG_THAI.length} trạng thái hiện hành=${ok} · đối chiếu ${urlDanhMuc.replace(BASE, '')} (${danhMuc.trang} trang, ${maDangDung.length} mã Đang dùng): mã droplist không có trong danh mục đang dùng: ${dmThieu.join(', ') || 'không'} · mã đang dùng thiếu ở droplist: ${dropThieuMa.join(', ') || 'không'} · option lạ: ${thua.join(', ') || 'không'}`);
}

// TQ01_007
{
  const ten = controls.nhanDrop.map((d) => d.ten).join(', ');
  const can = ['Lĩnh vực', 'Địa bàn', 'Trạng thái', 'Đơn vị xử lý', 'Cấp giải quyết'];
  const dropThieu = can.filter((c) => !controls.nhanDrop.some((d) => d.ten.includes(c)));
  const nutCan = ['Lọc', 'Xóa bộ lọc', 'Tạo hồ sơ', 'Xem tất cả'];
  const nutThieu = nutCan.filter((c) => !controls.nut.some((n) => n.includes(c)));
  await page.screenshot({ path: path.join(EV, 'TQ01_007_man.png') }).catch(() => {});
  const ok = /Quản trị/.test(tieuDeTab) && /Tổng quan/.test(tieuDeMan) && controls.filter && controls.khoangNgay && !dropThieu.length && !nutThieu.length;
  put('TQ01_007', ok ? 'Passed' : 'Failed', `tiêu đề tab «${tieuDeTab}» · tiêu đề màn «${tieuDeMan}» · ô Filter=${controls.filter} («${controls.filterPh}») · khoảng ngày=${controls.khoangNgay} · droplist: ${ten} · thiếu droplist: ${dropThieu.join(', ') || 'không'} · thiếu nút/liên kết: ${nutThieu.join(', ') || 'không'} · ảnh evidence/TQ01_007_man.png`);
}

// TQ01_020: lấy một từ có dấu trong cột Nội dung của dòng đầu
{
  const iND = b0.cot.findIndex((c) => /nội dung/i.test(c));
  const iMa = b0.cot.findIndex((c) => /mã/i.test(c));
  const nd = iND >= 0 ? b0.dong[0]?.[iND] || '' : '';
  const tu = (nd.match(/[\p{L}]+/gu) || []).filter((w) => w.length >= 4 && boDau(w) !== w);
  if (iND < 0 || tu.length < 2) {
    put('TQ01_020', 'Blocked', `không lấy được cụm từ có dấu ở cột Nội dung dòng đầu (cột bảng: ${b0.cot.join(', ')})`);
  } else {
    const idx = nd.indexOf(tu[0]);
    const cumThat = nd.slice(idx).split(/\s+/).slice(0, 2).join(' ');
    const tim = async (q) => {
      await moHome();
      await page.fill('#Filter', q);
      await Promise.all([page.waitForLoadState('networkidle'), page.locator('button.cv-ah-btn--primary').click()]);
      await page.waitForTimeout(800);
      const b = await bang();
      return b.dong.map((r) => (iND >= 0 ? r[iND] : '') + ' ' + (iMa >= 0 ? r[iMa] : ''));
    };
    const coDau = await tim(cumThat);
    await page.screenshot({ path: path.join(EV, 'TQ01_020_co-dau.png') }).catch(() => {});
    const khongDau = await tim(boDau(cumThat));
    await page.screenshot({ path: path.join(EV, 'TQ01_020_khong-dau.png') }).catch(() => {});
    const thayCoDau = coDau.some((r) => r.includes(cumThat));
    const thayKhongDau = khongDau.some((r) => r.includes(cumThat));
    put('TQ01_020', thayCoDau && thayKhongDau ? 'Passed' : 'Failed', `cụm lấy từ cột Nội dung dòng đầu: «${cumThat}» · tìm có dấu: ${coDau.length} dòng, có dòng chứa cụm=${thayCoDau} · tìm không dấu «${boDau(cumThat)}»: ${khongDau.length} dòng, có dòng chứa cụm có dấu=${thayKhongDau} · ảnh evidence/TQ01_020_co-dau.png, TQ01_020_khong-dau.png`);
  }
}

// TQ01_137: dòng đầu widget «Hồ sơ quá hạn / sắp đến hạn» → Xử lý ngay mở đúng hồ sơ
if (chay('TQ01_137')) {
  await moHome();
  const w = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a,button')].find((e) => /Xử lý ngay/.test(e.innerText));
    if (!a) return null;
    let item = a;
    while (item.parentElement && !item.parentElement.classList.contains('cv-ah-urgent__list')) item = item.parentElement;
    const text = item.innerText.replace(/\s+/g, ' ');
    return { ma: (text.match(/KN-\d{8}-[0-9A-F]{8}/) || [])[0] || '', nhan: (text.match(/Quá hạn[^X]*|Sắp đến hạn[^X]*/) || [''])[0].trim(), href: a.getAttribute('href') };
  });
  if (!w || !w.ma) {
    put('TQ01_137', 'Blocked', `widget quá hạn không có dòng hoặc không đọc được mã hồ sơ (${JSON.stringify(w)})`);
  } else {
    await Promise.all([page.waitForLoadState('networkidle'), page.locator('a,button', { hasText: 'Xử lý ngay' }).first().click()]);
    await page.waitForTimeout(800);
    const url = page.url().replace(BASE, '');
    const coMa = await page.evaluate((ma) => document.body.innerText.includes(ma), w.ma);
    await page.screenshot({ path: path.join(EV, 'TQ01_137_chi-tiet.png') }).catch(() => {});
    put('TQ01_137', coMa && /Petitions\/Detail\//.test(url) ? 'Passed' : 'Failed', `widget dòng đầu: ${w.ma} («${w.nhan}») · bấm Xử lý ngay → ${url} · trang chi tiết chứa mã ${w.ma}=${coMa} · ảnh evidence/TQ01_137_chi-tiet.png`);
  }
}

// TQ01_157 (D-22, BA: tính theo ngày tiếp nhận hay ngày tạo đều được): hồ sơ có sẵn, tháng tiếp nhận ≠ tháng tạo
if (chay('TQ01_157')) {
  const api = await context.request.get(BASE + '/api/app/petition?MaxResultCount=200&SkipCount=0&Sorting=CreationTime%20DESC');
  const items = (await api.json().catch(() => ({}))).items || [];
  const thang = (s) => String(s || '').slice(0, 7);
  const hs = items.find((x) => x.petitionId && x.receivedAt && x.creationTime && thang(x.receivedAt) !== thang(x.creationTime));
  if (!hs) {
    put('TQ01_157', 'Blocked', `không có hồ sơ nào trong 200 hồ sơ mới nhất có tháng tiếp nhận khác tháng tạo (API HTTP ${api.status()})`);
  } else {
    const khoang = (ym) => {
      const [y, m] = ym.split('-').map(Number);
      return `FromDate=${ym}-01&ToDate=${ym}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`;
    };
    const coTrong = async (ym, file) => {
      await moHome('?' + khoang(ym) + '&Filter=' + encodeURIComponent(hs.petitionId));
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(EV, file) }).catch(() => {});
      return (await bang()).dong.length;
    };
    const nhanBieuDo = await page.evaluate(() => (document.body.innerText.match(/[^\n]*theo tháng[^\n]*/i) || [''])[0].trim());
    const nNhan = await coTrong(thang(hs.receivedAt), 'TQ01_157_thang-tiep-nhan.png');
    const nTao = await coTrong(thang(hs.creationTime), 'TQ01_157_thang-tao.png');
    const roiVao = [nNhan ? 'tháng tiếp nhận' : '', nTao ? 'tháng tạo' : ''].filter(Boolean).join(' + ') || 'không tháng nào';
    put('TQ01_157', nNhan || nTao ? 'Passed' : 'Failed', `nhãn biểu đồ «${nhanBieuDo}» · hồ sơ có sẵn ${hs.petitionId}: tiếp nhận ${hs.receivedAt.slice(0, 10)}, tạo ${hs.creationTime.slice(0, 10)} · lọc tháng ${thang(hs.receivedAt)} + tìm mã: ${nNhan} dòng · lọc tháng ${thang(hs.creationTime)} + tìm mã: ${nTao} dòng · hồ sơ rơi vào: ${roiVao} (BA chấp nhận cả hai, D-22) · không tạo dữ liệu · ảnh evidence/TQ01_157_thang-tiep-nhan.png, TQ01_157_thang-tao.png`);
  }
}

// TQ01_120: bằng chứng cho bug (giữ Failed)
if (chay('TQ01_120')) {
  await moHome('?FromDate=2026-10-05&ToDate=2026-10-01');
  await page.waitForTimeout(800);
  const coBao = await page.evaluate(() => /lớn hơn hoặc bằng ngày bắt đầu|không hợp lệ/i.test(document.body.innerText));
  const b = await bang();
  await page.screenshot({ path: path.join(EV, 'TQ01_120_tu-lon-hon-den.png') }).catch(() => {});
  put('TQ01_120', coBao ? 'Passed' : 'Failed', `${HOME.replace(BASE, '')}?FromDate=2026-10-05&ToDate=2026-10-01 · có câu báo lỗi ngày=${coBao} · số dòng bảng=${b.dong.length} · ảnh evidence/TQ01_120_tu-lon-hon-den.png`);
}

await browser.close();

const loiVeSinh = [];
for (let i = 1; i < kq.length; i++) if (kq[i].bangChung === kq[i - 1].bangChung) loiVeSinh.push(kq[i].id + ' trùng bằng chứng với ' + kq[i - 1].id);
for (const r of kq) if (!r.bangChung || r.bangChung.length < 30 || /Đang tải|Loading/.test(r.bangChung) || r.bangChung.includes(PASS)) loiVeSinh.push(r.id + ' bằng chứng rỗng/ngắn/mẫu/lộ mật khẩu');
if (s500.length) loiVeSinh.push('có phản hồi 5xx: ' + s500.slice(0, 3).join(', '));
const dem = kq.reduce((a, r) => ((a[r.trangThai] = (a[r.trangThai] || 0) + 1), a), {});
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ dem, kq }, null, 2));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
  '# Báo cáo kiểm thử — MTTQ Dashboard tổng quan (đo lại theo D-21)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${HOME} (cổng đăng nhập HTTP ${cong.status})`,
  `- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: ${commit}`,
  `- Thời điểm: ${new Date().toISOString()}`,
  '- Tài khoản: admin (alias quản trị UAT, đọc từ .env, không ghi mật khẩu ra file)',
  '- Trình duyệt: Chromium headless 1366×800. Lane: ui',
  '',
  '## Cổng',
  `- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: ${loiVeSinh.length ? 'KHÔNG SẠCH — ' + loiVeSinh.join('; ') : 'SẠCH'}`,
  '- Chỉ đọc: không bấm Tạo hồ sơ, không tạo/sửa dữ liệu, không có QA-AUTOTEST cần dọn. Ảnh không commit.',
  '',
  '## Số liệu',
  `- ${kq.length} case · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '',
  '## Chi tiết',
  ...kq.map((r) => `- ${r.id} **${r.trangThai}**: ${r.bangChung}`),
  '',
].join('\n'));
console.log(JSON.stringify(dem), loiVeSinh.length ? 'VE SINH: ' + loiVeSinh.join('; ') : 've sinh sach', path.relative(repo, OUT));

if (process.argv.includes('--day-sheet')) {
  if (loiVeSinh.length) throw new Error('Không đẩy sheet khi vệ sinh dữ liệu không sạch');
  const goi = async (a, b) => { for (let i = 1; ; i++) { try { return await ghiSheet(a, b); } catch (e) { if (i >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 15000 * i)); } } };
  for (const r of kq) await goi('ghiKetQua', { chucNang: SHEET, id: r.id, trangThai: r.trangThai, moiTruong: BASE, taiKhoan: 'admin', bangChung: r.bangChung, ghiChu: 'Đo lại D-21 · ' + path.relative(repo, OUT).replace(/\\/g, '/') });
  console.log('sheet', JSON.stringify((await goi('xemSheet', { chucNang: SHEET })).dem));
}
