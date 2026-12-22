/**
 * Ghi kết quả SATCK (chấm công E2E) vào testcase_SmartAttend.xlsx.
 * Nguồn: RESULTS.json của đúng run — không bịa.
 * Overlay: lượt gốc + recheck khung khác + recheck lần chấm đầu.
 * Kết quả Dev chỉ PASS hoặc FAIL; NOT TEST để trống + giải thích ở «Kết quả thực tế».
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');

const RUN_GOC = 'satck-2026-12-21T04-08-07';
const RUN_R2 = 'satck-recheck-2026-12-21T05-19-53';
const RUN_R3 = 'satck-recheck3-2026-12-21T06-58-12';
const RUN_R3B = 'satck-recheck3-2026-12-21T07-28-42';

/** Case FAIL lượt gốc — lấy kết quả đo lại mới nhất có PASS/FAIL. */
const OVERLAY_R2_PASS = ['SATCK_20', 'SATCK_23', 'SATCK_24', 'SATCK_32', 'SATCK_36', 'SATCK_51'];
const OVERLAY_R3_PASS = ['SATCK_22', 'SATCK_25', 'SATCK_27', 'SATCK_41', 'SATCK_42', 'SATCK_62'];
const OVERLAY_R3B_PASS = ['SATCK_26'];
const OVERLAY_R2_FAIL = ['SATCK_54'];

const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FILL_FAIL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };
const FONT_FAIL = { color: { argb: 'FF9C0006' }, bold: true };

function loadRun(runId) {
  const p = path.join(RESULTS_ROOT, runId, 'RESULTS.json');
  if (!fs.existsSync(p)) throw new Error(`Không thấy ${p}`);
  const batch = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (batch.runId !== runId) throw new Error(`RESULTS runId lệch: ${batch.runId} ≠ ${runId}`);
  const map = new Map();
  for (const r of batch.results || []) {
    if (r?.id) map.set(r.id, r);
  }
  return map;
}

function onlyPassFail(raw) {
  const u = String(raw || '').trim().toUpperCase().replace(/_/g, ' ');
  if (u === 'PASS') return 'PASS';
  if (u === 'FAIL') return 'FAIL';
  return '';
}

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

function requireCase(map, id, runId, expectStatus) {
  const r = map.get(id);
  if (!r) throw new Error(`${runId} thiếu ${id}`);
  if (expectStatus && r.status !== expectStatus) {
    throw new Error(`${runId} ${id} status=${r.status}, kỳ vọng ${expectStatus}`);
  }
  if ((expectStatus === 'PASS' || expectStatus === 'FAIL') && !(r.evidence || []).length) {
    throw new Error(`${runId} ${id} ${expectStatus} nhưng không có evidence`);
  }
  for (const ev of r.evidence || []) {
    if (!fs.existsSync(ev)) throw new Error(`${runId} ${id} thiếu file evidence: ${ev}`);
  }
  return r;
}

