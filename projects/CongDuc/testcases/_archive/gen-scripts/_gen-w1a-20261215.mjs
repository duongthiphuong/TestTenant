/**
 * Gen gap TC W1-A (Tester A) — 2026-12-15
 * Sheets: Cong-khai-va-UI, Tiep-nhan-CTV, Man-hinh-khach,
 *         DT-Cau-hinh-QR-Thanh-toan, Mock-VTB
 * Prefix dữ liệu: QA-AUTOTEST-A-
 */
import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, "testcase_CongDuc.xlsx");

const UAT =
  "Môi trường UAT Đền Kỳ Cùng (https://congduclangson.ddns.net/denkycung) mở được";
const MOCK =
  "Mock VietinBank https://vietinbank-simulator.ddns.me/ mở được; alias vtb_sim_admin";
const CLEAN =
  "Tạo mới tiền tố QA-AUTOTEST-A-; cleanup + verify đã mất sau case (D-01/D-02)";
const PRE_CD = `${UAT}; ${MOCK}; ${CLEAN}`;
const PRE_ADMIN = `${UAT}; đăng nhập alias host_admin; domain Di tích; ${CLEAN}`;
const PRE_CTV = `${UAT}; mở /tiep-nhan-cong-duc; ${MOCK} nếu case CK/QR; ${CLEAN}`;
const PRE_KIOSK = `${UAT}; có URL kiosk ?mode=kiosk&pointId=…; cần 2 phiên CTV + màn khách; ${CLEAN}`;

/** @typedef {{ id: string, ref: string, caseName: string, priority: string, prerequisites: string, testData: string, steps: string, expectedResult: string, technique: string, coverage: string }} TC */
/** @typedef {{ group?: string, cases?: TC[] }} Block */

