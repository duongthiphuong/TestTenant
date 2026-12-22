/**
 * Gen case chuẩn Tester A — W2→W7 (gối đầu theo «gen hết các case chuẩn»)
 * Prefix dữ liệu: QA-AUTOTEST-A-
 * Không bịa ngưỡng số; thiếu → PENDING/BLOCKED trong expected.
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "testcase_CongDuc.xlsx"
);

const UAT = "UAT https://congduclangson.ddns.net/denkycung mở được";
const ADMIN = `${UAT}; đăng nhập alias host_admin`;
const CLEAN =
  "Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất sau case (D-01/D-02)";
const PRE = `${ADMIN}; ${CLEAN}`;
const PRE_RO = `${ADMIN}; chỉ đọc / không phá cấu hình dùng chung (3A.5)`;

/** @param {string} title */
function group(title) {
  return { group: title, cases: /** @type {any[]} */ ([]) };
}

function tc(p) {
  return p;
}

/** Bộ chuẩn CRUD ContentItems-like */
function crudPack({
  prefix,
  label,
  path: p,
  start,
  sheetTag,
}) {
  const n = (i) => `${prefix}_${String(start + i).padStart(2, "0")}`;
  return [
    tc({
      id: n(0),
      ref: p,
      caseName: `[${label}] Danh sách mở được — lọc/tìm kiếm cơ bản (nếu có ô tìm)`,
      priority: "P1",
      prerequisites: PRE_RO,
      testData: "Từ khóa rỗng + 1 từ khóa không khớp + 1 từ khóa có dữ liệu (nếu có)",
      steps: `1. Mở ${p}
2. Đọc heading / số dòng
3. Nếu có ô tìm hoặc bộ lọc: thử rỗng → không khớp → khớp
4. Chụp kết quả`,
      expectedResult:
        "HTTP 200; không AccessDenied; lọc/tìm (nếu có) phản hồi đúng empty state tiếng Việt khi không khớp.",
      technique: "EP",
      coverage: "Positive",
    }),
    tc({
      id: n(1),
      ref: p,
      caseName: `[${label}] Tạo mới bản ghi QA-AUTOTEST-A — lưu thành công`,
      priority: "P0",
      prerequisites: PRE,
      testData: `Tạo mới QA-AUTOTEST-A-${sheetTag}-CREATE; điền field bắt buộc tối thiểu theo UI (không bịa ngưỡng)`,
      steps: `1. Mở ${p} → Thêm/Tạo mới
2. Điền field bắt buộc với tiền tố QA-AUTOTEST-A-
3. Lưu
4. Tìm lại trên danh sách
5. Cleanup (xóa) + verify mất`,
      expectedResult:
        "Lưu thành công; bản ghi xuất hiện khi tìm theo tên QA-AUTOTEST-A-. Sau cleanup không còn trên danh sách (hoặc đúng cờ đã xóa nếu UI có).",
      technique: "ST",
      coverage: "Happy path",
    }),
    tc({
      id: n(2),
      ref: p,
      caseName: `[${label}] Sửa bản ghi QA-AUTOTEST-A — lưu và thấy thay đổi`,
      priority: "P1",
      prerequisites: PRE,
      testData: "Tạo mới rồi sửa 1 field hiển thị (vd thêm hậu tố -EDIT)",
      steps: `1. Tạo bản ghi QA-AUTOTEST-A-
2. Mở Sửa → đổi 1 field → Lưu
3. Xác nhận danh sách/chi tiết phản ánh
4. Cleanup`,
      expectedResult: "Giá trị mới hiển thị sau lưu/F5. Cleanup xong.",
      technique: "ST",
      coverage: "Happy path",
    }),
    tc({
      id: n(3),
      ref: p,
      caseName: `[${label}] Bỏ trống field bắt buộc (một field) → không lưu, báo lỗi tiếng Việt`,
      priority: "P0",
      prerequisites: PRE_RO,
      testData: "Một field bắt buộc để trống; các field khác điền tối thiểu nếu UI cho phép",
      steps: `1. Thêm mới
2. Để trống đúng 1 field bắt buộc (thường là Tiêu đề/Tên)
3. Lưu
4. Quan sát validation`,
      expectedResult:
        "Không lưu thành công; thông báo lỗi tiếng Việt tại/ gần field. (Một invalid duy nhất.)",
      technique: "EG",
      coverage: "Validation",
    }),
    tc({
      id: n(4),
      ref: p,
      caseName: `[${label}] Chưa đăng nhập mở URL → redirect Login`,
      priority: "P1",
      prerequisites: "Cửa sổ ẩn danh / đã đăng xuất",
      testData: `URL ${p}`,
      steps: `1. Đăng xuất hoặc cửa sổ sạch
2. Dán URL
3. Quan sát`,
      expectedResult: "Redirect Login / challenge auth; không hiện danh sách nghiệp vụ.",
      technique: "AUTHZ",
      coverage: "Authorization",
    }),
  ];
}

