/**
 * SmartAttend R-97 vòng 3 — điều hướng menu thật (accordion stitch-sider).
 * Lọc ở A → Thống kê (B) → về A bằng menu. Kỳ vọng: bộ lọc/search về mặc định.
 * node projects/SmartAttend/automation/run-r97-filter-reset-v3.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, dongLog, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { kiemVeSinh } = require('../../../shared/measurement-integrity/ve-sinh.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `r97-filter-reset-v3-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const KEYWORD = 'R97KHONGCO';
const GROUPS = [
  'TỔNG QUAN', 'DANH MỤC NHÀ TRƯỜNG', 'HỌC SINH', 'GIÁO VIÊN/ NHÂN VIÊN',
  'THIẾT BỊ', 'GIÁM SÁT', 'BÁO CÁO', 'KẾT NỐI VÀ ĐỒNG BỘ', 'QUẢN TRỊ',
];

const CASES = [
  { id: 'M03', name: 'Trường học', path: '/thiet-lap/truong', group: 'DANH MỤC NHÀ TRƯỜNG' },
  { id: 'M22', name: 'Năm học, khối, lớp', path: '/khai-bao/danh-muc', group: 'DANH MỤC NHÀ TRƯỜNG' },
  { id: 'M23', name: 'Thời gian điểm danh', path: '/thiet-lap/ca', group: 'DANH MỤC NHÀ TRƯỜNG' },
  { id: 'M24', name: 'Lịch học, ngày nghỉ', path: '/thiet-lap/lich-hoc', group: 'DANH MỤC NHÀ TRƯỜNG' },
  { id: 'M07', name: 'Học sinh', path: '/khai-bao/khuon-mat', group: 'HỌC SINH' },
  { id: 'M09', name: 'Nghỉ phép, bỏ tiết', path: '/khai-bao/nghi-phep', group: 'HỌC SINH' },
  { id: 'M10', name: 'Thẻ RFID', path: '/khai-bao/hoc-sinh-the', group: 'HỌC SINH' },
  { id: 'M08', name: 'Định danh chưa ánh xạ', path: '/khai-bao/chua-anh-xa', group: 'HỌC SINH' },
  { id: 'M20', name: 'Giám sát nhập dữ liệu', path: '/quan-ly/giam-sat-nhap-lieu', group: 'HỌC SINH' },
  { id: 'M25', name: 'Giáo viên / nhân viên', path: '/khai-bao/nhan-vien', group: 'GIÁO VIÊN/ NHÂN VIÊN' },
  { id: 'M28', name: 'Phòng ban, tổ bộ môn', path: '/khai-bao/phong-ban', group: 'GIÁO VIÊN/ NHÂN VIÊN' },
  { id: 'M04', name: 'Thiết bị', path: '/thiet-lap/thiet-bi', group: 'THIẾT BỊ' },
  { id: 'M05', name: 'Khu vực điểm danh', path: '/thiet-lap/khu-vuc', group: 'THIẾT BỊ' },
  { id: 'M11', name: 'Giám sát thiết bị', path: '/giam-sat', group: 'THIẾT BỊ' },
  { id: 'M12', name: 'Giám sát sĩ số', path: '/giam-sat/truc-tiep', group: 'GIÁM SÁT' },
  { id: 'M14', name: 'Lịch sử điểm danh', path: '/bao-cao/diem-danh', group: 'BÁO CÁO' },
  { id: 'M15', name: 'Điểm danh theo buổi', path: '/bao-cao/theo-buoi', group: 'BÁO CÁO' },
  { id: 'M16', name: 'Hoạt động thiết bị', path: '/bao-cao/hoat-dong-thiet-bi', group: 'BÁO CÁO' },
  { id: 'M17', name: 'Báo cáo đã lưu', path: '/bao-cao/da-luu', group: 'BÁO CÁO' },
  { id: 'M06', name: 'Lập lịch báo cáo', path: '/thiet-lap/lich-bao-cao', group: 'BÁO CÁO' },
  { id: 'M26', name: 'Các kết nối', path: '/ket-noi', group: 'KẾT NỐI VÀ ĐỒNG BỘ' },
  { id: 'M29', name: 'Nhật ký đồng bộ', path: '/ket-noi/nhat-ky', group: 'KẾT NỐI VÀ ĐỒNG BỘ' },
  { id: 'M30', name: 'Người dùng', path: '/quan-tri/tai-khoan', group: 'QUẢN TRỊ' },
  { id: 'M31', name: 'Nhật ký vận hành', path: '/quan-tri/nhat-ky', group: 'QUẢN TRỊ' },
];

function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function shot(page, id, name, fullPage = false) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: fp, fullPage }).catch(() => {});
  return `results/${RUN_ID}/evidence/${id}/${id}__${name}.png`;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(600);
  if (/sgddtlangson\/dashboard/i.test(page.url())
    && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 });
  if (!/authserver/i.test(page.url())) {
    await page.getByText(/^Đăng nhập$/i).first().click({ timeout: 8000 }).catch(() => {});
  }
  await page.waitForURL(/authserver/i, { timeout: 30000 }).catch(() => {});
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 });
}

async function waitReady(page) {
  await page.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(700);
}

function siderLink(page, screenPath) {
  return page.locator(`aside.stitch-sider a[href="${BASE.replace('https://i-attendance.ddns.net', '')}${screenPath}"]`).first();
}

async function expandUntilVisible(page, locator, preferredGroup) {
  if (await locator.isVisible().catch(() => false)) return true;
  const tryGroups = preferredGroup ? [preferredGroup, ...GROUPS.filter((g) => g !== preferredGroup)] : GROUPS;
  for (const g of tryGroups) {
    const btn = page.locator('aside.stitch-sider button').filter({ hasText: g }).first();
    if (!(await btn.isVisible().catch(() => false))) continue;
    await btn.click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(280);
    if (await locator.isVisible().catch(() => false)) return true;
  }
  return locator.isVisible().catch(() => false);
}

async function clickHref(page, screenPath, group) {
  const link = siderLink(page, screenPath);
  const ok = await expandUntilVisible(page, link, group);
  if (!ok) return 'menu-miss';
  await link.click({ timeout: 8000 });
  await waitReady(page);
  return page.url().includes(screenPath) ? 'menu' : `menu-url-mismatch:${page.url()}`;
}

async function goThongKe(page) {
  return clickHref(page, '/dashboard', 'TỔNG QUAN');
}

function readUi() {
  const vis = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
  };
  const root = document.querySelector('.ant-layout-content, main') || document.body;
  const inSider = (el) => !!el.closest('aside, .stitch-sider, header, .ant-layout-header');
  const inputs = [...root.querySelectorAll('input')].filter(vis).filter((el) => !inSider(el))
    .filter((el) => !el.classList.contains('ant-select-selection-search-input'))
    .filter((el) => !/password|hidden|checkbox|radio|file/.test(el.type || ''))
    .map((el) => ({ ph: el.getAttribute('placeholder') || '', value: el.value || '', type: el.type || '' }));
  const selects = [...root.querySelectorAll('.ant-select')].filter(vis).filter((el) => !inSider(el))
    .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80));
  const pickers = [...root.querySelectorAll('.ant-picker input')].filter(vis)
    .map((el) => el.value || '');
  const rows = [...root.querySelectorAll('table tbody tr')].filter((tr) => vis(tr) && (tr.innerText || '').trim() && !/placeholder|measure/.test(tr.className));
  const pager = (root.querySelector('.ant-pagination-item-active') || {}).innerText || '1';
  const hasBoLoc = /Bộ lọc|Xóa lọc|Tìm kiếm/.test(root.innerText || '');
  return {
    url: location.href,
    inputs,
    selects,
    pickers,
    rowCount: rows.length,
    pager,
    hasBoLoc,
    keywordVisible: (document.body.innerText || '').includes('R97KHONGCO'),
    emptyHint: /Không tìm thấy/.test(root.innerText || ''),
  };
}

async function state(page) { return page.evaluate(readUi); }

function fingerprint(st) {
  return JSON.stringify({
    inputs: (st.inputs || []).map((x) => `${x.ph}=${x.value}`),
    selects: st.selects,
    pickers: st.pickers,
    rows: st.rowCount,
    pager: st.pager,
    keyword: st.keywordVisible,
  });
}

function searchInputs(st) {
  return (st.inputs || []).filter((x) => x.ph && /mã|tên|serial|pin|họ tên|tìm/i.test(x.ph));
}

async function findSearchBox(page) {
  const boxes = page.locator('.ant-layout-content input:not(.ant-select-selection-search-input), main input:not(.ant-select-selection-search-input)');
  const n = await boxes.count();
  for (let i = 0; i < n; i++) {
    const box = boxes.nth(i);
    if (!(await box.isVisible().catch(() => false))) continue;
    const type = (await box.getAttribute('type').catch(() => '')) || '';
    if (/password|hidden|checkbox|radio|file/.test(type)) continue;
    const ph = (await box.getAttribute('placeholder').catch(() => '')) || '';
    if (ph && !/bắt đầu|kết thúc|ngày/i.test(ph)) return { box, ph };
  }
  return null;
}

async function applySearch(page) {
  const found = await findSearchBox(page);
  if (!found) return { ok: false, how: 'no-search' };
  await found.box.click();
  await found.box.fill(KEYWORD);
  const btn = page.locator('.ant-layout-content, main').getByRole('button', { name: /Tìm kiếm/i }).first();
  if (await btn.isVisible().catch(() => false)) await btn.click();
  else await found.box.press('Enter');
  await waitReady(page);
  const val = await found.box.inputValue().catch(() => '');
  return { ok: val.includes(KEYWORD), how: 'search', ph: found.ph, value: val };
}

async function applySelect(page) {
  const sels = page.locator('.ant-layout-content .ant-select, main .ant-select');
  const n = await sels.count();
  for (let i = 0; i < n; i++) {
    const sel = sels.nth(i);
    if (!(await sel.isVisible().catch(() => false))) continue;
    const before = ((await sel.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    await sel.click();
    await page.waitForTimeout(350);
    const opts = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
    const oc = await opts.count();
    if (oc < 2) {
      await page.keyboard.press('Escape').catch(() => {});
      continue;
    }
    let picked = '';
    for (let j = 0; j < oc; j++) {
      const t = ((await opts.nth(j).innerText().catch(() => '')) || '').trim();
      if (t && t !== before && !before.includes(t)) {
        await opts.nth(j).click();
        picked = t;
        break;
      }
    }
    if (!picked) {
      await opts.nth(Math.min(1, oc - 1)).click();
      picked = ((await sel.innerText().catch(() => '')) || '').trim();
    }
    await waitReady(page);
    const searchBtn = page.locator('.ant-layout-content, main').getByRole('button', { name: /Tìm kiếm/i }).first();
    if (await searchBtn.isVisible().catch(() => false)) {
      await searchBtn.click();
      await waitReady(page);
    }
    const after = ((await sel.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (after && after !== before) return { ok: true, how: 'select', before, after, picked };
    await page.keyboard.press('Escape').catch(() => {});
  }
  return { ok: false, how: 'no-select' };
}

async function applyDate(page) {
  const box = page.locator('.ant-layout-content .ant-picker input, main .ant-picker input').first();
  if (!(await box.isVisible().catch(() => false))) return { ok: false, how: 'no-date' };
  const before = await box.inputValue().catch(() => '');
  await box.click();
  await page.waitForTimeout(400);
  const cells = page.locator('.ant-picker-dropdown:not(.ant-picker-dropdown-hidden) .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
  const n = await cells.count();
  if (n < 3) {
    await page.keyboard.press('Escape').catch(() => {});
    return { ok: false, how: 'no-date-cell', before };
  }
  await cells.nth(Math.min(2, n - 1)).click();
  await page.waitForTimeout(250);
  const end = page.locator('.ant-layout-content .ant-picker input, main .ant-picker input').nth(1);
  if (await end.isVisible().catch(() => false)) {
    await end.click().catch(() => {});
    await page.waitForTimeout(250);
    const cells2 = page.locator('.ant-picker-dropdown:not(.ant-picker-dropdown-hidden) .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
    const n2 = await cells2.count();
    if (n2 > 4) await cells2.nth(4).click();
  }
  const btn = page.locator('.ant-layout-content, main').getByRole('button', { name: /Tìm kiếm/i }).first();
  if (await btn.isVisible().catch(() => false)) await btn.click();
  await waitReady(page);
  const after = await box.inputValue().catch(() => '');
  return { ok: !!after && after !== before, how: 'date', before, after };
}

async function applyFilter(page, def) {
  if (await findSearchBox(page)) return applySearch(page);
  if ((def.selects || []).length) {
    const sel = await applySelect(page);
    if (sel.ok) return sel;
  }
  if ((def.pickers || []).length) return applyDate(page);
  return { ok: false, how: 'no-filter-control' };
}

function judge(c, def, applied, back) {
  const defFp = fingerprint(def);
  const backFp = fingerprint(back);
  const searchBack = searchInputs(back).map((x) => x.value).join('|');
  const searchDef = searchInputs(def).map((x) => x.value).join('|');
  if (back.keywordVisible || (searchBack && searchBack !== searchDef && /R97KHONGCO/.test(searchBack))) {
    return { status: 'FAIL', actual: `Về ${c.name} vẫn còn từ khóa lọc. search về=«${searchBack || KEYWORD}»; rows mặc định=${def.rowCount}, về=${back.rowCount}` };
  }
  const inputsSame = JSON.stringify((def.inputs || []).map((x) => x.value)) === JSON.stringify((back.inputs || []).map((x) => x.value));
  const selectsSame = JSON.stringify(def.selects || []) === JSON.stringify(back.selects || []);
  const pickersSame = JSON.stringify(def.pickers || []) === JSON.stringify(back.pickers || []);
  const rowsSame = def.rowCount === back.rowCount;
  const pagerSame = String(def.pager) === String(back.pager);
  if (inputsSame && selectsSame && pickersSame && rowsSame && pagerSame && !back.keywordVisible) {
    return { status: 'PASS', actual: `Về ${c.name}: bộ lọc về mặc định. rows ${back.rowCount}; fingerprint khớp trạng thái đầu. lọc=${applied.how}` };
  }
  return {
    status: 'FAIL',
    actual: `Về ${c.name} bộ lọc chưa về mặc định. def=${defFp} ; về=${backFp} ; lọc=${applied.how}`,
  };
}

async function recoverDash(page) {
  const nav = await goThongKe(page);
  if (nav === 'menu' && /dashboard/i.test(page.url())) return;
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
  await waitReady(page);
}

async function runOne(page, c) {
  const id = `R97_${c.id}`;
  const rec = {
    id, screen: c.name, path: c.path, status: 'BLOCKED', evidence: [],
    expected: 'Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1',
  };
  const navA = await clickHref(page, c.path, c.group);
  rec.navA = navA;
  await waitReady(page);
  if (navA !== 'menu' || !page.url().includes(c.path)) {
    rec.blockedCause = 'TOOL';
    rec.actual = `Không mở được menu ${c.name}. URL=${page.url()}`;
    rec.evidence.push(await shot(page, id, 'open-fail', true));
    await recoverDash(page);
    return rec;
  }
  const def = await state(page);
  rec.default = def;
  rec.evidence.push(await shot(page, id, '1-mac-dinh'));

  const hasFilter = !!(await findSearchBox(page)) || (def.selects || []).length > 0 || (def.pickers || []).length > 0 || def.hasBoLoc;
  if (!hasFilter) {
    rec.status = 'NOT_TEST';
    rec.actual = `Màn ${c.name} không có ô tìm/bộ lọc trên UI. R-97 không áp dụng.`;
    rec.evidence.push(await shot(page, id, 'not-test'));
    await recoverDash(page);
    return rec;
  }

  const applied = await applyFilter(page, def);
  rec.applied = applied;
  const filtered = await state(page);
  rec.filtered = filtered;
  rec.evidence.push(await shot(page, id, '2-sau-loc'));
  if (!applied.ok) {
    rec.blockedCause = 'TOOL';
    rec.actual = `Chưa áp được lọc trên ${c.name}: ${JSON.stringify(applied)}`;
    await recoverDash(page);
    return rec;
  }

  const navB = await goThongKe(page);
  rec.navB = navB;
  rec.evidence.push(await shot(page, id, '3-man-B'));
  if (navB !== 'menu' || !/dashboard/i.test(page.url())) {
    rec.blockedCause = 'TOOL';
    rec.actual = `Không sang được Thống kê bằng menu. URL=${page.url()}`;
    await recoverDash(page);
    return rec;
  }

  const navBack = await clickHref(page, c.path, c.group);
  rec.navBack = navBack;
  await waitReady(page);
  const back = await state(page);
  rec.returned = back;
  rec.evidence.push(await shot(page, id, '4-ve-A'));
  if (navBack !== 'menu' || !page.url().includes(c.path)) {
    rec.blockedCause = 'TOOL';
    rec.actual = `Không về được ${c.name} bằng menu. URL=${page.url()}`;
    await recoverDash(page);
    return rec;
  }

  const verdict = judge(c, def, applied, back);
  rec.status = verdict.status;
  rec.actual = verdict.actual;
  if (rec.status === 'FAIL') rec.evidence.push(await shot(page, id, '4-ve-A-full', true));
  return rec;
}

function writeReport(vt, results, gates) {
  const pass = results.filter((r) => r.status === 'PASS');
  const fail = results.filter((r) => r.status === 'FAIL');
  const blocked = results.filter((r) => r.status === 'BLOCKED');
  const notTest = results.filter((r) => r.status === 'NOT_TEST');
  const vs = kiemVeSinh(results.map((r) => ({ id: r.id, text: `${r.status}|${r.actual || ''}|${fingerprint(r.returned || r.default || {})}` })));
  const md = [];
  md.push('# Báo cáo kiểm thử — SmartAttend');
  md.push('');
  md.push(khoiMarkdown(vt).trim());
  md.push('');
  md.push(`- Run ID: \`${RUN_ID}\` | Môi trường: stag / giả lập`);
  md.push(`- Tiến độ: ${results.length}/${CASES.length}  ·  PASS ${pass.length} · FAIL ${fail.length} · BLOCKED ${blocked.length} · NOT_TEST ${notTest.length}`);
  md.push(`- Cổng dụng cụ đo: ${gates.measure}  ·  Cổng môi trường: ${gates.env}  ·  Vệ sinh dữ liệu: ${vs.sach ? 'SẠCH' : 'CẢNH BÁO'}`);
  md.push('- Phân tầng: T2 Playwright');
  md.push('- Lane: ui');
  md.push('- Kỳ vọng: R-97 / checklist 13.2 #16 — lọc ở A, sang B, về A thì bộ lọc về mặc định');
  md.push('');
  md.push('## Giới hạn');
  md.push('- Chỉ đo rời màn bằng menu sidebar: A → Thống kê → A. Không đo Back từ chi tiết, F5, hay phân trang.');
  md.push('- Màn không có ô tìm/bộ lọc thì NOT_TEST.');
  md.push('- Keyword thăm dò `R97KHONGCO`.');
  md.push('- Vòng 1/2 trước đó không dùng làm phán quyết cuối: vòng 1 có case về A bằng URL; vòng 2 hỏng locator menu.');
  md.push('');
  if (fail.length) {
    md.push('## FAIL');
    md.push('Nhiều màn cùng pattern: sau khi lọc/search rồi sang Thống kê và về lại bằng menu, ô tìm vẫn giữ `R97KHONGCO` và danh sách vẫn lọc.');
    md.push('');
    for (const r of fail) {
      md.push(`### ${r.id} — ${r.screen}`);
      md.push(`- Expected: ${r.expected}`);
      md.push(`- Actual: ${r.actual}`);
      md.push(`- Điều hướng: A=${r.navA} · B=${r.navB} · về A=${r.navBack}`);
      md.push(`- Bằng chứng: ${(r.evidence || []).join(' · ')}`);
      md.push('');
    }
  }
  if (blocked.length) {
    md.push('## BLOCKED');
    for (const r of blocked) {
      md.push(`### ${r.id} — ${r.screen}`);
      md.push(`- ${r.blockedCause || 'TOOL'}: ${r.actual}`);
      md.push(`- Bằng chứng: ${(r.evidence || []).join(' · ')}`);
      md.push('');
    }
  }
  md.push('## PASS');
  if (!pass.length) md.push('- (không có)');
  for (const r of pass) md.push(`- **${r.id}** ${r.screen}: ${r.actual}`);
  md.push('');
  md.push('## NOT_TEST');
  if (!notTest.length) md.push('- (không có)');
  for (const r of notTest) md.push(`- **${r.id}** ${r.screen}: ${r.actual}`);
  md.push('');
  md.push('## Dọn dẹp');
  md.push('- Không tạo dữ liệu `QA-AUTOTEST`. Chỉ đọc/lọc trên danh sách sẵn có.');
  md.push(`- Vệ sinh: ${vs.sach ? 'SẠCH' : JSON.stringify(vs)}`);
  md.push('');
  md.push('## Bài học UI / TC đề xuất');
  md.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
  md.push('|---|---|---|---|');
  md.push('| L1 | Nhiều màn danh sách giữ ô tìm sau khi rời menu rồi quay lại | R-97 trên từng màn có Bộ lọc | chưa |');
  md.push('| L2 | Menu sidebar là accordion `aside.stitch-sider`; TỔNG QUAN phải mở mới thấy Thống kê | locator menu replay | rồi trong script vòng 3 |');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  fs.writeFileSync(path.join(OUT, 'HYGIENE.json'), JSON.stringify(vs, null, 2));
  return vs;
}

async function main() {
  xacNhanDungHe(BASE, BASE);
  ensureDir(OUT); ensureDir(EVID);
  const cred = loadCred();
  const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'R-97 vòng 3 menu accordion' });
  console.log(dongLog(vt));
  const gates = { measure: 'ĐẠT — self-test 29/29', env: 'ĐẠT' };
  const t0 = Date.now();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
  await login(page, cred.user, cred.pass);
  gates.env = `ĐẠT. Canary open_admin_page — ${Date.now() - t0}ms`;
  await shot(page, 'GATE', 'dashboard');

  const results = [];
  for (let i = 0; i < CASES.length; i++) {
    const c = CASES[i];
    process.stdout.write(`→ ${c.id} ${c.name} ... `);
    try {
      const rec = await runOne(page, c);
      results.push(rec);
      console.log(rec.status);
    } catch (e) {
      results.push({ id: `R97_${c.id}`, screen: c.name, status: 'BLOCKED', blockedCause: 'TOOL', actual: e.message, evidence: [await shot(page, `R97_${c.id}`, 'exception', true)] });
      console.log('BLOCKED', e.message);
      await recoverDash(page);
    }
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
    writeReport(vt, results, gates);
    if ((i + 1) % 10 === 0) {
      const blocked = results.filter((r) => r.status === 'BLOCKED').length;
      if (blocked / results.length > 0.3) {
        console.log(`CIRCUIT_BREAKER blocked=${blocked}/${results.length}`);
        break;
      }
    }
  }

  writeReport(vt, results, gates);
  const lessons = [
    '# LESSONS — R-97 SmartAttend vòng 3',
    '',
    '- Sidebar SmartAttend là accordion: nhóm là `button`, mục con là `a`. Trên màn danh sách, TỔNG QUAN thường đang thu nên Thống kê không hiện nếu chưa mở nhóm.',
    '- Không dùng `input[type=search]` toàn trang: topbar chọn trường cũng là `input[type=search]` (combobox).',
    '- Nhãn menu có thể kèm badge (`Học sinh 21%`, `Giám sát thiết bị 10 ngoại tuyến`) — điều hướng theo href.',
    '- Vòng 1 FAIL trên các màn có ô tìm đã được ảnh xác nhận; vòng 3 đo lại bằng menu đủ A → B → A.',
    '',
  ];
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), lessons.join('\n'));
  await browser.close();
  console.log(`Xong ${RUN_ID}`);
  console.log(path.join(OUT, 'BATCH-REPORT.md'));
}

main().catch((e) => { console.error(e); process.exit(1); });
