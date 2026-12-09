/**
 * AIS-IMG → Excel 2 sheet (AI chạy | Manual), đúng 12 cột tc-format.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JSON_PATH = path.join(__dirname, 'ais-img-cases.json');
const XLSX_PATH = path.join(__dirname, '..', 'testcase_ai-studio-tao-anh_AIS-IMG_20261208.xlsx');
const XLSX_FALLBACK = path.join(__dirname, '..', 'testcase_ai-studio-tao-anh_AIS-IMG_20261208_v2.xlsx');

const HEADERS = [
  'ID',
  'Requirement / Rule Ref',
  'Tên Test Case (scenario)',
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

function classify(c) {
  const t = (c.checkType || '').trim();
  if (t === '—' || /^AIS-IMG-SLIDE-/.test(c.id)) {
    return { oracle: 'BLOCKED', sheets: ['manual'] };
  }
  if (t === 'AUTO') return { oracle: 'AUTO', sheets: ['ai'] };
  if (t === 'HUMAN') return { oracle: 'HUMAN', sheets: ['manual'] };
  return { oracle: 'HYBRID', sheets: ['ai', 'manual'] };
}

/** HYBRID trên sheet AI: expected chỉ phần kỹ thuật, ghi chú người chấm sau */
function expectedForAi(c, oracle) {
  let e = String(c.expectedResult || '');
  if (oracle === 'HYBRID') {
    e +=
      '\n\n(Máy chạy trước — chỉ kiểm kỹ thuật: nút, thông báo, hạn mức, có ảnh. KHÔNG dọn dữ liệu. Để ảnh/phiên trên UAT cho người chấm sheet Manual cùng mã.)';
  }
  return e;
}

function expectedForManual(c, oracle) {
  let e = String(c.expectedResult || '');
  if (oracle === 'HYBRID') {
    e =
      '(Chấm sau khi AI đã chạy. Mở lại ảnh/phiên còn trên môi trường thử — không tạo lại nếu đã có.)\n\n' +
      e;
  }
  if (oracle === 'BLOCKED') {
    e = 'Chưa chạy được — chờ làm rõ. ' + e;
  }
  return e;
}

function styleHeader(row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC00000' } };
  row.alignment = { wrapText: true, vertical: 'middle' };
}

function writeSheet(wb, name, rows, expectedFn) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  styleHeader(ws.addRow(HEADERS));
  ws.columns = [
    { width: 22 },
    { width: 22 },
    { width: 42 },
    { width: 8 },
    { width: 36 },
    { width: 32 },
    { width: 40 },
    { width: 44 },
    { width: 10 },
    { width: 16 },
    { width: 12 },
    { width: 28 },
  ];

  let lastGroup = null;
  for (const r of rows) {
    if (r.group && r.group !== lastGroup) {
      lastGroup = r.group;
      const gr = ws.addRow([r.group]);
      gr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
      ws.mergeCells(gr.number, 1, gr.number, 12);
    }
    const row = ws.addRow([
      r.id,
      r.ref || '',
      r.caseName,
      r.priority,
      r.prerequisites || '',
      r.testData || '',
      r.steps || '',
      expectedFn(r),
      r.technique || '',
      r.coverage || '',
      r.resultDev || '',
      r.actualResult || '',
    ]);
    row.alignment = { wrapText: true, vertical: 'top' };
  }
  return ws;
}

const raw = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const all = [];
for (const g of raw.groups) {
  for (const c of g.cases) {
    const { oracle, sheets } = classify(c);
    all.push({ ...c, group: g.group || c.group, oracle, sheets });
  }
}

const aiRows = all.filter((r) => r.sheets.includes('ai'));
const manualRows = all.filter((r) => r.sheets.includes('manual'));

const outJson = {
  ...raw,
  total: all.length,
  oracleLegend: {
    AUTO: 'Sheet «AI chạy» — máy Pass/Fail đủ',
    HYBRID: 'Cùng ID trên cả 2 sheet: AI = kỹ thuật; Manual = nội dung',
    HUMAN: 'Sheet «Manual»',
    BLOCKED: 'Sheet «Manual» — không chạy',
  },
  sheetCounts: { ai: aiRows.length, manual: manualRows.length },
  groups: raw.groups.map((g) => ({
    group: g.group,
    cases: g.cases.map((c) => {
      const e = all.find((x) => x.id === c.id);
      return { ...c, oracle: e.oracle, sheets: e.sheets };
    }),
  })),
};
fs.writeFileSync(JSON_PATH, JSON.stringify(outJson, null, 2), 'utf8');

const wb = new ExcelJS.Workbook();
wb.creator = 'QC AIS-IMG';
writeSheet(wb, 'AI chạy', aiRows, (r) => expectedForAi(r, r.oracle));
writeSheet(wb, 'Manual', manualRows, (r) => expectedForManual(r, r.oracle));
let outPath = XLSX_PATH;
try {
  await wb.xlsx.writeFile(XLSX_PATH);
} catch (e) {
  if (e && (e.code === 'EBUSY' || /busy|locked/i.test(String(e)))) {
    outPath = XLSX_FALLBACK;
    await wb.xlsx.writeFile(outPath);
  } else throw e;
}

console.log(
  JSON.stringify(
    {
      total: all.length,
      ai: aiRows.length,
      manual: manualRows.length,
      byOracle: all.reduce((a, r) => {
        a[r.oracle] = (a[r.oracle] || 0) + 1;
        return a;
      }, {}),
      columns: HEADERS,
      xlsx: outPath,
      note: outPath === XLSX_FALLBACK ? 'File gốc đang mở — đã ghi bản _v2' : undefined,
    },
    null,
    2
  )
);
