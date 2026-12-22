/**
 * Ghi kết quả run (SATCA + smoke nếu map được) vào testcase_SmartAttend.xlsx
 * — không bịa: chỉ ID có trong RESULTS.json
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');

function normStatus(s) {
  const u = String(s || '').trim();
  if (/^pass$/i.test(u)) return 'PASS';
  if (/^fail$/i.test(u)) return 'FAIL';
  if (/^blocked$/i.test(u)) return 'BLOCKED';
  if (/^not\s*test$/i.test(u)) return 'NOT TEST';
  if (/^on-?hold$/i.test(u)) return 'ON-HOLD';
  return u.toUpperCase() || 'NOT TEST';
}

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

/** Gộp full SATCA + overlay lượt re-run 5 case */
function loadSatcaMerged() {
  const full = loadJson(path.join(RESULTS_ROOT, 'satca-2026-12-17T08-37-34', 'RESULTS.json'));
  const overlay = loadJson(path.join(RESULTS_ROOT, 'satca-2026-12-17T09-06-43', 'RESULTS.json'));
  const map = new Map();
  for (const r of full.results) {
    map.set(r.id, {
      ...r,
      status: normStatus(r.status),
      runId: full.runId,
      evidence: Array.isArray(r.evidence) ? r.evidence.join('; ') : String(r.evidence || ''),
    });
  }
  for (const r of overlay.results) {
    map.set(r.id, {
      ...r,
      status: normStatus(r.status),
      runId: overlay.runId,
      evidence: Array.isArray(r.evidence) ? r.evidence.join('; ') : String(r.evidence || ''),
      overlay: true,
    });
  }
  return {
    map,
    env: 'stag',
    tester: 'admin_A',
    date: '2026-12-17',
    build: full.vt?.commit || '',
    url: full.vt?.urlThucTe || '',
    note: `Full ${full.runId} + overlay ${overlay.runId} (32/40/41/62/90)`,
  };
}

function loadSmokeLatest() {
  const dir = path.join(RESULTS_ROOT, 'smoke-asa-2026-12-15T11-42-26');
  const rep = loadJson(path.join(dir, 'BATCH-REPORT.json'));
  const map = new Map();
  const cases = rep.cases || rep.results || [];
  for (const r of cases) {
    const id = r.id || r.tcId || r.name;
    if (!id) continue;
    const evid = Array.isArray(r.evidence) ? r.evidence.join('; ') : (r.evidenceDir || path.join(dir, 'evidence', id));
    map.set(id, {
      id,
      status: normStatus(r.status),
      actual: r.actual || r.message || r.detail || '',
      evidence: evid,
      runId: rep.vt?.runId || rep.runId || 'smoke-asa-2026-12-15T11-42-26',
    });
  }
  // fallback: scan PASS/FAIL/BLOCKED folders
  if (!map.size) {
    for (const folder of ['PASS', 'FAIL', 'BLOCKED']) {
      const p = path.join(dir, folder);
      if (!fs.existsSync(p)) continue;
      for (const f of fs.readdirSync(p).filter((x) => x.endsWith('.json'))) {
        const j = loadJson(path.join(p, f));
        const id = j.id || f.replace(/\.json$/, '');
        map.set(id, {
          id,
          status: normStatus(j.status || folder),
          actual: j.actual || j.message || '',
          evidence: path.join(dir, 'evidence', id),
          runId: 'smoke-asa-2026-12-15T11-42-26',
        });
      }
    }
  }
  return { map, env: 'stag', tester: 'admin_A', date: '2026-12-15', build: '', note: 'smoke A_SA' };
}

function headerMap(ws) {
  const m = {};
  ws.getRow(1).eachCell((c, i) => {
    m[String(c.value || '').trim()] = i;
  });
  return m;
}

