// Áp kỳ vọng QA đã quyết (D-08) lên các case PENDING của PUB-01. Chạy: node ap-quyet-dinh-pending.js [--dry]
// Chỉ đụng cột «Kết quả mong đợi» của case có [PENDING ...] và có quyết định; giữ nguyên mọi cột/định dạng khác.
const path = require("path");
const ExcelJS = require("C:/Users/qctec/AppData/Local/Temp/qc-xlsx/node_modules/exceljs");

const WB = process.env.PUB_XLSX || path.join(__dirname, "..", "testcase_MTTQ.xlsx");
const SHEET = process.env.PUB_SHEET || "PUB-01 Dashboard công khai";
const DRY = process.argv.includes("--dry");

// Còn chờ người trả lời — giữ nguyên PENDING.
const GIU_PENDING = new Set([]);
const CASE_GIU = {};

const ID_RIENG = {
  PUB01_040:
    "Danh sách Năm gồm 2026, 2025, 2024, 2023, 2022 (giảm dần), không trùng, không mục rỗng; mặc định «Năm 2026». D-09.",
  PUB01_056:
    "Danh sách Tháng gồm «Cả năm» rồi Tháng 1 đến Tháng 12 đủ 12 tháng (tăng dần), không trùng, không mục rỗng; mặc định «Cả năm». Không ẩn tháng chưa tới. D-09.",
  PUB01_278: "Có 9 bản ghi khớp lọc: chỉ 1 trang với 9 dòng, không có trang 2, nút «trang sau» tắt. D-09: 10 dòng mỗi trang.",
  PUB01_279: "Có đúng 10 bản ghi khớp lọc: chỉ 1 trang với 10 dòng, không có trang 2 rỗng. D-09: 10 dòng mỗi trang.",
  PUB01_280: "Có 11 bản ghi khớp lọc: trang 1 có 10 dòng, trang 2 có đúng 1 dòng. D-09: 10 dòng mỗi trang.",
  PUB01_284: "Mặc định mỗi trang hiện tối đa 10 dòng. D-09.",
  PUB01_231: "Có nhiều hơn một trang: sang trang 2 vẫn là kết quả của bộ lọc đang áp, các ô lọc giữ nguyên giá trị, không quay về toàn bộ danh sách.",
  PUB01_250: "Có nhiều hơn một trang: sang trang 2 vẫn là kết quả của bộ lọc đang áp, các ô lọc giữ nguyên giá trị, không quay về toàn bộ danh sách.",
  PUB01_266: "Thứ tự sắp xếp giữ nguyên khi sang trang: dòng đầu trang 2 nối tiếp dòng cuối trang 1 theo chiều đang sắp, không trùng và không sót dòng giữa hai trang.",
  PUB01_281: "Bấm trang sau thì sang trang kế tiếp; ở trang cuối nút «trang sau» bị tắt, bấm không có tác dụng, không lỗi.",
  PUB01_282: "Bấm trang trước thì về trang liền trước; ở trang đầu nút «trang trước» bị tắt, bấm không có tác dụng, không lỗi.",
  PUB01_283: "Chuyển trang giữ nguyên các ô lọc và chiều sắp xếp đang áp; danh sách trang mới vẫn khớp bộ lọc.",
  PUB01_285: "Nếu giao diện có hiện tổng số hồ sơ thì tổng bằng số hồ sơ khớp bộ lọc hiện hành và đổi theo mỗi lần lọc. Nếu không hiện tổng thì ghi TC đề xuất, không chấm Không đạt.",
  PUB01_286: "Số trang 0, âm, quá lớn, chữ: giao diện không cho nhập hoặc tự về trang hợp lệ (trang 1 hoặc trang cuối). Không lỗi 5xx, không trang trắng, không dòng lạ.",
  PUB01_240: "Mặc định ngày tiếp nhận mới nhất ở trên. Bấm nút «Ngày tiếp nhận» đổi sang cũ nhất trước, bấm lần nữa quay lại mới nhất trước; mỗi lần bấm danh sách về trang 1 và các dòng sắp đúng theo ngày.",
  PUB01_265: "Mặc định ngày tiếp nhận mới nhất ở trên cùng, giảm dần xuống dưới; hai dòng cùng ngày không đổi chỗ giữa các lần tải.",
  PUB01_259: "Cột trạng thái hiện nhãn tiếng Việt có dấu, thuộc cùng tập nhãn với droplist «Trạng thái»; không hiện mã thô, null, undefined; trạng thái trên trang chi tiết trùng với cột này.",
  PUB01_263: "Hồ sơ chưa gán đơn vị hiện «—» (cùng ký hiệu với cột Địa bàn trống trên trang này); hồ sơ đã gán hiện đúng tên đơn vị; không hiện null, undefined, ô vỡ.",
  PUB01_269: "Nếu danh sách có cột STT: STT trang 2 nối tiếp STT dòng cuối trang 1, tăng liên tục, không đặt lại về 1, không trùng.",
  PUB01_270: "Chữ dài bị cắt bằng «...» trong ô, hàng không vỡ, không cuộn ngang; rê chuột vào hiện đủ nội dung. Số ký tự bị cắt không chấm.",
  PUB01_289: "Mã hồ sơ là liên kết thật (có href /ho-so/{mã}); chuột phải có «Mở liên kết trong thẻ mới» và thẻ mới mở đúng trang chi tiết của mã đó.",
  PUB01_290: "Bấm thường mở trang chi tiết ngay trong cùng thẻ, không bật cửa sổ mới; nút Back của trình duyệt về lại dashboard.",
  PUB01_295: "Mã không tồn tại và mã hồ sơ đã hủy cho cùng một kiểu phản hồi «không tìm thấy» (HTTP 404 hoặc thông báo trống). Không lộ stack trace, câu SQL, đường dẫn máy chủ, người gửi, số điện thoại, email, lý do hủy hay ghi chú nội bộ.",
  PUB01_296: "Hồ sơ có tệp công khai: hiện liên kết tải, bấm tải được (HTTP 200), tên và loại tệp đúng, mở được. Tệp không công khai thì không hiện. Chưa có hồ sơ có tệp công khai thì ghi BLOCKED, không bịa dữ liệu.",
};

