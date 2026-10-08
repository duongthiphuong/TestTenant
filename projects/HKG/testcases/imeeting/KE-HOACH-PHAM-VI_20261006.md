# Kế hoạch phạm vi — sinh lại bộ test case HKG cho hệ iMeeting

> `gen-testcase` mode **manual** · Morgan · 2026-10-06 · Phase 2 (phân tích) → **cổng phạm vi trước blueprint**.
> QA chốt 2026-10-06: «Bộ mới, giữ bộ cũ» · mode manual.
> Bộ cũ (427 TC) đã chuyển vào `testcases/_luu-tru-UI-cu/testcase_HKG_shared_20260828.xlsx` (2026-10-06), chỉ để đối chiếu, không sửa thêm.

## 1. Vì sao sinh lại (không chỉ sửa gia tăng)

| Bộ cũ (2026-08-28) | Chuẩn hiện hành (từ 2026-10-01) |
|---|---|
| 7–8 cột, không Test Data / Kỹ thuật / Coverage | 12 cột (`tc-format.md`, R-37) |
| High / Medium / Low | P0–P3 theo rủi ro (R-08) |
| 303 case REG dạng khuôn «Thực hiện: Tạo mẫu phiếu mới» — Jordan chấm 3/10 | mỗi bước một hành động, có dữ liệu thật |
| Không áp checklist control | `checklist_case_theo_loai_control.md` bắt buộc, giữ nguyên toàn bộ mục |
| Dùng fixture có sẵn (`QA_QC2`…) cho case luồng | R-38: case luồng/logic tạo bản ghi mới trong case |
| UI cũ (`/meetings`, Syncfusion) | UI iMeeting (`/admin/…`, Ant Design) |

## 2. Nguồn spec (K-04)

| Nguồn | Dùng cho | Ghi chú |
|---|---|---|
| 9 test report khách (~3.500 case, `docs/HKG_doc/…/Tài liệu Test/`) | quy tắc trường (bắt buộc, độ dài, định dạng), luồng | viết cho **UI cũ** → khác UI mới thì case ghi «Spec mismatch», `Observed` không dùng để chấm Fail một mình (`authz-depth.md` §0) |
| `Module Họp Không Giấy.xlsx` (~180 UC, 9 sheet) | danh mục UC, phạm vi | |
| `Thao tác cho từng thành phần tham gia.xlsx` · `Phân tích nghiệp vụ tham gia cuộc họp.docx` | quyền theo vai trò, ủy quyền | |
| `README.md` · `decisions.md` (D-01…D-22) · `pending/` | nghiệp vụ đã chốt / câu đang treo | |
| `testcases/IMPACT-iMeeting-20261006.md` §1, §5 | UI iMeeting quan sát được (admin + người dự) | |
| Figma (`docs/figma/*.md`) · HDSD v2.4 (pdf) | màn/control khi report thiếu | |

## 3. Sheet dự kiến (một workbook `testcases/testcase_HKG.xlsx`)

Mỗi sheet = một màn/chức năng, blueprint + cổng riêng. Ước lượng = cỡ report khách, chỉnh theo checklist; **sẽ chốt số thật ở blueprint từng sheet**.

| # | Sheet (≤31 ký tự) | Màn / route iMeeting | Control & kỹ thuật chính | Report khách | Ước lượng TC |
|---|---|---|---|---|---:|
| 01 | Đăng nhập | landing `/`, `/auth/login`, đăng xuất, quên MK | textbox, mật khẩu, AUTHZ phiên | — (smoke cũ) | 40–60 |
| 02 | Trang chủ | `/admin` widget, thông báo chuông | màn xem, link | — | 20–30 |
| 03 | Loại phiên họp | `/admin/meeting-types` | lưới, CRUD, textbox, textarea, combobox nhiều chọn (thành phần mặc định), toggle | LPH 104 | 90–120 |
| 04 | Phòng họp | `/admin/meeting-rooms` | lưới, CRUD, mã unique, số (kinh/vĩ độ), upload ảnh sơ đồ, chọn từ thư viện | 154 | 110–150 |
| 05 | Khách mời | `/admin/meeting-guests` | lưới, CRUD, email, SĐT, date, radio, upload ảnh | — | 90–120 |
| 06 | Phiên họp — danh sách | `/admin/meetings` | lưới, tìm kiếm nâng cao, xóa, sao chép | (trong 217) | 50–70 |
| 07 | Phiên họp — tạo/sửa | form Tạo mới phiên họp (5 tab) | droplist/combobox, date-time, rich text, thành phần, nội dung | 217 | 180–250 |
| 08 | Giấy mời & Email | tab giấy mời, cấu hình gửi Email | upload, rich text, toggle | 85 + 146 | 100–150 |
| 09 | Vòng đời phiên | Bản nháp → Chờ duyệt → Công bố → Đang diễn ra → Hoàn thành / Hủy / Từ chối | ST, workflow × vai trò (mục 16) | — | 50–70 |
| 10 | Tài liệu phiên (cấu hình) | tab Tài liệu khi tạo/sửa | upload nhiều file, chủ đề, người duyệt | 276 | 150–200 |
| 11 | Sơ đồ chỗ ngồi | tab Sơ đồ + panel trong phòng | upload, kéo-thả gán ghế | 99 + 127 | 120–160 |
| 12 | Quản trị phiên | panel Quản trị (TL · Phiếu · Thành phần) | lưới, duyệt/từ chối, bulk | 73 | 70–100 |
| 13 | Màn chờ | panel chi tiết phiên (6 mục) | màn xem, xác nhận / báo vắng | 319 | 120–170 |
| 14 | Ủy quyền | Ủy quyền thay mặt + người nhận | DT 8 tổ hợp, ST | — | 50–70 |
| 15 | Phòng họp — điều hành | Diễn biến · Điều hành · Điểm danh · Phát biểu | ST, vai trò | 155 + 92 | 130–180 |
| 16 | Phòng họp — tài liệu, ghi chú | icon Tài liệu · Ghi chú · Tài liệu cá nhân | upload, textarea | 346 | 150–200 |
| 17 | Kết luận | Kết luận · Tạo kết luận · Tạo văn bản kết luận | rich text, mẫu VB | 152 | 80–120 |
| 18 | Mẫu phiếu | `/admin/votings` | CRUD, danh sách động (vấn đề), radio | 80 | 80–110 |
| 19 | Phiếu lấy ý kiến | `/admin/surveys` + trong phiên | ST phiếu, vote, kết quả | 560 | 200–280 |
| 20 | Thư viện tài liệu | `/admin/document-library` | cây thư mục, upload, chia sẻ, duyệt | — | 80–110 |
| 21 | Lịch họp | cá nhân + đơn vị + QL lịch đơn vị | lịch Syncfusion, màn xem, phân quyền | (Module) | 60–90 |
| 22 | Nhắn tin & Hỗ trợ | icon Nhắn tin · Hỗ trợ trong phòng | textarea, realtime 2 phiên | — | 40–60 |
| 23 | Phân quyền tổng | ma trận vai trò × route/nút/API | AUTHZ 3 lớp (`authz-depth.md`) | — | 60–90 |
| | **Tổng ước lượng** | | | ~3.500 | **~2.300–3.200** |

