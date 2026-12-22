/**
 * Ghi chốt QA 22/12: SATCK_13 giữ Not test, S05 ghi nhận tách NV/HS, SATCK_54 PASS.
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const MD = path.join(__dirname, '..', '..', 'results', 'BANG-CHAM-CONG-2026-12-21.md');

const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };

const ACTUAL_54 =
  'QA chốt 22/12/2026: Giám sát sĩ số chỉ check đã vào hay còn vắng; đi muộn vẫn tính có mặt. '
  + 'Đo 21/12/2026: HS CK45620281 chấm Vào 13:35:00. Lịch sử 1 hàng 13:35:00 · Buổi chiều · Đúng giờ · Vào. '
  + 'Giám sát sĩ số lúc ca chiều đang mở: Lớp 12D2 có mặt 1/1, vắng 0. '
  + 'Bằng chứng: projects/SmartAttend/results/recheck-satck54-gs-2026-12-21T09-28-29/evidence/SATCK_54/SATCK_54__history-times.png · SATCK_54__gs.png · SATCK_54__gs-class.png. '
  + 'Nguồn: projects/SmartAttend/results/recheck-satck54-gs-2026-12-21T09-28-29/RESULTS.json · decisions.md D-09.';

function paintPass(cell) {
  cell.value = 'PASS';
  cell.fill = FILL_PASS;
  cell.font = FONT_PASS;
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}
function paintBlank(cell) {
  cell.value = '';
  cell.fill = undefined;
  cell.font = undefined;
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

async function main() {
  const evid = [
    'projects/SmartAttend/results/recheck-satck54-gs-2026-12-21T09-28-29/evidence/SATCK_54/SATCK_54__history-times.png',
    'projects/SmartAttend/results/recheck-satck54-gs-2026-12-21T09-28-29/evidence/SATCK_54/SATCK_54__gs.png',
    'projects/SmartAttend/results/recheck-satck54-gs-2026-12-21T09-28-29/evidence/SATCK_54/SATCK_54__gs-class.png',
  ];
  for (const rel of evid) {
    if (!fs.existsSync(path.join(__dirname, '..', '..', '..', '..', rel))) throw new Error(`Thiếu ${rel}`);
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('30 Chấm công');
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  let hit13 = 0;
  let hit05 = 0;
  let hit54 = 0;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    if (id === 'SATCK_13') {
      paintBlank(row.getCell(colDev));
      const cur = String(row.getCell(colActual).value || '');
      if (!cur.includes('QA xác nhận 22/12')) {
        row.getCell(colActual).value = `${cur} QA xác nhận 22/12: đúng — UI không cho chọn HS khác trường → Not test.`;
      }
      hit13++;
    }
    if (id === 'S05') {
      paintBlank(row.getCell(colDev));
      const cur = String(row.getCell(colActual).value || '');
      if (!cur.includes('QA chốt 22/12')) {
        row.getCell(colActual).value = `${cur} QA chốt 22/12: phải phân biệt nhân viên với học sinh. Thực tế đã tách tab Giáo viên/nhân viên, ca Hành chính sáng.`;
      }
      hit05++;
    }
    if (id === 'SATCK_54') {
      paintPass(row.getCell(colDev));
      row.getCell(colActual).value = ACTUAL_54;
      row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
      hit54++;
    }
  });
  if (hit13 !== 1 || hit05 !== 1 || hit54 !== 1) throw new Error(`Thiếu dòng ${hit13}/${hit05}/${hit54}`);

  const bang = wb.getWorksheet('Bảng chấm công');
  let bangHit = 0;
  bang.eachRow((row, i) => {
    if (i === 1) return;
    if (String(row.getCell(1).value || '').trim() !== 'SATCK_54') return;
    row.getCell(5).value = 'Lịch sử có hàng vào. Giám sát sĩ số: HS đã vào thì có mặt, đi muộn không tính vắng.';
    row.getCell(6).value = 'Lịch sử: 21/12/2026 13:35:00 · Buổi chiều · Đúng giờ · Vào. Giám sát: Lớp 12D2 có mặt 1/1.';
    paintPass(row.getCell(7));
    row.getCell(8).value = 'QA chốt 22/12 D-09: giám sát chỉ check vào/vắng.';
    bangHit++;
  });
  if (bangHit !== 1) throw new Error('Không thấy SATCK_54 trên Bảng');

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
    let bangPass = 0;
    let bangFail = 0;
    let bangBlank = 0;
    bang.eachRow((row, i) => {
      if (i === 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (!id) return;
      const st = String(row.getCell(7).value || '').trim().toUpperCase();
      if (st === 'PASS') bangPass++;
      else if (st === 'FAIL') bangFail++;
      else bangBlank++;
    });
    tg.eachRow((row) => {
      const name = String(row.getCell(1).value || '').trim();
      if (name === '30 Chấm công') {
        row.getCell(3).value = pass;
        row.getCell(4).value = fail;
        row.getCell(5).value = blank;
      }
      if (name === 'Bảng chấm công') {
        row.getCell(3).value = bangPass;
        row.getCell(4).value = bangFail;
        row.getCell(5).value = bangBlank;
      }
    });
  }

  const hd = wb.getWorksheet('Đọc trước');
  if (hd) {
    hd.getCell(8, 1).value =
      `Sheet «30 Chấm công» đã ghi kết quả chấm công: PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}. `
      + `QA chốt 22/12: SATCK_13 đúng Not test; S05 phải tách NV với HS, Dev để trống; SATCK_54 PASS vì giám sát chỉ check vào/vắng. `
      + `SATCK_52 còn mở: HS trường A chưa đăng ký trên máy trường B. S01–S05 expected còn đề xuất. V10 PASS: Vào 12:00:00 → Muộn.`;
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `QA chốt D-09: SATCK_13 Not test; S05 tách NV/HS, Dev trống; SATCK_54 PASS. PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}.`,
  ]);

  if (fs.existsSync(MD)) {
    let md = fs.readFileSync(MD, 'utf8');
    md = md.replace(
      /\| SATCK_54 \|[^\n]+/,
      '| SATCK_54 | 21/12/2026 | Buổi chiều 13:30:00–18:00:00 · muộn từ 13:45:00 · về sớm trước 17:30:00 | Vào 13:35:00 | Lịch sử có hàng vào. Giám sát sĩ số: HS đã vào thì có mặt, đi muộn không tính vắng. | Lịch sử: 21/12/2026 13:35:00 · Buổi chiều · Đúng giờ · Vào. Giám sát: Lớp 12D2 có mặt 1/1. | PASS |',
    );
    fs.writeFileSync(MD, md, 'utf8');
  }

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp-qa-chot.xlsx');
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
  console.log(JSON.stringify({ ok: true, pass, fail, blank }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
