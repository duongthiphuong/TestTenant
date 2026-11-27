# Báo cáo — HKG D-105 · hiệu chỉnh 27/11/2026 (sau phản hồi QA)

- Site: `https://imeeting.ddns.net`
- Fixture ĐV: `QA-AUTOTEST Đơn vị test HKG` (trưởng = `chu_tri`)
- Runner: `projects/HKG/run-d105-full.js` — **nhiều PASS NTG/MOI đã INVALIDATED** (xem dưới)

## Đã chốt chống lặp (D-106)

`decisions.md` **D-106** + siết `run-d105-full.js`: NTG_02 đo list mặc định (trống → FAIL L-153); NTG_03/15/29 → BLOCKED TOOL nếu chưa đo đúng TC; MOI_12…16 không PASS API; MOI_14 giữ FAIL L-149.

## Thừa nhận lỗi chấm

Batch trước **PASS ảo / map sai** — không phải bằng chứng sản phẩm ổn:

| ID batch | Vì sao INVALIDATED |
|---|---|
| NTG_02 · NTG_03 | Chỉ soi có chữ «Danh sách» / cột — **không** kiểm filter mặc định trống (L-153) |
| NTG_05 | Lọc tên không khớp → trống: không chứng minh list mặc định đúng |
| NTG_15 · NTG_29 | **Map sai TC**: runner «tìm tên / có mã» ≠ nội dung TC (NTG_15=mã tùy chọn; NTG_29=xóa nhóm đang mời). Tạo nhóm bằng **API** bỏ qua UI TV bắt buộc / mã disable |
| MOI_12 · 13 · 15 · 16 | Đo **API** `NewAttendees` — **không** mở UI dropdown / xem trước (L-154). MOI_14 FAIL mới là đúng hướng |

→ Các verdict đó **cấm trích** sang báo cáo PASS sản phẩm (`E-04`).

## Bug đã log (QA xác nhận 27/11)

| L | ADO | Tóm tắt |
|---|---|---|
| L-149 | #8824 | Mời nhóm 0 TV vẫn lưu (`HKG_MOI_14`) |
| L-150 | #8825 | Ô Mã nhóm vẫn focus/nhập |
| L-151 | #8826 | Tên trùng → «lỗi nội bộ» |
| L-152 | #8827 | Lưu không TV báo thành công nhưng không thấy list |
| L-153 | #8828 | Filter Thành phần mặc định trống + AND lỗi |
| L-154 | #8829 | Mời nhóm: không dropdown TV; xem trước «-» |
| L-148 | #8817 | (cũ) Popup Thêm TV ĐV thiếu bắt buộc trưởng |

## PASS còn tin được (đo UI/API đúng chỗ, không đụng bug trên)

MOI_01…10 (mời ĐV fixture + phân công cá nhân trưởng) · UQ_88/89/91 · MOI_17/18/19 attribution · MOI_25/27 · DV_16/18 đọc fixture.

## BLOCKED còn lại

- #8817: DV_08·10·17·19·20·22 · MOI_11
- TOOL: MOI_20 · MOI_23 · PLB_80–82 (UI ủy quyền ĐV / phiếu)

## Câu hỏi nghiệp vụ

- **Q-HKG-279:** khi mời nhóm vào phiên có cần hiện Mã nhóm không? → `pending/README.md`