async function main() {
  if (!fs.existsSync(XLSX)) throw new Error(`Không thấy ${XLSX}`);

  const goc = loadRun(RUN_GOC);
  if (goc.size !== 37) throw new Error(`Kỳ vọng 37 case SATCK, RESULTS gốc có ${goc.size}`);
  const r2 = loadRun(RUN_R2);
  const r3 = loadRun(RUN_R3);
  const r3b = loadRun(RUN_R3B);

  const map = new Map();
  for (const [id, r] of goc) {
    map.set(id, { ...r, runId: RUN_GOC, note: '' });
  }

  for (const id of OVERLAY_R2_PASS) {
    const r = requireCase(r2, id, RUN_R2, 'PASS');
    map.set(id, {
      ...r,
      runId: RUN_R2,
      note: `Lượt gốc ${RUN_GOC} FAIL. Ghi kết quả chạy lại khung 19:00–22:00 không chồng ca sẵn có.`,
    });
  }
  for (const id of OVERLAY_R3_PASS) {
    const r = requireCase(r3, id, RUN_R3, 'PASS');
    map.set(id, {
      ...r,
      runId: RUN_R3,
      note: `Lượt gốc FAIL; chạy lại 19:00–22:00 vẫn chưa chắc. Ghi kết quả chạy lại khung 03:00–06:00, lần chấm đầu = giờ case.`,
    });
  }
  for (const id of OVERLAY_R3B_PASS) {
    const r = requireCase(r3b, id, RUN_R3B, 'PASS');
    map.set(id, {
      ...r,
      runId: RUN_R3B,
      note: `Lượt gốc FAIL; recheck3 lần 1 BLOCKED (dropdown gán). Ghi kết quả chạy lại khung 03:00–06:00, lần chấm đầu = giờ case.`,
    });
  }
  for (const id of OVERLAY_R2_FAIL) {
    const r = requireCase(r2, id, RUN_R2, 'FAIL');
    map.set(id, {
      ...r,
      runId: RUN_R2,
      note: `Lượt gốc FAIL. Chạy lại 19:00–22:00: lịch sử đúng giờ nhưng giám sát sĩ số trống (gsHas=false) vì lúc chạy ngoài ca seed. Chưa chạy lại trong ca đang mở.`,
    });
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('30 Chấm công') || wb.getWorksheet('30 Chấm công E2E');
  if (!ws) throw new Error('Không thấy sheet «30 Chấm công»');

  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  if (!colDev || !colActual) throw new Error('Sheet SATCK thiếu cột Kết quả Dev / Kết quả thực tế');

  let updated = 0;
  const missing = [];
  let pass = 0;
  let fail = 0;
  let blank = 0;

  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (!/^SATCK_/.test(id)) return;
    if (!map.has(id)) {
      missing.push(id);
      return;
    }
    const r = map.get(id);
    const st = onlyPassFail(r.status);
    paint(row.getCell(colDev), st);
    const body = clarifyActual(r.status, r.actual, r.evidence, r.runId);
    const prefix = r.note ? `${r.note} ` : '';
    const src = ` Nguồn: projects/SmartAttend/results/${r.runId}/RESULTS.json.`;
    const actualCell = row.getCell(colActual);
    actualCell.value = `${prefix}${body}${src}`;
    actualCell.alignment = { wrapText: true, vertical: 'top' };
    updated++;
    if (st === 'PASS') pass++;
    else if (st === 'FAIL') fail++;
    else blank++;
  });

  if (missing.length) throw new Error(`Sheet thiếu ID trong RESULTS: ${missing.join(', ')}`);
  if (updated !== 37) throw new Error(`Ghi được ${updated}/37 dòng SATCK`);
  if (pass !== 34 || fail !== 1 || blank !== 2) {
    throw new Error(`Tổng lệch kỳ vọng PASS 34 · FAIL 1 · chưa chấm 2 — đo được PASS ${pass} FAIL ${fail} blank ${blank}`);
  }

  const tg = wb.getWorksheet('Tổng quan');
  if (tg) {
    tg.eachRow((row, i) => {
      if (i === 1) return;
      const ten = String(row.getCell(1).value || '').trim();
      if (ten !== '30 Chấm công' && ten !== '30 Chấm công E2E') return;
      row.getCell(2).value = 37;
      row.getCell(3).value = pass;
      row.getCell(4).value = fail;
      row.getCell(5).value = blank;
    });
  }

  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    hd.getCell(8, 1).value =
      `Sheet «30 Chấm công» đã ghi kết quả chốt 21/12/2026 sau chạy lại: PASS ${pass} · FAIL ${fail} · chưa chấm ${blank} (NOT TEST). `
      + `Lượt gốc ${RUN_GOC}; case FAIL gốc lấy lần đo lại mới nhất (${RUN_R2} / ${RUN_R3} / ${RUN_R3B}). `
      + `SATCK_54 còn FAIL (giám sát trống). Wave1 (SAT_xx) chưa có batch map — trống.`;
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `Ghi lại ${updated} dòng SATCK sau recheck vào sheet «30 Chấm công». PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}. Overlay ${RUN_R2}, ${RUN_R3}, ${RUN_R3B}. Chỉ PASS/FAIL ở cột Kết quả Dev.`,
  ]);

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp.xlsx');
  await wb.xlsx.writeFile(tmp);
  try {
    fs.copyFileSync(tmp, XLSX);
    fs.unlinkSync(tmp);
  } catch (e) {
    if (e.code === 'EBUSY' || e.code === 'EPERM') {
      console.error(JSON.stringify({
        ok: false,
        error: 'File đang bị Excel/ứng dụng khác khóa. Đóng testcase_SmartAttend.xlsx rồi chạy lại: node projects/SmartAttend/testcases/smartattend/ghi-ket-qua-satck.mjs',
        tmp_written: tmp,
        updated,
      }, null, 2));
      process.exit(2);
    }
    throw e;
  }

  console.log(JSON.stringify({
    ok: true,
    file: XLSX,
    updated,
    pass,
    fail,
    blank,
    overlay: { r2: OVERLAY_R2_PASS, r3: OVERLAY_R3_PASS, r3b: OVERLAY_R3B_PASS, failKeep: OVERLAY_R2_FAIL },
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
