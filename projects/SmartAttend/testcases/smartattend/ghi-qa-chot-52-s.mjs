/**
 * Ghi chốt QA 22/12: SATCK_52, S01, S03, S04, S05 PASS. S02 để trống vì nhãn 09:00 lệch giữa 2 lần đọc.
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const MD = path.join(__dirname, '..', '..', 'results', 'BANG-CHAM-CONG-2026-12-21.md');

const FILL_PASS = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };

const ROWS = {
  SATCK_52: {
    dev: 'PASS',
    actual:
      'QA chốt 22/12/2026: máy trường A không công nhận điểm danh cho HS trường B vì chưa gán. '
      + 'Đo 21/12: HS CKH55076588 map PIN 75523889424 trên TB Trang CKT555076588. Chấm Vào 09:05:00 ngày 07/12/2026 trên TB Trường 1 CK5255076588. Máy lúc đó NGƯỜI DÙNG 0. '
      + 'Giả lập toast «Đã ghi lượt» vì runner tick «Cho phép PIN không có trên máy». '
      + 'Lịch sử Trang chỉ còn hàng map 07/12/2026 03:00:00 Ngoài ca, không có 09:05. Lịch sử Trường 1 tìm CKH55076588: không thấy. '
      + 'Bằng chứng: projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/SATCK_52/SATCK_52__punch.png · SATCK_52__history-trang-times.png · SATCK_52__history-other-recapture.png. '
      + 'Nguồn: decisions.md D-10.',
  },
  S01: {
    dev: 'PASS',
    actual:
      'QA chốt 22/12/2026: lượt đầu đã Đúng giờ thì các lượt sau đánh Về sớm cho đến khi về đúng giờ. '
      + 'Đo 15/01/2027 HS MS43045547: 07:00:00 Đúng giờ · 07:00:05 Về sớm. Chụp lại 22/12 cùng mã còn 2 hàng khớp. '
      + 'Bằng chứng: projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S01__history-times.png · projects/SmartAttend/results/matrix-sang-2026-12-21T08-15-18/evidence/S01/S01__punch-1.png · S01__punch-2.png. '
      + 'Nguồn: decisions.md D-10.',
  },
  S02: {
    dev: '',
    actual:
      'Chưa chấm Pass/Fail — QA hỏi 22/12 vì sao 09:00 là Đúng giờ. '
      + 'Lượt 21/12 HS MS43079683: RESULTS và ảnh lịch sử ghi 07:00 / 09:00 / 11:45 đều Đúng giờ. '
      + 'Chụp lại 22/12 cùng mã ngày 18/01/2027: 07:00:00 Đúng giờ · 09:00:00 Muộn · 11:45:00 Đúng giờ. '
      + 'R02 chụp lại cùng ngày: 07:00 Đúng giờ · 09:00 Về sớm. Hai lần đọc S02 lệch nhau. '
      + 'Bằng chứng: projects/SmartAttend/results/matrix-sang-2026-12-21T08-15-18/evidence/S02/S02__history.png · projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S02__history-times.png · R02__history-times.png. '
      + 'Nguồn: decisions.md D-10.',
  },
  S03: {
    dev: 'PASS',
    actual:
      'QA chốt 22/12/2026: lượt 12:30 không ghi đè giờ ra 11:45. '
      + 'Đo 19/01/2027 HS MS43119751: 07:00:00 Đúng giờ · 11:45:00 Đúng giờ · 12:30:00 Ngoài ca. Hàng 11:45 còn. Chụp lại 22/12 cùng mã còn 3 hàng khớp. '
      + 'Bằng chứng: projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S03__history-times.png · projects/SmartAttend/results/matrix-sang-2026-12-21T08-15-18/evidence/S03/S03__punch-2.png · S03__punch-3.png. '
      + 'Nguồn: decisions.md D-10.',
  },
  S04: {
    dev: 'PASS',
    actual:
      'QA chốt 22/12/2026: 06:50 Ngoài ca, 07:20 Muộn. '
      + 'Đo 20/01/2027 HS MS43170530: 06:50:00 Ngoài ca · 07:20:00 Muộn. Chụp lại 22/12 cùng mã còn 2 hàng khớp. '
      + 'Bằng chứng: projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S04__history-times.png. '
      + 'Nguồn: decisions.md D-10.',
  },
  S05: {
    dev: 'PASS',
    actual:
      'QA chốt 22/12/2026: ca học sinh và ca nhân viên khác nhau. '
      + 'Đo 21/01/2027 NV NV55076588 chấm Vào 07:20:00. Tab Giáo viên/nhân viên: 1 hàng Hành chính sáng · Muộn · Vào · 07:20:00. Tab Học sinh tìm NV55076588: không có hàng. '
      + 'Bằng chứng: projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__history-gv-recapture.png · S05__history-hs-nv.png. '
      + 'Nguồn: decisions.md D-10.',
  },
};

const BANG = {
  S01: {
    expect: 'Lượt đầu Đúng giờ. Các lượt sau Về sớm cho đến khi về đúng giờ.',
    actual: '15/01/2027 07:00:00 Đúng giờ · 07:00:05 Về sớm.',
    dev: 'PASS',
    note: 'QA chốt 22/12 D-10.',
  },
  S02: {
    expect: 'QA hỏi 22/12 vì sao 09:00 là Đúng giờ. Chưa chấm.',
    actual: 'Lượt 21/12: 07:00 / 09:00 / 11:45 đều Đúng giờ. Chụp lại 22/12: 07:00 Đúng giờ · 09:00 Muộn · 11:45 Đúng giờ.',
    dev: '',
    note: 'Hai lần đọc lệch nhau. R02 chụp lại 09:00 vẫn Về sớm.',
  },
  S03: {
    expect: 'Lượt 12:30 không ghi đè giờ ra 11:45.',
    actual: '19/01/2027 07:00 Đúng giờ · 11:45 Đúng giờ · 12:30 Ngoài ca. Hàng 11:45 còn.',
    dev: 'PASS',
    note: 'QA chốt 22/12 D-10.',
  },
  S04: {
    expect: '06:50 Ngoài ca, 07:20 Muộn.',
    actual: '20/01/2027 06:50:00 Ngoài ca · 07:20:00 Muộn.',
    dev: 'PASS',
    note: 'QA chốt 22/12 D-10.',
  },
  S05: {
    expect: 'Ca học sinh và ca nhân viên khác nhau.',
    actual: '21/01/2027 NV NV55076588 · 07:20:00 · Hành chính sáng · Muộn · Vào. Tab Học sinh không có hàng NV.',
    dev: 'PASS',
    note: 'QA chốt 22/12 D-10.',
  },
};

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
    'projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/SATCK_52/SATCK_52__punch.png',
    'projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/SATCK_52/SATCK_52__history-trang-times.png',
    'projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/SATCK_52/SATCK_52__history-other-recapture.png',
    'projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S01__history-times.png',
    'projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S02__history-times.png',
    'projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S03__history-times.png',
    'projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/S04__history-times.png',
    'projects/SmartAttend/results/recapture-s-history-2026-12-22/evidence/R02__history-times.png',
    'projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__history-gv-recapture.png',
    'projects/SmartAttend/results/blank-create-2026-12-21T12-10-58/evidence/S05/S05__history-hs-nv.png',
    'projects/SmartAttend/results/matrix-sang-2026-12-21T08-15-18/evidence/S02/S02__history.png',
  ];
  for (const rel of evid) {
    if (!fs.existsSync(path.join(ROOT, rel))) throw new Error(`Thiếu ${rel}`);
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('30 Chấm công');
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '').trim()] = i; });
  const colDev = hm['Kết quả Dev'];
  const colActual = hm['Kết quả thực tế'];
  const hit = {};
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    const spec = ROWS[id];
    if (!spec) return;
    if (spec.dev === 'PASS') paintPass(row.getCell(colDev));
    else paintBlank(row.getCell(colDev));
    row.getCell(colActual).value = spec.actual;
    row.getCell(colActual).alignment = { wrapText: true, vertical: 'top' };
    hit[id] = (hit[id] || 0) + 1;
  });
  for (const id of Object.keys(ROWS)) {
    if (hit[id] !== 1) throw new Error(`Thiếu dòng ${id}`);
  }

  const bang = wb.getWorksheet('Bảng chấm công');
  const bangHit = {};
  bang.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '').trim();
    const spec = BANG[id];
    if (!spec) return;
    row.getCell(5).value = spec.expect;
    row.getCell(6).value = spec.actual;
    if (spec.dev === 'PASS') paintPass(row.getCell(7));
    else paintBlank(row.getCell(7));
    row.getCell(8).value = spec.note;
    bangHit[id] = (bangHit[id] || 0) + 1;
  });
  for (const id of Object.keys(BANG)) {
    if (bangHit[id] !== 1) throw new Error(`Thiếu Bảng ${id}`);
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
      + `QA chốt 22/12 D-10: SATCK_52 / S01 / S03 / S04 / S05 PASS. S02 chưa chấm vì nhãn 09:00 lệch giữa lượt 21/12 và chụp lại 22/12. `
      + `SATCK_13 Not test. V10 PASS: Vào 12:00:00 → Muộn.`;
  }

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([
    new Date().toISOString(),
    'GHI_KET_QUA',
    `QA chốt D-10: SATCK_52 S01 S03 S04 S05 PASS; S02 để trống. PASS ${pass} · FAIL ${fail} · chưa chấm ${blank}.`,
  ]);

  if (fs.existsSync(MD)) {
    let md = fs.readFileSync(MD, 'utf8');
    md = md.replace(/\| S01 \|[^\n]+/, '| S01 | 15/01/2027 | Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00 | Vào 07:00:00 · Vào 07:00:05 | Lượt đầu Đúng giờ. Các lượt sau Về sớm cho đến khi về đúng giờ. | 15/01/2027 07:00:00 Đúng giờ · 07:00:05 Về sớm. | PASS |');
    md = md.replace(/\| S02 \|[^\n]+/, '| S02 | 18/01/2027 | Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00 | Vào 07:00:00 · Ra 09:00:00 · Ra 11:45:00 | QA hỏi 22/12 vì sao 09:00 là Đúng giờ. Chưa chấm. | Lượt 21/12: 07:00 / 09:00 / 11:45 đều Đúng giờ. Chụp lại 22/12: 07:00 Đúng giờ · 09:00 Muộn · 11:45 Đúng giờ. |  |');
    md = md.replace(/\| S03 \|[^\n]+/, '| S03 | 19/01/2027 | Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00 | Vào 07:00:00 · Ra 11:45:00 · Ra 12:30:00 | Lượt 12:30 không ghi đè giờ ra 11:45. | 19/01/2027 07:00 Đúng giờ · 11:45 Đúng giờ · 12:30 Ngoài ca. Hàng 11:45 còn. | PASS |');
    md = md.replace(/\| S04 \|[^\n]+/, '| S04 | 20/01/2027 | Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00 | Vào 06:50:00 · Vào 07:20:00 | 06:50 Ngoài ca, 07:20 Muộn. | 20/01/2027 06:50:00 Ngoài ca · 07:20:00 Muộn. | PASS |');
    md = md.replace(/\| S05 \|[^\n]+/, '| S05 | 21/01/2027 | Buổi sáng 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00 | Vào 07:20:00 | Ca học sinh và ca nhân viên khác nhau. | 21/01/2027 NV NV55076588 · 07:20:00 · Hành chính sáng · Muộn · Vào. Tab Học sinh không có hàng NV. | PASS |');
    fs.writeFileSync(MD, md, 'utf8');
  }

  const tmp = XLSX.replace(/\.xlsx$/i, '.__tmp-qa-chot-52-s.xlsx');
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
