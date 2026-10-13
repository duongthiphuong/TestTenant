# Báo cáo kiểm thử — HKG · Wave 2 (Phiên họp) · tập P1 (gộp 2 lượt)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · commit repo `c933c09` (+ thay đổi chưa commit) · alias `admin_A` `quan_ly` `chu_tri` `thu_ky` `thanh_vien`
- Lượt 1: RUN `202610121832` (`results/w2-p1-2026-10-12T11-32-02`) — **bị hệ thống dừng giữa chừng vì thiếu RAM** sau `VDP_42`
- Lượt 2: RUN `202610122128`~ (`results/w2-p1-2026-10-12T14-28-01`) — kiểm lại 7 case + 5 case chưa chạy. Mỗi case lấy kết quả của lượt mới nhất.
- Thời điểm: 2026-10-12 18:30 → 21:40 (GMT+7). Loại phiên họp dùng fixture `QA-AUTOTEST-FIX-LOAI-W2`.
- Cổng dụng cụ đo: ĐẠT (2/2, lọc mẫu 4/4). Vệ sinh dữ liệu: lượt 1 có 2 cờ trùng giả (`TSP_63`, `TSP_72`) → đã chỉnh dụng cụ và chạy lại.

## Kết quả: 61 case P1 đã chạy — PASS 38 · FAIL 11 · BLOCKED 12 · INVALIDATED 0
**Không chạy (28 TC P1):** 10 case cần đưa phiên sang Đang diễn ra/Hoàn thành (`VDP_39,44,45,47,48,59,60,79,80,81`, chờ L5/Q-HKG-106) · 7 case security (`DSP_85,86 TSP_151,152,154 VDP_77,78`) · nhóm tab Nội dung `TSP_114–117,120`, lọc nâng cao `DSP_56,57,58,69`, `DSP_33`, `TSP_149` (chưa dò selector).

## Giới hạn của phép đo
- Quan sát mới 2026-10-12 **khác khảo sát 06/10**: ô Loại phiên họp và Địa điểm **tự điền sẵn** (không có nút xóa); công tắc «Gửi Email» mặc định **Tắt** (khảo sát: Bật); `quan_ly` có nút «Thêm mới» và nút «Lưu» ở phiên Chờ duyệt. Chưa biết do hệ đổi hay do khảo sát cũ không đầy đủ → mọi case phụ thuộc các điểm này là **chưa chắc**.
- Chữ thông báo là chép nguyên văn, chờ Q-HKG-87/98/99.

## FAIL (11) — đều là Potential Failure, **chưa phải bug đã chốt** (cần QA xác nhận, cổng 3)
| Nhãn đề xuất | Case | Quan sát |
|---|---|---|
| Application Bug? | `VDP_33`, `VDP_34` | Phiên **Đã hủy** mở Sửa vẫn có «Lưu · Gửi Duyệt · Đóng» và lưu được (toast «Cập nhật phiên họp thành công»). TC kỳ vọng không lưu được. Có ảnh. |
| Application Bug? | `DSP_84`, `VDP_13`, `VDP_06` | `chu_tri`/`thu_ky` thấy phiên **Bản nháp / Chờ duyệt** của chính họ trên danh sách (CHNND_2–7: chỉ thấy phiên đã công bố). Liên quan Q-HKG-241 |
| Application Bug? / Requirement Unclear | `TSP_144` | Sao chép: form «Tạo mới» **điền sẵn Tiêu đề nguồn** nhưng báo «Tiêu đề không được để trống» (TC kỳ vọng ô trống) |
| Application Bug? | `TSP_69` | Chọn ngày bắt đầu **hôm qua** vẫn tạo được (spec không cho quá khứ); khớp quan sát 06/10 |
| Requirement Unclear | `DSP_77`, `DSP_82`, `VDP_71` | `quan_ly` có «Thêm mới» và «Lưu» ở Chờ duyệt — kỳ vọng dựa trên quan sát cũ + Q-HKG-93 chưa chốt → nên chuyển BLOCKED SPEC |
| Automation Issue? | `TSP_63` | Xóa «Ngày bắt đầu» để kiểm bắt buộc nhưng phiên vẫn tạo được; nghi bước xóa của dụng cụ không có tác dụng, **chưa xác minh** |

## BLOCKED (12)
- `ENV`: `TSP_23`, `TSP_49`, `VDP_04` — Loại/Địa điểm tự điền sẵn, không bỏ trống được bằng UI.
- `SPEC` (ghi nhận hành vi): `DSP_80` (thanh_vien thấy 0 dòng), `DSP_83`, `TSP_51` (2 phiên cùng phòng/giờ đều tạo được — Q-HKG-101), `VDP_24`, `VDP_30`, `VDP_32` (footer quan_ly × Công bố = Lưu · Hủy phiên họp · Đóng).
- `TOOL`: `VDP_22`, `VDP_23`, `VDP_82` — timeout khi sửa giờ/địa điểm phiên **Công bố** (nghi ô giờ bị khóa ở trạng thái Công bố); cần dò UI.

## PASS (38)
`DSP_01 08 09 31 38 73 78 79` · `TSP_01 10 12 28 29 36 71 72 77 82 84 87 110 111 134 145 160` · `VDP_05 07 10 11 12 15 18 21 40 42 55 56 57`
Lưu ý: `VDP_40` PASS vì thanh_vien thấy 0 dòng (vacuous). `TSP_77` chưa kiểm màn chờ. `VDP_12` chỉ xét footer.

## Dọn dẹp
Mọi case đọc lại = 0. Phiên Công bố dọn bằng Hủy phiên họp (UI) → Xóa. Một phiên `DSP_78` sót khi lượt 1 bị dừng đã dọn thủ công, đọc lại 0. Không phát sinh phiên Đang diễn ra/Hoàn thành mới (L5 vẫn mở với 2 phiên `VDP_37`/`VDP_43` của lượt P0).

## Bài học dụng cụ đo
- Khi bỏ trống ô bắt buộc: kiểm trước ô có tự điền sẵn/xóa được không; không có thì ghi BLOCKED thay vì để phiên được tạo.
- Công tắc «Gửi Email» phải đọc `aria-checked` rồi mới bấm, không bấm mù.
- Cờ trùng byte (E-01b) cần phân biệt: hai case validation liên tiếp có thể cùng chữ báo lỗi hợp lệ → thêm id case vào chuỗi so.
