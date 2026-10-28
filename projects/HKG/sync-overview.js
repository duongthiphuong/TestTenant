const assert = require('assert');

/** Nhãn cột K duy nhất. Sheet Tổng quan chỉ COUNTIF các chữ này. */
const K_LABEL = {
  PASS: 'Passed',
  FAIL: 'Failed',
  BLOCKED: 'Blocked',
  OBSERVED: 'Observed',
  RECORDED: 'Recorded',
  INVALIDATED: 'Invalidated',
  NOT_RUN: 'Not test',
  UNCONFIRMED: 'Unconfirmed',
  HISTORICAL: 'Historical',
};
const EXTRA_LABEL = 'Ngoài catalog';
const K_LIST = [...Object.values(K_LABEL), EXTRA_LABEL].join(',');
const LAST_DATA = 5000;

function columnLabel(row) {
  if (!row) return null;
  if (row.execution === 'HAS_RESULT') return K_LABEL[row.status] || null;
  return K_LABEL[row.execution] || null;
}

function sheetRef(name) {
  return `'${String(name).replace(/'/g, "''")}'`;
}

function overviewFormulas(name, row) {
  const k = `${sheetRef(name)}!K$2:K$${LAST_DATA}`;
  const a = `${sheetRef(name)}!A$2:A$${LAST_DATA}`;
  const count = (label) => `COUNTIF(${k},"${label}")`;
  const passed = count(K_LABEL.PASS);
  const failed = count(K_LABEL.FAIL);
  const blocked = count(K_LABEL.BLOCKED);
  const notRun = count(K_LABEL.NOT_RUN);
  const observed = count(K_LABEL.OBSERVED);
  const recorded = count(K_LABEL.RECORDED);
  const invalidated = count(K_LABEL.INVALIDATED);
  const unconfirmed = count(K_LABEL.UNCONFIRMED);
  const historical = count(K_LABEL.HISTORICAL);
  const extra = count(EXTRA_LABEL);
  const catalog = `C${row}+D${row}+E${row}+F${row}+G${row}+H${row}+I${row}+J${row}+K${row}`;
  return {
    B: catalog,
    C: passed,
    D: failed,
    E: blocked,
    F: notRun,
    G: observed,
    H: recorded,
    I: invalidated,
    J: unconfirmed,
    K: historical,
    L: extra,
    M: `COUNTIF(${a},"HKG_*")-B${row}-L${row}`,
    N: `IF(B${row}=0,0,C${row}/B${row})`,
  };
}

const HEADERS = [
  'Chức năng (tên sheet)',
  'Số case',
  'PASS',
  'FAIL',
  'BLOCKED',
  'Chưa chạy',
  'OBSERVED',
  'RECORDED',
  'INVALIDATED',
  'Chưa xác minh',
  'Lịch sử',
  'Ngoài catalog',
  'Lệch nhãn',
  'Tỉ lệ PASS',
];

function writeFormulaRow(ws, row, formulas) {
  for (const [col, formula] of Object.entries(formulas)) {
    ws.getCell(`${col}${row}`).value = { formula };
  }
  ws.getCell(`N${row}`).numFmt = '0.0%';
}

function writeHeaders(ws) {
  HEADERS.forEach((text, i) => { ws.getRow(3).getCell(i + 1).value = text; });
  ws.getRow(3).font = { bold: true };
  ws.getRow(3).height = 32;
  ws.getRow(3).alignment = { wrapText: true, vertical: 'middle' };
  ws.getColumn(1).width = 37;
  for (let i = 2; i <= 14; i++) ws.getColumn(i).width = i === 14 ? 14 : 16;
  ws.views = [{ state: 'frozen', ySplit: 3, xSplit: 1 }];
}

function writeTotal(ws, totalRow, first, last) {
  ws.getCell(`A${totalRow}`).value = 'TỔNG CỘNG';
  for (const col of ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M']) {
    ws.getCell(`${col}${totalRow}`).value = { formula: `SUM(${col}${first}:${col}${last})` };
  }
  ws.getCell(`N${totalRow}`).value = { formula: `IF(B${totalRow}=0,0,C${totalRow}/B${totalRow})` };
  ws.getCell(`N${totalRow}`).numFmt = '0.0%';
  ws.getRow(totalRow).font = { bold: true };
}

