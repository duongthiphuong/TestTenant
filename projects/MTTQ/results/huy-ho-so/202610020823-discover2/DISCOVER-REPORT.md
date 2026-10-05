# Báo cáo dò (run-tc --discover) — INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (UAT, HTTP 200)
- Commit / phiên bản: không đọc được từ UI (bundle `js.pages.petitions-index.BE4798BF…`, `_v=639265101751245620`)
- Thời điểm: 2026-10-02, lượt dò 08:18 → 08:23 UTC
- Tài khoản (alias): QA-AT-mttq-tinh · QA-AUTOTEST-ban-tinh · admin_A

**Chế độ dò — không chấm PASS/FAIL case nào.** Batch 64 case chưa chạy (xem «Ngắt mạch» cuối file).

## Đã quan sát

### 1. Bước có nút «Hủy tiếp nhận» (QT_TINH, hồ sơ nhập thủ công cấp Tỉnh)

| Bước | Nhãn bước | Đơn vị giữ | Nút «Hủy tiếp nhận» |
|---|---|---|---|
| B1 | Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn | Ban dân chủ MTTQ tỉnh Cao Bằng | **Có** (tài khoản QA-AUTOTEST-ban-tinh và admin) |
| B2 | Phân loại tại MTTQ tỉnh | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | **Không** (QA-AT-mttq-tinh có: Tiếp nhận · Phân loại · Quay lại Ban dân chủ · Chuyển HĐND tỉnh · Trả kết quả · Giao xuống MTTQ xã) |

- Hồ sơ do **QA-AT-mttq-tinh** tạo đi thẳng vào B1 của **Ban dân chủ**. Trong lúc ở B1, chính QA-AT-mttq-tinh **không thấy** hồ sơ ở cả 3 chế độ xem (API `accessMode` Processing / Following / All) và mở chi tiết → **404**.
- Sau «Gửi MTTQ phân loại» (Ban DC → B2), Ban DC không còn nút thao tác nào; MTTQ tỉnh thấy hồ sơ ở B2.

### 2. Popup «Hủy tiếp nhận» (`#modalCancel`, form `?handler=Cancel`)
- Tiêu đề «Hủy tiếp nhận». Chữ: «Hủy mềm — giữ dữ liệu & nhật ký, không công khai. Không thể tiếp tục xử lý.»
- Droplist «Lý do hủy» (`#CancelReasonPreset`, không bắt buộc): -- Chọn lý do gợi ý -- · Nhập sai thông tin · Hồ sơ trùng lặp · Người dân rút kiến nghị · Không thuộc thẩm quyền tiếp nhận · Hồ sơ không đủ điều kiện tiếp nhận · Lý do khác
- Textarea «Chi tiết lý do *» (`name=CancelReason`, `required`, **không có maxlength/minlength**)
- Nút: [X] · «Hủy» · «Xác nhận hủy». Esc đóng popup. Focus mặc định: thân popup (không vào ô nào).

### 3. Khác
- Route chi tiết `/admin/Petitions/Detail/{id}` vẫn đúng (`abp.appPath + "Petitions/Detail/"`); 404 ở trên là do **không có quyền xem**, không phải sai route.
- Ô mật khẩu đăng nhập đổi id `#LoginInput_Password` → `#password-input` (name `LoginInput.Password` giữ nguyên). Runner INT-06 (`run-int06.mjs`) dùng id cũ → sẽ chết ở bước đăng nhập.
- Form CreateManual có thêm trường bắt buộc «Cấp xử lý *» (Tỉnh / Xã-phường) và «Nội dung kết quả / trả lời *» (hiện theo tình trạng).

## Dọn dẹp
- Tạo 4 hồ sơ dò (`QA-AUTOTEST INT07_DISCOVER*`), xóa cả 4 bằng admin (`DELETE /api/app/petition/{id}` → 204).
- Sweeper: `includeDeleted=false` → 0 · `includeDeleted=true` → 4 (đều `isDeleted`). Còn sót: **0**.

## Ngắt mạch — chưa chạy batch 64 case (blockedCause `SPEC`)
Bộ case giả định **MTTQ tỉnh / MTTQ xã giữ hồ sơ ở B1 và có nút Hủy**. Hệ thống thật: B1 do **Ban dân chủ MTTQ** giữ,
MTTQ tỉnh không có nút Hủy ở bước của mình. Gần như mọi case (đăng nhập QA-AT-mttq-tinh / mttq-xa-a làm người hủy)
sẽ ra BLOCKED hoặc FAIL oan → vượt ngưỡng ngắt mạch 30% ngay từ case đầu. Câu hỏi: Q-MTTQ-118 (mới) + Q-MTTQ-97.

Chạy được ngay khi chốt: toàn bộ 64 case, sau khi đổi tài khoản người hủy sang Ban DC (nếu QA chốt «MTTQ» = Ban dân chủ MTTQ).

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | Droplist «Lý do hủy» gợi ý 6 lý do + «Lý do khác» — bộ case chưa có control này | Thêm nhóm case droplist (checklist mục 3) cho `#CancelReasonPreset`: mặc định, chọn từng giá trị, chọn rồi có tự điền textarea không |
| L2 | Textarea lý do `required`, không maxlength | Q-MTTQ-111: phần «bắt buộc» đã thấy trên UI (Observed); MAX vẫn chưa có |
| L3 | Người tạo (MTTQ tỉnh) mất quyền xem hồ sơ mình vừa nhập khi hồ sơ ở B1 Ban DC | Câu hỏi cho BA (liên quan R-01: đơn vị từng tham gia xem được vòng đời) |
| L4 | Popup ghi rõ «Hủy mềm — giữ dữ liệu & nhật ký, không công khai» | Có thể đóng một phần Q-MTTQ-108 (Observed, chờ BA xác nhận) |
