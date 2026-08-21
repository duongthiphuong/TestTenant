const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

const OUTPUT_PATH = path.join(__dirname, 'testcase_mymeeting-api_20260820.xlsx');


const COLS = [
  { header: 'ID',                    key: 'id',             width: 20 },
  { header: 'Tên Test Case',         key: 'caseName',       width: 48 },
  { header: 'Độ ưu tiên',            key: 'priority',       width: 12 },
  { header: 'Điều kiện tiên quyết',  key: 'prerequisites',  width: 45 },
  { header: 'Các bước thực hiện',    key: 'steps',          width: 50 },
  { header: 'Test Data',             key: 'testData',       width: 42 },
  { header: 'Kết quả mong đợi',      key: 'expectedResult', width: 55 },
  { header: 'Kết quả Dev',           key: 'resultDev',      width: 14 },
  { header: 'Kết quả Stg',           key: 'resultStg',      width: 14 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT  = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP    = { wrapText: true, vertical: 'top' };

const TEST_DATA = require('./tc-data/test-data.js');

// Bo TC API dung 9 cot: 8 cot cua tc-format.md + Test Data chen vao giua
// Cac buoc thuc hien va Ket qua mong doi (QA chot 2026-08-20).
const TEST_CASES = [
  ...require('./tc-data/part1.js'),
  ...require('./tc-data/part2.js'),
  ...require('./tc-data/part3.js'),
  ...require('./tc-data/part4.js'),
].map(tc => ({ ...tc, testData: TEST_DATA[tc.id] || '' }));

// --- Kiem tra truoc khi xuat: ID lien tuc, khong trung, khong lo ---
function kiemTraId() {
  const ids = TEST_CASES.map(tc => tc.id);
  const trung = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (trung.length) throw new Error('ID trung: ' + [...new Set(trung)].join(', '));

  const so = ids.map(id => parseInt(id.replace('MM_API_', ''), 10));
  for (let i = 0; i < so.length; i++) {
    if (so[i] !== i + 1) {
      throw new Error(`ID bi lo hoac sai thu tu tai vi tri ${i + 1}: gap ${ids[i]}, cho doi MM_API_${String(i + 1).padStart(2, '0')}`);
    }
  }

  const thieu = TEST_CASES.filter(tc => !tc.group || !tc.caseName || !tc.priority || !tc.steps || !tc.expectedResult);
  if (thieu.length) throw new Error('Thieu truong bat buoc o: ' + thieu.map(t => t.id).join(', '));

  const thieuData = TEST_CASES.filter(tc => !tc.testData);
  if (thieuData.length) throw new Error('Thieu cot Test Data o: ' + thieuData.map(t => t.id).join(', '));

  const ten = TEST_CASES.map(tc => tc.caseName);
  const tenTrung = ten.filter((v, i) => ten.indexOf(v) !== i);
  if (tenTrung.length) throw new Error('Ten case trung: ' + [...new Set(tenTrung)].join(' | '));

  const daGap = new Set(); let nhomTruoc = null;
  for (const tc of TEST_CASES) {
    if (tc.group === nhomTruoc) continue;
    if (daGap.has(tc.group)) throw new Error('Nhom bi mo lai (Excel se co 2 dong nhom trung): ' + tc.group + ' tai ' + tc.id);
    daGap.add(tc.group); nhomTruoc = tc.group;
  }

  const uuTienLa = ['High', 'Medium', 'Low'];
  const saiUuTien = TEST_CASES.filter(tc => !uuTienLa.includes(tc.priority));
  if (saiUuTien.length) throw new Error('Do uu tien khong hop le o: ' + saiUuTien.map(t => t.id).join(', '));

  console.log(`✓ Kiem tra ID: ${ids.length} TC, lien tuc MM_API_01..MM_API_${so[so.length - 1]}, khong trung, khong lo`);
}

async function main() {
  kiemTraId();

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Test Cases');
  ws.columns = COLS;

  const headerRow = ws.getRow(1);
  headerRow.height = 30;
  COLS.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
  });

  let lastDataRow = 1;
  let currentGroup = null;
  let soNhom = 0;

  for (const tc of TEST_CASES) {
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
      soNhom++;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:I${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
      groupRow.height = 22;
    }

    const row = ws.addRow({
      id:             tc.id,
      caseName:       tc.caseName,
      priority:       tc.priority,
      prerequisites:  tc.prerequisites,
      steps:          tc.steps,
      testData:       tc.testData,
      expectedResult: tc.expectedResult,
      resultDev:      '',
      resultStg:      '',
    });

    const lineCount = Math.max(
      (tc.steps || '').split('\n').length,
      (tc.expectedResult || '').split('\n').length,
      (tc.prerequisites || '').split('\n').length,
      (tc.testData || '').split('\n').length,
    );
    row.height = Math.max(20, lineCount * 16);
    COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP_TOP; });

    lastDataRow = row.number;
  }

  for (let r = 2; r <= lastDataRow; r++) {
    ['H', 'I'].forEach(col => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }

  ws.views = [{ state: 'frozen', ySplit: 1 }];

  await wb.xlsx.writeFile(OUTPUT_PATH);

  const theoKyThuat = {};
  TEST_CASES.forEach(tc => {
    // [A-Z0-9-] chu khong phai [A-Z]: nhom UC-11 dung nhan [E-01] — do la cong quy trinh,
    // co y KHONG phai mot ky thuat thiet ke TC trong techniques.md (review #19).
    const m = tc.group.match(/\[([A-Z0-9-]+)\]/);
    const tag = m ? m[1] : '(khong tag)';
    theoKyThuat[tag] = (theoKyThuat[tag] || 0) + 1;
  });
  const theoUuTien = {};
  TEST_CASES.forEach(tc => { theoUuTien[tc.priority] = (theoUuTien[tc.priority] || 0) + 1; });

  console.log(`✓ Da tao: ${OUTPUT_PATH}`);
  console.log(`  ${TEST_CASES.length} test case / ${soNhom} nhom`);
  console.log(`  Ky thuat: ${Object.entries(theoKyThuat).map(([k, v]) => k + ' ' + v).join(' · ')}`);
  console.log(`  Uu tien:  ${Object.entries(theoUuTien).map(([k, v]) => k + ' ' + v).join(' · ')}`);
}

main().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
