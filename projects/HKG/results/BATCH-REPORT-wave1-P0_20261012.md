# Báo cáo kiểm thử — HKG · Wave 1 (Loại phiên họp · Phòng họp · Khách mời) · nhóm P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net (stag, khớp `testproject.yml`)
- Commit repo: c933c09 (+ thay đổi chưa commit: D-34, route mới trong xlsx) | Tài khoản: `admin_A` (và ẩn danh cho case chưa đăng nhập)
- Thời điểm: 2026-10-12 ~15:20 → 15:50 (giờ máy)
- Run ID các lượt: `202610121521`, `202610121524` (LPH) · `202610121533`…`202610121547` (PH/KM)
- Bằng chứng: `results/p0-lph-2026-10-12T08-24-25/`, `results/p0-ph-km-2026-10-12T08-33-10…T08-40-59/`

## Tiến độ
- Phạm vi yêu cầu: «Wave 1» = 543 TC (Loại phiên họp 184 · Phòng họp 179 · Khách mời 180). **Lượt này chỉ chạy nhóm P0 (27 case); 516 case P1–P3 chưa chạy.**
- P0: **Passed 20 · Failed 0 · Blocked 0 · Not test 7 (lane security)** — 5 case cần dữ liệu nền đã seed và chạy xong (bổ sung 2026-10-12 lượt 2)
- Cổng dụng cụ đo: ĐẠT (self-test chuỗi mẫu 4/4) · Vệ sinh dữ liệu: SẠCH (không có 2 case liền nhau trùng kết quả, không có toast/chuỗi rỗng ở case PASS)
- Phân tầng: T2 (node + Playwright, script phẳng `run-p0-*.js`)

## Giới hạn của phép đo này
- Chỉ 27/543 case của wave 1. Không kết luận được gì về P1–P3 (validation, biên, phân quyền theo vai trò khác).
- Chỉ chạy bằng `admin_A`; quyền 5 vai trò khác chưa đo (trừ việc 4 vai trò bị chặn khỏi màn Loại phiên họp ở cổng môi trường).
- Chữ thông báo/popup chấm theo D-31 R-1 (lấy chữ quan sát của build) — các chữ lệch spec cũ ghi «Spec mismatch», không FAIL.

## Bản build đổi route (đã xử lý trước khi chạy) — D-34
Route cũ trả «Not found»; đã cập nhật 155 chỗ trong nguồn TC, xuất lại xlsx (2.939 TC, 0 route cũ). Menu mới có nhóm «Biểu mẫu» (`/admin/dynamic-forms`, `…/fields`) chưa có TC → đề xuất blueprint bổ sung.

## 🔴 SỰ CỐ DỮ LIỆU THẬT — cần QA quyết định
Trong lượt chạy lẻ của `HKG_PH_120` (xóa hàng loạt), ô tìm kiếm chưa kịp lọc nên «chọn tất cả» chọn **10 phòng của trang**, trong đó có phòng thật. Popup hiện «Không thể xóa 5 phòng (đang dùng)… Sẽ xóa 5 phòng họp còn lại» và script bấm Xác nhận. 2 trong 5 phòng bị xóa là phòng test (A, B). **3 phòng còn lại rất có thể là dữ liệu thật** — so với khảo sát cũ, các phòng sau không còn trong lưới:
- `PH-VIP-102` Phòng họp Khách VIP (Phòng 102)
- `PH-IOC-401` Phòng Điều hành Thông minh IOC (Tầng 4)
- `PH1791261351061` Phòng họp 15 20

(Đang còn 8 phòng.) Chưa xác minh chắc chắn tên 3 phòng bị xóa vì không có ảnh trước khi xóa; đây là suy luận từ so sánh danh sách. Phòng đã xóa có thể là xóa mềm — cần dev/QA kiểm tra và khôi phục hoặc tạo lại nếu muốn.
**Đã sửa dụng cụ:** từ nay trước khi «chọn tất cả», script đối chiếu số dòng trên trang với số dòng khớp tiền tố `QA-AUTOTEST`; không khớp thì dừng, không xóa (`run-p0-ph-km.js`, `run-p0-lph.js`). Lượt đó (`…T08-45`, lần 1 của `ONLY=…`) là lượt **INVALIDATED**, không trích số.

## Kết quả

### Loại phiên họp
| ID | Kết quả | Quan sát |
|---|---|---|
| HKG_LPH_55 | Passed | Toast «Thêm mới loại phiên họp thành công», 1 dòng, nhãn Hoạt động |
| HKG_LPH_119 | Passed | Toast «Cập nhật loại phiên họp thành công» (spec cũ: «Chỉnh sửa…» → Spec mismatch, D-31 R-1); dòng cập nhật tên + mô tả |
| HKG_LPH_130 | Passed | Popup «Xóa loại phiên họp: <tên>?» đúng tên; toast «Xóa thành công!» (spec cũ: «Xóa loại phiên họp thành công!» → Spec mismatch) |
| HKG_LPH_133 | Passed | Popup «Xóa 2 loại phiên họp đã chọn?…»; nút trên toolbar hiện «Xóa», không phải «Xóa đã chọn» như TC |
| HKG_LPH_142 | Passed | Ẩn danh → `/Account/Login`, lưới 0 dòng |
| HKG_LPH_56 | Passed | Tạo phòng + khách + loại với đủ 5 vai (người dùng `QA-AUTOTEST …` đã có sẵn từ seed-users); mở Sửa thấy đủ giá trị |
| HKG_LPH_135 | Passed | Thông báo «Loại phiên họp đang được sử dụng. Không thể xóa!» (đúng spec LPH_88); loại còn nguyên. Phiên Bản nháp seed bằng API `/api/meeting-config` |
| HKG_LPH_145, 146 | Not test | Lane security chưa được gọi tên (R-43) |

