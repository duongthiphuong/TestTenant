/**
 * Ghi kết quả thực tế vào ĐÚNG một file: testcase_SmartAttend.xlsx
 * Nguồn: RESULTS/BATCH-REPORT đã chạy (SATCA + SATUI). Không bịa.
 * Kết quả Dev chỉ PASS hoặc FAIL; còn lại để trống + giải thích ở «Kết quả thực tế».
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');

const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FILL_FAIL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };
const FONT_FAIL = { color: { argb: 'FF9C0006' }, bold: true };

function onlyPassFail(raw) {
  const u = String(raw || '').trim().toUpperCase().replace(/_/g, ' ');
  if (u === 'PASS') return 'PASS';
  if (u === 'FAIL') return 'FAIL';
  return '';
}

function clarifyActual(statusRaw, actualRaw) {
  const st = String(statusRaw || '').trim().toUpperCase().replace(/_/g, ' ');
  const a = String(actualRaw || '').trim();
  const toast = (a.match(/toast=([^;]*)/i) || [])[1]?.trim();
  const msg = (a.match(/msg=([^;]*)/i) || [])[1]?.trim();

  if (st === 'PASS') {
    if (/chặn/i.test(a) && (msg || toast)) {
      return `Đúng kỳ vọng: hệ thống chặn lưu. Thông báo: «${msg || toast}».`;
    }
    if (/cleanup|đã xóa/i.test(a)) {
      const t = toast ? ` Toast: «${toast}».` : '';
      return `Chạy OK: thao tác thành công, dữ liệu test đã xóa sau case.${t}`;
    }
    if (toast) return `Chạy OK. Toast: «${toast}».`;
    if (msg) return `Chạy OK. Thông báo: «${msg}».`;
    return a ? `Chạy OK. Chi tiết: ${a}` : 'Chạy OK.';
  }
  if (st === 'FAIL') return a ? `Lỗi: ${a}` : 'Chạy thất bại (xem evidence).';
  if (/NOT\s*TEST/i.test(st)) {
    return a ? `Chưa chấm Pass/Fail — lý do: ${a}` : 'Chưa chấm Pass/Fail.';
  }
  if (/BLOCKED/i.test(st)) {
    return a ? `Chưa chấm Pass/Fail — bị chặn: ${a}` : 'Chưa chấm Pass/Fail — bị chặn.';
  }
  if (/INVALIDATED/i.test(st)) {
    return a ? `Kết quả đã hủy (INVALIDATED): ${a}` : 'Kết quả đã hủy (INVALIDATED) — không dùng để báo.';
  }
  return a;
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

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

/** SATCA: full + overlay */
function loadSatca() {
  const map = new Map();
  for (const dir of ['satca-2026-12-17T08-37-34', 'satca-2026-12-17T09-06-43']) {
    const p = path.join(RESULTS_ROOT, dir, 'RESULTS.json');
    if (!fs.existsSync(p)) continue;
    const j = loadJson(p);
    for (const r of j.results || []) {
      map.set(r.id, {
        status: r.status,
        actual: r.actual || r.message || '',
        source: `SATCA/${dir}`,
      });
    }
  }
  return map;
}

/** SATUI: gộp mọi batch theo thời gian thư mục (lượt sau ghi đè) */
function loadSatui() {
  const map = new Map();
  const dirs = fs.readdirSync(RESULTS_ROOT)
    .filter((d) => d.startsWith('satui-waves-'))
    .sort();
  for (const dir of dirs) {
    const p = path.join(RESULTS_ROOT, dir, 'BATCH-REPORT.json');
    if (!fs.existsSync(p)) continue;
    const j = loadJson(p);
    for (const r of j.cases || j.results || []) {
      const id = r.id || r.tcId;
      if (!id) continue;
      map.set(id, {
        status: r.status,
        actual: r.actual || r.message || r.detail || '',
        source: `SATUI/${dir}`,
      });
    }
  }
  return map;
}

