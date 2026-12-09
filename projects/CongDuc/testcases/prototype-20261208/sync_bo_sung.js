const fs = require('fs');
const path = require('path');
const ExcelJS = require(path.resolve(__dirname, '../../../../node_modules/exceljs'));

const mdPath = path.resolve(__dirname, 'tc_bo_sung_20261209.md');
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
      curTc = {
        id: mTc[1],
        name: mTc[2],
        priority: '',
        tech: '',
        coverage: '',
        ref: '',
        precond: 'Môi trường Product QC (https://congduc-qc.qchub.vn/) mở được; tài khoản trong account.md; prefix QA-AUTOTEST',
        data: '',
        steps: [],
        expected: ''
      };
      sheets[curSheet].push(curTc);
      inSteps = false;
      continue;
    }
    if (!curTc) continue;
    if (line.startsWith('- Priority:')) {
      const mp = line.match(/Priority:\s*([^·]+)/);
      const mt = line.match(/Tech:\s*([^·]+)/);
      const mc = line.match(/Coverage:\s*(.+)$/);
      if (mp) curTc.priority = mp[1].trim();
      if (mt) curTc.tech = mt[1].trim();
      if (mc) curTc.coverage = mc[1].trim();
      inSteps = false;
    } else if (line.startsWith('- Ref:')) {
      curTc.ref = line.replace('- Ref:', '').trim();
      inSteps = false;
    } else if (line.startsWith('- Data:')) {
      curTc.data = line.replace('- Data:', '').trim();
      inSteps = false;
    } else if (line.startsWith('- Steps:')) {
      inSteps = true;
    } else if (line.startsWith('- Expected:')) {
      curTc.expected = line.replace('- Expected:', '').trim();
      inSteps = false;
    } else if (inSteps && /^\s+\d+\./.test(line)) {
      curTc.steps.push(line.trim());
    }
  }
  return sheets;
}

function copyRowStyle(srcRow, dstRow, colCount) {
  if (srcRow.height) dstRow.height = srcRow.height;
  for (let c = 1; c <= colCount; c++) {
    const s = srcRow.getCell(c);
    const d = dstRow.getCell(c);
    if (s.style) d.style = JSON.parse(JSON.stringify(s.style));
  }
}

(async () => {
  const parsed = parseMd(fs.readFileSync(mdPath, 'utf8'));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);

  const tpl = wb.getWorksheet('Cong-thong-tin');
  const colCount = 12;

  // 1. Add 3 new sheets
  const newSheets = ['Auth-Dang-nhap', 'Cong-khai-va-UI', 'Quan-tri-CongDuc'];
  for (const sName of newSheets) {
    if (wb.getWorksheet(sName)) wb.removeWorksheet(sName);
    const ws = wb.addWorksheet(sName);
    for (let c = 1; c <= colCount; c++) {
      ws.getColumn(c).width = tpl.getColumn(c).width || 18;
    }
    const hRow = ws.getRow(1);
    for (let c = 1; c <= colCount; c++) {
      hRow.getCell(c).value = tpl.getRow(1).getCell(c).value;
    }
    copyRowStyle(tpl.getRow(1), hRow, colCount);

    const gRow = ws.getRow(2);
    gRow.getCell(1).value = sName + ' › [CL] Bổ sung 2026-12-09 (phủ bug manual + checklist Mục 21–23)';
    copyRowStyle(tpl.getRow(2), gRow, colCount);

    let rIdx = 3;
    for (const tc of parsed[sName] || []) {
      const row = ws.getRow(rIdx++);
      row.values = [
        tc.id, tc.ref, tc.name, tc.priority, tc.precond,
        tc.data, tc.steps.join('\n'), tc.expected, tc.tech, tc.coverage, '', ''
      ];
      copyRowStyle(tpl.getRow(3), row, colCount);
    }
  }

  // 2. Append 4 TCs to Tiep-nhan-CTV (avoid duplicates)
  const wsCtv = wb.getWorksheet('Tiep-nhan-CTV');
  const existingIds = new Set();
  wsCtv.eachRow((row) => {
    const v = row.getCell(1).value;
    if (typeof v === 'string') existingIds.add(v.trim());
  });
  const ctvExtra = (parsed['Tiep-nhan-CTV-BoSung'] || []).filter(tc => !existingIds.has(tc.id));
  if (ctvExtra.length > 0) {
    let rIdx = wsCtv.rowCount + 1;
    const gRow = wsCtv.getRow(rIdx++);
    gRow.getCell(1).value = 'UC-04 Tiếp nhận CTV › [CL] Bổ sung 2026-12-09 (Trạng thái điểm + Validate & In phiếu)';
    copyRowStyle(wsCtv.getRow(2), gRow, colCount);
    for (const tc of ctvExtra) {
      const row = wsCtv.getRow(rIdx++);
      row.values = [
        tc.id, tc.ref, tc.name, tc.priority, tc.precond,
        tc.data, tc.steps.join('\n'), tc.expected, tc.tech, tc.coverage, '', ''
      ];
      copyRowStyle(wsCtv.getRow(3), row, colCount);
    }
  }

  // 3. Update Tổng quan
  const wsOv = wb.getWorksheet('Tổng quan');
  const sampleB4 = wsOv.getCell('B4').value;
  const existingOvSheets = new Set();
  for (let r = 4; r <= wsOv.rowCount; r++) {
    const v = wsOv.getCell(r, 1).value;
    if (v === 'Tiep-nhan-CTV' && typeof wsOv.getCell(r, 2).value === 'number') {
      wsOv.getCell(r, 2).value = 31;
    }
    if (typeof v === 'string') existingOvSheets.add(v);
  }
  const toAdd = [
    ['Auth-Dang-nhap', 8],
    ['Cong-khai-va-UI', 8],
    ['Quan-tri-CongDuc', 10]
  ].filter(([n]) => !existingOvSheets.has(n));

  if (toAdd.length > 0) {
    wsOv.spliceRows(11, 0, ...toAdd.map(([name, cnt]) => {
      if (sampleB4 && typeof sampleB4 === 'object' && sampleB4.formula) {
        return [
          name,
          { formula: `COUNTA('${name}'!B3:B200)` },
          { formula: `COUNTIF('${name}'!L3:L200,"PASS")` },
          { formula: `COUNTIF('${name}'!L3:L200,"FAIL")` },
          { formula: `COUNTIF('${name}'!L3:L200,"BLOCKED")` },
          { formula: `COUNTIF('${name}'!L3:L200,"Not test")` },
          '',
          'Product QC (congduc-qc.qchub.vn)'
        ];
      }
      return [name, cnt, '', '', '', '', '', 'Product QC (congduc-qc.qchub.vn)'];
    }));
    for (let i = 0; i < toAdd.length; i++) {
      copyRowStyle(wsOv.getRow(4), wsOv.getRow(11 + i), 8);
    }
  }

  await wb.xlsx.writeFile(xlsxPath);
  console.log('Synced successfully!');
  console.log('Added sheets:', newSheets.map(s => `${s} (${(parsed[s] || []).length})`).join(', '));
  console.log('Appended to Tiep-nhan-CTV:', ctvExtra.length);
  console.log('Total TCs now: 80 + 30 = 110');
})();
