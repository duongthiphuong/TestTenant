/**
 * Sinh sheet «Hồ sơ kiến nghị» cho INT-03 vào workbook chung testcase_MTTQ.xlsx.
 * Nguồn: Danh sách chức năng.xlsx dòng INT-03 + luật đã chốt trong docs/chung/luong-nghiep-vu.md
 * + checklist control của màn danh sách. Không đụng sheet chức năng khác.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + "/qc-xlsx/node_modules/exceljs");

const DIR = path.dirname(fileURLToPath(import.meta.url));
const WB = path.join(DIR, "..", "testcase_MTTQ.xlsx");
const SHEET = "Hồ sơ kiến nghị";
const URL = "https://ubmattran-caobang.ddns.net/admin/Petitions";
const DAY = "20261003";

const PRE =
  "- Đăng nhập alias có quyền 29 (Hồ sơ kiến nghị), ví dụ QA-AT-mttq-tinh\n" +
  "- Mở " + URL + "\n" +
  "- Chờ bảng tải bằng JS (API /api/app/petition). Không đọc số trên HTML lúc bảng còn trống";

const STATUSES = [
  "Mới tiếp nhận",
  "MTTQ đã phân loại",
  "HĐND đã phân loại",
  "UBND tiếp nhận/giao xử lý",
  "Đang xử lý",
  "Đã xử lý",
  "Đã hủy tiếp nhận",
  "Theo dõi Trung ương",
];

const rows = [];
let seq = 0;

function nextId() {
  seq += 1;
  return "INT03_" + String(seq).padStart(3, "0");
}
function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join("\n");
}
function exp(map) {
  return Object.keys(map)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => `${k}. ${map[k]}`)
    .join("\n");
}
function pend(code, why) {
  return `[PENDING ${code}] ${why} Không chấm Đạt hay Không đạt.`;
}
function add(p) {
  const id = nextId();
  rows.push({
    group: p.group,
    id,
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
  return id;
}

const G = {
  hp: "UC-01 Danh sách hồ sơ › [CL] Đường thành công",
  ui: "UC-02 Màn danh sách › [CL] Giao diện chung",
  kw: "UC-03 Ô từ khóa › [CL] Tìm kiếm",
  drop: (name) => `UC-04 Bộ lọc › [CL] ${name}`,
  date: "UC-05 Khoảng thời gian › [CL] Ngày tiếp nhận",
  mix: "UC-06 Áp bộ lọc › [DT] Tổ hợp điều kiện",
  grid: "UC-07 Lưới › [CL] Phân trang và cột",
  scope: "UC-08 Phạm vi và hồ sơ đã xóa › [AUTHZ] Dữ liệu theo vai trò",
  sec: "UC-09 An toàn thông tin › [EG] Tìm kiếm và phiên",
};

function openSteps(extra = []) {
  return ["Mở " + URL, ...extra];
}

// --- UC-01 happy / business (luật đã chốt) ---
add({
  group: G.hp,
  ref: "INT-03; R-01",
  caseName: "Mở danh sách — tiêu đề Hồ sơ kiến nghị, Chế độ xem mặc định Đang xử lý",
  priority: "P0",
  testData: "Alias QA-AT-mttq-tinh. Chế độ xem mặc định đã chốt: Đang xử lý (AccessMode=Processing)",
  steps: lines(openSteps(["Đọc tiêu đề màn và mục menu đang chọn", "Đọc giá trị ô Chế độ xem", "Đọc bảng sau khi tải xong"])),
  expectedResult: exp({
    2: "Tiêu đề màn là Hồ sơ kiến nghị. Menu Hồ sơ kiến nghị được làm nổi.",
    3: "Ô Chế độ xem đang hiện Đang xử lý.",
    4: "Bảng có dòng, hoặc có câu trống tiếng Việt. Không hiện placeholder «—» của lúc chưa tải. Không có stack trace.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Tìm đúng mã KN- đang có trên dòng đầu — dòng đó còn trong kết quả",
  priority: "P0",
  testData: "Mã hồ sơ dạng KN- chép từ dòng đầu của danh sách vừa tải. Không dùng mã bịa",
  steps: lines([
    "Chép nguyên mã hồ sơ ở dòng đầu",
    "Xóa ô từ khóa rồi dán mã đó",
    "Áp dụng tìm (bấm nút lọc/tìm nếu danh sách không tự tải lại)",
  ]),
  expectedResult: exp({
    3: "Có dòng mang đúng mã vừa chép. Không có dòng nào mang mã khác.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.hp,
  ref: "INT-03; R-01",
  caseName: "Chế độ xem Đang xử lý — hồ sơ mới do đơn vị mình giữ thì nằm ở đây",
  priority: "P0",
  testData: "Tạo mới trong case, tiền tố QA-AUTOTEST, cấp Tỉnh. Bấm Gửi MTTQ phân loại để Ủy ban MTTQ tỉnh đang giữ. Không dùng hồ sơ có sẵn.",
  steps: lines([
    "Tạo hồ sơ mới cấp Tỉnh, tiền tố QA-AUTOTEST. Hồ sơ vào Ban dân chủ tỉnh",
    "Tài khoản Ban dân chủ bấm Gửi MTTQ phân loại",
    "Đăng nhập QA-AT-mttq-tinh, Chế độ xem Đang xử lý, tìm đúng mã vừa tạo",
  ]),
  expectedResult: exp({
    3: "Hồ sơ vừa tạo nằm ở Đang xử lý. Đơn vị đang giữ là đơn vị của tài khoản. Không kết luận bằng hồ sơ khác.",
  }),
  technique: "CL",
  coverage: "Business rule",
});

add({
  group: G.hp,
  ref: "INT-03; R-01",
  caseName: "Chế độ xem Theo dõi — hồ sơ mới đã từng giữ nhưng không còn giữ trực tiếp",
  priority: "P0",
  testData: "Tạo mới trong case, tiền tố QA-AUTOTEST. Gửi MTTQ phân loại rồi chuyển sang đơn vị khác. Không dùng hồ sơ có sẵn.",
  steps: lines([
    "Tạo hồ sơ mới cấp Tỉnh, tiền tố QA-AUTOTEST. Ban dân chủ bấm Gửi MTTQ phân loại",
    "Tài khoản Ủy ban MTTQ tỉnh chuyển hồ sơ sang đơn vị kế tiếp",
    "Tìm đúng mã ở Chế độ xem Đang xử lý và ở Chế độ xem Theo dõi",
    "Đọc đơn vị đang giữ của đúng mã đó",
  ]),
  expectedResult: exp({
    3: "Mã vừa tạo không nằm ở Đang xử lý. Mã nằm ở Theo dõi. Không nằm ở cả hai.",
    4: "Đơn vị đang giữ của mã đó khác đơn vị tài khoản, vì tài khoản đã từng giữ nhưng hiện không giữ trực tiếp.",
  }),
  technique: "DT",
  coverage: "Business rule",
});

add({
  group: G.hp,
  ref: "INT-03; R-01",
  caseName: "Theo dõi — hồ sơ mới có mốc đơn vị mình và không có nút xử lý",
  priority: "P0",
  testData: "Tạo mới trong case, tiền tố QA-AUTOTEST, rồi chuyển đi để tài khoản không còn giữ trực tiếp. Không mở dòng đầu của danh sách có sẵn.",
  steps: lines([
    "Tạo hồ sơ mới. Ban gửi MTTQ phân loại, rồi Ủy ban MTTQ tỉnh chuyển sang đơn vị kế tiếp",
    "Mở đúng hồ sơ đó từ Chế độ xem Theo dõi",
    "Đọc cột Thao tác và lịch sử chuyển hồ sơ của đúng hồ sơ này",
  ]),
  expectedResult: exp({
    3: "Không có nút ghi (không chuyển bước, không hủy, không công khai). Lịch sử có ít nhất một mốc của đơn vị tài khoản.",
  }),
  technique: "ST",
  coverage: "Business rule",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Lọc Trạng thái Đang xử lý — mọi dòng đúng nhãn, không nhầm ô Chế độ xem",
  priority: "P0",
  testData: "Ô Trạng thái = Đang xử lý. Ô Chế độ xem giữ Đang xử lý",
  steps: lines([
    "Giữ Chế độ xem = Đang xử lý",
    "Chọn ô Trạng thái = Đang xử lý rồi áp dụng lọc",
    "Đọc cột Trạng thái / Giai đoạn trên trang 1 và trang cuối",
  ]),
  expectedResult: exp({
    3: "Mọi dòng có nhãn trạng thái Đang xử lý. Không lấy nhãn của ô Chế độ xem để thay cho cột trạng thái.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Lọc Lĩnh vực Chưa phân loại — cột Lĩnh vực khớp trên mọi trang",
  priority: "P1",
  testData: "Giá trị danh mục đã có: Chưa phân loại",
  steps: lines([
    "Chọn Lĩnh vực = Chưa phân loại",
    "Áp dụng lọc",
    "Đọc cột Lĩnh vực trang 1 và trang cuối",
  ]),
  expectedResult: exp({
    3: "Mọi dòng có Lĩnh vực = Chưa phân loại. Hết dữ liệu thì bảng trống có câu tiếng Việt, không lỗi.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Lọc Cấp thụ lý Tỉnh — hồ sơ mới cấp tỉnh vào Ban dân chủ trước",
  priority: "P0",
  testData: "Tạo mới trong case, tiền tố QA-AUTOTEST, cấp Tỉnh. Không mở hồ sơ có sẵn.",
  steps: lines([
    "Tạo hồ sơ mới cấp Tỉnh",
    "Lọc Cấp thụ lý = Tỉnh, tìm đúng mã vừa tạo",
    "Mở đúng hồ sơ đó và đọc bước hiện tại",
  ]),
  expectedResult: exp({
    3: "Hồ sơ mới nằm trong kết quả cấp Tỉnh. Bước đầu là Ban dân chủ cấp tỉnh tiếp nhận và biên soạn.",
  }),
  technique: "CL",
  coverage: "Business rule",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Lọc Cấp thụ lý Xã / phường — hồ sơ mới cấp xã vẫn vào Ban dân chủ tỉnh trước",
  priority: "P0",
  testData: "Tạo mới trong case, tiền tố QA-AUTOTEST, cấp Xã / phường. Không mở hồ sơ có sẵn.",
  steps: lines([
    "Tạo hồ sơ mới cấp Xã / phường",
    "Lọc Cấp thụ lý = Xã / phường, tìm đúng mã vừa tạo",
    "Mở đúng hồ sơ đó và đọc bước hiện tại",
  ]),
  expectedResult: exp({
    3: "Hồ sơ mới nằm trong kết quả cấp Xã / phường. Bước đầu vẫn là Ban dân chủ cấp tỉnh tiếp nhận và biên soạn, rồi mới gửi MTTQ.",
  }),
  technique: "CL",
  coverage: "Business rule",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Lọc Đơn vị xử lý — cột Đơn vị đang giữ khớp trên mọi trang",
  priority: "P1",
  testData: "Đăng nhập admin. Chọn một đơn vị đang có hồ sơ trên danh sách. Không bịa tên đơn vị",
  prerequisites:
    "- Đăng nhập alias admin\n- Mở " + URL,
  steps: lines([
    "Mở ô Đơn vị xử lý, chọn một đơn vị mà trang vừa lọc còn ít nhất 1 dòng",
    "Đọc cột Đơn vị đang giữ trang 1",
    "Sang trang 2 nếu có, rồi trang cuối",
  ]),
  expectedResult: exp({
    2: "Mọi dòng trang 1 có Đơn vị đang giữ đúng đơn vị đã chọn.",
    3: "Trang 2 và trang cuối cũng vậy. Không sót dòng lệch ở trang sau.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Khoảng một ngày — hồ sơ có ngày tiếp nhận đúng ngày đó vẫn nằm trong kết quả",
  priority: "P1",
  testData: "Ngày tiếp nhận của dòng đầu, gọi là N, định dạng đang hiện trên cột Ngày tiếp nhận",
  steps: lines([
    "Ghi mã hồ sơ và ngày tiếp nhận N của dòng đầu",
    "Đặt từ ngày = N và đến ngày = N",
    "Áp dụng lọc, tìm đúng mã đó",
  ]),
  expectedResult: exp({
    3: "Dòng mang mã đó còn trong kết quả. Mọi dòng còn lại có Ngày tiếp nhận đúng ngày N.",
  }),
  technique: "BVA",
  coverage: "Boundary",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Khoảng ngày liền trước — hồ sơ ngày N không còn",
  priority: "P1",
  testData: "N là ngày tiếp nhận vừa dùng. Khoảng = N trừ 1 ngày, cả hai đầu cùng ngày đó",
  steps: lines([
    "Giữ mã hồ sơ của case khoảng ngày N",
    "Đặt từ ngày và đến ngày = ngày liền trước N",
    "Áp dụng lọc và tìm mã đó",
  ]),
  expectedResult: exp({
    3: "Không còn dòng mang mã đó. Mọi dòng còn lại có Ngày tiếp nhận đúng ngày liền trước, không lấy theo ngày cập nhật.",
  }),
  technique: "BVA",
  coverage: "Boundary",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Hiển thị 10 rồi 100 — không trùng mã, không sót mã khi đổi cỡ trang",
  priority: "P1",
  testData: "Cỡ trang 10 và 100. Chỉ chạy khi danh sách không có người khác thêm hồ sơ",
  steps: lines([
    "Chọn Hiển thị = 10",
    "Ghi mã hồ sơ trang 1, trang 2, trang 3",
    "Chọn Hiển thị = 100, ghi 100 mã đầu",
  ]),
  expectedResult: exp({
    2: "Không mã nào lặp giữa trang 1, 2 và 3.",
    3: "30 mã của ba trang cỡ 10 nằm trong 100 mã đầu, cùng thứ tự.",
  }),
  technique: "CL",
  coverage: "Happy path",
});

add({
  group: G.mix,
  ref: "INT-03",
  caseName: "Ba bộ lọc cùng lúc — giao (AND), tổng không lớn hơn từng lọc riêng",
  priority: "P1",
  testData: "Trạng thái = Đang xử lý; Cấp thụ lý = Tỉnh; một lĩnh vực đang có dòng",
  steps: lines([
    "Lọc riêng Trạng thái = Đang xử lý, ghi tổng",
    "Xóa lọc, lọc riêng Cấp thụ lý = Tỉnh, ghi tổng",
    "Xóa lọc, lọc riêng một lĩnh vực, ghi tổng",
    "Bật cả ba cùng lúc, đọc từng dòng trang 1 và tổng",
  ]),
  expectedResult: exp({
    4: "Mọi dòng thỏa cả ba điều kiện. Tổng ba lọc cùng lúc không lớn hơn tổng nhỏ nhất trong ba lần lọc riêng.",
  }),
  technique: "DT",
  coverage: "Combination",
});

add({
  group: G.hp,
  ref: "INT-03",
  caseName: "Thẻ thống kê khớp số bản ghi của bộ lọc trong chế độ xem đang chọn",
  priority: "P0",
  testData: "Năm thẻ: Tổng hồ sơ, Mới tiếp nhận, Đang xử lý, Đã phản hồi/giải quyết, Quá hạn. Thẻ đếm trong chế độ xem đang chọn",
  steps: lines([
    "Giữ Chế độ xem = Đang xử lý, ghi số trên từng thẻ và tổng dòng của danh sách",
    "Lọc Trạng thái = Mới tiếp nhận, ghi tổng dòng",
    "Lọc Trạng thái = Đang xử lý, ghi tổng dòng",
    "Lọc Trạng thái = Đã xử lý, ghi tổng dòng",
  ]),
  expectedResult: exp({
    1: "Số thẻ Tổng hồ sơ bằng tổng dòng của danh sách ở chế độ xem đang chọn. Số thẻ Quá hạn là số không âm; chưa đối chiếu thẻ này với một bộ lọc.",
    2: "Số thẻ Mới tiếp nhận bằng tổng dòng khi lọc trạng thái Mới tiếp nhận.",
    3: "Số thẻ Đang xử lý bằng tổng dòng khi lọc trạng thái Đang xử lý.",
    4: "Số thẻ Đã phản hồi/giải quyết bằng tổng dòng khi lọc trạng thái Đã xử lý.",
  }),
  technique: "CL",
  coverage: "Business rule",
});

add({
  group: G.scope,
  ref: "INT-03",
  caseName: "Tìm mã hồ sơ của đơn vị khác — không ra nội dung",
  priority: "P0",
  testData: "Tạo mới trong case bằng QA-AT-mttq-xa-a, tiền tố QA-AUTOTEST. QA-AT-mttq-tinh tìm mã đó. Không chép mã có sẵn.",
  prerequisites:
    "- QA-AT-mttq-xa-a và QA-AT-mttq-tinh\n- Hồ sơ được tạo mới trong case, không lấy hồ sơ đang có",
  steps: lines([
    "Đăng nhập QA-AT-mttq-xa-a, tạo hồ sơ mới tiền tố QA-AUTOTEST",
    "Đăng nhập QA-AT-mttq-tinh",
    "Dán mã vừa tạo vào ô từ khóa, áp dụng tìm",
    "Mở thẳng URL chi tiết của hồ sơ đó",
  ]),
  expectedResult: exp({
    3: "Danh sách không có mã đó.",
    4: "Trang chi tiết không hiện nội dung hồ sơ (bị chặn hoặc không tìm thấy). Không lộ tên người gửi.",
  }),
  technique: "AUTHZ",
  coverage: "Permission/Role",
});

add({
  group: G.scope,
  ref: "INT-03",
  caseName: "Hồ sơ QA-AUTOTEST đã xóa mềm — mất ở danh sách thường, còn ở mục đã xóa",
  priority: "P0",
  testData: "Tạo mới trong case, tiền tố QA-AUTOTEST, rồi xóa mềm đúng hồ sơ đó. Không dùng hồ sơ đã xóa từ trước. Không xóa hồ sơ công dân.",
  prerequisites:
    "- Đăng nhập alias có quyền xem hồ sơ đã xóa\n- Hồ sơ được tạo mới ngay trong case",
  steps: lines([
    "Tạo hồ sơ mới tiền tố QA-AUTOTEST",
    "Xóa mềm đúng hồ sơ đó",
    "Ở danh sách thường, tìm đúng mã",
    "Mở mục đã xóa, tìm lại mã",
  ]),
  expectedResult: exp({
    3: "Danh sách thường không có mã vừa tạo.",
    4: "Mục đã xóa có đúng mã đó.",
  }),
  technique: "AUTHZ",
  coverage: "State transition",
});

// --- UC-02 giao diện ---
const uiCases = [
  ["P2", "Focus vào ô từ khóa và sửa được", "Positive variation",
    lines(openSteps(["Bấm vào ô từ khóa", "Gõ chữ a rồi xóa"])),
    "Ô từ khóa",
    exp({ 2: "Con trỏ đứng trong ô từ khóa.", 3: "Chữ a hiện rồi xóa hết, ô trở lại trống." })],
  ["P2", "Chính tả nhãn bộ lọc và tiêu đề cột", "Positive variation",
    lines(openSteps(["Đọc nhãn: Chế độ xem, từ khóa, Trạng thái, Lĩnh vực, Cấp thụ lý, Đơn vị xử lý, khoảng thời gian, Hiển thị", "Đọc tiêu đề cột"])),
    "Nhãn trên màn",
    exp({
      2: "Đủ các nhãn trên, tiếng Việt có dấu, không lỗi chính tả.",
      3: "Cột có: Ngày tiếp nhận, Người gửi, Địa bàn / Cấp thụ lý, Lĩnh vực, Nội dung phản ánh/kiến nghị, Trạng thái / Giai đoạn, Đơn vị đang giữ, Thao tác.",
    })],
  ["P2", "Phím Tab đi từ trái sang phải, trên xuống dưới", "Positive variation",
    lines(openSteps(["Bấm Tab liên tục qua ô lọc, nút và liên kết của trang 1"])),
    "Bàn phím",
    exp({ 2: "Con trỏ đi lần lượt, không nhảy cóc ra khỏi khối lọc rồi quay lại ô phía trên." })],
  ["P2", "Phím Shift+Tab đi ngược thứ tự Tab", "Positive variation",
    lines(openSteps(["Đưa con trỏ tới nút cuối khối lọc", "Giữ Shift và bấm Tab liên tục"])),
    "Bàn phím",
    exp({ 3: "Con trỏ đi ngược đúng các điểm đã đi ở case Tab." })],
  ["P1", "Enter khi đang đứng ở một nút — chạy đúng nút đó", "Positive variation",
    lines(openSteps(["Tab tới một nút nhìn thấy trên màn (lọc, làm mới, hoặc xem đã xóa)", "Bấm Enter"])),
    "Phím Enter",
    exp({ 3: "Chạy chức năng của nút đang focus, không chạy nút khác." })],
  ["P2", "Thu nhỏ rồi phóng 200% — bảng và bộ lọc không đè lên nhau", "Positive variation",
    lines(openSteps(["Bấm Ctrl và dấu trừ", "Bấm Ctrl và dấu cộng về 100%", "Đặt zoom trình duyệt 200%"])),
    "Zoom trình duyệt",
    exp({ 2: "Chữ không tràn ra khỏi ô.", 4: "Ở 200% vẫn đọc được nhãn lọc và tiêu đề cột, không mất nút khỏi trang." })],
  ["P1", "Chưa đăng nhập mở thẳng URL danh sách", "Negative",
    lines(["Xóa phiên (đăng xuất)", "Mở " + URL]),
    "Không có phiên",
    exp({ 2: "Về trang đăng nhập. Không thấy bảng hồ sơ, không thấy tên người gửi." }),
    "- Chưa đăng nhập"],
  ["P2", "URL không có — trang lỗi tiếng Việt, không lộ stack", "Error handling",
    lines(["Đăng nhập alias có quyền 29", "Mở " + URL.replace(/Petitions$/, "Petitions/khong-co-man")]),
    URL + "/khong-co-man",
    exp({ 2: "Trang lỗi tiếng Việt, có đường quay lại. Không hiện đường dẫn máy chủ, tên bảng, stack trace." })],
];
for (const [priority, name, coverage, steps, testData, expected, pre] of uiCases) {
  add({
    group: G.ui,
    ref: "INT-03",
    caseName: name,
    priority,
    testData,
    steps,
    expectedResult: expected,
    technique: "CL",
    coverage,
    prerequisites: pre,
  });
}
add({
  group: G.ui,
  ref: "INT-03; Q-RESP",
  caseName: "Bố cục trên màn hẹp",
  priority: "P3",
  testData: "Chiều ngang cửa sổ khoảng 390px",
  steps: lines(openSteps(["Thu hẹp cửa sổ trình duyệt"])),
  expectedResult: exp({ 2: pend("Q-RESP", "Chưa có yêu cầu responsive cho màn quản trị.") }),
  technique: "CL",
  coverage: "Validation",
});

// --- UC-03 từ khóa (mục 2.6) ---
function kw(name, priority, coverage, testData, steps, expected) {
  add({
    group: G.kw,
    ref: "INT-03",
    caseName: "Ô từ khóa — " + name,
    priority,
    testData,
    steps: lines(steps),
    expectedResult: expected,
    technique: "CL",
    coverage,
  });
}
kw("để trống thì danh sách không bị siết bởi từ khóa", "P0", "Happy path", "Ô từ khóa trống",
  openSteps(["Xóa trắng ô từ khóa", "Áp dụng tìm"]),
  exp({ 3: "Danh sách tải. Tổng dòng bằng lúc vừa mở màn với cùng các lọc khác." }));
kw("khoảng trắng đầu cuối được cắt, vẫn ra đúng mã", "P1", "Validation", "Chuỗi «  » + mã KN- của dòng đầu + «  »",
  ["Chép mã dòng đầu", "Nhập khoảng trắng, dán mã, rồi thêm khoảng trắng", "Áp dụng tìm"],
  exp({ 3: "Ra đúng dòng của mã đó, giống khi nhập mã không có khoảng trắng." }));
kw("toàn khoảng trắng coi như không nhập", "P1", "Validation", "Chuỗi chỉ gồm dấu cách",
  openSteps(["Nhập năm dấu cách vào ô từ khóa", "Áp dụng tìm"]),
  exp({ 3: "Kết quả giống ô để trống. Không báo lỗi." }));
kw("thẻ script không thực thi, hiện dạng chữ", "P0", "Negative", "document.title='XSS'",
  openSteps(["Nhập <script>document.title='XSS'</script>", "Áp dụng tìm", "Nhìn tiêu đề tab và ô từ khóa"]),
  exp({
    3: "Không đổi tiêu đề tab thành XSS. Bảng không vỡ.",
    4: "Nếu ô hiện lại chuỗi đã gõ thì thấy dạng chữ, không chạy script.",
  }));
kw("chữ và ký tự đặc biệt không làm lỗi trang", "P1", "Negative", "kiến nghị \"!#$^*[]\\\\'{}?\"",
  openSteps(["Nhập kiến nghị \"!#$^*[]\\\\'{}?\"", "Áp dụng tìm"]),
  exp({ 3: "Trang không lỗi. Bảng trống hoặc chỉ dòng nào thật sự chứa chuỗi đó." }));
kw("dán mã hợp lệ vẫn tìm được", "P1", "Positive variation", "Mã KN- chép từ dòng đầu, dán bằng Ctrl+V",
  ["Chép mã dòng đầu", "Xóa ô từ khóa", "Dán bằng Ctrl+V", "Áp dụng tìm"],
  exp({ 4: "Có dòng đúng mã đã dán." }));
kw("chữ, số và tiếng Việt có dấu", "P0", "Happy path", "Từ «kiến nghị»",
  openSteps(["Nhập kiến nghị", "Áp dụng tìm", "Đọc cột nội dung của dòng đầu nếu có"]),
  exp({
    3: "Trang không lỗi.",
    4: "Nếu có dòng, nội dung hoặc mã hoặc tên người gửi chứa chuỗi đã nhập, không phân biệt vị trí nằm giữa câu.",
  }));
kw("một ký tự a", "P2", "Boundary", "Chữ a",
  openSteps(["Nhập a", "Áp dụng tìm"]),
  exp({ 3: "Trang không lỗi. Có dòng thì dòng đó chứa chữ a ở mã, nội dung hoặc tên người gửi." }));
kw("độ dài vượt mức tối đa", "P2", "Boundary", "Chuỗi 2000 chữ a",
  openSteps(["Dán 2000 chữ a vào ô từ khóa", "Áp dụng tìm"]),
  expectedMax());
function expectedMax() {
  return exp({ 3: pend("Q-MAX", "Chưa có số ký tự tối đa của ô từ khóa.") });
}
kw("bấm Enter trong ô từ khóa", "P1", "Positive variation", "Mã KN- của dòng đầu",
  ["Nhập mã dòng đầu vào ô từ khóa", "Bấm Enter khi con trỏ còn trong ô"],
  exp({ 2: "Bấm Enter khi con trỏ còn trong ô thì chạy tìm kiếm, giống bấm nút Lọc. Danh sách chỉ còn hồ sơ khớp từ đã nhập." }));

// --- UC-04 droplist ---
const drops = [
  {
    label: "Chế độ xem",
    def: "Giá trị đang hiện là Đang xử lý.",
    values: "Có đúng hai mục: Đang xử lý và Theo dõi. Không trùng, không thêm mục thứ ba.",
    pick: "Theo dõi",
    match: "Hồ sơ mới vừa tạo, đơn vị mình đã từng giữ nhưng không còn giữ trực tiếp, có trong kết quả. Không chấm hồ sơ có sẵn.",
    order: pend("Q-ORDER-VIEW", "Chưa chốt thứ tự hai mục trong ô Chế độ xem."),
    scroll: "Hai mục, không cần thanh cuộn. Danh sách không bị cắt mất chữ.",
    catalog: "Hai giá trị cố định, không lấy từ danh mục nên không có mục ngừng dùng.",
  },
  {
    label: "Trạng thái",
    def: pend("Q-DEFAULT", "Chưa chốt giá trị mặc định của ô Trạng thái."),
    values: "Có đủ 8 nhãn: " + STATUSES.join(", ") + ". Không trùng nhãn.",
    pick: "Đã xử lý",
    match: "Mọi dòng có nhãn trạng thái Đã xử lý.",
    order: pend("Q-ORDER-ST", "Chưa chốt thứ tự 8 trạng thái."),
    scroll: "Nếu danh sách cao hơn ô thì có thanh cuộn. Đủ đọc 8 nhãn.",
    catalog: "Tám trạng thái là danh sách cố định trong luật đã chốt, không phải mục danh mục bị ngừng.",
  },
  {
    label: "Lĩnh vực",
    def: pend("Q-DEFAULT", "Chưa chốt giá trị mặc định của ô Lĩnh vực."),
    values: pend("Q-LV", "Tài liệu lệch số lĩnh vực (15, 16, 17, 18). Đối chiếu danh mục đang dùng, ghi số đếm, không chấm theo một con số."),
    pick: "Chưa phân loại",
    match: "Mọi dòng có Lĩnh vực = Chưa phân loại.",
    order: pend("Q-ORDER-LV", "Chưa chốt thứ tự lĩnh vực."),
    scroll: "Danh sách dài có thanh cuộn, không vỡ ô.",
    catalog: pend("Q-LV-OFF", "Chưa chốt mục lĩnh vực ngừng dùng còn hiện ở bộ lọc hay không."),
  },
  {
    label: "Cấp thụ lý",
    def: pend("Q-DEFAULT", "Chưa chốt giá trị mặc định của ô Cấp thụ lý."),
    values: "Có Tỉnh và Xã / phường. Không trùng hai nhãn này.",
    pick: "Tỉnh",
    match: "Mọi dòng thuộc cấp Tỉnh.",
    order: pend("Q-ORDER-CAP", "Chưa chốt thứ tự cấp thụ lý."),
    scroll: "Ít mục. Chữ không bị cắt đến mức không đọc được.",
    catalog: "Cấp thụ lý là danh sách cố định, không có mục ngừng dùng trong luật đã chốt.",
  },
  {
    label: "Đơn vị xử lý",
    def: pend("Q-DEFAULT", "Chưa chốt giá trị mặc định của ô Đơn vị xử lý."),
    values: "Không trùng tên. Số mục đối chiếu danh mục đơn vị đang dùng, không chấm theo số 187 cũ nếu danh mục đã đổi.",
    pick: "một đơn vị đang có dòng trên danh sách admin",
    match: "Mọi dòng, kể cả trang cuối, có Đơn vị đang giữ đúng đơn vị đã chọn.",
    order: pend("Q-ORDER-DV", "Chưa chốt thứ tự đơn vị."),
    scroll: "Danh sách dài có thanh cuộn. Cuộn không làm treo trang.",
    catalog: pend("Q-DV-OFF", "Chưa chốt đơn vị ngừng dùng còn hiện trong ô lọc hay không."),
  },
  {
    label: "Hiển thị",
    def: pend("Q-PAGE", "Chưa chốt cỡ trang mặc định."),
    values: "Có đủ 10, 25, 50 và 100. Không trùng.",
    pick: "25",
    match: "Nếu tổng hồ sơ lớn hơn 25 thì trang đầu có đúng 25 dòng. Nếu tổng nhỏ hơn thì trang đầu có đúng bằng tổng.",
    order: pend("Q-ORDER-PAGE", "Chưa chốt thứ tự 10, 25, 50, 100."),
    scroll: "Bốn mục, đọc được hết.",
    catalog: "Bốn cỡ trang cố định, không lấy từ danh mục.",
  },
];

for (const d of drops) {
  const g = G.drop(d.label);
  const ref = "INT-03";
  const base = (name, priority, coverage, testData, steps, expected) => add({
    group: g, ref, caseName: `${d.label} — ${name}`, priority, testData, steps: lines(steps),
    expectedResult: expected, technique: "CL", coverage,
  });
  base("giá trị mặc định khi vừa mở màn", "P0", "Happy path", d.label,
    openSteps([`Đọc ô ${d.label} trước khi chọn mục mới`]),
    exp({ 2: d.def }));
  base("danh sách giá trị", "P1", "Validation", d.label,
    openSteps([`Mở ô ${d.label}`, "Đọc hết các mục"]),
    exp({ 3: d.values }));
  base("thứ tự mục", "P2", "Validation", d.label,
    openSteps([`Mở ô ${d.label}`]),
    exp({ 2: d.order }));
  base("mở rồi bấm ra ngoài thì đóng", "P1", "Positive variation", d.label,
    openSteps([`Mở ô ${d.label}`, "Bấm ra vùng trống của trang"]),
    exp({ 3: "Danh sách đóng. Giá trị ô không đổi." }));
  base("chọn một mục thì ô hiện đúng mục đó", "P0", "Happy path", d.pick,
    openSteps([`Mở ô ${d.label}`, `Chọn ${d.pick}`]),
    exp({ 3: `Ô ${d.label} hiện ${d.pick}. Danh sách đóng.` }));
  base("chọn mục rồi áp dụng lọc", "P0", "Happy path", d.pick,
    openSteps([`Chọn ${d.pick} ở ô ${d.label}`, "Áp dụng lọc", "Đọc trang 1 và trang cuối"]),
    exp({ 3: `Ô vẫn hiện ${d.pick}. ${d.match}` }));
  base("chọn mục khác thì chỉ còn mục mới", "P1", "Positive variation", d.label,
    openSteps([`Chọn mục thứ hai của ô ${d.label}`, "Chọn một mục khác"]),
    exp({ 3: "Ô chỉ hiện mục chọn sau. Mục chọn trước không còn được giữ." }));
  base("Ctrl và Shift không chọn được hai mục", "P2", "Negative", d.label,
    openSteps([`Mở ô ${d.label}`, "Giữ Ctrl và bấm hai mục"]),
    exp({ 3: "Ô chỉ giữ một mục." }));
  base("không chọn mục mới vẫn lọc được", "P1", "Positive variation", "Giữ nguyên " + d.label,
    openSteps([`Không đổi ô ${d.label}`, "Áp dụng lọc"]),
    exp({ 3: `Không báo bắt buộc ở ô ${d.label}. Danh sách vẫn tải.` }));
  base("mục tên dài", "P3", "Validation", d.label,
    openSteps([`Mở ô ${d.label}`, "Tìm mục có tên dài nhất"]),
    exp({ 3: pend("Q-ELLIPSIS", "Chưa chốt tên dài cắt bằng dấu ba chấm và có tooltip hay không.") }));
  base("căn lề so với thiết kế", "P3", "Validation", d.label,
    openSteps([`Nhìn ô ${d.label} và nhãn`]),
    exp({ 2: pend("Q-ALIGN", "Không có prototype để chấm căn lề.") }));
  base("danh sách dài", "P2", "Positive variation", d.label,
    openSteps([`Mở ô ${d.label}`]),
    exp({ 2: d.scroll }));
  base("mở bằng bàn phím", "P2", "Positive variation", "Enter, mũi tên, Esc",
    openSteps([`Đưa con trỏ tới ô ${d.label}`, "Bấm Enter hoặc Space", "Bấm mũi tên xuống", "Bấm Esc"]),
    exp({ 4: pend("Q-KEY", "Chưa có yêu cầu thao tác bàn phím cho ô lọc.") }));
  base("tải lại trang", "P2", "Error handling", d.pick,
    openSteps([`Chọn ${d.pick}`, "Bấm F5", `Đọc ô ${d.label}`]),
    exp({ 3: pend("Q-F5", "Chưa chốt bộ lọc còn giữ sau khi tải lại trang hay không.") }));
  base("mục đã ngừng dùng", "P2", "Validation", d.label,
    openSteps([`Mở ô ${d.label}`]),
    exp({ 2: d.catalog }));
  base("tài khoản có quyền vẫn mở được ô", "P1", "Permission/Role", "QA-AT-mttq-tinh",
    openSteps([`Bấm ô ${d.label}`]),
    exp({ 2: "Ô mở được. Không bị khóa với tài khoản có quyền xem hồ sơ." }));
  base("sau khi lọc, giá trị đã chọn vẫn còn", "P1", "Positive variation", d.pick,
    openSteps([`Chọn ${d.pick}`, "Áp dụng lọc", `Đọc lại ô ${d.label}`]),
    exp({ 3: `Ô ${d.label} vẫn hiện giá trị đã chọn.` }));
}

// --- UC-05 ngày ---
function dateCase(field, name, priority, coverage, testData, steps, expected) {
  add({
    group: G.date,
    ref: "INT-03",
    caseName: `${field} — ${name}`,
    priority,
    testData,
    steps: lines(steps),
    expectedResult: expected,
    technique: "BVA",
    coverage,
  });
}
for (const field of ["Từ ngày", "Đến ngày"]) {
  dateCase(field, "mặc định khi mở màn", "P1", "Happy path", field,
    openSteps([`Đọc ô ${field}`]),
    exp({ 2: pend("Q-DATE-DEF", "Chưa chốt ô khoảng thời gian để trống hay lấy ngày hiện tại.") }));
  dateCase(field, "để trống vẫn xem được danh sách", "P1", "Positive variation", "Ô trống",
    openSteps([`Xóa ô ${field} nếu đang có chữ`, "Áp dụng lọc"]),
    exp({ 3: "Không báo bắt buộc. Danh sách vẫn tải." }));
  dateCase(field, "chọn trên lịch thì hiện đúng ngày", "P0", "Happy path", "15/01/2026",
    openSteps([`Mở lịch của ô ${field}`, "Chọn 15/01/2026"]),
    exp({ 3: "Lịch đóng. Ô hiện 15/01/2026." }));
  dateCase(field, "gõ 13/01/2026 theo tháng trước ngày", "P1", "Negative", "01/13/2026",
    openSteps([`Gõ 01/13/2026 vào ô ${field}`, "Rời ô"]),
    exp({ 3: "Có thông báo lỗi tiếng Việt. Ô không tự xóa im lặng chuỗi vừa gõ." }));
  dateCase(field, "gõ chuỗi chữ", "P1", "Negative", "abcdefgh",
    openSteps([`Gõ abcdefgh vào ô ${field}`, "Rời ô"]),
    exp({ 3: "Có thông báo lỗi. Ô không tự xóa im lặng." }));
  dateCase(field, "ngày không có 32/04/2009", "P1", "Negative", "32/04/2009",
    openSteps([`Gõ 32/04/2009 vào ô ${field}`, "Rời ô"]),
    exp({ 3: "Có thông báo lỗi. Không lọc như thể đó là một ngày hợp lệ." }));
  dateCase(field, "29/02/1983 không phải năm nhuận", "P1", "Boundary", "29/02/1983",
    openSteps([`Gõ 29/02/1983 vào ô ${field}`, "Rời ô"]),
    exp({ 3: "Có thông báo lỗi." }));
  dateCase(field, "29/02/1980 là năm nhuận", "P1", "Boundary", "29/02/1980",
    openSteps([`Gõ 29/02/1980 vào ô ${field}`, "Rời ô"]),
    exp({ 3: "Ô nhận ngày 29/02/1980. Không báo lỗi." }));
  dateCase(field, "29/02/2000 hợp lệ, 29/02/1900 không hợp lệ", "P2", "Boundary", "29/02/2000 và 29/02/1900",
    openSteps([`Gõ 29/02/2000 vào ô ${field}`, "Xóa, gõ 29/02/1900"]),
    exp({ 2: "29/02/2000 được nhận.", 3: "29/02/1900 bị báo lỗi." }));
  dateCase(field, "năm 0999 và 99999", "P2", "Boundary", "01/02/0999 ; 01/02/99999",
    openSteps([`Gõ 01/02/0999 vào ô ${field}`, "Xóa, gõ 01/02/99999"]),
    exp({ 3: pend("Q-YEAR", "Chưa chốt cận năm của ô ngày.") }));
  dateCase(field, "bấm ra ngoài hoặc Esc thì lịch đóng", "P2", "Positive variation", field,
    openSteps([`Mở lịch ô ${field}`, "Bấm Esc", `Mở lại lịch ô ${field}`, "Bấm ra ngoài"]),
    exp({ 3: "Lịch đóng.", 5: "Lịch đóng." }));
}
dateCase("Khoảng", "từ ngày sau đến ngày", "P1", "Negative", "Từ 31/01/2026, đến 15/01/2026",
  openSteps(["Nhập từ ngày 31/01/2026", "Nhập đến ngày 15/01/2026", "Áp dụng lọc"]),
  exp({ 4: "Có thông báo từ ngày không được sau đến ngày, hoặc không áp dụng khoảng ngược. Danh sách không lấy ngày ngoài khoảng người dùng đọc được." }));
dateCase("Khoảng", "chỉ nhập từ ngày", "P1", "Positive variation", "Từ 01/01/2026, đến ngày trống",
  openSteps(["Nhập từ ngày 01/01/2026", "Để trống đến ngày", "Áp dụng lọc"]),
  exp({ 4: pend("Q-ONE-SIDE", "Chưa chốt chỉ nhập một đầu khoảng thì lọc thế nào.") }));
dateCase("Khoảng", "cuối ngày vẫn tính vào đến ngày", "P1", "Boundary", "Hồ sơ có Ngày tiếp nhận đúng ngày đến",
  ["Tìm một dòng có ngày tiếp nhận D", "Đặt đến ngày = D và từ ngày = D", "Áp dụng lọc"],
  exp({ 3: "Dòng đó còn. Khoảng gồm cả ngày cuối, không cắt ở 00:00 của ngày đến." }));

// --- UC-07 lưới ---
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Đủ cột và đúng thứ tự đã khảo sát",
  priority: "P1",
  testData: "Tám cột đã ghi ngày 2026-08-10",
  steps: lines(openSteps(["Đọc tiêu đề cột từ trái sang phải"])),
  expectedResult: exp({
    2: "Đúng thứ tự: Ngày tiếp nhận, Người gửi, Địa bàn / Cấp thụ lý, Lĩnh vực, Nội dung phản ánh/kiến nghị, Trạng thái / Giai đoạn, Đơn vị đang giữ, Thao tác.",
  }),
  technique: "CL",
  coverage: "Happy path",
});
add({
  group: G.grid,
  ref: "INT-03; Q-STT",
  caseName: "Số thứ tự sang trang 2",
  priority: "P3",
  testData: "Hiển thị = 10",
  steps: lines(openSteps(["Nếu có cột số thứ tự, đọc số dòng cuối trang 1", "Sang trang 2, đọc số dòng đầu"])),
  expectedResult: exp({ 3: pend("Q-STT", "Bảng đã khảo sát không có cột số thứ tự. Nếu UI có cột này thì chưa chốt sang trang có đếm tiếp hay đếm lại.") }),
  technique: "CL",
  coverage: "Validation",
});
for (const size of [10, 25, 50, 100]) {
  add({
    group: G.grid,
    ref: "INT-03",
    caseName: `Cỡ trang ${size} — trang đầu không vượt quá ${size} dòng`,
    priority: size === 10 ? "P1" : "P2",
    testData: "Hiển thị = " + size,
    steps: lines([`Chọn Hiển thị = ${size}`, "Đếm dòng trang 1", "Nếu có trang 2, đếm dòng trang 2 và bấm Trước"]),
    expectedResult: exp({
      2: `Trang 1 có tối đa ${size} dòng. Nếu tổng lớn hơn ${size} thì trang 1 có đúng ${size} dòng.`,
      3: "Trang 2 không lặp mã của trang 1. Nút về trang trước từ trang 2 trở lại đúng các mã trang 1.",
    }),
    technique: "BVA",
    coverage: "Boundary",
  });
}
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Trang đầu — nút trang trước không đi được",
  priority: "P1",
  testData: "Đang ở trang 1",
  steps: lines(openSteps(["Ở trang 1, bấm nút trang trước"])),
  expectedResult: exp({ 2: "Vẫn ở trang 1. Nút trang trước không bấm được, hoặc bấm không đổi dữ liệu." }),
  technique: "BVA",
  coverage: "Boundary",
});
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Trang cuối — nút trang sau không đi được",
  priority: "P1",
  testData: "Trang cuối của bộ lọc hiện tại",
  steps: lines(openSteps(["Đi tới trang cuối", "Bấm nút trang sau"])),
  expectedResult: exp({ 3: "Vẫn ở trang cuối. Không hiện thêm một trang không có dòng." }),
  technique: "BVA",
  coverage: "Boundary",
});
add({
  group: G.grid,
  ref: "INT-03; Q-PAGENO",
  caseName: "Nhập số trang 0, số âm, chữ",
  priority: "P2",
  testData: "0 ; -1 ; abc",
  steps: lines(openSteps(["Nếu có ô nhập số trang, lần lượt nhập 0, -1, abc"])),
  expectedResult: exp({ 2: pend("Q-PAGENO", "Chưa chốt màn có ô nhập số trang hay không, và giá trị sai được xử lý ra sao.") }),
  technique: "EP",
  coverage: "Negative",
});
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Nội dung dài và ký tự < > không vỡ hàng",
  priority: "P2",
  testData: "Dòng có nội dung dài trên danh sách thật. Không tạo hồ sơ công dân để lấy dữ liệu này",
  steps: lines(openSteps(["Tìm một dòng nội dung bị cắt", "Rê chuột vào ô nội dung nếu có tooltip", "Nhìn hàng nào chứa ký tự < hoặc >"])),
  expectedResult: exp({
    2: "Hàng không cao tràn sang hàng dưới.",
    3: pend("Q-ELLIPSIS", "Chưa chốt có tooltip khi cắt nội dung hay không."),
    4: "Ký tự < > hiện dạng chữ, không làm vỡ bảng.",
  }),
  technique: "CL",
  coverage: "Negative",
});
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Từ khóa không có xyz123khongtontai — bảng trống có câu chữ",
  priority: "P1",
  testData: "xyz123khongtontai",
  steps: lines(openSteps(["Nhập xyz123khongtontai", "Áp dụng tìm"])),
  expectedResult: exp({ 3: "Không có dòng dữ liệu. Có câu tiếng Việt cho biết không có hồ sơ. Bộ lọc khác vẫn hiện." }),
  technique: "EP",
  coverage: "Negative",
});
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Cột ngày đúng định dạng đang hiện trên màn",
  priority: "P2",
  testData: "Cột Ngày tiếp nhận",
  steps: lines(openSteps(["Đọc 5 giá trị cột Ngày tiếp nhận"])),
  expectedResult: exp({ 2: "Cùng một dạng ngày, đọc được ngày tháng năm. Ô không có ngày thì một ký hiệu thống nhất, không để raw null." }),
  technique: "CL",
  coverage: "Output conformance",
});
add({
  group: G.grid,
  ref: "INT-03",
  caseName: "Mất mạng lúc tải lại — câu đã gõ còn trong ô",
  priority: "P2",
  testData: "Từ khóa kiến nghị. Ngắt mạng của máy kiểm thử, không tắt server",
  steps: lines(openSteps(["Nhập kiến nghị", "Ngắt mạng", "Tải lại trang"])),
  expectedResult: exp({ 4: "Có báo không tải được. Ô từ khóa vẫn còn chữ kiến nghị nếu trang không bị thay bằng trang lỗi trắng." }),
  technique: "EG",
  coverage: "Error handling",
});

// --- UC-09 an toàn ---
function sec(name, priority, testData, steps, expected, coverage) {
  add({
    group: G.sec,
    ref: "INT-03",
    caseName: name,
    priority,
    testData,
    steps: lines(steps),
    expectedResult: expected,
    technique: "EG",
    coverage,
  });
}
sec("Ô từ khóa — ' OR '1'='1 không trả cả danh sách", "P0", "' OR '1'='1",
  openSteps(["Ghi tổng dòng khi ô từ khóa trống", "Nhập ' OR '1'='1", "Áp dụng tìm"]),
  exp({ 3: "Tổng dòng không bằng tổng lúc ô trống, trừ khi thật sự không có hồ sơ. Không lộ lỗi SQL, tên bảng." }),
  "Negative");
sec("Ô từ khóa — union select không lộ bảng khác", "P0", "' union select * from users--",
  openSteps(["Nhập ' union select * from users--", "Áp dụng tìm"]),
  exp({ 3: "Không hiện dữ liệu tài khoản. Không lộ tên bảng. Bảng hồ sơ trống hoặc báo không thấy." }),
  "Negative");
sec("Ô từ khóa — cặp AND 1=1 và AND 1=2 cho cùng kết quả", "P1", "' AND 1=1-- và ' AND 1=2--",
  openSteps(["Nhập ' AND 1=1-- rồi áp dụng, ghi số dòng", "Đổi thành ' AND 1=2--, ghi số dòng"]),
  exp({ 3: "Hai lần cho cùng số dòng và cùng kiểu trang. Không lệch vì câu lệnh được chạy." }),
  "Negative");
sec("Ô từ khóa — dấu nháy đơn không lộ lỗi SQL", "P1", "Dấu '",
  openSteps(["Nhập một dấu '", "Áp dụng tìm"]),
  exp({ 3: "Thông báo nếu có thì tiếng Việt. Không có tên bảng, câu SQL, phiên bản cơ sở dữ liệu." }),
  "Negative");
sec("Tham số URL danh sách gắn script", "P1", "<script>document.title='XSS'</script> trên query",
  ["Đăng nhập", "Mở " + URL + "?keyword=%3Cscript%3Edocument.title%3D%27XSS%27%3C%2Fscript%3E", "Đọc tiêu đề tab"],
  exp({ 3: "Tiêu đề tab không thành XSS. Nếu chữ hiện trên trang thì là dạng text." }),
  "Negative");
sec("Hết phiên rồi bấm lọc", "P0", "Đăng xuất ở tab khác",
  openSteps(["Mở thêm một tab, đăng xuất ở tab đó", "Quay lại tab danh sách, áp dụng lọc"]),
  exp({ 3: "Về trang đăng nhập. Không còn thấy tên người gửi trên bảng." }),
  "Error handling");

sec("Payload chờ 5 giây trong ô từ khóa", "P2", "' OR SLEEP(5)--",
  openSteps(["Nhập ' OR SLEEP(5)--", "Áp dụng tìm, canh thời gian"]),
  exp({ 3: "Thời gian trả về không tăng thêm khoảng 5 giây so với một từ khóa vô hại." }),
  "Negative");

const groupRank = [
  G.hp, G.ui, G.kw,
  ...drops.map((d) => G.drop(d.label)),
  G.date, G.mix, G.grid, G.scope, G.sec,
];
rows.sort((a, b) => groupRank.indexOf(a.group) - groupRank.indexOf(b.group));
rows.forEach((r, i) => {
  r.id = "INT03_" + String(i + 1).padStart(3, "0");
});

const pri = {};
const cov = {};
let pending = 0;
for (const r of rows) {
  pri[r.priority] = (pri[r.priority] || 0) + 1;
  cov[r.coverage] = (cov[r.coverage] || 0) + 1;
  if (r.expectedResult.includes("[PENDING")) pending += 1;
}

const byQ = {};
for (const r of rows) {
  const ids = r.expectedResult.match(/Q-[A-Z0-9-]+/g) || [];
  for (const q of ids) {
    byQ[q] = byQ[q] || [];
    if (!byQ[q].includes(r.id)) byQ[q].push(r.id);
  }
}

function writeDocs() {
  const qLines = Object.keys(byQ).sort().map((q) => {
    const ids = byQ[q];
    return `- ${q}: ${ids.length} case (${ids.slice(0, 8).join(", ")}${ids.length > 8 ? ", …" : ""})`;
  });
  fs.writeFileSync(path.join(DIR, `questions_INT-03_${DAY}.md`),
    `# Câu chưa chốt — INT-03 Hồ sơ kiến nghị\n\nCase đã có trong sheet. Kỳ vọng ghi PENDING thì lúc chạy là Blocked.\n\n${qLines.join("\n")}\n`);

  fs.writeFileSync(path.join(DIR, `charters_INT-03_${DAY}.md`), `# Charter ET-01 — Danh sách hồ sơ kiến nghị

Khám phá: đổi lần lượt Chế độ xem, Trạng thái, Lĩnh vực, Cấp thụ lý, Đơn vị xử lý, khoảng ngày, cỡ trang, rồi mở một dòng và quay lại.
Bằng: ${URL}, alias QA-AT-mttq-tinh.
Để phát hiện: bộ lọc mất sau khi xem chi tiết, thẻ thống kê lệch tổng dòng, nhầm ô Chế độ xem với ô Trạng thái.
Timebox: 30 phút.
Không đụng: xóa hồ sơ công dân, import, tạo hồ sơ, payload phá bảng.

## Phiếu phiên

| Mục | Ghi |
|---|---|
| Người chạy | |
| Thời điểm | |
| Việc đã làm | |
| Lỗi thấy | |
| Câu chưa chốt | |
`);

  const happy = rows.filter((r) => r.coverage === "Happy path");
  const biz = rows.filter((r) => r.group === G.hp);
  fs.writeFileSync(path.join(DIR, `blueprint_INT-03_${DAY}.md`), `# Blueprint INT-03 — Hồ sơ kiến nghị

Ngày: ${DAY}. Sheet «${SHEET}» trong testcase_MTTQ.xlsx.

Nguồn: \`Danh sách chức năng.xlsx\`, dòng **INT-03** «Danh sách hồ sơ nội bộ» — lọc, tìm kiếm, phân trang backend, phạm vi theo vai trò. Màn tương ứng là menu **Hồ sơ kiến nghị**, \`${URL}\`.

## Không đưa vào sheet

- INT-04 chi tiết, nút theo bước, file, lịch sử xử lý (trừ một lần mở để kiểm hồ sơ Theo dõi).
- INT-05 form nhập tay, INT-07 lý do hủy, INT-08 import.
- INT-02 ma trận 12 vai trò. Sheet này chỉ giữ phạm vi dữ liệu của danh sách.
- Email, mật khẩu, upload, rich text, checkbox, radio: màn danh sách không có.
- Nút Làm mới: tài liệu màn này không mô tả nút đó, không lấy kỳ vọng «giữ bộ lọc» của mục 13.3.
- Xuất file: không thấy trong mô tả INT-03.
- Payload xóa bảng: UAT có dữ liệu công dân, không đưa case DROP.

## Happy path

| Việc | Case |
|---|---|
| Nhóm đường thành công của danh sách | ${biz.map((r) => r.id).join(", ")} |
| Case happy path ở các control | ${happy.map((r) => r.id).join(", ")} |

Tổng ${rows.length} case. Happy path ${happy.length}. PENDING ${pending}.
${Object.entries(pri).map(([k, v]) => k + " " + v).join(" · ")}
`);

  fs.writeFileSync(path.join(DIR, `report_INT-03_${DAY}.md`), `# Báo cáo sinh case INT-03

1. Requirement — INT-03 Danh sách hồ sơ nội bộ, actor cán bộ có quyền, mô tả: lọc, tìm kiếm, phân trang backend, phạm vi theo vai trò.
2. Business rules — R-01 Chế độ xem Đang xử lý / Theo dõi; 8 trạng thái; cấp Tỉnh đi quy trình 6 bước, cấp xã 4 bước; thẻ đếm trong chế độ xem đang chọn; xóa mềm không nằm ở danh sách thường.
3. Scope — Một màn danh sách. Không gồm chi tiết, nhập tay, import.
4. Techniques — CL theo control, BVA cho ngày và cỡ trang, DT cho lọc giao, AUTHZ cho phạm vi, EG cho tìm độc hại.
5. Test data — Mã KN- lấy trên màn, alias QA-AT-*, tiền tố QA-AUTOTEST, chuỗi thăm dò script và SQL. Không bịa mã hồ sơ.
6. Scenarios — 9 nhóm trong sheet.
7. Detailed cases — sheet «${SHEET}», ${rows.length} case.
8. Coverage — blueprint_INT-03_${DAY}.md.
9. Gap — ${pending} case PENDING vì thiếu số hoặc thiếu câu chốt.
10. Review — chưa có vòng Jordan riêng vì yêu cầu là ghi sheet trong lượt này.
11. Pending — questions_INT-03_${DAY}.md.
12. Summary — ${rows.length} case. ${Object.entries(pri).map(([k, v]) => k + " " + v).join(" · ")}. ${Object.entries(cov).map(([k, v]) => k + " " + v).join(" · ")}.
`);
}

async function writeWorkbook() {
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
  const widths = [14, 22, 62, 12, 42, 42, 62, 62, 12, 20, 14, 55];
  ws.columns = headers.map((header, i) => ({ header, width: widths[i] }));
  const header = ws.getRow(1);
  header.height = 22;
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F4E79" } };
  header.alignment = { vertical: "middle", wrapText: true };
  ws.views = [{ state: "frozen", ySplit: 1 }];

  let current = "";
  for (const tc of rows) {
    if (tc.group !== current) {
      current = tc.group;
      const g = ws.addRow([tc.group]);
      ws.mergeCells(g.number, 1, g.number, 12);
      g.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2E75B6" } };
      g.getCell(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      g.height = 20;
    }
    const r = ws.addRow([
      tc.id, tc.ref, tc.caseName, tc.priority, tc.prerequisites, tc.testData,
      tc.steps, tc.expectedResult, tc.technique, tc.coverage, "", "",
    ]);
    r.alignment = { wrapText: true, vertical: "top" };
    const nLine = Math.max(tc.steps.split("\n").length, tc.expectedResult.split("\n").length, 2);
    r.height = Math.min(96, 15 * nLine);
    r.getCell(11).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"Passed,Failed,Blocked,Not test"'],
    };
  }

  const ov = wb.getWorksheet("Tổng quan");
  const names = [];
  ov.eachRow((row, i) => names.push({ i, v: String(row.getCell(1).value || "") }));
  const exists = names.some((x) => x.v === SHEET);
  if (!exists) {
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
}

const ids = new Set(rows.map((r) => r.id));
if (ids.size !== rows.length) throw new Error("Trùng ID");
writeDocs();
await writeWorkbook();
console.log(`Sheet «${SHEET}»: ${rows.length} case, PENDING ${pending}`);
console.log(Object.entries(pri).map(([k, v]) => k + " " + v).join(" · "));
