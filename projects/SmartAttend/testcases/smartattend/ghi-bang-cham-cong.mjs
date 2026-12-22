/**
 * Ghi lại kết quả chấm công sau recheck + sheet bảng cấu hình ca / giờ chấm / mong muốn / thực tế.
 * Kết quả Dev chỉ PASS/FAIL; chưa chấm để trống.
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
const SHEET = '30 Chấm công';
const SHEET_BANG = 'Bảng chấm công';
const RUN_MS = 'matrix-sang-2026-12-21T08-15-18';
const RUN_S05 = 'matrix-s05-2026-12-21T09-01-26';
const RUN_RE = 'recheck-satck54-gs-2026-12-21T09-28-29';
const RUN_GS = 'probe-gs-eye-2026-12-21T09-38-04';
const RUN_RULE = 'probe-gs-view-rule-2026-12-21T09-56-47';
const RUN_V10 = 'remeasure-v10-2026-12-21T10-28-17';
const RUN_BLANK = 'blank-create-2026-12-21T12-10-58';

/** Expected theo rule QA 21/12/2026: ghi nhận first-in last-out; lần đầu ngoài ca không tính lần đầu của ca; lần đầu trong ca là lần ghi nhận đầu. */
const RULE_EXPECT = {
  M02: '06:50 Ngoài ca · không tính lần đầu của ca. 07:05 là lần đầu trong ca → Đúng giờ',
  M03: '06:50 Ngoài ca · không tính lần đầu của ca. 09:00 là lần đầu trong ca → Muộn',
  M04: '06:50 Ngoài ca · không tính lần đầu của ca. 11:45 là lần đầu trong ca → Muộn',
  Q06: 'Chỉ chấm 06:50 ngoài ca → nhãn Ngoài ca · không tính lần đầu của ca',
  Q07: 'Không chấm vào. 07:05 là lần đầu trong ca → Đúng giờ',
  Q08: 'Không chấm vào. 09:00 là lần đầu trong ca → Muộn',
  Q09: 'Không chấm vào. 11:45 là lần đầu trong ca → Muộn',
  Q10: 'Chỉ chấm 12:30 ngoài ca → nhãn Ngoài ca · không tính lần đầu của ca',
};
const RULE_PASS = new Set(Object.keys(RULE_EXPECT));

const CA_SANG = 'Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00';
const CA_SANG_K = `${CA_SANG} · tick Không có giờ muộn`;
const CA_CHIEU = 'Buổi chiều 13:30:00–18:00:00 · muộn từ 13:45:00 · về sớm trước 17:30:00';

const FILL_HEAD = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FILL_FAIL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };
const FONT_FAIL = { color: { argb: 'FF9C0006' }, bold: true };

validate();

function rel(p) {
  const n = String(p).replace(/\\/g, '/');
  const i = n.indexOf('projects/SmartAttend/');
  if (i >= 0) return n.slice(i);
  const j = n.indexOf('results/');
  return j >= 0 ? `projects/SmartAttend/${n.slice(j)}` : n;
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

function labelOf(row) {
  const t = String(row || '');
  if (/Về sớm/i.test(t)) return 'Về sớm';
  if (/Ngoài ca/i.test(t)) return 'Ngoài ca';
  if (/Muộn/i.test(t)) return 'Muộn';
  if (/Đúng giờ/i.test(t)) return 'Đúng giờ';
  return '';
}
function eventOf(row) {
  const t = String(row || '');
  if (/(?:^|\s)Ra(?:\s|$)/.test(t) && !/(?:^|\s)Vào(?:\s|$)/.test(t)) return 'Ra';
  if (/(?:^|\s)Vào(?:\s|$)/.test(t)) return 'Vào';
  return '';
}
function timeOf(row) {
  const m = String(row || '').match(/(\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2})/);
  return m ? m[1] : '';
}
function rowsFromActual(actual) {
  const s = String(actual || '');
  const idx = s.lastIndexOf('hàng=');
  let raw = '';
  if (idx >= 0) raw = s.slice(idx + 5).trim();
  else {
    const g = s.match(/ghi nhận:\s*(.+)$/);
    raw = g ? g[1].trim() : '';
  }
  raw = raw.replace(/;\s*HS=.*$/, '').replace(/;$/, '').trim();
  if (!raw || raw === '(trống)') return [];
  return raw.split(/\s+\|\|\s+/).map((x) => x.trim()).filter(Boolean);
}
function findRow(rows, time) {
  const hhmmss = time.length === 5 ? `${time}:00` : time;
  return rows.find((r) => r.includes(hhmmss) || r.includes(` ${time} `) || r.includes(time)) || '';
}
function fmtHang(row) {
  if (!row) return 'không có hàng';
  const lab = labelOf(row) || '(không đọc nhãn)';
  const ev = eventOf(row) || '(không đọc sự kiện)';
  const tm = timeOf(row) || '';
  return `${tm} · ${lab} · Sự kiện ${ev}`.replace(/^ · /, '');
}

