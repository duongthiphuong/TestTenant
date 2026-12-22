/**
 * Ghi SATCK_13 / SATCK_52 / S05 từ lượt tạo fixture vào Excel.
 * Kết quả Dev để trống. Không bịa Pass/Fail.
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');
const RUN = 'blank-create-2026-12-21T12-10-58';
const MD = path.join(RESULTS_ROOT, 'BANG-CHAM-CONG-2026-12-21.md');

const ACTUAL = {
  SATCK_13:
    'Tạo HS trường khác CKO55076588 trên «24326016 - Trường 1». Chấm PIN 75510961171 trên TB Trang, PIN lên chưa ánh xạ. Đang chọn 00000000, dropdown gán chỉ hiện HS Trang. Tìm CKO55076588 → «Không tìm thấy người». PIN vẫn Chờ gán. Expected: UI không cho chọn HS khác trường → Not test. '
    + `Bằng chứng: projects/SmartAttend/results/${RUN}/evidence/SATCK_13/SATCK_13__other-hs.png · SATCK_13__unmap.png · SATCK_13__map-dropdown.png · SATCK_13__map-search.png. Nguồn: projects/SmartAttend/results/${RUN}/RESULTS.json.`,
  SATCK_52:
    'Tạo TB phụ Trường 1 serial CK5255076588, không đụng TB seed. Map HS CKH55076588 với PIN 75523889424 trên TB Trang. Chấm Vào 09:05:00 ngày 07/12/2026 trên TB Trường 1: giả lập «Đã ghi lượt». Lịch sử Trang chỉ còn hàng map 07/12/2026 03:00:00 Ngoài ca, không có hàng 09:05. Lịch sử Trường 1 tìm CKH55076588: không thấy. Điều kiện thiếu TB hợp lệ chưa tái hiện đủ vì TB seed Trang vẫn kết nối. Not test. '
    + `Bằng chứng: projects/SmartAttend/results/${RUN}/evidence/SATCK_52/SATCK_52__tb-other.png · SATCK_52__tb-trang-check.png · SATCK_52__map-search.png · SATCK_52__punch.png · SATCK_52__history-trang-times.png · SATCK_52__history-other-recapture.png. Nguồn: projects/SmartAttend/results/${RUN}/RESULTS.json.`,
  S05:
    'Tạo được NV NV55076588. Map PIN 75569749387. Chấm Vào 07:20:00 ngày 21/01/2027. Lịch sử tab Giáo viên/nhân viên: 1 hàng 21/01/2027 07:20:00 · Hành chính sáng · Sáng · Muộn · Sự kiện Vào. Tab Học sinh không có hàng NV. Expected còn đề xuất — cột Kết quả Dev để trống. '
    + `Bằng chứng: projects/SmartAttend/results/${RUN}/evidence/S05/S05__form-sau-luu.png · S05__map-search.png · S05__punch.png · S05__history-gv-recapture.png · S05__history-hs-nv.png. Nguồn: projects/SmartAttend/results/${RUN}/RESULTS.json · RECAPTURE-S05.json.`,
};

function paintBlank(cell) {
  cell.value = '';
  cell.fill = undefined;
  cell.font = undefined;
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

async function main() {
  const batch = JSON.parse(fs.readFileSync(path.join(RESULTS_ROOT, RUN, 'RESULTS.json'), 'utf8'));
  if (batch.fingerprint?.runId !== RUN) throw new Error('runId lệch');
  for (const id of ['SATCK_13', 'SATCK_52', 'S05']) {
    const r = (batch.results || []).find((x) => x.id === id);
    if (!r) throw new Error(`Thiếu ${id}`);
    if (r.status === 'PASS' || r.status === 'FAIL') throw new Error(`${id} không được ghi PASS/FAIL khi expected Not test / đề xuất`);
  }
  for (const rel of [
    `${RUN}/evidence/SATCK_13/SATCK_13__map-search.png`,
    `${RUN}/evidence/SATCK_52/SATCK_52__history-trang-times.png`,
    `${RUN}/evidence/S05/S05__history-gv-recapture.png`,
  ]) {
    if (!fs.existsSync(path.join(RESULTS_ROOT, rel))) throw new Error(`Thiếu evidence ${rel}`);
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('30 Chấm công');
  if (!ws) throw new Error('Không thấy sheet «30 Chấm công»');
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  let updated = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (!ACTUAL[id]) return;
    paintBlank(row.getCell(colDev));
    row.getCell(colActual).value = `Chưa chấm Pass/Fail — lý do: ${ACTUAL[id]}`;
    row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    updated++;
  });
  if (updated !== 3) throw new Error(`Ghi được ${updated}/3 dòng`);

  const bang = wb.getWorksheet('Bảng chấm công');
  if (!bang) throw new Error('Không thấy sheet «Bảng chấm công»');
  let bangHit = 0;
  bang.eachRow((row, i) => {
    if (i === 1) return;
    if (String(row.getCell(1).value || '').trim() !== 'S05') return;
    row.getCell(6).value = 'Tạo được NV NV55076588. Chấm Vào 07:20:00. Lịch sử tab Giáo viên/nhân viên: 21/01/2027 07:20:00 · Hành chính sáng · Sáng · Muộn · Sự kiện Vào. Tab Học sinh không có hàng NV.';
    paintBlank(row.getCell(7));
    row.getCell(8).value = 'Expected còn đề xuất. Lượt sáng tạo NV bị 403; lượt chiều tạo được hồ sơ.';
    bangHit++;
  });
  if (bangHit !== 1) throw new Error('Không thấy dòng S05 trên Bảng chấm công');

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
      if (String(row.getCell(1).value || '').trim() === '30 Chấm công') {
        row.getCell(3).value = pass;
        row.getCell(4).value = fail;
        row.getCell(5).value = blank;
      }
    });
  }

  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    hd.getCell(8, 1).value =
      `Sheet «30 Chấm công» đã ghi kết quả chấm công 21/12/2026: PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}. `
      + `SATCK_13 / SATCK_52 / S05 đo lại sau khi tự tạo fixture (${RUN}). Cả 3 để trống Kết quả Dev. `
      + `SATCK_13 Not test: dropdown gán không hiện HS trường khác. SATCK_52 Not test: chưa tái hiện thiếu TB seed. `
      + `S05 ghi thực tế: Vào 07:20 → Hành chính sáng · Muộn. SATCK_54 để trống vì giám sát không hiện giờ/nhãn. `
      + `S01–S05 expected còn đề xuất. V10 PASS: Vào 12:00:00 → Muộn.`;
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `Tạo fixture rồi đo SATCK_13 / SATCK_52 / S05 (${RUN}). Cả 3 để trống Kết quả Dev. SATCK_13 Not test: dropdown không hiện HS trường khác. SATCK_52 Not test: chưa tái hiện thiếu TB seed. S05 ghi thực tế Muộn trên ca Hành chính sáng.`,
  ]);

  if (fs.existsSync(MD)) {
    let md = fs.readFileSync(MD, 'utf8');
    md = md.replace(
      /- \*\*Nguồn:\*\*[^\n]+/,
      `- **Nguồn:** \`matrix-sang-2026-12-21T08-15-18\` · \`matrix-s05-2026-12-21T09-01-26\` · \`recheck-satck54-gs-2026-12-21T09-28-29\` · \`probe-gs-view-rule-2026-12-21T09-56-47\` · \`remeasure-v10-2026-12-21T10-28-17\` · \`${RUN}\``,
    );
    md = md.replace(
      /\| S05 \|[^\n]+/,
      '| S05 | 21/01/2027 | Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00 | Vào 07:20:00 | Đề xuất: Không áp dụng ca của học sinh. Khi chạy: ghi thực tế, cột Kết quả Dev để trống. | Tạo được NV NV55076588. Chấm Vào 07:20:00. Lịch sử tab Giáo viên/nhân viên: 21/01/2027 07:20:00 · Hành chính sáng · Sáng · Muộn · Sự kiện Vào. Tab Học sinh không có hàng NV. |  |',
    );
    fs.writeFileSync(MD, md, 'utf8');
  }

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp-blank.xlsx');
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
  console.log(JSON.stringify({ ok: true, updated, pass, fail, blank }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
