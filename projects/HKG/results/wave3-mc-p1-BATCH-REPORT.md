# Báo cáo kiểm thử — HKG wave 3 · sheet «Màn chờ» · P1

## Dấu vân tay môi trường
- URL đã bắn vào: `https://hopkhonggiay.ddns.net` (đúng với `testproject.yml`) · tài khoản (alias): `admin_A`, `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro`, `nguoi_uy_quyen`, `quan_ly`
- Thời điểm: 2026-10-12 17:39 → 18:15 (giờ VN) · kho test `c933c09` + thay đổi chưa commit
- Run ID: `202610121739` (lượt đầy đủ, bị gián đoạn) · `…1759` · `…1805` · `…1811` (chạy lại)
- Cổng dụng cụ đo/môi trường: đạt ở đầu ngày (xem báo cáo P0). **Server stag sập khoảng giữa lượt `…1739`** (ERR_CONNECTION_REFUSED) — các case bị ảnh hưởng chạy lại sau khi server lên.

Tiến độ: 20 case P1 · **PASS 15 · RECORDED 1 · BLOCKED 3 · NOT_RUN 1**

## Giới hạn của phép đo này
- Phiên dựng bằng API admin (D-25), giờ VN, mỗi nhóm trạng thái một phiên riêng — không đi step 1–3 giấy. Vế lệch 7 giờ ở form Thêm mới (TSP_77) không đo được ở sheet này.
- Lượt đầu có 2 lỗi dụng cụ đo (đã sửa, kết quả bị hủy): MC_29 không bấm «Đồng ý» ở popup «Xác nhận tham dự?»; đọc khối người tham dự khi giao diện chưa làm mới.

## BLOCKED
- **HKG_MC_56** — `blockedCause: SPEC` (Q-HKG-109). Chuông của `admin_A` (người tạo) chỉ có «[Đã duyệt] Phiên họp …», **không có thông báo báo vắng** kèm lý do. Kênh thông báo chưa chốt nên không chấm; nếu BA chốt «phải có thông báo chuông» thì đây là FAIL. Ảnh: `evidence/HKG_MC_56/`.
- **HKG_MC_100** — `blockedCause: ENV`. `quan_ly` không nhận thông báo vì D-26 (QL lịch đơn vị) chưa dựng được (API `availableUsers` trả 500 — xem báo cáo P0).
- **HKG_MC_103** — `blockedCause: DATA`. Cần phiên ở trạng thái Chờ duyệt; chưa có API dựng. **Cần dev:** endpoint tạo + gửi duyệt (hoặc chạy tay một phiên).

## NOT_RUN
- `HKG_MC_91` (Stored XSS ở lý do vắng): nhóm security chưa được gọi tên trong lượt yêu cầu.

## RECORDED (case «ghi nhận», không chấm)
- **HKG_MC_53** — Đã ủy quyền → Báo vắng: hiện popup «Xác nhận báo vắng? Bạn đã ủy quyền cho người khác tham dự. Nếu báo vắng, ủy quyền sẽ bị hủy». Sau «Đồng ý» + nhập lý do: trạng thái «Vắng mặt», dòng «Người thay mặt» biến mất, người nhận mất sự kiện trên lịch, không có toast. → hành vi thực tế là **hủy ủy quyền** (theo MTT), không chặn.

## PASS
`HKG_MC_02` · `09` · `10` · `11` · `18` · `22` · `27` · `28` · `29` · `37` · `52` · `54` · `58` · `59` · `86`

Ghi chú:
- **MC_29:** popup «Xác nhận tham dự? … ủy quyền sẽ bị hủy» → «Đồng ý» → «Tham gia», dòng «Người thay mặt» mất, người nhận mất sự kiện trên lịch. Q-HKG-112 (có thông báo cho người nhận không) chỉ ghi nhận.
- **MC_37:** chữ thông báo lỗi chép nguyên văn trong `RESULT.json` (Q-HKG-107 chưa chốt).
- **MC_59:** Tham gia 1/5 · Vắng mặt 1/5 · Chưa phản hồi 3/5 đúng.

## Dọn dẹp
- Lượt `…1739`: server sập đúng lúc cleanup → **`CLEANUP_FAILED` tạm thời** (5 phiên sót). Dọn xong sau khi server lên bằng `cleanup-wave3-runid.js` (guard khớp mẫu `QA-AUTOTEST <mã> <RUN_ID>`; ban đầu guard chặn vì lỗi regex của tôi — đã sửa): **5/5 xóa, đọc lại 0 sót**.
- Lượt `…1805`: 2 phiên gặp 409 thoáng qua ở `cancel-request-publish` → thử lại ngay thì thành công; `w3-lib.js` nay tự thử lại tối đa 3 lần. Quét cuối: **0 sót** ở mọi Run ID.

## Bài học UI / TC đề xuất
| # | Quan sát | Case đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L7 | Popup xác nhận «Xác nhận tham dự?» / «Xác nhận báo vắng?» khi đã ủy quyền (có Hủy / Đồng ý) | bấm «Hủy» ở popup → giữ nguyên ủy quyền | chưa |
| L8 | Bấm «Báo vắng» sau khi ủy quyền: lý do nhập ở bước sau popup xác nhận | luồng 2 bước | chưa |
| L9 | Chuông của người tạo không có thông báo báo vắng | (chờ Q-HKG-109) | chưa |

## Câu hỏi mới
| # | Câu hỏi | Ai | Ảnh hưởng |
|---|---|---|---|
| N7 | Người tạo phiên có nhận thông báo (chuông/email) khi người tham dự báo vắng không? | BA | MC_56 · MC_100 |
| N8 | API dựng/gửi duyệt phiên để seed trạng thái Chờ duyệt | Dev | MC_103 + các case Chờ duyệt wave 3 |