function writeNotes(ws, summary, noteStart = 34) {
  for (let i = noteStart; i <= noteStart + 8; i++) {
    for (let c = 1; c <= 14; c++) ws.getRow(i).getCell(c).value = null;
  }
  const when = summary && summary.updated ? summary.updated : '';
  ws.getCell('A1').value = 'Tổng quan HKG — công thức đếm cột K của từng sheet chức năng. Không trừ phần còn lại.';
  ws.getCell(`A${noteStart}`).value = 'Chưa chạy chỉ đếm nhãn «Not test». OBSERVED, RECORDED, INVALIDATED, chưa xác minh và lịch sử có cột riêng, không nằm trong chưa chạy.';
  ws.getCell(`A${noteStart + 1}`).value = 'Số case = PASS + FAIL + BLOCKED + Chưa chạy + OBSERVED + RECORDED + INVALIDATED + Chưa xác minh + Lịch sử. Ngoài catalog là dòng không thuộc catalog ID. Lệch nhãn khác 0 nghĩa là cột K có chữ ngoài danh sách.';
  ws.getCell(`A${noteStart + 2}`).value = 'Sau mỗi nhóm chạy: node projects/HKG/sync-run-status.js — ghi sổ JSON và cột K/L, rồi công thức này tự tính. Mốc đối chiếu ' + when + '.';
  ws.getCell(`A${noteStart + 3}`).value = 'Nhãn cột K: Passed, Failed, Blocked, Observed, Recorded, Invalidated, Not test, Unconfirmed, Historical, Ngoài catalog.';
}

function ledgerTotals(rows) {
  const totals = {};
  for (const row of rows) {
    const label = columnLabel(row);
    assert(label, row.id + ' ' + row.execution + ' ' + row.status);
    totals[label] = (totals[label] || 0) + 1;
  }
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  assert.equal(sum, rows.length);
  const has = rows.filter((row) => row.execution === 'HAS_RESULT');
  assert.equal(totals[K_LABEL.PASS] || 0, has.filter((row) => row.status === 'PASS').length);
  assert.equal(totals[K_LABEL.FAIL] || 0, has.filter((row) => row.status === 'FAIL').length);
  assert.equal(totals[K_LABEL.BLOCKED] || 0, has.filter((row) => row.status === 'BLOCKED').length);
  assert.equal(totals[K_LABEL.OBSERVED] || 0, has.filter((row) => row.status === 'OBSERVED').length);
  assert.equal(totals[K_LABEL.RECORDED] || 0, has.filter((row) => row.status === 'RECORDED').length);
  assert.equal(totals[K_LABEL.NOT_RUN] || 0, rows.filter((row) => row.execution === 'NOT_RUN').length);
  assert.equal(totals[K_LABEL.UNCONFIRMED] || 0, rows.filter((row) => row.execution === 'UNCONFIRMED').length);
  assert.equal(totals[K_LABEL.HISTORICAL] || 0, rows.filter((row) => row.execution === 'HISTORICAL').length);
  assert.equal(totals[K_LABEL.INVALIDATED] || 0, rows.filter((row) => row.execution === 'INVALIDATED').length);
  return totals;
}

