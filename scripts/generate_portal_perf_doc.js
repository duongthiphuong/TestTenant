const fs = require('fs');
const path = require('path');
const docx = require('docx');
const {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  HeadingLevel,
  Header,
  Footer,
  PageNumber,
  ShadingType,
} = docx;

// Helper styling constants
const COLOR_PRIMARY = "003366";   // Navy
const COLOR_SECONDARY = "006699"; // Blue
const COLOR_HEADER_BG = "E6EEF4"; // Light Ice Blue
const COLOR_ALT_BG = "F7FAFC";    // Very light grey/blue
const COLOR_BORDER = "B0C4DE";    // Light Steel Blue
const COLOR_TEXT = "222222";      // Dark slate

const fontBase = "Arial";

function createHeaderPara(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    text: text,
    heading: level,
    spacing: { before: 240, after: 120 },
  });
}

function createTextPara(text, options = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    alignment: options.alignment || AlignmentType.LEFT,
    children: [
      new TextRun({
        text: text,
        font: fontBase,
        size: options.size || 22, // 11pt
        bold: !!options.bold,
        italics: !!options.italics,
        color: options.color || COLOR_TEXT,
      }),
    ],
  });
}

function createBulletPara(boldPrefix, text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({
        text: boldPrefix + " ",
        font: fontBase,
        size: 22,
        bold: true,
        color: COLOR_PRIMARY,
      }),
      new TextRun({
        text: text,
        font: fontBase,
        size: 22,
        color: COLOR_TEXT,
      }),
    ],
  });
}

function createCell(text, options = {}) {
  const isHeader = !!options.isHeader;
  return new TableCell({
    width: options.width ? { size: options.width, type: WidthType.PERCENTAGE } : undefined,
    shading: {
      type: ShadingType.CLEAR,
      fill: isHeader ? (options.bg || COLOR_HEADER_BG) : (options.bg || "FFFFFF"),
    },
    margins: {
      top: 100,
      bottom: 100,
      left: 140,
      right: 140,
    },
    children: [
      new Paragraph({
        alignment: options.alignment || (isHeader ? AlignmentType.CENTER : AlignmentType.LEFT),
        children: [
          new TextRun({
            text: text,
            font: fontBase,
            bold: isHeader || !!options.bold,
            size: isHeader ? 21 : 20, // 10.5pt or 10pt
            color: isHeader ? COLOR_PRIMARY : COLOR_TEXT,
          }),
        ],
      }),
    ],
  });
}

function createStyledTable(rowsData, colWidths, headers) {
  const tableRows = [];

  // Header row
  if (headers && headers.length > 0) {
    const headerCells = headers.map((h, i) => createCell(h, { isHeader: true, width: colWidths[i] }));
    tableRows.push(new TableRow({ children: headerCells, tableHeader: true }));
  }

  // Body rows
  rowsData.forEach((row, rIdx) => {
    const bg = rIdx % 2 === 1 ? COLOR_ALT_BG : "FFFFFF";
    const cells = row.map((cellText, cIdx) => {
      const isBoldCol = cIdx === 0;
      return createCell(cellText, { bg, width: colWidths[cIdx], bold: isBoldCol && !headers[cIdx].includes("STT") });
    });
    tableRows.push(new TableRow({ children: cells }));
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });
}

