import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MAU.xlsx');
const MAX_ROW = 2000;

const TC_HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế',
];
const TC_WIDTHS = [20, 18, 48, 10, 40, 35, 55, 55, 10, 18, 14, 55];

const FUNCTION_SHEET = 'Mẫu chức năng';
const BUG_SHEET = 'Bug tự phát hiện';
const EXTRA_SHEET = 'Case bổ sung';
const REPORT_SHEET = 'Report';
const OVERVIEW_SHEET = 'Tổng quan';
const GUIDE_SHEET = 'Hướng dẫn';

const BUG_HEADERS = [
  'Mã bug', 'Ngày phát hiện', 'Người phát hiện', 'Cách phát hiện', 'Màn hình / chức năng',
  'Môi trường (URL)', 'Tóm tắt', 'Bước tái hiện', 'Thực tế', 'Mong đợi',
  'Bằng chứng (link ảnh/video)', 'Mức độ (QA chọn)', 'QA xác nhận', 'Mã ADO',
  'Link Azure', 'Trạng thái', 'Ghi chú',
];
const BUG_WIDTHS = [12, 14, 16, 16, 24, 30, 40, 50, 40, 40, 30, 14, 16, 10, 50, 16, 30];

const EXTRA_HEADERS = ['Ngày thêm', 'Người thêm', 'Nguồn', ...TC_HEADERS];
const EXTRA_WIDTHS = [14, 16, 16, ...TC_WIDTHS];

const REPORT_HEADERS = [
  'Thời điểm chạy', 'Môi trường (URL)', 'Tài khoản (alias)', 'Chức năng (tên sheet)',
  'ID case', 'Trạng thái', 'Mã bug / Link Azure', 'Ghi chú',
];
const REPORT_WIDTHS = [20, 32, 18, 26, 16, 12, 40, 40];

const num = (f) => ({ t: 'n', v: 0, f });
const str = (f) => ({ t: 's', v: '', f });

function sheetOf(headers, widths) {
  const ws = XLSX.utils.aoa_to_sheet([headers]);
  ws['!cols'] = widths.map((wch) => ({ wch }));
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  return ws;
}

function overviewRow(row, name) {
  const q = `'${name}'`;
  const r = row;
  return [
    name,
    num(`COUNTIF(${q}!A2:A${MAX_ROW},"*_*")`),
    num(`COUNTIF(${q}!K2:K${MAX_ROW},"Passed")`),
    num(`COUNTIF(${q}!K2:K${MAX_ROW},"Failed")`),
    num(`COUNTIF(${q}!K2:K${MAX_ROW},"Blocked")`),
    num(`B${r}-C${r}-D${r}-E${r}`),
    num(`IF(B${r}=0,0,C${r}/B${r})`),
    str(`IF(COUNTIF(${REPORT_SHEET}!D2:D${MAX_ROW},A${r})=0,"",MAXIFS(${REPORT_SHEET}!A2:A${MAX_ROW},${REPORT_SHEET}!D2:D${MAX_ROW},A${r}))`),
  ];
}

const overviewAoa = [
  ['Tổng quan test — cập nhật tự động từ các sheet chức năng và sheet Report'],
  [],
  ['Chức năng (tên sheet)', 'Số case', 'Passed', 'Failed', 'Blocked', 'Chưa chạy', 'Tỉ lệ Passed', 'Lần chạy cuối'],
  overviewRow(4, FUNCTION_SHEET),
  [],
  ['Thêm chức năng mới: thêm một sheet cùng format, rồi chép dòng 4 xuống và đổi tên sheet ở cột A và trong công thức.'],
  [],
  ['Bug tự phát hiện (monkey / free test)'],
  ['Tổng số bug', num(`COUNTA('${BUG_SHEET}'!A2:A${MAX_ROW})`)],
  ['Chờ QA xác nhận', num(`COUNTIF('${BUG_SHEET}'!M2:M${MAX_ROW},"Chờ")`)],
  ['Đã có link Azure', num(`COUNTA('${BUG_SHEET}'!O2:O${MAX_ROW})`)],
  [],
  ['Case bổ sung trong lúc free test', num(`COUNTA('${EXTRA_SHEET}'!D2:D${MAX_ROW})`)],
];
const wsOverview = XLSX.utils.aoa_to_sheet(overviewAoa);
wsOverview['!cols'] = [34, 12, 10, 10, 10, 12, 14, 20].map((wch) => ({ wch }));

const guideAoa = [
  ['Hướng dẫn dùng workbook'],
  [],
  ['Việc', 'Làm thế nào'],
  ['Chạy một case', 'Ghi Passed / Failed / Blocked / Not test vào cột «Kết quả Dev». Cột «Kết quả thực tế» chỉ điền khi Failed hoặc Blocked, một câu dễ hiểu. Passed và Not test để trống cột đó. Thêm một dòng vào sheet Report. Passed phải có bằng chứng; không có thì ghi Blocked.'],
  ['Thêm chức năng mới', 'Tạo sheet mới cùng 12 cột, tên sheet là tên chức năng. Thêm một dòng ở Tổng quan. Công thức đếm trạng thái vẫn đọc cột K.'],
  ['Thêm case khi free test', 'Ghi vào sheet «Case bổ sung». Case nào được duyệt giữ lại thì chuyển sang sheet chức năng tương ứng.'],
  ['Ghi bug tự phát hiện', 'Ghi vào sheet «Bug tự phát hiện» ngay khi thấy. Cột «QA xác nhận» để Chờ. QA xác nhận xong mới log lên Azure.'],
  ['Gắn link Azure', 'Sau khi log, điền Mã ADO và dán link taskboard dạng /_sprints/taskboard/<team>/<sprint>?workitem=<mã> vào cột Link Azure.'],
  ['Mức độ bug', 'Do QA chọn: Cao, Trung bình, Thấp. Người phát hiện không tự gán.'],
  [],
  ['Danh sách giá trị cột', ''],
  ['Cách phát hiện', 'Monkey / Free test / Exploratory / Chạy case'],
  ['QA xác nhận', 'Chờ / Đã xác nhận / Không phải bug'],
  ['Trạng thái bug', 'Mới / Đã log Azure / Dev đang sửa / Chờ recheck / Đã đóng'],
  ['Kết quả case', 'Passed / Failed / Blocked / Not test'],
  [],
  ['Không ghi mật khẩu, email thật hay dữ liệu cá nhân vào file này. Dùng alias tài khoản (user_A).'],
];
const wsGuide = XLSX.utils.aoa_to_sheet(guideAoa);
wsGuide['!cols'] = [{ wch: 28 }, { wch: 110 }];

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, wsOverview, OVERVIEW_SHEET);
XLSX.utils.book_append_sheet(wb, sheetOf(REPORT_HEADERS, REPORT_WIDTHS), REPORT_SHEET);
XLSX.utils.book_append_sheet(wb, sheetOf(TC_HEADERS, TC_WIDTHS), FUNCTION_SHEET);
XLSX.utils.book_append_sheet(wb, sheetOf(EXTRA_HEADERS, EXTRA_WIDTHS), EXTRA_SHEET);
XLSX.utils.book_append_sheet(wb, sheetOf(BUG_HEADERS, BUG_WIDTHS), BUG_SHEET);
XLSX.utils.book_append_sheet(wb, wsGuide, GUIDE_SHEET);

XLSX.writeFile(wb, OUT);
console.log('Đã tạo', OUT);
