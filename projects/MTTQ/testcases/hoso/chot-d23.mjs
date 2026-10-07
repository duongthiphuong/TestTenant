/**
 * D-23: QA duyệt Fail/Blocked tab «Hồ sơ kiến nghị» và «Chi tiết hồ sơ» (07/10).
 * - Passed theo QA chấp nhận hành vi hiện tại: INT03_104 (thứ tự Đơn vị xử lý), INT03_132 (F5 giữ «25»), INT04_020 (sau khi sửa case)
 * - Skipped: 12 case gõ ngày INT03_139..144, 150..155 (ô ngày không cho gõ); INT03_173 (lưới không có cột ngày riêng)
 * - Sửa câu chữ: INT03_001, 016, 162 theo UI hiện tại; 052, 055, 056, 067 theo bộ 11 trạng thái; 077, 111 bỏ PENDING (tooltip là bắt buộc);
 *   INT04_020 thành «đính kèm thêm file, file cũ vẫn còn»
 *   node chot-d23.mjs           # xem trước
 *   node chot-d23.mjs --ghi
 *   node chot-d23.mjs --sua-tc  # chỉ sửa câu chữ (sheet + xlsx)
 *   node chot-d23.mjs --int014  # QA chốt cách gộp thẻ thống kê: sửa case INT03_014 + Passed theo lượt 202610071544-d23
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet as ghiSheetGoc } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const ghiSheet = async (a, b) => {
  for (let i = 1; ; i++) {
    try {
      return await ghiSheetGoc(a, b);
    } catch (e) {
      if (i >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 15000 * i));
    }
  }
};
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(here, '..', 'testcase_MTTQ.xlsx');
const HS = 'Hồ sơ kiến nghị';
const CT = 'Chi tiết hồ sơ';
const ghi = process.argv.includes('--ghi');

const PASSED = [
  { tab: HS, id: 'INT03_104', bangChung: 'Đơn vị trong ô lọc Đơn vị xử lý không xếp theo tên tiếng Việt. QA kết luận 07/10/2026: chấp nhận thứ tự hiện tại (D-23)' },
  { tab: HS, id: 'INT03_132', bangChung: 'Chọn Hiển thị «25» rồi tải lại trang (F5), ô vẫn «25». QA kết luận 07/10/2026: giữ «25» sau F5 cũng được (D-23)' },
  { tab: CT, id: 'INT04_020', bangChung: 'Hồ sơ KN-20261003-514774E6 (QA-AUTOTEST, lượt 03/10): đính kèm file thứ hai sau file thứ nhất, mở lại chi tiết thấy cả QA-AUTOTEST.pdf và QA-AUTOTEST-2.pdf. Khớp kỳ vọng đã sửa theo QA 07/10/2026: cho đính kèm nhiều file, file cũ vẫn còn (D-23)' },
];
const NGAY = ['INT03_139', 'INT03_140', 'INT03_141', 'INT03_142', 'INT03_143', 'INT03_144', 'INT03_150', 'INT03_151', 'INT03_152', 'INT03_153', 'INT03_154', 'INT03_155'];
const SKIPPED = [
  ...NGAY.map((id) => ({ id, ly: 'Skipped (D-23): ô Khoảng thời gian là Syncfusion DateRangePicker không cho gõ ngày — case gõ ngày không áp dụng' })),
  { id: 'INT03_173', ly: 'Skipped (D-23): lưới không có cột ngày riêng (ngày chỉ hiện dòng nhỏ dưới Mã hồ sơ) — QA chốt bỏ case' },
];

const TIEN_QUYET = '- Đăng nhập alias có quyền 29 (Hồ sơ kiến nghị), ví dụ QA-AT-mttq-tinh\n- Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n- Chờ bảng tải bằng JS (API /api/app/petition). Không đọc số trên HTML lúc bảng còn trống';
const NHAN = JSON.parse(fs.readFileSync(path.join(here, '..', 'tongquan', 'tc-data-d21-trang-thai.json'), 'utf8'));
const COT = 'Mã hồ sơ, Người gửi, Địa bàn / Cấp thụ lý, Lĩnh vực, Nội dung phản ánh/kiến nghị, Trạng thái / Giai đoạn, Đơn vị đang xử lý, Thao tác';
const TT = 'Đã công khai kết quả';
const SUA_TC = {
  [HS]: [
    {
      id: 'INT03_001',
      ten: 'Mở danh sách — tiêu đề Danh sách hồ sơ, Chế độ xem mặc định Đang xử lý',
      mongDoi: '2. Tiêu đề màn là Danh sách hồ sơ. Menu Hồ sơ kiến nghị được làm nổi (màu khác các mục menu còn lại).\n3. Ô Chế độ xem đang hiện Đang xử lý.\n4. Bảng có dòng, hoặc có câu trống tiếng Việt. Không hiện placeholder «—» của lúc chưa tải. Không có stack trace.',
    },
    {
      id: 'INT03_016',
      buoc: '1. Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n2. Đọc nhãn: Chế độ xem, Từ khóa, Đối tượng, Trạng thái, Lĩnh vực, Cấp thụ lý, Đơn vị xử lý, Khoảng thời gian, Chỉ hồ sơ quá hạn\n3. Đọc tiêu đề cột',
      mongDoi: `2. Đủ các nhãn trên, tiếng Việt có dấu, không lỗi chính tả.\n3. Cột có: ${COT}.`,
    },
    {
      id: 'INT03_162',
      ten: 'Đủ cột và đúng thứ tự theo giao diện hiện tại',
      testData: 'Tám cột theo giao diện UAT 07/10/2026 (QA chốt UI hiện tại là đúng)',
      mongDoi: `2. Đúng thứ tự: ${COT}.`,
    },
    { id: 'INT03_052', mongDoi: `3. Có đủ ${NHAN.length} nhãn: ${NHAN.join(', ')}. Không trùng nhãn.` },
    { id: 'INT03_055', testData: TT, buoc: `1. Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n2. Mở ô Trạng thái\n3. Chọn ${TT}`, mongDoi: `3. Ô Trạng thái hiện ${TT}. Danh sách đóng.` },
    { id: 'INT03_056', testData: TT, buoc: `1. Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n2. Chọn ${TT} ở ô Trạng thái\n3. Áp dụng lọc\n4. Đọc trang 1 và trang cuối`, mongDoi: `3. Ô vẫn hiện ${TT}. Mọi dòng có nhãn trạng thái ${TT}.` },
    { id: 'INT03_067', testData: TT, buoc: `1. Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n2. Chọn ${TT}\n3. Áp dụng lọc\n4. Đọc lại ô Trạng thái`, mongDoi: '3. Ô Trạng thái vẫn hiện giá trị đã chọn.' },
    { id: 'INT03_077', buoc: '1. Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n2. Mở ô Lĩnh vực\n3. Tìm mục có tên dài nhất bị cắt\n4. Rê chuột lên mục đó', mongDoi: '4. Tên dài bị cắt bằng dấu ba chấm thì rê chuột phải hiện tooltip đủ tên (QA chốt 07/10/2026).' },
    { id: 'INT03_111', buoc: '1. Mở https://ubmattran-caobang.ddns.net/admin/Petitions\n2. Mở ô Đơn vị xử lý\n3. Tìm mục có tên dài nhất bị cắt\n4. Rê chuột lên mục đó', mongDoi: '4. Tên dài bị cắt bằng dấu ba chấm thì rê chuột phải hiện tooltip đủ tên (QA chốt 07/10/2026).' },
  ].map((r) => ({ tienQuyet: TIEN_QUYET, ...r })),
  [CT]: [
    {
      id: 'INT04_020',
      ten: 'Đính kèm thêm file — file cũ vẫn còn',
      buoc: '1. Đính kèm file thứ nhất và lưu\n2. Đính kèm thêm file thứ hai và lưu\n3. Mở lại chi tiết',
      mongDoi: '3. Thấy cả tên file thứ nhất và file thứ hai ở khối file của hồ sơ này. Cho đính kèm nhiều file, file cũ không bị thay (QA chốt 07/10/2026).',
    },
  ],
};

async function suaLocal(map, cot) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  for (const [tab, rows] of Object.entries(map)) {
    const ws = wb.getWorksheet(tab);
    if (!ws) { console.log('xlsx không có tab', tab); continue; }
    const byId = new Map(rows.map((r) => [r.id, r]));
    let n = 0;
    ws.eachRow((row) => {
      const r = byId.get(String(row.getCell(1).value || '').trim());
      if (!r) return;
      for (const [k, c] of Object.entries(cot)) if (r[k] !== undefined) row.getCell(c).value = r[k];
      n++;
    });
    console.log('local', tab, n, '/', rows.length);
  }
  await wb.xlsx.writeFile(XLSX);
}

if (process.argv.includes('--int014')) {
  const run = 'projects/MTTQ/results/hoso/202610071544-d23';
  const tt = JSON.parse(fs.readFileSync(path.resolve(here, '../../../..', run, 'ket-qua.json'), 'utf8')).thongTin.find((s) => s.startsWith('INT03_014'));
  if (!tt) throw new Error('Không thấy số liệu INT03_014 trong ' + run);
  const row = {
    id: 'INT03_014',
    tienQuyet: TIEN_QUYET,
    testData: 'Năm thẻ: Tổng hồ sơ, Mới tiếp nhận, Đang xử lý, Đã phản hồi/giải quyết, Quá hạn. Thẻ đếm trong chế độ xem đang chọn. Nhóm trạng thái QA chốt 07/10/2026 (D-23): Mới tiếp nhận = NEW; Đang xử lý = CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, WAITING_EVALUATION, CENTRAL_FOLLOWING; Đã phản hồi/giải quyết = PUBLIC_DONE, PUBLISHED; CANCELLED không vào thẻ nào',
    buoc: '1. Giữ Chế độ xem = Đang xử lý, ghi số trên từng thẻ và tổng dòng của danh sách\n2. Lọc lần lượt từng trạng thái, ghi tổng dòng\n3. Cộng tổng dòng theo nhóm trạng thái của từng thẻ',
    mongDoi: '1. Số thẻ Tổng hồ sơ bằng tổng dòng của danh sách ở chế độ xem đang chọn. Số thẻ Quá hạn là số không âm.\n3. Mỗi thẻ Mới tiếp nhận, Đang xử lý, Đã phản hồi/giải quyết bằng tổng dòng của các trạng thái thuộc nhóm của thẻ đó. Hồ sơ Đã hủy tiếp nhận chỉ tính vào Tổng.',
  };
  console.log('suaNoiDung', (await ghiSheet('suaNoiDung', { chucNang: HS, rows: [row] })).daGhi);
  await suaLocal({ [HS]: [row] }, { tienQuyet: 5, testData: 6, buoc: 7, mongDoi: 8 });
  const bangChung = tt.replace(/^INT03_014 \(không chấm, chờ QA\): /, '').replace(/ · AWAITING_EVALUATION[^·]*/, '') + ` · QA chốt cách gộp hiện tại là đúng 07/10/2026 (D-23) · ${run}`;
  await ghiSheet('ghiKetQua', { chucNang: HS, id: 'INT03_014', trangThai: 'Passed', moiTruong: 'https://ubmattran-caobang.ddns.net', taiKhoan: 'admin', bangChung, ghiChu: 'D-23' });
  await suaLocal({ [HS]: [{ id: 'INT03_014', st: 'Passed', tt: '' }] }, { st: 11, tt: 12 });
  console.log('INT03_014 Passed |', bangChung);
  console.log('sau', JSON.stringify((await ghiSheet('xemSheet', { chucNang: HS })).dem));
  process.exit(0);
}

