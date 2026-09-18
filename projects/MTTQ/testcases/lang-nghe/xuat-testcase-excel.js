// Xuất bộ TC «Lắng nghe dân nói» ra Excel theo format tc-format.md.
// Dữ liệu nằm ở tc-data/ — file này chỉ có guard và phần vẽ.
//
// Guard chạy trước khi ghi file, fail thì KHÔNG xuất (E-01: dụng cụ đo phải tự chứng minh):
//   1. ID liên tục LN_01 … LN_NNN, không lỗ số
//   2. ID không trùng
//   3. Tên case không trùng
//   4. Nhóm không bị mở lại (Excel sẽ có hai dòng nhóm trùng tên)
//   5. Không thiếu trường bắt buộc

const ExcelJS = require('exceljs');
const path = require('path');

const TEST_CASES = [
  ...require('./tc-data/cong-dan'),
  ...require('./tc-data/noi-bo'),
  ...require('./tc-data/bo-sung'),
  ...require('./tc-data/bo-sung-rft'),
  ...require('./tc-data/bo-sung-rft-w2'),
  ...require('./tc-data/bo-sung-monkey'),
];

const OUTPUT_PATH = path.join(__dirname, 'testcase_lang-nghe_20260916_monkey.xlsx');

const COLS = [
  { header: 'ID', key: 'id', width: 12 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 12 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 50 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 60 },
  { header: 'Kết quả UAT', key: 'resultUat', width: 14 },
  { header: 'Kết quả Prod', key: 'resultProd', width: 14 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

const BAT_BUOC = ['group', 'id', 'caseName', 'priority', 'prerequisites', 'steps', 'expectedResult'];

function kiemTra(list) {
  const loi = [];
  const seenIds = new Set();
  const seenNames = new Set();
  const seenGroups = new Set();
  let currentGroup = null;

  list.forEach((tc, idx) => {
    const thieu = BAT_BUOC.filter((k) => !tc[k]);
    if (thieu.length) loi.push(`${tc.id || `#${idx}`}: thiếu trường ${thieu.join(', ')}`);

    const so = parseInt(String(tc.id).split('_').pop(), 10);
    if (so !== idx + 1) {
      loi.push(`ID không liên tục: kỳ vọng LN_${String(idx + 1).padStart(2, '0')}, gặp ${tc.id}`);
    }
    if (seenIds.has(tc.id)) loi.push(`ID trùng: ${tc.id}`);
    seenIds.add(tc.id);

    if (seenNames.has(tc.caseName)) loi.push(`Tên case trùng: "${tc.caseName}" (${tc.id})`);
    seenNames.add(tc.caseName);

    if (tc.group !== currentGroup) {
      if (seenGroups.has(tc.group)) {
        loi.push(`Nhóm bị mở lại: "${tc.group}" (tại ${tc.id}) — TC chèn sai chỗ, phải nằm liền trong nhóm`);
      }
      seenGroups.add(tc.group);
      currentGroup = tc.group;
    }
  });

  return loi;
}

async function main() {
  const loi = kiemTra(TEST_CASES);
  if (loi.length) {
    console.error('✗ Guard chặn — KHÔNG xuất file:');
    loi.forEach((d) => console.error('  · ' + d));
    process.exit(1);
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Test Cases');
  ws.columns = COLS;

  const headerRow = ws.getRow(1);
  headerRow.height = 30;
  COLS.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
  });

  let lastDataRow = 1;
  let currentGroup = null;

  for (const tc of TEST_CASES) {
    if (tc.group !== currentGroup) {
      currentGroup = tc.group;
      const groupRow = ws.addRow([tc.group]);
      ws.mergeCells(`A${groupRow.number}:H${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
      groupRow.height = 22;
    }

    const row = ws.addRow({
      id: tc.id,
      caseName: tc.caseName,
      priority: tc.priority,
      prerequisites: tc.prerequisites,
      steps: tc.steps,
      expectedResult: tc.expectedResult,
      resultUat: '',
      resultProd: '',
    });

    const lineCount = Math.max(
      tc.steps.split('\n').length,
      tc.expectedResult.split('\n').length,
      tc.prerequisites.split('\n').length,
    );
    row.height = Math.max(20, lineCount * 15);
    COLS.forEach((_, i) => { row.getCell(i + 1).alignment = WRAP_TOP; });

    lastDataRow = row.number;
  }

  for (let r = 2; r <= lastDataRow; r++) {
    ['G', 'H'].forEach((col) => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }

  // Sheet 2 — dấu vân tay môi trường (E-02)
  const info = wb.addWorksheet('Thông tin lượt chạy');
  info.columns = [{ key: 'label', width: 24 }, { key: 'value', width: 110 }];
  [
    ['Tính năng', 'Lắng nghe dân nói — cổng người dân có tài khoản + cổng tiếp nhận hai lớp Ban → MTTQ + đợt RFT Excel 2026-09-15'],
    ['Nguồn spec', 'Figma 25/08 + decisions.md D-06 + docs/RFT-EXCEL-2026-09-15.md (wave 1: STT 5,6,7,9,10,11,16 · wave 2: STT 4,8,12,14,15 · Web only · D-RFT-84…91)'],
    ['Blueprint RFT', 'blueprint_lang-nghe-rft_20260915.md (w1) + blueprint_lang-nghe-rft-w2_20260915.md (w2) — QA duyệt 2026-09-15 (tự đo hết)'],
    ['Trạng thái build đã biết', 'Probe 2026-09-09 + lượt RFT 15/09 sáng: form guest/ẩn danh còn; LN_197/209 FAIL; wave 2 đo STT 4/8/12/14/15'],
    ['Môi trường', 'UAT — <điền URL đã bắn vào khi chạy>'],
    ['Phiên bản / commit', '<điền khi chạy>'],
    ['Thời điểm chạy', '<điền khi chạy>'],
    ['Tài khoản', 'dan_A · dan_B · dan_khoa · ban_xa · mttq_xa · hdnd_xa · ubnd_xa · ban_tinh · mttq_tinh · ubnd_tinh · so_nganh · admin_A — alias, giá trị ở account.md (D-04)'],
    ['Cảnh báo chưa build', 'Design sửa 25/08. Màn nào UAT chưa build → ghi BLOCKED (chưa build), KHÔNG ghi Failed (E-04). Phân biệt Failed khi màn đã có nhưng thiếu control (PHAN_BIET_BLOCKED)'],
    ['Ngưỡng còn thiếu', 'Mọi ngưỡng chưa có trong spec đều để dạng «đo rồi ghi nhận, không chấm» — xem pending/README.md (K-01)'],
    ['SLA', 'Số ngày lấy từ docs/update/lang-nghe-dan-noi/SLA-TEST.md. Bảng còn rỗng → UC-13 ghi BLOCKED'],
    ['Quy ước cột', '«Kết quả UAT» = lượt chạy trên UAT. «Kết quả Prod» = Not test cho tới khi được duyệt chạy trên prod'],
  ].forEach(([label, value]) => {
    const row = info.addRow({ label, value });
    row.getCell(1).font = { bold: true };
    row.getCell(2).alignment = { wrapText: true };
  });

  await wb.xlsx.writeFile(OUTPUT_PATH);
  console.log(`✓ Đã tạo: ${OUTPUT_PATH} (${TEST_CASES.length} test case)`);
}

main().catch((err) => { console.error(err); process.exit(1); });
