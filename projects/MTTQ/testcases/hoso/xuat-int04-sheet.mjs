/**
 * Thêm sheet «Chi tiết hồ sơ» (INT-04) vào testcase_MTTQ.xlsx.
 * Không xóa sheet khác. Chạy lại sẽ thay đúng sheet này.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + "/qc-xlsx/node_modules/exceljs");
const { ghiSheet } = await import(pathToFileURL(path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../../shared/workbook-mau/ghi-sheet.mjs",
)).href);

const DIR = path.dirname(fileURLToPath(import.meta.url));
const WB = path.join(DIR, "..", "testcase_MTTQ.xlsx");
const SHEET = "Chi tiết hồ sơ";
const URL = "https://ubmattran-caobang.ddns.net/admin/Petitions/Detail";
const PRE =
  "- Đăng nhập QA-AT-mttq-tinh\n" +
  "- Mỗi case luồng tạo hồ sơ mới, tiền tố QA-AUTOTEST, không lấy hồ sơ có sẵn\n" +
  "- Mở " + URL;

const rows = [];
let seq = 0;
function nextId() {
  seq += 1;
  return "INT04_" + String(seq).padStart(3, "0");
}
function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join("\n");
}
function exp(map) {
  return Object.keys(map).sort((a, b) => Number(a) - Number(b)).map((k) => `${k}. ${map[k]}`).join("\n");
}
function add(p) {
  rows.push({
    group: p.group,
    id: nextId(),
    ref: p.ref,
    caseName: p.caseName,
    priority: p.priority,
    prerequisites: p.prerequisites || PRE,
    testData: p.testData,
    steps: p.steps,
    expectedResult: p.expectedResult,
    technique: p.technique,
    coverage: p.coverage,
  });
}

const G = {
  nd: "UC-01 Nội dung chi tiết › [CL] Hiển thị hồ sơ mới",
  nut: "UC-02 Nút theo bước › [ST] Hành động đúng bước",
  ls: "UC-03 Lịch sử › [ST] Chuỗi chuyển hồ sơ",
  file: "UC-04 File đính kèm › [CL] Thêm và xem file",
  cap: "UC-05 Cập nhật trong bước › [ST] Tiến độ và hạn",
};

const TAO = "Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn.";

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Mở chi tiết hồ sơ mới — đủ các khối trên màn",
  priority: "P0",
  testData: TAO + " Cấp Tỉnh.",
  steps: lines([
    "Tạo hồ sơ mới cấp Tỉnh, nội dung có tiền tố QA-AUTOTEST",
    "Mở chi tiết đúng hồ sơ đó",
    "Đọc các khối trên màn",
  ]),
  expectedResult: exp({
    3: "Có các khối: thông tin hồ sơ, nội dung kiến nghị, đơn vị phối hợp, cập nhật trong bước, file đính kèm, lịch sử chuyển hồ sơ, lịch sử xử lý.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Nội dung vừa nhập hiện đúng trên chi tiết",
  priority: "P0",
  testData: TAO + " Ghi lại họ tên, số điện thoại, email, địa chỉ và nội dung vừa điền.",
  steps: lines([
    "Tạo hồ sơ mới, ghi lại từng giá trị đã điền",
    "Mở chi tiết đúng hồ sơ",
    "Đối chiếu người gửi, điện thoại, email, địa chỉ và nội dung kiến nghị",
  ]),
  expectedResult: exp({
    3: "Năm mục khớp đúng giá trị vừa nhập. Không lấy giá trị của hồ sơ khác.",
  }),
  technique: "CL",
  coverage: "Output conformance",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Hồ sơ mới cấp tỉnh đang ở Ban dân chủ",
  priority: "P0",
  testData: TAO + " Cấp Tỉnh.",
  steps: lines([
    "Tạo hồ sơ mới cấp Tỉnh",
    "Mở chi tiết, đọc cấp thụ lý, đơn vị đang giữ, giai đoạn và trạng thái",
  ]),
  expectedResult: exp({
    2: "Cấp thụ lý là Tỉnh. Đơn vị đang giữ là Ban dân chủ MTTQ tỉnh. Giai đoạn là bước Ban dân chủ tiếp nhận và biên soạn. Trạng thái là Mới tiếp nhận.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Hồ sơ mới cấp xã cũng vào Ban dân chủ tỉnh trước",
  priority: "P0",
  testData: TAO + " Cấp Xã / phường.",
  steps: lines([
    "Tạo hồ sơ mới cấp Xã / phường",
    "Mở chi tiết, đọc cấp thụ lý và giai đoạn",
  ]),
  expectedResult: exp({
    2: "Cấp thụ lý là Xã / phường. Giai đoạn vẫn là Ban dân chủ cấp tỉnh tiếp nhận và biên soạn.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Nội dung dài không vỡ khung chi tiết",
  priority: "P2",
  testData: TAO + " Nội dung khoảng 1000 ký tự tiếng Việt có dấu.",
  steps: lines([
    "Tạo hồ sơ mới với nội dung dài",
    "Mở chi tiết, nhìn khối nội dung kiến nghị",
  ]),
  expectedResult: exp({
    2: "Nội dung hiện đủ hoặc xuống dòng trong khung. Không đè lên khối bên cạnh, không vỡ trang.",
  }),
  technique: "CL",
  coverage: "Validation",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Ngày tiếp nhận đúng định dạng đang hiện trên màn",
  priority: "P2",
  testData: TAO,
  steps: lines(["Tạo hồ sơ mới", "Đọc ngày tiếp nhận trên chi tiết"]),
  expectedResult: exp({
    2: "Ngày tiếp nhận là ngày tạo hồ sơ, đúng kiểu ngày đang hiện trên màn, có đủ ngày tháng năm.",
  }),
  technique: "CL",
  coverage: "Validation",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Tải lại trang chi tiết vẫn đúng hồ sơ",
  priority: "P1",
  testData: TAO,
  steps: lines(["Mở chi tiết hồ sơ vừa tạo", "Bấm F5", "Đọc lại mã hồ sơ và nội dung"]),
  expectedResult: exp({
    3: "Vẫn đúng mã và đúng nội dung vừa tạo. Không nhảy sang hồ sơ khác.",
  }),
  technique: "CL",
  coverage: "Error handling",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Quay lại từ chi tiết về danh sách",
  priority: "P1",
  testData: TAO,
  steps: lines(["Mở chi tiết hồ sơ vừa tạo", "Bấm nút quay lại danh sách"]),
  expectedResult: exp({
    2: "Về màn danh sách hồ sơ. Không kẹt ở trang lỗi.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Mở thẳng đường dẫn chi tiết của hồ sơ mình",
  priority: "P1",
  testData: TAO,
  steps: lines(["Tạo hồ sơ mới, chép đường dẫn chi tiết", "Dán đường dẫn vào thanh địa chỉ"]),
  expectedResult: exp({
    2: "Mở đúng hồ sơ vừa tạo, thấy nội dung đã nhập.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Đường dẫn hồ sơ không tồn tại không lộ nội dung",
  priority: "P1",
  testData: "Một mã định danh không có trên hệ thống.",
  steps: lines(["Mở đường dẫn chi tiết với mã không tồn tại"]),
  expectedResult: exp({
    1: "Trang báo không thấy hồ sơ hoặc bị chặn. Không hiện nội dung, tên người gửi hay số điện thoại.",
  }),
  technique: "EG",
  coverage: "Negative",
});

add({
  group: G.nd,
  ref: "INT-04.12",
  caseName: "Tài khoản tỉnh không mở được hồ sơ mới của xã",
  priority: "P0",
  testData: "Tạo mới bằng QA-AT-mttq-xa-a, tiền tố QA-AUTOTEST. QA-AT-mttq-tinh mở đường dẫn đó.",
  prerequisites: "- QA-AT-mttq-xa-a và QA-AT-mttq-tinh\n- Hồ sơ tạo mới trong case",
  steps: lines([
    "Đăng nhập QA-AT-mttq-xa-a, tạo hồ sơ mới, chép đường dẫn chi tiết",
    "Đăng nhập QA-AT-mttq-tinh, mở đúng đường dẫn đó",
  ]),
  expectedResult: exp({
    2: "Không hiện nội dung hồ sơ. Không lộ tên người gửi.",
  }),
  technique: "AUTHZ",
  coverage: "Permission/Role",
});

add({
  group: G.nd,
  ref: "INT-04",
  caseName: "Nội dung có thẻ script hiện dạng chữ",
  priority: "P1",
  testData: TAO + " Nội dung chứa <script>alert(1)</script>.",
  steps: lines(["Tạo hồ sơ mới với nội dung có thẻ script", "Mở chi tiết, nhìn nội dung và tiêu đề tab"]),
  expectedResult: exp({
    2: "Thẻ hiện dạng chữ hoặc bị bỏ, không chạy. Tiêu đề tab không đổi thành chữ của script.",
  }),
  technique: "EG",
  coverage: "Negative",
});

add({
  group: G.nut,
  ref: "INT-04.1",
  caseName: "Hồ sơ mới ở Ban — nút khớp bước đang giữ",
  priority: "P0",
  testData: TAO + " Cấp Tỉnh. Đối chiếu nút trên màn với cấu hình bước Ban dân chủ.",
  steps: lines([
    "Tạo hồ sơ mới cấp Tỉnh",
    "Mở chi tiết, ghi hết nút hành động",
    "Mở cấu hình bước Ban dân chủ của quy trình tỉnh, ghi danh sách chuyển bước",
  ]),
  expectedResult: exp({
    2: "Có nút Gửi MTTQ phân loại. Không có nút của bước HĐND hay UBND.",
    3: "Tập nút chuyển bước trên hồ sơ khớp danh sách trong cấu hình bước này.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

add({
  group: G.nut,
  ref: "INT-04.1",
  caseName: "Gửi MTTQ phân loại — nút và đơn vị đổi theo bước mới",
  priority: "P0",
  testData: TAO + " Cấp Tỉnh.",
  steps: lines([
    "Tạo hồ sơ mới. Tài khoản Ban dân chủ bấm Gửi MTTQ phân loại",
    "Mở lại chi tiết bằng QA-AT-mttq-tinh",
    "Đọc giai đoạn, đơn vị đang giữ, trạng thái và các nút",
  ]),
  expectedResult: exp({
    3: "Đơn vị đang giữ là Ủy ban MTTQ Việt Nam tỉnh Cao Bằng. Hết nút Gửi MTTQ phân loại. Có nút Chuyển HĐND tỉnh. Trạng thái không tự thành Đã xử lý.",
  }),
  technique: "ST",
  coverage: "State transition",
});

add({
  group: G.nut,
  ref: "INT-04.1",
  caseName: "Chuyển HĐND tỉnh — đơn vị đang giữ đổi sang HĐND",
  priority: "P0",
  testData: TAO + " Đã gửi MTTQ phân loại trong case.",
  steps: lines([
    "Tạo hồ sơ mới, Ban gửi MTTQ phân loại",
    "QA-AT-mttq-tinh bấm Chuyển HĐND tỉnh",
    "Đọc giai đoạn, đơn vị đang giữ và các nút",
  ]),
  expectedResult: exp({
    3: "Đơn vị đang giữ là HĐND tỉnh Cao Bằng. Giai đoạn là bước phân loại tại HĐND tỉnh. Không còn nút Chuyển HĐND tỉnh.",
  }),
  technique: "ST",
  coverage: "State transition",
});

add({
  group: G.nut,
  ref: "INT-04.2",
  caseName: "Bước không có nút hủy thì hồ sơ không bị hủy",
  priority: "P0",
  testData: TAO + " Dùng đúng bước mà màn không hiện nút Hủy tiếp nhận.",
  steps: lines([
    "Tạo hồ sơ mới và đưa tới một bước không có nút Hủy tiếp nhận",
    "Ghi trạng thái",
    "Thử thao tác hủy trên hồ sơ đó",
  ]),
  expectedResult: exp({
    3: "Trạng thái không thành Đã hủy tiếp nhận. Hồ sơ không đổi đơn vị đang giữ chỉ vì thao tác bị từ chối.",
  }),
  technique: "EG",
  coverage: "Negative",
});

add({
  group: G.nut,
  ref: "INT-04.8",
  caseName: "Quay lại Ban dân chủ — lịch sử thêm mốc, không xóa mốc cũ",
  priority: "P1",
  testData: TAO + " Hồ sơ đã được gửi sang Ủy ban MTTQ tỉnh.",
  steps: lines([
    "Tạo hồ sơ mới, Ban gửi MTTQ phân loại",
    "Đếm số mốc lịch sử và ghi đơn vị đang giữ",
    "Bấm Quay lại Ban dân chủ",
    "Đọc giai đoạn, đơn vị đang giữ và lịch sử",
  ]),
  expectedResult: exp({
    4: "Giai đoạn về bước Ban dân chủ. Đơn vị đang giữ về Ban dân chủ tỉnh. Số mốc lịch sử tăng thêm một. Mốc gửi sang Ủy ban MTTQ tỉnh vẫn còn.",
  }),
  technique: "ST",
  coverage: "State transition",
});

add({
  group: G.ls,
  ref: "INT-04.7",
  caseName: "Lịch sử chuyển đủ mốc sau khi sang HĐND",
  priority: "P0",
  testData: TAO + " Đi Ban → Ủy ban MTTQ tỉnh → HĐND tỉnh trong case.",
  steps: lines([
    "Tạo hồ sơ mới, gửi MTTQ phân loại, rồi chuyển HĐND tỉnh",
    "Mở lịch sử chuyển hồ sơ của đúng hồ sơ đó",
    "Đọc từng mốc và đơn vị đang giữ",
  ]),
  expectedResult: exp({
    3: "Mỗi mốc có hành động, đơn vị nguồn sang đơn vị đích, thời điểm và người thực hiện. Đích của mốc trước là nguồn của mốc sau. Đơn vị đang giữ bằng đích của mốc cuối, là HĐND tỉnh Cao Bằng. Thời điểm đi theo thứ tự tăng.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

add({
  group: G.file,
  ref: "INT-04",
  caseName: "Đính kèm một file hợp lệ — thấy tên và tải lại được",
  priority: "P0",
  testData: TAO + " Một file PDF nhỏ, tên QA-AUTOTEST.pdf.",
  steps: lines([
    "Tạo hồ sơ mới và mở chi tiết",
    "Đính kèm file PDF nhỏ rồi lưu",
    "Mở lại chi tiết, tải file về",
  ]),
  expectedResult: exp({
    3: "Khối file hiện đúng tên QA-AUTOTEST.pdf. Tải về mở được, không phải trang lỗi.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.file,
  ref: "INT-04",
  caseName: "Đổi file khác — tên file trên màn đổi theo",
  priority: "P1",
  testData: TAO + " Hai file PDF nhỏ, tên khác nhau.",
  steps: lines([
    "Đính kèm file thứ nhất và lưu",
    "Đính kèm file thứ hai thay file trước và lưu",
    "Mở lại chi tiết",
  ]),
  expectedResult: exp({
    3: "Thấy tên file thứ hai. Không còn tên file thứ nhất ở khối file của hồ sơ này.",
  }),
  technique: "CL",
  coverage: "Positive variation",
});

add({
  group: G.file,
  ref: "INT-04",
  caseName: "Không đính kèm file vẫn xem được chi tiết",
  priority: "P1",
  testData: TAO + " Không chọn file.",
  steps: lines(["Tạo hồ sơ mới không kèm file", "Mở chi tiết"]),
  expectedResult: exp({
    2: "Chi tiết mở được. Khối file trống hoặc ghi chưa có file. Không báo lỗi thiếu file.",
  }),
  technique: "CL",
  coverage: "Positive variation",
});

add({
  group: G.file,
  ref: "INT-04",
  caseName: "File đuôi không cho phép thì không nhận",
  priority: "P1",
  testData: TAO + " Một file đuôi .exe. Danh sách đuôi được phép chưa có số trong tài liệu.",
  steps: lines(["Mở chi tiết hồ sơ mới", "Chọn file đuôi .exe và lưu"]),
  expectedResult: exp({
    2: "Hệ thống không nhận file. Có câu tiếng Việt báo không hỗ trợ. Hồ sơ không bị gắn file đó. [PENDING Q-FILE] Danh sách đuôi được phép chưa chốt, đuôi khác .exe chưa chấm.",
  }),
  technique: "EG",
  coverage: "Negative",
});

add({
  group: G.file,
  ref: "INT-04",
  caseName: "Tên file tiếng Việt có dấu hiện đúng",
  priority: "P2",
  testData: TAO + " File PDF tên «QA-AUTOTEST kiến nghị.pdf».",
  steps: lines(["Đính kèm file có tên tiếng Việt và lưu", "Mở lại chi tiết"]),
  expectedResult: exp({
    2: "Tên file hiện đủ dấu, không thành dấu hỏi hay ô vuông.",
  }),
  technique: "CL",
  coverage: "Validation",
});

add({
  group: G.cap,
  ref: "INT-04.4",
  caseName: "Chưa tiếp nhận thì không cập nhật được tiến độ",
  priority: "P0",
  testData: TAO + " Đưa hồ sơ tới bước có khối Cập nhật trong bước.",
  steps: lines([
    "Tạo hồ sơ mới và mở khối Cập nhật trong bước",
    "Khi khối yêu cầu tiếp nhận trước, nhìn ô tiến độ",
    "Bấm Tiếp nhận, thêm một dòng có chữ QA-AUTOTEST tien do",
  ]),
  expectedResult: exp({
    2: "Chưa tiếp nhận thì không có ô nhập tiến độ.",
    3: "Sau khi tiếp nhận, dòng vừa thêm hiện trong lịch sử xử lý của đúng bước, có người và thời điểm.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

add({
  group: G.cap,
  ref: "INT-04.10",
  caseName: "Đổi bước thì hạn xử lý tính lại theo bước mới",
  priority: "P1",
  testData: TAO + " Chưa có công thức SLA trong tài liệu case.",
  steps: lines([
    "Tạo hồ sơ mới, ghi hạn xử lý ở bước Ban",
    "Gửi MTTQ phân loại",
    "Đọc lại hạn xử lý",
  ]),
  expectedResult: exp({
    3: "[PENDING Q-SLA] Chưa có công thức hạn của từng bước. Ghi hạn trước và sau khi chuyển. Không chấm Đạt hay Không đạt phần số ngày.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(WB);
const old = wb.getWorksheet(SHEET);
if (old) wb.removeWorksheet(old.id);
const ws = wb.addWorksheet(SHEET);
const headers = [
  "ID", "Requirement / Rule Ref", "Tên Test Case (scenario)", "Độ ưu tiên",
  "Điều kiện tiên quyết", "Test Data", "Các bước thực hiện", "Kết quả mong đợi",
  "Kỹ thuật", "Coverage Category", "Kết quả Dev", "Kết quả thực tế",
];
const widths = [14, 18, 62, 12, 42, 46, 62, 62, 12, 22, 14, 55];
ws.columns = headers.map((header, i) => ({ header, width: widths[i] }));
const header = ws.getRow(1);
header.height = 22;
header.font = { bold: true, color: { argb: "FFFFFFFF" } };
header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F4E79" } };
header.alignment = { vertical: "middle", wrapText: true };
ws.views = [{ state: "frozen", ySplit: 1 }];

let current = "";
const sheetRows = [];
for (const tc of rows) {
  if (tc.group !== current) {
    current = tc.group;
    const g = ws.addRow([tc.group]);
    ws.mergeCells(g.number, 1, g.number, 12);
    g.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2E75B6" } };
    g.getCell(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    g.height = 20;
    sheetRows.push({ nhom: tc.group });
  }
  const r = ws.addRow([
    tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData,
    tc.steps, tc.expectedResult, tc.technique, tc.coverage, "", "",
  ]);
  r.alignment = { wrapText: true, vertical: "top" };
  const nLine = Math.max(tc.steps.split("\n").length, tc.expectedResult.split("\n").length, 2);
  r.height = Math.min(110, 15 * nLine);
  r.getCell(11).dataValidation = {
    type: "list",
    allowBlank: true,
    formulae: ['"Passed,Failed,Blocked,Not test"'],
  };
  sheetRows.push({
    id: tc.id,
    ref: tc.ref,
    ten: tc.caseName,
    uuTien: tc.priority,
    tienQuyet: tc.prerequisites,
    testData: tc.testData,
    buoc: tc.steps,
    mongDoi: tc.expectedResult,
    kyThuat: tc.technique,
    coverage: tc.coverage,
  });
}

const ov = wb.getWorksheet("Tổng quan");
const names = [];
ov.eachRow((row, i) => names.push({ i, v: String(row.getCell(1).value || "") }));
if (!names.some((x) => x.v === SHEET)) {
  const note = names.find((x) => x.v.startsWith("Thêm chức năng mới"));
  const at = note ? note.i : ov.rowCount + 1;
  ov.spliceRows(at, 0, []);
  const row = ov.getRow(at);
  const q = `'${SHEET}'`;
  row.getCell(1).value = SHEET;
  row.getCell(2).value = { formula: `COUNTIF(${q}!A2:A2000,"*_*")` };
  row.getCell(3).value = { formula: `COUNTIF(${q}!K2:K2000,"Passed")` };
  row.getCell(4).value = { formula: `COUNTIF(${q}!K2:K2000,"Failed")` };
  row.getCell(5).value = { formula: `COUNTIF(${q}!K2:K2000,"Blocked")` };
  row.getCell(6).value = { formula: `B${at}-C${at}-D${at}-E${at}` };
  row.getCell(7).value = { formula: `IF(B${at}=0,0,C${at}/B${at})` };
  row.getCell(8).value = {
    formula: `IF(COUNTIF(Report!D2:D2000,A${at})=0,"",MAXIFS(Report!A2:A2000,Report!D2:D2000,A${at}))`,
  };
}

await wb.xlsx.writeFile(WB);
const pushed = await ghiSheet("taoSheetChucNang", { chucNang: SHEET, rows: sheetRows });
fs.writeFileSync(path.join(DIR, "blueprint_INT-04_20261003.md"), `# Blueprint INT-04 — Chi tiết hồ sơ

Sheet «${SHEET}» trong testcase_MTTQ.xlsx. Nguồn: dòng INT-04 trong Danh sách chức năng.xlsx — nội dung, lịch sử, cập nhật, file, nút hành động đúng bước.

${rows.length} case. Cột kết quả để trống. Case luồng tạo hồ sơ mới, tiền tố QA-AUTOTEST.
Hai câu chưa chốt: Q-FILE danh sách đuôi file, Q-SLA công thức hạn xử lý.
`);
console.log(JSON.stringify({ case: rows.length, sheet: pushed }));
