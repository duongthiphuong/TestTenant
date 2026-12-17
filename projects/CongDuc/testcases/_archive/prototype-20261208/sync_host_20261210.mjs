import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ExcelJS = require('../../../../node_modules/exceljs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mdPath = path.resolve(__dirname, 'tc_host_20261210.md');
const xlsxPath = path.resolve(__dirname, '../testcase_CongDuc.xlsx');

function parseMd(text) {
  const sheets = {};
  let curSheet = null;
  let curTc = null;
  let inSteps = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    const mSheet = line.match(/^## Sheet `([^`]+)`/);
    if (mSheet) {
      curSheet = mSheet[1];
      sheets[curSheet] = [];
      curTc = null;
      inSteps = false;
      continue;
    }
    const mTc = line.match(/^### ([A-Z0-9_]+)\s+—\s+(.+)$/);
    if (mTc && curSheet) {
      const precond = curSheet === 'Host-Landing-Public'
        ? 'Môi trường UAT Host (https://congduclangson.ddns.net/) mở được; không cần đăng nhập'
        : curSheet === 'Host-ThietBi-IoT'
          ? 'Môi trường UAT Host (https://congduclangson.ddns.net/admin) mở được; đăng nhập alias host_admin; với case E2E có thiết bị thật hoặc simulator kết nối; dữ liệu tạo mới dùng tiền tố QA-AUTOTEST và dọn sau case'
          : 'Môi trường UAT Host (https://congduclangson.ddns.net/admin) mở được; đăng nhập alias host_admin; dữ liệu tạo mới dùng tiền tố QA-AUTOTEST và dọn sau case';
      curTc = {
        id: mTc[1],
        name: mTc[2],
        priority: '',
        tech: '',
        coverage: '',
        ref: '',
        precond,
        data: '',
        steps: [],
        expected: ''
      };
      sheets[curSheet].push(curTc);
      inSteps = false;
      continue;
    }
    if (!curTc) continue;

    const mMeta = line.match(/^- Priority:\s*([^·]+)·\s*Tech:\s*([^·]+)·\s*Coverage:\s*(.+)$/);
    if (mMeta) {
      curTc.priority = mMeta[1].trim();
      curTc.tech = mMeta[2].trim();
      curTc.coverage = mMeta[3].trim();
      inSteps = false;
      continue;
    }
    if (line.startsWith('- Ref:')) { curTc.ref = line.slice(6).trim(); inSteps = false; continue; }
    if (line.startsWith('- Data:')) { curTc.data = line.slice(7).trim(); inSteps = false; continue; }
    if (line.startsWith('- Steps:')) { inSteps = true; continue; }
    if (line.startsWith('- Expected:')) { curTc.expected = line.slice(11).trim(); inSteps = false; continue; }
    if (inSteps && /^\s+\d+\./.test(line)) {
      curTc.steps.push(line.trim());
    }
  }
  return sheets;
}

const HEADERS = [
  'ID', 'Tên test case', 'Ưu tiên', 'Kỹ thuật', 'Phạm vi', 'Tham chiếu',
  'Điều kiện tiên quyết', 'Dữ liệu đầu vào', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kết quả thực tế', 'Trạng thái', 'Ghi chú / Bug'
];

const COL_WIDTHS = [12, 42, 10, 12, 18, 28, 34, 30, 44, 42, 20, 14, 22];

(async () => {
  const md = fs.readFileSync(mdPath, 'utf8');
  const sheets = parseMd(md);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);

  let totalAdded = 0;
  for (const [sheetName, tcs] of Object.entries(sheets)) {
    let ws = wb.getWorksheet(sheetName);
    if (ws) {
      wb.removeWorksheet(ws.id);
    }
    ws = wb.addWorksheet(sheetName);
    ws.columns = HEADERS.map((h, i) => ({ header: h, width: COL_WIDTHS[i] }));

    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    headerRow.height = 26;

    for (const tc of tcs) {
      const row = ws.addRow([
        tc.id,
        tc.name,
        tc.priority,
        tc.tech,
        tc.coverage,
        tc.ref,
        tc.precond,
        tc.data,
        tc.steps.join('\n'),
        tc.expected,
        '',
        'Chưa chạy',
        ''
      ]);
      row.alignment = { vertical: 'top', wrapText: true };
      totalAdded++;
    }

    ws.views = [{ state: 'frozen', ySplit: 1 }];
    ws.autoFilter = { from: 'A1', to: 'M1' };
    console.log(`Synced sheet [${sheetName}]: ${tcs.length} TCs`);
  }

  await wb.xlsx.writeFile(xlsxPath);
  console.log(`Done! Added ${totalAdded} Host TCs into ${xlsxPath}`);
})();
