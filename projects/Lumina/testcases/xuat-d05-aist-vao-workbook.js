'use strict';
/** Replace MAUVB_33+ / AI Studio sheet from draft (sau Jordan sửa tất cả) */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, 'tc-data', 'd05-aist-draft.json');
const draft = JSON.parse(fs.readFileSync(DRAFT, 'utf8'));

const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE = { color: { argb: 'FFFFFFFF' }, bold: true };
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };

function isD05Id(id) {
  const m = String(id || '').match(/^MAUVB_(\d+)$/i);
  if (m && Number(m[1]) >= 33) return true;
  if (/^AIST_/i.test(String(id || ''))) return true;
  return false;
}

function isD05GroupRow(val) {
  const s = String(val || '');
  return /UC-0[1-6] Soạn|UC-05 AI Studio|Internet \/ ngoài|bộ dữ liệu \+ \[n\]|L3 vs L1|Picker \/mau|Cleanup \/ bằng chứng|Map và tạo media/i.test(
    s
  );
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const mau = wb.getWorksheet('Mẫu văn bản Word');

  // Xóa dòng D-05 cũ trên sheet Mẫu văn bản Word (từ dưới lên)
  const delMau = [];
  mau.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '');
    const c1 = String(row.getCell(1).value || '');
    if (isD05Id(id) || isD05GroupRow(c1) || isD05GroupRow(row.getCell(3).value)) delMau.push(i);
  });
  for (let i = delMau.length - 1; i >= 0; i--) mau.spliceRows(delMau[i], 1);

  function appendGroup(ws, title) {
    const r = ws.addRow([title, '', '', '', '', '', '', '', '', '', '', '']);
    // không merge — tránh lỗi «already merged» trên sheet cũ
    for (let c = 1; c <= 12; c++) {
      r.getCell(c).font = WHITE;
      r.getCell(c).fill = MODULE_FILL;
    }
  }
  function appendCase(ws, c) {
    const r = ws.addRow([
      c.id,
      c.ref,
      c.caseName,
      c.priority,
      c.prerequisites,
      c.testData,
      c.steps,
      c.expectedResult,
      c.technique,
      c.coverage,
      '',
      '',
    ]);
    r.eachCell((cell) => {
      cell.alignment = { wrapText: true, vertical: 'top' };
    });
  }

  let addedMau = 0;
  for (const g of draft.groups) {
    appendGroup(mau, g.group);
    for (const c of g.cases) {
      appendCase(mau, c);
      addedMau++;
    }
  }

  // AI Studio: recreate
  let aist = wb.getWorksheet('AI Studio');
  if (aist) wb.removeWorksheet(aist.id);
  aist = wb.addWorksheet('AI Studio', { views: [{ state: 'frozen', ySplit: 1 }] });
  const headers = [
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
  const hr = aist.addRow(headers);
  hr.font = { color: { argb: 'FFFFFFFF' }, bold: true };
  hr.fill = HEADER_FILL;
  [14, 16, 48, 10, 40, 35, 55, 55, 10, 16, 12, 40].forEach((w, i) => {
    aist.getColumn(i + 1).width = w;
  });

  let addedAist = 0;
  for (const g of draft.aistGroups) {
    appendGroup(aist, g.group);
    for (const c of g.cases) {
      appendCase(aist, c);
      addedAist++;
    }
  }

  // Tổng quan
  const tong = wb.getWorksheet('Tổng quan');
  if (tong) {
    let mauCount = 0;
    mau.eachRow((row, i) => {
      if (i > 1 && /^MAUVB_/i.test(String(row.getCell(1).value || ''))) mauCount++;
    });
    let aistCount = 0;
    aist.eachRow((row, i) => {
      if (i > 1 && /^AIST_/i.test(String(row.getCell(1).value || ''))) aistCount++;
    });
    let cnhCount = 0;
    const cnh = wb.getWorksheet('Cá nhân hóa AI');
    if (cnh) {
      cnh.eachRow((row, i) => {
        if (i > 1 && /^CNH_/i.test(String(row.getCell(1).value || ''))) cnhCount++;
      });
    }
    while (tong.rowCount > 1) tong.spliceRows(2, 1);
    tong.addRow(['Module A - Cá nhân hóa cho trợ lý AI', cnhCount]);
    tong.addRow(['Module B - Xuất Word theo mẫu (gồm D-05)', mauCount]);
    tong.addRow(['Module C - AI Studio', aistCount]);
    tong.addRow(['TỔNG CỘNG HỆ THỐNG', cnhCount + mauCount + aistCount]);
  }

  await wb.xlsx.writeFile(XLSX);

  fs.writeFileSync(
    path.join(__dirname, 'blueprint_mau-word-d05-aist_20261110.md'),
    `# Blueprint Mẫu Word D-05 + AI Studio\n\nDuyệt: ok · Jordan: tất cả #1–#11 đã áp · ${new Date().toISOString()}\n\nMAUVB: ${addedMau} case · AIST: ${addedAist} case (gồm AIST_04b)\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(__dirname, 'charters_mau-word-d05-aist_20261110.md'),
    draft.charters.map((c) => `## ${c.id} · ${c.title}\n- Timebox: ${c.timebox}\n- Mục tiêu: ${c.goal}\n`).join('\n'),
    'utf8'
  );

  console.log(JSON.stringify({ addedMau, addedAist }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
