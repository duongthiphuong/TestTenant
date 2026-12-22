/**
 * Ghi SATCK_13 từ lượt tạo người dùng trên giả lập. Kết quả Dev để trống.
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const RESULTS_ROOT = path.join(__dirname, '..', '..', 'results');
const RUN = 'satck13-gialap-user-2026-12-22T03-08-33';

const ACTUAL =
  'Tạo HS trường khác CKO08924277 trên «24326016 - Trường 1». Trên giả lập máy Trang CK1308924277: Thêm người dùng PIN 70892427771, đăng ký vân tay ngón 0. Chỉ tạo người dùng thì web chưa ánh xạ vẫn trống. Chấm Vào 09:00 ngày 04/12/2026 thì PIN lên chưa ánh xạ trường 00000000, họ tên trên máy QA-AUTOTEST-CK-U13-08924, trạng thái Chờ gán. Đang chọn 00000000, dropdown gán chỉ hiện HS Trang. Tìm CKO08924277 → «Không tìm thấy người». PIN vẫn Chờ gán. Chọn trường 24326016 thì PIN này không hiện chưa ánh xạ. HS trường khác vẫn còn, chưa bị gán PIN. Expected: UI không cho chọn HS khác trường → Not test. '
  + `Bằng chứng: projects/SmartAttend/results/${RUN}/evidence/SATCK_13/SATCK_13__users-sau.png · SATCK_13__enroll-sau.png · SATCK_13__punch.png · SATCK_13__unmap-sau-cham.png · SATCK_13__map-trang-dropdown.png · SATCK_13__map-trang-search.png · SATCK_13__unmap-other.png · SATCK_13__other-hs-after.png. Nguồn: projects/SmartAttend/results/${RUN}/RESULTS.json.`;

function paintBlank(cell) {
  cell.value = '';
  cell.fill = undefined;
  cell.font = undefined;
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

async function main() {
  const batch = JSON.parse(fs.readFileSync(path.join(RESULTS_ROOT, RUN, 'RESULTS.json'), 'utf8'));
  if (batch.fingerprint?.runId !== RUN) throw new Error('runId lệch');
  if (batch.result?.status === 'PASS' || batch.result?.status === 'FAIL') {
    throw new Error('SATCK_13 không được ghi PASS/FAIL khi expected Not test');
  }
  for (const rel of [
    `${RUN}/evidence/SATCK_13/SATCK_13__users-sau.png`,
    `${RUN}/evidence/SATCK_13/SATCK_13__enroll-sau.png`,
    `${RUN}/evidence/SATCK_13/SATCK_13__punch.png`,
    `${RUN}/evidence/SATCK_13/SATCK_13__unmap-sau-cham.png`,
    `${RUN}/evidence/SATCK_13/SATCK_13__map-trang-search.png`,
  ]) {
    if (!fs.existsSync(path.join(RESULTS_ROOT, rel))) throw new Error(`Thiếu evidence ${rel}`);
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('30 Chấm công');
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  let updated = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    if (String(row.getCell(1).value || '').trim() !== 'SATCK_13') return;
    paintBlank(row.getCell(colDev));
    row.getCell(colActual).value = `Chưa chấm Pass/Fail — lý do: ${ACTUAL}`;
    row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    updated++;
  });
  if (updated !== 1) throw new Error('Không thấy dòng SATCK_13');

  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    const old = String(hd.getCell(8, 1).value || '');
    hd.getCell(8, 1).value = old.replace(
      /SATCK_13 \/ SATCK_52 \/ S05 đo lại[\s\S]*?SATCK_13 Not test: dropdown gán không hiện HS trường khác\./,
      `SATCK_13 đo lại 22/12/2026 theo luồng giả lập (${RUN}): tạo người dùng + vân tay trên máy, chấm rồi PIN lên web. Dropdown gán không hiện HS trường khác. SATCK_52 / S05 giữ lượt 21/12. SATCK_13 Not test: dropdown gán không hiện HS trường khác.`,
    );
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `SATCK_13 đo lại theo luồng giả lập (${RUN}): tạo người dùng, đăng ký vân tay, chấm, PIN lên web. Dropdown không hiện HS trường khác. Kết quả Dev để trống.`,
  ]);

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp-satck13.xlsx');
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
  console.log(JSON.stringify({ ok: true, updated }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
