/**
 * Gộp ma trận buổi sáng vào sheet «30 Chấm công».
 * Đổi tên «30 Chấm công E2E» → «30 Chấm công». Không đụng kết quả SATCK đã ghi.
 * Kết quả Dev chỉ PASS/FAIL; BLOCKED / NOT TEST để trống + giải thích ở «Kết quả thực tế».
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { CASES, validate } = require('./tc-data/matrix-sang.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');
const SHEET_OLD = '30 Chấm công E2E';
const SHEET = '30 Chấm công';
const SHEET_MATRIX = '31 Ma trận sáng';
const RUN_MS = 'matrix-sang-2026-12-21T08-15-18';
const RUN_S05 = 'matrix-s05-2026-12-21T09-01-26';

const FILL_GROUP = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD6EAF8' } };
const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FILL_FAIL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };
const FONT_FAIL = { color: { argb: 'FF9C0006' }, bold: true };

validate();

function relEvidence(list, runId) {
  if (!Array.isArray(list) || !list.length) return '';
  return list
    .map((p) => {
      const n = String(p).replace(/\\/g, '/');
      const i = n.indexOf(`results/${runId}/`);
      return i >= 0 ? `projects/SmartAttend/${n.slice(i)}` : n;
    })
    .join(' · ');
}

function onlyPassFail(raw) {
  const u = String(raw || '').trim().toUpperCase().replace(/_/g, ' ');
  if (u === 'PASS') return 'PASS';
  if (u === 'FAIL') return 'FAIL';
  return '';
}

function paint(cell, st) {
  if (st === 'PASS') {
    cell.value = 'PASS';
    cell.fill = FILL_PASS;
    cell.font = FONT_PASS;
  } else if (st === 'FAIL') {
    cell.value = 'FAIL';
    cell.fill = FILL_FAIL;
    cell.font = FONT_FAIL;
  } else {
    cell.value = '';
    cell.fill = undefined;
    cell.font = undefined;
  }
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

function clarifyActual(statusRaw, actualRaw, evidence, runId) {
  const st = String(statusRaw || '').trim().toUpperCase().replace(/_/g, ' ');
  const a = String(actualRaw || '').trim();
  const ev = relEvidence(evidence, runId);
  const evTail = ev ? ` Bằng chứng: ${ev}` : '';
  if (st === 'PASS') return a ? `Chạy OK. Chi tiết: ${a}.${evTail}` : `Chạy OK.${evTail}`;
  if (st === 'FAIL') return a ? `Lỗi: ${a}.${evTail}` : `Chạy thất bại (xem evidence).${evTail}`;
  if (/NOT\s*TEST/i.test(st)) {
    return a ? `Chưa chấm Pass/Fail — lý do: ${a}.${evTail}` : `Chưa chấm Pass/Fail.${evTail}`;
  }
  if (/BLOCKED/i.test(st)) {
    return a ? `Chưa chấm Pass/Fail — bị chặn: ${a}.${evTail}` : `Chưa chấm Pass/Fail — bị chặn.${evTail}`;
  }
  return a ? `${a}.${evTail}` : evTail.trim();
}

function loadMatrixResults() {
  const p = path.join(RESULTS_ROOT, RUN_MS, 'RESULTS.json');
  const batch = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (batch.runId !== RUN_MS) throw new Error(`runId lệch: ${batch.runId}`);
  const map = new Map();
  for (const r of batch.results || []) {
    if (r?.id) map.set(r.id, { ...r, runId: RUN_MS });
  }
  if (map.size !== 57) throw new Error(`Kỳ vọng 57 case ma trận, RESULTS có ${map.size}`);

  const s05p = path.join(RESULTS_ROOT, RUN_S05, 'RESULTS.json');
  const s05 = JSON.parse(fs.readFileSync(s05p, 'utf8'));
  if (s05.runId !== RUN_S05) throw new Error(`S05 runId lệch: ${s05.runId}`);
  map.set('S05', {
    id: 'S05',
    status: 'BLOCKED',
    actual: 'Không tạo được hồ sơ nhân viên NV43696092. Bấm Lưu thì form còn mở, cảnh báo «Đơn vị chủ quản chưa bật chấm công cho nhân viên.» GET next-code personKind=1 và POST /api/app/student đều HTTP 403 Attendance:PersonnelNotEnabled. Lưới Tổng 0. Cả 6 trường tenant sgddtlangson cùng 403. Expected đề xuất «Không áp dụng ca của học sinh» — chưa chấm.',
    evidence: [
      path.join(RESULTS_ROOT, RUN_S05, 'evidence', 'S05', 'S05__form-dien.png'),
      path.join(RESULTS_ROOT, RUN_S05, 'evidence', 'S05', 'S05__form-loi.png'),
      path.join(RESULTS_ROOT, RUN_S05, 'evidence', 'S05', 'S05__nv-grid.png'),
    ],
    runId: RUN_S05,
  });
  return map;
}

function findSheet(wb) {
  return wb.getWorksheet(SHEET) || wb.getWorksheet(SHEET_OLD);
}

async function main() {
  if (!fs.existsSync(XLSX)) throw new Error(`Không thấy ${XLSX}`);
  const results = loadMatrixResults();
  for (const c of CASES) {
    const r = results.get(c.id);
    if (!r) throw new Error(`Thiếu RESULTS ${c.id}`);
    if ((r.status === 'PASS' || r.status === 'FAIL') && !(r.evidence || []).length) {
      throw new Error(`${c.id} ${r.status} nhưng không có evidence`);
    }
    for (const ev of r.evidence || []) {
      if (!fs.existsSync(ev)) throw new Error(`${c.id} thiếu evidence: ${ev}`);
    }
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = findSheet(wb);
  if (!ws) throw new Error(`Không thấy sheet «${SHEET}» / «${SHEET_OLD}»`);
  ws.name = SHEET;

  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  if (!colDev || !colActual) throw new Error('Sheet chấm công thiếu cột Kết quả Dev / Kết quả thực tế');

  const existing = new Set();
  let satck = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (id) existing.add(id);
    if (/^SATCK_/.test(id)) satck++;
  });
  if (satck !== 37) throw new Error(`Sheet chấm công phải giữ 37 SATCK, đang ${satck}`);

  let added = 0;
  if (![...existing].some((id) => /^[VRMQKS]\d{2}$/.test(id))) {
    let lastGroup = '';
    for (const c of CASES) {
      if (c.group !== lastGroup) {
        const gr = ws.addRow([c.group]);
        ws.mergeCells(gr.number, 1, gr.number, 12);
        gr.font = { bold: true };
        gr.fill = FILL_GROUP;
        lastGroup = c.group;
      }
      const row = ws.addRow([
        c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps,
        c.expectedResult, c.technique, c.coverage, '', '',
      ]);
      row.alignment = { wrapText: true, vertical: 'top' };
      added++;
    }
  }

  let pass = 0;
  let fail = 0;
  let blank = 0;
  let updated = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (!results.has(id)) return;
    const r = results.get(id);
    const st = onlyPassFail(r.status);
    paint(row.getCell(colDev), st);
    const actualCell = row.getCell(colActual);
    actualCell.value = `${clarifyActual(r.status, r.actual, r.evidence, r.runId)} Nguồn: projects/SmartAttend/results/${r.runId}/RESULTS.json.`;
    actualCell.alignment = { wrapText: true, vertical: 'top' };
    updated++;
    if (st === 'PASS') pass++;
    else if (st === 'FAIL') fail++;
    else blank++;
  });
  if (updated !== 57) throw new Error(`Ghi được ${updated}/57 dòng ma trận`);
  if (pass !== 42 || fail !== 9 || blank !== 6) {
    throw new Error(`Ma trận lệch kỳ vọng PASS 42 FAIL 9 trống 6 — đo được PASS ${pass} FAIL ${fail} blank ${blank}`);
  }

  const oldMx = wb.getWorksheet(SHEET_MATRIX);
  if (oldMx) wb.removeWorksheet(oldMx.id);

  let satckPass = 0;
  let satckFail = 0;
  let satckBlank = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (!/^SATCK_/.test(id)) return;
    const st = onlyPassFail(row.getCell(colDev).value);
    if (st === 'PASS') satckPass++;
    else if (st === 'FAIL') satckFail++;
    else satckBlank++;
  });

  const total = 37 + 57;
  const totalPass = satckPass + pass;
  const totalFail = satckFail + fail;
  const totalBlank = satckBlank + blank;

  const tg = wb.getWorksheet('Tổng quan');
  if (tg) {
    const drop = [];
    tg.eachRow((row, i) => {
      const name = String(row.getCell(1).value || '').trim();
      if (name === SHEET_OLD || name === SHEET) {
        row.getCell(1).value = SHEET;
        row.getCell(2).value = total;
        row.getCell(3).value = totalPass;
        row.getCell(4).value = totalFail;
        row.getCell(5).value = totalBlank;
      }
      if (name === SHEET_MATRIX) drop.push(i);
    });
    for (const i of drop.reverse()) tg.spliceRows(i, 1);
  }

  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    hd.eachRow((row) => {
      const v = String(row.getCell(1).value || '');
      if (v.includes('30 Chấm công E2E') || v.includes('31 Ma trận sáng')) {
        row.getCell(1).value =
          `Sheet «${SHEET}»: SATCK 37 case (PASS ${satckPass} · FAIL ${satckFail} · chưa chấm ${satckBlank}) `
          + `+ ma trận ca Buổi sáng 57 case từ docs/test_cham_cong_buoi_sang.md `
          + `(PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}). `
          + `Mỗi case ma trận một ngày làm việc vì lịch sử điểm danh không xóa được. `
          + `Nhóm S chưa chấm Pass/Fail — expected còn đề xuất. S05 BLOCKED: chưa bật chấm công nhân viên.`;
      }
    });
  }

  const cl = wb.getWorksheet('Changelog');
  if (cl) {
    cl.addRow([
      new Date().toISOString(),
      'GOP_SHEET',
      `Đổi «${SHEET_OLD}» thành «${SHEET}». Gộp 57 case ma trận buổi sáng vào sheet này, ghi kết quả lượt ${RUN_MS} + S05 ${RUN_S05}. Xóa sheet «${SHEET_MATRIX}». Tổng ${total} · PASS ${totalPass} · FAIL ${totalFail} · chưa chấm ${totalBlank}.`,
    ]);
  }

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp-cc.xlsx');
  await wb.xlsx.writeFile(tmp);
  try {
    fs.copyFileSync(tmp, XLSX);
    fs.unlinkSync(tmp);
  } catch (e) {
    if (e.code === 'EBUSY' || e.code === 'EPERM') {
      console.error(JSON.stringify({
        ok: false,
        error: 'File đang bị khóa. Đóng testcase_SmartAttend.xlsx rồi chạy lại.',
        tmp_written: tmp,
      }, null, 2));
      process.exit(2);
    }
    throw e;
  }

  console.log(JSON.stringify({
    ok: true,
    sheet: SHEET,
    added,
    matrix: { pass, fail, blank },
    satck: { pass: satckPass, fail: satckFail, blank: satckBlank },
    total: { cases: total, pass: totalPass, fail: totalFail, blank: totalBlank },
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
