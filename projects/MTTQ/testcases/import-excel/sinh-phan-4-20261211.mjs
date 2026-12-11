import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const OUT = 'projects/MTTQ/testcases/import-excel/testdata-20261211';
fs.mkdirSync(OUT, { recursive: true });

const tpl = XLSX.readFile('projects/MTTQ/testcases/import-excel/_live/mau-import-prod-20261211.xlsx');
const header = XLSX.utils.sheet_to_json(tpl.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
const dm = XLSX.utils.sheet_to_json(tpl.Sheets.DanhMuc, { header: 1, defval: '' });
const col = (c) => dm.slice(1).map((r) => r[c]).filter(Boolean);
const catalogs = {
  linhVuc: col(0),
  xa: col(3),
  nguon: col(6),
  tinhTrang: col(9),
  donVi: col(12),
};

const BASE = {
  A: '1', B: 'QA-AUTOTEST Nguyễn Văn A', C: '0912345678', D: 'vana@email.com',
  E: 'Xóm 3, Phường Thục Phán', F: 'Công nhân', G: 'Tiếp xúc cử tri (TXCT)', H: '',
  I: '2026-04-10', J: 'Ủy ban MTTQ Việt Nam Phường Thục Phán', K: 'LV00 - Chưa phân loại',
  L: 'QA-AUTOTEST Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123.',
  M: 'Cấp sổ đỏ trong 30 ngày', N: '', O: '', P: '', Q: 'Không', R: '',
  S: 'Mới tiếp nhận', T: '', U: '',
};
const KEYS = 'ABCDEFGHIJKLMNOPQRSTU'.split('');

function rowOf(over = {}) {
  const r = { ...BASE, ...over };
  return KEYS.map((k) => r[k] ?? '');
}
function blank() { return KEYS.map(() => ''); }

function writeXlsx(name, rows, opts = {}) {
  const wb = XLSX.utils.book_new();
  const aoa = opts.noHeader ? rows : [opts.header || header, ...rows];
  if (opts.prefixRows) aoa.unshift(...opts.prefixRows);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  XLSX.utils.book_append_sheet(wb, ws, opts.sheetName || 'HoSo_Import');
  if (opts.extraSheet) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Ghi chú'], ['QA-AUTOTEST']]), opts.extraSheet);
  XLSX.writeFile(wb, path.join(OUT, name));
}

const files = [];
function note(name, purpose, rowsDesc, tcs) {
  files.push({ name, purpose, rowsDesc, tcs });
}

writeXlsx('HoSo_Import_Valid_1row.xlsx', [rowOf()]);
note('HoSo_Import_Valid_1row.xlsx', 'Dòng hợp lệ nền', 'Dòng 2 là dòng nền. Các cột theo BASE, L bắt đầu bằng QA-AUTOTEST.', ['TC dùng dòng nền hợp lệ, gồm TC_IMP_700']);

writeXlsx('HoSo_Import_Valid_5status.xlsx', [
  rowOf({ L: 'QA-AUTOTEST Hạnh phúc mới tiếp nhận', S: 'Mới tiếp nhận' }),
  rowOf({ A: '2', F: 'Công nhân;Phụ nữ', G: 'Công dân gửi trực tiếp', H: 'TXCT phiên 15/05/2026', I: '2026-05-15', K: 'LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới', L: 'QA-AUTOTEST Khu vực gần nhà máy có mùi hôi nặng ảnh hưởng sức khỏe người dân.', M: '', Q: 'Không', R: 'Cần phối hợp Sở TN&MT', S: 'Đang xử lý tại xã/phường', U: 'Sở Nông nghiệp và Môi trường' }),
  rowOf({ A: '3', F: 'Công nhân;Phụ nữ', L: 'QA-AUTOTEST Đã giải quyết tại xã', N: 'HĐND xã đã xem xét và đề nghị UBND cấp GCN.', O: 'QĐ số 12/2026', P: '2026-05-10', Q: 'Có', S: 'Đã giải quyết tại xã/phường' }),
  rowOf({ A: '4', L: 'QA-AUTOTEST Hồ sơ MTTQ tỉnh tiếp nhận', S: 'MTTQ tỉnh tiếp nhận' }),
  rowOf({ A: '5', F: 'Công nhân;Phụ nữ', H: 'TXCT phiên 20/05/2026', I: '2026-05-20', M: 'Bồi thường đầy đủ', L: 'QA-AUTOTEST Đề nghị xem xét mức hỗ trợ thiệt hại do thiên tai năm 2025.', R: 'Phức tạp, cần cấp tỉnh xử lý', S: 'Đã nộp lên HĐND tỉnh' }),
]);
note('HoSo_Import_Valid_5status.xlsx', 'Năm tình trạng có dòng mẫu đã sửa cho khớp danh mục', 'Dòng 2–6, mỗi dòng một tình trạng. Xem bảng dòng trong file mô tả.', ['TC_IMP_700', 'TC_IMP_701', 'TC_IMP_702', 'TC_IMP_703', 'TC_IMP_704']);

writeXlsx('HoSo_Import_Valid_3status.xlsx', [
  rowOf({ F: 'Nông dân', G: 'Công dân gửi trực tiếp', I: '2026-05-25', J: '', K: 'LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới', L: 'QA-AUTOTEST Đề nghị xem xét chính sách hỗ trợ doanh nghiệp vừa và nhỏ trên địa bàn tỉnh.', M: '', R: 'Hồ sơ cấp tỉnh', S: 'Đã trình UBND tỉnh', U: 'Sở Tài chính' }),
  rowOf({ A: '2', F: 'Người cao tuổi;Cựu chiến binh', I: '2026-06-01', J: '', L: 'QA-AUTOTEST Kiến nghị về quy hoạch sử dụng đất vùng biên giới tại xã Quảng Hưng.', M: '', R: 'Giao đa ngành', S: 'Đã giao sở/ngành', T: 'Sở Xây dựng', U: 'Sở Nông nghiệp và Môi trường; Sở Nội vụ' }),
  rowOf({ A: '3', L: 'QA-AUTOTEST Hồ sơ đã trình trung ương', S: 'Đã trình trung ương' }),
]);
note('HoSo_Import_Valid_3status.xlsx', 'Ba tình trạng còn lại', 'Dòng 2 Đã trình UBND tỉnh; dòng 3 Đã giao sở/ngành; dòng 4 Đã trình trung ương.', ['TC_IMP_705', 'TC_IMP_706', 'TC_IMP_707']);

for (const [colName, file] of [['F', 'Missing_F'], ['G', 'Missing_G'], ['I', 'Missing_I'], ['K', 'Missing_K'], ['L', 'Missing_L'], ['S', 'Missing_S']]) {
  writeXlsx(`HoSo_Import_${file}.xlsx`, [rowOf({ [colName]: '', L: colName === 'L' ? '' : `QA-AUTOTEST Thiếu ${colName}` })]);
  note(`HoSo_Import_${file}.xlsx`, `Bỏ trống cột bắt buộc ${colName}`, `Dòng 2 theo dòng nền, cột ${colName} để trống.`, [`Case bỏ trống cột ${colName}`]);
}

writeXlsx('HoSo_Import_MissingRequired.xlsx', [rowOf({ F: '', G: '', I: '', K: '', L: '', S: '' })]);
note('HoSo_Import_MissingRequired.xlsx', 'Bỏ trống cả sáu cột bắt buộc', 'Dòng 2: F, G, I, K, L, S trống. Các cột còn lại theo dòng nền.', ['Case bỏ trống cả sáu cột']);

writeXlsx('HoSo_Import_SpacesRequired.xlsx', [rowOf({ F: '   ', L: 'QA-AUTOTEST Chỉ dấu cách' })]);
note('HoSo_Import_SpacesRequired.xlsx', 'Cột bắt buộc chỉ có dấu cách', 'Dòng 2: F là ba dấu cách.', ['Case dấu cách cột F']);

writeXlsx('HoSo_Import_WrongHeader.xlsx', [rowOf()], { header: header.map((h, i) => (i === 1 ? 'Ten nguoi kien nghi' : h)) });
note('HoSo_Import_WrongHeader.xlsx', 'Header sai', 'Dòng 1 cột B là «Ten nguoi kien nghi». Dòng 2 là dòng nền.', ['Case header mất dấu']);

writeXlsx('HoSo_Import_HeaderOneSpace.xlsx', [rowOf()], { header: header.map((h) => (String(h).startsWith('Tình trạng import') ? 'Tình trạng import *' : h)) });
note('HoSo_Import_HeaderOneSpace.xlsx', 'Header S chỉ còn một dấu cách', 'Header S là «Tình trạng import *». Dòng 2 là dòng nền.', ['Case header S một dấu cách']);

writeXlsx('HoSo_Import_MissingColumnF.xlsx', [KEYS.filter((k) => k !== 'F').map((k) => BASE[k])], { header: header.filter((_, i) => i !== 5) });
note('HoSo_Import_MissingColumnF.xlsx', 'Thiếu cột F', 'Không có cột «Bạn thuộc đối tượng *».', ['Case xóa cột F', 'Case mẫu cũ thiếu cột F']);

writeXlsx('HoSo_Import_OnlyHeader.xlsx', []);
note('HoSo_Import_OnlyHeader.xlsx', 'Chỉ có header', 'Dòng 1 là header. Không có dòng dữ liệu.', ['Case chỉ có header']);

writeXlsx('HoSo_Import_NoHeader.xlsx', [rowOf()], { noHeader: true });
note('HoSo_Import_NoHeader.xlsx', 'Không có header', 'Dòng 1 là dữ liệu nền.', ['Case xóa cả header']);

writeXlsx('HoSo_Import_Blank_D_blank_D.xlsx', [
  rowOf({ L: 'QA-AUTOTEST Dòng 2' }),
  blank(),
  rowOf({ A: '2', B: 'QA-AUTOTEST Dòng 4', L: 'QA-AUTOTEST Nội dung dòng 4' }),
]);
note('HoSo_Import_Blank_D_blank_D.xlsx', 'Mẫu D _ D', 'Dòng 2 có dữ liệu hợp lệ. Dòng 3 trống hoàn toàn. Dòng 4 có dữ liệu hợp lệ, B=QA-AUTOTEST Dòng 4.', ['Case P2.1']);

writeXlsx('HoSo_Import_Blank_start.xlsx', [
  blank(),
  rowOf({ L: 'QA-AUTOTEST Dòng 3' }),
  blank(),
  rowOf({ A: '2', B: 'QA-AUTOTEST Dòng 5', L: 'QA-AUTOTEST Nội dung dòng 5' }),
]);
note('HoSo_Import_Blank_start.xlsx', 'Mẫu _ D _ D _', 'Dòng 2 trống. Dòng 3 hợp lệ. Dòng 4 trống. Dòng 5 hợp lệ.', ['Case P2.2']);

writeXlsx('HoSo_Import_Blank_gap3.xlsx', [
  rowOf({ L: 'QA-AUTOTEST Dòng 2 gap' }),
  rowOf({ A: '2', L: 'QA-AUTOTEST Dòng 3 gap' }),
  blank(), blank(), blank(),
  rowOf({ A: '3', B: 'QA-AUTOTEST Dòng 7', L: 'QA-AUTOTEST Nội dung dòng 7' }),
]);
note('HoSo_Import_Blank_gap3.xlsx', 'Mẫu D D _ _ _ D', 'Dòng 2 và 3 hợp lệ. Dòng 4, 5, 6 trống. Dòng 7 hợp lệ.', ['Case P2.3']);

writeXlsx('HoSo_Import_Error_after_blank.xlsx', [
  rowOf({ L: 'QA-AUTOTEST Trước dòng trống' }),
  blank(),
  rowOf({ A: '2', K: '', L: 'QA-AUTOTEST Lỗi dòng 4' }),
]);
note('HoSo_Import_Error_after_blank.xlsx', 'Dòng lỗi sau dòng trống', 'Dòng 2 hợp lệ. Dòng 3 trống. Dòng 4 thiếu lĩnh vực.', ['Case D _ D báo dòng 4']);

writeXlsx('HoSo_Import_Mixed_valid_invalid.xlsx', [
  rowOf({ L: 'QA-AUTOTEST Hợp lệ lẫn lỗi' }),
  rowOf({ A: '2', G: '', L: 'QA-AUTOTEST Dòng lỗi lẫn' }),
]);
note('HoSo_Import_Mixed_valid_invalid.xlsx', 'Một dòng hợp lệ và một dòng lỗi', 'Dòng 2 hợp lệ. Dòng 3 thiếu nguồn hồ sơ.', ['Case import một phần']);

writeXlsx('HoSo_Import_AllInvalid.xlsx', [
  rowOf({ F: '', L: 'QA-AUTOTEST Lỗi 1' }),
  rowOf({ A: '2', K: '', L: 'QA-AUTOTEST Lỗi 2' }),
]);
note('HoSo_Import_AllInvalid.xlsx', 'Toàn dòng lỗi', 'Dòng 2 thiếu F. Dòng 3 thiếu K.', ['Case toàn bộ lỗi']);

writeXlsx('HoSo_Import_Trap_values.xlsx', [
  rowOf({ F: 'công nhân;phụ n', L: 'QA-AUTOTEST Bẫy phụ n' }),
  rowOf({ A: '2', F: 'công nhân;phụ nữ', L: 'QA-AUTOTEST Bẫy viết thường' }),
  rowOf({ A: '3', F: 'nông dân', L: 'QA-AUTOTEST Bẫy nông dân' }),
  rowOf({ A: '4', F: 'Người cao tuổi;cựu chiến binh', L: 'QA-AUTOTEST Bẫy cựu chiến binh' }),
  rowOf({ A: '5', J: 'HĐND Phường Thục Phán', L: 'QA-AUTOTEST Bẫy HĐND' }),
  rowOf({ A: '6', U: 'Sở Tài nguyên và Môi trường Cao Bằng', L: 'QA-AUTOTEST Bẫy tài nguyên' }),
  rowOf({ A: '7', T: 'Sở Tài chính Cao Bằng', S: 'Đã giao sở/ngành', L: 'QA-AUTOTEST Bẫy tài chính' }),
  rowOf({ A: '8', K: 'CHƯA PHÂN LOẠI', L: 'QA-AUTOTEST Bẫy lĩnh vực hoa' }),
  rowOf({ A: '9', K: 'SẢN XUẤT NÔNG, LÂM NGHIỆP VÀ XÂY DỰNG NÔNG THÔN MỚI', L: 'QA-AUTOTEST Bẫy lĩnh vực LV01' }),
  rowOf({ A: '10', K: 'a - a', L: 'QA-AUTOTEST Bẫy a - a' }),
  rowOf({ A: '11', K: 'aaa - aaa', L: 'QA-AUTOTEST Bẫy aaa - aaa' }),
]);
note('HoSo_Import_Trap_values.xlsx', 'Giá trị bẫy 1, 2, 3', 'Dòng 2 đến dòng 12, mỗi dòng một giá trị bẫy. Khi chạy từng case, dùng file một dòng tương ứng nếu cần tách kết quả.', ['Case bẫy 1', 'Case bẫy 2', 'Case bẫy 3']);

writeXlsx('HoSo_Import_Catalog_nguon.xlsx', catalogs.nguon.map((v, i) => rowOf({ A: String(i + 1), G: v, L: `QA-AUTOTEST Nguồn ${i + 1}` })));
note('HoSo_Import_Catalog_nguon.xlsx', 'Đủ 5 nguồn', 'Mỗi dòng một nguồn hợp lệ.', ['Case nguồn hợp lệ']);

writeXlsx('HoSo_Import_Catalog_doituong.xlsx', catalogs.linhVuc.length ? col(17).map((v, i) => rowOf({ A: String(i + 1), F: v, L: `QA-AUTOTEST Đối tượng ${i + 1}` })) : []);
note('HoSo_Import_Catalog_doituong.xlsx', 'Đủ 9 đối tượng', 'Mỗi dòng một đối tượng hợp lệ.', ['Case đối tượng hợp lệ']);

writeXlsx('HoSo_Import_Catalog_linhvuc.xlsx', catalogs.linhVuc.map((v, i) => rowOf({ A: String(i + 1), K: v, L: `QA-AUTOTEST Lĩnh vực ${i + 1}` })));
note('HoSo_Import_Catalog_linhvuc.xlsx', 'Đủ lĩnh vực LV00–LV16', 'Mỗi dòng một chuỗi lĩnh vực đầy đủ.', ['Case lĩnh vực hợp lệ', 'Case LV04', 'Case LV14']);

writeXlsx('HoSo_Import_Catalog_xa.xlsx', catalogs.xa.map((v, i) => rowOf({ A: String(i + 1), J: v, L: `QA-AUTOTEST Xã ${i + 1}` })));
note('HoSo_Import_Catalog_xa.xlsx', 'Đủ 56 xã/phường', 'Mỗi dòng một xã/phường hợp lệ.', ['Case xã/phường hợp lệ']);

writeXlsx('HoSo_Import_Catalog_donvi.xlsx', catalogs.donVi.map((v, i) => rowOf({ A: String(i + 1), S: 'Đã giao sở/ngành', T: v, L: `QA-AUTOTEST Đơn vị ${i + 1}` })));
note('HoSo_Import_Catalog_donvi.xlsx', 'Đủ 189 đơn vị xử lý chính', 'Mỗi dòng một đơn vị, tình trạng Đã giao sở/ngành.', ['Case đơn vị xử lý chính hợp lệ']);

writeXlsx('HoSo_Import_Catalog_tinhtrang.xlsx', catalogs.tinhTrang.map((v, i) => rowOf({
  A: String(i + 1), S: v, L: `QA-AUTOTEST Tình trạng ${i + 1}`,
  ...(v === 'Đã giải quyết tại xã/phường' ? { N: 'HĐND xã đã xem xét.', O: 'QĐ số 12/2026', P: '2026-05-10', Q: 'Có' } : {}),
  ...(v === 'Đã giao sở/ngành' ? { T: 'Sở Xây dựng', U: 'Sở Nội vụ' } : {}),
})));
note('HoSo_Import_Catalog_tinhtrang.xlsx', 'Đủ 8 tình trạng', 'Mỗi dòng một tình trạng.', ['Case tình trạng hợp lệ']);

function many(n, prefix) {
  return Array.from({ length: n }, (_, i) => rowOf({ A: String(i + 1), B: `QA-AUTOTEST Người ${n}`, L: `${prefix} ${i + 1}` }));
}
for (const n of [1, 2, 10, 100, 999, 1000, 1001, 2000]) {
  writeXlsx(`HoSo_Import_${n}rows.xlsx`, many(n, `QA-AUTOTEST Quy mô ${n} dòng`));
  note(`HoSo_Import_${n}rows.xlsx`, `File ${n} dòng hợp lệ`, `Dòng 2 đến dòng ${n + 1} là dòng nền, nội dung QA-AUTOTEST Quy mô ${n} dòng kèm số thứ tự.`, [`Case ${n} dòng`]);
}

const far = [];
far.push(rowOf({ L: 'QA-AUTOTEST Dòng 2 mốc xa' }));
for (let i = 0; i < 597; i++) far.push(blank());
far.push(rowOf({ L: 'QA-AUTOTEST Dòng 600' }));
while (far.length < 999) far.push(blank());
far.push(rowOf({ L: 'QA-AUTOTEST Dòng 1001' }));
writeXlsx('HoSo_Import_Data_row600_row1001.xlsx', far);
note('HoSo_Import_Data_row600_row1001.xlsx', 'Dữ liệu ở dòng 2, 600 và 1001', 'Dòng 2, 600, 1001 có dữ liệu. Các dòng giữa để trống.', ['Case dữ liệu dòng 600 và 1001']);

for (const row of [1001, 1002, 5000]) {
  const rows = [];
  while (rows.length < row - 2) rows.push(blank());
  rows.push(rowOf({ L: `QA-AUTOTEST Chỉ dòng ${row}` }));
  writeXlsx(`HoSo_Import_Only_row_${row}.xlsx`, rows);
  note(`HoSo_Import_Only_row_${row}.xlsx`, `Chỉ có dữ liệu ở dòng ${row}`, `Các dòng trước dòng ${row} trống. Dòng ${row} là dòng nền.`, [`Case chỉ dòng ${row}`]);
}

writeXlsx('HoSo_Import_Date_invalid.xlsx', [rowOf({ I: '31/04/2026', L: 'QA-AUTOTEST Ngày 31/04/2026' })]);
note('HoSo_Import_Date_invalid.xlsx', 'Ngày không tồn tại', 'Dòng 2: I=31/04/2026.', ['Case ngày 31/04/2026']);

writeXlsx('HoSo_Import_Date_DMY.xlsx', [rowOf({ I: '10/04/2026', L: 'QA-AUTOTEST Ngày DD/MM/YYYY' })]);
note('HoSo_Import_Date_DMY.xlsx', 'Ngày DD/MM/YYYY', 'Dòng 2: I=10/04/2026.', ['Case DD/MM/YYYY']);

writeXlsx('HoSo_Import_Date_ambiguous.xlsx', [rowOf({ I: '03/04/2026', L: 'QA-AUTOTEST Ngày mơ hồ' })]);
note('HoSo_Import_Date_ambiguous.xlsx', 'Ngày mơ hồ', 'Dòng 2: I=03/04/2026.', ['Case 03/04/2026']);

writeXlsx('HoSo_Import_FormulaText.xlsx', [rowOf({ L: '=1+1' })]);
note('HoSo_Import_FormulaText.xlsx', 'Nội dung bắt đầu bằng dấu bằng', 'Dòng 2: L được ghi là chuỗi =1+1. Khi mở bằng Excel, kiểm tra ô vẫn là chuỗi trước khi upload.', ['Case công thức']);

writeXlsx('HoSo_Import_XSS.xlsx', [rowOf({ L: 'QA-AUTOTEST <script>alert(1)</script>' })]);
note('HoSo_Import_XSS.xlsx', 'Nội dung script', 'Dòng 2: L=QA-AUTOTEST <script>alert(1)</script>.', ['Case script']);

writeXlsx('HoSo_Import_PhoneLostZero.xlsx', [rowOf({ C: 912345678, L: 'QA-AUTOTEST Mất số 0' })]);
note('HoSo_Import_PhoneLostZero.xlsx', 'Điện thoại mất số 0 đầu', 'Dòng 2: C là số 912345678.', ['Case mất số 0']);

writeXlsx('HoSo_Import_MultiValue.xlsx', [rowOf({ F: 'Công nhân;Phụ nữ', U: 'Sở Nội vụ; Sở Tài chính', L: 'QA-AUTOTEST Đa giá trị' })]);
note('HoSo_Import_MultiValue.xlsx', 'Đa giá trị hợp lệ', 'Dòng 2: F=Công nhân;Phụ nữ. U=Sở Nội vụ; Sở Tài chính.', ['Case dấu chấm phẩy']);

writeXlsx('HoSo_Import_FakeCatalog.xlsx', [rowOf({ K: 'QA-AUTOTEST Lĩnh vực giả', L: 'QA-AUTOTEST Danh mục giả' })]);
note('HoSo_Import_FakeCatalog.xlsx', 'Giá trị giả', 'Dòng 2: K=QA-AUTOTEST Lĩnh vực giả. Sheet DanhMuc của file chạy case này cần được thêm giá trị giả trước khi upload.', ['Case giá trị giả']);

writeXlsx('HoSo_Import_OtherUnit.xlsx', [rowOf({ J: 'Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao', L: 'QA-AUTOTEST Khác phường' })]);
note('HoSo_Import_OtherUnit.xlsx', 'Hồ sơ phường khác', 'Dòng 2: J=Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao.', ['Case quyền theo đơn vị']);

writeXlsx('HoSo_Import_FullColumns.xlsx', [rowOf({
  F: 'Công nhân;Phụ nữ', H: 'Ghi chú nguồn đối chiếu', M: 'Đề xuất đối chiếu',
  R: 'Ghi chú nội bộ đối chiếu', T: 'Sở Nội vụ', U: 'Sở Tài chính', L: 'QA-AUTOTEST Đối chiếu đủ cột',
})]);
note('HoSo_Import_FullColumns.xlsx', 'Đủ cột có giá trị', 'Dòng 2 điền các cột đối chiếu, gồm T=Sở Nội vụ và U=Sở Tài chính.', ['Case đối chiếu 21 cột']);

fs.writeFileSync(path.join(OUT, 'QA-AUTOTEST-0byte.xlsx'), '');
note('QA-AUTOTEST-0byte.xlsx', 'File 0 byte', 'File rỗng, 0 byte, đuôi .xlsx.', ['Case file 0 byte']);

fs.writeFileSync(path.join(OUT, 'QA-AUTOTEST-import.csv'), 'STT,Tên người kiến nghị\n1,QA-AUTOTEST Nguyễn Văn A\n');
note('QA-AUTOTEST-import.csv', 'File CSV', 'CSV có header ngắn và một dòng.', ['Case từ chối CSV']);

fs.writeFileSync(path.join(OUT, 'QA-AUTOTEST-import.txt'), 'QA-AUTOTEST không phải workbook\n');
note('QA-AUTOTEST-import.txt', 'File TXT', 'Nội dung văn bản.', ['Case từ chối TXT']);

const zipLike = Buffer.from('PK\u0003\u0004not-a-real-xlsx');
fs.writeFileSync(path.join(OUT, 'QA-AUTOTEST-zip.xlsx'), zipLike);
note('QA-AUTOTEST-zip.xlsx', 'File không phải workbook', 'Nội dung không phải workbook hợp lệ, đuôi .xlsx.', ['Case zip đổi đuôi', 'Case cắt cụt']);

const cases = JSON.parse(fs.readFileSync('projects/MTTQ/testcases/import-excel/phan-3-testcase-20261211.json', 'utf8'));
function pick(c) {
  const t = `${c.kb} ${c.title} ${c.data}`;
  if (c.kb.startsWith('KB_IMP_A')) return 'mau-import-prod-20261211.xlsx';
  if (t.includes('0 byte') || t.includes('0byte')) return 'QA-AUTOTEST-0byte.xlsx';
  if (t.includes('.csv') || t.includes('CSV')) return 'QA-AUTOTEST-import.csv';
  if (t.includes('.txt') || t.includes('TXT')) return 'QA-AUTOTEST-import.txt';
  if (c.kb === 'KB_IMP_C01' || c.title.startsWith('Bỏ trống cột')) {
    const m = c.title.match(/cột ([FGIKLS])/);
    if (m) return `HoSo_Import_Missing_${m[1]}.xlsx`;
  }
  if (c.title.includes('cả sáu')) return 'HoSo_Import_MissingRequired.xlsx';
  if (c.title.includes('dấu cách') && c.kb === 'KB_IMP_C04') return 'HoSo_Import_SpacesRequired.xlsx';
  if (c.title.includes('chỉ có header') || c.title.includes('Chỉ có header')) return 'HoSo_Import_OnlyHeader.xlsx';
  if (c.title.includes('xóa cả header') || c.title.includes('Không có header')) return 'HoSo_Import_NoHeader.xlsx';
  if (c.title.includes('cột F') && c.title.includes('Xóa')) return 'HoSo_Import_MissingColumnF.xlsx';
  if (c.title.includes('P2.1') || c.note.includes('P2.1')) return 'HoSo_Import_Blank_D_blank_D.xlsx';
  if (c.note.includes('P2.2')) return 'HoSo_Import_Blank_start.xlsx';
  if (c.note.includes('P2.3')) return 'HoSo_Import_Blank_gap3.xlsx';
  if (c.title.includes('dòng 4') && c.title.includes('trống')) return 'HoSo_Import_Error_after_blank.xlsx';
  if (c.title.includes('lẫn dòng')) return 'HoSo_Import_Mixed_valid_invalid.xlsx';
  if (c.title.includes('toàn dòng lỗi') || c.title.includes('Toàn dòng lỗi')) return 'HoSo_Import_AllInvalid.xlsx';
  if (c.title.includes('Bẫy') || c.title.includes('a - a') || c.title.includes('CHƯA PHÂN LOẠI')) return 'HoSo_Import_Trap_values.xlsx';
  if (c.title.startsWith('Nguồn hợp lệ')) return 'HoSo_Import_Catalog_nguon.xlsx';
  if (c.title.startsWith('Đối tượng hợp lệ')) return 'HoSo_Import_Catalog_doituong.xlsx';
  if (c.title.startsWith('Lĩnh vực hợp lệ')) return 'HoSo_Import_Catalog_linhvuc.xlsx';
  if (c.title.startsWith('Xã/phường hợp lệ')) return 'HoSo_Import_Catalog_xa.xlsx';
  if (c.title.startsWith('Đơn vị xử lý chính hợp lệ')) return 'HoSo_Import_Catalog_donvi.xlsx';
  if (c.title.startsWith('Tình trạng hợp lệ')) return 'HoSo_Import_Catalog_tinhtrang.xlsx';
  if (c.title.includes('Luồng thành công tình trạng Mới') || c.title.includes('Đang xử lý') || c.title.includes('Đã giải quyết') || c.title.includes('MTTQ tỉnh') || c.title.includes('HĐND tỉnh')) return 'HoSo_Import_Valid_5status.xlsx';
  if (c.title.includes('UBND tỉnh') || c.title.includes('giao sở') || c.title.includes('trung ương')) return 'HoSo_Import_Valid_3status.xlsx';
  const rows = c.title.match(/File (\d+) dòng/) || c.title.match(/(\d+) dòng hợp lệ/);
  if (rows && fs.existsSync(path.join(OUT, `HoSo_Import_${rows[1]}rows.xlsx`))) return `HoSo_Import_${rows[1]}rows.xlsx`;
  if (c.title.includes('31/04/2026')) return 'HoSo_Import_Date_invalid.xlsx';
  if (c.title.includes('DD/MM/YYYY')) return 'HoSo_Import_Date_DMY.xlsx';
  if (c.title.includes('03/04/2026')) return 'HoSo_Import_Date_ambiguous.xlsx';
  if (c.title.includes('script')) return 'HoSo_Import_XSS.xlsx';
  if (c.title.includes('mất số 0') || c.title.includes('Mất số 0')) return 'HoSo_Import_PhoneLostZero.xlsx';
  if (c.title.includes('Đối chiếu đủ')) return 'HoSo_Import_FullColumns.xlsx';
  if (c.title.includes('phường khác')) return 'HoSo_Import_OtherUnit.xlsx';
  if (c.title.includes('giá trị giả') || c.title.includes('Giá trị giả')) return 'HoSo_Import_FakeCatalog.xlsx';
  if (c.kb.startsWith('KB_IMP_L') && c.title.includes('1001')) return 'HoSo_Import_1001rows.xlsx';
  if (c.kb.startsWith('KB_IMP_L') && c.title.includes('1000')) return 'HoSo_Import_1000rows.xlsx';
  return 'HoSo_Import_Valid_1row.xlsx';
}

const mapping = cases.map((c) => ({ id: c.id, title: c.title, file: pick(c) }));
fs.writeFileSync(path.join(OUT, 'mapping.json'), JSON.stringify(mapping, null, 2));

const md = [];
md.push('# PHẦN 4 – Bộ dữ liệu test import Excel');
md.push('');
md.push('File nằm trong `projects/MTTQ/testcases/import-excel/testdata-20261211/`.');
md.push('');
md.push('Dòng nền, dùng khi mô tả ghi «theo dòng nền»:');
md.push('');
md.push('| Cột | Giá trị |');
md.push('|---|---|');
for (const k of KEYS) md.push(`| ${k} | ${BASE[k] === '' ? '(trống)' : BASE[k]} |`);
md.push('');
md.push('Case chỉ đổi một vài cột thì lấy dòng nền rồi sửa đúng các cột ghi trong testcase. Khi một case cần file riêng mà danh sách dưới đây chưa tách, tạo file từ dòng nền theo đúng dữ liệu của case đó trước khi chạy.');
md.push('');
for (const f of files) {
  md.push(`## ${f.name}`);
  md.push('');
  md.push(`Mục đích: ${f.purpose}.`);
  md.push('');
  md.push(f.rowsDesc);
  md.push('');
  const used = mapping.filter((m) => m.file === f.name).map((m) => m.id);
  md.push(`Testcase dùng file này: ${used.length ? used.join(', ') : f.tcs.join(', ')}.`);
  md.push('');
}
md.push('## Ánh xạ từng testcase');
md.push('');
md.push('| Mã TC | File |');
md.push('|---|---|');
for (const m of mapping) md.push(`| ${m.id} | ${m.file} |`);
md.push('');
md.push('File quy mô 5000, 10000 và 100000 dòng tạo cùng cách với file dòng hợp lệ: mỗi dòng theo dòng nền, cột L là `QA-AUTOTEST Quy mô N dòng` kèm số thứ tự. Chưa ghi sẵn vì chỉ dùng khi chạy case quy mô tương ứng.');
md.push('');
md.push('File quanh mốc dung lượng 200 MB tạo bằng cách thêm nội dung vào workbook cho đến đúng số byte của case. Chưa ghi sẵn vì đơn vị 200 MB chưa được chốt.');
fs.writeFileSync('projects/MTTQ/testcases/import-excel/phan-4-testdata-20261211.md', md.join('\n'));
console.log('files', files.length, 'mapped', mapping.length);
console.log(fs.readdirSync(OUT).length);
