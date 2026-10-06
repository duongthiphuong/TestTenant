// Đo lại nhóm C (12 case nghi lỗi dụng cụ đo) của lượt 2026-10-06-chay-lai-full và chụp bằng chứng cho 5 case QA cho log bug.
// Chỉ đọc trang công khai, không đăng nhập, không tạo dữ liệu.
// node run-pub01-nhom-c.mjs [--tc=PUB01_071,PUB01_095]
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { chromium } = require(process.env.PUB_PLAYWRIGHT || path.join(repo, 'node_modules/playwright-core'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const API_LIST = '/api/public/dashboard/petitions';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai', stamp + '-nhom-c');
const chi = (process.argv.find((a) => a.startsWith('--tc=')) || '').slice(5).split(',').filter(Boolean);
const MAU_CHO = /^(Đang tải|Đang tìm kiếm|Loading)/i;

const COMBO = {
  level: { id: '#cvFilterLevel', cot: 'donVi' },
  category: { id: '#cvFilterCategory', cot: 'categoryName' },
  status: { id: '#cvFilterStatus', cot: 'statusLabel' },
  ou: { id: '#cvFilterOu', cot: 'assignedOrganizationUnitName' },
  ward: { id: '#cvFilterWard', cot: 'areaWardName' },
};

function thuocTinh(item) {
  return !/(^|\s)(Xã|Phường)\s/.test(item.assignedOrganizationUnitName || '');
}

function selfTest() {
  const ok = [
    thuocTinh({ assignedOrganizationUnitName: 'Ban dân chủ MTTQ tỉnh Cao Bằng' }) === true,
    thuocTinh({ assignedOrganizationUnitName: 'Sở Nội vụ' }) === true,
    thuocTinh({ assignedOrganizationUnitName: 'Ủy ban MTTQ Việt Nam Xã Đình Phong' }) === false,
    thuocTinh({ assignedOrganizationUnitName: 'UBND Phường Thục Phán' }) === false,
    /KN-\d{8}-[0-9A-F]+/.test('KN-20261002-5297548D'),
    MAU_CHO.test('Đang tải danh sách…'),
    !MAU_CHO.test('KN-20261002-5297548D 33'),
  ];
  const dat = ok.filter(Boolean).length;
  if (dat !== ok.length) throw new Error(`self-test ${dat}/${ok.length}`);
  return `${dat}/${ok.length}`;
}

const kq = [];
function add(id, status, evidence, extra = {}) {
  kq.push({ id, status, evidence: evidence.replace(/\s+/g, ' ').trim(), ...extra });
  console.log(id, status, evidence.slice(0, 200));
}
const can = (id) => !chi.length || chi.includes(id);

async function main() {
  const st = selfTest();
  const home = await fetch(BASE + '/');
  const title = ((await home.text()).match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  if (home.status !== 200) throw new Error('Sai hệ: HTTP ' + home.status);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 } });
  const page = await context.newPage();
  const t0 = new Date().toISOString();

  let lastList = null;
  page.on('response', async (r) => {
    if (!r.url().includes(API_LIST)) return;
    try {
      lastList = { url: r.url().replace(BASE, ''), status: r.status(), body: await r.json() };
    } catch {
      lastList = { url: r.url().replace(BASE, ''), status: r.status(), body: null };
    }
  });

  async function choBang() {
    await page.locator('table thead').first().scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => {
        const t = document.querySelector('table tbody')?.innerText || '';
        return document.querySelectorAll("table tbody a[href*='/ho-so/']").length > 0 || /Chưa có hồ sơ/.test(t);
      },
      { timeout: 30000 },
    );
    await page.waitForTimeout(300);
  }

  async function go() {
    lastList = null;
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => (document.querySelector('#cvFilterCategory')?.options.length || 0) > 5, { timeout: 30000 });
    await choBang();
  }

  async function dong() {
    return page.evaluate(() =>
      [...document.querySelectorAll('table tbody tr')]
        .filter((r) => r.getBoundingClientRect().height > 0 && r.cells.length >= 6)
        .map((r) => {
          const c = [...r.cells].map((x) => x.innerText.replace(/\s+/g, ' ').trim());
          return { ma: (c[0].match(/KN-\d{8}-[0-9A-F]+/) || [''])[0], linhVuc: c[2], diaBan: c[3], donVi: c[4], trangThai: c[5] };
        }),
    );
  }

  async function shot(id, ten, full = false) {
    const d = path.join(OUT, 'evidence', id);
    fs.mkdirSync(d, { recursive: true });
    await page.addStyleTag({ content: 'table tbody td:nth-child(2){filter:blur(5px)!important}' }).catch(() => {});
    const f = path.join(d, `${id}__${ten}.png`);
    await page.screenshot({ path: f, fullPage: full });
    return path.relative(OUT, f).replace(/\\/g, '/');
  }

  async function chonTs(sel, text) {
    const wrap = page.locator(sel + ' + .ts-wrapper');
    await wrap.locator('.ts-control').click();
    await page.waitForTimeout(250);
    await wrap.locator('.option', { hasText: text }).first().click();
    await page.waitForTimeout(250);
    await page.keyboard.press('Escape');
    return wrap.locator('.ts-control').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
  }

  async function bam(nut) {
    lastList = null;
    await page.getByRole('button', { name: new RegExp('^' + nut + '$') }).first().click();
    await page.waitForFunction(() => true);
    for (let i = 0; i < 60 && !lastList; i++) await page.waitForTimeout(250);
    await choBang();
    return lastList;
  }

  async function toanBo(urlTrang) {
    const u = new URL(BASE + urlTrang);
    u.searchParams.set('MaxResultCount', '50');
    const all = [];
    for (let skip = 0; skip < 2000; skip += 50) {
      u.searchParams.set('SkipCount', String(skip));
      const j = await (await fetch(u)).json();
      all.push(...(j.items || []));
      if (!j.items?.length || all.length >= j.totalCount) return { total: j.totalCount, items: all };
      await new Promise((r) => setTimeout(r, 300));
    }
    return { total: -1, items: all };
  }

  // ---- 5 combobox «Chọn rồi bấm Lọc»
  const LOC = [
    ['PUB01_071', 'level', 'Tỉnh'],
    ['PUB01_095', 'category', 'Giáo dục – Đào tạo'],
    ['PUB01_119', 'status', 'Đã công khai kết quả'],
    ['PUB01_143', 'ou', 'Ban Quản lý Khu kinh tế tỉnh Cao Bằng'],
    ['PUB01_167', 'ward', 'Xã Bảo Lâm'],
  ];
  for (const [id, k, pick] of LOC) {
    if (!can(id)) continue;
    try {
      await go();
      const hien = await chonTs(COMBO[k].id, pick);
      const res = await bam('Lọc');
      const rows = await dong();
      const anh = await shot(id, 'sau-loc');
      const all = await toanBo(res.url);
      const sai = all.items.filter((it) => (k === 'level' ? !thuocTinh(it) : it[COMBO[k].cot] !== pick));
      const uiKhop = rows.length === Math.min(10, res.body.totalCount) && rows.every((r, i) => r.ma === res.body.items[i]?.petitionId);
      const cach = k === 'level' ? 'đối chiếu theo tên đơn vị xử lý không phải cấp Xã/Phường (API không trả trường cấp)' : `đối chiếu trường ${COMBO[k].cot} của API`;
      let status = hien.includes(pick) && uiKhop && all.total > 0 && sai.length === 0 ? 'Passed' : 'Failed';
      let ghi = `hien=«${hien}» · tham số=${res.url.split('?')[1]} · tổng=${all.total} · trang1 UI=${rows.length} dòng khớp API=${uiKhop} · dòng không thuộc mục=${sai.length}${sai.length ? ' (vd ' + sai.slice(0, 3).map((x) => x.petitionId + ':' + (x[COMBO[k].cot] || x.assignedOrganizationUnitName)).join(', ') + ')' : ''} · ${cach}`;
      if (all.total === 0) {
        const goc = await toanBo(API_LIST + '?Sorting=ReceivedAt%20DESC');
        const co = goc.items.filter((it) => it[COMBO[k].cot] === pick).length;
        status = co === 0 ? 'Blocked' : 'Failed';
        ghi += ` · quét toàn bộ ${goc.items.length}/${goc.total} hồ sơ công khai: ${co} hồ sơ có ${COMBO[k].cot}=«${pick}»` + (co === 0 ? ' → Data Issue: không có hồ sơ của mục này để đối chiếu, danh sách rỗng là đúng' : '');
      }
      add(id, status, ghi + ` · ảnh ${anh}`, { anh });
    } catch (e) {
      add(id, 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- 247: nút «Tra cứu» trên trang chủ là của ô Tra cứu nhanh (mã hồ sơ), không thuộc Bộ lọc hồ sơ
  if (can('PUB01_247')) {
    try {
      await go();
      await chonTs(COMBO.category.id, 'Giáo dục – Đào tạo');
      await chonTs(COMBO.ward.id, 'Xã Bảo Lâm');
      const nutLoc = await page.locator('.cv-quick-search__btn').evaluate((b) => ({ trongBoLoc: !!b.closest('.cv-filter-form, #cvFilterForm, form[class*=filter]'), khoi: (b.closest('section, .card, form') || b.parentElement).innerText.replace(/\s+/g, ' ').slice(0, 80) }));
      const req = [];
      const nghe = (r) => { if (/\/api\/public\//.test(r.url())) req.push(r.url().replace(BASE, '')); };
      page.on('request', nghe);
      const url0 = page.url();
      await page.locator('.cv-quick-search__btn').click();
      await page.waitForTimeout(2500);
      page.off('request', nghe);
      const anh = await shot('PUB01_247', 'sau-bam-tra-cuu', true);
      add('PUB01_247', 'Blocked', `Testcase Issue: trên trang chủ nút «Tra cứu» là của khối «${nutLoc.khoi}» (tra cứu nhanh theo mã), nằm trong Bộ lọc hồ sơ=${nutLoc.trongBoLoc}; Bộ lọc chỉ có «Lọc» và «Xoá bộ lọc». Đo: chọn Giáo dục – Đào tạo + Xã Bảo Lâm rồi bấm «Tra cứu» → url ${url0.replace(BASE, '')} → ${page.url().replace(BASE, '')} · request: ${req.join(' ; ') || 'không có'} · cùng tổ hợp qua nút «Lọc» xem PUB01_228 · ảnh ${anh}`, { anh, nhan: 'Testcase Issue' });
    } catch (e) {
      add('PUB01_247', 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- 228 nhiều tiêu chí
  for (const [id, nut] of [['PUB01_228', 'Lọc']]) {
    if (!can(id)) continue;
    try {
      await go();
      await chonTs(COMBO.category.id, 'Giáo dục – Đào tạo');
      await chonTs(COMBO.ward.id, 'Xã Bảo Lâm');
      const res = await bam(nut);
      const rows = await dong();
      const anh = await shot(id, 'sau-' + (nut === 'Lọc' ? 'loc' : 'tra-cuu'));
      const all = await toanBo(res.url);
      const sai = all.items.filter((it) => it.categoryName !== 'Giáo dục – Đào tạo' || it.areaWardName !== 'Xã Bảo Lâm');
      const uiSai = rows.filter((r) => r.linhVuc !== 'Giáo dục – Đào tạo' || r.diaBan !== 'Xã Bảo Lâm');
      const ok = all.total > 0 && rows.length > 0 && sai.length === 0 && uiSai.length === 0;
      add(id, ok ? 'Passed' : 'Failed', `nút ${nut} · tham số=${res.url.split('?')[1]} · tổng=${all.total} · UI ${rows.length} dòng, lệch=${uiSai.length} · API lệch=${sai.length} · mẫu: ${rows.slice(0, 2).map((r) => `${r.ma}|${r.linhVuc}|${r.diaBan}`).join(' ; ')} · ảnh ${anh}`, { anh });
    } catch (e) {
      add(id, 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- 038 / 054 droplist Năm, Tháng (khối thống kê)
  for (const [id, sel, label] of [['PUB01_038', '#cvStatsYear', 'Năm 2025'], ['PUB01_054', '#cvStatsMonth', 'Tháng 9']]) {
    if (!can(id)) continue;
    try {
      await go();
      const req = [];
      const nghe = (r) => { if (/\/api\/public\//.test(r.url())) req.push(r.url().replace(BASE, '')); };
      const ds0 = (await dong()).map((r) => r.ma).join(',');
      const tk0 = await page.locator(sel).evaluate((el) => (el.closest('section') || el.parentElement.parentElement).innerText.replace(/\s+/g, ' ').slice(0, 600));
      page.on('request', nghe);
      await page.locator(sel).selectOption({ label });
      await page.waitForTimeout(2500);
      const tk1 = await page.locator(sel).evaluate((el) => (el.closest('section') || el.parentElement.parentElement).innerText.replace(/\s+/g, ' ').slice(0, 600));
      const reqChon = [...req];
      await bam('Lọc');
      page.off('request', nghe);
      const ds1 = (await dong()).map((r) => r.ma).join(',');
      const hien = await page.locator(sel).evaluate((el) => el.selectedOptions[0]?.textContent.trim());
      const anh = await shot(id, 'sau-chon-va-loc', true);
      const thamSoLoc = (lastList?.url || '').split('?')[1] || '';
      const dsDoi = ds0 !== ds1;
      add(id, dsDoi && hien === label ? 'Passed' : 'Failed', `chọn «${label}» → hiện «${hien}» · request khi chọn: ${reqChon.join(' ; ') || 'không có'} · khối thống kê đổi=${tk0 !== tk1} · bấm Lọc gọi ${API_LIST}?${thamSoLoc} (không có tham số năm/tháng=${!/year|month|Year|Month/.test(thamSoLoc)}) · danh sách đổi=${dsDoi} · ảnh ${anh}`, { anh });
    } catch (e) {
      add(id, 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- 260 lưới khớp API của chính lần tải
  if (can('PUB01_260')) {
    try {
      await go();
      for (let i = 0; i < 40 && !lastList; i++) await page.waitForTimeout(250);
      const rows = await dong();
      const items = lastList?.body?.items || [];
      const khop = rows.length === items.length && rows.every((r, i) => r.ma === items[i].petitionId && r.diaBan === (items[i].areaWardName || '—') && r.trangThai === items[i].statusLabel);
      const anh = await shot('PUB01_260', 'danh-sach');
      add('PUB01_260', rows.length > 0 && khop ? 'Passed' : 'Failed', `màn=${rows.length} dòng · API ${lastList?.url} trả ${items.length} mục (tổng ${lastList?.body?.totalCount}) · mã + địa bàn + trạng thái khớp từng dòng=${khop} · mã đầu ${rows[0]?.ma}/${items[0]?.petitionId} · ảnh ${anh}`, { anh });
    } catch (e) {
      add('PUB01_260', 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- 298 / 299 chi tiết
  async function moChiTietDau() {
    await go();
    const ma = (await dong())[0].ma;
    await page.locator("table tbody a[href*='/ho-so/']").first().click();
    await page.waitForURL(/\/ho-so\//, { timeout: 20000 });
    await page.waitForFunction((m) => document.body.innerText.includes(m), ma, { timeout: 20000 });
    return ma;
  }
  if (can('PUB01_298')) {
    try {
      const ma = await moChiTietDau();
      const url = page.url();
      await page.reload({ waitUntil: 'domcontentloaded' });
      const thay = await page.waitForFunction((m) => document.body.innerText.includes(m), ma, { timeout: 20000 }).then(() => true).catch(() => false);
      const dn = /đăng nhập/i.test(await page.locator('h1, h2').allInnerTexts().then((x) => x.join(' ')));
      const anh = await shot('PUB01_298', 'sau-f5');
      add('PUB01_298', thay && page.url() === url && !dn ? 'Passed' : 'Failed', `mã ${ma} · url trước F5=${url.replace(BASE, '')} sau=${page.url().replace(BASE, '')} · trang có mã sau F5=${thay} · bắt đăng nhập=${dn} · ảnh ${anh}`, { anh });
    } catch (e) {
      add('PUB01_298', 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }
  if (can('PUB01_299')) {
    try {
      const ma = await moChiTietDau();
      const url = page.url();
      const ctx2 = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 } });
      const p2 = await ctx2.newPage();
      await p2.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const thay = await p2.waitForFunction((m) => document.body.innerText.includes(m), ma, { timeout: 20000 }).then(() => true).catch(() => false);
      const dn = /\/Account\/Login|dang-nhap/i.test(p2.url());
      const d = path.join(OUT, 'evidence', 'PUB01_299');
      fs.mkdirSync(d, { recursive: true });
      await p2.screenshot({ path: path.join(d, 'PUB01_299__tab-moi.png') });
      await ctx2.close();
      add('PUB01_299', thay && !dn ? 'Passed' : 'Failed', `mã ${ma} · dán ${url.replace(BASE, '')} vào phiên mới (không cookie) → ${p2.url().replace(BASE, '')} · có mã=${thay} · bị chuyển đăng nhập=${dn} · ảnh evidence/PUB01_299/PUB01_299__tab-moi.png`);
    } catch (e) {
      add('PUB01_299', 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- Bằng chứng cho bug QA đã chốt (không chấm lại)
  const bc = {};
  if (can('PUB01_195') || can('PUB01_212')) {
    try {
      await go();
      const kieu = await page.locator('#cvFilterFrom').getAttribute('type');
      for (const [sel, v] of [['#cvFilterFrom', '2026-01-31'], ['#cvFilterTo', '2026-01-01']]) {
        await page.locator(sel).click();
        await page.waitForTimeout(150);
        await page.locator(sel).fill(v);
      }
      await page.locator('body').click({ position: { x: 5, y: 300 } });
      const giaTri = `${await page.locator('#cvFilterFrom').inputValue()} → ${await page.locator('#cvFilterTo').inputValue()}`;
      if (giaTri !== '2026-01-31 → 2026-01-01') throw new Error('Không nhập được ngày, ô đang là ' + giaTri);
      const res = await bam('Lọc');
      const text = await page.locator('body').innerText();
      const coCau = /Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu/.test(text);
      const loi = (await page.locator('.invalid-feedback:visible, .text-danger:visible, .field-validation-error:visible, [role=alert]:visible, .toast:visible').allInnerTexts()).join(' | ');
      const anh = await shot('PUB01_195', 'tu-lon-hon-den');
      bc.ngay = `ô ngày type=${kieu} (đổi sang date khi focus) · giá trị ô ${giaTri} · bấm Lọc gọi ${res?.url} → HTTP ${res?.status}, tổng ${res?.body?.totalCount} hồ sơ · câu «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu»=${coCau} · thông báo lỗi thấy trên màn=«${loi || 'không có'}» · ảnh ${anh}`;
      console.log('BC ngay', bc.ngay);
    } catch (e) {
      bc.ngay = 'Lỗi chụp: ' + e.message;
    }
  }
  if (can('PUB01_121') || can('PUB01_259')) {
    try {
      await go();
      const rows = await dong();
      const wrap = page.locator(COMBO.status.id + ' + .ts-wrapper');
      await wrap.locator('.ts-control').click();
      await page.waitForTimeout(400);
      const opts = (await wrap.locator('.option').allInnerTexts()).map((t) => t.trim());
      const anh = await shot('PUB01_121', 'droplist-trang-thai-va-luoi');
      await page.keyboard.press('Escape');
      const nhan = [...new Set(rows.map((r) => r.trangThai))];
      const fo = await (await fetch(BASE + '/api/public/petitions/form-options')).json();
      const goc = await toanBo(API_LIST + '?Sorting=ReceivedAt%20DESC');
      const demNhan = {};
      for (const it of goc.items) demNhan[`${it.statusLabel} (${it.status})`] = (demNhan[`${it.statusLabel} (${it.status})`] || 0) + 1;
      bc.trangThai = `droplist Trạng thái ${opts.length} mục: ${opts.join(' · ')} · form-options.statuses: ${fo.statuses.map((s) => s.text + '=' + s.value).join(' · ')} · trang 1 lưới có nhãn: ${nhan.join(' · ')} · toàn bộ ${goc.items.length}/${goc.total} hồ sơ công khai theo nhãn: ${Object.entries(demNhan).map(([k, v]) => k + ' ' + v).join(' · ')} · ảnh ${anh}`;
      console.log('BC trangThai', bc.trangThai);
    } catch (e) {
      bc.trangThai = 'Lỗi chụp: ' + e.message;
    }
  }
  if (can('PUB01_270')) {
    try {
      await go();
      const cat = await page.evaluate(() =>
        [...document.querySelectorAll('table tbody td, table tbody td *')]
          .filter((el) => el.getBoundingClientRect().height > 0 && getComputedStyle(el).overflow !== 'visible' && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2))
          .map((el) => ({ tag: el.tagName, cls: el.className, clamp: getComputedStyle(el).webkitLineClamp, text: el.innerText.replace(/\s+/g, ' ').slice(0, 80), title: el.getAttribute('title') || el.closest('[title]')?.getAttribute('title') || '', cot: el.closest('td')?.cellIndex })),
      );
      const ngang = await page.evaluate(() => {
        const w = document.querySelector('table')?.parentElement;
        return w ? w.scrollWidth > w.clientWidth + 1 : false;
      });
      let tooltip = false;
      const c0 = cat.find((x) => x.cot !== 1);
      if (c0) {
        await page.locator('table tbody .' + String(c0.cls).split(' ')[0]).first().hover();
        await page.waitForTimeout(600);
        tooltip = (await page.locator('[role="tooltip"]:visible, .tooltip:visible, .tippy-box:visible').count()) > 0;
      }
      const anh = await shot('PUB01_270', 'chu-bi-cat');
      bc.catChu = `phần tử bị cắt chữ: ${cat.length} (${cat.slice(0, 4).map((x) => `cột ${x.cot + 1} ${x.tag}.${x.cls} line-clamp=${x.clamp} «${x.cot === 1 ? '<che>' : x.text}» title=${x.title ? 'có' : 'không'}`).join(' ; ')}) · cuộn ngang=${ngang} · tooltip khi hover=${tooltip} · ảnh ${anh}`;
      console.log('BC catChu', bc.catChu);
    } catch (e) {
      bc.catChu = 'Lỗi chụp: ' + e.message;
    }
  }

  await browser.close();

  // ---- E-01b vệ sinh dữ liệu thu được
  const loi = [];
  for (let i = 1; i < kq.length; i++) if (kq[i].evidence === kq[i - 1].evidence) loi.push(`${kq[i].id} trùng y hệt ${kq[i - 1].id}`);
  for (const x of kq) {
    if (MAU_CHO.test(x.evidence)) loi.push(x.id + ' bằng chứng là chuỗi chờ');
    if (x.status === 'Passed' && !x.anh && !/ảnh/.test(x.evidence)) loi.push(x.id + ' Passed không ảnh');
  }
  const veSinh = loi.length ? 'INVALIDATED — ' + loi.join('; ') : 'SẠCH';
  const commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
  const dem = kq.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ veSinh, dem, kq, bangChungBug: bc }, null, 2));

  const md = [
    `# Báo cáo đo lại — MTTQ PUB-01 nhóm C (${stamp})`,
    '',
    loi.length ? `> ⚠ INVALIDATED: ${loi.join('; ')}. Không trích số từ lượt này.\n` : '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}, tiêu đề «${title.trim()}»)`,
    '- Phiên bản hệ thống: trang công khai không hiện số phiên bản',
    `- Commit kho kiểm thử: ${commit} (runner \`run-pub01-nhom-c.mjs\` mới, chưa commit lúc chạy)`,
    `- Thời điểm: ${t0} → ${new Date().toISOString()}`,
    '- Tài khoản: không đăng nhập (khách công khai) · Chromium headless · lane ui, chỉ đọc',
    '',
    '## Vì sao đo lại',
    '- Lượt `2026-10-06-chay-lai-full` đọc dòng danh sách bằng `closest("article, .cv-petition-card, li")`; danh sách nay là bảng 7 cột nên chỉ đọc được ô chứa link «Xem chi tiết» → nội dung dòng rỗng (`mau=`). Runner mới đọc từng ô của `tr`, chờ bảng có dòng (bảng chỉ tải khi cuộn tới), và đối chiếu với chính response `' + API_LIST + '`.',
    '',
    '## Cổng',
    `- Dụng cụ đo: self-test ${st}. Vệ sinh dữ liệu thu được: ${veSinh}.`,
    '- Dữ liệu: không tạo bản ghi, không có QA-AUTOTEST cần dọn. Cột «Thông tin người gửi» được làm mờ trước khi chụp.',
    '',
    '## Số liệu',
    `- ${kq.length} case · ${Object.entries(dem).map(([k, v]) => k + ' ' + v).join(' · ')}`,
    '',
    '## Kết quả',
    ...kq.map((r) => `- **${r.id}** ${r.status}: ${r.evidence}`),
    '',
    '## Bằng chứng cho bug QA đã chốt (không chấm lại)',
    bc.ngay ? `- PUB01_195 / PUB01_212: ${bc.ngay}` : '',
    bc.trangThai ? `- PUB01_121 / PUB01_259: ${bc.trangThai}` : '',
    bc.catChu ? `- PUB01_270: ${bc.catChu}` : '',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log(JSON.stringify({ OUT, veSinh, dem }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