// Generate the Document
async function main() {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: fontBase,
            color: COLOR_TEXT,
          },
        },
        heading1: {
          run: {
            font: fontBase,
            size: 32, // 16pt
            bold: true,
            color: COLOR_PRIMARY,
          },
          paragraph: {
            spacing: { before: 300, after: 140 },
          },
        },
        heading2: {
          run: {
            font: fontBase,
            size: 26, // 13pt
            bold: true,
            color: COLOR_SECONDARY,
          },
          paragraph: {
            spacing: { before: 240, after: 100 },
          },
        },
        heading3: {
          run: {
            font: fontBase,
            size: 22, // 11pt
            bold: true,
            color: COLOR_PRIMARY,
          },
          paragraph: {
            spacing: { before: 180, after: 80 },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "Portal Lạng Sơn — Tài liệu Kịch bản & Kế hoạch Kiểm thử Hiệu năng (k6)",
                    font: fontBase,
                    size: 18,
                    italics: true,
                    color: "888888",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "Trang ",
                    font: fontBase,
                    size: 18,
                    color: "888888",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: fontBase,
                    size: 18,
                    color: "888888",
                  }),
                  new TextRun({
                    text: " / ",
                    font: fontBase,
                    size: 18,
                    color: "888888",
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: fontBase,
                    size: 18,
                    color: "888888",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // TITLE BLOCK
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 300, after: 80 },
            children: [
              new TextRun({
                text: "CỔNG THÔNG TIN ĐIỆN TỬ NGÀNH GIÁO DỤC LẠNG SƠN (PORTAL)",
                font: fontBase,
                size: 24,
                bold: true,
                color: COLOR_SECONDARY,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 200 },
            children: [
              new TextRun({
                text: "KẾ HOẠCH & KỊCH BẢN KIỂM THỬ HIỆU NĂNG HỆ THỐNG",
                font: fontBase,
                size: 34,
                bold: true,
                color: COLOR_PRIMARY,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 300 },
            children: [
              new TextRun({
                text: "Tiêu chuẩn áp dụng: QT.VTS.TNKH.16.1.1 (Viettel Solutions) & TC.VTS.QLCL.01 | Công cụ: Grafana k6",
                font: fontBase,
                size: 20,
                italics: true,
                color: "555555",
              }),
            ],
          }),

          // META INFO TABLE
          createStyledTable(
            [
              ["Dự án", "Cổng thông tin điện tử ngành Giáo dục và Đào tạo tỉnh Lạng Sơn (Portal / ETP)"],
              ["Môi trường thực thi chính thức", "Staging: https://qc-test.qchub.vn (Đã phê duyệt kế hoạch tác động)"],
              ["Tài khoản kiểm thử", "quantriqc (Dùng chung cho toàn bộ các Virtual Users)"],
              ["Mức tải mục tiêu", "Smoke: 1 VU | Load Test: 300 CCU đồng thời (Ramp 1m-2m, Giữ đỉnh 5m)"],
              ["Phiên bản tài liệu", "Phiên bản 1.1 (Cập nhật ngày 20/10/2026 sau khi chốt thông số kỹ thuật)"],
              ["Trạng thái bàn giao", "Hoàn tất xây dựng kịch bản & Sẵn sàng thực thi khi có lệnh"],
            ],
            [30, 70],
            ["Thông số dự án", "Nội dung xác nhận"]
          ),

          new Paragraph({ spacing: { before: 200 } }),

          // SECTION 1
          createHeaderPara("1. MỤC TIÊU VÀ PHẠM VI KIỂM THỬ", HeadingLevel.HEADING_1),
          createTextPara("Căn cứ theo Mục 1 và Mục 3 của Quy định thực hiện đánh giá hiệu năng số QT.VTS.TNKH.16.1.1 (Viettel Solutions), đợt kiểm thử hiệu năng này tập trung vào các mục tiêu:"),
          createBulletPara("1. Đánh giá năng lực chịu tải định danh:", "Đo lường khả năng đáp ứng của hệ thống Portal tại mức tải 300 người dùng đồng thời (300 CCU) đối với các chức năng thường xuyên sử dụng."),
          createBulletPara("2. Xác định thời gian phản hồi (Response Time):", "Thu thập chính xác chỉ số phân vị p90, p95, p99 của từng giao dịch nghiệp vụ để đối chiếu với chỉ tiêu chất lượng."),
          createBulletPara("3. Phát hiện điểm nghẽn hiệu năng (Bottlenecks):", "Nhận diện sớm các hiện tượng bão hòa tài nguyên, xung đột bản ghi cơ sở dữ liệu (lock contention) hoặc cạn kiệt connection pool."),
          createBulletPara("4. Đảm bảo toàn vẹn dữ liệu:", "Kiểm soát nghiêm ngặt việc sinh dữ liệu test và dọn dẹp hoàn nguyên 100% sau mỗi đợt chạy (tuân thủ nguyên tắc D-01/D-02)."),

          createTextPara("Phạm vi tập trung vào 3 nhóm chức năng theo đúng yêu cầu khách hàng:"),
          createBulletPara("Nhóm 1 - Quản trị nội dung:", "Tạo và xuất bản bài viết tin tức mới; tìm kiếm và lọc danh sách tin bài."),
          createBulletPara("Nhóm 2 - Cấu hình hệ thống:", "Cấu hình giao diện SiteLayout toàn cổng trong trang Admin (tiêu đề, tagline, ticker, search, footer)."),
          createBulletPara("Nhóm 3 - Chỉnh sửa Widget:", "Tải snapshot layout và lưu nháp/phát hành cấu hình khối widget trên trang chủ (Portal Flow Widget)."),
          createBulletPara("Nhóm 4 - Tải nền công khai:", "Người dùng đọc bài viết tin tức công khai ngoài internet (tải nền mô phỏng thực tế)."),

          new Paragraph({ spacing: { before: 160 } }),

          // SECTION 2
          createHeaderPara("2. CHỈ TIÊU KỸ THUẬT & TIÊU CHÍ ĐÁNH GIÁ (SLA CHÍNH THỨC)", HeadingLevel.HEADING_1),
          createTextPara("Bộ chỉ tiêu kỹ thuật chính thức được áp dụng theo tiêu chuẩn quản lý chất lượng phần mềm TC.VTS.QLCL.01 và quy chuẩn của Viettel Solutions:"),

          createStyledTable(
            [
              ["Tỷ lệ lỗi toàn hệ thống (http_req_failed)", "Tỷ lệ request HTTP thất bại (mã 4xx, 5xx, timeout, status 0)", "< 5.0% tại 300 CCU\n< 1.0% tại tải nền", "Chuẩn TC.VTS.QLCL.01"],
              ["Đọc tin tức công khai (GET /bai-viet/...)", "Thời gian mở trang bài viết ngoài internet", "p(90) < 1.5s\np(95) < 2.0s\np(99) < 3.0s", "Trang tĩnh / Cache"],
              ["Lấy Snapshot Widget (GET snapshot)", "Thời gian tải cây widget trang chủ", "p(90) < 1.5s\np(95) < 2.0s", "API FlowWidget"],
              ["Lưu bản nháp Widget (POST snapshot)", "Thời gian xử lý lưu bản nháp cấu hình", "p(90) < 2.0s\np(95) < 3.0s", "API FlowWidget"],
              ["Lưu SiteLayout Admin (POST SiteLayout)", "Thời gian cập nhật form nhận diện cổng", "p(90) < 2.5s\np(95) < 4.0s", "Admin multipart/form"],
              ["Tạo bài viết tin tức (POST TinTuc/Save)", "Thời gian upload và lưu bài viết mới", "p(90) < 2.5s\np(95) < 3.0s", "Admin Tin bài"],
              ["Đăng nhập hệ thống (POST /Login)", "Thời gian xác thực phiên tài khoản quản trị", "p(90) < 1.5s\np(95) < 2.0s", "Direct Form Login"],
            ],
            [28, 32, 22, 18],
            ["Chỉ số đo lường", "Ý nghĩa nghiệp vụ", "Ngưỡng cam kết (SLA)", "Căn cứ áp dụng"]
          ),

          new Paragraph({ spacing: { before: 160 } }),

          // SECTION 3
          createHeaderPara("3. MÔ HÌNH PHÂN BỔ TẢI HỖN HỢP ĐỒNG THỜI (MIXED WORKLOAD)", HeadingLevel.HEADING_1),
          createTextPara("Căn cứ Mục 3 Phụ lục 5.1 Quy định QT.VTS.TNKH.16.1.1, kịch bản kiểm thử tải tổng thể toàn cổng (PTS-MIX-01) phân bổ đồng thời 300 CCU như sau:"),

          createStyledTable(
            [
              ["1", "Đọc tin tức công khai (Public Read)", "60%", "180 CCU", "Mô phỏng độc giả, học sinh, phụ huynh đọc tin bài công khai", "xem-tin-tuc/script/read-news.js"],
              ["2", "Quản trị nội dung (Tạo tin mới)", "20%", "60 CCU", "Mô phỏng cán bộ phụ trách soạn thảo và xuất bản tin bài", "tao-tin-tuc/script/create-news.js"],
              ["3", "Chỉnh sửa Widget trang chủ", "10%", "30 CCU", "Mô phỏng quản trị viên tùy biến các khối widget giao diện", "cau-hinh-widget/script/config-widget.js"],
              ["4", "Cấu hình SiteLayout Admin", "10%", "30 CCU", "Mô phỏng quản trị viên cấu hình thông số toàn cổng", "cau-hinh-widget/script/config-admin-sitelayout.js"],
              ["Tổng", "Toàn hệ thống Portal", "100%", "300 CCU", "Kịch bản hỗn hợp đồng thời hoàn chỉnh", "Kịch bản tổng hợp k6"],
            ],
            [8, 28, 12, 12, 22, 18],
            ["STT", "Nhóm phân hệ nghiệp vụ", "Tỷ lệ %", "Số CCU", "Mục tiêu mô phỏng", "Script k6 đối ứng"]
          ),

          new Paragraph({ spacing: { before: 160 } }),

          // SECTION 4
          createHeaderPara("4. ĐẶC TẢ CHI TIẾT CÁC KỊCH BẢN KIỂM THỬ (TEST SCENARIOS)", HeadingLevel.HEADING_1),

          // Scenario 1
          createHeaderPara("4.1. Kịch bản PTS-CNT-01: Soạn thảo và Tạo mới bài viết tin tức", HeadingLevel.HEADING_2),
          createStyledTable(
            [
              ["Mã kịch bản (Test Case ID)", "PTS-CNT-01"],
              ["Phân hệ / Chức năng", "Quản trị nội dung — Tạo và xuất bản bài viết tin tức mới (TinTuc/Create & Save)"],
              ["Mục tiêu kiểm thử", "Đánh giá năng lực của hệ thống xử lý đồng thời nhiều cán bộ quản trị tạo và xuất bản bài viết kèm chuyên mục, tóm tắt và nội dung HTML."],
              ["Tiền điều kiện", "Môi trường Staging (qc-test.qchub.vn) sẵn sàng; tài khoản quantriqc có quyền biên tập; tồn tại chuyên mục 4etp40ttskthongbao00001."],
              ["Dữ liệu test", "Tiêu đề: [QA-AUTOTEST] Tin tuc LoadTest-VU{__VU}-iter{__ITER}-{timestamp}\nTóm tắt & Nội dung HTML chuẩn; Chuyên mục Thông báo; Trạng thái: visible."],
              ["Các bước nghiệp vụ", "1. GET /Login?returnurl=%2FAdmin lấy RequestVerificationToken.\n2. POST /Login xác thực tài khoản quantriqc.\n3. GET /Admin/EducationTrainingPortal/TinTuc/Create mở form tạo mới.\n4. POST /Admin/EducationTrainingPortal/TinTuc/Save submit form multipart."],
              ["Endpoint / API chính", "GET /Admin/EducationTrainingPortal/TinTuc/Create\nPOST /Admin/EducationTrainingPortal/TinTuc/Save"],
              ["Cấu hình tải", "Smoke: 1 VU, 1 iter\nLoad: Ramp 1m (18 VUs) -> 2m (60 VUs) -> Hold 5m -> Down 1m (hoặc 300 CCU)"],
              ["Script thực thi k6", "Script tạo tải: projects/Portal/perf/tao-tin-tuc/script/create-news.js\nScript dọn dẹp: projects/Portal/perf/tao-tin-tuc/script/cleanup-news.js"],
              ["Kết quả mong đợi & SLA", "HTTP 302 Redirect về /TinTuc/Edit/{id}; Không redirect về /Error/403.\np95 SaveTinTuc < 3.0s; Tỷ lệ lỗi http_req_failed < 5%."],
              ["Trạng thái bàn giao", "HOÀN TẤT & SẴN SÀNG THỰC THI (Ready for execution)"],
            ],
            [30, 70],
            ["Thuộc tính kịch bản", "Nội dung chi tiết"]
          ),

          new Paragraph({ spacing: { before: 140 } }),

          // Scenario 2
          createHeaderPara("4.2. Kịch bản PTS-CFG-01: Cấu hình giao diện SiteLayout trong Admin", HeadingLevel.HEADING_2),
          createStyledTable(
            [
              ["Mã kịch bản (Test Case ID)", "PTS-CFG-01"],
              ["Phân hệ / Chức năng", "Cấu hình hệ thống — Thông số SiteLayout toàn cổng trong trang Admin"],
              ["Mục tiêu kiểm thử", "Đo lường khả năng đọc và cập nhật các thông số nhận diện thương hiệu cổng (tiêu đề, tagline, ticker, search, footer) khi có nhiều truy cập đồng thời."],
              ["Tiền điều kiện", "Tài khoản quantriqc có quyền truy cập menu Cấu hình giao diện SiteLayout."],
              ["Dữ liệu test", "Cập nhật 5 trường thông số. Script tự động lưu giữ giá trị nguyên bản trước khi sửa và revert lại sau khi test."],
              ["Các bước nghiệp vụ", "1. Đăng nhập trang Admin.\n2. GET /Admin/EducationTrainingPortal/Pages/SiteLayout tải form và token.\n3. POST /Admin/.../SiteLayout gửi dữ liệu cập nhật mới.\n4. POST /Admin/.../SiteLayout (Revert) đưa dữ liệu về nguyên bản."],
              ["Endpoint / API chính", "GET /Admin/EducationTrainingPortal/Pages/SiteLayout\nPOST /Admin/EducationTrainingPortal/Pages/SiteLayout"],
              ["Cấu hình tải", "Smoke: 1 VU (Đã nghiệm thu 100% PASS)\nLoad: 30 CCU (khuyến nghị thực tế) đến 300 CCU"],
              ["Script thực thi k6", "projects/Portal/perf/cau-hinh-widget/script/config-admin-sitelayout.js"],
              ["Kết quả mong đợi & SLA", "HTTP 200/302, dữ liệu hoàn nguyên sạch sẽ. p95 Save < 4.0s; p95 View < 3.0s; Lỗi < 5%."],
              ["Trạng thái bàn giao", "HOÀN TẤT & SẴN SÀNG THỰC THI (Ready for execution)"],
            ],
            [30, 70],
            ["Thuộc tính kịch bản", "Nội dung chi tiết"]
          ),

          new Paragraph({ spacing: { before: 140 } }),

          // Scenario 3
          createHeaderPara("4.3. Kịch bản PTS-WDG-01: Chỉnh sửa và Lưu nháp Widget Trang chủ (FlowWidget)", HeadingLevel.HEADING_2),
          createStyledTable(
            [
              ["Mã kịch bản (Test Case ID)", "PTS-WDG-01"],
              ["Phân hệ / Chức năng", "Chỉnh sửa giao diện & Widget — Portal Flow Widget trên trang chủ"],
              ["Mục tiêu kiểm thử", "Đo lường năng lực API Portal Flow Widget khi quản trị viên bật chế độ biên tập trực quan (?flowEdit=1), lấy snapshot và lưu nháp thay đổi."],
              ["Tiền điều kiện", "Trang chủ có cấu hình widget hợp lệ (PAGE_ID = 4etp00001homepage0000001)."],
              ["Dữ liệu test", "Query parameter: flowEdit=1. Payload snapshot chứa cây widget với publish: false."],
              ["Các bước nghiệp vụ", "1. Đăng nhập hệ thống.\n2. GET /?flowEdit=1 tải trang chủ chế độ chỉnh sửa, lấy token.\n3. GET /api/portal-flow-widget/snapshot lấy cấu trúc hiện tại.\n4. Điều chỉnh thuộc tính và POST /api/portal-flow-widget/snapshot lưu nháp."],
              ["Endpoint / API chính", "GET /?flowEdit=1\nGET /api/portal-flow-widget/snapshot\nPOST /api/portal-flow-widget/snapshot"],
              ["Cấu hình tải", "Smoke: 1 VU\nLoad: 30 - 300 CCU (Ramp-up 1m-2m, Hold 5m, Down 1m)"],
              ["Script thực thi k6", "Script tạo tải: projects/Portal/perf/cau-hinh-widget/script/config-widget.js\nScript dọn dẹp: projects/Portal/perf/cau-hinh-widget/script/cleanup-widget.js"],
              ["Kết quả mong đợi & SLA", "HTTP 200 OK. p95 SaveWidgetSnapshot < 3.0s; p95 GetSnapshot < 2.0s; Lỗi < 5%."],
              ["Trạng thái bàn giao", "HOÀN TẤT & SẴN SÀNG THỰC THI (Ready for execution)"],
            ],
            [30, 70],
            ["Thuộc tính kịch bản", "Nội dung chi tiết"]
          ),

          new Paragraph({ spacing: { before: 140 } }),

          // Scenario 4
          createHeaderPara("4.4. Kịch bản PTS-PUB-01: Đọc tin tức công khai ngoài Internet (Tải nền)", HeadingLevel.HEADING_2),
          createStyledTable(
            [
              ["Mã kịch bản (Test Case ID)", "PTS-PUB-01"],
              ["Phân hệ / Chức năng", "Cổng công khai — Đọc chi tiết bài viết tin tức (/bai-viet/{slug-id})"],
              ["Mục tiêu kiểm thử", "Đo lường năng lực phục vụ lượng lớn độc giả đọc tin bài cùng lúc (thao tác GET thuần túy không cần đăng nhập)."],
              ["Tiền điều kiện", "10 URL bài viết trong script tồn tại và trả về HTTP 200 trên qc-test.qchub.vn."],
              ["Các bước nghiệp vụ", "1. VU chọn ngẫu nhiên 1 trong 10 bài viết.\n2. Gửi GET /bai-viet/...\n3. Kiểm tra HTTP 200 OK.\n4. Nghỉ ngẫu nhiên 2 - 5 giây."],
              ["Endpoint / API chính", "GET /bai-viet/{slug-id}"],
              ["Cấu hình tải", "Ramp-up 1m lên 180 - 600 VU -> Giữ đỉnh 5m - 30m -> Hạ tải 1m"],
              ["Script thực thi k6", "projects/Portal/perf/xem-tin-tuc/script/read-news.js"],
              ["Kết quả mong đợi & SLA", "HTTP 200 OK. p95 < 2.0s; p99 < 3.0s; Tỷ lệ lỗi http_req_failed < 1.0%."],
              ["Trạng thái bàn giao", "HOÀN TẤT & SẴN SÀNG THỰC THI"],
            ],
            [30, 70],
            ["Thuộc tính kịch bản", "Nội dung chi tiết"]
          ),

          new Paragraph({ spacing: { before: 140 } }),

          // Scenario 5
          createHeaderPara("4.5. Các chức năng tạm hoãn chờ cung cấp dữ liệu bổ sung", HeadingLevel.HEADING_2),
          createTextPara("Theo xác nhận của Quản lý dự án, 2 luồng dưới đây tạm thời chưa thực thi trong đợt này và sẽ được bổ sung khi có dữ liệu chính thức:"),
          createBulletPara("Luồng Thời khóa biểu (PTS-TKB-01):", "Tạm dừng (Blocked / Pending Data) do cần dev migrate dữ liệu phân công/lớp và cung cấp TKB_CONFIG_ID cho các trường."),
          createBulletPara("Luồng Tạo đề thi AI (PTS-AI-01):", "Tạm dừng (Blocked / Pending Quota) do gọi dịch vụ AI trung tâm eserver.qchub.vn tốn chi phí và quota, chờ cấp hạn mức trước khi chạy tải."),

          new Paragraph({ spacing: { before: 160 } }),

          // SECTION 5
          createHeaderPara("5. KẾ HOẠCH DỌN DẸP DỮ LIỆU VÀ ĐIỀU KIỆN DỪNG KHẨN CẤP", HeadingLevel.HEADING_1),
          createTextPara("Để đảm bảo môi trường luôn sạch và không để lại rác dữ liệu sau khi kiểm thử (tuân thủ luật D-01 & D-02):"),
          createBulletPara("Dọn dẹp bài viết tin tức:", "Chạy script cleanup-news.js ngay sau khi chạy xong create-news.js. Script tự động tìm và xóa sạch các bài viết mang tiền tố [QA-AUTOTEST]."),
          createBulletPara("Dọn dẹp bản nháp Widget:", "Chạy script cleanup-widget.js để gửi lệnh discard-draft xóa toàn bộ các bản nháp đang treo và đưa trang chủ về bản phát hành chính thức."),
          createBulletPara("Hoàn nguyên SiteLayout:", "Script config-admin-sitelayout.js đã tích hợp sẵn bước tự động lưu giá trị ban đầu và revert lại ngay sau khi hoàn thành."),

          createTextPara("Quy tắc Dừng khẩn cấp (Kill Switch):"),
          createTextPara("Lượt test tải sẽ bị dừng ngay lập tức nếu: (1) Tỷ lệ lỗi http_req_failed vượt quá 15% liên tục trong 1 phút; (2) Toàn bộ request trả về mã lỗi 502/503/504 hoặc timeout kéo dài trên 30 giây; (3) Có thông báo cảnh báo từ đơn vị Vận hành khai thác hệ thống."),

          new Paragraph({ spacing: { before: 160 } }),

          // SECTION 6
          createHeaderPara("6. BẢNG CHECKLIST SẴN SÀNG NGHIỆM THU", HeadingLevel.HEADING_1),
          createTextPara("Bảng tổng hợp tình trạng sẵn sàng 9 tiêu chí kỹ thuật trước khi thực thi đợt kiểm thử hiệu năng:"),

          createStyledTable(
            [
              ["1", "Rà soát & Phê duyệt Scripts", "Mã nguồn review tĩnh, không lỗi cú pháp, không hardcode mật khẩu", "[x] ĐÃ ĐẠT"],
              ["2", "Xác minh Endpoint & Payload", "Endpoint, method, antiforgery token đã capture khớp Staging", "[x] ĐÃ ĐẠT"],
              ["3", "Môi trường kiểm thử", "Môi trường Staging qc-test.qchub.vn đã sẵn sàng, an toàn", "[x] ĐÃ ĐẠT"],
              ["4", "Tài khoản kiểm thử", "Tài khoản quantriqc dùng chung cho toàn bộ các Virtual Users", "[x] ĐÃ ĐẠT"],
              ["5", "Tải mục tiêu (Target CCU)", "Cấu hình 300 CCU có sẵn trong scripts (Smoke 1 VU, Load 300 VU)", "[x] ĐÃ ĐẠT"],
              ["6", "Tiêu chí đánh giá (SLA)", "Ban hành bộ SLA chính thức theo TC.VTS.QLCL.01 (Lỗi < 5%, p95 < 2s-4s)", "[x] ĐÃ ĐẠT"],
              ["7", "Thư mục lưu Log & Báo cáo", "Khởi tạo thư mục results/ và quy ước đặt tên file log kết quả", "[x] ĐÃ ĐẠT"],
              ["8", "Kiểm soát Dọn dẹp dữ liệu", "Cặp script dọn dẹp cleanup-news.js và cleanup-widget.js sẵn sàng", "[x] ĐÃ ĐẠT"],
              ["9", "Phê duyệt Kế hoạch tác động", "Kế hoạch tác động đã được duyệt theo quy định QT.VTS.TNKH.16.1.1", "[x] ĐÃ ĐẠT"],
            ],
            [8, 30, 47, 15],
            ["STT", "Hạng mục kiểm tra", "Nội dung tiêu chí", "Trạng thái"]
          ),

          new Paragraph({ spacing: { before: 200 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "--- HẾT TÀI LIỆU ---",
                font: fontBase,
                size: 20,
                bold: true,
                color: "888888",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const outputPath = path.join(__dirname, '..', 'projects', 'Portal', 'docs', 'Kich_Ban_Kiem_Thu_Hieu_Nang_Portal.docx');
  const buffer = await docx.Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  console.log(`✅ Đã tạo thành công file Word tại: ${outputPath} (${buffer.length} bytes)`);
}

main().catch(err => {
  console.error('❌ Lỗi khi tạo file docx:', err);
  process.exit(1);
});