/** Bộ chuẩn màn Settings / cấu hình */
function settingsPack({ prefix, label, path: p, start }) {
  const n = (i) => `${prefix}_${String(start + i).padStart(2, "0")}`;
  return [
    tc({
      id: n(0),
      ref: p,
      caseName: `[${label}] Đổi 1 giá trị an toàn → Lưu → F5 giữ — rồi hoàn tác về snapshot`,
      priority: "P1",
      prerequisites: `${PRE_RO}; ⚠ hoàn tác bắt buộc (A không phá cấu hình dùng chung trừ QrConfig/Mock đã phân công)`,
      testData: "Snapshot trước; đổi 1 control không phá production (vd checkbox/toggle phụ nếu có)",
      steps: `1. Mở ${p} — chụp snapshot
2. Đổi đúng 1 giá trị thử nghiệm
3. Lưu (nếu có)
4. F5 xác nhận
5. ★ Hoàn tác về snapshot → Lưu → F5`,
      expectedResult:
        "Giá trị thử nghiệm giữ sau F5; sau hoàn tác khớp snapshot. Không để lệch cấu hình UAT.",
      technique: "ST",
      coverage: "Functional",
    }),
    tc({
      id: n(1),
      ref: p,
      caseName: `[${label}] Chưa đăng nhập mở URL → redirect Login`,
      priority: "P2",
      prerequisites: "Đã đăng xuất / ẩn danh",
      testData: `URL ${p}`,
      steps: `1. Mở URL khi chưa login
2. Quan sát`,
      expectedResult: "Redirect Login; không hiện form cấu hình.",
      technique: "AUTHZ",
      coverage: "Authorization",
    }),
  ];
}

/** Bộ chuẩn công cụ tìm kiếm / query */
function queryPack({ prefix, label, path: p, start }) {
  const n = (i) => `${prefix}_${String(start + i).padStart(2, "0")}`;
  return [
    tc({
      id: n(0),
      ref: p,
      caseName: `[${label}] Chạy truy vấn trống / mặc định — không 5xx, có thông báo rõ`,
      priority: "P1",
      prerequisites: PRE_RO,
      testData: "Ô query để trống hoặc giá trị mặc định UI",
      steps: `1. Mở ${p}
2. Bấm Run/Thực hiện với query trống hoặc mặc định
3. Đọc kết quả / lỗi`,
      expectedResult:
        "Không 5xx/stack trace lộ. Có kết quả rỗng hoặc thông báo tiếng Việt/Anh rõ ràng theo UI.",
      technique: "EG",
      coverage: "Negative",
    }),
    tc({
      id: n(1),
      ref: p,
      caseName: `[${label}] Chạy truy vấn hợp lệ tối thiểu — có output`,
      priority: "P1",
      prerequisites: PRE_RO,
      testData: "Query tối thiểu theo placeholder/docs trên UI (không bịa cú pháp nếu UI không gợi ý → BLOCKED DATA)",
      steps: `1. Nhập query tối thiểu theo gợi ý UI
2. Run
3. Chụp output`,
      expectedResult:
        "Có output hoặc thông báo không có kết quả. Thiếu gợi ý cú pháp trên UI → BLOCKED DATA, ghi câu hỏi.",
      technique: "EP",
      coverage: "Positive",
    }),
    tc({
      id: n(2),
      ref: p,
      caseName: `[${label}] Chưa đăng nhập → redirect Login`,
      priority: "P2",
      prerequisites: "Đã đăng xuất",
      testData: `URL ${p}`,
      steps: `1. Mở URL chưa login`,
      expectedResult: "Redirect Login.",
      technique: "AUTHZ",
      coverage: "Authorization",
    }),
  ];
}

/** @type {Record<string, {group:string, cases:any[]}[]>} */
const SHEETS = {};

