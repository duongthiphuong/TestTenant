/**
 * Viết lại testcase_SmartAttend.xlsx cho dễ đọc (một lần, từ nguồn ổn định):
 * - Đọc SATUI-Mxx + SAT-Wave1 trong xlsx hiện có
 * - Đọc SATCA/SATCK từ tc-data/*.js + RESULTS.json (nếu có)
 * - Mỗi sheet = một màn (tên tiếng Việt)
 * - Giữ format 12 cột chuẩn
 * - Cột «Kết quả Dev» chỉ PASS hoặc FAIL (ô trống = chưa chấm)
 * - «Kết quả thực tế» viết câu tiếng Việt dễ hiểu
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');

const HEADERS = [
  'ID',
  'Requirement / Rule Ref',
  'Tên Test Case',
  'Độ ưu tiên',
  'Điều kiện tiên quyết',
  'Test Data',
  'Các bước thực hiện',
  'Kết quả mong đợi',
  'Kỹ thuật',
  'Coverage Category',
  'Kết quả Dev',
  'Kết quả thực tế',
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const GROUP_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE = { color: { argb: 'FFFFFFFF' }, bold: true };
const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FILL_FAIL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };
const FONT_FAIL = { color: { argb: 'FF9C0006' }, bold: true };

const SATUI_TO_SHEET = {
  'SATUI-M01-Auth': '01 Đăng nhập',
  'SATUI-M02-Dashboard': '02 Dashboard',
  'SATUI-M03-Truong': '03 Trường học',
  'SATUI-M04-Thiet-bi': '04 Thiết bị',
  'SATUI-M05-Khu-vuc': '05 Khu vực',
  'SATUI-M06-Lich-BC': '06 Lịch báo cáo',
  'SATUI-M07-Hoc-sinh': '07 Học sinh',
  'SATUI-M08-Chua-anh-xa': '08 Chưa ánh xạ',
  'SATUI-M09-Nghi-phep': '09 Nghỉ phép',
  'SATUI-M10-The-RFID': '10 Thẻ RFID',
  'SATUI-M11-Giam-sat-TB': '11 Giám sát thiết bị',
  'SATUI-M12-Si-so': '12 Sĩ số',
  'SATUI-M13-Webhook': '13 Webhook',
  'SATUI-M14-LS-diem-danh': '14 Lịch sử điểm danh',
  'SATUI-M15-Theo-buoi': '15 Điểm danh theo buổi',
  'SATUI-M16-HD-thiet-bi': '16 Hoạt động thiết bị',
  'SATUI-M17-BC-da-luu': '17 Báo cáo đã lưu',
  'SATUI-M18-Sao-luu': '18 Sao lưu',
  'SATUI-M19-Dong-bo': '19 Đồng bộ',
  'SATUI-M20-Nhap-lieu': '20 Nhập liệu',
  'SATUI-M21-Meta-menu': '21 Meta menu',
  'SATUI-M22-Nam-hoc': '22 Năm học · Khối · Lớp',
  'SATUI-M23-Thoi-gian': '23 Thời gian điểm danh',
  'SATUI-M24-Lich-hoc': '24 Lịch học',
  'SATUI-M25-Nhan-vien': '25 Nhân viên',
  'SATUI-M26-Ket-noi': '26 Kết nối',
  'SATUI-M27-Huong-dan': '27 Hướng dẫn',
};

const WAVE1_UC_TO_SHEET = [
  { re: /UC-01|Đăng nhập|đăng xuất|phiên/i, sheet: '01 Đăng nhập' },
  { re: /UC-02|Danh mục Trường|Trường · Lớp|Năm học · Khối/i, sheet: '03 Trường học' },
  { re: /UC-03|người dùng/i, sheet: '25 Nhân viên' },
  { re: /UC-04|thiết bị/i, sheet: '04 Thiết bị' },
  { re: /UC-05|định danh|khuôn mặt|vân tay|Thẻ/i, sheet: '07 Học sinh' },
  { re: /UC-06|Đồng bộ nhận dạng/i, sheet: '19 Đồng bộ' },
  { re: /UC-07|Backup|restore|Sao lưu/i, sheet: '18 Sao lưu' },
  { re: /UC-08|Điểm danh/i, sheet: '14 Lịch sử điểm danh' },
  { re: /Smoke|Back\/Quay/i, sheet: '00 Smoke chung' },
];

const SHEET_ORDER = [
  '00 Smoke chung',
  '01 Đăng nhập',
  '02 Dashboard',
  '03 Trường học',
  '04 Thiết bị',
  '05 Khu vực',
  '06 Lịch báo cáo',
  '07 Học sinh',
  '08 Chưa ánh xạ',
  '09 Nghỉ phép',
  '10 Thẻ RFID',
  '11 Giám sát thiết bị',
  '12 Sĩ số',
  '13 Webhook',
  '14 Lịch sử điểm danh',
  '15 Điểm danh theo buổi',
  '16 Hoạt động thiết bị',
  '17 Báo cáo đã lưu',
  '18 Sao lưu',
  '19 Đồng bộ',
  '20 Nhập liệu',
  '21 Meta menu',
  '22 Năm học · Khối · Lớp',
  '23 Thời gian điểm danh',
  '24 Lịch học',
  '25 Nhân viên',
  '26 Kết nối',
  '27 Hướng dẫn',
  '28 Wave1 — nghiệp vụ khác',
  '30 Chấm công E2E',
];

function cellText(cell) {
  const v = cell?.value;
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object') {
    if (v.text) return String(v.text);
    if (v.richText) return v.richText.map((x) => x.text).join('');
    if (v.result != null) return String(v.result);
  }
  return String(v);
}

function onlyPassFail(raw) {
  const u = String(raw || '').trim().toUpperCase();
  if (u === 'PASS') return 'PASS';
  if (u === 'FAIL') return 'FAIL';
  return '';
}

function clarifyActual(statusRaw, actualRaw) {
  const st = String(statusRaw || '').trim().toUpperCase();
  const a = String(actualRaw || '').trim();
  const toast = (a.match(/toast=([^;]*)/i) || [])[1]?.trim();
  const msg = (a.match(/msg=([^;]*)/i) || [])[1]?.trim();

  if (st === 'PASS') {
    if (/chặn/i.test(a) && (msg || toast)) {
      return `Đúng kỳ vọng: hệ thống chặn lưu. Thông báo: «${msg || toast}».`;
    }
    if (/cleanup|đã xóa/i.test(a)) {
      const t = toast ? ` Toast: «${toast}».` : '';
      return `Chạy OK: thao tác thành công, dữ liệu test đã xóa sau case.${t}`;
    }
    if (toast) return `Chạy OK. Toast: «${toast}».`;
    if (msg) return `Chạy OK. Thông báo: «${msg}».`;
    return a ? `Chạy OK. Chi tiết: ${a}` : 'Chạy OK.';
  }
  if (st === 'FAIL') return a ? `Lỗi: ${a}` : 'Chạy thất bại (xem evidence).';
  if (st === 'NOT TEST' || st === 'NOTTEST') {
    return a
      ? `Chưa chấm Pass/Fail — lý do: ${a}`
      : 'Chưa chấm Pass/Fail.';
  }
  if (st === 'BLOCKED') {
    return a ? `Chưa chấm Pass/Fail — bị chặn: ${a}` : 'Chưa chấm Pass/Fail — bị chặn.';
  }
  if (st === 'ON-HOLD' || st === 'ON HOLD') {
    return a ? `Treo chờ BA: ${a}` : 'Treo chờ BA xác nhận.';
  }
  return a;
}

function paintResult(cell, st) {
  if (st === 'PASS') {
    cell.value = 'PASS';
    cell.fill = FILL_PASS;
    cell.font = FONT_PASS;
  } else if (st === 'FAIL') {
    cell.value = 'FAIL';
    cell.fill = FILL_FAIL;
    cell.font = FONT_FAIL;
  } else {
    cell.value = '';
  }
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

function styleHeader(ws) {
  HEADERS.forEach((h, i) => {
    const c = ws.getCell(1, i + 1);
    c.value = h;
    c.fill = HEADER_FILL;
    c.font = WHITE;
    c.alignment = { vertical: 'middle', wrapText: true };
  });
  ws.getRow(1).height = 22;
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  [12, 18, 42, 8, 28, 28, 36, 36, 10, 14, 12, 48].forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });
}

function addGroupRow(ws, title) {
  const r = ws.addRow([title]);
  r.font = WHITE;
  r.fill = GROUP_FILL;
  try { ws.mergeCells(r.number, 1, r.number, HEADERS.length); } catch { /* */ }
}

