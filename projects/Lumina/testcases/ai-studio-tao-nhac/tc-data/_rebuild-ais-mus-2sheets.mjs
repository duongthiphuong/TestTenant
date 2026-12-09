import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JSON_PATH = path.join(__dirname, 'ais-mus-cases.json');
const XLSX_PATH = path.join(__dirname, '..', 'testcase_ai-studio-tao-nhac_AIS-MUS_20261209.xlsx');

/** Jordan #9: thêm Loại kiểm · Automation · Ghi chú */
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
  'Loại kiểm',
  'Automation',
  'Ghi chú',
  'Kết quả Dev',
  'Kết quả thực tế',
];

function expectedForAi(c, oracle) {
  let e = String(c.expectedResult || '');
  if (oracle === 'HYBRID') {
    e +=
      '\n\n(Máy chạy trước — chỉ kiểm kỹ thuật: nút, thông báo, hạn mức giây audio, có file audio/mpeg. KHÔNG dọn. Để bản nhạc/phiên trên UAT cho người chấm sheet Manual cùng mã.)';
  }
  return e;
}

function expectedForManual(c, oracle) {
  let e = String(c.expectedResult || '');
  if (oracle === 'HYBRID') {
    e = '(Chấm sau khi AI đã chạy. Mở lại bản nhạc/phiên còn trên UAT — không tạo lại nếu đã có.)\n\n' + e;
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
    { width: 22 }, { width: 22 }, { width: 42 }, { width: 8 },
    { width: 36 }, { width: 32 }, { width: 40 }, { width: 44 },
    { width: 10 }, { width: 14 }, { width: 14 }, { width: 28 }, { width: 24 },
    { width: 12 }, { width: 28 },
  ];
  let lastGroup = null;
  for (const r of rows) {
    if (r.group && r.group !== lastGroup) {
      lastGroup = r.group;
      const gr = ws.addRow([r.group]);
      gr.font = { bold: true };
      gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4EC' } };
    }
    const oracle = r.oracle || 'AUTO';
    ws.addRow([
      r.id,
      r.ref,
      r.caseName,
      r.priority,
      r.prerequisites,
      r.testData,
      r.steps,
      expectedFn(r, oracle),
      r.technique,
      r.coverage,
      r.checkType || oracle,
      r.automation || '',
      r.ghiChu || '',
      r.resultDev || '',
      r.actualResult || '',
    ]).alignment = { wrapText: true, vertical: 'top' };
  }
}

const raw = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const flat = [];
for (const g of raw.groups || []) {
  for (const c of g.cases || []) flat.push(c);
}

const aiRows = flat.filter((c) => (c.sheets || []).includes('ai') || c.oracle === 'AUTO' || c.oracle === 'HYBRID');
const manualRows = flat.filter((c) => (c.sheets || []).includes('manual') || c.oracle === 'HUMAN' || c.oracle === 'HYBRID');

const wb = new ExcelJS.Workbook();
wb.creator = 'AIS-MUS';
writeSheet(wb, 'AI (AUTO+HYBRID)', aiRows, expectedForAi);
writeSheet(wb, 'Manual (HUMAN+HYBRID)', manualRows, expectedForManual);
await wb.xlsx.writeFile(XLSX_PATH);
console.log('Wrote', XLSX_PATH, 'ai=', aiRows.length, 'manual=', manualRows.length, 'total=', flat.length);