// ——— W2 ———
SHEETS["DT-Doi-soat-ket"] = [
  {
    group:
      "DT-Doi-soat-ket › [EP][ST][EG] Bộ chuẩn Đối soát két (W2-A 2026-12-15)",
    cases: [
      tc({
        id: "DSK_02",
        ref: "/Admin/Merit/CongDuc/Quy/DoiSoatKet · D-08",
        caseName:
          "[Đối soát két] Lập biên bản đối soát hợp lệ — lưu vào lịch sử (QA-AUTOTEST-A)",
        priority: "P0",
        prerequisites: PRE,
        testData:
          "Tạo mới biên bản QA-AUTOTEST-A-DSK-02; số tiền đếm = số hợp lệ theo UI (không bịa nếu không có số dư tham chiếu → ghi số đang hiện trên màn)",
        steps: `1. Mở Đối soát két
2. Đọc số dư/sổ quỹ tham chiếu đang hiện (ghi nhận)
3. Nhập số tiền đếm trong két (khớp hoặc lệch có chủ đích — ghi rõ)
4. Điền lý do/ghi chú QA-AUTOTEST-A- nếu có
5. Lưu biên bản
6. Kiểm tra lịch sử
7. Cleanup nếu UI cho xóa/hủy biên bản test; không thì ghi fixture cần dọn`,
        expectedResult:
          "Lưu thành công; biên bản xuất hiện trong lịch sử với số tiền và thời điểm khớp. Không 5xx. Cleanup hoặc ghi rõ còn sót.",
        technique: "ST",
        coverage: "Happy path",
      }),
      tc({
        id: "DSK_03",
        ref: "TCQ_24 · validate",
        caseName:
          "[Đối soát két] «Số tiền đếm trong két» bỏ trống → không lưu, báo lỗi",
        priority: "P0",
        prerequisites: PRE_RO,
        testData: "Để trống số tiền đếm; một invalid",
        steps: `1. Mở form lập biên bản
2. Để trống số tiền đếm
3. Lưu`,
        expectedResult:
          "Không lưu; lỗi tiếng Việt tại/ gần số tiền đếm.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "DSK_04",
        ref: "validate",
        caseName:
          "[Đối soát két] «Số tiền đếm trong két» nhập chữ (abc) → không lưu",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "Số tiền đếm = abc",
        steps: `1. Nhập abc vào số tiền đếm
2. Lưu`,
        expectedResult: "Không lưu; validate tiếng Việt. Không 5xx.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "DSK_05",
        ref: "validate",
        caseName:
          "[Đối soát két] «Số tiền đếm trong két» số âm → không lưu [ASSUMPTION hành vi]",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "Số tiền = -1",
        steps: `1. Nhập -1
2. Lưu
3. Ghi hành vi`,
        expectedResult:
          "Không chấp nhận số âm (lỗi UI). Nếu UI cho lưu → ghi Fail kèm ảnh. Không bịa ngưỡng trần.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "DSK_06",
        ref: "D-08 · nộp mặt",
        caseName:
          "[Đối soát két] Sau lập biên bản — số liệu khớp hướng Quỹ tiền mặt (đối chiếu Sổ quỹ)",
        priority: "P1",
        prerequisites: PRE,
        testData: "Biên bản QA-AUTOTEST-A-DSK-06; đối chiếu Quỹ / Sổ quỹ",
        steps: `1. Ghi số dư Quỹ tiền mặt trước
2. Lập biên bản đối soát
3. Mở Quỹ / Sổ quỹ tiền mặt
4. Đối chiếu biến động / ghi chú liên quan
5. Cleanup`,
        expectedResult:
          "Có dấu vết nhất quán giữa biên bản và sổ quỹ (hoặc ghi chú UI giải thích lệch). Lệch không giải thích được → Fail.",
        technique: "ST",
        coverage: "Cross-module",
      }),
      tc({
        id: "DSK_07",
        ref: "AUTHZ",
        caseName: "[Đối soát két] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Merit/CongDuc/Quy/DoiSoatKet",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["DT-Quy"] = [
  {
    group: "DT-Quy › [EG][ST] Gap chuẩn Quỹ (W2-A 2026-12-15)",
    cases: [
      tc({
        id: "TCQ_25",
        ref: "D-08",
        caseName:
          "[Quỹ] Nộp tiền mặt → CK: số tiền 0 hoặc trống → không thực hiện được",
        priority: "P0",
        prerequisites: PRE_RO,
        testData: "Số tiền nộp trống hoặc 0 — một invalid",
        steps: `1. Mở Quỹ tiền mặt → thao tác Nộp vào ngân hàng / tương đương
2. Để trống hoặc 0 số tiền
3. Xác nhận`,
        expectedResult: "Không ghi nhận giao dịch; lỗi tiếng Việt.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "TCQ_26",
        ref: "D-08 · H2",
        caseName:
          "[Quỹ] Sau phiếu thu tiền mặt CTV (QA-AUTOTEST-A) — Quỹ tiền mặt tăng đúng số [PENDING nếu chưa có phiếu]",
        priority: "P0",
        prerequisites: `${PRE}; có phiếu thu/TM từ CTV tiền tố QA-AUTOTEST-A- (H2). Thiếu → tạo 1 phiếu TM rồi đo, cleanup cả hai`,
        testData: "Số dư trước/sau; phiếu TM amount đã biết",
        steps: `1. Ghi số dư Quỹ tiền mặt
2. Đảm bảo có phiếu TM QA-AUTOTEST-A vừa tạo (CTV hoặc Thu)
3. F5 Quỹ / Sổ quỹ
4. Đối chiếu tăng đúng số
5. Cleanup`,
        expectedResult:
          "Số dư tăng đúng amount phiếu (hoặc có dòng sổ quỹ khớp). Sai số → Fail.",
        technique: "ST",
        coverage: "Cross-module",
      }),
      tc({
        id: "TCQ_27",
        ref: "AUTHZ",
        caseName: "[Quỹ] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Merit/CongDuc/Quy",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["Cong-khai-va-UI"] = [
  {
    group:
      "Cong-khai-va-UI › [EP] Công khai thu–chi W2-A (2026-12-15)",
    cases: [
      tc({
        id: "UI_53",
        ref: "/cong-khai-thu-chi · D-08",
        caseName:
          "[Công khai thu–chi] Mở trang — có tổng thu, tổng chi, số dư (hoặc nhãn tương đương)",
        priority: "P0",
        prerequisites: UAT,
        testData: "Trang công khai không cần login",
        steps: `1. Mở /denkycung/cong-khai-thu-chi
2. Đọc các số tổng quan
3. Chụp`,
        expectedResult:
          "HTTP 200; hiển thị các chỉ số thu/chi/số dư (đúng nhãn UI). Không trống lỗi JS.",
        technique: "EP",
        coverage: "Smoke",
      }),
      tc({
        id: "UI_54",
        ref: "UI_27",
        caseName:
          "[Công khai thu–chi] Đổi bộ lọc kỳ — số liệu đổi hoặc empty state rõ",
        priority: "P1",
        prerequisites: UAT,
        testData: "≥2 kỳ/lọc có trên UI",
        steps: `1. Chọn kỳ A — ghi số
2. Chọn kỳ B — ghi số
3. So sánh`,
        expectedResult:
          "Số liệu đổi theo kỳ hoặc empty state tiếng Việt khi kỳ không có dữ liệu. Không 5xx.",
        technique: "EP",
        coverage: "Positive",
      }),
      tc({
        id: "UI_55",
        ref: "H2",
        caseName:
          "[Công khai thu–chi] Sau phát sinh thu QA-AUTOTEST-A — số công khai phản ánh (hoặc trễ có ghi nhận) [OBS]",
        priority: "P1",
        prerequisites: `${UAT}; vừa có giao dịch thu QA-AUTOTEST-A-; đối chiếu Admin`,
        testData: "Amount đã biết; thời điểm",
        steps: `1. Ghi tổng thu công khai trước (nếu lọc được kỳ hiện tại)
2. Đảm bảo có thu test trên Admin
3. F5 trang công khai
4. Đối chiếu — ghi độ trễ nếu có`,
        expectedResult:
          "Số tăng khớp hoặc ghi nhận trễ/cơ chế cache. Không thấy gì mà Admin đã có → Fail hoặc OBS có bằng chứng hai bên.",
        technique: "ST",
        coverage: "Cross-module",
      }),
    ],
  },
];

// ——— W3 ———
SHEETS["DT-Cho-nhap-tu-cong-duc"] = [
  {
    group:
      "DT-Cho-nhap-tu-cong-duc › [EP][ST] Bộ chuẩn Chờ nhập (W3-A · H3)",
    cases: [
      tc({
        id: "CNCD_02",
        ref: "/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc",
        caseName:
          "[Chờ nhập] Danh sách hiển thị cột đủ (phiếu/hiện vật/SL/trạng thái — đúng nhãn UI)",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "Màn danh sách",
        steps: `1. Mở Chờ nhập từ công đức
2. Đọc header cột và empty/có dữ liệu
3. Chụp`,
        expectedResult:
          "Có bảng/danh sách; header tiếng Việt rõ. Empty state nếu không có dòng chờ.",
        technique: "EP",
        coverage: "UI display",
      }),
      tc({
        id: "CNCD_03",
        ref: "H3 · Q-CONGDUC-20",
        caseName:
          "[Chờ nhập] Sau CTV nhận hiện vật QA-AUTOTEST-A — dòng chờ xuất hiện",
        priority: "P0",
        prerequisites: PRE,
        testData: "Phiếu hiện vật CTV QA-AUTOTEST-A-CNCD-03",
        steps: `1. CTV tạo phiếu hiện vật QA-AUTOTEST-A-
2. Mở Chờ nhập — tìm dòng
3. Cleanup theo quy trình nhập kho / hủy nếu có (không để rác)`,
        expectedResult:
          "Dòng chờ khớp phiếu vừa tạo. Không thấy → Fail. [H3 bàn giao B kho].",
        technique: "ST",
        coverage: "Cross-module",
      }),
      tc({
        id: "CNCD_04",
        ref: "H3",
        caseName:
          "[Chờ nhập] Thao tác Nhập kho / Xác nhận nhập (nếu có) — chuyển khỏi chờ [PENDING tên nút]",
        priority: "P0",
        prerequisites: PRE,
        testData: "Dòng chờ QA-AUTOTEST-A-; ghi nguyên văn nút UI",
        steps: `1. Chọn dòng chờ test
2. Bấm nút nhập/xác nhận đúng nhãn UI
3. Xác nhận dòng khỏi chờ
4. Báo B kiểm Kho (H3)`,
        expectedResult:
          "Dòng không còn ở chờ (hoặc trạng thái đã nhập). Nút không có → BLOCKED FEATURE. Tên trạng thái kho: ghi nguyên văn.",
        technique: "ST",
        coverage: "Happy path",
      }),
      tc({
        id: "CNCD_05",
        ref: "EG",
        caseName:
          "[Chờ nhập] Lọc/tìm theo mã phiếu hoặc tên — không khớp → empty state",
        priority: "P2",
        prerequisites: PRE_RO,
        testData: "Từ khóa không tồn tại QA-AUTOTEST-A-NOMATCH",
        steps: `1. Nếu có ô tìm: nhập từ khóa không khớp
2. Quan sát`,
        expectedResult:
          "Empty state tiếng Việt. Không có ô tìm → Not test + ảnh.",
        technique: "EP",
        coverage: "Positive",
      }),
      tc({
        id: "CNCD_06",
        ref: "AUTHZ",
        caseName: "[Chờ nhập] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["DT-Diem-tiep-nhan"] = [
  {
    group: "DT-Diem-tiep-nhan › [EG][CL] Gap chuẩn (W3-A 2026-12-15)",
    cases: [
      tc({
        id: "DTN_08",
        ref: "CHVH_01",
        caseName:
          "[Điểm tiếp nhận] Tên điểm trùng QA-AUTOTEST-A đã có → không tạo trùng im lặng",
        priority: "P1",
        prerequisites: PRE,
        testData: "Tạo điểm A; tạo lần 2 cùng tên",
        steps: `1. Tạo điểm QA-AUTOTEST-A-DTN-DUP
2. Tạo tiếp cùng tên
3. Quan sát
4. Cleanup`,
        expectedResult:
          "Báo lỗi trùng hoặc hệ chặn. Nếu tạo 2 điểm trùng tên → Fail (trừ khi PO cho phép — ghi PENDING).",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "DTN_09",
        ref: "CL responsive",
        caseName:
          "[Điểm tiếp nhận] Viewport 1024 — bảng/actions không che mất dữ liệu",
        priority: "P2",
        prerequisites: PRE_RO,
        testData: "1024×768",
        steps: `1. Mở danh sách ở 1024
2. Kiểm tra cột Hành động / tràn ngang`,
        expectedResult:
          "Không tràn ngang che mất tên điểm; actions bấm được.",
        technique: "CL",
        coverage: "Responsive",
      }),
      tc({
        id: "DTN_10",
        ref: "AUTHZ",
        caseName: "[Điểm tiếp nhận] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Merit/CongDuc/DiemTiepNhan",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["DT-Am-thanh-doc-so-tien"] = [
  {
    group: "DT-Am-thanh-doc-so-tien › [EG][AUTHZ] Gap chuẩn (W3-A)",
    cases: [
      tc({
        id: "MA_12",
        ref: "CHVH_10",
        caseName:
          "[Âm thanh] Nghe thử với số tiền trống → thông báo / không crash",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "Ô số tiền trống",
        steps: `1. Để trống số tiền
2. Bấm Nghe thử`,
        expectedResult: "Không crash; có thông báo hoặc nút no-op rõ.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "MA_13",
        ref: "3A.5",
        caseName:
          "[Âm thanh] Sau case đổi cấu hình — trả snapshot mặc định UAT",
        priority: "P0",
        prerequisites: PRE_RO,
        testData: "Snapshot trước mọi thay đổi",
        steps: `1. Snapshot
2. Đổi thử volume/prefix
3. Lưu
4. Trả snapshot
5. F5`,
        expectedResult: "Cấu hình cuối = snapshot ban đầu.",
        technique: "ST",
        coverage: "Cleanup",
      }),
      tc({
        id: "MA_14",
        ref: "AUTHZ",
        caseName: "[Âm thanh] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Merit/CongDuc/MoneyAudio",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

// ——— W4 ———
SHEETS["CTT-Van-ban-Tu-lieu"] = [
  {
    group: "CTT-Van-ban-Tu-lieu › [ST] Bộ chuẩn (W4-A)",
    cases: crudPack({
      prefix: "VB",
      label: "Văn bản / Tư liệu",
      path: "/Admin/VanBan",
      start: 3,
      sheetTag: "VB",
    }).map((c, i) => {
      // start 3 → VB_03...
      return c;
    }),
  },
];
// fix VB ids: crudPack with start 3 gives VB_03..07
SHEETS["CTT-Van-ban-Tu-lieu"][0].cases = crudPack({
  prefix: "VB",
  label: "Văn bản / Tư liệu",
  path: "/denkycung/Admin/VanBan",
  start: 3,
  sheetTag: "VB",
});

SHEETS["CTT-Binh-luan"] = [
  {
    group: "CTT-Binh-luan › [ST] Gap chuẩn (W4-A)",
    cases: [
      tc({
        id: "BL_05",
        ref: "UI_23–25",
        caseName:
          "[Bình luận Admin] Lọc theo trạng thái Chờ duyệt / Đã duyệt (nếu có)",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "Bộ lọc trạng thái trên UI",
        steps: `1. Mở CommentAdmin
2. Đổi từng trạng thái lọc
3. Đối chiếu danh sách`,
        expectedResult:
          "Danh sách đổi theo lọc. Không có lọc → Not test + ảnh.",
        technique: "EP",
        coverage: "Positive",
      }),
      tc({
        id: "BL_06",
        ref: "AUTHZ",
        caseName: "[Bình luận Admin] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData:
          "/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["CTT-Email-bi-chan"] = [
  {
    group: "CTT-Email-bi-chan › [EG] Gap chuẩn (W4-A)",
    cases: [
      tc({
        id: "EMAIL_02",
        ref: "CMS_09",
        caseName:
          "[Email bị chặn] Thêm email sai định dạng → không lưu",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "email = not-an-email",
        steps: `1. Thêm email sai định dạng
2. Lưu`,
        expectedResult: "Không lưu; lỗi tiếng Việt.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "EMAIL_03",
        ref: "AUTHZ",
        caseName: "[Email bị chặn] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData:
          "/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["CTT-Tin-tuc"] = [
  {
    group: "CTT-Tin-tuc › [EG][AUTHZ] Gap chuẩn (W4-A)",
    cases: [
      tc({
        id: "CMS_21",
        ref: "/Admin/TinTuc",
        caseName:
          "[Tin tức Admin] Tạo bài bỏ trống tiêu đề → không lưu",
        priority: "P0",
        prerequisites: PRE_RO,
        testData: "Tiêu đề trống; một invalid",
        steps: `1. Tạo mới tin
2. Để trống tiêu đề
3. Lưu/Xuất bản`,
        expectedResult: "Không lưu; lỗi tiếng Việt.",
        technique: "EG",
        coverage: "Validation",
      }),
      tc({
        id: "CMS_22",
        ref: "AUTHZ",
        caseName: "[Tin tức Admin] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/TinTuc",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["Tin-tuc"] = [
  {
    group: "Tin-tuc › [EP] Gap public (W4-A)",
    cases: [
      tc({
        id: "TN_16",
        ref: "/tin-tuc",
        caseName:
          "[Tin tức Public] Mở bài chi tiết từ danh sách — HTTP 200, có tiêu đề",
        priority: "P0",
        prerequisites: UAT,
        testData: "Một bài đang hiện trên /tin-tuc",
        steps: `1. Mở /tin-tuc
2. Bấm bài đầu tiên
3. Đọc tiêu đề`,
        expectedResult: "HTTP 200; có tiêu đề bài; không 404.",
        technique: "EP",
        coverage: "Smoke",
      }),
      tc({
        id: "TN_17",
        ref: "/tin-tuc",
        caseName:
          "[Tin tức Public] Phân trang hoặc «Xem thêm» (nếu có) hoạt động",
        priority: "P2",
        prerequisites: UAT,
        testData: "Trang danh sách",
        steps: `1. Nếu có phân trang/xem thêm: bấm
2. Quan sát danh sách đổi`,
        expectedResult:
          "Danh sách đổi hoặc nút disabled khi hết. Không có control → Not test.",
        technique: "EP",
        coverage: "Positive",
      }),
    ],
  },
];

// Menu / Quảng cáo / Chiến dịch — sheet riêng đang smoke; CTT_03-06 nằm sheet khác → bổ sung chuẩn tại sheet đúng
SHEETS["CTT-Menu"] = [
  {
    group: "CTT-Menu › [ST] Bộ chuẩn (W5-A)",
    cases: crudPack({
      prefix: "MENU",
      label: "Menu",
      path: "/denkycung/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True",
      start: 2,
      sheetTag: "MENU",
    }),
  },
];

SHEETS["CTT-Quang-cao"] = [
  {
    group: "CTT-Quang-cao › [ST] Bộ chuẩn (W5-A)",
    cases: crudPack({
      prefix: "ADV",
      label: "Quảng cáo",
      path: "/denkycung/Admin/Contents/ContentItems/Advertisement",
      start: 2,
      sheetTag: "ADV",
    }),
  },
];

SHEETS["CTT-Chien-dich"] = [
  {
    group: "CTT-Chien-dich › [ST] Bộ chuẩn (W5-A)",
    cases: crudPack({
      prefix: "CAMP",
      label: "Chiến dịch",
      path: "/denkycung/Admin/Contents/ContentItems/AdvertisingCampaign",
      start: 2,
      sheetTag: "CAMP",
    }),
  },
];

SHEETS["CTT-Quy-trinh-bien-tap"] = [
  {
    group: "CTT-Quy-trinh-bien-tap › [EP] Gap (W5-A)",
    cases: [
      tc({
        id: "QTBT_03",
        ref: "/Admin/BienTap/QuyTrinh",
        caseName:
          "[Quy trình biên tập] Mở chi tiết / cấu hình một quy trình — không 5xx",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "Một quy trình đang có trên danh sách",
        steps: `1. Mở danh sách
2. Mở chi tiết/sửa quy trình đầu tiên (không lưu phá)
3. Esc/Hủy`,
        expectedResult: "Form/chi tiết mở được; Hủy không đổi dữ liệu.",
        technique: "EP",
        coverage: "Positive",
      }),
      tc({
        id: "QTBT_04",
        ref: "AUTHZ",
        caseName: "[Quy trình biên tập] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/BienTap/QuyTrinh",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["CTT-Danh-sach-bien-tap"] = [
  {
    group: "CTT-Danh-sach-bien-tap › [EP] Gap (W5-A)",
    cases: [
      tc({
        id: "DSBT_03",
        ref: "/Admin/BienTap/DanhSach",
        caseName:
          "[Danh sách biên tập] Lọc/tìm bài (nếu có) — empty khi không khớp",
        priority: "P1",
        prerequisites: PRE_RO,
        testData: "QA-AUTOTEST-A-NOMATCH",
        steps: `1. Mở danh sách
2. Tìm từ khóa không khớp`,
        expectedResult: "Empty state hoặc Not test nếu không có tìm.",
        technique: "EP",
        coverage: "Positive",
      }),
      tc({
        id: "DSBT_04",
        ref: "AUTHZ",
        caseName: "[Danh sách biên tập] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/BienTap/DanhSach",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["CTT-Hoi-dap"] = [
  {
    group: "CTT-Hoi-dap › [ST] Gap (W5-A)",
    cases: [
      tc({
        id: "HD_03",
        ref: "/Admin/HoiDap",
        caseName:
          "[Hỏi đáp] Tạo mục QA-AUTOTEST-A — lưu rồi xóa cleanup",
        priority: "P1",
        prerequisites: PRE,
        testData: "QA-AUTOTEST-A-HD-03",
        steps: `1. Tạo mới hỏi đáp với tiền tố QA-AUTOTEST-A-
2. Lưu
3. Xóa/cleanup
4. Verify mất`,
        expectedResult: "Tạo và xóa thành công. Field bắt buộc theo UI.",
        technique: "ST",
        coverage: "Happy path",
      }),
      tc({
        id: "HD_04",
        ref: "AUTHZ",
        caseName: "[Hỏi đáp] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/HoiDap",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

SHEETS["CTT-Cac-muc-Noi-dung"] = [
  {
    group: "CTT-Cac-muc-Noi-dung › [AUTHZ] Gap (W5-A)",
    cases: [
      tc({
        id: "CTT_07",
        ref: "AUTHZ",
        caseName:
          "[Các mục Nội dung] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Contents/ContentItems",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

// ——— W6 ———
const w6settings = [
  ["CTT-Chu-de", "THEME", "Chủ đề", "/denkycung/Admin/Themes", 3],
  ["CTT-Tien-ich", "LAYER", "Tiện ích", "/denkycung/Admin/Layers", 2],
  ["CTT-Loai-Noi-dung", "CTYPE", "Loại Nội dung", "/denkycung/Admin/ContentTypes/List", 2],
  ["CTT-Phan-Noi-dung", "CPART", "Phần Nội dung", "/denkycung/Admin/ContentTypes/ListParts", 2],
  ["CTT-Ho-so", "MPROF", "Hồ sơ Media", "/denkycung/Admin/MediaProfiles", 2],
  ["CTT-Tuy-chon", "MOPT", "Tùy chọn Media", "/denkycung/Admin/Media/Options", 2],
];

for (const [sheet, prefix, label, p, start] of w6settings) {
  SHEETS[sheet] = [
    {
      group: `${sheet} › [ST] Bộ chuẩn (W6-A)`,
      cases: settingsPack({ prefix, label, path: p, start }),
    },
  ];
}

SHEETS["CTT-Thu-vien"] = [
  {
    group: "CTT-Thu-vien › [EP] Gap (W6-A)",
    cases: [
      tc({
        id: "MEDIA_06",
        ref: "/Admin/Media",
        caseName:
          "[Thư viện] Upload file ảnh nhỏ QA-AUTOTEST-A (png/jpg) — thấy trên danh sách rồi xóa",
        priority: "P0",
        prerequisites: PRE,
        testData: "File ảnh < 1MB tự tạo; tên QA-AUTOTEST-A-media",
        steps: `1. Mở Media
2. Upload ảnh test
3. Tìm thấy
4. Xóa cleanup`,
        expectedResult:
          "Upload thành công; xóa được. Ngưỡng dung lượng max: chưa chốt — không BVA max.",
        technique: "ST",
        coverage: "Happy path",
      }),
      tc({
        id: "MEDIA_07",
        ref: "AUTHZ",
        caseName: "[Thư viện] Chưa đăng nhập → redirect Login",
        priority: "P2",
        prerequisites: "Đã đăng xuất",
        testData: "/Admin/Media",
        steps: `1. Mở URL chưa login`,
        expectedResult: "Redirect Login.",
        technique: "AUTHZ",
        coverage: "Authorization",
      }),
    ],
  },
];

const w6query = [
  ["CTT-Indexes", "IDX", "Indexes", "/denkycung/Admin/indexing", 2],
  ["CTT-All-Queries", "AQ", "All Queries", "/denkycung/Admin/Queries/Index", 2],
  ["CTT-Run-Lucene-Query", "LUC", "Run Lucene Query", "/denkycung/Admin/Lucene/query", 2],
  [
    "CTT-Thuc-hien-truy-van-SQL",
    "SQL",
    "Thực hiện truy vấn SQL",
    "/denkycung/Admin/Queries/Sql/Query",
    2,
  ],
];

for (const [sheet, prefix, label, p, start] of w6query) {
  SHEETS[sheet] = [
    {
      group: `${sheet} › [EP] Bộ chuẩn query (W6-A)`,
      cases: queryPack({ prefix, label, path: p, start }),
    },
  ];
}

// ——— W7 ———
const w7 = [
  ["CTT-Tong-quat", "GEN", "Cài đặt Tổng quát", "/denkycung/Admin/Settings/general", 2],
  ["CTT-Go-loi", "DBG", "Cài đặt Gỡ lỗi", "/denkycung/Admin/Settings/debugging", 2],
  ["CTT-Ngon-ngu", "LOC", "Cài đặt Ngôn ngữ", "/denkycung/Admin/Settings/localization", 3],
  ["CTT-Khu-vuc", "ZONE", "Cài đặt Khu vực", "/denkycung/Admin/Settings/zones", 2],
  ["CTT-Noi-dung-trang-chu", "HOME", "Nội dung trang chủ", "/denkycung/Admin/Settings/HomepageContent", 2],
  ["CTT-Site-Search", "SSEARCH", "Site Search", "/denkycung/Admin/Settings/search", 2],
  ["CTT-Cong-thuc", "RECIPE", "Công thức", "/denkycung/Admin/Recipes", 2],
  ["CTT-LS-hoat-dong", "AUDIT", "Lịch sử hoạt động", "/denkycung/Admin/AuditTrail", 2],
  ["CTT-Tac-vu-Chay-nen", "BG", "Tác vụ chạy nền", "/denkycung/Admin/BackgroundTasks", 2],
  ["CTT-Tinh-nang", "FEAT", "Tính năng", "/denkycung/Admin/Features", 2],
];

for (const [sheet, prefix, label, p, start] of w7) {
  // AuditTrail / BackgroundTasks / Features / Recipes: nghiêng list-view hơn settings
  const listLike = ["CTT-LS-hoat-dong", "CTT-Tac-vu-Chay-nen", "CTT-Tinh-nang", "CTT-Cong-thuc"].includes(
    sheet
  );
  SHEETS[sheet] = [
    {
      group: `${sheet} › [ST] Bộ chuẩn (W7-A)`,
      cases: listLike
        ? [
            tc({
              id: `${prefix}_${String(start).padStart(2, "0")}`,
              ref: p,
              caseName: `[${label}] Danh sách/trang mở — có dữ liệu hoặc empty rõ, không 5xx`,
              priority: "P1",
              prerequisites: PRE_RO,
              testData: "Mở trang",
              steps: `1. Mở ${p}
2. Đọc danh sách / trạng thái
3. Chụp`,
              expectedResult: "HTTP 200; không AccessDenied; UI tiếng Việt rõ.",
              technique: "EP",
              coverage: "Smoke",
            }),
            tc({
              id: `${prefix}_${String(start + 1).padStart(2, "0")}`,
              ref: p,
              caseName: `[${label}] Chưa đăng nhập → redirect Login`,
              priority: "P2",
              prerequisites: "Đã đăng xuất",
              testData: p,
              steps: `1. Mở URL chưa login`,
              expectedResult: "Redirect Login.",
              technique: "AUTHZ",
              coverage: "Authorization",
            }),
          ]
        : settingsPack({ prefix, label, path: p, start }),
    },
  ];
}

function styleGroupRow(row) {
  row.font = { bold: true };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFC6EFCE" },
  };
}

function writeGroup(ws, rowNum, title) {
  const row = ws.getRow(rowNum);
  row.getCell(1).value = title;
  try {
    ws.mergeCells(rowNum, 1, rowNum, 12);
  } catch {
    /* ignore */
  }
  styleGroupRow(row);
  row.commit();
}

function writeTc(ws, rowNum, c) {
  const row = ws.getRow(rowNum);
  const vals = [
    c.id,
    c.ref,
    c.caseName,
    c.priority,
    c.prerequisites,
    c.testData,
    c.steps,
    c.expectedResult,
    c.technique,
    c.coverage,
    "",
    "",
  ];
  vals.forEach((v, i) => {
    row.getCell(i + 1).value = v;
    row.getCell(i + 1).alignment = { wrapText: true, vertical: "top" };
  });
  row.commit();
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const summary = [];

  for (const [sheetName, blocks] of Object.entries(SHEETS)) {
    const ws = wb.getWorksheet(sheetName);
    if (!ws) {
      summary.push({ sheetName, error: "MISSING_SHEET" });
      continue;
    }
    let rowNum = (ws.lastRow?.number || 1) + 1;
    let added = 0;
    for (const block of blocks) {
      if (block.group) {
        writeGroup(ws, rowNum, block.group);
        rowNum++;
      }
      for (const c of block.cases || []) {
        let exists = false;
        ws.eachRow((r, i) => {
          if (i === 1) return;
          if (String(r.getCell(1).value || "").trim() === c.id) exists = true;
        });
        if (exists) {
          console.warn("SKIP", sheetName, c.id);
          continue;
        }
        writeTc(ws, rowNum, c);
        rowNum++;
        added++;
      }
    }
    summary.push({ sheetName, added });
  }

  await wb.xlsx.writeFile(XLSX);
  const total = summary.reduce((s, x) => s + (x.added || 0), 0);
  console.log(JSON.stringify({ total, summary }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