async function main() {
  if (!fs.existsSync(XLSX)) throw new Error(`Không thấy ${XLSX}`);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const results = new Map([...loadSatca(), ...loadSatui()]);
  if (!results.size) throw new Error('Không có RESULTS/BATCH-REPORT để ghi');

  let updated = 0;
  const bySheet = {};

  for (const ws of wb.worksheets) {
    const hm = {};
    ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
    const colDev = hm['Kết quả Dev'];
    const colActual = hm['Kết quả thực tế'];
    if (!colDev || !colActual) continue;

    ws.eachRow((row, i) => {
      if (i === 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (!results.has(id)) return;
      const r = results.get(id);
      const st = onlyPassFail(r.status);
      paint(row.getCell(colDev), st);
      row.getCell(colActual).value = clarifyActual(r.status, r.actual);
      updated++;
      if (!bySheet[ws.name]) bySheet[ws.name] = { pass: 0, fail: 0, blank: 0 };
      if (st === 'PASS') bySheet[ws.name].pass++;
      else if (st === 'FAIL') bySheet[ws.name].fail++;
      else bySheet[ws.name].blank++;
    });
  }

  // Cập nhật Tổng quan nếu có
  const tg = wb.getWorksheet('Tổng quan');
  if (tg) {
    // viết lại bảng đếm từ toàn workbook
    const counts = [];
    for (const ws of wb.worksheets) {
      if (!/^\d{2} /.test(ws.name) && !/^30 /.test(ws.name) && !/^00 /.test(ws.name)) continue;
      const hm = {};
      ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
      const colDev = hm['Kết quả Dev'];
      if (!colDev) continue;
      let total = 0; let pass = 0; let fail = 0; let blank = 0;
      ws.eachRow((row, i) => {
        if (i === 1) return;
        const id = String(row.getCell(1).value || '');
        if (!/^(SAT_|SATUI_|SATCA_|SATCK_)/.test(id)) return;
        total++;
        const st = String(row.getCell(colDev).value || '');
        if (st === 'PASS') pass++;
        else if (st === 'FAIL') fail++;
        else blank++;
      });
      if (total) counts.push([ws.name, total, pass, fail, blank]);
    }
    // xóa nội dung cũ (giữ header)
    if (tg.rowCount > 1) tg.spliceRows(2, tg.rowCount - 1);
    tg.getRow(1).values = ['Sheet (màn)', 'Số case', 'PASS', 'FAIL', 'Chưa chấm'];
    for (const row of counts) tg.addRow(row);
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `Ghi ${updated} dòng (SATCA+SATUI) vào 1 file. Chỉ PASS/FAIL. Chi tiết: ${JSON.stringify(bySheet)}`,
  ]);

  // Đọc trước — cập nhật dòng giải thích
  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    hd.getCell(7, 1).value = 'Đã ghi kết quả chạy thật: SATCA (sheet 23) + SATUI (các sheet 01–27, lượt 2026-12-15).';
    hd.getCell(8, 1).value = 'Sheet «30 Chấm công E2E» chưa chạy batch — cột Kết quả Dev đang trống. Wave1 (SAT_xx) chưa có batch map — trống.';
  }

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp.xlsx');
  await wb.xlsx.writeFile(tmp);
  try {
    fs.copyFileSync(tmp, XLSX);
    fs.unlinkSync(tmp);
  } catch (e) {
    if (e.code === 'EBUSY' || e.code === 'EPERM') {
      console.error(JSON.stringify({
        ok: false,
        error: 'File đang bị Excel/ứng dụng khác khóa. Đóng testcase_SmartAttend.xlsx rồi chạy lại: node testcases/smartattend/ghi-ket-qua-thuc-te.mjs',
        tmp_written: tmp,
        updated,
        bySheet,
      }, null, 2));
      process.exit(2);
    }
    throw e;
  }

  console.log(JSON.stringify({
    ok: true,
    file: XLSX,
    updated,
    bySheet,
    result_pool: results.size,
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
