# Câu hỏi / chỗ hở — DiGo Wave 1

Ảnh hưởng bộ `DIGO_W1_01`…`75` (+ suffix B) · **76 TC** · gốc 2026-08-22, cập nhật 2026-08-27 · UC-15 +
UC-16–18 (QA Phuong) · +W1_70…75 (BA confirm D-19 + UI probe xã Hữu Lễ + Jordan review delta «sửa hết»)

| Q | Nguồn | Ảnh hưởng TC | Cần ai | Ghi chú |
|---|---|---|---|---|
| Q1 | Q-DIGO-02 server | **Chặn chạy** toàn bộ | DevOps | Gen được; chạy = Blocked |
| Q2 | Q-DIGO-04 account thôn_A + thôn_B | W1_08–12 · W1_18–20 · W1_70 | Dev/PO | Thiếu 2 thôn → Blocked, không hạ 1 thôn. W1_70 (thôn từ chối) Blocked hoàn toàn tới khi có account vai thôn. |
| ~~Q3~~ | ~~Q-DIGO-15~~ trạng thái/danh mục — **đã đóng 2026-08-27 → `D-19`/`D-20`/`D-21`/`D-22`** | W1_08, W1_70–75 dùng nhãn thật đã xác nhận (`Đã phát hành`/`Chưa nhận`/`Đã thu hồi`). W1_48–49 **vẫn mở** — hành vi chặn/cho phép khi thiếu bước trước đó chưa được BA/UI probe trả lời trực tiếp. | — | Xem `decisions.md` D-19; UI probe gốc: `UI-PROBE_20260827.md` (xã Hữu Lễ, 2026-08-27). |
| Q4 | Q-DIGO-14 cách ly 2 xã | Ngoài Wave 1 | Dev/PO | Gen đợt sau |
| Q5 | API cleanup cụ thể | W1_40–41 · W1_07B | Dev | W1_07B Blocked đến khi có API xoá. W1_40 giờ đối chiếu 11 ID (thêm W1_71, W1_73). |
| Q11 | Toggle "Xã xác nhận" tắt khác gì; nhiệm vụ đi đâu sau khi thôn từ chối | W1_70, W1_08 (bước ghi lại toggle) | BA/Dev | Mở tại `pending/README.md` Q-DIGO-20/21 (Jordan #24) — chưa sinh TC đoán |
| Q6 | SMS / loa / VNeID / IOC | W1_25 | PO | Cổng đồng ý + chỉ in-app trong TC |
| Q7 | SLA đồng bộ offline | W1_23 · W1_65 | Dev/PO | TC quan sát ≤10 phút, chỉ báo số đo (D-13) |
| Q8 | Whitelist đuôi upload | W1_61 | Dev/BA | D-14 chốt chặn sai định dạng; danh sách đuôi → Q-DIGO-16 |
| Q9 | Chính sách phiên 2 máy | W1_64 | PO/Dev | D-17: ghi quan sát; Pass/Fail chính sách → Q-DIGO-17 |
| Q10 | Timestamp offline chi tiết | W1_68–69 | Dev | D-18 chốt quy tắc; múi giờ/server clock → xác nhận khi chạy |

BVA ⚠0: doc base không có ngưỡng số (`D-09` · `D-13`).

**Cập nhật gia tăng:** QA gửi thêm phần nào → chỉ sửa/bổ sung phần bị ảnh hưởng (`K-06`).