Case bảo mật (XSS, SQLi, cURL trái quyền) có tiên quyết lane `security` (R-43) — chạy chỉ khi QA gọi tên lane.

## 4. Thứ tự wave đề xuất (mỗi wave: blueprint 🚪 → sinh → Jordan → 🚪 QA → xuất)

| Wave | Sheet | Lý do |
|---|---|---|
| **1** | 03 Loại phiên · 04 Phòng họp · 05 Khách mời | dữ liệu nền — case luồng của wave sau phải **tạo** loại/phòng/khách mới (R-38); khảo sát đủ bằng `admin_A`; spec trường rõ |
| 2 | 06 · 07 · 09 Phiên họp (danh sách, tạo/sửa, vòng đời) | lõi nghiệp vụ, P0 |
| 3 | 13 Màn chờ · 14 Ủy quyền · 15 Điều hành | luồng người dự, cần đủ vai trò (`D-22`) |
| 4 | 10 · 12 · 16 Tài liệu (cấu hình, quản trị, trong phòng) | L-01 (#7981) nằm đây |
| 5 | 18 · 19 Phiếu | |
| 6 | 08 · 11 · 17 · 20 Giấy mời, Sơ đồ, Kết luận, Thư viện | |
| 7 | 01 · 02 · 21 · 22 · 23 Đăng nhập, Trang chủ, Lịch, Nhắn tin, Phân quyền tổng | |

## 5. Map cũ → mới

Cuối mỗi wave: bảng `ID cũ (HKG_SM/HKG_REG) → ID mới | giữ ý / gộp / bỏ + lý do`, ghi `testcases/imeeting/MAP-cu-moi.md`.
Case cũ đã Jordan + QA duyệt mà còn hợp lệ → mang ý sang (không mất bài học); `D-20` (Sao chép) và các quyết định D-xx giữ nguyên.

## 6. Cần QA chốt trước khi làm blueprint wave 1

| # | Câu hỏi | Đề xuất |
|---|---|---|
| A | Thứ tự wave như §4? | đồng ý / đổi |
| B | Prefix ID (`tc-format.md` bắt buộc hỏi) | `HKG_<MÃ SHEET>_<NN>` — vd `HKG_LPH_01` (Loại phiên họp, khớp mã report khách `LPH`), `HKG_PH_01`, `HKG_KM_01` |
| C | Mobile APK | ngoài phạm vi bộ này (`D-07`; APK chưa khảo sát lại trên iMeeting) — bộ mới **chỉ Web** |
| D | Workbook mẫu `shared/workbook-mau/testcase_MAU.xlsx` sheet «Mẫu chức năng» đang **11 cột** (thiếu «Kết quả thực tế») trong khi `tc-format.md` là **12 cột** | sinh sheet theo 12 cột của `tc-format.md` |
| E | Số liệu khách thiếu (độ dài, định dạng…) → `⚠ HỎI QA` + `pending/`, case `BLOCKED` | giữ đúng luật, không đọc `quy-chuan-truong-thong-tin.md` (chưa được yêu cầu) |

## 7. QA chốt 2026-10-06

| # | Quyết định |
|---|---|
| A | Thứ tự wave như §4 — **wave 1 = Loại phiên họp · Phòng họp · Khách mời** |
| B | Prefix `HKG_<MÃ SHEET>_<NN>` — `HKG_LPH_` · `HKG_PH_` · `HKG_KM_` (mã sheet khác chốt ở blueprint từng wave) |
| C | **Chỉ Web**; mobile làm bộ riêng khi có APK trỏ iMeeting |
| D | Sheet chức năng **12 cột** theo `tc-format.md` (file mẫu chung không sửa trong lượt này) |
