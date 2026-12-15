/**
 * Rebuild MCA testcase workbook theo cấu trúc 4 sheet:
 * 1. Report  – COUNTIF/% sống từ Testcase + Bug Log
 * 2. Testcase – STT (công thức), Result dropdown, link Fail → Bug Log
 * 3. Bug Log  – STT, link → Testcase, status dropdown
 * 4. Q&A      – cột Q / A cho BA confirm
 */
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = require('xlsx');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'MCA_Testcase_FULL_20260916 (2).backup.xlsx');
const OUT = path.join(ROOT, 'MCA_Testcase_FULL_20260916 (2).xlsx');

const RESULT_OPTS = 'Passed,Failed,Blocked,Not test';
const BUG_STATUS_OPTS =
  'Ready for Test,To Do,Reject,Dev in Progress,Waiting for Response,Pass';
const SEVERITY_OPTS = 'Cao,Trung bình,Thấp';

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const SECTION_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_BOLD = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 };
const WRAP_TOP = { wrapText: true, vertical: 'top' };
const LINK_FONT = { color: { argb: 'FF0563C1' }, underline: true };
const THIN = {
  top: { style: 'thin', color: { argb: 'FFD0D7DE' } },
  left: { style: 'thin', color: { argb: 'FFD0D7DE' } },
  bottom: { style: 'thin', color: { argb: 'FFD0D7DE' } },
  right: { style: 'thin', color: { argb: 'FFD0D7DE' } },
};

function cellText(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if (v.text) return String(v.text);
    if (v.result != null) return String(v.result);
  }
  return String(v);
}

function normalizeStatus(raw) {
  const s = cellText(raw).trim();
  if (!s) return 'To Do';
  const map = {
    'to do': 'To Do',
    todo: 'To Do',
    'dev in progress': 'Dev in Progress',
    'dev inprogress': 'Dev in Progress',
    'ready for test': 'Ready for Test',
    pass: 'Pass',
    reject: 'Reject',
    'waiting for response': 'Waiting for Response',
    'waitting for responce': 'Waiting for Response',
    'waitting for response': 'Waiting for Response',
    close: 'Pass',
  };
  return map[s.toLowerCase()] || s;
}

function loadSource() {
  const wb = XLSX.readFile(SRC, { cellDates: true });
  const tcRows = XLSX.utils.sheet_to_json(wb.Sheets['Testcase'], {
    header: 1,
    defval: '',
    raw: false,
  });
  const bugRows = XLSX.utils.sheet_to_json(wb.Sheets['Bug Log'], {
    header: 1,
    defval: '',
    raw: false,
  });
  const qaRows = XLSX.utils.sheet_to_json(wb.Sheets['Q&A'], {
    header: 1,
    defval: '',
    raw: false,
  });

  const testcases = tcRows.slice(1).filter((r) => cellText(r[2]).trim());
  const bugs = bugRows.slice(1).filter((r) => cellText(r[0]).trim());
  const questions = qaRows.slice(1).filter((r) => {
    // old: STT|Module|TC|Q|A  OR already Q|A
    return cellText(r[3]).trim() || cellText(r[0]).trim();
  });

  return { testcases, bugs, questions };
}

function styleHeader(row, colCount) {
  row.height = 28;
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.fill = HEADER_FILL;
    cell.font = WHITE_BOLD;
    cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    cell.border = THIN;
  }
}