if (process.argv.includes('--sua-tc')) {
  for (const [tab, rows] of Object.entries(SUA_TC)) console.log('suaNoiDung', tab, (await ghiSheet('suaNoiDung', { chucNang: tab, rows })).daGhi);
  await suaLocal(SUA_TC, { ten: 3, tienQuyet: 5, testData: 6, buoc: 7, mongDoi: 8 });
  process.exit(0);
}

for (const tab of [HS, CT]) {
  const m = await ghiSheet('xemSheet', { chucNang: tab });
  if (m.meta.statusCol !== 11 || m.meta.idCol !== 1) throw new Error('Cột lệch ' + tab + ' ' + JSON.stringify(m.meta));
  console.log('trước', tab, JSON.stringify(m.dem));
}
for (const r of PASSED) console.log(r.id, '→ Passed |', r.bangChung);
for (const r of SKIPPED) console.log(r.id, '→ Skipped');
if (!ghi) process.exit(0);

for (const r of PASSED) {
  await ghiSheet('ghiKetQua', { chucNang: r.tab, id: r.id, trangThai: 'Passed', moiTruong: 'https://ubmattran-caobang.ddns.net', taiKhoan: 'QA (quyết định 07/10)', bangChung: r.bangChung, ghiChu: 'D-23' });
  console.log('sheet', r.id, 'Passed');
}
const v = await ghiSheet('themGiaTriTrangThai', { chucNang: HS, giaTri: 'Skipped', thu: false });
console.log('dropdown', v.truoc.join('/'), '→', v.sau.join('/'));
const res = await ghiSheet('ghiTheoKhoa', { chucNang: HS, cotKhoa: 1, thu: false, rows: SKIPPED.map((r) => ({ khoa: r.id, giaTri: { 11: 'Skipped', 12: r.ly } })) });
console.log('Skipped khớp', res.khop, '/', SKIPPED.length);
for (const tab of [HS, CT]) console.log('sau', tab, JSON.stringify((await ghiSheet('xemSheet', { chucNang: tab })).dem));

const local = {
  [HS]: [...PASSED.filter((r) => r.tab === HS).map((r) => ({ id: r.id, st: 'Passed', tt: '' })), ...SKIPPED.map((r) => ({ id: r.id, st: 'Skipped', tt: r.ly }))],
  [CT]: PASSED.filter((r) => r.tab === CT).map((r) => ({ id: r.id, st: 'Passed', tt: '' })),
};
await suaLocal(local, { st: 11, tt: 12 });
