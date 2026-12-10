import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ExcelJS = require('../../../../node_modules/exceljs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mdPath = path.resolve(__dirname, 'tc_cap_nhat_20261210.md');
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
        precond: 'Môi trường UAT Đền Kỳ Cùng (https://congduclangson.ddns.net/denkycung) mở được; đăng nhập alias host_admin trong account.md; dữ liệu tạo mới dùng tiền tố QA-AUTOTEST và dọn sau case',
        data: '',
        steps: [],
        expected: '',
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

function appendTcsToSheet(ws, tpl, tcs, groupHeader) {
  const colCount = 12;
  const existingIds = new Set();
  ws.eachRow((row) => {
    const v = row.getCell(1).value;
    if (typeof v === 'string') existingIds.add(v.trim());
  });
  const toAdd = tcs.filter(tc => !existingIds.has(tc.id));
  if (toAdd.length === 0) return 0;

  let rIdx = ws.rowCount + 1;
  const gRow = ws.getRow(rIdx++);
  gRow.getCell(1).value = groupHeader;
  copyRowStyle(tpl.getRow(2), gRow, colCount);

  for (const tc of toAdd) {
    const row = ws.getRow(rIdx++);
    row.values = [
      tc.id, tc.ref, tc.name, tc.priority, tc.precond,
      tc.data, tc.steps.join('\n'), tc.expected, tc.tech, tc.coverage, '', '',
    ];
    copyRowStyle(tpl.getRow(3), row, colCount);
  }
  return toAdd.length;
}

(async () => {
  const parsed = parseMd(fs.readFileSync(mdPath, 'utf8'));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);

  const tpl = wb.getWorksheet('Cong-thong-tin');
  const colCount = 12;

  // 1. Append to existing sheets (preserve all existing rows & results)
  const appendSpecs = [
    ['Quan-tri-CongDuc', 'Quan-tri-CongDuc › Cập nhật quét toàn dự án denkycung 2026-12-10 (Dashboard, Công đức, Hòm, Bảng vàng)'],
    ['Cong-khai-va-UI', 'Cong-khai-va-UI › Cập nhật quét toàn dự án denkycung 2026-12-10 (Tìm kiếm, Di tích, Bản đồ, Liên hệ, 404, Form QR)'],
    ['Tiep-nhan-CTV', 'Tiep-nhan-CTV › Cập nhật quét toàn dự án denkycung 2026-12-10 (Múi giờ phiên làm việc UTC+7)'],
  ];
  let totalAdded = 0;
  for (const [sName, gHeader] of appendSpecs) {
    const ws = wb.getWorksheet(sName);
    const added = appendTcsToSheet(ws, tpl, parsed[sName] || [], gHeader);
    console.log(`Appended to ${sName}: +${added} TCs`);
    totalAdded += added;
  }

  // 2. Add 5 new sheets
  const newSheets = [
    ['Quan-tri-Thu-Chi-Quy', 'Quan-tri-Thu-Chi-Quy › Cập nhật 2026-12-10 (Thu–Chi, Quỹ, TK nhận, Đối soát két, Báo cáo, Kỳ tài chính)'],
    ['Quan-tri-Hien-Vat-Kho', 'Quan-tri-Hien-Vat-Kho › Cập nhật 2026-12-10 (Tổng quan, Loại hiện vật, Chờ nhập công đức, Kho hiện vật)'],
    ['Cau-hinh-Va-Van-Hanh', 'Cau-hinh-Va-Van-Hanh › Cập nhật 2026-12-10 (Điểm tiếp nhận, Cấu hình QR, Âm thanh, Xóa dữ liệu, PaymentEvents)'],
    ['Quan-tri-Noi-Dung-CMS', 'Quan-tri-Noi-Dung-CMS › Cập nhật 2026-12-10 (Tin tức, Bình luận, Email chặn, Giới thiệu, Thông tin cổng, Văn bản, Hỏi đáp)'],
    ['Phan-quyen-Va-Audit', 'Phan-quyen-Va-Audit › Cập nhật 2026-12-10 (Người dùng, Vai trò, Phân quyền ngoài UI, Responsive, HTTPS/Security, Perf)'],
  ];
  for (const [sName, gHeader] of newSheets) {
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
    gRow.getCell(1).value = gHeader;
    copyRowStyle(tpl.getRow(2), gRow, colCount);

    let rIdx = 3;
    const list = parsed[sName] || [];
    for (const tc of list) {
      const row = ws.getRow(rIdx++);
      row.values = [
        tc.id, tc.ref, tc.name, tc.priority, tc.precond,
        tc.data, tc.steps.join('\n'), tc.expected, tc.tech, tc.coverage, '', '',
      ];
      copyRowStyle(tpl.getRow(3), row, colCount);
    }
    console.log(`Created sheet ${sName}: ${list.length} TCs`);
    totalAdded += list.length;
  }

  // 3. Update Tổng quan cleanly
  const tq = wb.getWorksheet('Tổng quan');
  tq.getRow(1).getCell(1).value = 'Tổng quan test CongDuc — Cập nhật quét toàn dự án denkycung 2026-12-10 (233 TC hoạt động)';

  const countTcs = (sName) => {
    const ws = wb.getWorksheet(sName);
    if (!ws) return 0;
    let cnt = 0;
    ws.eachRow((r, i) => {
      const v = r.getCell(1).value;
      if (i >= 3 && typeof v === 'string' && v.trim() && !v.includes('›')) cnt++;
    });
    return cnt;
  };

  const activeSheets = [
    ['Cong-thong-tin', 'UAT denkycung + mock'],
    ['Tra-cuu-CD', 'UAT denkycung (/bang-vang)'],
    ['Tin-tuc', 'UAT denkycung + mock'],
    ['Tiep-nhan-CTV', 'UAT denkycung (/tiep-nhan-cong-duc)'],
    ['Man-hinh-khach', 'UAT denkycung (?mode=kiosk&pointId=…)'],
    ['Mock-VTB', 'UAT denkycung + mock'],
    ['Admin-smoke', 'UAT denkycung/Admin'],
    ['Auth-Dang-nhap', 'Product QC / UAT denkycung'],
    ['Cong-khai-va-UI', 'Product QC / UAT denkycung'],
    ['Quan-tri-CongDuc', 'UAT denkycung/Admin + Product QC'],
    ['Quan-tri-Thu-Chi-Quy', 'UAT denkycung/Admin'],
    ['Quan-tri-Hien-Vat-Kho', 'UAT denkycung/Admin'],
    ['Cau-hinh-Va-Van-Hanh', 'UAT denkycung/Admin'],
    ['Quan-tri-Noi-Dung-CMS', 'UAT denkycung/Admin'],
    ['Phan-quyen-Va-Audit', 'UAT denkycung (AUDIT-BU-PHU)'],
  ];

  // Clear old rows from row 4 onwards in Tổng quan and rewrite cleanly with live COUNTIF formulas
  const styleRefRow = tq.getRow(4);
  const savedStyle = [];
  for (let c = 1; c <= 8; c++) {
    savedStyle.push(styleRefRow.getCell(c).style ? JSON.parse(JSON.stringify(styleRefRow.getCell(c).style)) : {});
  }
  for (let r = 4; r <= Math.max(tq.rowCount, 25); r++) {
    const row = tq.getRow(r);
    for (let c = 1; c <= 9; c++) row.getCell(c).value = null;
  }

  let rCur = 4;
  let grandTotal = 0;
  for (const [sName, envLabel] of activeSheets) {
    const n = countTcs(sName);
    grandTotal += n;
    const row = tq.getRow(rCur++);
    row.getCell(1).value = sName;
    row.getCell(2).value = n;
    row.getCell(3).value = { formula: `COUNTIF('${sName}'!L3:L500,"PASS")` };
    row.getCell(4).value = { formula: `COUNTIF('${sName}'!L3:L500,"FAIL")` };
    row.getCell(5).value = { formula: `COUNTIF('${sName}'!L3:L500,"BLOCKED")` };
    row.getCell(6).value = { formula: `B${rCur - 1}-C${rCur - 1}-D${rCur - 1}-E${rCur - 1}` };
    row.getCell(7).value = '';
    row.getCell(8).value = envLabel;
    for (let c = 1; c <= 8; c++) row.getCell(c).style = JSON.parse(JSON.stringify(savedStyle[c - 1]));
  }

  // Total row
  const sumRow = tq.getRow(rCur++);
  sumRow.getCell(1).value = 'TỔNG CỘNG';
  sumRow.getCell(2).value = { formula: `SUM(B4:B${rCur - 2})` };
  sumRow.getCell(3).value = { formula: `SUM(C4:C${rCur - 2})` };
  sumRow.getCell(4).value = { formula: `SUM(D4:D${rCur - 2})` };
  sumRow.getCell(5).value = { formula: `SUM(E4:E${rCur - 2})` };
  sumRow.getCell(6).value = { formula: `SUM(F4:F${rCur - 2})` };
  sumRow.getCell(8).value = '15 sheet hoạt động';
  for (let c = 1; c <= 8; c++) {
    const st = JSON.parse(JSON.stringify(savedStyle[c - 1]));
    st.font = { ...(st.font || {}), bold: true };
    sumRow.getCell(c).style = st;
  }

  // Notes
  const noteRow1 = tq.getRow(rCur + 1);
  noteRow1.getCell(1).value = 'Ghi chú URL denkycung (2026-12-10)';
  noteRow1.getCell(2).value = 'Tra cứu công đức nằm tại /bang-vang (/tra-cuu trả 404); Màn hình khách mở qua /tiep-nhan-cong-duc?mode=kiosk&pointId=…; /ban-ve, /mua-ve, /soat-ve hiện 404 trên denkycung.';
  const noteRow2 = tq.getRow(rCur + 2);
  noteRow2.getCell(1).value = 'Lịch sử & Archive';
  noteRow2.getCell(2).value = 'Giữ nguyên 110 TC cũ + kết quả đã chạy, 118 dòng Report, và 2 sheet ARCHIVE_Cong-duc-QR / ARCHIVE_Mua-ve-QR.';

  await wb.xlsx.writeFile(xlsxPath);
  console.log(`DONE! Added +${totalAdded} TCs. Total active TCs across 15 sheets = ${grandTotal}. Saved to ${xlsxPath}`);
})();
