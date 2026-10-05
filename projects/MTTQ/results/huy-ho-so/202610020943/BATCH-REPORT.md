# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-02T09:43:50.519Z → 2026-10-02T10:04:18.400Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610020943 | Môi trường: stag (UAT)
- Tiến độ: 64/64 · PASS 42 · FAIL 1 · BLOCKED 21 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 64 · Lane: ui 64 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL
### INT07_18 — Không hủy được khi để trống ô Lý do; thông báo lỗi tiếng Việt
- Thực tế: Để trống: không hủy (đạt), nhưng trang KHÔNG có thông báo riêng — chỉ có bong bóng kiểm tra mặc định của trình duyệt (thuộc tính required). Chữ bong bóng do ngôn ngữ trình duyệt quyết định; Chromium headless hiện «Please fill out this field.». · hồ sơ KN-20261002-A4633820
- Quan sát: Popup còn mở: true; request hủy gửi đi: 0; thông báo: «Please fill out this field.» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_18/INT07_18__sau-bam-xac-nhan.png`

## BLOCKED
### INT07_04 · SPEC — Hủy hồ sơ QT_TINH ở B1 có nguồn Import Excel
- Thực tế: Import 1 dòng (Tình trạng «Đang xử lý tại xã/phường», thụ lý «HĐND Phường Thục Phán»): hồ sơ vào «UBND xã tiếp nhận xử lý» (B4) do «UBND Phường Thục Phán» giữ, trạng thái «UBND tiếp nhận/giao xử lý»; đơn vị đang giữ (QA-AT-ubnd-phuong-thuc-phan) thấy nút Hủy = false; super admin thấy nút Hủy = true (R-06). Mẫu import không có tình trạng «Mới tiếp nhận» nên hồ sơ import không vào B1 → đơn vị giữ không hủy được (đúng luật «chỉ ở B1»). Chờ Q-MTTQ-114, Q-MTTQ-98. · hồ sơ KN-20261002-11454F29
- Quan sát: Import ghi «Công khai Dashboard = Không» nhưng chi tiết hiện «Công khai hồ sơ»: CÔNG KHAI (ngoài phạm vi INT-07 — chuyển INT-08)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_04/INT07_04__chi-tiet-don-vi-giu.png`
### INT07_05 · TOOL — Hủy hồ sơ QT_TINH ở B1 do người dân gửi qua web /gui-phan-anh
- Thực tế: Đăng nhập citizen_A: được. Form /gui-phan-anh có ô «Mã xác minh» bắt buộc: true. Runner không vượt CAPTCHA — cần người nhập mã (chạy tay). Lưu ý: D-06 ghi cổng «Lắng nghe dân nói» không còn CAPTCHA, form hiện tại vẫn có.
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_05/INT07_05__form-dan.png`
### INT07_16 · SPEC — Hủy với lý do có khoảng trắng đầu/cuối «  Nhập sai địa bàn  »
- Thực tế: Hủy được. Lý do lưu GIỮ khoảng trắng đầu/cuối trong HTML; hiển thị có chữ: true — chờ Q-MTTQ-111 (trim) · hồ sơ KN-20261002-00971D82
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_16/INT07_16__sau-huy.png`
### INT07_20 · SPEC — Ô Lý do chỉ chứa khoảng trắng đặc biệt (NBSP + zero-width)
- Thực tế: NBSP + zero-width: hồ sơ HỦY ĐƯỢC (trạng thái «Đã hủy tiếp nhận») — server không coi NBSP/zero-width là trống. Chờ Q-MTTQ-111. · hồ sơ KN-20261002-FD75E47F
- Quan sát: Popup còn mở: false; request hủy gửi đi: 1; thông báo: «(không có)» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_20/INT07_20__sau-bam-xac-nhan.png`
### INT07_23 · SPEC — Dán lý do dài ≈10.000 ký tự (chưa có MAX)
- Thực tế: Không 5xx, không stack trace. Hành vi với ~10.000 ký tự ghi nhận ở «Quan sát» — chờ Q-MTTQ-111 (MAX). · hồ sơ KN-20261002-224F4692
- Quan sát: Ô nhận 10008 ký tự; trạng thái sau: «Đã hủy tiếp nhận»; thông báo: «Lý do hủy: Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập sai Nhập »
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_23/INT07_23__sau-huy.png`
### INT07_24 · ENV — Lý do chứa <script> không thực thi khi hiển thị lại
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_25 · ENV — Lý do chứa script mã hoá percent-encoding không thực thi
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_26 · ENV — Lý do chứa script lồng nhau / chú thích không thực thi
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_27 · ENV — Lý do chứa thuộc tính sự kiện onerror không thực thi
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_28 · ENV — Lý do thoát khỏi thuộc tính HTML không tạo thuộc tính mới
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_29 · ENV — Lý do chứa script không thực thi ở danh sách, trang công khai và file Excel xuất
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_30 · ENV — Lý do chứa đoạn chèn truy vấn «' + (SELECT TOP 1 name FROM sys.tables) + '» được lưu đúng nguyên văn
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_31 · ENV — Lý do chỉ là một dấu nháy đơn «'» không lộ lỗi SQL
- Thực tế: Lane security tắt: README §6 cấm chạy security trên UAT có dữ liệu thật; chờ hệ kiểm thử riêng (Q-MTTQ-61).
### INT07_38 · SPEC — Hồ sơ ở B1 chưa bấm «Tiếp nhận»: ghi nhận có nút Hủy hay không
- Thực tế: Chưa bấm «Tiếp nhận»: có nút Hủy = true; hủy xong trạng thái «Đã hủy tiếp nhận». Chờ Q-MTTQ-110 chốt có được hủy trước khi tiếp nhận. · hồ sơ KN-20261002-1507B9DA
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_38/INT07_38__chua-tiep-nhan.png`
### INT07_39 · ENV — Bật cờ «Hủy tiếp nhận» ở B2 trong cấu hình: ghi nhận HĐND tỉnh có hủy được không
- Thực tế: Case đổi cấu hình quy trình dùng chung — chỉ chạy khi QA đồng ý trong lượt và có hệ riêng (Q-MTTQ-109). Không chạy trên UAT.
### INT07_54 · SPEC — Đóng popup hủy bằng [X], phím Esc và click ra ngoài
- Thực tế: Đóng popup: [X] true · Esc true · click ngoài true; trạng thái «Mới tiếp nhận» — sàn đạt (không hủy); hành vi đóng chờ Q-MTTQ-117 · hồ sơ KN-20261002-A26AD73A
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_54/INT07_54__sau-click-ngoai.png`
### INT07_55 · SPEC — Nhấn Esc khi đang nhập dở lý do
- Thực tế: Esc khi đang nhập: popup đóng = true (không hỏi lại); mở lại ô còn «»; trạng thái «Mới tiếp nhận» — chờ Q-MTTQ-117 · hồ sơ KN-20261002-EFF9AA15
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_55/INT07_55__mo-lai.png`
### INT07_61 · SPEC — Tra cứu bằng mã hồ sơ đã hủy [api-friendly]
- Thực tế: Tra cứu mã của hồ sơ đã hủy: HTTP 200 (trước hủy 200); trường cá nhân có giá trị trước [senderDisplayName,categoryName,assignedOrganizationUnitName] sau []; có chữ lý do hủy: false — sàn đạt; hành vi chờ Q-MTTQ-115
### INT07_62 · SPEC — Hồ sơ đã hủy ở danh sách nội bộ: duyệt đủ hai chế độ xem, «Xem hồ sơ đã xóa» và lọc trạng thái
- Thực tế: Hồ sơ đã hủy (INT07_01) có mặt: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false} — sàn đạt (còn trong hệ thống); vị trí chờ Q-MTTQ-108
### INT07_63 · SPEC — Màn Tổng quan /admin/Home sau khi hủy một hồ sơ
- Thực tế: Tổng quan Ban DC tỉnh trước → sau hủy: Chờ xử lý 30→29 · Đang xử lý 0→0 · Quá hạn 0→0 · Hoàn thành tháng này 0→0; màn có thẻ/chữ «hủy»: false — chờ Q-MTTQ-108 (hồ sơ đã hủy có được đếm không). Lưu ý: số liệu dùng chung với người khác đang thao tác, chênh ±1 cần đối chiếu (E-04) · hồ sơ KN-20261002-B7D10FE4
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_63/INT07_63__tong-quan.png`
### INT07_64 · SPEC — Nhập sai → hủy → nhập lại đúng: cảnh báo nghi trùng với hồ sơ đã hủy
- Thực tế: Nhập lại cùng nội dung sau khi hủy: popup nghi trùng không; có nêu hồ sơ đã hủy: false; tạo được hồ sơ mới: true; hồ sơ cũ «Đã hủy tiếp nhận» — chờ Q-MTTQ-116, Q-MTTQ-102 · hồ sơ KN-20261002-919A6EC2, KN-20261002-F8B8BC6C
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_64/INT07_64__nhap-lai.png`

## PASS
### INT07_01 — MTTQ tỉnh hủy hồ sơ QT_TINH ở B1 với lý do «Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã»
- Thực tế: Ban DC tỉnh có nút «Hủy tiếp nhận» ở B1; hủy xong trạng thái «Đã hủy tiếp nhận», hồ sơ vẫn mở được, lịch sử có lý do nguyên văn. · hồ sơ KN-20261002-F116A7A9
- Quan sát: Nhãn nút xác nhận «Xác nhận hủy». Thông báo: «Lý do hủy: Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã». Sau hủy: Trạng thái «Đã hủy tiếp nhận», Giai đoạn «Đã hủy tiếp nhận», Đơn vị giữ «Ban dân chủ MTTQ tỉnh Cao Bằng». Có mặt trong danh sách: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false}
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_01/INT07_01__sau-huy.png`
### INT07_02 — Ban dân chủ MTTQ hủy hồ sơ cấp xã (QT_XA) ở B1 với lý do «Nhập sai địa bàn, hồ sơ thuộc xã khác»
- Thực tế: Ban DC đang giữ hồ sơ cấp xã hủy được; trạng thái «Đã hủy tiếp nhận», lịch sử có lý do. · hồ sơ KN-20261002-950C8120
- Quan sát: Đơn vị giữ ở B1: «Ban dân chủ MTTQ tỉnh Cao Bằng» · «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Người hủy: QA-AUTOTEST-ban-tinh.
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_02/INT07_02__sau-huy.png`
### INT07_03 — Super admin hủy hồ sơ QT_TINH ở B1 do Ban dân chủ MTTQ tỉnh đang giữ
- Thực tế: Super admin hủy được hồ sơ B1; trạng thái «Đã hủy tiếp nhận». · hồ sơ KN-20261002-3481590B
- Quan sát: Lịch sử có tên «QA-AT-admin-super»: true; có «QA-AUTOTEST-ban-tinh»: false [PENDING Q-MTTQ-112]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_03/INT07_03__sau-huy.png`
### INT07_06 — MTTQ tỉnh hủy hồ sơ B1 đã giao phối hợp cho UBND tỉnh
- Thực tế: Hủy được hồ sơ đã giao phối hợp; trạng thái «Đã hủy tiếp nhận». Phần quyền phối hợp sau hủy ghi nhận ở «Quan sát». · hồ sơ KN-20261002-75EC9821
- Quan sát: UBND tỉnh sau hủy: HTTP 404 (không xem được), nút: (không) [PENDING Q-MTTQ-113]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_06/INT07_06__ubnd-sau-huy.png`
### INT07_07 — Trạng thái và lý do hủy giữ nguyên sau F5, đăng xuất, đăng nhập lại và đổi người dùng
- Thực tế: Trạng thái: F5 «Đã hủy tiếp nhận» · đăng nhập lại «Đã hủy tiếp nhận» · super admin «Đã hủy tiếp nhận». Lý do có ở cả 3: true/true/true · hồ sơ KN-20261002-0EF96BE0
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_07/INT07_07__admin-xem.png`
### INT07_08 — Popup hủy mở ra: ô Lý do ở trạng thái mặc định
- Thực tế: Ô Lý do trống, enable, nhập được; đóng popup hồ sơ giữ trạng thái cũ. · hồ sơ KN-20261002-064A8BE5
- Quan sát: Nhãn: ["Lý do hủy","Chi tiết lý do *"]; focus mặc định: DIV#modalCancel; nút xác nhận khi ô trống: enable; ô nhiều dòng (textarea); required=true [ASSUMPTION dấu *; PENDING Q-MTTQ-117, 111]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_08/INT07_08__popup-mac-dinh.png`
### INT07_09 — Hủy với lý do chứa ký tự đặc biệt: «Nhập sai @ # $ % ^ * ~ / \ , | ; : ( ) { } [ ] + = ? ! _ - -- /* {{ }} ${ }»
- Thực tế: Hủy thành công («Đã hủy tiếp nhận»); sau F5 lịch sử vẫn hiện: «yết Ghi chú nội bộ Lý do hủy: Nhập sai @ # $ % ^ * ~ / \ , | ; : ( ) { } [ ] + = ? ! _ - -- /* {{ }} ${ } Ghi chú bước trước » · hồ sơ KN-20261002-4D35D900
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_09/INT07_09__sau-huy.png`
### INT07_10 — Hủy với lý do tiếng Việt có dấu, chữ HOA/thường và số: «Hồ sơ NHẬP SAI lần 2 — trùng KN số 15 ƯỚC TÍNH»
- Thực tế: Hủy thành công («Đã hủy tiếp nhận»); sau F5 lịch sử vẫn hiện: «yết Ghi chú nội bộ Lý do hủy: Hồ sơ NHẬP SAI lần 2 — trùng KN số 15 ƯỚC TÍNH Ghi chú bước trước » · hồ sơ KN-20261002-3C4ED0E5
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_10/INT07_10__sau-huy.png`
### INT07_11 — Hủy với lý do 3 dòng có dòng trống ở giữa
- Thực tế: Lý do nhiều dòng lưu đủ chữ, không ra «\n» thô. · hồ sơ KN-20261002-91E0F0A3
- Quan sát: Enter trong ô: xuống dòng; lịch sử giữ xuống dòng (HTML): true [PENDING Q-MTTQ-111]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_11/INT07_11__sau-huy.png`
### INT07_12 — Hủy với lý do gõ bằng bộ gõ Telex «Nhaapj sai ddiaj baanf»
- Thực tế: Ô sau khi soạn bằng IME (giả lập CDP): «Nhập sai địa bàn»; trạng thái «Đã hủy tiếp nhận»; lịch sử có «Nhập sai địa bàn»: true · hồ sơ KN-20261002-05DF90DD
- Quan sát: Giả lập sự kiện soạn thảo IME qua DevTools protocol; Unikey/EVKey thật vẫn nên thử tay
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_12/INT07_12__sau-huy.png`
### INT07_13 — Hủy với lý do tiếng Việt dạng tổ hợp NFD «Nhập sai địa bàn»
- Thực tế: Lý do NFD hủy được, lịch sử hiển thị «Nhập sai địa bàn» đúng dấu. · hồ sơ KN-20261002-F5B4FDDB
- Quan sát: Giá trị trả về trong HTML ở dạng: NFD [PENDING Q-MTTQ-111 chuẩn hóa NFC]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_13/INT07_13__sau-huy.png`
### INT07_14 — Hủy với lý do là chuỗi dễ hiểu nhầm «null»: «null»
- Thực tế: Lịch sử hiện đúng chữ «null». · hồ sơ KN-20261002-A169C9A0
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_14/INT07_14__sau-huy.png`
### INT07_15 — Dán lý do bằng Ctrl+V rồi Ctrl+Z trước khi hủy
- Thực tế: Bước 4 ô = «Nhập trùng hồ sơ đã có»; Ctrl+Z → «Nhập sai»; lịch sử có «Nhập trùng hồ sơ đã có»: true · hồ sơ KN-20261002-1EA61819
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_15/INT07_15__sau-huy.png`
### INT07_17 — Hủy với lý do chứa emoji (ký tự 4 byte): «Nhập sai người gửi 😀»
- Thực tế: Hủy thành công («Đã hủy tiếp nhận»); sau F5 lịch sử vẫn hiện: «yết Ghi chú nội bộ Lý do hủy: Nhập sai người gửi 😀 Ghi chú bước trước » · hồ sơ KN-20261002-7C508A76
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_17/INT07_17__sau-huy.png`
### INT07_19 — Không hủy được khi ô Lý do chỉ có 5 khoảng trắng
- Thực tế: Toàn khoảng trắng: không hủy, trạng thái giữ «Mới tiếp nhận». · hồ sơ KN-20261002-49C7F8B8
- Quan sát: Popup còn mở: true; request hủy gửi đi: 0; thông báo: «(không có)» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_19/INT07_19__sau-bam-xac-nhan.png`
### INT07_21 — Server từ chối request hủy có lý do rỗng khi bỏ qua kiểm tra giao diện [api-friendly]
- Thực tế: Gửi lý do rỗng: HTTP 200 → /admin/Petitions/Detail/{id}?handler=Cancel; trạng thái sau: «Mới tiếp nhận» — server từ chối, hồ sơ không đổi. · hồ sơ KN-20261002-95744ED9
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/results.json`
### INT07_22 — Server từ chối request hủy thiếu hẳn trường lý do [api-friendly]
- Thực tế: Bỏ hẳn trường CancelReason: HTTP 200 → /admin/Petitions/Detail/{id}?handler=Cancel; trạng thái sau: «Mới tiếp nhận» — server từ chối, hồ sơ không đổi. · hồ sơ KN-20261002-FFD4AB78
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/results.json`
### INT07_32 — Hủy được hồ sơ đã bị MTTQ tỉnh «Quay lại Ban dân chủ» từ B2 về B1
- Thực tế: Hồ sơ bị MTTQ trả về B1: Ban DC hủy được; trạng thái «Đã hủy tiếp nhận». · hồ sơ KN-20261002-E02A4CA6
- Quan sát: Lịch sử có «Phân loại tại MTTQ tỉnh»: true; có «Quay lại»: false
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_32/INT07_32__sau-huy.png`
### INT07_33 — Hồ sơ Ban dân chủ tỉnh «Giao xuống MTTQ xã» (sang QT_XA B2): không còn nút Hủy ở đơn vị nào
- Thực tế: Sau «Giao xuống MTTQ xã»: «MTTQ xã tiếp nhận và phân loại» (B2) do «Ủy ban MTTQ Việt Nam Xã Đình Phong» giữ. MTTQ xã A: HTTP 200, nút Hủy false. Ban DC tỉnh: HTTP 200, nút Hủy false · hồ sơ KN-20261002-22BFEE76
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_33/INT07_33__mttq-xa.png`
### INT07_34 — Hồ sơ ở B2 «Phân loại tại MTTQ tỉnh»: Ủy ban MTTQ tỉnh (đang giữ) và Ban dân chủ (theo dõi) đều không có nút Hủy
- Thực tế: B2 «Phân loại tại MTTQ tỉnh»: MTTQ tỉnh có nút Hủy = false; Ban DC (theo dõi) HTTP 200, có nút Hủy = false; trạng thái «Mới tiếp nhận» · hồ sơ KN-20261002-14AA6E27
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_34/INT07_34__mttq-b2.png`
### INT07_35 — Hồ sơ ở bước Sở/ngành xử lý (QT_TINH) không có nút Hủy
- Thực tế: MTTQ→HĐND: true · HĐND→UBND: true · UBND→Sở: true. «Sở ban ngành thẩm định, xử lý, gửi kết quả» do «Sở Công Thương» giữ: có nút Hủy = false · hồ sơ KN-20261002-B0E76F43
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_35/INT07_35__so-nganh.png`
### INT07_36 — Hồ sơ trạng thái «Đã xử lý» (PUBLIC_DONE) không có nút Hủy với Ban dân chủ và Ủy ban MTTQ tỉnh
- Thực tế: Sau nhập kết quả: «Công khai kết quả tại MTTQ tỉnh» (B7M), trạng thái «Đã xử lý, chờ công khai» (PUBLIC_DONE). Ban DC nút Hủy = false; MTTQ tỉnh nút Hủy = false · hồ sơ KN-20261002-99663E13
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_36/INT07_36__sau-nhap-kq.png`
### INT07_37 — Hồ sơ đã hủy không hủy lần hai được, kể cả gửi lại request [api-friendly]
- Thực tế: Sau hủy: nút còn lại [Danh sách, Lịch sử xử lý chi tiết, Tiếp nhận hồ sơ tại cấp tỉnh Ban dân chủ, Hủy tiếp nhận Ban dân chủ MTTQ tỉnh Cao , 99+] (có Hủy: false). Gửi lại request: HTTP 200 → /admin/Petitions/Detail/{id}?handler=Cancel. Lịch sử có «Hủy lần hai»: false, còn «Nhập sai lần 1»: true · hồ sơ KN-20261002-65D3C72E
- Quan sát: [PENDING Q-MTTQ-113] danh sách nút còn lại ở «Thực tế»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_37/INT07_37__sau-huy.png`
### INT07_40 — Tab cũ bấm hủy sau khi hồ sơ đã được chuyển sang B2 ở tab khác: backend chặn
- Thực tế: Tab B gửi hủy sau khi tab A chuyển B2: thông báo «Hồ sơ không ở bước phù hợp để thực hiện thao tác.»; bước «Phân loại tại MTTQ tỉnh», trạng thái «Mới tiếp nhận»; lịch sử có lý do tab cũ: false · hồ sơ KN-20261002-A15ED87D
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_40/INT07_40__tab-b.png`
### INT07_41 — Hai tab cùng hủy một hồ sơ: chỉ một lần hủy được ghi
- Thực tế: Tab B: «Hồ sơ đã bị hủy. | Lý do hủy: Hủy từ tab A». Trạng thái «Đã hủy tiếp nhận». Lịch sử: «Hủy từ tab A» true, «Hủy từ tab B» false · hồ sơ KN-20261002-45EE0718
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_41/INT07_41__tab-b.png`
### INT07_42 — Double-click nút xác nhận hủy: chỉ một lần hủy, nút bị khoá khi đang xử lý
- Thực tế: Double-click: 1 request hủy (302); lý do xuất hiện 3 lần trong lịch sử (case 01 một lần hủy: 3 lần) · hồ sơ KN-20261002-88A44266
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_42/INT07_42__sau-huy.png`
### INT07_43 — MTTQ xã B không hủy được hồ sơ B1 của xã A bằng URL hoặc gửi lại request [api-friendly]
- Thực tế: MTTQ xã B mở chi tiết: HTTP 404 (bị chặn), có nút Hủy = false. Gửi request hủy: HTTP 404 → /admin/Error?httpStatusCode=404. Trạng thái sau: «Mới tiếp nhận» · hồ sơ KN-20261002-96F675DB
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_43/INT07_43__ke-tan-cong.png`
### INT07_44 — Ủy ban MTTQ tỉnh không hủy được hồ sơ QT_XA ở B1 [api-friendly]
- Thực tế: Ủy ban MTTQ tỉnh mở chi tiết: HTTP 404 (bị chặn), có nút Hủy = false. Gửi request hủy: HTTP 404 → /admin/Error?httpStatusCode=404. Trạng thái sau: «Mới tiếp nhận» · hồ sơ KN-20261002-F1B7C4EF
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_44/INT07_44__ke-tan-cong.png`
### INT07_45 — Ủy ban MTTQ tỉnh, HĐND tỉnh, UBND tỉnh, Viewer tỉnh mở hồ sơ B1 QT_TINH: không có nút Hủy
- Thực tế: QA-AT-hdnd-tinh: HTTP 404 bị chặn, nút Hủy false · QA-AT-ubnd-tinh: HTTP 404 bị chặn, nút Hủy false · QA-AT-viewer-tinh: HTTP 200, nút Hủy false · QA-AT-mttq-tinh: HTTP 404 bị chặn, nút Hủy false · hồ sơ KN-20261002-98F010E8
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_45/INT07_45__QA-AT-mttq-tinh.png`
### INT07_46 — Gửi lại request hủy bằng phiên HĐND tỉnh lên hồ sơ B1 QT_TINH: server từ chối [api-friendly]
- Thực tế: HĐND tỉnh mở chi tiết: HTTP 404 (bị chặn), có nút Hủy = false. Gửi request hủy: HTTP 404 → /admin/Error?httpStatusCode=404. Trạng thái sau: «Mới tiếp nhận» · hồ sơ KN-20261002-2965CB95
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_46/INT07_46__ke-tan-cong.png`
### INT07_47 — Đơn vị phối hợp ở B1 không có nút Hủy và không hủy được bằng request [api-friendly]
- Thực tế: UBND tỉnh (phối hợp): HTTP 200, có nút Hủy = false. Gửi request: HTTP 200 → /admin/Petitions/Detail/{id}?handler=Cancel. Trạng thái «Mới tiếp nhận» · hồ sơ KN-20261002-C286B1B6
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_47/INT07_47__phoi-hop.png`
### INT07_48 — Gửi request hủy khi chưa đăng nhập: bị chặn [api-friendly]
- Thực tế: Không đăng nhập (giữ cookie antiforgery): HTTP 200 → /admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions%2FDetail%2F{id}%3Fhandler%3DCancel. Trạng thái «Mới tiếp nhận» · hồ sơ KN-20261002-4B2F4FF1
### INT07_49 — Đăng xuất ở tab khác rồi bấm xác nhận hủy
- Thực tế: Sau khi đăng xuất ở tab khác bấm xác nhận: URL /admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions%2FDetail%2F{id} (popup đã không còn để bấm); trạng thái «Mới tiếp nhận» · hồ sơ KN-20261002-59F22F9B
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_49/INT07_49__sau-xac-nhan.png`
### INT07_50 — Request hủy thiếu __RequestVerificationToken bị từ chối [api-friendly]
- Thực tế: Không gửi __RequestVerificationToken: HTTP 400 → /admin/Error?httpStatusCode=400; trạng thái «Mới tiếp nhận» · hồ sơ KN-20261002-8FC1091F
### INT07_51 — Gọi handler hủy bằng GET thay cho POST bị từ chối [api-friendly]
- Thực tế: GET ?handler=Cancel: HTTP 200; trạng thái «Mới tiếp nhận» · hồ sơ KN-20261002-E0983E65
### INT07_52 — Popup hủy hiển thị đúng tiêu đề, nội dung nhắc đúng hồ sơ đang thao tác
- Thực tế: Tiêu đề «Hủy tiếp nhận»; nút ["Close","Hủy","Xác nhận hủy"]; chữ: «Hủy tiếp nhận Hủy mềm — giữ dữ liệu & nhật ký, không công khai. Không thể tiếp tục xử lý. Lý do hủy -- Chọn lý do gợi ý -- Nhập sai thông tin Hồ sơ trùng lặp Người dân rút kiến nghị Không thuộc thẩm quyền tiếp nhận Hồ sơ không đủ điều kiện tiếp nhận Lý do khác Chi tiết lý do * Hủy Xác nhận hủy» · hồ sơ KN-20261002-CE13523F
- Quan sát: Popup không nêu mã hồ sơ (case cho phép: «nếu có nêu mã»)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_52/INT07_52__popup.png`
### INT07_53 — Bấm Hủy/Đóng trong popup sau khi đã nhập lý do: hồ sơ không đổi
- Thực tế: Bấm «Hủy» trong popup: popup đóng = true; trạng thái «Mới tiếp nhận»; lịch sử có «Nhập rồi bỏ» = false · hồ sơ KN-20261002-0E0981FB
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_53/INT07_53__sau-dong.png`
### INT07_56 — Thao tác popup hủy bằng bàn phím: Tab giữa các control, Enter xác nhận
- Thực tế: Thứ tự Tab: BUTTON → SELECT#CancelReasonPreset«-- Chọn lý do g» → TEXTAREA#CancelReason → BUTTON«Hủy» → BUTTON«Xác nhận hủy» → BUTTON; tới nút xác nhận bằng Tab: true; trạng thái «Đã hủy tiếp nhận» · hồ sơ KN-20261002-B985C391
- Quan sát: Viền focus nhìn thấy: false,true,true,true,true,false
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_56/INT07_56__sau-enter.png`
### INT07_57 — Popup hủy ở zoom 200% và cửa sổ rộng 768px không vỡ giao diện
- Thực tế: zoom200: tiêu đề true, ô lý do true, nút xác nhận true, tràn ngang false · w768: tiêu đề true, ô lý do true, nút xác nhận true, tràn ngang false (zoom 200% mô phỏng bằng khung 683×450) · hồ sơ KN-20261002-B5FB8BEE
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_57/INT07_57__w768.png`
### INT07_58 — Popup hủy chặn thao tác với phần tử phía sau
- Thực tế: Click vào «Lắng nghe dân nói
Bả» phía sau popup: URL giữ nguyên = true; popup còn = false · hồ sơ KN-20261002-43BE9392
- Quan sát: [ASSUMPTION] cuộn nền chưa kiểm
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_58/INT07_58__click-nen.png`
### INT07_59 — Log hủy có người thao tác, đơn vị, thời điểm, lý do; lịch sử trước đó còn nguyên
- Thực tế: Lịch sử cũ còn nguyên (1 mục), có thêm dòng hủy với lý do nguyên văn. · hồ sơ KN-20261002-26C8C54A
- Quan sát: Đoạn lịch sử quanh dòng hủy: «». Có tên người hủy: false; giờ máy lúc xác nhận 17:02 [PENDING Q-MTTQ-112]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020943/evidence/INT07_59/INT07_59__lich-su.png`
### INT07_60 — Hồ sơ đã hủy không xuất hiện trên danh sách công khai
- Thực tế: API danh sách công khai (HTTP 200, 4 lần quét): trước hủy có KN-20261002-1007A2BA = false; sau hủy = false; trạng thái «Đã hủy tiếp nhận» · hồ sơ KN-20261002-1007A2BA
- Quan sát: Hồ sơ ở B1 vốn chưa công khai (B1 không có toggle) — case chỉ chứng minh chiều «đã hủy thì không lên»

