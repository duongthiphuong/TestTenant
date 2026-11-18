# CW18 — Checklist headed trước khách (chạy hết)

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| App | `https://imeeting.ddns.net` |
| API | `https://hopkhonggiay.ddns.net` |
| Alias | `admin_A` |
| Viewport | 1440×900 · headed (msedge) |
| Run chính | `QA-AUTOTEST CW18 202611181013` · `results/cw18-checklist-2026-11-18T10-13-12/` |
| Run residual | `QA-AUTOTEST CW18 R202611181020` · `results/cw18-residual-2026-11-18T10-20-14/` |
| Checklist | `CHECKLIST-headed-customer-walkthrough-20261118.md` |
| Thời điểm | 2026-11-18 (~17:13–17:23 +7) |

> Kết quả dưới đây = **run chính + residual** (residual ghi đè khi cùng ID). Chưa log ADO (H-02).

## Tóm tắt

| PASS | FAIL | BLOCKED | OBSERVED |
|---:|---:|---:|---:|
| 18 | 6 | 2 | 12 |

## Checklist #1–13

| # | KQ | Bằng chứng / ghi chú |
|---|---|---|
| 1 Menu truncate `…` | **PASS** | `01_menu.png` — không có `…` trên mẫu menu |
| 2 Lối tắt căn hàng | **PASS** | `02_shortcuts.png` — có khối Lối tắt; căn hàng xem ảnh |
| 3 Dashboard scroll 1440×900 | **PASS** | `03_dashboard.png` — `scrollHeight=clientHeight=900` |
| 4.1 Thêm khách mời | **PASS** | `04_km_created.png` — toast «Thêm mới khách mời thành công», có dòng CW18 |
| 4.2 Xem khách mời | **FAIL** | `04_km_actions.png` — hàng chỉ có **Sửa + Xóa**, **không có nút Xem** |
| 4.3 Sửa khách mời | **PASS** | `04_km_edit.png` — đã mở Sửa + Lưu |
| 5 Card thành phần / mật độ | **OBSERVED** | `05_panel.png`, `05_participants.png`, `B5_roles.png` — panel «Chi tiết thành phần»; Q-HKG-274 |
| 6 Phòng + khung giờ | **OBSERVED** | `06_room.png` residual — đã chọn «Hội trường lớn tầng 5»; `06_timeline.png` — **không thấy** thanh khung giờ (Q-HKG-275) |
| 7.1 Thêm nội dung | **PASS** | `07_add_content.png` |
| 7.2 Lưu phiên | **PASS** | (a) Toast giờ quá khứ = validate đúng (N-25). (b) Set giờ tương lai + gắn phiếu → Lưu OK → `/meetings/{id}/config` (`cw18-phieu-plus-2026-11-18T10-57-33`). |
| 8 Người duyệt tài liệu | **OBSERVED** | `08_docs.png` — «Tự động duyệt tài liệu Đang bật» |
| 9.1 Tạo/chọn phiếu trong form | **PASS** | Run `cw18-phieu-plus-…`: click **+** → menu «Tạo phiếu mới» \| «Chọn từ danh sách phiếu» → chọn DS → Xác nhận → phiếu «test» trên tab (`09_after_pick.png`) |
| 9.2 Xem trước có phiếu | **PASS** | Cùng run — preview có phiếu đã gắn |
| 10 Avatar + xóa khách | **OBSERVED / PASS** | `10_avatar.png`; cleanup đã xóa guest CW18 |
| 11 Phiếu orphan + thông báo | **OBSERVED** | Không tạo orphan (không vào form phiếu). Chuông: đánh dấu đã đọc **PASS** (B7); click item — không có item (`11_noti_empty`) |
| 12 Kéo PDF dùng chung | **OBSERVED** | `12_lib.png`, `12_upload.png` — có «Tải lên»; upload qua file chooser (không bắt được kéo thả thật) |
| 13 Biểu mẫu / thiết kế | **PASS** | Residual: `13_forms_list.png`, `13_forms_design.png` — list load OK; Thêm mới mở được. (Run chính FAIL vì chụp lúc spinner — **INVALIDATED** cho 13.1/B2 lần 1) |

## Phần B

| ID | KQ | Ghi chú |
|---|---|---|
| B1 Dropdown loại phiên | **PASS** | Residual: **6 option** — Họp Ban Giám đốc, Họp giao ban, … (`B1_dropdown`) — đúng như sếp nói |
| B2 URL dynamic-forms | **PASS** | `/admin/identity/dynamic-forms` |
| B3 Preview đủ khối | **PASS** | Preview có phiếu sau khi gắn từ DS |
| B4 Giấy mời chưa lưu | **OBSERVED** | `B4_invite.png` |
| B5 Card các vai | **OBSERVED** | `B5_roles.png` |
| B6 Deep link `/meetings/{id}` | **FAIL** | Sau Lưu URL đúng là `/meetings/{id}/config`. Mở **không** `/config` → **Not found** (`cw18-phieu-plus-…` id `7c00253a-…`). |
| B7 Chuông đánh dấu đã đọc | **PASS** | `B7_mark_read.png` |
| B8 Menu Quản trị | **PASS** | users / roles / org / group-generals / tenant-info mở được |
| B9 Sơ đồ chỗ ngồi | **OBSERVED** | `B9_sodo.png` — «Tổng: 0 \| Đã xếp chỗ: 0/0» |
| B10 Cắt tiêu đề lưới | **OBSERVED** | `B10_meetings_list.png` — cần mắt người trên ảnh |

## Cleanup (D-01)

- Prefix `QA-AUTOTEST CW18` — đã quét xóa guests (residual xóa nhiều dòng) + surveys (run chính) + meetings nếu còn.
- Evidence: `99_cleanup.png` (cả hai run).

## Phân loại nhanh (chưa cổng H-02)

| Phát hiện | Gợi ý nhãn | Căn cứ |
|---|---|---|
| Không nút **Xem** khách mời | Application Bug (trùng #4 sếp) | Chỉ Sửa/Xóa trên hàng |
| Tab Phiếu: + → tạo mới / chọn DS | **Đã chạy được** (PASS) | Không còn FAIL đo |
| Deep link `/meetings/{id}` thiếu `/config` → Not found | Application Bug (B6) | Sau Lưu về `…/config`; bỏ `/config` → Not found |
| Lưu phiên toast «giờ trong quá khứ» | **Không phải bug** (N-CW18-01) | QA: hành vi đúng; runner phải set giờ tương lai trước khi assert Lưu OK |
| Không thanh khung giờ phòng | OBSERVED → Q-HKG-275 | Không thấy UI |
| Card mật độ thành phần | OBSERVED → Q-HKG-274 | Cần mắt trên ảnh |
| B1/B2 lần probe cũ | **INVALIDATED** (đã biết) | Dropdown có 6 option; URL forms đúng |

## File bằng chứng

- Chính: `projects/HKG/results/cw18-checklist-2026-11-18T10-13-12/evidence/`
- Residual: `projects/HKG/results/cw18-residual-2026-11-18T10-20-14/evidence/`
- RESULT JSON: cùng thư mục `RESULT.json`