function applyToSheet(ws, resultMap, meta, { statusKeys, actualKey, extra } = {}) {
  const hm = headerMap(ws);
  const colStatus = statusKeys.map((k) => hm[k]).find(Boolean);
  const colActual = hm[actualKey] || hm['Kết quả thực tế'];
  const colEnv = hm.Env;
  const colBuild = hm.Build;
  const colTester = hm.Tester;
  const colDate = hm['Ngày chạy'];
  const colEvid = hm.Evidence;
  const colDev = hm['Kết quả Dev'];

  let updated = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (!resultMap.has(id)) return;
    const r = resultMap.get(id);
    if (colStatus) row.getCell(colStatus).value = r.status;
    else if (colDev) row.getCell(colDev).value = r.status;
    if (colActual) row.getCell(colActual).value = r.actual || '';
    if (colEnv) row.getCell(colEnv).value = meta.env;
    if (colBuild) row.getCell(colBuild).value = meta.build || r.runId || '';
    if (colTester) row.getCell(colTester).value = meta.tester;
    if (colDate) row.getCell(colDate).value = meta.date;
    if (colEvid) row.getCell(colEvid).value = r.evidence || '';
    if (extra) extra(row, r, hm);
    updated++;
  });
  return updated;
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const satca = loadSatcaMerged();
  const smoke = loadSmokeLatest();

  const sheetCa = wb.getWorksheet('Thời gian điểm danh');
  const nCa = sheetCa
    ? applyToSheet(sheetCa, satca.map, satca, {
      statusKeys: ['Trạng thái', 'Kết quả Dev'],
      actualKey: 'Kết quả thực tế',
    })
    : 0;

  // Nếu sheet đã nâng template mới (không có) — vẫn ghi Dev/Actual
  const sheetCk = wb.getWorksheet('Chấm công E2E');
  // SATCK chưa chạy → không ghi giả

  const hop = wb.getWorksheet('Hop-nhat-Wave1-2');
  // Smoke A_SA_* thường không có trong Hop-nhat; ghi Changelog thôi
  let nSmoke = 0;
  if (hop) {
    nSmoke = applyToSheet(hop, smoke.map, smoke, {
      statusKeys: ['Trạng thái'],
      actualKey: 'Kết quả thực tế',
    });
  }

  // Sheet riêng kết quả run (truy vết)
  let rs = wb.getWorksheet('Ket-qua-run');
  if (rs) wb.removeWorksheet(rs.id);
  rs = wb.addWorksheet('Ket-qua-run');
  rs.addRow(['ID', 'Trạng thái', 'Kết quả thực tế', 'Evidence', 'Run ID', 'Env', 'Tester', 'Ngày', 'Nguồn']).font = { bold: true };
  for (const r of satca.map.values()) {
    rs.addRow([r.id, r.status, r.actual, r.evidence, r.runId, satca.env, satca.tester, satca.date, 'SATCA']);
  }
  for (const r of smoke.map.values()) {
    rs.addRow([r.id, r.status, r.actual, r.evidence, r.runId, smoke.env, smoke.tester, smoke.date, 'smoke-asa']);
  }
  rs.getColumn(1).width = 14;
  rs.getColumn(2).width = 12;
  rs.getColumn(3).width = 56;
  rs.getColumn(4).width = 48;
  rs.getColumn(5).width = 28;

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  const now = new Date().toISOString();
  cl.addRow([now, 'RUN_RESULTS', `Ghi SATCA → sheet «Thời gian điểm danh» (${nCa} dòng). ${satca.note}`]);
  cl.addRow([now, 'RUN_RESULTS', `Smoke A_SA → Ket-qua-run (+ Hop-nhat nếu trùng ID: ${nSmoke}). ${smoke.note}`]);
  cl.addRow([now, 'RUN_RESULTS', 'SATCK chưa có batch run — không ghi trạng thái giả']);

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({
    file: XLSX,
    satca_rows_updated: nCa,
    satca_ids: [...satca.map.keys()],
    smoke_ids: [...smoke.map.keys()],
    smoke_hop_updated: nSmoke,
    ket_qua_run_rows: satca.map.size + smoke.map.size,
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