/** @type {Record<string, Block[]>} */
const SHEETS = {
  "Cong-khai-va-UI": [
    {
      group:
        "Cong-khai-va-UI › [ST] Công đức trực tuyến — tạo QR & sau thanh toán (W1-A 2026-12-15)",
      cases: [
        {
          id: "UI_42",
          ref: "D-04 · D-07 · /cong-duc",
          caseName:
            "[Công đức trực tuyến] Happy path cá nhân hợp lệ → «Tiếp tục» → «Xác nhận & tạo mã QR» hiện QR",
          priority: "P0",
          prerequisites: PRE_CD,
          testData:
            "Tạo mới QA-AUTOTEST-A-CD-42; họ tên QA-AUTOTEST-A Nguyen; SĐT hợp lệ; email hợp lệ; số tiền 100000; không ẩn danh",
          steps: `1. Mở /denkycung/cong-duc (hoặc #dt-cong-duc)
2. Điền họ tên, SĐT, email, số tiền 100000 (hoặc chọn preset 100k)
3. Bấm «Tiếp tục» → kiểm tra màn «Xác nhận thông tin»
4. Hoàn tất xác minh chống robot nếu UI yêu cầu
5. Bấm «Xác nhận & tạo mã QR»
6. Chụp màn QR / chờ thanh toán`,
          expectedResult:
            "Hiện mã QR (ảnh hoặc canvas) kèm số tiền 100.000 đ (hoặc VNĐ tương đương); không lỗi 5xx; không tạo hai hóa đơn khi chỉ bấm một lần.",
          technique: "ST",
          coverage: "Happy path",
        },
        {
          id: "UI_43",
          ref: "D-05 · Q-CONGDUC-13",
          caseName:
            "[Công đức trực tuyến] Auto-pay mock ~3s sau tạo QR → UI đổi trạng thái [PENDING Q-13 nhãn]",
          priority: "P0",
          prerequisites: `${PRE_CD}; Settings mock auto-pay ON (~3s) theo D-05`,
          testData:
            "Tạo mới QA-AUTOTEST-A-CD-43; số tiền 100000; chờ ≥5s sau khi QR hiện",
          steps: `1. Làm UI_42 tới khi QR hiện
2. Không Pay tay; chờ ≥5 giây (auto-pay ~3s + buffer)
3. Quan sát UI công đức / trang trạng thái
4. Mở mock Home/Transactions xác nhận đã có notify thành công
5. Ghi nguyên văn nhãn/trạng thái UI (không tự đặt tên)`,
          expectedResult:
            "Mock ghi nhận thanh toán/notify thành công. UI app đổi khỏi trạng thái «chờ QR» sang trạng thái sau thanh toán. Nhãn exact: [PENDING Q-CONGDUC-13] — ghi nguyên văn quan sát; chưa chốt PO thì không Pass/Fail phần nhãn.",
          technique: "ST",
          coverage: "State transition",
        },
        {
          id: "UI_44",
          ref: "D-05",
          caseName:
            "[Công đức trực tuyến] Tắt auto-pay → Pay tay trên mock → app cập nhật",
          priority: "P1",
          prerequisites: `${PRE_CD}; chỉ Tester A được đổi Settings mock (3A.5)`,
          testData:
            "Tạo mới QA-AUTOTEST-A-CD-44; tắt auto-pay trước; Pay tay đúng hóa đơn; ★ trả auto-pay ON sau case",
          steps: `1. Mock Settings: tắt «Tự động thanh toán khi tạo QR»
2. Tạo QR công đức QA-AUTOTEST-A-CD-44
3. Xác nhận sau >5s QR vẫn chờ (chưa paid)
4. Pay thủ công đúng hóa đơn trên mock
5. Quan sát UI app cập nhật
6. ★ Trả Settings auto-pay ON; báo Tester B`,
          expectedResult:
            "Khi auto-pay tắt: không tự paid. Sau Pay tay: mock notify OK và UI app cập nhật trạng thái đã thanh toán (nhãn [PENDING Q-13]). Settings đã trả mặc định D-05.",
          technique: "ST",
          coverage: "Negative / alternate path",
        },
      ],
    },
    {
      group:
        "Cong-khai-va-UI › [EP] Công đức trực tuyến — biến thể hợp lệ (W1-A 2026-12-15)",
      cases: [
        {
          id: "UI_45",
          ref: "/cong-duc · preset",
          caseName:
            "[Công đức trực tuyến] Chọn preset mức tiền gợi ý điền đúng số tiền vào ô",
          priority: "P1",
          prerequisites: UAT,
          testData:
            "Lần lượt các preset đang hiện trên UI (vd 50k/100k/200k/500k/1tr — ghi đúng nhãn UI, không bịa mức không có)",
          steps: `1. Mở /cong-duc
2. Với mỗi nút preset đang hiện: bấm → đọc giá trị ô Số tiền
3. Ghi bảng preset ↔ giá trị`,
          expectedResult:
            "Mỗi preset điền đúng số tương ứng vào ô Số tiền; không lỗi JS; bộ preset khớp UI_14 (đồng nhất trang chủ nếu so).",
          technique: "EP",
          coverage: "Positive",
        },
        {
          id: "UI_46",
          ref: "UI_05 · ẩn danh",
          caseName:
            "[Công đức trực tuyến] Bật «Ẩn danh» → vẫn tạo được mã QR (happy ẩn danh)",
          priority: "P0",
          prerequisites: PRE_CD,
          testData:
            "Tạo mới QA-AUTOTEST-A-CD-46; bật Ẩn danh; số tiền 100000; họ tên để trống hoặc theo UI khi ẩn danh",
          steps: `1. Mở /cong-duc, bật «Ẩn danh» — xác nhận alert bảng vàng (UI_05)
2. Điền số tiền 100000 và field còn bắt buộc
3. Tiếp tục → Xác nhận & tạo mã QR`,
          expectedResult:
            "Tạo QR thành công. Không bắt buộc họ tên khi ẩn danh (nếu UI vẫn bắt → ghi Fail kèm ảnh). Alert bảng vàng vẫn đúng copy UI_05.",
          technique: "EP",
          coverage: "Happy path",
        },
        {
          id: "UI_47",
          ref: "/cong-duc · tổ chức",
          caseName:
            "[Công đức trực tuyến] Tổ chức / doanh nghiệp + tên tổ chức → tạo mã QR",
          priority: "P1",
          prerequisites: PRE_CD,
          testData:
            "Tạo mới QA-AUTOTEST-A-CD-47; chọn Tổ chức; tên «QA-AUTOTEST-A Org»; số tiền 200000",
          steps: `1. Chọn loại Tổ chức / doanh nghiệp (nếu có radio/dropdown)
2. Điền tên tổ chức QA-AUTOTEST-A Org và số tiền 200000
3. Tiếp tục → Xác nhận & tạo mã QR`,
          expectedResult:
            "Tạo QR thành công với số tiền 200.000; tên tổ chức được mang sang màn xác nhận / nội dung liên quan.",
          technique: "EP",
          coverage: "Happy path",
        },
      ],
    },
    {
      group:
        "Cong-khai-va-UI › [BVA] Công đức — số tiền min đã quan sát (W1-A 2026-12-15)",
      cases: [
        {
          id: "UI_48",
          ref: "inventory min=10000 · BUG-LIST quan sát",
          caseName:
            "[Công đức trực tuyến] Số tiền 9.999 đ (min−1) → không tạo QR",
          priority: "P0",
          prerequisites: UAT,
          testData: "amount = 9999; các field khác hợp lệ",
          steps: `1. Mở /cong-duc, điền field hợp lệ, số tiền 9999
2. Bấm Tiếp tục / Xác nhận & tạo mã QR`,
          expectedResult:
            "Không tạo mã QR; thông báo lỗi tiếng Việt tại/ gần trường Số tiền (hoặc chặn bước tiếp). Không 5xx.",
          technique: "BVA",
          coverage: "Boundary",
        },
        {
          id: "UI_49",
          ref: "inventory min=10000",
          caseName:
            "[Công đức trực tuyến] Số tiền 10.000 đ (min) → tạo QR được",
          priority: "P0",
          prerequisites: PRE_CD,
          testData: "Tạo mới QA-AUTOTEST-A-CD-49; amount = 10000",
          steps: `1. Điền hợp lệ, số tiền 10000
2. Tạo mã QR (đủ 2 bước)
3. Cleanup sau case`,
          expectedResult:
            "Tạo QR thành công với số tiền 10.000. (MAX amount: chưa chốt — không assert trần.)",
          technique: "BVA",
          coverage: "Boundary",
        },
      ],
    },
    {
      group:
        "Cong-khai-va-UI › [EG] Công đức — đoán lỗi & XSS thăm dò (W1-A 2026-12-15)",
      cases: [
        {
          id: "UI_50",
          ref: "EG double-submit",
          caseName:
            "[Công đức trực tuyến] Double-submit «Xác nhận & tạo mã QR» → một hóa đơn/QR",
          priority: "P1",
          prerequisites: PRE_CD,
          testData: "Tạo mới QA-AUTOTEST-A-CD-50; double-click nhanh nút tạo QR",
          steps: `1. Điền form hợp lệ tới màn xác nhận
2. Double-click / bấm liên tiếp «Xác nhận & tạo mã QR»
3. Đối chiếu số QR/hóa đơn phía app và log mock`,
          expectedResult:
            "Chỉ sinh một yêu cầu thanh toán/QR cho lần thao tác; không nhân đôi hóa đơn cùng nội dung.",
          technique: "EG",
          coverage: "Error guessing",
        },
        {
          id: "UI_51",
          ref: "EG network",
          caseName:
            "[Công đức trực tuyến] Mất mạng khi bấm tạo QR → báo lỗi tiếng Việt, không treo",
          priority: "P1",
          prerequisites: UAT,
          testData: "Form đã hợp lệ; DevTools Offline hoặc chặn request create",
          steps: `1. Điền form hợp lệ tới màn xác nhận
2. Bật Offline / abort request tạo QR
3. Bấm «Xác nhận & tạo mã QR»
4. Quan sát thông báo; bật lại mạng`,
          expectedResult:
            "Thông báo lỗi tiếng Việt rõ (không treo spinner vô hạn); không 5xx lộ stack; có thể thử lại khi có mạng.",
          technique: "EG",
          coverage: "Error guessing",
        },
        {
          id: "UI_52",
          ref: "K-02 XSS thăm dò",
          caseName:
            "[Công đức trực tuyến] Họ tên chứa `<script>alert(1)</script>` → không thực thi XSS",
          priority: "P1",
          prerequisites: PRE_CD,
          testData:
            "Tạo mới QA-AUTOTEST-A-CD-52; name = `<script>alert(1)</script>`; amount 100000",
          steps: `1. Nhập họ tên payload XSS (một field invalid/thăm dò duy nhất)
2. Tạo QR nếu hệ cho phép, hoặc quan sát validate
3. Kiểm tra DOM / màn xác nhận / bảng vàng liên quan không execute script`,
          expectedResult:
            "Không chạy alert/script. Payload được encode/escape hoặc bị từ chối validate. Nếu lưu được: hiển thị dạng text an toàn.",
          technique: "EG",
          coverage: "Security",
        },
      ],
    },
  ],

  "Tiep-nhan-CTV": [
    {
      group:
        "Tiep-nhan-CTV › [EP][EG] Gap biên CK / hiện vật / responsive (W1-A 2026-12-15)",
      cases: [
        {
          id: "TN_CTV_37",
          ref: "D-08 · CK",
          caseName:
            "[CTV · CK] Số tiền 10.000 đ (min quan sát) + chuyển khoản → hiện QR chờ",
          priority: "P0",
          prerequisites: PRE_CTV,
          testData:
            "Tạo mới QA-AUTOTEST-A-CTV-37; Cá nhân; CK; amount 10000",
          steps: `1. Chọn điểm đang mở → Bắt đầu tiếp nhận
2. Cá nhân + Chuyển khoản + số tiền 10000
3. Tạo phiếu
4. Quan sát màn chờ / QR
5. Cleanup`,
          expectedResult:
            "Tạo phiếu CK thành công; hiện QR hoặc trạng thái chờ thanh toán; số tiền 10.000. Cleanup xong.",
          technique: "EP",
          coverage: "Boundary",
        },
        {
          id: "TN_CTV_38",
          ref: "Q-CONGDUC-20",
          caseName:
            "[CTV · Hiện vật] Thiếu phân loại chuẩn → không tạo phiếu, báo lỗi",
          priority: "P1",
          prerequisites: PRE_CTV,
          testData:
            "Hiện vật; để trống phân loại; SL=1; các field khác tối thiểu",
          steps: `1. Chọn hình thức Hiện vật
2. Không chọn phân loại (để trống)
3. Bấm Tạo phiếu`,
          expectedResult:
            "Không tạo phiếu; thông báo lỗi tiếng Việt yêu cầu phân loại / loại hiện vật. (Một invalid duy nhất.)",
          technique: "EG",
          coverage: "Validation",
        },
        {
          id: "TN_CTV_39",
          ref: "Q-CONGDUC-20",
          caseName:
            "[CTV · Hiện vật] Số lượng = 0 → không tạo phiếu, báo lỗi",
          priority: "P1",
          prerequisites: PRE_CTV,
          testData: "Hiện vật; phân loại hợp lệ; SL=0",
          steps: `1. Hiện vật + phân loại hợp lệ + SL = 0
2. Bấm Tạo phiếu`,
          expectedResult:
            "Không tạo phiếu; lỗi tiếng Việt tại/ gần số lượng. Không 5xx.",
          technique: "BVA",
          coverage: "Boundary",
        },
        {
          id: "TN_CTV_40",
          ref: "TN_CTV_24 · nội dung CK",
          caseName:
            "[CTV · CK] Nội dung chuyển khoản trên QR/hướng dẫn có mã phiếu",
          priority: "P1",
          prerequisites: PRE_CTV,
          testData: "Tạo mới QA-AUTOTEST-A-CTV-40; CK 100000; họ tên QA-AUTOTEST-A",
          steps: `1. Tạo phiếu CK thành công
2. Đọc nội dung CK / hướng dẫn / QR payload (nếu UI hiện text)
3. Đối chiếu mã phiếu vừa tạo`,
          expectedResult:
            "Nội dung CK chứa mã phiếu (và tên nếu UI thiết kế vậy); khớp phiếu vừa tạo.",
          technique: "EP",
          coverage: "Positive",
        },
        {
          id: "TN_CTV_41",
          ref: "Q-CONGDUC-04",
          caseName:
            "[CTV] Tài khoản role CTV (không phải host_admin) tạo phiếu được [PENDING Q-04]",
          priority: "P2",
          prerequisites:
            "Có alias role CTV trong account.md (Q-04). Thiếu → BLOCKED ACCOUNT, không bịa tài khoản.",
          testData: "alias CTV nếu có; phiếu QA-AUTOTEST-A-CTV-41 tiền mặt",
          steps: `1. Đăng nhập bằng alias CTV (không dùng host_admin)
2. Mở /tiep-nhan-cong-duc → tạo phiếu tiền mặt tối thiểu
3. Cleanup`,
          expectedResult:
            "Nếu có account: tạo phiếu thành công theo quyền CTV. Nếu chưa có account trong account.md: BLOCKED — Q-CONGDUC-04.",
          technique: "AUTHZ",
          coverage: "Authorization",
        },
        {
          id: "TN_CTV_42",
          ref: "CL responsive",
          caseName:
            "[CTV] Form tiếp nhận ở viewport 390×844 không tràn ngang",
          priority: "P2",
          prerequisites: PRE_CTV,
          testData: "Viewport 390×844; form đã mở tại một điểm",
          steps: `1. Mở form CTV ở 390×844 (hasTouch)
2. So scrollWidth vs clientWidth
3. Thao tác các field chính vẫn bấm được`,
          expectedResult:
            "scrollWidth ≤ clientWidth; không che mất CTA Tạo phiếu; chữ đọc được (≥12px khuyến nghị).",
          technique: "CL",
          coverage: "Responsive",
        },
        {
          id: "TN_CTV_43",
          ref: "D-09 · in",
          caseName:
            "[CTV] In phiếu tiền mặt — đối chiếu phôi [BLOCKED tới có file mẫu D-09]",
          priority: "P2",
          prerequisites:
            "Đã tạo phiếu TM QA-AUTOTEST-A-CTV-43; file phôi mẫu trong Docs/shared — thiếu thì không Pass layout",
          testData: "Phiếu TM vừa tạo; file phôi nếu có",
          steps: `1. Tạo phiếu tiền mặt
2. Bấm In / In lại
3. Nếu có file phôi: đối chiếu bố cục; không có: ghi OBS + BLOCKED DATA`,
          expectedResult:
            "Có file phôi: nội dung khớp khung, không tràn mã phiếu. Chưa có file: BLOCKED D-09 / Q-P10 — chỉ ghi nhận nút In mở được hay không.",
          technique: "CL",
          coverage: "Print layout",
        },
        {
          id: "TN_CTV_44",
          ref: "Q-P03 · TN_CTV_05",
          caseName:
            "[CTV · Chọn điểm] Điểm «Tạm đóng» — hành vi chốt [PENDING Q-P03]",
          priority: "P1",
          prerequisites:
            "Có ≥1 điểm trạng thái Tạm đóng trên UAT; [PENDING Q-P03] chưa chốt expected",
          testData: "Điểm Tạm đóng",
          steps: `1. Mở danh sách điểm
2. Tìm điểm Tạm đóng → thử «Bắt đầu tiếp nhận»
3. Ghi nguyên văn UI (disabled / toast / cho vào form…)`,
          expectedResult:
            "[PENDING Q-P03] Ghi nhận hành vi thực tế. Chưa Pass/Fail đến khi PO chốt: chặn hẳn hay cho vào form.",
          technique: "EP",
          coverage: "Pending clarification",
        },
      ],
    },
  ],

  "Man-hinh-khach": [
    {
      group:
        "Man-hinh-khach › [ST][EG] Đồng bộ điểm & lỗi QR (W1-A 2026-12-15)",
      cases: [
        {
          id: "KH_08",
          ref: "UC-05 · pointId",
          caseName:
            "[Kiosk] Hai pointId khác nhau không lẫn phiếu CK của nhau",
          priority: "P0",
          prerequisites: PRE_KIOSK,
          testData:
            "Hai điểm A/B; phiếu CK QA-AUTOTEST-A-KH-08 chỉ tạo trên điểm A",
          steps: `1. Mở kiosk pointId=A và pointId=B (hai tab)
2. CTV tạo phiếu CK trên điểm A
3. Quan sát kiosk A hiện QR; kiosk B vẫn chờ / không hiện phiếu A
4. Cleanup`,
          expectedResult:
            "Chỉ kiosk đúng pointId hiển thị phiếu; kiosk điểm khác không lẫn QR/phiếu.",
          technique: "ST",
          coverage: "State transition",
        },
        {
          id: "KH_09",
          ref: "run-full 2026-12-10 BLOCKED qrImageBase64",
          caseName:
            "[Kiosk] API/UI trả QR rỗng → empty state tiếng Việt, không treo",
          priority: "P0",
          prerequisites: `${PRE_KIOSK}; tái hiện khi qrImageBase64 rỗng hoặc ảnh QR không render`,
          testData: "Phiếu CK; quan sát network confirm-transfer / tương đương",
          steps: `1. CTV tạo CK; mở kiosk đúng point
2. Nếu QR không hiện: đọc network (qrImageBase64 / URL ảnh)
3. Quan sát UI empty/error
4. Ghi status API`,
          expectedResult:
            "UI không spinner vô hạn; có thông báo/empty state tiếng Việt. Nếu API vẫn rỗng trên UAT: Fail sản phẩm kèm bằng chứng network (không BLOCKED mơ hồ).",
          technique: "EG",
          coverage: "Error guessing",
        },
        {
          id: "KH_10",
          ref: "TN_CTV_26",
          caseName:
            "[Kiosk] CTV hủy phiếu đang chờ CK → màn khách về trạng thái chờ",
          priority: "P0",
          prerequisites: PRE_KIOSK,
          testData:
            "Tạo mới QA-AUTOTEST-A-KH-10; phiếu CK đang hiện trên kiosk; CTV bấm Hủy",
          steps: `1. Tạo CK → kiosk hiện QR
2. Trên CTV: Hủy phiếu đang chờ
3. Quan sát kiosk`,
          expectedResult:
            "Kiosk trở về màn chờ (KH_01); không còn QR phiếu đã hủy.",
          technique: "ST",
          coverage: "State transition",
        },
        {
          id: "KH_11",
          ref: "CL responsive",
          caseName:
            "[Kiosk] Viewport dọc 1080×1920 (hoặc 800×1280) không tràn, QR đọc được",
          priority: "P2",
          prerequisites: PRE_KIOSK,
          testData: "Viewport portrait lớn; có hoặc không có phiếu",
          steps: `1. Mở kiosk ở 800×1280 hoặc 1080×1920
2. Đo tràn ngang; chụp màn chờ và màn QR (nếu có)`,
          expectedResult:
            "Không tràn ngang; QR (nếu có) đủ lớn để quét thử; chữ hướng dẫn đọc được.",
          technique: "CL",
          coverage: "Responsive",
        },
        {
          id: "KH_12",
          ref: "Q-CONGDUC-18",
          caseName:
            "[Kiosk] Entry URL mode=kiosk&pointId mở được HTTP 200 đúng tên điểm",
          priority: "P1",
          prerequisites: `${UAT}; lấy pointId thật từ Admin Điểm tiếp nhận hoặc card CTV`,
          testData: "pointId hợp lệ trên denkycung",
          steps: `1. Lấy pointId từ UI Admin/CTV
2. Mở /tiep-nhan-cong-duc?mode=kiosk&pointId=<id>
3. Đọc tên điểm trên màn`,
          expectedResult:
            "HTTP 200; hiển thị đúng tên điểm tương ứng pointId. Sai id → empty/lỗi tiếng Việt rõ (ghi nhận).",
          technique: "EP",
          coverage: "Smoke",
        },
      ],
    },
  ],

  "DT-Cau-hinh-QR-Thanh-toan": [
    {
      group:
        "DT-Cau-hinh-QR-Thanh-toan › [EP][EG] Gap cấu hình QR (W1-A 2026-12-15 · chỉ A sửa)",
      cases: [
        {
          id: "CHVH_09",
          ref: "/Admin/Merit/CongDuc/QrConfig",
          caseName:
            "[QrConfig] Đổi mẫu QR → «Xem QR tĩnh» đổi ảnh tương ứng",
          priority: "P1",
          prerequisites: PRE_ADMIN,
          testData:
            "≥2 mẫu QR trong dropdown; không lưu bền nếu chỉ đang xem — hoặc hoàn tác sau case",
          steps: `1. Mở QrConfig; Đồng bộ từ Penny nếu danh sách trống
2. Chọn tài khoản nhận
3. Chọn mẫu A → Xem QR tĩnh → chụp
4. Chọn mẫu B → Xem QR tĩnh → chụp so sánh
5. Không để cấu hình lệch mặc định UAT (hoặc Lưu rồi hoàn tác có chủ đích)`,
          expectedResult:
            "Ảnh/mã QR đổi theo mẫu; không 5xx. Cấu hình UAT không bị phá sau case (A là chủ QrConfig).",
          technique: "EP",
          coverage: "Positive",
        },
        {
          id: "CHVH_10",
          ref: "EG validate",
          caseName:
            "[QrConfig] «Lưu vào tài khoản» khi chưa chọn tài khoản nhận → không lưu / báo lỗi",
          priority: "P1",
          prerequisites: PRE_ADMIN,
          testData: "Không chọn tài khoản nhận (hoặc clear selection nếu UI cho)",
          steps: `1. Đảm bảo chưa chọn tài khoản nhận
2. Bấm «Lưu vào tài khoản»
3. Quan sát toast/validation`,
          expectedResult:
            "Không lưu thành công im lặng; có thông báo tiếng Việt hoặc nút disabled. Không 5xx.",
          technique: "EG",
          coverage: "Validation",
        },
        {
          id: "CHVH_11",
          ref: "AUTHZ",
          caseName:
            "[QrConfig] Chưa đăng nhập mở URL QrConfig → redirect Login",
          priority: "P1",
          prerequisites: "Phiên đã đăng xuất / cửa sổ ẩn danh",
          testData: "URL /denkycung/Admin/Merit/CongDuc/QrConfig",
          steps: `1. Đăng xuất hoặc cửa sổ sạch
2. Dán URL QrConfig
3. Quan sát redirect`,
          expectedResult:
            "Chuyển tới trang Login (hoặc challenge auth); không hiện form cấu hình QR khi chưa auth.",
          technique: "AUTHZ",
          coverage: "Authorization",
        },
        {
          id: "CHVH_12",
          ref: "3A.5 · D-01",
          caseName:
            "[QrConfig] Sau case đổi cấu hình — trả về cấu hình mặc định UAT và báo Tester B",
          priority: "P0",
          prerequisites: PRE_ADMIN,
          testData:
            "Ghi snapshot cấu hình trước khi đổi; mọi thay đổi mang mục đích test",
          steps: `1. Ghi nhận TK nhận + mẫu QR hiện tại (ảnh/ghi chú)
2. Đổi một giá trị test (có chủ đích)
3. Trả lại đúng snapshot bước 1 → Lưu
4. F5 xác nhận
5. Nhắn Tester B: QrConfig đã trả mặc định`,
          expectedResult:
            "Cấu hình sau case = snapshot ban đầu; F5 khớp. Có bằng chứng đã báo B (ghi trong cột thực tế khi chạy).",
          technique: "ST",
          coverage: "Cleanup",
        },
        {
          id: "CHVH_13",
          ref: "H1 · D-04",
          caseName:
            "[QrConfig → Public] Sau khi cấu hình TK nhận hợp lệ — /cong-duc vẫn tạo QR được (smoke H1)",
          priority: "P0",
          prerequisites: `${PRE_ADMIN}; QrConfig đang có TK nhận Penny sandbox hợp lệ; ${MOCK}`,
          testData: "QA-AUTOTEST-A-QRCFG-13; public amount 100000",
          steps: `1. Xác nhận QrConfig đã Đồng bộ + có TK nhận
2. Mở /cong-duc tạo QR (như UI_42 rút gọn)
3. Xác nhận mock nhận yêu cầu tạo QR
4. Cleanup`,
          expectedResult:
            "Public tạo QR thành công; mock có log yêu cầu. Phục vụ bàn giao H1 cho B.",
          technique: "ST",
          coverage: "Cross-module",
        },
        {
          id: "CHVH_14",
          ref: "Q-CONGDUC-19",
          caseName:
            "[QrConfig] «Tạo QR với key» hai lần liên tiếp — không lỗi; ghi nhận key/QR mới [PENDING Q-19 map tĩnh/động]",
          priority: "P2",
          prerequisites: PRE_ADMIN,
          testData: "Tài khoản nhận đã chọn; bấm Tạo QR với key ×2",
          steps: `1. Tạo QR với key lần 1 — chụp
2. Tạo QR với key lần 2 — chụp
3. Ghi khác biệt (nếu có) — không suy diễn map custCode`,
          expectedResult:
            "Cả hai lần không 5xx. Khác biệt key/ảnh: ghi nhận. Map QR tĩnh vs động: [PENDING Q-CONGDUC-19].",
          technique: "EG",
          coverage: "Pending clarification",
        },
      ],
    },
  ],

  "Mock-VTB": [
    {
      group:
        "Mock-VTB › [ST][EG] Gap Settings / H1 / cleanup (W1-A 2026-12-15 · chỉ A đổi Settings)",
      cases: [
        {
          id: "MK_19",
          ref: "D-05 · MK_08 · 3A.5",
          caseName:
            "[Mock] Checklist trả mặc định: auto-pay ON ~3s + kịch bản lỗi OFF + báo Tester B",
          priority: "P0",
          prerequisites: `${MOCK}; sau bất kỳ case đã đổi Settings`,
          testData: "Settings hiện tại sau batch lỗi",
          steps: `1. Mở Mock Settings
2. Bật lại tự động thanh toán khi tạo QR (~3s)
3. Tắt/xoá kịch bản lỗi đang bật (chữ ký sai, HTTP 500… nếu có)
4. Lưu nếu UI có nút Lưu
5. Tạo 1 QR công đức nhỏ xác nhận auto-pay vẫn chạy
6. Nhắn Tester B: mock đã trả mặc định`,
          expectedResult:
            "Settings = mặc định D-05; QR thử nghiệm auto-pay trong ~3–5s; B được thông báo. Cleanup phiếu thử QA-AUTOTEST-A-.",
          technique: "ST",
          coverage: "Cleanup",
        },
        {
          id: "MK_20",
          ref: "MK_10",
          caseName:
            "[Mock] Liệt kê control kịch bản lỗi còn thiếu trên Settings — Not test từng mục không có",
          priority: "P2",
          prerequisites: MOCK,
          testData: "Trang Settings mock build hiện tại",
          steps: `1. Mở Settings
2. Liệt kê control lỗi có thật (không gửi notify / chữ ký sai / HTTP 500 / timeout…)
3. Mục Dev từng mô tả nhưng không có UI → ghi Not test + ảnh Settings`,
          expectedResult:
            "Bảng control: Có / Không. Không bịa bước chạy cho control không tồn tại. Cập nhật MK_09/MK_10 khi chạy.",
          technique: "EG",
          coverage: "Observation",
        },
        {
          id: "MK_21",
          ref: "H1 · D-05",
          caseName:
            "[Mock · H1] Sau tạo QR public công đức — Home có log «Yêu cầu tạo QR» khớp số tiền",
          priority: "P0",
          prerequisites: `${PRE_CD}; auto-pay ON`,
          testData: "QA-AUTOTEST-A-MK-21; amount 100000 từ /cong-duc",
          steps: `1. Tạo QR public (UI_42)
2. Ngay sau đó mở mock Home
3. Đối chiếu log yêu cầu tạo QR gần đây (số tiền / thời điểm)
4. Cleanup`,
          expectedResult:
            "Có dòng log yêu cầu tạo QR tương ứng giao dịch vừa tạo (số tiền khớp). Phục vụ H1.",
          technique: "ST",
          coverage: "Cross-module",
        },
        {
          id: "MK_22",
          ref: "D-06 · Transactions",
          caseName:
            "[Mock] Transactions — nút «Gửi lại» notify cho giao dịch đã có (không tạo HĐ mới)",
          priority: "P1",
          prerequisites: `${MOCK}; đã có ≥1 giao dịch/notify từ case QA-AUTOTEST-A-`,
          testData: "Giao dịch QA-AUTOTEST-A vừa thanh toán hoặc đang ở danh sách Transactions",
          steps: `1. Mở Transactions
2. Chọn một giao dịch test → Gửi lại (nếu có nút)
3. Quan sát kết quả Penny/app (không Fail nếu nút không có — ghi Not test)`,
          expectedResult:
            "Nếu có nút: gửi lại không làm sập mock; hành vi idempotent hoặc thông báo rõ. Không có nút: Not test + ảnh.",
          technique: "EG",
          coverage: "Payment",
        },
      ],
    },
  ],
};