const THEO_MA = {
  "Q-YEAR": () =>
    "Ngày ngoài khoảng 2022–2026 (VD 01/01/2021, 31/12/2027) không bị chặn (D-09): lịch và ô nhập nhận ngày, không báo lỗi vì khoảng năm. Bấm Lọc thì danh sách lọc đúng theo khoảng ngày, không có hồ sơ thì hiện thông báo trống. Không lỗi 5xx, không treo.",
  "Q-F5": (c) =>
    `F5 không giữ bộ lọc (D-09): trang tải lại về mặc định, ${c} về giá trị mặc định (Năm 2026, Tháng «Cả năm», các bộ lọc khác «Tất cả», ô tìm và ô ngày trống), danh sách về trang 1. Không lỗi, không trang trắng.`,
  "Q-KEY": (c) =>
    `Tab đưa focus vào ${c}, có viền focus nhìn thấy. Enter hoặc mũi tên xuống mở danh sách; mũi tên lên/xuống di chuyển mục đang chọn; Enter chọn mục và đóng danh sách; Esc đóng danh sách và giữ nguyên giá trị cũ. Không có lỗi console.`,
  "Q-INACTIVE": () =>
    "Không áp dụng: Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng hoạt động. Đề nghị loại case khỏi bộ chạy.",
  "Q-TOOLTIP": () =>
    "Giá trị dài bị cắt bằng «...» thì rê chuột vào hiện tooltip đủ chữ; giá trị ngắn không bị cắt và không có tooltip thừa.",
  "Q-ALIGN": () =>
    "Chữ trong ô và trong danh sách căn trái, cùng kiểu với các droplist và combobox khác trên thanh lọc; không lệch hàng với ô bên cạnh.",
  "Q-CATALOG": (c) =>
    `Danh sách ${c} không có mục trùng, không mục rỗng, không hiện mã nội bộ hay chữ null/undefined; mục đầu là giá trị mặc định; mỗi mục đối chiếu được với giá trị thật trên cột tương ứng của danh sách hồ sơ.`,
  "Q-CONTAINS": () =>
    "Danh sách thu hẹp theo các mục CHỨA chuỗi gõ ở bất kỳ vị trí nào, không phân biệt chữ hoa/chữ thường; chọn một mục thì ô nhận đúng mục đó.",
  "Q-EMPTYLIST": () =>
    "Danh sách hiện dòng thông báo không có kết quả (VD «Không tìm thấy»), không có mục nào để chọn, không lỗi; xóa chữ gõ thì danh sách đầy đủ trở lại.",
  "Q-CLEAR": (c) =>
    `Có cách đưa ${c} về giá trị mặc định (chọn lại «Tất cả» hoặc nút xóa); bộ lọc không bắt buộc nên không báo lỗi; sau khi bấm Lọc danh sách không còn lọc theo ${c}.`,
  "Q-BLUR": () =>
    "Bấm ra ngoài thì danh sách đóng; chữ gõ dở bị bỏ; ô hiện lại giá trị đã chọn trước đó (hoặc mặc định nếu chưa chọn); bộ lọc đang áp không đổi.",
  "Q-PARTIAL": (c) =>
    `Chữ gõ dở mà chưa chọn mục không được dùng làm giá trị lọc: bấm Lọc thì lọc theo giá trị đã chọn trước đó (hoặc không lọc theo ${c}), không lọc theo chuỗi gõ, không báo lỗi.`,
  "Q-MAX": () =>
    "Quy chuẩn không ghi ngưỡng nên không chấm theo con số. Gõ chuỗi dài: không lỗi, không treo, không vỡ giao diện, không 5xx; danh sách báo không có kết quả. Ghi lại số ký tự ô nhận được làm số đo.",
  "Q-TODAY": () =>
    "Lịch mở ở ngày hiện tại theo đồng hồ máy người dùng (máy test đặt GMT+7 nên trùng giờ Việt Nam, QC-CHUNG-02), ngày hôm nay được tô nổi; chưa chọn thì ô vẫn trống.",
};