function addCaseRow(ws, c) {
  const st = onlyPassFail(c.resultRaw);
  const actual = clarifyActual(c.resultRaw, c.actual);
  const row = ws.addRow([
    c.id, c.ref, c.name, c.pri, c.pre, c.data, c.steps, c.exp, c.tech, c.cov, st, actual,
  ]);
  row.alignment = { vertical: 'top', wrapText: true };
  paintResult(row.getCell(11), st);
}

function mapWave1(group, name, id) {
  const blob = `${group} ${name} ${id}`;
  for (const m of WAVE1_UC_TO_SHEET) {
    if (m.re.test(blob)) return m.sheet;
  }
  return '28 Wave1 — nghiệp vụ khác';
}

/** Sheet gốc 10–12 cột (SATUI / Wave1) */
function ingestLegacySheet(ws, sheetNameOrMapper) {
  const out = [];
  let group = '';
  if (!ws) return out;
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const col = (name, fallback) => hm[name] || fallback;

  ws.eachRow((r, i) => {
    if (i === 1) return;
    const id = cellText(r.getCell(1)).trim();
    if (!id) return;
    if (!/^(SAT_|SATUI_)/.test(id) || id.includes('›')) {
      group = id;
      return;
    }
    const name = cellText(r.getCell(col('Tên Test Case', 3)));
    const sheet = typeof sheetNameOrMapper === 'function'
      ? sheetNameOrMapper(group, name, id)
      : sheetNameOrMapper;
    out.push({
      sheet,
      group,
      id,
      ref: cellText(r.getCell(col('Requirement / Rule Ref', 2))),
      name,
      pri: cellText(r.getCell(col('Độ ưu tiên', 4))),
      pre: cellText(r.getCell(col('Điều kiện tiên quyết', 5))),
      data: cellText(r.getCell(col('Test Data', 6))),
      steps: cellText(r.getCell(col('Các bước thực hiện', 7))),
      exp: cellText(r.getCell(col('Kết quả mong đợi', 8))),
      tech: cellText(r.getCell(col('Kỹ thuật', 9))),
      cov: cellText(r.getCell(col('Coverage Category', 10))),
      resultRaw: cellText(r.getCell(col('Kết quả Dev', 11))) || cellText(r.getCell(col('Trạng thái', 11))),
      actual: cellText(r.getCell(col('Kết quả thực tế', 12))),
    });
  });
  return out;
}