function applyDataValidation(ws, colLetter, fromRow, toRow, listFormula) {
  for (let r = fromRow; r <= toRow; r++) {
    ws.getCell(`${colLetter}${r}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [`"${listFormula}"`],
      showErrorMessage: true,
      errorTitle: 'Giá trị không hợp lệ',
      error: `Chọn một trong: ${listFormula}`,
    };
  }
}

function buildTcToBugMap(bugs) {
  const map = {};
  for (const b of bugs) {
    const bugId = cellText(b[0]).trim();
    const ids = cellText(b[1])
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const id of ids) {
      if (!map[id]) map[id] = [];
      if (!map[id].includes(bugId)) map[id].push(bugId);
    }
  }
  return map;
}

function uniqueModules(testcases) {
  const seen = new Set();
  const mods = [];
  for (const r of testcases) {
    const m = cellText(r[0]).trim();
    if (m && !seen.has(m)) {
      seen.add(m);
      mods.push(m);
    }
  }
  return mods;
}

function parseQaRow(q) {
  // Format cũ: [STT, Module, Testcase ID, Q, A]
  if (cellText(q[3]).trim()) {
    const module = cellText(q[1]).trim();
    const tcId = cellText(q[2]).trim();
    const question = cellText(q[3]).trim();
    const answer = cellText(q[4]).trim();
    const prefix = [module, tcId].filter(Boolean).join(' · ');
    return {
      q: prefix ? `[${prefix}] ${question}` : question,
      a: answer,
    };
  }
  // Format 2 cột: [Q, A] hoặc [STT, Q, A]
  if (cellText(q[1]).trim() && !cellText(q[2]).trim() && String(q[0]).match(/^\d+$/)) {
    return { q: cellText(q[1]).trim(), a: cellText(q[2]).trim() };
  }
  return { q: cellText(q[0]).trim(), a: cellText(q[1]).trim() };
}

async function main() {
  const { testcases, bugs, questions } = loadSource();
  const tcToBugs = buildTcToBugMap(bugs);
  const modules = uniqueModules(testcases);
  const tcIdToRow = {};
  const bugIdToRow = {};

  // Pre-compute row numbers
  testcases.forEach((r, i) => {
    tcIdToRow[cellText(r[2]).trim()] = i + 2;
  });
  bugs.forEach((b, i) => {
    bugIdToRow[cellText(b[0]).trim()] = i + 2;
  });

  const wb = new ExcelJS.Workbook();
  wb.creator = 'QA';
  wb.created = new Date();

  // ═══════════ Sheet 1: Report ═══════════
  const wsReport = wb.addWorksheet('Report', {
    properties: { tabColor: { argb: 'FF1F4E79' } },
  });
  wsReport.getColumn(1).width = 3;
  wsReport.getColumn(2).width = 28;
  for (let c = 3; c <= 8; c++) wsReport.getColumn(c).width = 12;

  wsReport.mergeCells('B2:H2');
  wsReport.getCell('B2').value = 'MCA — Báo cáo Test Case toàn dự án';
  wsReport.getCell('B2').font = { bold: true, size: 16, color: { argb: 'FF1F4E79' } };

  wsReport.mergeCells('B3:H3');
  wsReport.getCell('B3').value =
    `Ngày tạo: ${new Date().toISOString().slice(0, 10)}  |  Môi trường: scraper.teval.site`;

  wsReport.mergeCells('B4:H4');
  wsReport.getCell('B4').value =
    'Số liệu dùng CÔNG THỨC sống (COUNTA/COUNTIF/COUNTIFS) từ sheet Testcase & Bug Log. Đổi Result/Status → Report tự cập nhật. STT trên Testcase/Bug Log cũng là công thức.';
  wsReport.getCell('B4').font = { italic: true, size: 10, color: { argb: 'FF57606A' } };

  wsReport.getCell('B6').value = 'TỔNG QUAN TOÀN DỰ ÁN';
  wsReport.getCell('B6').fill = SECTION_FILL;
  wsReport.getCell('B6').font = WHITE_BOLD;
  wsReport.mergeCells('B6:H6');

  const headers = ['Chỉ số', 'Tổng case', 'Passed', 'Failed', 'Blocked', 'Not test', '% Pass'];
  headers.forEach((h, i) => {
    const cell = wsReport.getCell(7, i + 2);
    cell.value = h;
    cell.fill = HEADER_FILL;
    cell.font = WHITE_BOLD;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = THIN;
  });

  wsReport.getCell('B8').value = 'Toàn dự án';
  // Cột D = ID trên sheet Testcase (sau khi thêm STT)
  wsReport.getCell('C8').value = { formula: 'COUNTA(Testcase!D:D)-1' };
  wsReport.getCell('D8').value = { formula: 'COUNTIF(Testcase!J:J,"Passed")' };
  wsReport.getCell('E8').value = { formula: 'COUNTIF(Testcase!J:J,"Failed")' };
  wsReport.getCell('F8').value = { formula: 'COUNTIF(Testcase!J:J,"Blocked")' };
  wsReport.getCell('G8').value = { formula: 'COUNTIF(Testcase!J:J,"Not test")' };
  wsReport.getCell('H8').value = { formula: 'IFERROR(D8/C8,0)' };
  wsReport.getCell('H8').numFmt = '0.0%';
  for (let c = 2; c <= 8; c++) {
    wsReport.getCell(8, c).border = THIN;
    wsReport.getCell(8, c).alignment = { horizontal: c === 2 ? 'left' : 'center' };
  }

  wsReport.getCell('B10').value = 'CHI TIẾT THEO MODULE';
  wsReport.getCell('B10').fill = SECTION_FILL;
  wsReport.getCell('B10').font = WHITE_BOLD;
  wsReport.mergeCells('B10:H10');

  headers.forEach((h, i) => {
    const cell = wsReport.getCell(11, i + 2);
    cell.value = h;
    cell.fill = HEADER_FILL;
    cell.font = WHITE_BOLD;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = THIN;
  });

  modules.forEach((mod, i) => {
    const r = 12 + i;
    wsReport.getCell(`B${r}`).value = mod;
    wsReport.getCell(`C${r}`).value = { formula: `COUNTIF(Testcase!$B:$B,$B${r})` };
    wsReport.getCell(`D${r}`).value = {
      formula: `COUNTIFS(Testcase!$B:$B,$B${r},Testcase!$J:$J,"Passed")`,
    };
    wsReport.getCell(`E${r}`).value = {
      formula: `COUNTIFS(Testcase!$B:$B,$B${r},Testcase!$J:$J,"Failed")`,
    };
    wsReport.getCell(`F${r}`).value = {
      formula: `COUNTIFS(Testcase!$B:$B,$B${r},Testcase!$J:$J,"Blocked")`,
    };
    wsReport.getCell(`G${r}`).value = {
      formula: `COUNTIFS(Testcase!$B:$B,$B${r},Testcase!$J:$J,"Not test")`,
    };
    wsReport.getCell(`H${r}`).value = { formula: `IFERROR(D${r}/C${r},0)` };
    wsReport.getCell(`H${r}`).numFmt = '0.0%';
    for (let c = 2; c <= 8; c++) {
      wsReport.getCell(r, c).border = THIN;
      wsReport.getCell(r, c).alignment = { horizontal: c === 2 ? 'left' : 'center' };
    }
  });

  const afterMod = 12 + modules.length + 1;
  wsReport.getCell(`B${afterMod}`).value = 'TỔNG QUAN BUG LOG';
  wsReport.getCell(`B${afterMod}`).fill = SECTION_FILL;
  wsReport.getCell(`B${afterMod}`).font = WHITE_BOLD;
  wsReport.mergeCells(`B${afterMod}:D${afterMod}`);

  const bugBlock = afterMod + 1;
  wsReport.getCell(`B${bugBlock}`).value = 'Tổng số bug:';
  wsReport.getCell(`C${bugBlock}`).value = { formula: "COUNTA('Bug Log'!B:B)-1" };

  wsReport.getCell(`B${bugBlock + 1}`).value = 'Theo mức độ:';
  wsReport.getCell(`B${bugBlock + 2}`).value = '  - Cao';
  wsReport.getCell(`C${bugBlock + 2}`).value = {
    formula: "COUNTIF('Bug Log'!I:I,\"Cao\")",
  };
  wsReport.getCell(`B${bugBlock + 3}`).value = '  - Trung bình';
  wsReport.getCell(`C${bugBlock + 3}`).value = {
    formula: "COUNTIF('Bug Log'!I:I,\"Trung bình\")",
  };
  wsReport.getCell(`B${bugBlock + 4}`).value = '  - Thấp';
  wsReport.getCell(`C${bugBlock + 4}`).value = {
    formula: "COUNTIF('Bug Log'!I:I,\"Thấp\")",
  };

  wsReport.getCell(`B${bugBlock + 6}`).value = 'Theo trạng thái:';
  [
    'To Do',
    'Dev in Progress',
    'Ready for Test',
    'Waiting for Response',
    'Reject',
    'Pass',
  ].forEach((s, i) => {
    const r = bugBlock + 7 + i;
    wsReport.getCell(`B${r}`).value = `  - ${s}`;
    wsReport.getCell(`C${r}`).value = { formula: `COUNTIF('Bug Log'!J:J,"${s}")` };
  });

  // ═══════════ Sheet 2: Testcase ═══════════
  const wsTc = wb.addWorksheet('Testcase', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  wsTc.columns = [
    { header: 'STT', width: 8 },
    { header: 'Module', width: 22 },
    { header: 'Nhóm', width: 28 },
    { header: 'ID', width: 12 },
    { header: 'Case Name', width: 48 },
    { header: 'Prerequisites', width: 36 },
    { header: 'Steps', width: 48 },
    { header: 'Expected Result', width: 42 },
    { header: 'Spec Reference (bằng chứng)', width: 40 },
    { header: 'Result Dev', width: 12 },
    { header: 'Result Stg', width: 12 },
    { header: 'Bug liên quan', width: 18 },
  ];
  styleHeader(wsTc.getRow(1), 12);

  testcases.forEach((r, i) => {
    const rowNum = i + 2;
    const id = cellText(r[2]).trim();
    const linkedBugs = tcToBugs[id] || [];
    const bugText =
      linkedBugs.length > 0 ? linkedBugs.join(', ') : cellText(r[10]).trim();
    const firstBug = linkedBugs[0];
    const bugRow = firstBug ? bugIdToRow[firstBug] : null;

    const row = wsTc.getRow(rowNum);
    row.getCell(1).value = { formula: `IF(D${rowNum}="","",ROW()-1)` };
    row.getCell(2).value = cellText(r[0]);
    row.getCell(3).value = cellText(r[1]);
    row.getCell(4).value = id;
    row.getCell(5).value = cellText(r[3]);
    row.getCell(6).value = cellText(r[4]);
    row.getCell(7).value = cellText(r[5]);
    row.getCell(8).value = cellText(r[6]);
    row.getCell(9).value = cellText(r[7]);
    row.getCell(10).value = cellText(r[8]).trim();
    row.getCell(11).value = cellText(r[9]).trim();

    if (bugRow && bugText) {
      row.getCell(12).value = {
        text: bugText,
        hyperlink: `#'Bug Log'!B${bugRow}`,
      };
      row.getCell(12).font = LINK_FONT;
    } else {
      row.getCell(12).value = bugText;
    }

    for (let c = 1; c <= 12; c++) {
      row.getCell(c).alignment = WRAP_TOP;
      row.getCell(c).border = THIN;
    }
    const lines = Math.max(
      cellText(r[5]).split('\n').length,
      cellText(r[6]).split('\n').length,
      2
    );
    row.height = Math.min(120, Math.max(22, lines * 14));
  });

  const tcLast = testcases.length + 1;
  applyDataValidation(wsTc, 'J', 2, tcLast, RESULT_OPTS);
  applyDataValidation(wsTc, 'K', 2, tcLast, RESULT_OPTS);
  wsTc.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: tcLast, column: 12 },
  };

  // ═══════════ Sheet 3: Bug Log ═══════════
  const wsBug = wb.addWorksheet('Bug Log', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  wsBug.columns = [
    { header: 'STT', width: 8 },
    { header: 'Bug ID', width: 12 },
    { header: 'Testcase ID(s)', width: 28 },
    { header: 'Module', width: 20 },
    { header: 'Tên lỗi', width: 42 },
    { header: 'Steps & Data đã dùng', width: 36 },
    { header: 'Actual', width: 36 },
    { header: 'Expected', width: 36 },
    { header: 'Mức độ', width: 12 },
    { header: 'Trạng thái', width: 20 },
    { header: 'Ngày phát hiện', width: 14 },
    { header: 'Ghi chú', width: 28 },
  ];
  styleHeader(wsBug.getRow(1), 12);

  bugs.forEach((b, i) => {
    const rowNum = i + 2;
    const bugId = cellText(b[0]).trim();
    const tcIdsText = cellText(b[1]).trim();
    const firstTcId = tcIdsText
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean)[0];
    const tcRow = firstTcId ? tcIdToRow[firstTcId] : null;

    const row = wsBug.getRow(rowNum);
    row.getCell(1).value = { formula: `IF(B${rowNum}="","",ROW()-1)` };
    row.getCell(2).value = bugId;

    if (tcRow && tcIdsText) {
      row.getCell(3).value = {
        text: tcIdsText,
        hyperlink: `#Testcase!D${tcRow}`,
      };
      row.getCell(3).font = LINK_FONT;
    } else {
      row.getCell(3).value = tcIdsText;
    }

    row.getCell(4).value = cellText(b[2]);
    row.getCell(5).value = cellText(b[3]);
    row.getCell(6).value = cellText(b[4]);
    row.getCell(7).value = cellText(b[5]);
    row.getCell(8).value = cellText(b[6]);
    row.getCell(9).value = cellText(b[7]);
    row.getCell(10).value = normalizeStatus(b[8]);
    row.getCell(11).value = cellText(b[9]);
    row.getCell(12).value = cellText(b[10]);

    for (let c = 1; c <= 12; c++) {
      row.getCell(c).alignment = WRAP_TOP;
      row.getCell(c).border = THIN;
    }
    const lines = Math.max(
      cellText(b[3]).split('\n').length,
      cellText(b[5]).split('\n').length,
      2
    );
    row.height = Math.min(100, Math.max(22, lines * 14));
  });

  const bugLast = Math.max(bugs.length + 1, 2);
  applyDataValidation(wsBug, 'I', 2, bugLast, SEVERITY_OPTS);
  applyDataValidation(wsBug, 'J', 2, bugLast, BUG_STATUS_OPTS);
  wsBug.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: bugLast, column: 12 },
  };

  // ═══════════ Sheet 4: Q&A ═══════════
  const wsQa = wb.addWorksheet('Q&A', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  wsQa.columns = [
    { header: 'STT', width: 8 },
    { header: 'Q', width: 90 },
    { header: 'A', width: 50 },
  ];
  styleHeader(wsQa.getRow(1), 3);

  // Thêm dòng hướng dẫn
  wsQa.getCell('A1').value = 'STT';
  wsQa.getCell('B1').value = 'Q';
  wsQa.getCell('C1').value = 'A';
  // note dưới header trong row 0 — dùng comment trên B1
  wsQa.getCell('B1').note = 'Câu hỏi cho BA confirm';
  wsQa.getCell('C1').note = 'Trả lời / xác nhận của BA';

  questions.forEach((raw, i) => {
    const rowNum = i + 2;
    const { q, a } = parseQaRow(raw);
    if (!q) return;
    const row = wsQa.getRow(rowNum);
    row.getCell(1).value = { formula: `IF(B${rowNum}="","",ROW()-1)` };
    row.getCell(2).value = q;
    row.getCell(3).value = a;
    for (let c = 1; c <= 3; c++) {
      row.getCell(c).alignment = WRAP_TOP;
      row.getCell(c).border = THIN;
    }
    row.height = Math.min(90, Math.max(22, Math.ceil(q.length / 85) * 16));
  });

  await wb.xlsx.writeFile(OUT);

  console.log(
    JSON.stringify(
      {
        out: OUT,
        sheets: wb.worksheets.map((s) => s.name),
        testcases: testcases.length,
        bugs: bugs.length,
        questions: questions.length,
        modules,
        linkedFails: Object.keys(tcToBugs).length,
      },
      null,
      2
    )
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