function styleGroupRow(row) {
  row.font = { bold: true, color: { argb: "FF000000" } };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFC6EFCE" },
  };
}

function writeTc(ws, rowNum, tc) {
  const row = ws.getRow(rowNum);
  const vals = [
    tc.id,
    tc.ref,
    tc.caseName,
    tc.priority,
    tc.prerequisites,
    tc.testData,
    tc.steps,
    tc.expectedResult,
    tc.technique,
    tc.coverage,
    "",
    "",
  ];
  vals.forEach((v, i) => {
    row.getCell(i + 1).value = v;
    row.getCell(i + 1).alignment = { wrapText: true, vertical: "top" };
  });
  row.commit();
}

function writeGroup(ws, rowNum, title) {
  const row = ws.getRow(rowNum);
  row.getCell(1).value = title;
  // merge A-L if possible
  try {
    ws.mergeCells(rowNum, 1, rowNum, 12);
  } catch {
    /* already merged or conflict — keep single cell */
  }
  styleGroupRow(row);
  row.commit();
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  const summary = [];

  for (const [sheetName, blocks] of Object.entries(SHEETS)) {
    const ws = wb.getWorksheet(sheetName);
    if (!ws) throw new Error(`Missing sheet: ${sheetName}`);

    let rowNum = (ws.lastRow?.number || 1) + 1;
    let added = 0;

    for (const block of blocks) {
      if (block.group) {
        writeGroup(ws, rowNum, block.group);
        rowNum++;
      }
      for (const tc of block.cases || []) {
        // skip if ID already exists
        let exists = false;
        ws.eachRow((r, i) => {
          if (i === 1) return;
          if (String(r.getCell(1).value || "").trim() === tc.id) exists = true;
        });
        if (exists) {
          console.warn(`SKIP existing ${tc.id}`);
          continue;
        }
        writeTc(ws, rowNum, tc);
        rowNum++;
        added++;
      }
    }
    summary.push({ sheetName, added, lastRow: rowNum - 1 });
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