function loadSatcaResults() {
  const map = new Map();
  const fullPath = path.join(RESULTS_ROOT, 'satca-2026-12-17T08-37-34', 'RESULTS.json');
  const overlayPath = path.join(RESULTS_ROOT, 'satca-2026-12-17T09-06-43', 'RESULTS.json');
  for (const p of [fullPath, overlayPath]) {
    if (!fs.existsSync(p)) continue;
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const r of j.results || []) {
      map.set(r.id, {
        status: String(r.status || '').toUpperCase(),
        actual: r.actual || r.message || '',
      });
    }
  }
  return map;
}

function loadFromTcData() {
  const out = [];
  try {
    const { TEST_CASES } = require('./tc-data/satca.js');
    const results = loadSatcaResults();
    for (const tc of TEST_CASES) {
      const r = results.get(tc.id) || {};
      out.push({
        sheet: '23 Thời gian điểm danh',
        group: tc.group,
        id: tc.id,
        ref: tc.ref,
        name: tc.caseName,
        pri: tc.priority,
        pre: tc.prerequisites,
        data: tc.testData,
        steps: tc.steps,
        exp: tc.expectedResult,
        tech: tc.technique,
        cov: tc.coverage,
        resultRaw: r.status || '',
        actual: r.actual || '',
      });
    }
  } catch (e) {
    console.warn('satca.js:', e.message);
  }

  try {
    const { TEST_CASES } = require('./tc-data/satck.js');
    for (const tc of TEST_CASES) {
      out.push({
        sheet: '30 Chấm công E2E',
        group: tc.group,
        id: tc.id,
        ref: tc.ref,
        name: tc.caseName,
        pri: tc.priority,
        pre: tc.prerequisites,
        data: tc.testData,
        steps: tc.steps,
        exp: tc.expectedResult,
        tech: tc.technique,
        cov: tc.coverage,
        resultRaw: '',
        actual: '',
      });
    }
  } catch (e) {
    console.warn('satck.js:', e.message);
  }
  return out;
}