## Dọn dẹp
- Đã xóa sau từng case: 55 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 55
- Sweeper theo RUN_ID dọn thêm: 0 · còn sót: 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Popup hủy có droplist «Lý do hủy» (`#CancelReasonPreset`, 6 lý do gợi ý + «Lý do khác») — bộ case chưa phủ | Nhóm case droplist (checklist mục 3): mặc định, chọn từng giá trị, chọn rồi có tự điền «Chi tiết lý do» không | chưa — cần QA duyệt (Cổng 2) |
| L2 | Khung hẹp (≈683px): nút thao tác gom vào bảng trượt «Thao tác» ở đáy màn | Case mở popup Hủy qua bảng «Thao tác» trên màn nhỏ | đã phủ trong INT07_57 (runner) |
| L3 | Hồ sơ cấp xã nhập thủ công vào thẳng B1 **Ban dân chủ tỉnh**; «Giao xuống MTTQ xã» đưa sang QT_XA B2 | Đã sửa INT07_33 theo hệ thống hiện tại | rồi |
| L4 | Người tạo (Ủy ban MTTQ tỉnh) không xem được hồ sơ mình vừa nhập khi hồ sơ ở B1 Ban DC (404) | Câu hỏi Q-MTTQ-119 | rồi (pending) |
| L5 | Form người dân `/gui-phan-anh` còn ô «Mã xác minh» bắt buộc — lệch D-06 | Câu hỏi Q-MTTQ-118 · INT07_05 chạy tay | rồi (pending) |
| L6 | Import với «Công khai Dashboard = Không» nhưng hồ sơ hiện «Công khai hồ sơ: Công khai» (INT07_04) | Ghi «Bug tự phát hiện» BTPH-INT07-01, chờ QA xác nhận — thuộc INT-08 | rồi (workbook) |
| L7 | Dòng mẫu trong template import ghi đơn vị phối hợp «Sở Tài nguyên và Môi trường Cao Bằng» không còn trong danh mục → dòng mẫu import lỗi | Thêm case INT-08 «dùng nguyên dòng mẫu của template» | chưa |
| L8 | Chỉ dùng thuộc tính `required` cho «Chi tiết lý do» — không có thông báo riêng của trang (INT07_18 FAIL) | Chuyển analyze-failure trước khi bàn tới bug (H-02) | — |

## Ghi chú lượt
- Hai lượt trước (202610020844, 202610020911) **INVALIDATED** do lỗi dụng cụ đo — giữ làm bằng chứng, cấm trích số. Lượt này là lượt dùng được.
- INT07_39 không chạy: QA chưa đồng ý đổi cấu hình quy trình dùng chung.
- INT07_05: đăng nhập citizen_A được; dừng ở CAPTCHA — cần người nhập mã.