function tenCtrl(name) {
  const m = name.match(/^(?:Droplist|Combobox)\s+(.+?)\s+—/);
  return m ? m[1] : name.split(" — ")[0];
}

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(WB);
  const ws = wb.getWorksheet(SHEET);
  const dau = {};
  ws.getRow(1).eachCell((c, i) => (dau[String(c.value).trim()] = i));
  const cId = dau["ID"];
  const cName = dau["Tên Test Case (scenario)"];
  const cExp = dau["Kết quả mong đợi"];

  const log = { sua: 0, giu: [], khongCoQuyetDinh: [] };
  ws.eachRow((row, n) => {
    const id = String(row.getCell(cId).value || "");
    if (!/^PUB01_\d+$/.test(id)) return;
    const cell = row.getCell(cExp);
    const text = String(cell.value || "");
    if (!text.includes("[PENDING")) return;

    const code = (text.match(/PENDING\s+(Q-[A-Z0-9-]+)/) || [])[1] || "PENDING";
    if (CASE_GIU[id] || GIU_PENDING.has(code)) {
      log.giu.push(id);
      return;
    }
    const buoc = (text.match(/^(\d+)\./) || [])[1] || "";
    const ctrl = tenCtrl(String(row.getCell(cName).value || ""));
    let kyVong = ID_RIENG[id];

    if (!kyVong && (id === "PUB01_194" || id === "PUB01_211")) {
      kyVong =
        id === "PUB01_194"
          ? "Chỉ điền «Từ ngày»: lọc hồ sơ tiếp nhận từ ngày đó trở đi. Không báo lỗi bắt buộc nhập đủ cặp."
          : "Chỉ điền «Đến ngày»: lọc hồ sơ tiếp nhận đến hết ngày đó trở về trước. Không báo lỗi bắt buộc nhập đủ cặp.";
    }
    if (!kyVong && code === "Q-INCLUSIVE") {
      kyVong =
        "Không báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu», vì hai ngày bằng nhau vẫn hợp lệ. QC-CHUNG-01. Danh sách gồm cả hồ sơ tiếp nhận trong ngày 15/01/2026 (tính trọn ngày đến hết 23:59:59 GMT+7).";
    }
    if (!kyVong && THEO_MA[code]) kyVong = THEO_MA[code](ctrl);

    if (!kyVong) {
      log.khongCoQuyetDinh.push(id + " " + code);
      return;
    }
    const ma = id === "PUB01_194" || id === "PUB01_211" ? "PENDING" : code;
    cell.value = `${buoc}. ${kyVong} [QĐ-QA ${ma}]`;
    log.sua += 1;
  });

  console.log(JSON.stringify({ dry: DRY, sua: log.sua, giuPending: log.giu.length, giuIds: log.giu, khongCoQuyetDinh: log.khongCoQuyetDinh }));
  if (!DRY) await wb.xlsx.writeFile(WB);
})();