async function main() {
  const src = new ExcelJS.Workbook();
  await src.xlsx.readFile(XLSX);

  // Chỉ dùng khi file còn sheet SATUI gốc. File đã tách theo màn rồi thì
  // chỉ chạy ghi-ket-qua-thuc-te.mjs (không tạo file thứ hai).
  const hasSatui = src.worksheets.some((s) => s.name.startsWith('SATUI-M'));
  if (!hasSatui) {
    throw new Error(
      'File đã là bản theo màn. Không rebuild lại. Chạy: node testcases/smartattend/ghi-ket-qua-thuc-te.mjs',
    );
  }

  const cases = [];
  const seen = new Set();

  // 1) SATCA + SATCK từ tc-data (ưu tiên, có kết quả run)
  for (const c of loadFromTcData()) {
    cases.push(c);
    seen.add(c.id);
  }

  // 2) SATUI theo từng màn (bỏ M23 nếu đã có SATCA cùng màn — vẫn giữ SATUI ID khác)
  for (const [srcName, sheetName] of Object.entries(SATUI_TO_SHEET)) {
    const ws = src.getWorksheet(srcName);
    for (const c of ingestLegacySheet(ws, sheetName)) {
      if (seen.has(c.id)) continue;
      // M23: nếu đã có bộ SATCA trên sheet 23 thì vẫn thêm SATUI case (ID khác)
      cases.push(c);
      seen.add(c.id);
    }
  }

  // 3) Wave1 — map theo UC
  for (const c of ingestLegacySheet(src.getWorksheet('SAT-Wave1'), mapWave1)) {
    if (seen.has(c.id)) continue;
    cases.push(c);
    seen.add(c.id);
  }

  const bySheet = new Map();
  for (const c of cases) {
    if (!bySheet.has(c.sheet)) bySheet.set(c.sheet, []);
    bySheet.get(c.sheet).push(c);
  }

  const out = new ExcelJS.Workbook();

  const hd = out.addWorksheet('Đọc trước');
  hd.getColumn(1).width = 92;
  [
    'CÁCH ĐỌC FILE NÀY',
    '',
    '• Mỗi sheet = một màn hình. Tên sheet ghi rõ màn (01 Đăng nhập, 03 Trường học, 23 Thời gian điểm danh…).',
    '• Cột giữ format TC chuẩn (12 cột). Cột «Kết quả Dev» chỉ PASS hoặc FAIL — ô trống = chưa chạy / chưa chấm.',
    '• Cột «Kết quả thực tế» giải thích bằng tiếng Việt dễ hiểu.',
    '',
    'Đã có kết quả chạy thật: sheet «23 Thời gian điểm danh» (SATCA, 2026-12-17).',
    'Sheet «30 Chấm công E2E» chưa chạy batch — cột Kết quả Dev đang trống.',
  ].forEach((line, i) => {
    hd.getCell(i + 1, 1).value = line;
    if (i === 0) hd.getCell(i + 1, 1).font = { bold: true, size: 14 };
  });

  const summary = [];
  for (const sheetName of SHEET_ORDER) {
    const list = bySheet.get(sheetName);
    if (!list?.length) continue;
    const ws = out.addWorksheet(sheetName.slice(0, 31));
    styleHeader(ws);
    let g = null;
    let pass = 0;
    let fail = 0;
    let blank = 0;
    for (const c of list) {
      if (c.group && c.group !== g) {
        g = c.group;
        addGroupRow(ws, g);
      }
      addCaseRow(ws, c);
      const st = onlyPassFail(c.resultRaw);
      if (st === 'PASS') pass++;
      else if (st === 'FAIL') fail++;
      else blank++;
    }
    summary.push({ sheet: sheetName, total: list.length, pass, fail, blank });
  }

  const tg = out.addWorksheet('Tổng quan');
  const head = tg.addRow(['Sheet (màn)', 'Số case', 'PASS', 'FAIL', 'Chưa chấm']);
  head.font = WHITE;
  head.fill = HEADER_FILL;
  for (const s of summary) tg.addRow([s.sheet, s.total, s.pass, s.fail, s.blank]);
  tg.getColumn(1).width = 36;
  [2, 3, 4, 5].forEach((i) => { tg.getColumn(i).width = 12; });

  const cl = out.addWorksheet('Changelog');
  cl.addRow(['Thời điểm', 'Việc', 'Chi tiết']);
  cl.addRow([
    new Date().toISOString(),
    'REBUILD_BY_SCREEN',
    'Tách sheet theo màn; Kết quả Dev chỉ PASS/FAIL; viết lại Kết quả thực tế; nguồn SATUI+Wave1+satca.js+satck.js',
  ]);

  await out.xlsx.writeFile(XLSX);

  console.log(JSON.stringify({
    ok: true,
    file: XLSX,
    sheets: summary,
    total_cases: summary.reduce((a, s) => a + s.total, 0),
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