### Phòng họp
| ID | Kết quả | Quan sát |
|---|---|---|
| HKG_PH_45 | Passed | Toast «Thêm mới phòng họp thành công»; mã tự sinh dạng `PH<số>` |
| HKG_PH_108 | Passed | Toast «Cập nhật phòng họp thành công»; tên + kinh độ 106 cập nhật |
| HKG_PH_116 | Passed | Popup «Xóa phòng họp: <tên>?»; toast «Xóa thành công!» |
| HKG_PH_120 | Passed | Popup «Xóa 2 phòng họp đã chọn?…», 2→0 dòng (2 lượt sạch). 1 lượt lẻ bị INVALIDATED do sự cố trên |
| HKG_PH_122 | Passed | Ẩn danh → `/Account/Login` |
| HKG_PH_46 | Passed | Upload PNG 500KB: xem trước ảnh hiện, lưu, mở Sửa đủ tên + kinh độ 105.8338 + vĩ độ 21.0275 + ảnh |
| HKG_PH_118 | Passed | Chặn xóa, chữ: «Phòng họp đang được gắn với phiên họp, không được phép xoá: <tên>» (spec CHPH_164 có lỗi câu — không chấm phần chữ, R-20) |
| HKG_PH_119, 125, 126 | Not test | Lane security |

### Khách mời
| ID | Kết quả | Quan sát |
|---|---|---|
| HKG_KM_46 | Passed | Toast «Thêm mới khách mời thành công»; nhãn Hoạt động |
| HKG_KM_122 | Passed (chập chờn) | Cập nhật Chức vụ + SĐT đúng. **1/6 lượt:** lưu không có toast và dòng không đổi (ảnh `…T08-40-59/evidence/HKG_KM_122`); 3 lượt chạy lại sau đó đều đạt → phân loại tạm `Flaky` theo E-05, chưa kết luận bug, cần theo dõi |
| HKG_KM_123 | Passed | Popup «Xóa khách mời: <tên>?» |
| HKG_KM_127 | Passed | Ẩn danh → `/Account/Login` |
| HKG_KM_131 | Passed | Popup «Xóa 2 khách mời đã chọn?…» |
| HKG_KM_47 | Passed | Ảnh PNG + ngày sinh 15/03/1985 + Nữ + đơn vị/chức vụ/SĐT/email + bật nhận lịch; mở Sửa khớp 8/8 trường |
| HKG_KM_129, 130 | Not test | Lane security |

## BLOCKED / câu hỏi
Không có case P0 nào bị BLOCKED vì câu hỏi mở trong phạm vi đã chạy.

## Dọn dẹp
- Sweeper cuối batch: dọn thêm 2 dòng `QA-AUTOTEST PH_108…` (do 2 lượt script lỗi dụng cụ, đã sửa); các lượt sau 0 dòng.
- Phát hiện cuối batch: lượt đầu `p0-lph` (Run ID `202610121521`, bước dọn lỗi dụng cụ) bỏ sót 4 loại phiên họp (LPH_55, 119, 133 A/B). **Đã dọn thủ công và đọc lại: 0 dòng `QA-AUTOTEST LPH_`.** Đây là kiểu «dọn hụt» cần báo, không im lặng.
- Quét prefix `QA-AUTOTEST` cuối cùng: Phòng họp 0 · Khách mời 0 · Loại phiên họp 1 dòng = fixture đã đăng ký `QA-AUTOTEST-FIX-LOAI-W2` (giữ lâu cho wave 2, D-01) — không đụng tới.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Nhóm menu «Biểu mẫu» (`/admin/dynamic-forms`, `/fields`) | Blueprint wave mới | chưa |
| L2 | Popup xóa hàng loạt liệt kê «Không thể xóa N phòng (đang dùng)…» và nút «Xóa N phòng có thể xóa» | Case: xóa hàng loạt lẫn dòng đang dùng → chặn từng phần, đúng số lượng | chưa |
| L3 | Nút xóa hàng loạt tên «Xóa» (TC ghi «Xóa đã chọn») | Sửa chữ trong TC LPH_133, PH_120, KM_131 | chưa |

## Lưu ý vận hành (phát hiện lượt 2)
- **Có phiên chạy khác đang dùng chung stag cùng lúc** (thấy phiên `QA-AUTOTEST UQ_24/TLC_44/TLT_01/VDP_58 …` với Run ID không phải của tôi). Phép đo của tôi có thể bị nhiễu và sweeper theo tiền tố có thể đụng dữ liệu người khác. Đã chuyển sweeper sang khớp theo Run ID / mã case; cần thống nhất lịch chạy giữa các QA (E-02, D-01).
- Dụng cụ đo đã sửa trong lượt này (không phải lỗi sản phẩm): selector antd bản này (không có `.ant-select-selector`/`.ant-select-selection-item`; id ô thành phần không ổn định), Esc làm đóng cả modal, đọc trước khi tìm kiếm áp dụng.
- `HKG_KM_47` chạy 6 lượt: 2 lượt BLOCKED do lỗi dụng cụ (đã sửa), các lượt hợp lệ đều Passed.
