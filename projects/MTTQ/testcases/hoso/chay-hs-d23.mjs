/**
 * D-23: đo lại tab «Hồ sơ kiến nghị» (INT03_001, 016, 162 theo UI hiện tại; 052, 055, 056, 067 theo bộ 11 trạng thái;
 * 077, 111 tooltip tên dài; số liệu thẻ INT03_014) và «Chi tiết hồ sơ» INT04_016 (nút Hủy tiếp nhận ở bước tắt cờ).
 * Chỉ đọc: không tạo/sửa hồ sơ, không lưu cấu hình. Cấu hình chỉ gọi GET draft + POST compare-with-published (so sánh, không ghi).
 *   node chay-hs-d23.mjs --tham-do
 *   node chay-hs-d23.mjs [--chi=ID,...] [--day-sheet]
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
const OUT = path.join(repo, 'projects/MTTQ/results/hoso', stamp + '-d23');
const EV = path.join(OUT, 'evidence');

const SHEET = { INT03: 'Hồ sơ kiến nghị', INT04: 'Chi tiết hồ sơ' };
const BASE = process.env.MTTQ_BASE_URL?.replace(/\/+$/, '') || 'https://ubmattran-caobang.ddns.net';
const LIST = BASE + '/admin/Petitions';
const USER = process.env.MTTQ_ADMIN_USER;
const PASS = process.env.MTTQ_ADMIN_PASS;
if (!USER || !PASS) throw new Error('BLOCKED: thiếu MTTQ_ADMIN_USER / MTTQ_ADMIN_PASS trong .env');
const thamDo = process.argv.includes('--tham-do');
const chi = (process.argv.find((a) => a.startsWith('--chi=')) || '').slice(6).split(',').filter(Boolean);
const chay = (id) => !chi.length || chi.includes(id);

const TRANG_THAI = JSON.parse(fs.readFileSync(path.join(repo, 'projects/MTTQ/testcases/tongquan/tc-data-d21-trang-thai.json'), 'utf8'));
const NHAN_LOC = ['Chế độ xem', 'Từ khóa', 'Đối tượng', 'Trạng thái', 'Lĩnh vực', 'Cấp thụ lý', 'Đơn vị xử lý', 'Khoảng thời gian', 'Chỉ hồ sơ quá hạn'];
const COT = ['Mã hồ sơ', 'Người gửi', 'Địa bàn / Cấp thụ lý', 'Lĩnh vực', 'Nội dung phản ánh/kiến nghị', 'Trạng thái / Giai đoạn', 'Đơn vị đang xử lý', 'Thao tác'];
const LOC_TT = 'Đã công khai kết quả';

function selfTest() {
  if (TRANG_THAI.length !== 11 || new Set(TRANG_THAI).size !== 11) throw new Error('self-test: bộ trạng thái phải 11 nhãn khác nhau');
  if (COT.join('|') !== [...COT].join('|') || COT.length !== 8) throw new Error('self-test cột');
}
selfTest();

const cong = await fetch(BASE + '/admin/Account/Login');
if (cong.status !== 200) throw new Error('Cổng môi trường: HTTP ' + cong.status);
let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim(); } catch { commit = '?'; }

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.setDefaultTimeout(30000);
const s500 = [];
const ghi = [];
page.on('response', (r) => { if (r.status() >= 500) s500.push(r.status() + ' ' + r.url().replace(BASE, '')); });
page.on('request', (q) => {
  if (q.method() !== 'GET' && !/signalr|Account\/Login|compare-with-published/.test(q.url())) ghi.push(q.method() + ' ' + q.url().replace(BASE, ''));
});
await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
await page.fill('#password-input', PASS);
await page.click('button[type="submit"]');
await page.waitForURL((u) => !/Account\/Login/i.test(u.href), { timeout: 30000 });

let apiList = '';
page.on('request', (q) => { if (/\/api\/app\/petition\?/.test(q.url())) apiList = q.url(); });
async function moDs() {
  await page.goto(LIST, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForFunction(() => {
    const b = document.getElementById('cvPetitionListBody');
    return b && (b.querySelector('tr td') || /Không có hồ sơ/.test(document.body.innerText));
  }, null, { timeout: 30000 });
  if (!(await page.locator('#Filter').isVisible())) {
    await page.locator('#PetitionFilterToggle').click();
    await page.locator('#Filter').waitFor({ state: 'visible' });
  }
}
const wrap = (id) => page.locator(`#${id}`).locator('xpath=ancestor::span[contains(@class,"e-ddl")]');
async function shown(id) {
  const i = wrap(id).locator('input.e-input').first();
  if (await i.count()) return (await i.inputValue()).trim();
  return page.locator(`#${id}`).evaluate((el) => el.options[el.selectedIndex]?.text?.trim() || '');
}
async function openDdl(id) {
  await wrap(id).click();
  await page.locator('.e-popup-open .e-list-item').first().waitFor({ state: 'visible', timeout: 8000 });
}
const popupOpen = () => page.locator('.e-popup-open').isVisible().catch(() => false);
async function choose(id, label) {
  await openDdl(id);
  const item = page.locator('.e-popup-open .e-list-item').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }).first();
  if (!(await item.count())) { await page.keyboard.press('Escape'); return { ok: false }; }
  // click ngay khi popup Syncfusion còn chạy hiệu ứng mở thì không chọn được mục
  await page.waitForTimeout(400);
  await item.scrollIntoViewIfNeeded();
  await item.hover();
  await page.waitForTimeout(200);
  await item.click();
  await page.waitForTimeout(300);
  return { ok: true, shown: await shown(id), open: await popupOpen() };
}
async function applyFilter() {
  await Promise.all([page.waitForLoadState('networkidle'), page.getByRole('button', { name: 'Lọc', exact: true }).click()]);
  await page.waitForTimeout(1200);
}
const bang = () => page.evaluate(() => {
  const t = document.getElementById('cvPetitionListBody')?.closest('table');
  if (!t) return { cot: [], dong: [] };
  return {
    cot: [...t.querySelectorAll('thead th')].map((th) => th.innerText.trim()),
    dong: [...t.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.innerText.replace(/\s+/g, ' ').trim())).filter((r) => r.length > 1),
  };
});
async function apiAll(url, params = {}) {
  const all = [];
  let total = 0;
  for (let s = 0; s < 5000; s += 100) {
    const u = new URL(url);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    u.searchParams.set('maxResultCount', '100');
    u.searchParams.set('skipCount', String(s));
    const j = await (await context.request.get(u.href)).json();
    total = j.totalCount;
    all.push(...(j.items || []));
    if (!j.items || j.items.length < 100) break;
  }
  return { total, all };
}

await moDs();
const man = await page.evaluate(() => {
  const vis = (e) => e.offsetParent !== null;
  const sideLinks = [...document.querySelectorAll('a.lpx-menu-item-link')].filter(vis);
  const st = (a) => a && { cls: a.className.trim(), color: getComputedStyle(a).color, bg: getComputedStyle(a).backgroundColor, ten: a.innerText.trim() };
  const hs = sideLinks.find((a) => a.innerText.trim() === 'Hồ sơ kiến nghị');
  const khac = sideLinks.filter((a) => a !== hs && a.innerText.trim() && !/selected/.test(a.className)).slice(0, 3);
  return {
    tab: document.title,
    h1: (document.querySelector('h1') || {}).innerText?.trim() || '',
    menu: st(hs),
    menuKhac: khac.map(st),
    nhan: [...document.querySelectorAll('#cvPetitionFiltersBar label, #cvPetitionFiltersBar .form-label')].map((e) => e.innerText.trim()).filter(Boolean),
    the: [...document.querySelectorAll('[class*=stat], [class*=card], [class*=kpi]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /^[^\d]+ \d+$/.test(t) && t.length < 50),
    status: [...document.querySelectorAll('#Status option')].map((o) => ({ v: o.value, t: o.textContent.trim() })).filter((o) => o.v),
    loiStack: /Exception|stack trace|at \w+\.\w+\(/i.test(document.body.innerText),
  };
});
const b0 = await bang();
const cheDo = await shown('AccessMode');

if (thamDo) {
  console.log(JSON.stringify({ man, cheDo, cot: b0.cot, dong1: b0.dong[0], soDong: b0.dong.length, apiList: apiList.replace(BASE, '') }, null, 1));
  await browser.close();
  process.exit(0);
}

fs.mkdirSync(EV, { recursive: true });
const kq = [];
const thongTin = [];
const put = (id, trangThai, bangChung) => { if (!chay(id)) return; kq.push({ id, trangThai, bangChung }); console.log(id, trangThai, bangChung.slice(0, 240)); };
const shot = (f) => page.screenshot({ path: path.join(EV, f) }).catch(() => {});

// INT03_001
if (chay('INT03_001')) {
  await shot('INT03_001_man.png');
  const noi = man.menu && /selected/.test(man.menu.cls) && man.menuKhac.length && man.menuKhac.every((m) => m.color !== man.menu.color || m.bg !== man.menu.bg);
  const placeholder = b0.dong.length > 0 && b0.dong.every((r) => r.every((c) => c === '—' || c === ''));
  const ok = man.h1 === 'Danh sách hồ sơ' && noi && cheDo === 'Đang xử lý' && b0.dong.length > 0 && !placeholder && !man.loiStack;
  put('INT03_001', ok ? 'Passed' : 'Failed', `tiêu đề màn «${man.h1}» (tab «${man.tab}») · menu «Hồ sơ kiến nghị» class «${man.menu?.cls}», màu ${man.menu?.color} nền ${man.menu?.bg}; menu khác (${man.menuKhac.map((m) => m.ten).join(', ')}): màu ${man.menuKhac[0]?.color} nền ${man.menuKhac[0]?.bg} → được làm nổi=${Boolean(noi)} · Chế độ xem «${cheDo}» · bảng ${b0.dong.length} dòng, dòng đầu «${(b0.dong[0] || []).slice(0, 2).join(' | ')}» · placeholder «—»=${placeholder} · stack trace=${man.loiStack} · ảnh evidence/INT03_001_man.png`);
}

// INT03_016, INT03_162
{
  const thieu = NHAN_LOC.filter((n) => !man.nhan.includes(n));
  const thua = man.nhan.filter((n) => !NHAN_LOC.includes(n));
  const cotThieu = COT.filter((c) => !b0.cot.includes(c));
  if (chay('INT03_016')) {
    await page.locator('#cvPetitionFiltersBar').screenshot({ path: path.join(EV, 'INT03_016_nhan.png') }).catch(() => {});
    put('INT03_016', !thieu.length && !cotThieu.length ? 'Passed' : 'Failed', `nhãn bộ lọc (${man.nhan.length}): ${man.nhan.join(' · ')} · thiếu: ${thieu.join(', ') || 'không'} · nhãn khác ngoài danh sách: ${thua.join(', ') || 'không'} · cột (${b0.cot.length}): ${b0.cot.join(' · ')} · cột thiếu: ${cotThieu.join(', ') || 'không'} · ảnh evidence/INT03_016_nhan.png, INT03_001_man.png`);
  }
  if (chay('INT03_162')) {
    const dungThuTu = b0.cot.join('|') === COT.join('|');
    put('INT03_162', dungThuTu ? 'Passed' : 'Failed', `cột trái sang phải: ${b0.cot.map((c, i) => `${i + 1}.${c}`).join(' · ')} · kỳ vọng: ${COT.join(' · ')} · đúng thứ tự=${dungThuTu} · ảnh evidence/INT03_001_man.png`);
  }
}

// INT03_052
if (chay('INT03_052')) {
  await openDdl('Status');
  const items = (await page.locator('.e-popup-open .e-list-item').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  await shot('INT03_052_trang-thai.png');
  await page.keyboard.press('Escape');
  const nhan = items.filter((t) => t !== 'Tất cả');
  const trung = nhan.filter((t, i) => nhan.indexOf(t) !== i);
  const thieu = TRANG_THAI.filter((t) => !nhan.includes(t));
  const thua = nhan.filter((t) => !TRANG_THAI.includes(t));
  put('INT03_052', !trung.length && !thieu.length && !thua.length ? 'Passed' : 'Failed', `ô Trạng thái ${items.length} mục: ${items.join(' · ')} · so bộ ${TRANG_THAI.length} trạng thái hiện hành: thiếu ${thieu.join(', ') || 'không'} · thừa ${thua.join(', ') || 'không'} · trùng ${trung.join(', ') || 'không'} · ảnh evidence/INT03_052_trang-thai.png`);
}

// INT03_055, 056, 067
if (['INT03_055', 'INT03_056', 'INT03_067'].some(chay)) {
  await moDs();
  const c = await choose('Status', LOC_TT);
  await shot('INT03_055_chon.png');
  put('INT03_055', c.ok && c.shown === LOC_TT && !c.open ? 'Passed' : 'Failed', `chọn «${LOC_TT}» ở ô Trạng thái: tìm thấy mục=${c.ok} · ô hiện «${c.shown}» · danh sách còn mở=${c.open} · ảnh evidence/INT03_055_chon.png`);
  await applyFilter();
  const sau = await shown('Status');
  const api = await apiAll(apiList, { status: 'PUBLISHED' });
  const iTT = COT.indexOf('Trạng thái / Giai đoạn');
  const dong = [];
  for (let i = 0; i < 30; i++) {
    const b = await bang();
    dong.push(...b.dong);
    const next = page.locator('.cv-al-pager .page-item:not(.disabled) .page-link', { hasText: '»' }).first();
    if (!(await next.count())) break;
    await next.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);
  }
  await shot('INT03_056_sau-loc.png');
  const sai = dong.filter((r) => !(r[iTT] || '').includes(LOC_TT));
  put('INT03_056', sau === LOC_TT && dong.length > 0 && !sai.length ? 'Passed' : 'Failed', `lọc Trạng thái «${LOC_TT}» rồi bấm Lọc: ô hiện «${sau}» · đọc ${dong.length} dòng qua mọi trang (API status=PUBLISHED trong chế độ xem Đang xử lý: ${api.total}) · dòng không mang nhãn «${LOC_TT}»: ${sai.length ? sai.slice(0, 3).map((r) => r[0] + ' «' + r[iTT] + '»').join('; ') : 'không'} · ví dụ dòng đầu: ${dong[0] ? dong[0][0] + ' «' + dong[0][iTT] + '»' : '—'} · ảnh evidence/INT03_056_sau-loc.png`);
  put('INT03_067', sau === LOC_TT ? 'Passed' : 'Failed', `sau khi bấm Lọc với «${LOC_TT}», đọc lại ô Trạng thái: «${sau}» · ảnh evidence/INT03_056_sau-loc.png`);
}

// INT03_077 (Lĩnh vực), INT03_111 (Đơn vị xử lý): tên dài trong droplist
for (const [id, ddl, ten] of [['INT03_077', 'CategoryId', 'Lĩnh vực'], ['INT03_111', 'AssignedOrganizationUnitId', 'Đơn vị xử lý']]) {
  if (!chay(id)) continue;
  await moDs();
  await openDdl(ddl);
  const ds = await page.evaluate(() => [...document.querySelectorAll('.e-popup-open .e-list-item')].map((li, i) => ({
    i, text: li.innerText.trim(), cat: li.scrollWidth > li.clientWidth + 1, overflow: getComputedStyle(li).textOverflow,
    title: li.getAttribute('title') || li.querySelector('[title]')?.getAttribute('title') || '',
  })));
  const dai = [...ds].sort((a, b) => b.text.length - a.text.length)[0];
  const cat = ds.filter((d) => d.cat);
  const muc = cat.sort((a, b) => b.text.length - a.text.length)[0] || dai;
  const li = page.locator('.e-popup-open .e-list-item').nth(muc.i);
  await li.scrollIntoViewIfNeeded();
  await li.hover();
  await page.waitForTimeout(1500);
  const tip = await page.evaluate(() => [...document.querySelectorAll('.e-tooltip-wrap, [role=tooltip], .tooltip.show, .tippy-box')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.trim()).join(' | '));
  await shot(`${id}_ten-dai.png`);
  await page.keyboard.press('Escape');
  const coTip = Boolean(muc.title || tip);
  const ok = !muc.cat || coTip;
  put(id, ok ? 'Passed' : 'Failed', `ô ${ten} ${ds.length} mục · mục bị cắt: ${cat.length} · mục dài nhất bị cắt «${muc.text}» (${muc.text.length} ký tự, text-overflow ${muc.overflow}, bị cắt=${muc.cat}) · thuộc tính title «${muc.title || ''}» · rê chuột 1,5 giây: tooltip «${tip || 'không có'}» · ảnh evidence/${id}_ten-dai.png`);
}

// INT03_014: thông tin cho QA, không chấm
if (chay('INT03_014')) {
  const sum = apiList.replace('/api/app/petition?', '/api/app/petition/summary?');
  const goc = await (await context.request.get(sum)).json();
  const theo = {};
  for (const s of ['NEW', 'CLASSIFIED_MTTQ', 'CLASSIFIED_HDND', 'ASSIGNED_UBND', 'IN_PROGRESS', 'AWAITING_EVALUATION', 'WAITING_EVALUATION', 'PUBLIC_DONE', 'PUBLISHED', 'CANCELLED', 'CENTRAL_FOLLOWING']) {
    const u = new URL(sum); u.searchParams.set('status', s);
    theo[s] = await (await context.request.get(u.href)).json();
  }
  const nhom = (k) => Object.entries(theo).filter(([, v]) => v[k] > 0).map(([s, v]) => `${s} ${v[k]}`).join(' + ') || 'không';
  const ngoai = Object.entries(theo).filter(([, v]) => v.total > 0 && !v.newlyReceived && !v.inProgress && !v.done).map(([s, v]) => `${s} ${v.total}`).join(', ');
  await moDs();
  await shot('INT03_014_the.png');
  thongTin.push(`INT03_014 (không chấm, chờ QA): thẻ trên màn: ${man.the.join(' · ')} · API summary: ${JSON.stringify(goc)} · Mới tiếp nhận = ${nhom('newlyReceived')} · Đang xử lý = ${nhom('inProgress')} · Đã phản hồi/giải quyết = ${nhom('done')} · không thuộc thẻ nào ngoài Tổng: ${ngoai || 'không'} · AWAITING_EVALUATION hiện ${theo.AWAITING_EVALUATION.total} hồ sơ nên chưa biết thuộc thẻ nào · ảnh evidence/INT03_014_the.png`);
  console.log(thongTin.at(-1));
}

// INT04_016: hồ sơ có sẵn ở bước Phân loại MTTQ tỉnh / HĐND tỉnh, đối chiếu cờ hủy trong QT_TINH
if (chay('INT04_016')) {
  const api = await page.evaluate(async (base) => {
    const r = await fetch(base + '/admin/api/app/process-definition/draft?code=QT_TINH');
    const d = await r.json();
    const tok = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
    const c = await fetch(base + '/admin/api/app/process-definition/compare-with-published', {
      method: 'POST', headers: { 'Content-Type': 'application/json', RequestVerificationToken: tok, 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify({ code: d.code, name: d.name, description: d.description, isEntryProcess: d.isEntryProcess, unitLevelCode: d.unitLevelCode, isActive: d.isActive, version: d.version, steps: d.steps, transitions: d.transitions, stepActions: d.stepActions }),
    });
    return { d, cmpStatus: c.status, cmp: await c.json().catch(() => null) };
  }, BASE);
  const lech = (api.cmp?.addedCount ?? NaN) + (api.cmp?.removedCount ?? NaN) + (api.cmp?.modifiedCount ?? NaN);
  const steps = api.d.steps || [];
  const tenBuoc = (a) => {
    const s = steps.find((x) => x.code === a.stepCode || x.id === a.stepId || x.code === a.stepId);
    return s ? `${s.code} ${s.name}` : (a.stepCode || a.stepId);
  };
  const huy = (api.d.stepActions || []).filter((a) => /cancel/i.test(a.actionCode || a.code || a.actionType || ''));
  const buocHuy = huy.map(tenBuoc);
  if (!huy.length) console.log('stepActions mẫu:', JSON.stringify((api.d.stepActions || []).slice(0, 3)));
  const { all } = await apiAll(apiList);
  const chon = ['Phân loại tại MTTQ tỉnh', 'Phân loại tại HĐND tỉnh'].map((g) => all.find((x) => x.workflowStageLabel === g)).filter(Boolean);
  const kqHs = [];
  for (const h of chon) {
    await page.goto(`${BASE}/admin/Petitions/Detail/${h.id}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const coNut = await page.locator('button:visible, a.btn:visible').filter({ hasText: /^\s*Hủy tiếp nhận\s*$/ }).count();
    const f = `INT04_016_${h.currentStepCode}.png`;
    const nut = page.locator('button:visible, a.btn:visible').filter({ hasText: /^\s*Hủy tiếp nhận\s*$/ }).first();
    if (coNut) await nut.scrollIntoViewIfNeeded();
    await shot(f);
    kqHs.push({ ma: h.petitionId, buoc: `${h.currentStepCode} ${h.workflowStageLabel}`, coNut: coNut > 0, f, batCo: buocHuy.some((b) => b.startsWith(h.currentStepCode + ' ')) });
  }
  const sai = kqHs.filter((k) => k.coNut && !k.batCo);
  const du = kqHs.length === 2 && lech === 0 && huy.length > 0;
  put('INT04_016', !du ? 'Blocked' : sai.length ? 'Failed' : 'Passed', `QT_TINH: bước bật «Cho phép hủy hồ sơ tại bước này»: ${buocHuy.join(', ') || 'không đọc được'} · bản nháp so với bản đã xuất bản: ${Number.isNaN(lech) ? 'không so được HTTP ' + api.cmpStatus : lech + ' khác biệt'} (${api.cmp?.headline || ''}) · hồ sơ có sẵn (không tạo mới, không bấm hủy): ${kqHs.map((k) => `${k.ma} bước ${k.buoc}, bước bật cờ=${k.batCo}, có nút «Hủy tiếp nhận»=${k.coNut} (evidence/${k.f})`).join(' · ')}`);
}

await browser.close();

const loiVeSinh = [];
for (let i = 1; i < kq.length; i++) if (kq[i].bangChung === kq[i - 1].bangChung) loiVeSinh.push(kq[i].id + ' trùng bằng chứng với ' + kq[i - 1].id);
for (const r of kq) if (!r.bangChung || r.bangChung.length < 30 || /Đang tải|Loading/.test(r.bangChung) || r.bangChung.includes(PASS)) loiVeSinh.push(r.id + ' bằng chứng rỗng/ngắn/mẫu/lộ mật khẩu');
if (s500.length) loiVeSinh.push('có phản hồi 5xx: ' + s500.slice(0, 3).join(', '));
if (ghi.length) loiVeSinh.push('có request ghi ngoài dự kiến: ' + ghi.slice(0, 3).join(', '));
const dem = kq.reduce((a, r) => ((a[r.trangThai] = (a[r.trangThai] || 0) + 1), a), {});
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ dem, kq, thongTin }, null, 2));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
  '# Báo cáo kiểm thử — MTTQ Hồ sơ kiến nghị + Chi tiết hồ sơ (đo lại theo D-23)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${LIST} (cổng đăng nhập HTTP ${cong.status})`,
  `- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: ${commit}`,
  `- Thời điểm: ${new Date().toISOString()}`,
  '- Tài khoản: admin (alias quản trị UAT, đọc từ .env, không ghi mật khẩu ra file)',
  '- Trình duyệt: Chromium headless 1440×900. Lane: ui',
  '',
  '## Cổng',
  `- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: ${loiVeSinh.length ? 'KHÔNG SẠCH — ' + loiVeSinh.join('; ') : 'SẠCH'}`,
  '- Chỉ đọc: không tạo/sửa hồ sơ, không bấm Hủy tiếp nhận, không lưu cấu hình (chỉ GET draft + POST compare-with-published). Không có QA-AUTOTEST cần dọn. Ảnh không commit.',
  '',
  '## Số liệu',
  `- ${kq.length} case · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '',
  '## Chi tiết',
  ...kq.map((r) => `- ${r.id} **${r.trangThai}**: ${r.bangChung}`),
  '',
  ...(thongTin.length ? ['## Thông tin cho QA (không chấm)', ...thongTin.map((t) => '- ' + t), ''] : []),
].join('\n'));
console.log(JSON.stringify(dem), loiVeSinh.length ? 'VE SINH: ' + loiVeSinh.join('; ') : 've sinh sach', path.relative(repo, OUT));

if (process.argv.includes('--day-sheet')) {
  if (loiVeSinh.length) throw new Error('Không đẩy sheet khi vệ sinh dữ liệu không sạch');
  const goi = async (a, b) => { for (let i = 1; ; i++) { try { return await ghiSheet(a, b); } catch (e) { if (i >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 15000 * i)); } } };
  for (const r of kq) await goi('ghiKetQua', { chucNang: SHEET[r.id.slice(0, 5)], id: r.id, trangThai: r.trangThai, moiTruong: BASE, taiKhoan: 'admin', bangChung: r.bangChung, ghiChu: 'Đo lại D-23 · ' + path.relative(repo, OUT).replace(/\\/g, '/') });
  for (const s of Object.values(SHEET)) console.log('sheet', s, JSON.stringify((await goi('xemSheet', { chucNang: s })).dem));
}
