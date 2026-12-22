# Lịch sử kết quả chạy — SmartAttend

> Gộp tự động ngày 22/12/2026 từ 1 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## results/verify-rft-phuong-20261218/VERIFY-REPORT.md

# VERIFY RFT Phuong — SmartAttend 2026-12-18

- **Env:** `https://i-attendance.ddns.net/sgddtlangson`
- **Query:** [SmartAttend - ListBug](https://dev.azure.com/bpn25106/Portal/_queries/query/7da20e76-2c62-477d-86a4-9d91ab6c123b/) · assign **Phuong** · Ready For Test
- **Witness:** M10 Enter (Thẻ RFID) · **PASS** ×3
- **Ngày:** 2026-12-18 · Devon (verify-bug)
- **Bằng chứng:** `evidence/` · `VERIFY-REPORT.json` · `RECHECK-EDGE.json` · `RECHECK-9326.json`

### Tổng hợp 16 ticket

| ADO | Case gốc | Kết luận | Runs | Ghi chú ngắn |
|---|---|---|---|---|
| #9316 | MANUAL-FILTER-ENTER | **VERIFIED** | PASS×3 | Enter kích hoạt lọc trên M03/M04/M07/M11/M14/M15/M25 |
| #9320 | MANUAL-TRUONG-EXPORT-FILTER | **VERIFIED (QA tay)** | FAIL agent → PASS QA | Phuong verify tay 2026-12-18 · ADO Done · đã xoá BUG-LIST |
| #9321 | MANUAL-TRUONG-EXPORT-STATUS-COL | **VERIFIED** | PASS×3 | Export có cột Trạng thái |
| #9322 | MANUAL-TRUONG-MOTA-LONG | **VERIFIED** | PASS×3 | maxLength=1000 + counter `0/1000`, không lỗi nội bộ |
| #9325 | MANUAL-KHOI-THUTU | **VERIFIED** | PASS×3 | Msg rõ: «Thứ tự là số nguyên từ 0 đến 999» (không còn required EN) |
| #9326 | MANUAL-KHOI-TRUNG | **VERIFIED** | PASS | Msg: «Khối … đã có trong năm học này.» · count=1 |
| #9327 | MANUAL-LOP-EXPORT-SISO | **VERIFIED** | PASS×3 | Export Lớp có cột Sĩ số |
| #9328 | MANUAL-NAMHOC-TOGGLE | **VERIFIED** | PASS×3 | Đã bỏ toggle «Năm hiện tại» |
| #9333 | MANUAL-LICHHOC-PHAMVI | **VERIFIED** | PASS×3 | Template/import có cột Phạm vi |
| #9334 | MANUAL-LICHHOC-BUOI-IMPORT | **VERIFIED** | PASS×3 | Form Thêm ngày nghỉ: Buổi là select |
| #9335 | MANUAL-LICHHOC-EXPORT-TOANSO | **VERIFIED** | PASS×3 | Export toàn sở có mã trường |
| #9337 | MANUAL-NGHIPHEP-LYDO-REQUIRED | **VERIFIED** | PASS×3 | Lý do bắt buộc / validate khi trống |
| #9338 | MANUAL-BOTIET-NO-MSG | **VERIFIED (QA tay)** | BLOCKED agent → PASS QA | Phuong verify tay 2026-12-18 · ADO Done · đã xoá BUG-LIST |
| #9339 | MANUAL-NGHIPHEP-LYDO-LONG | **VERIFIED** | PASS×3 | textarea pre-wrap + max 500 + counter |
| #9343 | MANUAL-HS-HOTEN-256 | **VERIFIED** | PASS×3 | Họ tên maxLength=256 + counter |
| #9344 | MANUAL-HS-EXPORT-MATHE | **VERIFIED** | PASS×3 | Import/Export Học sinh **không còn** cột Mã thẻ |

#### Đếm (sau QA tay 2026-12-18)

- **VERIFIED:** 16/16 batch Phuong RFT (#9320/#9338 = verify tay)
- **Ngoài batch:** #9297 — QA tay PASS · ADO Done (không có trong BUG-LIST)

### Ghi nhận QA tay

- **#9320 / #9338 / #9297** — Phuong verify tay PASS · ADO đã **Done** · đã xoá #9320/#9338 khỏi `BUG-LIST.md`
- Agent ghi comment xác nhận trên 3 work item

### Luật còn lại
- Chưa chạy regression cho các VERIFIED agent (chờ QA chọn scope nếu cần)

### ĐỀ XUẤT SCOPE REGRESSION — chờ QA chọn

Chỉ cho bug **VERIFIED** (gần → xa):

#### Vòng 1 (~15–25 phút)
- #9316: Enter trên M10 (đã witness) + 1 màn M03
- #9321/#9322: Thêm/Sửa trường — mô tả ngắn hợp lệ vẫn lưu được
- #9325/#9326: Thêm khối hợp lệ (tên mới, thứ tự 1–999)
- #9327/#9328: Tab Lớp/Năm học mở + xuất/thêm bình thường
- #9333–9335: Thêm 1 ngày nghỉ hợp lệ (Buổi chọn sẵn)
- #9337/#9339/#9343/#9344: Thêm HS / nghỉ phép happy path ngắn

#### Vòng 2
- Các màn Export khác (Thiết bị, Nhân viên) — cột/status consistency
- Import HS với file mẫu mới (không Mã thẻ)

QA chọn: `vòng 1` / `vòng 1+2` / `bỏ qua` / `chỉ #id…`
