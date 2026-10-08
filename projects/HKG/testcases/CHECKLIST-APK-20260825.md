# Checklist nghiệm thu APK Android — HKG · mốc 2026-08-25

> **Mục đích:** xác nhận APK **đủ tính năng đã chốt và chạy được** (`decisions.md` **D-06** · **D-07`).
> **Không** săn lỗi UI / không bắt buộc PASS theo assert chuỗi như `_luu-tru-UI-cu/testcase_HKG_shared_20260828.xlsx`.
>
> Liên kết smoke đầy đủ (khi có account + sau khi săn lỗi): bộ `HKG_SM_*` · `_luu-tru-UI-cu/RUN-STATUS_20260820.md`.

---

## Dấu vân tay build (điền khi nhận APK)

| | |
|---|---|
| Ngày nhận / chạy | |
| Tên file APK | |
| Version / build number | |
| Package (nếu biết) | |
| Nơi tải (link / ổ chung) | |
| Backend trỏ tới | `https://qctech.ddns.net:44383/` hoặc: ________ |
| Tài khoản dùng (alias, không ghi mật khẩu) | ⚠ Q-HKG-01 — chờ QA tạo `account.md` |
| Máy / Android version | |

---

## Cách ghi cột

| Kết quả | Nghĩa |
|---|---|
| **OK** | Làm được / có màn / thao tác xong luồng |
| **KO** | Không làm được — **chặn** “đủ tính năng chạy được” nếu thuộc nhóm cốt lõi ★ |
| **N/A** | Build chưa có / ngoài `D-07` / thiếu quyền tài khoản |
| **Ghi chú** | Lỗi UI, crash nhẹ, chữ lệch — **không** đổi OK→KO trừ khi không hoàn thành thao tác |

★ = cốt lõi mốc 25/8. Thiếu ★ → chưa đạt checklist. Hạng mục không ★: thiếu → N/A hoặc ghi chú, không fail mốc.

---

## A · Cài và vào hệ

| # | Hạng mục | ★ | Cài được | Vào được | Có màn | Thao tác được | Ghi chú |
|---|---|---|---|---|---|---|---|
| A1 | Cài APK (sideload / store nội bộ) | ★ | | | — | — | |
| A2 | Mở app, hiện màn đăng nhập | ★ | — | | | — | |
| A3 | Đăng nhập đúng email + mật khẩu → vào được app | ★ | — | | | | |
| A4 | Đăng nhập sai mật khẩu → có phản hồi (không bắt đẹp UI) | | — | | | | |
| A5 | Quên mật khẩu / OTP (nếu có trên build) | | — | | | | `D-13`: có mã là đủ; không bắt 4\|6 |

---

## B · Lịch / vào phiên

| # | Hạng mục | ★ | Có màn | Thao tác được | Ghi chú |
|---|---|---|---|---|---|
| B1 | Trang chủ / lịch có phiên được mời | ★ | | | |
| B2 | Mở chi tiết / vào phiên từ lịch | ★ | | | |
| B3 | Đổi chế độ xem Tháng / Tuần / Ngày (nếu UI có) | | | | |
| B4 | Tab/filter Cá nhân · Đơn vị · Phiên họp · Thông báo (nếu có) | | | | Chỉ ghi có/không |

---

## C · Trong phiên (cốt lõi APK)

| # | Hạng mục | ★ | Có màn | Thao tác được | Ghi chú |
|---|---|---|---|---|---|
| C1 | Điểm danh — xác nhận có mặt | ★ | | | |
| C2 | Điểm danh — báo vắng (nếu có trên mobile) | | | | Figma có tab điểm danh; báo vắng màn chờ = web (`D-07`) |
| C3 | Diễn biến — thấy feed / sự kiện | ★ | | | |
| C4 | Đăng ký phát biểu (người tham gia) | ★ | | | |
| C5 | Huỷ đăng ký phát biểu | | | | |
| C6 | Duyệt / từ chối phát biểu (chủ trì — nếu có account) | ★ | | | Thiếu account chủ trì → N/A + ghi |
| C7 | Tài liệu — danh sách tài liệu phiên | ★ | | | |
| C8 | Tài liệu — mở/xem được một file | ★ | | | |
| C9 | Tab tài liệu Phiên họp / Cá nhân (nếu có) | | | | |
| C10 | Ghi chú — thêm ghi chú cá nhân | ★ | | | Prefix `QA-AUTOTEST` rồi xoá |
| C11 | Ghi chú — chỉ mình thấy (spot-check bằng account khác nếu có) | | | | |
| C12 | Ghi chú — sửa hoặc xoá (cleanup) | | | | Bắt buộc dọn trước khi báo xong |

---

## D · Phiếu biểu quyết (trong ngữ cảnh phiên / list trên app)

| # | Hạng mục | ★ | Có màn | Thao tác được | Ghi chú |
|---|---|---|---|---|---|
| D1 | Thấy danh sách phiếu (chủ trì hoặc người tham gia) | ★ | | | |
| D2 | Thấy trạng thái kiểu Chưa bắt đầu / Đang BQ / Đã kết thúc (chuỗi đúng UI) | | | | Không Fail vì lệch chữ web |
| D3 | Phân biệt Đã tham gia / Chưa tham gia trên list (nếu UI có) | | | | |
| D4 | Khởi chạy phiếu **từ trong phiên** (khi `D-04` đã có trên build) | ★ | | | Chưa tích hợp → **N/A** (không KO mốc APK nếu vẫn vote được phiếu độc lập/đã chạy sẵn) |
| D5 | Vote loại Đồng ý / Không đồng ý | ★ | | | |
| D6 | Vote nhiều vấn đề — wizard Câu trước / Câu tiếp / Gửi | ★ | | | |
| D7 | Chỉnh sửa phiếu đã gửi khi còn Đang biểu quyết (nếu UI có) | | | | |
| D8 | Kết thúc biểu quyết (chủ trì) | ★ | | | |
| D9 | Công khai kết quả / Huỷ công khai (chữ mobile; = Công bố web theo `D-12`) | | | | Ghi text UI thật |
| D10 | Xem kết quả % theo phương án | ★ | | | |

> Nếu phiếu **chưa** gắn Meeting: chuẩn bị phiếu trên **web**, vote/xem trên APK vẫn được tính ★ cho D5–D6–D10. D4 chỉ ★ khi build đã tích hợp.

---

## E · Ngoài phạm vi — không chấm KO mốc 25/8

Đánh dấu đã xác nhận **không có / không test trên APK đợt này** (`D-07`):

| Hạng mục | Không có trên APK (✓) | Ghi chú |
|---|---|---|
| Ủy quyền | | Test web nếu cần (`HKG_SM_42`) |
| Báo vắng trên màn chờ | | Test web (`HKG_SM_41`) |
| Xác nhận tham dự màn chờ | | Test web (`HKG_SM_40`) |
| CRUD phiên / mẫu phiếu / khách mời | | Web + report khách |
| Sơ đồ chỗ ngồi · kết luận · chat | | Ngoài Figma mobile đợt này |

---

## Kết luận mốc

| | |
|---|---|
| **Đạt checklist 25/8?** | Có / Không |
| Số ★ bị KO | |
| Blocker (liệt kê) | |
| APK / version đạt | |
| Người chạy | |
| Ngày | |

**Đạt** khi: mọi hạng mục ★ = OK hoặc N/A có lý do hợp lệ (thiếu account vai trò, D-04 chưa có nhưng D5–D10 vẫn OK).  
**Không đạt** khi: bất kỳ ★ = KO (không cài được, không login, không vào phiên, không điểm danh/diễn biến/tài liệu/vote cốt lõi).

Sau mốc này mới chuyển sang săn lỗi bằng bộ `HKG_SM_*` (và việc 4 — sửa UI web — theo `D-06`).
