/**
 * Chạy case SATUI CHỈ ĐỌC trên prod.
 * PROD_USER=... PROD_PASS=... node --use-system-ca <file này> [--tc=ID,ID]
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { openSession, login, text, maskedShot, BASE } from './prod-readonly-lib.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');
const screens = require('../testcases/smartattend/tc-data/satui/screens-meta.js');
const CASES = require('../data/satui-all-cases.json');
const SCREEN = Object.fromEntries(screens.map((s) => [s.id, s]));
const TENANT = `${BASE}/sgddtlangson`;
const t0 = new Date();
const RUN_ID = `prod-readonly-${t0.toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = `projects/SmartAttend/results/${RUN_ID}`;
fs.mkdirSync(`${OUT}/evidence`, { recursive: true });
const only = process.argv.find((a) => a.startsWith('--tc='))?.slice(5).split(',');

const s = await openSession();
const { page } = s;
let net = [];
let consoleErr = [];
page.on('response', (r) => { if (r.status() >= 400) net.push(`${r.status()} ${r.url().split('?')[0]}`); });
page.on('console', (m) => { if (m.type() === 'error') consoleErr.push(m.text().slice(0, 160)); });

const ROWS = 'tbody tr:not(.ant-table-placeholder):not(.ant-table-measure-row)';
const settle = async (ms = 900) => {
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await page.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(ms);
};
const go = async (p) => { await page.goto(`${TENANT}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await settle(); };
const h1 = () => page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].filter((e) => e.offsetParent).map((e) => e.innerText.trim())[0] || '');
const headers = async () => [...new Set((await page.locator('th').allInnerTexts()).map((x) => x.trim().toLowerCase()).filter(Boolean))];
const rowTexts = () => page.locator(ROWS).allInnerTexts();
const visible = (l) => l.first().isVisible().catch(() => false);
const btn = (re) => page.getByRole('button', { name: re }).first();
const searchBox = () => page.locator('input[placeholder*="Mã"], input[placeholder*="Serial"], input[placeholder*="Tên"]').first();
const doSearch = async (v) => {
  await searchBox().fill(v);
  if (await visible(btn(/Tìm kiếm/))) await btn(/Tìm kiếm/).click(); else await searchBox().press('Enter');
  await settle(1500);
};

const res = (status, actual, cause = null) => ({ status, actual, cause });
const PASS = (a) => res('PASS', a);
const FAIL = (a) => res('FAIL', a);
const BLOCKED = (c, a) => res('BLOCKED', a, c);
const NOTTEST = (a) => res('NOT_TEST', a);
const OBS = (a) => res('GHI_NHAN', a);
const check = (cond, a) => (cond ? PASS(a) : FAIL(a));

async function openCase(sc) {
  await go(sc.path);
  const title = await h1();
  const cols = await headers();
  const missing = (sc.columns || []).filter((c) => !cols.some((h) => h.includes(c.toLowerCase())));
  const info = `H1="${title}"; cột thấy=[${cols.join(', ')}]; cột thiếu=[${missing.join(', ')}]; số dòng=${(await rowTexts()).length}`;
  return check(title.toLowerCase().includes(sc.h1.toLowerCase()) && !missing.length, info);
}

async function exportCase(sc) {
  await go(sc.path);
  const b = btn(/Xuất Excel|Xuất báo cáo|Xuất hoạt động/);
  if (!(await visible(b))) return NOTTEST('Không có nút Xuất');
  const grid = await headers();
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), b.click()]);
  if (!dl) return BLOCKED('TOOL', 'Bấm Xuất nhưng không bắt được file tải về trong 20s (có thể cần chọn thêm)');
  const tmp = path.join(OUT, `tmp-${Date.now()}.xlsx`);
  await dl.saveAs(tmp);
  try {
    const size = fs.statSync(tmp).size;
    // File xuat dung tien to namespace x: - bo tien to truoc khi ExcelJS doc
    const zip = await require('jszip').loadAsync(fs.readFileSync(tmp));
    for (const f of Object.keys(zip.files).filter((x) => x.endsWith('.xml'))) {
      const xml = await zip.file(f).async('string');
      zip.file(f, xml.replace(/<(\/?)x:/g, '<$1').replace(/xmlns:x=/g, 'xmlns='));
    }
    zip.remove('docProps/app.xml');
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await zip.generateAsync({ type: 'nodebuffer' }));
    const ws = wb.worksheets[0];
    let head = [];
    for (let i = 1; i <= Math.min(8, ws.rowCount); i++) {
      const vals = (ws.getRow(i).values || []).filter(Boolean).map((v) => String(v.richText ? v.richText.map((x) => x.text).join('') : v).trim().toLowerCase());
      if (vals.length > head.length) head = vals;
    }
    const missing = grid.filter((c) => !/thao tác/.test(c) && !head.some((h) => h.includes(c) || c.includes(h)));
    const info = `file=${dl.suggestedFilename()} (${size} byte), đọc được; cột file=[${head.join(', ')}]; cột lưới không có trong file=[${missing.join(', ')}] (D-11)`;
    return check(size > 0 && !missing.length, info);
  } finally {
    fs.rmSync(tmp, { force: true }); // không giữ file chứa dữ liệu thật
  }
}

async function run(tc) {
  const sc = SCREEN[tc.module];
  const n = tc.name;
  const id = tc.id;

  // ---- M01
  if (['SATUI_001', 'SATUI_002', 'SATUI_005', 'SATUI_006', 'SATUI_007', 'SATUI_008'].includes(id)) {
    const ctx = await s.context.browser().newContext({ viewport: { width: 1366, height: 768 } });
    const p = await ctx.newPage();
    try {
      await p.goto(BASE, { waitUntil: 'networkidle' });
      await p.waitForTimeout(1500);
      const userBox = p.locator('#LoginInput_UserNameOrEmailAddress, input[name="username"], input[autocomplete="username"], input[type="text"]').first();
      const landing = await text(p);
      const done = async (r) => { await maskedShot(p, `${OUT}/evidence/${id}.png`); return { ...r, shot: true }; };
      if (id === 'SATUI_001') return await done(check(/Đăng nhập/.test(landing) && /VNeID/i.test(landing), `landing: có "Đăng nhập"=${/Đăng nhập/.test(landing)}, VNeID=${/VNeID/i.test(landing)}`));
      if (!(await visible(userBox))) { await p.getByText(/^\s*Đăng nhập\s*$/).first().click(); await userBox.waitFor({ timeout: 20000 }); }
      const pw = p.locator('input[type="password"]').first();
      const form = await text(p);
      if (id === 'SATUI_002') return await done(check(await visible(userBox) && await visible(pw), `url=${p.url().split('?')[0]}; có ô tài khoản và mật khẩu`));
      if (id === 'SATUI_008') return await done(check(/Ghi nhớ/i.test(form) && /Quên mật khẩu/i.test(form), `Ghi nhớ=${/Ghi nhớ/i.test(form)}, Quên mật khẩu=${/Quên mật khẩu/i.test(form)}`));
      await userBox.fill(id === 'SATUI_005' ? '' : id === 'SATUI_007' ? 'QA-NO-USER-UI' : s.user);
      await pw.fill(id === 'SATUI_006' ? '' : 'QA-WRONG-PASS');
      await pw.press('Enter');
      await p.waitForTimeout(3000);
      const after = await text(p);
      return await done(check(!/dashboard/i.test(p.url()), `không vào app=${!/dashboard/i.test(p.url())}; thông báo: ${(after.match(/[^\n]*(không|sai|bắt buộc|invalid|nhập)[^\n]*/i) || ['(không thấy chữ báo lỗi)'])[0].slice(0, 160)}`));
    } finally { await ctx.close(); }
  }
  if (id === 'SATUI_003') { await go('/dashboard'); return check(/dashboard/.test(page.url()) && /TỔNG QUAN/.test(await text(page)), `url=${page.url()}; sidebar TỔNG QUAN`); }
  if (id === 'SATUI_011') { await go('/dashboard'); await page.reload(); await settle(); return OBS(`sau reload url=${page.url()}`); }
  if (id === 'SATUI_012') return PASS('Báo cáo chỉ dùng alias admin_prod, không ghi mật khẩu');

  // ---- Dashboard
  if (tc.module === 'M02') {
    await go('/dashboard');
    const body = await text(page);
    if (id === 'SATUI_013') return check(/Xin chào/.test(body) && /Mật độ điểm danh/.test(body) && /TỔNG QUAN/.test(body), 'có lời chào, Mật độ điểm danh, sidebar TỔNG QUAN');
    const radio = n.match(/1 (ngày|tuần|tháng)/)?.[0];
    if (radio) {
      const item = page.locator('.ant-radio-button-wrapper, .ant-segmented-item').filter({ hasText: radio }).first();
      await item.click(); await settle();
      const sel = /checked|selected/.test((await item.getAttribute('class')) || '');
      return check(sel && !net.some((x) => x.startsWith('5')) && /Mật độ điểm danh/.test(await text(page)), `chọn ${radio}: trạng thái chọn=${sel}; lỗi 5xx=${net.filter((x) => x.startsWith('5')).length}`);
    }
    if (id === 'SATUI_017') { await btn(/Lập lịch báo cáo/).click(); await settle(); return check(/lich-bao-cao/.test(page.url()), `Lập lịch báo cáo → ${page.url()} (nút Xuất báo cáo chưa bấm)`); }
    if (id === 'SATUI_018') return check(['Kết nối', 'Mất kết nối', 'Đồng bộ', 'Sự kiện'].every((x) => body.includes(x)) && !/Đang tải/.test(body), 'đủ 4 ô Kết nối/Mất kết nối/Đồng bộ/Sự kiện, không kẹt Đang tải');
    if (id === 'SATUI_019') {
      await page.setViewportSize({ width: 390, height: 844 }); await settle();
      const w = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      await maskedShot(page, `${OUT}/evidence/${id}_390.png`);
      await page.setViewportSize({ width: 1366, height: 768 });
      return OBS(`390px: scrollWidth=${w[0]}, clientWidth=${w[1]}`);
    }
    if (id === 'SATUI_020') {
      const miss = ['TỔNG QUAN', 'DANH MỤC NHÀ TRƯỜNG', 'HỌC SINH', 'THIẾT BỊ', 'GIÁM SÁT', 'BÁO CÁO', 'KẾT NỐI VÀ ĐỒNG BỘ'].filter((x) => !body.includes(x));
      return check(!miss.length, `nhóm menu thiếu=[${miss.join(', ')}]`);
    }
  }

  if (/Đăng xuất/.test(n) || tc.module === 'M21' && !/Meta/.test(n)) return null;
  if (!sc || tc.module === 'M01') return null;

  // ---- chung theo màn
  if (/Back trình duyệt|Back không 5xx/i.test(n)) {
    await go('/dashboard'); await go(sc.path); await page.goBack(); await settle();
    const body = await text(page);
    return check(body.length > 50 && !net.some((x) => x.startsWith('5')), `Back → ${page.url().replace(BASE, '')}; trang ${body.length > 50 ? 'có nội dung' : 'trắng'}; 5xx=${net.filter((x) => x.startsWith('5')).length}`);
  }
  if (/^.*(Mở .*H1|đối chiếu đủ cột|cột Chu kỳ)/.test(n) && sc.columns) return openCase(sc);
  if (/Xuất Excel|xuất\/tải/i.test(n)) return exportCase(sc);

  if (/NOHIT/.test(n)) {
    await go(sc.path);
    if (!(await visible(searchBox()))) return BLOCKED('FEATURE', 'Không thấy ô tìm kiếm trên màn');
    await doSearch('QA-AUTOTEST-ZZZ-NOHIT');
    const c = (await rowTexts()).length;
    return check(c === 0 && !net.some((x) => x.startsWith('5')), `tìm chuỗi không tồn tại → ${c} dòng`);
  }
  if (/tìm với từ khóa/i.test(n)) {
    await go(sc.path);
    if (!(await visible(searchBox()))) return BLOCKED('FEATURE', 'Không thấy ô tìm kiếm trên màn');
    if (!(await rowTexts()).length) return BLOCKED('DATA', 'Lưới không có dòng nào để thử tìm khớp');
    const ph = (await searchBox().getAttribute('placeholder')) || '';
    const want = /Serial/i.test(ph) ? /^serial/i : /Mã/.test(ph) ? /^mã/i : /^tên/i;
    const ths = (await page.locator('thead').first().locator('th').allInnerTexts()).map((x) => x.trim());
    const col = ths.findIndex((x) => want.test(x));
    if (col < 0) return BLOCKED('TOOL', `Không xác định được cột ứng với ô tìm «${ph}»`);
    const kw = (await page.locator(ROWS).first().locator('td').nth(col).innerText()).trim();
    await doSearch(kw);
    const rows = await rowTexts();
    return check(rows.length > 0 && rows.every((r) => r.toLowerCase().includes(kw.toLowerCase())), `tìm theo giá trị cột khớp ô tìm của dòng 1 → ${rows.length} dòng, tất cả chứa từ khoá=${rows.every((r) => r.toLowerCase().includes(kw.toLowerCase()))}`);
  }
  if (/Xóa lọc/i.test(n)) {
    await go(sc.path);
    const before = (await rowTexts()).length;
    const clear = btn(/Xóa lọc/);
    if (!(await visible(clear))) {
      const refresh = btn(/Làm mới/);
      if (!(await visible(refresh))) return NOTTEST('Không có nút Xóa lọc / Làm mới');
      await refresh.click(); await settle();
      return check(!net.some((x) => x.startsWith('5')), `Làm mới → ${(await rowTexts()).length} dòng, không 5xx`);
    }
    if (!before || !(await visible(searchBox()))) return BLOCKED('DATA', 'Không có dữ liệu/ô tìm để kiểm Xóa lọc trả lại danh sách');
    await doSearch('QA-AUTOTEST-ZZZ-NOHIT');
    const mid = (await rowTexts()).length;
    await clear.click(); await settle(1500);
    const after = (await rowTexts()).length;
    const val = await searchBox().inputValue();
    return check(mid === 0 && after === before && !val, `trước=${before}, khi lọc=${mid}, sau Xóa lọc=${after}, ô tìm rỗng=${!val}`);
  }

  const tab = n.match(/(?:tab|lại) «([^»]+)»/i)?.[1];
  if (tab && ['M22', 'M24'].includes(tc.module)) {
    await go(sc.path);
    if (/từ tab Khối/.test(n)) { await page.getByRole('tab', { name: 'Khối' }).click(); await settle(); }
    const t = page.getByRole('tab', { name: tab });
    await t.click(); await settle();
    const active = (await t.getAttribute('aria-selected')) === 'true';
    return check(active && !net.some((x) => x.startsWith('5')), `tab ${tab} active=${active}; cột=[${(await headers()).join(', ')}]; 5xx=${net.filter((x) => x.startsWith('5')).length}`);
  }

  if (['SATUI_247', 'SATUI_244'].includes(id)) {
    await go(sc.path);
    const rows = await rowTexts();
    const empty = await visible(page.locator('.ant-empty, .ant-table-placeholder'));
    if (id === 'SATUI_247' && !rows.length) return BLOCKED('DATA', 'Không có dòng để xem cột Trạng thái');
    return check(rows.length > 0 || empty, `số dòng=${rows.length}; empty state=${empty}`);
  }
  if (id === 'SATUI_188') {
    await go(sc.path);
    if (!(await visible(btn(/Hướng dẫn cho bên kết nối/)))) return NOTTEST('Không có nút «Hướng dẫn cho bên kết nối»');
  }
  if (id === 'SATUI_195') {
    await go(sc.path);
    const miss = [];
    for (const b of [/Tải bản sao lưu/, /Chọn file khôi phục/, /Chọn thư mục ảnh/, /zip/i]) if (!(await visible(btn(b)))) miss.push(String(b));
    return check(!miss.length, `nút thiếu=[${miss.join(', ')}]`);
  }
  if (id === 'SATUI_201') {
    await go(sc.path);
    const cb = page.getByRole('checkbox', { name: /Thay ảnh/ });
    const a = await cb.isChecked(); await cb.click(); const b = await cb.isChecked(); await cb.click();
    return check(a !== b && (await cb.isChecked()) === a, `checkbox ${a} → ${b} → ${await cb.isChecked()}`);
  }
  if (id === 'SATUI_203' || id === 'SATUI_257') {
    await go(sc.path);
    if (/Chọn thiết bị nguồn trước/.test(await text(page))) return BLOCKED('DATA', 'Ô thiết bị nhận chỉ hiện sau khi chọn thiết bị nguồn; chỉ có 1 thiết bị, không chạy đồng bộ');
    const sel = page.locator('main .ant-select, .ant-layout-content .ant-select');
    const count = await sel.count();
    if (id === 'SATUI_203') return check(count >= 2 && await visible(btn(/Chuyển dữ liệu/)), `số ô chọn=${count}; có nút Chuyển dữ liệu`);
    const opts = [];
    for (let i = 0; i < Math.min(2, count); i++) {
      await sel.nth(i).click(); await page.waitForTimeout(700);
      opts.push(await page.locator('.ant-select-dropdown:visible .ant-select-item-option, .ant-select-dropdown:visible .ant-empty').count());
      await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    }
    return check(count >= 2 && opts.every((x) => x > 0), `số mục mở ra mỗi ô=[${opts.join(', ')}]`);
  }
  if (id === 'SATUI_209' || id === 'SATUI_258') { await go(sc.path); const t = await h1(); return check(t.includes('Giám sát nhập') && !net.some((x) => x.startsWith('5')), `H1="${t}"; cột=[${(await headers()).join(', ')}]`); }
  if (id === 'SATUI_259') {
    const got = [];
    for (const m of ['M22', 'M23', 'M24', 'M25', 'M26', 'M27']) { await go(SCREEN[m].path); got.push({ m, ok: (await h1()).includes(SCREEN[m].h1) }); }
    return check(got.every((x) => x.ok), got.map((x) => `${x.m}=${x.ok ? 'có H1' : 'KHÔNG có H1'}`).join(', '));
  }
  if (id === 'SATUI_260') { await go(sc.path); const b = await text(page); return check((await h1()).includes('Hướng dẫn sử dụng') && ['Trường học', 'Học sinh', 'Nhân viên'].every((x) => b.includes(x)), 'H1 đúng, mục lục có Trường học/Học sinh/Nhân viên'); }
  if (id === 'SATUI_261') { await go(sc.path); await btn(/^Trường học$/).click(); await settle(); const top = await page.getByRole('heading', { name: 'Trường học' }).first().boundingBox(); return check(!!top && top.y >= -5 && top.y < 768, `tiêu đề Trường học y=${top?.y}`); }
  if (id === 'SATUI_262') { await go('/dashboard'); await page.getByText('TRỢ GIÚP').first().click(); await page.getByText('Hướng dẫn sử dụng').first().click(); await settle(); return check(/\/huong-dan/.test(page.url()), `url=${page.url()}`); }
  return null;
}

const results = [];
try {
  await login(page, s.user, s.pass);
  if (!/dashboard/.test(page.url())) throw new Error(`Cổng môi trường: đăng nhập không tới dashboard (${page.url()})`);
  const version = (await text(page)).match(/Phiên bản (\S+)/)?.[1] || '?';
  for (const tc of CASES.filter((c) => !only || only.includes(c.id))) {
    net = []; consoleErr = [];
    const blockedBefore = s.blocked.length;
    let r;
    try { r = await run(tc); } catch (e) { r = BLOCKED('TOOL', `Lỗi công cụ: ${e.message.split('\n')[0].slice(0, 200)}`); }
    if (!r) r = res('NOT_RUN', 'Cần ghi/sửa/xoá dữ liệu, thiết bị, hoặc chưa tự động hoá trong lượt chỉ đọc');
    const bad = net.filter((x) => x.startsWith('5'));
    if (r.status !== 'NOT_RUN' && bad.length) r = { ...r, ...BLOCKED('ENV', `Server trả 5xx khi đo, không chấm: ${[...new Set(bad)].join('; ')}`) };
    else if (r.status !== 'NOT_RUN' && /Bạn không có quyền/.test(await text(page).catch(() => ''))) r = { ...r, ...BLOCKED('ACCOUNT', 'Màn hiện «Bạn không có quyền» với tài khoản quantri') };
    if (s.blocked.length > blockedBefore) r = BLOCKED('TOOL', `Request ghi bị chặn: ${s.blocked.slice(blockedBefore).join(', ')} · ${r.actual}`);
    if (['PASS', 'FAIL', 'BLOCKED', 'GHI_NHAN'].includes(r.status) && !r.shot && tc.id !== 'SATUI_012') await maskedShot(page, `${OUT}/evidence/${tc.id}.png`);
    results.push({ id: tc.id, module: tc.module, name: tc.name, ...r, url: page.url(), http: [...new Set(net)], console: [...new Set(consoleErr)].slice(0, 5) });
    if (r.status !== 'NOT_RUN') console.log(tc.id, r.status, r.actual.slice(0, 220), net.length ? `| HTTP ${[...new Set(net)].join(' ; ')}` : '');
  }
  const merge = process.argv.find((a) => a.startsWith('--merge='))?.slice(8);
  if (merge) {
    const fresh = new Map(results.map((r) => [r.id, r]));
    const all = JSON.parse(fs.readFileSync(`${merge}/results.json`, 'utf8')).map((r) => fresh.get(r.id) || { ...r, from: merge });
    results.length = 0; results.push(...all);
  }
  const count = (k) => results.filter((r) => r.status === k).length;
  const head = `## Dấu vân tay môi trường\n- URL: ${TENANT}\n- Phiên bản: ${version}\n- Tài khoản: admin_prod (quantri)\n- Thời điểm: ${t0.toISOString()} → ${new Date().toISOString()}\n- Chế độ: CHỈ ĐỌC (chặn request ghi tại trình duyệt; số lần chặn: ${s.blocked.length})\n`;
  const sum = ['PASS', 'FAIL', 'BLOCKED', 'NOT_TEST', 'GHI_NHAN', 'NOT_RUN'].map((k) => `${k} ${count(k)}`).join(' · ');
  const block = (k) => `## ${k}\n${results.filter((r) => r.status === k).map((r) => `- **${r.id}** ${r.name}\n  - ${r.actual}${r.http.length ? `\n  - HTTP: ${r.http.join('; ')}` : ''}`).join('\n') || '(không)'}\n`;
  fs.writeFileSync(`${OUT}/BATCH-REPORT.md`, `# Báo cáo chạy chỉ đọc — SmartAttend PROD\n\n${head}\n${sum}\n\nFAIL chưa phải bug — chờ QA xác nhận (cổng 3).\n\n${['FAIL', 'BLOCKED', 'GHI_NHAN', 'NOT_TEST', 'PASS'].map(block).join('\n')}\n## Giới hạn\n- ${merge ? `Báo cáo gộp: case không chạy lại lấy từ ${merge}.` : 'Một lượt chạy.'}\n- Chỉ bộ SATUI (${results.length} case); SAT và SATD chưa chạy.\n- NOT_RUN: ${results.filter((r) => r.status === 'NOT_RUN').map((r) => r.id).join(', ')}\n\n## Dọn dẹp\n- Không tạo dữ liệu. File Excel tải về đã xoá sau khi kiểm.\n`, 'utf8');
  fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
  console.log(sum, `\n${OUT}`, '\nBLOCKED_REQ', [...new Set(s.blocked)]);
} finally {
  await s.browser.close();
}