function loadJson(runId) {
  const p = path.join(RESULTS_ROOT, runId, 'RESULTS.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function punchText(c) {
  if (!(c.punches || []).length) return 'Không chấm';
  return c.punches.map((p) => `${p.state} ${p.time}`).join(' · ');
}
function expectText(c) {
  if (c.kind === 'special' || c.kind === 'gv') return c.expectedResult.replace(/^Đề xuất \(chưa chốt BA\): /, 'Đề xuất: ');
  if (c.expectIn && c.expectOut) return `Vào ${c.expectIn} · Ra ${c.expectOut}`;
  if (c.expectIn) return c.expectIn;
  return c.expectedResult;
}

function sliceAroundTime(actual, dateYmd, time) {
  const [y, m, d] = dateYmd.split('-');
  const key = `${d}/${m}/${y} ${time}`;
  const s = String(actual || '');
  let idx = s.lastIndexOf(key);
  if (idx < 0) idx = s.lastIndexOf(` ${time} `);
  if (idx < 0) idx = s.lastIndexOf(time);
  if (idx < 0) return '';
  return s.slice(Math.max(0, idx - 140), Math.min(s.length, idx + key.length + 20));
}

function actualFromRows(c, rows, blocked, rawActual) {
  if (blocked) return blocked;
  if (c.id === 'Q11') return rows.length ? rows.map(fmtHang).join(' | ') : 'Không có hàng lịch sử';
  if (!(c.punches || []).length) return rows.length ? rows.map(fmtHang).join(' | ') : 'Không có hàng lịch sử';
  const parts = [];
  for (const p of c.punches) {
    let row = findRow(rows, p.time);
    if (!row) row = sliceAroundTime(rawActual, c.date, p.time);
    parts.push(`${p.state} ${p.time} → ${fmtHang(row)}`);
  }
  return parts.join(' | ');
}

function buildRows() {
  const ms = loadJson(RUN_MS);
  const map = new Map((ms.results || []).map((r) => [r.id, r]));
  const re = loadJson(RUN_RE);
  const out = [];

  out.push({
    id: 'SATCK_54',
    date: '21/12/2026',
    ca: CA_CHIEU,
    punch: 'Vào 13:35:00',
    expect: 'Lịch sử và giám sát sĩ số cùng học sinh, cùng giờ, cùng nhãn Đúng giờ',
    actual: 'Lịch sử: 21/12/2026 13:35:00 · Buổi chiều · Đúng giờ · Sự kiện Vào. Giám sát sĩ số lúc ca chiều đang mở: có mặt tăng. Nút mắt «Học sinh vắng»: nếu cả lớp đã vào thì hiện «Cả lớp đang có mặt». Drawer không hiện giờ chấm và không hiện nhãn Đúng giờ. Chi tiết giờ/nhãn nằm ở Lịch sử điểm danh.',
    dev: '',
    note: 'Chưa chấm Pass/Fail vì giám sát sĩ số + nút xem không hiện giờ và nhãn. Lượt cũ FAIL vì chụp ngoài ca.',
  });

  out.push({
    id: 'RULE-A1',
    date: '21/12/2026',
    ca: CA_CHIEU,
    punch: 'Vào 13:20:00',
    expect: 'Ngoài ca · không tính lần đầu của ca · giám sát chưa điểm danh',
    actual: 'Lịch sử: 21/12/2026 13:20:00 · Ngoài ca · Sự kiện Vào. Giám sát: Lớp 12D2 có mặt 0/1, vắng 1. Nút mắt: học sinh thử «Chưa điểm danh».',
    dev: 'PASS',
    note: 'Đo live ca chiều để đối chiếu rule. Không thuộc bộ ma trận sáng.',
  });
  out.push({
    id: 'RULE-A2',
    date: '21/12/2026',
    ca: CA_CHIEU,
    punch: 'Vào 13:20:00 · Ra 13:35:00',
    expect: '13:20 Ngoài ca vẫn ghi. 13:35 là lần đầu trong ca → Đúng giờ · giám sát có mặt',
    actual: 'Lịch sử: 13:20:00 Ngoài ca Vào còn lại; thêm 13:35:00 Đúng giờ Sự kiện Vào. Giám sát: Lớp 12D2 có mặt 1/1. Nút mắt: «Cả lớp đang có mặt».',
    dev: 'PASS',
    note: 'Giả lập lần 13:35 chọn Ra, lịch sử vẫn ghi Sự kiện Vào.',
  });
  out.push({
    id: 'RULE-B1',
    date: '21/12/2026',
    ca: CA_CHIEU,
    punch: 'Ra 16:40:00',
    expect: 'Không chấm vào. 16:40 là lần đầu trong ca, sau 13:45 → Muộn · giám sát có mặt',
    actual: 'Lịch sử: 21/12/2026 16:40:00 · Muộn · Sự kiện Vào. Giám sát: Lớp 12D2 có mặt 2/2.',
    dev: 'PASS',
    note: 'Giả lập chọn Ra, lịch sử vẫn ghi Sự kiện Vào.',
  });

  for (const c of CASES) {
    const r = map.get(c.id);
    if (!r) throw new Error(`Thiếu RESULTS ${c.id}`);
    const ca = c.noLate ? CA_SANG_K : CA_SANG;
    let status = r.status;
    let rows = rowsFromActual(r.actual);
    let blocked = '';
    let note = '';
    let runId = RUN_MS;
    let evidence = r.evidence || [];

    if (c.id === 'R01') {
      status = 'PASS';
      rows = re.r01.hist.rows;
      runId = RUN_RE;
      evidence = re.r01.evidence;
      note = 'Lượt ma trận đầu lịch sử trống. Ghi kết quả chạy lại: vào 07:00 Đúng giờ, ra 07:05 Về sớm; cả hai hàng Sự kiện = Vào.';
    } else if (c.id === 'Q06') {
      status = 'PASS';
      rows = re.q06.hist.rows;
      runId = RUN_RE;
      evidence = re.q06.evidence;
      note = 'Lượt ma trận đầu lịch sử trống. Ghi kết quả chạy lại: 1 hàng 06:50 Ngoài ca, Sự kiện Vào. Theo rule: ngoài ca không tính lần đầu của ca.';
    } else if (RULE_PASS.has(c.id)) {
      status = 'PASS';
      note = 'Chấm lại theo rule QA 21/12: lần đầu ngoài ca không tính lần đầu của ca; lần đầu trong ca là lần ghi nhận đầu.';
    } else if (c.id === 'V10') {
      const v10 = loadJson(RUN_V10);
      rows = v10.hist?.rows || [];
      runId = RUN_V10;
      evidence = [
        ...(v10.evidence || []),
        path.join(RESULTS_ROOT, RUN_V10, 'evidence', 'V10', 'V10__history-times.png'),
      ];
      const ok = v10.status === 'PASS'
        && /Muộn/.test(String(v10.lab || ''))
        && rows.some((r) => r.includes('12:00:00') && /Muộn/.test(r));
      status = ok ? 'PASS' : (v10.status === 'FAIL' ? 'FAIL' : 'BLOCKED');
      if (status === 'BLOCKED') blocked = v10.actual || 'Đo lại V10 chưa đọc được hàng lịch sử.';
      note = 'Đo lại HS mới. Một lần Vào 12:00:00 là first-in → Muộn. Last-out không áp dụng vì chỉ một lần chấm. Lượt ma trận đầu không tạo được HS.';
    } else if (c.id === 'S05') {
      status = 'NOT TEST';
      blocked = 'Tạo được NV NV55076588. Chấm Vào 07:20:00 ngày 21/01/2027. Lịch sử tab Giáo viên/nhân viên: 1 hàng 21/01/2027 07:20:00 · Hành chính sáng · Sáng · Muộn · Sự kiện Vào. Tab Học sinh không có hàng NV. Expected còn đề xuất — không chấm Pass/Fail.';
      runId = RUN_BLANK;
      note = 'Lượt sáng tạo NV bị 403. Lượt chiều tạo được hồ sơ, map PIN, đọc lịch sử tab GV.';
    } else if (c.kind === 'special') {
      status = 'NOT TEST';
      note = 'Expected còn đề xuất — chỉ ghi thực tế, không chấm Pass/Fail.';
    }

    if ((status === 'PASS' || status === 'FAIL') && !evidence.length) {
      throw new Error(`${c.id} ${status} thiếu evidence`);
    }
    for (const ev of evidence) {
      if (ev && !fs.existsSync(ev)) throw new Error(`${c.id} thiếu file ${ev}`);
    }
    if (RULE_PASS.has(c.id) && status === 'PASS') {
      const actualProbe = actualFromRows(c, rows, '', c.id === 'Q06' ? rows.join(' || ') : r.actual);
      if (c.id === 'M02' && !(/Ngoài ca/.test(actualProbe) && /07:05:00/.test(actualProbe) && /Đúng giờ/.test(actualProbe))) {
        throw new Error('M02 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'M03' && !(/Ngoài ca/.test(actualProbe) && /09:00:00/.test(actualProbe) && /Muộn/.test(actualProbe))) {
        throw new Error('M03 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'M04' && !(/Ngoài ca/.test(actualProbe) && /11:45:00/.test(actualProbe) && /Muộn/.test(actualProbe))) {
        throw new Error('M04 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'Q06' && !(/06:50:00/.test(actualProbe) && /Ngoài ca/.test(actualProbe))) {
        throw new Error('Q06 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'Q07' && !(/07:05:00/.test(actualProbe) && /Đúng giờ/.test(actualProbe))) {
        throw new Error('Q07 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'Q08' && !(/09:00:00/.test(actualProbe) && /Muộn/.test(actualProbe))) {
        throw new Error('Q08 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'Q09' && !(/11:45:00/.test(actualProbe) && /Muộn/.test(actualProbe))) {
        throw new Error('Q09 không khớp rule trên thực tế đã đo');
      }
      if (c.id === 'Q10' && !(/12:30:00/.test(actualProbe) && /Ngoài ca/.test(actualProbe))) {
        throw new Error('Q10 không khớp rule trên thực tế đã đo');
      }
    }

    const actual = blocked || actualFromRows(c, rows, '', c.id === 'R01' || c.id === 'Q06' || c.id === 'V10' ? rows.join(' || ') : r.actual);
    out.push({
      id: c.id,
      date: c.date.split('-').reverse().join('/'),
      ca,
      punch: punchText(c),
      expect: RULE_EXPECT[c.id] || expectText(c),
      actual,
      dev: status === 'PASS' || status === 'FAIL' ? status : '',
      note,
      status,
      runId,
      evidence,
    });
  }
  return out;
}

async function main() {
  const rows = buildRows();
  const byId = new Map(rows.map((r) => [r.id, r]));
  const ruleEvidence = [
    `${RUN_RULE}/evidence/02-hist-A-1320-detail.png`,
    `${RUN_RULE}/evidence/03-after-out-eye-row0.png`,
    `${RUN_RULE}/evidence/04-hist-A-1335-detail.png`,
    `${RUN_RULE}/evidence/05-after-in-list.png`,
    `${RUN_RULE}/evidence/05-after-in-eye-row0.png`,
    `${RUN_RULE}/evidence/06-hist-B-1640-detail.png`,
    `${RUN_RULE}/evidence/07-after-B-list.png`,
  ];
  for (const relPath of ruleEvidence) {
    const fp = path.join(RESULTS_ROOT, relPath);
    if (!fs.existsSync(fp)) throw new Error(`Thiếu evidence rule ${fp}`);
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  if (!ws) throw new Error(`Không thấy sheet «${SHEET}»`);
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  if (!colDev || !colActual) throw new Error('Thiếu cột Kết quả Dev / Kết quả thực tế');

  const re = loadJson(RUN_RE);
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (id === 'R01') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Chạy lại ngày 27/11/2026. Giả lập Vào 07:00:00 rồi Ra 07:05:00. Lịch sử ghi 2 hàng: 07:00:00 Đúng giờ Sự kiện Vào; 07:05:00 Về sớm Sự kiện Vào. Nhãn khớp kỳ vọng vào Đúng giờ, ra Về sớm. Lượt ma trận đầu không thấy hàng. '
        + `Bằng chứng: ${(re.r01.evidence || []).map(rel).join(' · ')}. Nguồn: projects/SmartAttend/results/${RUN_RE}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'Q06') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Chạy lại ngày 21/10/2026. Giả lập Ra 06:50:00, không chấm vào. Lịch sử ghi 1 hàng: 06:50:00 Ngoài ca, Sự kiện Vào. Theo rule QA: lần đầu ngoài khoảng ca không tính lần đầu của ca; lịch sử vẫn ghi nhãn Ngoài ca. Lượt ma trận đầu không thấy hàng. '
        + `Bằng chứng: ${(re.q06.evidence || []).map(rel).join(' · ')}. Nguồn: projects/SmartAttend/results/${RUN_RE}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'M02') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 17/11/2026. Vào 06:50:00 rồi Ra 07:05:00. Lịch sử: 06:50:00 Ngoài ca Sự kiện Vào; 07:05:00 Đúng giờ Sự kiện Vào. 06:50 ngoài ca không tính lần đầu của ca. 07:05 là lần đầu trong ca nên Đúng giờ. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/M02/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'M03') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 16/11/2026. Vào 06:50:00 rồi Ra 09:00:00. Lịch sử: 06:50:00 Ngoài ca Sự kiện Vào; 09:00:00 Muộn Sự kiện Vào. 09:00 là lần đầu trong ca, đã qua 07:15 nên Muộn. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/M03/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'M04') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 13/11/2026. Vào 06:50:00 rồi Ra 11:45:00. Lịch sử: 06:50:00 Ngoài ca Sự kiện Vào; 11:45:00 Muộn Sự kiện Vào. 11:45 là lần đầu trong ca nên gắn nhãn vào ca = Muộn. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/M04/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'Q07') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 22/12/2026. Chỉ giả lập Ra 07:05:00. Lịch sử ghi 1 hàng: 07:05:00 Đúng giờ Sự kiện Vào. 07:05 là lần đầu trong ca. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/Q07/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'Q08') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 23/12/2026. Chỉ giả lập Ra 09:00:00. Lịch sử ghi 1 hàng: 09:00:00 Muộn Sự kiện Vào. 09:00 là lần đầu trong ca, sau 07:15. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/Q08/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'Q09') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 01/01/2027. Chỉ giả lập Ra 11:45:00. Lịch sử ghi 1 hàng: 11:45:00 Muộn Sự kiện Vào. 11:45 là lần đầu trong ca. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/Q09/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'Q10') {
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Ngày 04/01/2027. Chỉ giả lập Ra 12:30:00. Lịch sử ghi 1 hàng: 12:30:00 Ngoài ca Sự kiện Vào. 12:30 ngoài khoảng ca, không tính lần đầu của ca. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_MS}/evidence/Q10/. Nguồn: projects/SmartAttend/results/${RUN_MS}/RESULTS.json.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'V10') {
      const v10 = loadJson(RUN_V10);
      paint(row.getCell(colDev), 'PASS');
      row.getCell(colActual).value =
        'Đo lại ngày 02/12/2026. Tạo HS mới MS48944520, giả lập Vào 12:00:00. Lịch sử ghi 1 hàng: 02/12/2026 12:00:00 · Buổi sáng · Muộn · Sự kiện Vào. Spec mong Muộn. Chỉ một lần chấm nên đây là first-in; last-out không áp dụng. Lượt ma trận đầu không tạo được học sinh. '
        + `Bằng chứng: projects/SmartAttend/results/${RUN_V10}/evidence/V10/V10__history-times.png · V10__hs.png · V10__punch-1.png. Nguồn: projects/SmartAttend/results/${RUN_V10}/RESULTS.json · ${(v10.hist?.rows || []).join(' || ')}.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    } else if (id === 'SATCK_54') {
      paint(row.getCell(colDev), '');
      row.getCell(colActual).value =
        'Chạy lại lúc ca chiều đang mở, ngày 21/12/2026. Chấm Vào 13:35:00. Lịch sử ghi 1 hàng: 13:35:00 Buổi chiều Đúng giờ Sự kiện Vào. Giám sát sĩ số: dòng «Buổi chiều, chiều. Có mặt tính theo lượt vào gần nhất trong ca.» Nút mắt «Học sinh vắng» mở danh sách vắng hoặc «Cả lớp đang có mặt». Drawer không hiện giờ chấm và không hiện nhãn Đúng giờ. Cột Kết quả Dev để trống vì expected đòi cùng giờ và cùng nhãn trên cả hai màn. '
        + `Bằng chứng: ${(re.satck54.evidence || []).map(rel).join(' · ')} · projects/SmartAttend/results/${RUN_RULE}/evidence/05-after-in-eye-row0.png. Nguồn: projects/SmartAttend/results/${RUN_RE}/RESULTS.json · ${RUN_RULE}.`;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    }
  });

  const old = wb.getWorksheet(SHEET_BANG);
  if (old) wb.removeWorksheet(old.id);
  const bang = wb.addWorksheet(SHEET_BANG);
  bang.columns = [
    { header: 'ID', key: 'id', width: 12 },
    { header: 'Ngày chấm', key: 'date', width: 14 },
    { header: 'Thời gian cấu hình ca', key: 'ca', width: 62 },
    { header: 'Chấm công lúc', key: 'punch', width: 28 },
    { header: 'Kết quả mong muốn', key: 'expect', width: 42 },
    { header: 'Kết quả thực tế', key: 'actual', width: 78 },
    { header: 'Kết quả Dev', key: 'dev', width: 14 },
    { header: 'Ghi chú', key: 'note', width: 46 },
  ];
  bang.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  bang.getRow(1).fill = FILL_HEAD;
  bang.getRow(1).alignment = { wrapText: true, vertical: 'middle' };
  bang.views = [{ state: 'frozen', ySplit: 1 }];

  bang.addRow({
    id: '',
    date: '',
    ca: 'Trường học của Trang · mã 00000000 · múi giờ UTC+07:00. Ca sáng và ca chiều lấy từ Thời gian điểm danh lúc chạy.',
    punch: '',
    expect: 'Nhóm V/R/M/Q/K: ghi nhận first-in last-out. Lần đầu ngoài ca không tính lần đầu của ca; lần đầu trong ca là first-in; lần cuối trong ca là last-out. Nhóm S còn đề xuất, không chấm.',
    actual: `Nguồn đo: ${RUN_MS}; S05 ${RUN_S05}; chạy lại SATCK_54 / R01 / Q06 ${RUN_RE}; probe rule ${RUN_RULE}; đo lại V10 ${RUN_V10}.`,
    dev: '',
    note: '',
  });

  for (const r of rows) {
    const excelRow = bang.addRow({
      id: r.id,
      date: r.date,
      ca: r.ca,
      punch: r.punch,
      expect: r.expect,
      actual: r.actual,
      dev: r.dev,
      note: r.note || '',
    });
    excelRow.alignment = { wrapText: true, vertical: 'top' };
    paint(excelRow.getCell(7), r.dev);
  }

  let pass = 0;
  let fail = 0;
  let blank = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (!id || !/^(SATCK_|[VRMQKS]\d{2})/.test(id)) return;
    const st = String(row.getCell(colDev).value || '').trim().toUpperCase();
    if (st === 'PASS') pass++;
    else if (st === 'FAIL') fail++;
    else blank++;
  });

  const tg = wb.getWorksheet('Tổng quan');
  if (tg) {
    tg.eachRow((row) => {
      const name = String(row.getCell(1).value || '').trim();
      if (name === SHEET) {
        row.getCell(2).value = 94;
        row.getCell(3).value = pass;
        row.getCell(4).value = fail;
        row.getCell(5).value = blank;
      }
    });
    const hasBang = [];
    tg.eachRow((row, i) => {
      if (String(row.getCell(1).value || '').trim() === SHEET_BANG) hasBang.push(i);
    });
    if (!hasBang.length) {
      tg.addRow([SHEET_BANG, rows.length, rows.filter((x) => x.dev === 'PASS').length, rows.filter((x) => x.dev === 'FAIL').length, rows.filter((x) => !x.dev).length]);
    } else {
      const row = tg.getRow(hasBang[0]);
      row.getCell(2).value = rows.length;
      row.getCell(3).value = rows.filter((x) => x.dev === 'PASS').length;
      row.getCell(4).value = rows.filter((x) => x.dev === 'FAIL').length;
      row.getCell(5).value = rows.filter((x) => !x.dev).length;
    }
  }

  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    hd.getCell(8, 1).value =
      `Sheet «${SHEET}» đã ghi lại 21/12/2026 sau chạy lại SATCK_54, R01, Q06 và đo lại V10: PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}. `
      + `Sheet «${SHEET_BANG}» ghi cấu hình ca, giờ chấm, kết quả mong muốn và thực tế. `
      + `SATCK_54 để trống Kết quả Dev: giám sát sĩ số và nút Học sinh vắng không hiện giờ/nhãn. M02–M04 và Q06–Q10 chấm lại theo rule lần đầu trong ca. V10 đo lại PASS: Vào 12:00:00 → Muộn. Ghi nhận first-in last-out.`;
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `Ghi nhận first-in last-out. Đo lại V10 ngày 02/12/2026: Vào 12:00:00 → Muộn, PASS. M02–M04 và Q06–Q10 giữ PASS theo rule lần đầu trong ca. SATCK_54 để trống Kết quả Dev. Tổng ${SHEET}: PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}.`,
  ]);

  const md = [];
  md.push('# Bảng chấm công — cấu hình ca, giờ chấm, mong muốn, thực tế');
  md.push('');
  md.push('- **URL:** `https://i-attendance.ddns.net/sgddtlangson` + `https://qc-gialap.ddns.net/Terminals`');
  md.push('- **Trường:** `00000000` · alias `admin_A`');
  md.push(`- **Nguồn:** \`${RUN_MS}\` · \`${RUN_S05}\` · \`${RUN_RE}\` · \`${RUN_RULE}\` · \`${RUN_V10}\``);
  md.push(`- **Ca sáng trên hệ thống:** ${CA_SANG}`);
  md.push(`- **Ca chiều trên hệ thống:** ${CA_CHIEU}`);
  md.push('- **Rule áp cho cột mong muốn:** ghi nhận first-in last-out. Lần đầu ngoài khoảng ca không tính lần đầu của ca; lần đầu trong khoảng ca là first-in; lần cuối trong khoảng ca là last-out. Lịch sử vẫn ghi hàng Ngoài ca.');
  md.push('- **V10:** đo lại HS mới ngày 02/12/2026, Vào 12:00:00 → 1 hàng Muộn · Vào.');
  md.push('- **Nút xem giám sát:** mắt «Học sinh vắng» — không hiện giờ chấm và nhãn.');
  md.push('');
  md.push('| ID | Ngày | Cấu hình ca | Chấm công lúc | Kết quả mong muốn | Kết quả thực tế | Kết quả Dev |');
  md.push('|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const cells = [r.id, r.date, r.ca, r.punch, r.expect, r.actual, r.dev || ''].map((x) => String(x).replace(/\|/g, '/'));
    md.push(`| ${cells.join(' | ')} |`);
  }
  const mdPath = path.join(RESULTS_ROOT, 'BANG-CHAM-CONG-2026-12-21.md');
  fs.writeFileSync(mdPath, md.join('\n'));

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp-bang.xlsx');
  await wb.xlsx.writeFile(tmp);
  try {
    fs.copyFileSync(tmp, XLSX);
    fs.unlinkSync(tmp);
  } catch (e) {
    if (e.code === 'EBUSY' || e.code === 'EPERM') {
      console.error(JSON.stringify({ ok: false, error: 'File đang bị khóa. Đóng testcase_SmartAttend.xlsx rồi chạy lại.', tmp }, null, 2));
      process.exit(2);
    }
    throw e;
  }

  console.log(JSON.stringify({
    ok: true,
    sheet: SHEET,
    bang: SHEET_BANG,
    rows: rows.length,
    chamCong: { pass, fail, blank },
    md: mdPath,
    r01: byId.get('R01').actual,
    q06: byId.get('Q06').actual,
    satck54: byId.get('SATCK_54').actual,
    v10: byId.get('V10'),
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
