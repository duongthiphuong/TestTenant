import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JSON_PATH = path.join(__dirname, 'ais-vid-cases.json');
const XLSX_PATH = path.join(__dirname, '..', 'testcase_ai-studio-tao-video_AIS-VID_20261208.xlsx');
const XLSX_FALLBACK = path.join(__dirname, '..', 'testcase_ai-studio-tao-video_AIS-VID_20261208_v2.xlsx');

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

function expectedForAi(c, oracle) {
  let e = String(c.expectedResult || '');
  if (oracle === 'HYBRID') {
    e +=
      '\n\n(Máy chạy trước — chỉ kiểm kỹ thuật: nút, thông báo, hạn mức giây, có video/mp4. KHÔNG dọn. Để video/phiên trên UAT cho người chấm sheet Manual cùng mã.)';
  }
  return e;
}

function expectedForManual(c, oracle) {
  let e = String(c.expectedResult || '');
  if (oracle === 'HYBRID') {
    e = '(Chấm sau khi AI đã chạy. Mở lại video/phiên còn trên UAT — không tạo lại nếu đã có.)\n\n' + e;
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
    { width: 10 }, { width: 16 }, { width: 12 }, { width: 28 },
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
    const oracle = r.oracle || 'AUTO';
    ws.addRow([
      r.id,
      r.ref || '',
      r.caseName,
      r.priority,
      r.prerequisites || '',
      r.testData || '',
      r.steps || '',
      expectedFn(r, oracle),
      r.technique || '',
      r.coverage || '',
      r.resultDev || '',
      r.actualResult || '',
    ]).alignment = { wrapText: true, vertical: 'top' };
  }
}

const pack = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const all = pack.groups.flatMap((g) => g.cases);
const aiRows = all.filter((c) => (c.sheets || []).includes('ai'));
const manualRows = all.filter((c) => (c.sheets || []).includes('manual'));

const wb = new ExcelJS.Workbook();
wb.creator = 'AIS-VID gen';
writeSheet(wb, 'AI chạy', aiRows, expectedForAi);
writeSheet(wb, 'Manual', manualRows, expectedForManual);
let outPath = XLSX_PATH;
try {
  await wb.xlsx.writeFile(XLSX_PATH);
} catch (e) {
  if (e && (e.code === 'EBUSY' || /busy|locked/i.test(String(e)))) {
    outPath = XLSX_FALLBACK;
    await wb.xlsx.writeFile(outPath);
  } else throw e;
}
console.log('Excel', outPath, outPath === XLSX_FALLBACK ? '(file gốc đang mở → _v2)' : '');
console.log('AI sheet', aiRows.length, 'Manual sheet', manualRows.length, 'total cases', all.length);
