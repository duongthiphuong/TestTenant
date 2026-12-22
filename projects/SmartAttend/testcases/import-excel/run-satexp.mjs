/**
 * Run SATEXP export cases on SmartAttend staging.
 * Evidence + JSON in results/export-satexp-20261222/
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import XLSX from 'xlsx';
import {
  BASE, SCREENS, login, gotoScreen, readGrid, exportExcel, readXlsx, uploadAndPreview, confirmImport,
  closeModal, searchList, clearSearch, deleteRows, waitTableIdle,
} from './sat-lib.mjs';

const require = createRequire(import.meta.url);
const { CASES, SCREEN_META, PAGING, ORDER, SCHOOL } = require('./satexp-cases.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, 'testdata-export-20261222');
const OUT = path.join(__dirname, '../../results/export-satexp-20261222');
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(EVID, { recursive: true });

const LEGACY_LEFTOVERS = [
  { screen: 'M23', keyword: 'QA-AUTOTEST-CA-LOAI' },
  { screen: 'M24', keyword: 'QA-AUTOTEST-TOANSO' },
  { screen: 'M03', keyword: 'QA-AUTOTEST-TRUONG' },
];

// ---------- so khớp ----------
const norm = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().replace(/^—$/, '');
const normHeader = (h) => norm(h).toLowerCase();

function mapSpec(spec) {
  return Array.isArray(spec) ? { cols: spec, value: true, time: false } : { value: true, time: false, ...spec };
}

export function compareGridFile(grid, file, meta) {
  const gridIdx = {};
  grid.headers.forEach((h, i) => { if (norm(h)) gridIdx[norm(h).toUpperCase()] = i; });
  const fileHeaders = file.headers.map(normHeader);
  const missingCols = [];
  const pairs = [];
  for (const [gcol, raw] of Object.entries(meta.map)) {
    const spec = mapSpec(raw);
    const fi = spec.cols.map((c) => fileHeaders.indexOf(c.toLowerCase())).find((i) => i >= 0);
    if (fi === undefined) { missingCols.push(spec.cols[0]); continue; }
    if (gridIdx[gcol] === undefined) continue;
    pairs.push({ gcol, gi: gridIdx[gcol], fi, spec });
  }
  const unknownGridCols = Object.keys(gridIdx).filter((g) => !meta.map[g]);
  const forbidden = (meta.forbid || []).filter((c) => fileHeaders.includes(c.toLowerCase()));

  const fileRows = file.rows.map((r) => r.map(norm));
  const mismatches = [];
  for (const row of grid.rows) {
    const want = pairs.filter((p) => p.spec.value).map((p) => {
      let g = norm(row[p.gi]);
      if (p.spec.time) g = g.slice(0, 5);
      return { ...p, g };
    });
    const hit = fileRows.find((fr) => want.every((w) => fr[w.fi] === w.g));
    if (!hit) {
      let best = null; let bestScore = -1;
      for (const fr of fileRows) {
        const score = want.filter((w) => fr[w.fi] === w.g).length;
        if (score > bestScore) { best = fr; bestScore = score; }
      }
      const diffs = best ? want.filter((w) => best[w.fi] !== w.g).map((w) => `${w.gcol}: lưới «${w.g}» / file «${best[w.fi]}»`) : ['không có dòng nào trong file'];
      mismatches.push({ row: row.map(norm).filter(Boolean).slice(0, 3).join(' | '), diffs });
    }
  }
  return { missingCols, unknownGridCols, forbidden, mismatches, gridRows: grid.rows.length, fileRows: file.rows.length };
}

function selfTest() {
  const meta = { map: { 'MÃ': ['Mã'], 'TÊN': ['Tên'], 'GIỜ': { cols: ['Giờ'], time: true }, 'TRẠNG THÁI': ['Trạng thái'] }, forbid: ['Mã thẻ'] };
  const grid = { headers: ['', 'MÃ', 'TÊN', 'GIỜ', 'TRẠNG THÁI', ''], rows: [['', 'A1', 'Tên  Một', '07:00:00', 'Hoạt động', ''], ['', 'B2', '—', '08:00:00', 'Vô hiệu', '']] };
  const ok = compareGridFile(grid, { headers: ['Mã', 'Tên', 'Giờ', 'Trạng thái'], rows: [['A1', 'Tên Một', '07:00', 'Hoạt động'], ['B2', '', '08:00', 'Vô hiệu']] }, meta);
  const bad = compareGridFile(grid, { headers: ['Mã', 'Tên', 'Giờ', 'Mã thẻ'], rows: [['A1', 'Tên Hai', '07:00', '']] }, meta);
  const checks = [
    ok.missingCols.length === 0 && ok.mismatches.length === 0 && ok.forbidden.length === 0,
    bad.missingCols.includes('Trạng thái'),
    bad.forbidden.includes('Mã thẻ'),
    bad.mismatches.length === 2,
  ];
  if (checks.some((c) => !c)) throw new Error('SELF-TEST bộ so khớp FAIL: ' + JSON.stringify({ ok, bad, checks }));
}

// ---------- dữ liệu ----------
function writeXlsx(name, sheet, headers, rows) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...rows]), sheet);
  const fp = path.join(DATA, name);
  XLSX.writeFile(wb, fp);
  return fp;
}

function seedKeyword(id) {
  const m = SCREEN_META[id];
  return m.seed.rows[0][m.seed.headers.indexOf(m.key)];
}

async function shot(page, name) {
  const fp = path.join(EVID, name);
  await page.screenshot({ path: fp, fullPage: true }).catch(() => {});
  return fp;
}

async function hasSearchBox(page) {
  return (await page.locator('input[placeholder*="Mã"], input[placeholder*="Tên"], input[placeholder*="tìm" i]').count()) > 0;
}

async function importSeed(page, id, fp, label) {
  await gotoScreen(page, id);
  const { preview, text } = await uploadAndPreview(page, fp);
  await shot(page, `seed-${label}-preview.png`);
  if ((preview.error || 0) > 0 || ((preview.add || 0) + (preview.update || 0)) < 1) {
    await closeModal(page);
    return { ok: false, preview, text: text.slice(0, 400) };
  }
  await confirmImport(page);
  return { ok: true, preview };
}

// ---------- case ----------
const ctx = { exports: {}, grids: {}, seeds: {} };

async function exportScreen(page, id, tag) {
  const fp = path.join(EVID, `${tag}.xlsx`);
  const dl = await exportExcel(page, fp);
  return { ...readXlsx(fp), fp, suggested: dl.suggested };
}

async function runColumns(page, tc) {
  const meta = SCREEN_META[tc.screen];
  await gotoScreen(page, tc.screen);
  const grid = await readGrid(page);
  const gridShot = await shot(page, `${tc.id}-grid.png`);
  const file = await exportScreen(page, tc.screen, `${tc.id}-export`);
  ctx.exports[tc.screen] = file;
  ctx.grids[tc.screen] = grid;
  const cmp = compareGridFile(grid, file, meta);
  const seedSeen = meta.seed ? file.rows.some((r) => r.map(norm).includes(seedKeyword(tc.screen))) : true;
  const problems = [];
  if (cmp.missingCols.length) problems.push(`File thiếu cột: ${cmp.missingCols.join(', ')}`);
  if (cmp.forbidden.length) problems.push(`File thừa cột: ${cmp.forbidden.join(', ')}`);
  if (cmp.mismatches.length) problems.push(`Lệch giá trị ${cmp.mismatches.length}/${cmp.gridRows} dòng: ${cmp.mismatches.map((m) => `[${m.row}] ${m.diffs.join('; ')}`).join(' || ')}`);
  if (!seedSeen) problems.push(`Không thấy dòng seed ${seedKeyword(tc.screen)} trong file`);
  if (!grid.rows.length) problems.push('Lưới trống — không có dòng để đối chiếu giá trị');
  const note = `file=${file.suggested} · sheet=${file.sheets.join('/')} · header file=${file.headers.join('|')} · lưới ${cmp.gridRows} dòng / file ${cmp.fileRows} dòng${cmp.unknownGridCols.length ? ` · cột lưới chưa map: ${cmp.unknownGridCols.join(', ')}` : ''}`;
  return { status: problems.length ? 'Failed' : 'Passed', actual: problems.join(' · '), note, evidence: [gridShot, file.fp] };
}

async function runRoundtrip(page, tc) {
  const file = ctx.exports[tc.screen];
  if (!file) return { status: 'Blocked', actual: 'Không có file xuất từ case W0 cùng màn' };
  await gotoScreen(page, tc.screen);
  const { preview, text } = await uploadAndPreview(page, file.fp);
  const sp = await shot(page, `${tc.id}-preview.png`);
  await closeModal(page);
  const ok = preview.error === 0 && preview.add === 0 && preview.update === 0;
  const summary = `Tổng ${preview.total} · Thêm ${preview.add} · Cập nhật ${preview.update} · Không đổi ${preview.unchanged} · Lỗi ${preview.error} (file ${file.rows.length} dòng)`;
  const reasons = (text.split(/LÝ DO/i)[1] || '').split('Tải báo cáo lỗi')[0].replace(/\s+/g, ' ').trim();
  return {
    status: ok ? 'Passed' : 'Failed',
    actual: ok ? '' : `${summary}${reasons ? ` · Lý do: ${reasons.slice(0, 400)}` : ''}`,
    note: summary,
    evidence: [sp, file.fp],
  };
}

async function runFilterSearch(page, tc) {
  await gotoScreen(page, tc.screen);
  const grid = await searchList(page, tc.keyword);
  const sp = await shot(page, `${tc.id}-grid.png`);
  const file = await exportScreen(page, tc.screen, `${tc.id}-export`);
  await clearSearch(page);
  const key = SCREEN_META[tc.screen].key.toLowerCase();
  const ki = file.headers.map((h) => h.toLowerCase()).indexOf(key);
  const fileKeys = file.rows.map((r) => norm(r[ki]));
  const outside = fileKeys.filter((k) => !k.includes(tc.keyword));
  const ok = grid.rows.length >= 1 && outside.length === 0 && file.rows.length === grid.rows.length;
  return {
    status: ok ? 'Passed' : 'Failed',
    actual: ok ? '' : `Lưới ${grid.rows.length} dòng sau tìm; file ${file.rows.length} dòng; dòng ngoài kết quả tìm: ${outside.slice(0, 8).join(', ')}${outside.length > 8 ? '…' : ''}`,
    note: `lưới ${grid.rows.length} dòng · file ${file.rows.length} dòng`,
    evidence: [sp, file.fp],
  };
}

async function runFilterStatus(page, tc) {
  await gotoScreen(page, tc.screen);
  const sel = page.locator('.ant-select:visible').filter({ hasText: /Tất cả trạng thái|Hoạt động|Vô hiệu/ }).first();
  await sel.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: tc.status }).first().click();
  await page.locator('button:visible').filter({ hasText: /Tìm kiếm/ }).first().click();
  await waitTableIdle(page);
  const grid = await readGrid(page);
  const sp = await shot(page, `${tc.id}-grid.png`);
  const file = await exportScreen(page, tc.screen, `${tc.id}-export`);
  await clearSearch(page);
  const si = file.headers.map((h) => h.toLowerCase()).indexOf('trạng thái');
  const other = si >= 0 ? file.rows.filter((r) => norm(r[si]) !== tc.status) : [];
  const ok = grid.rows.length >= 1 && file.rows.length === grid.rows.length && other.length === 0;
  return {
    status: ok ? 'Passed' : 'Failed',
    actual: ok ? '' : `Lưới ${grid.rows.length} dòng ${tc.status}; file ${file.rows.length} dòng, ${other.length} dòng khác trạng thái ${tc.status}`,
    note: `lưới ${grid.rows.length} · file ${file.rows.length}`,
    evidence: [sp, file.fp],
  };
}

async function runFilterEmpty(page, tc) {
  await gotoScreen(page, tc.screen);
  const grid = await searchList(page, tc.keyword);
  let file = null; let err = '';
  try {
    file = await exportScreen(page, tc.screen, `${tc.id}-export`);
  } catch (e) {
    err = e.message;
  }
  await page.waitForTimeout(500);
  const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message, .ant-notification')].map((n) => n.innerText).join(' ').trim());
  const sp = await shot(page, `${tc.id}.png`);
  await clearSearch(page);
  const sysErr = /lỗi|error|exception/i.test(toast) && !/không có dữ liệu/i.test(toast);
  let ok; let actual = '';
  if (file) {
    ok = file.rows.length === 0 && file.headers.length > 0;
    if (!ok) actual = `Tìm ra ${grid.rows.length} dòng nhưng file có ${file.rows.length} dòng`;
  } else {
    ok = !!toast && !sysErr;
    if (!ok) actual = `Không tải file; thông báo: «${toast || 'không có'}»`;
  }
  return { status: ok ? 'Passed' : 'Failed', actual, note: file ? `file header-only (${file.headers.length} cột)` : `không tải file · thông báo «${toast}» ${err}`, evidence: [sp, file?.fp].filter(Boolean) };
}

function runScope() {
  const bad = [];
  for (const id of ORDER.filter((s) => SCREENS[s].scoped)) {
    const f = ctx.exports[id];
    if (!f) continue;
    const ci = f.headers.map((h) => h.toLowerCase()).indexOf('mã trường');
    if (ci < 0) { bad.push(`${SCREEN_META[id].name}: file không có cột Mã trường`); continue; }
    const others = f.rows.filter((r) => norm(r[ci]) !== SCHOOL);
    if (others.length) bad.push(`${SCREEN_META[id].name}: ${others.length} dòng Mã trường ≠ ${SCHOOL} (${[...new Set(others.map((r) => norm(r[ci]) || '(trống)'))].join(', ')})`);
  }
  return { status: bad.length ? 'Failed' : 'Passed', actual: bad.join(' · '), note: 'Đọc từ file xuất W0' };
}

async function runPaging(page, tc) {
  const prefix = PAGING[tc.screen].prefix;
  await gotoScreen(page, tc.screen);
  const grid = await searchList(page, prefix);
  const sp = await shot(page, `${tc.id}-grid.png`);
  const file = await exportScreen(page, tc.screen, `${tc.id}-export`);
  await clearSearch(page);
  const key = SCREEN_META[tc.screen].key.toLowerCase();
  const ki = file.headers.map((h) => h.toLowerCase()).indexOf(key);
  const codes = new Set(file.rows.map((r) => norm(r[ki])).filter((c) => c.startsWith(prefix)));
  const ok = codes.size === 11;
  return {
    status: ok ? 'Passed' : 'Failed',
    actual: ok ? '' : `Lưới trang 1 hiện ${grid.rows.length} dòng (${grid.pager}); file chỉ có ${codes.size}/11 mã PG`,
    note: `lưới trang 1: ${grid.rows.length} dòng · ${grid.pager} · file ${codes.size}/11`,
    evidence: [sp, file.fp],
  };
}

function runFmtDate() {
  const bad = []; const seen = [];
  for (const [id, cols] of [['M22-NH', ['Ngày bắt đầu', 'Ngày kết thúc']], ['M24', ['Từ ngày', 'Đến ngày']]]) {
    const f = ctx.exports[id];
    if (!f) { bad.push(`${id}: không có file`); continue; }
    for (const col of cols) {
      const ci = f.headers.indexOf(col);
      if (ci < 0) { bad.push(`${id}: không có cột ${col}`); continue; }
      const letter = XLSX.utils.encode_col(ci);
      f.rows.forEach((_, ri) => {
        const c = f.rawCells[`${letter}${ri + 2}`];
        if (!c) return;
        seen.push(`${col}=${c.w}`);
        if (!/^\d{2}\/\d{2}\/\d{4}$/.test(String(c.w || ''))) bad.push(`${SCREEN_META[id].name} ${col} dòng ${ri + 2}: «${c.w}» (kiểu ${c.t}, định dạng ${c.z})`);
      });
    }
  }
  return { status: bad.length ? 'Failed' : 'Passed', actual: bad.join(' · '), note: `${seen.length} ô ngày · ví dụ ${seen.slice(0, 3).join(', ')}` };
}

function runFmtTime() {
  const f = ctx.exports.M23;
  if (!f) return { status: 'Blocked', actual: 'Không có file xuất Thời gian điểm danh' };
  const cols = ['Giờ bắt đầu', 'Muộn từ', 'Trước giờ này là về sớm', 'Giờ kết thúc'];
  const bad = [];
  for (const col of cols) {
    const ci = f.headers.indexOf(col);
    if (ci < 0) { bad.push(`không có cột ${col}`); continue; }
    f.rows.forEach((r, ri) => {
      const v = norm(r[ci]);
      if (v && !/^\d{2}:\d{2}$/.test(v)) bad.push(`${col} dòng ${ri + 2}: «${v}»`);
    });
  }
  return { status: bad.length ? 'Failed' : 'Passed', actual: bad.join(' · '), note: `${f.rows.length} dòng × ${cols.length} cột giờ` };
}

function runFmtUpdated() {
  const bad = []; const checked = [];
  for (const id of ORDER) {
    const f = ctx.exports[id]; const g = ctx.grids[id];
    if (!f || !g) continue;
    const gi = g.headers.map((h) => norm(h).toUpperCase()).indexOf('CẬP NHẬT');
    const fi = f.headers.map((h) => h.toLowerCase()).indexOf('cập nhật');
    if (gi < 0 || fi < 0) continue;
    const key = SCREEN_META[id].key.toLowerCase();
    const fk = f.headers.map((h) => h.toLowerCase()).indexOf(key);
    const gk = g.headers.map((h) => norm(h).toUpperCase()).indexOf(Object.entries(SCREEN_META[id].map).find(([, v]) => (Array.isArray(v) ? v : v.cols).map((c) => c.toLowerCase()).includes(key))[0]);
    for (const row of g.rows) {
      const fr = f.rows.find((r) => norm(r[fk]) === norm(row[gk]));
      if (!fr) continue;
      checked.push(SCREEN_META[id].name);
      const fv = norm(fr[fi]); const gv = norm(row[gi]);
      if (fv !== gv || (fv && !/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/.test(fv))) bad.push(`${SCREEN_META[id].name} ${norm(row[gk])}: lưới «${gv}» / file «${fv}»`);
    }
  }
  if (!checked.length) return { status: 'Blocked', actual: 'Không màn nào có cột Cập nhật ở cả lưới và file' };
  return { status: bad.length ? 'Failed' : 'Passed', actual: bad.join(' · '), note: `so ${checked.length} dòng ở: ${[...new Set(checked)].join(', ')}` };
}

function runFmtText() {
  const bad = []; let n = 0;
  for (const id of ORDER) {
    const f = ctx.exports[id];
    if (!f) continue;
    const ci = f.headers.map((h) => h.toLowerCase()).indexOf('mã trường');
    if (ci < 0) continue;
    const letter = XLSX.utils.encode_col(ci);
    f.rows.forEach((_, ri) => {
      const c = f.rawCells[`${letter}${ri + 2}`];
      if (!c) return;
      n += 1;
      if (c.t !== 's' || !/^\d{8}$/.test(String(c.w))) bad.push(`${SCREEN_META[id].name} dòng ${ri + 2}: «${c.w}» kiểu ${c.t}`);
    });
  }
  const hs = ctx.exports.M07;
  if (hs) {
    const ki = hs.headers.indexOf('Mã học sinh'); const ci = hs.headers.indexOf('Mã CSDLN');
    const r = hs.rows.find((x) => norm(x[ki]) === 'QA-AUTOTEST-EXP-HS');
    if (!r) bad.push('Không thấy QA-AUTOTEST-EXP-HS trong file Học sinh');
    else if (norm(r[ci]) !== '00123') bad.push(`Mã CSDLN «00123» xuất ra «${norm(r[ci])}»`);
  }
  const m03 = ctx.exports.M03;
  const zero = m03 ? m03.rows.find((r) => norm(r[0]).startsWith('0') || norm(r[0]) === '0') : null;
  return { status: bad.length ? 'Failed' : 'Passed', actual: bad.join(' · '), note: `${n} ô Mã trường kiểu chữ${zero ? ` · trường mã «${norm(zero[0])}» giữ số 0` : ''}` };
}

function runFmtVn() {
  const want = [['M07', 'Nguyễn Thị Ánh Tuyết QA AUTOTEST'], ['M25', 'Trần Văn Đức QA AUTOTEST'], ['M05', 'QA AUTOTEST Khu vực Ánh Dương']];
  const bad = [];
  for (const [id, text] of want) {
    const f = ctx.exports[id];
    if (!f) { bad.push(`${SCREEN_META[id].name}: không có file`); continue; }
    if (!f.rows.some((r) => r.map(norm).includes(text))) bad.push(`${SCREEN_META[id].name}: không thấy «${text}» nguyên dấu`);
  }
  const names = ORDER.filter((id) => ctx.exports[id]).map((id) => `${ctx.exports[id].suggested} [${ctx.exports[id].sheets[0]}]`);
  return { status: bad.length ? 'Failed' : 'Passed', actual: bad.join(' · '), note: `Tên file / sheet: ${names.join(', ')}` };
}

async function toggleColumn(page, column) {
  await page.locator('button:visible').filter({ hasText: /^Cột/ }).first().click();
  await page.waitForTimeout(500);
  const item = page.locator('.ant-dropdown:visible, .ant-popover:visible').locator('label, .ant-checkbox-wrapper, li').filter({ hasText: column }).first();
  await item.click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 5);
  await page.waitForTimeout(500);
}

async function runHideCol(page, tc) {
  await gotoScreen(page, tc.screen);
  await toggleColumn(page, tc.column);
  const grid = await readGrid(page);
  const sp = await shot(page, `${tc.id}-grid.png`);
  const hidden = !grid.headers.map((h) => norm(h).toLowerCase()).includes(tc.column.toLowerCase());
  const file = await exportScreen(page, tc.screen, `${tc.id}-export`);
  await toggleColumn(page, tc.column);
  const after = await readGrid(page);
  const restored = after.headers.map((h) => norm(h).toLowerCase()).includes(tc.column.toLowerCase());
  if (!hidden) return { status: 'Blocked', actual: `Không ẩn được cột ${tc.column} qua nút Cột`, evidence: [sp] };
  const inFile = file.headers.map((h) => h.toLowerCase()).includes(tc.column.toLowerCase());
  return {
    status: 'Ghi nhận',
    actual: '',
    note: `Ẩn ${tc.column} trên lưới → file xuất ${inFile ? 'VẪN CÓ' : 'KHÔNG CÓ'} cột ${tc.column} (Q-SA-14) · đã bật lại cột: ${restored ? 'có' : 'KHÔNG'}`,
    evidence: [sp, file.fp],
  };
}

// ---------- cleanup ----------
async function cleanupAll(page, { legacy = false } = {}) {
  const report = [];
  const targets = [
    ...ORDER.filter((id) => SCREEN_META[id].seed).map((id) => ({ screen: id, keyword: seedKeyword(id) })),
    ...Object.entries(PAGING).map(([screen, p]) => ({ screen, keyword: p.prefix })),
    ...(legacy ? LEGACY_LEFTOVERS : []),
  ];
  for (const t of targets) {
    try {
      await gotoScreen(page, t.screen);
      const search = await hasSearchBox(page);
      const remain = await deleteRows(page, t.keyword, { search });
      if (search) await clearSearch(page);
      report.push({ ...t, remain, status: remain ? 'CLEANUP_FAILED' : 'OK' });
    } catch (e) {
      report.push({ ...t, remain: '?', status: 'CLEANUP_FAILED', error: e.message.slice(0, 160) });
    }
  }
  return report;
}

// ---------- main ----------
async function main() {
  selfTest();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1600, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  await login(page);

  const fingerprint = { url: BASE, account: 'admin_A', school: SCHOOL, at: new Date().toISOString() };
  fingerprint.version = await page.locator('text=/Phiên bản/').first().innerText().catch(() => '');

  console.log('Pre-sweep seed cũ…');
  const pre = await cleanupAll(page);

  console.log('Seed…');
  const seeds = {};
  for (const id of ORDER) {
    const m = SCREEN_META[id];
    if (!m.seed) continue;
    const fp = writeXlsx(`seed-${id}.xlsx`, m.seed.sheet, m.seed.headers, m.seed.rows);
    seeds[id] = await importSeed(page, id, fp, id);
    console.log(`  ${id}: ${seeds[id].ok ? 'OK' : 'FAIL ' + JSON.stringify(seeds[id].preview)}`);
  }
  for (const [id, p] of Object.entries(PAGING)) {
    const m = SCREEN_META[id];
    const fp = writeXlsx(`seed-${id}-paging.xlsx`, m.seed.sheet, m.seed.headers, Array.from({ length: 11 }, (_, i) => p.row(i + 1)));
    seeds[`${id}-PG`] = await importSeed(page, id, fp, `${id}-PG`);
    console.log(`  ${id}-PG: ${seeds[`${id}-PG`].ok ? 'OK' : 'FAIL ' + JSON.stringify(seeds[`${id}-PG`].preview)}`);
  }

  const results = [];
  const runners = {
    columns: runColumns, roundtrip: runRoundtrip, 'filter-search': runFilterSearch, 'filter-status': runFilterStatus,
    'filter-empty': runFilterEmpty, scope: runScope, paging: runPaging, 'fmt-date': runFmtDate, 'fmt-time': runFmtTime,
    'fmt-updated': runFmtUpdated, 'fmt-text': runFmtText, 'fmt-vn': runFmtVn, 'hide-col': runHideCol,
  };
  for (const tc of CASES) {
    process.stdout.write(`${tc.id} ... `);
    try {
      const r = await runners[tc.kind](page, tc);
      results.push({ id: tc.id, name: tc.caseName, ...r });
      console.log(r.status);
    } catch (e) {
      const ep = await shot(page, `${tc.id}-error.png`);
      await closeModal(page).catch(() => {});
      results.push({ id: tc.id, name: tc.caseName, status: 'Blocked', actual: String(e.message || e).slice(0, 240), evidence: [ep] });
      console.log('Blocked', e.message.slice(0, 160));
    }
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ fingerprint, seeds, results }, null, 2));
  }

  console.log('Cleanup…');
  const cleanup = await cleanupAll(page, { legacy: true });
  await gotoScreen(page, 'M07');
  await searchList(page, 'QA-AUTOTEST');
  await shot(page, 'after-cleanup-hs.png');
  await gotoScreen(page, 'M25');
  await searchList(page, 'QA-AUTOTEST');
  await shot(page, 'after-cleanup-nv.png');
  await browser.close();

  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ fingerprint, preSweep: pre, seeds, results, cleanup }, null, 2));
  const summary = results.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
  console.log(JSON.stringify({ summary, cleanup: cleanup.filter((c) => c.status !== 'OK') }, null, 2));
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