function alignColumnK(wb, cases) {
  const byId = new Map(cases.map((row) => [row.id, row]));
  const strict = /^HKG_[A-Z]+_\d+[a-z]?$/;
  const validation = { type: 'list', allowBlank: true, formulae: [`"${K_LIST}"`] };
  let changed = 0;
  for (const ws of wb.worksheets) {
    if (ws.getCell('A1').text !== 'ID') continue;
    ws.eachRow((row, index) => {
      if (index === 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (!/^HKG_/.test(id)) return;
      const label = byId.has(id) ? columnLabel(byId.get(id)) : (strict.test(id) ? null : EXTRA_LABEL);
      if (!label) return;
      const cell = row.getCell(11);
      cell.dataValidation = validation;
      if (String(cell.value || '') !== label) {
        cell.value = label;
        changed += 1;
      }
    });
  }
  return changed;
}

function installSheet(wb, names) {
  let ws = wb.getWorksheet('Tổng quan');
  if (!ws) ws = wb.addWorksheet('Tổng quan');
  writeHeaders(ws);
  names.forEach((name, index) => {
    const row = 4 + index;
    ws.getCell(`A${row}`).value = name;
    writeFormulaRow(ws, row, overviewFormulas(name, row));
  });
  const last = 3 + names.length;
  writeTotal(ws, last + 1, 4, last);
  writeNotes(ws, null);
  return { modules: names.length, totalRow: last + 1 };
}

function apply(wb, rows, summary) {
  const ws = wb.getWorksheet('Tổng quan');
  assert(ws, 'Thiếu sheet Tổng quan');
  const names = [...new Set(rows.map((row) => row.module))];
  const placed = [];
  const missing = [];
  for (const name of names) {
    let found = 0;
    for (let i = 4; i <= 80; i++) {
      if (ws.getRow(i).getCell(1).text === name) found = i;
    }
    if (!found) { missing.push(name); continue; }
    placed.push({ name, row: found });
    writeFormulaRow(ws, found, overviewFormulas(name, found));
  }
  const indexes = placed.map((item) => item.row).sort((a, b) => a - b);
  const dense = !indexes.length || indexes.every((v, i) => v === 4 + i);
  assert(dense, 'Tổng quan lệch thứ tự module: ' + indexes.join(','));
  let next = indexes.length ? Math.max(...indexes) + 1 : 4;
  for (const name of missing) {
    ws.getCell(`A${next}`).value = name;
    writeFormulaRow(ws, next, overviewFormulas(name, next));
    placed.push({ name, row: next });
    next += 1;
  }
  const indexes2 = placed.map((item) => item.row).sort((a, b) => a - b);
  assert.deepEqual(indexes2, Array.from({ length: placed.length }, (_, i) => 4 + i), 'Tổng quan thiếu hoặc lệch thứ tự module: ' + names.join(' | '));
  writeHeaders(ws);
  const last = 3 + placed.length;
  // Xóa dòng TỔNG / ghi chú cũ phía dưới trước khi ghi lại
  for (let i = last; i <= last + 12; i++) {
    for (let c = 1; c <= 14; c++) ws.getRow(i).getCell(c).value = null;
  }
  writeTotal(ws, last + 1, 4, last);
  writeNotes(ws, summary, last + 2);
  const totals = ledgerTotals(rows);
  return { modules: placed.length, catalog: rows.length, totalRow: last + 1, totals };
}

function selftest() {
  assert.equal(columnLabel({ execution: 'HAS_RESULT', status: 'PASS' }), 'Passed');
  assert.equal(columnLabel({ execution: 'HAS_RESULT', status: 'BLOCKED' }), 'Blocked');
  assert.equal(columnLabel({ execution: 'HISTORICAL', status: 'PASS' }), 'Historical');
  assert.equal(columnLabel({ execution: 'HISTORICAL', status: 'BLOCKED / PASS' }), 'Historical');
  assert.equal(columnLabel({ execution: 'NOT_RUN', status: 'NOT_RUN' }), 'Not test');
  assert.equal(columnLabel({ execution: 'UNCONFIRMED', status: '' }), 'Unconfirmed');
  assert.equal(columnLabel({ execution: 'INVALIDATED', status: 'INVALIDATED' }), 'Invalidated');
  const formulas = overviewFormulas('Loại phiên họp', 4);
  assert.equal(formulas.F, 'COUNTIF(\'Loại phiên họp\'!K$2:K$5000,"Not test")');
  assert.equal(formulas.B, 'C4+D4+E4+F4+G4+H4+I4+J4+K4');
  assert.equal(formulas.M, 'COUNTIF(\'Loại phiên họp\'!A$2:A$5000,"HKG_*")-B4-L4');
  assert(formulas.L.includes(EXTRA_LABEL));
  const totals = ledgerTotals([
    { id: 'HKG_A_01', execution: 'HAS_RESULT', status: 'PASS' },
    { id: 'HKG_A_02', execution: 'NOT_RUN', status: 'NOT_RUN' },
    { id: 'HKG_A_03', execution: 'HISTORICAL', status: 'PASS' },
  ]);
  assert.equal(totals.Passed, 1);
  assert.equal(totals['Not test'], 1);
  assert.equal(totals.Historical, 1);
  return '12/12';
}

apply.columnLabel = columnLabel;
apply.alignColumnK = alignColumnK;
apply.installSheet = installSheet;
apply.selftest = selftest;
apply.K_LABEL = K_LABEL;
module.exports = apply;

if (require.main === module) console.log('Công thức Tổng quan: ' + selftest());
