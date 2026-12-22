## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T10:00:58.572Z
- **Tài khoản:** adm***
- **Run ID:** `probe-gs-view-rule-2026-12-21T09-56-47`
- **Ghi chú:** TERM=`https://qc-gialap.ddns.net/Terminals` · trường `00000000` · ca chiều đang mở 13:30–18:00

# Giám sát sĩ số — nút xem + rule lần đầu ngoài ca

Quan sát live 21/12/2026 ~16:56–17:05 ICT. Ca chiều đang mở.

## Nút xem trên `/giam-sat/truc-tiep`

Mỗi dòng lớp có một nút mắt, `aria-label="Học sinh vắng"`. Bấm nút này mở drawer, không phải màn chi tiết từng lần chấm.

Drawer hiện:

- Tiêu đề `Học sinh vắng · Lớp …`
- Tóm tắt sĩ số / có mặt / vắng / có phép
- Bảng `MÃ` · `HỌ TÊN` · `TÌNH TRẠNG`
- Khi cả lớp đã có mặt: chữ `Cả lớp đang có mặt`

Drawer **không** hiện giờ chấm, nhãn Đúng giờ / Muộn / Ngoài ca, hay Sự kiện Vào/Ra. Bấm ô Sĩ số / Có mặt / Vắng / Có phép / Ngoài khu vực không mở thêm danh sách.

Màn **Lịch sử điểm danh** mới có `Chi tiết điểm danh`: họ tên, mã, lớp, kết quả, thời gian, thiết bị, sự kiện.

## Rule lần đầu ngoài ca — đo được

Ca chiều 13:30–18:00, muộn từ 13:45.

| Học sinh | Thao tác | Lịch sử | Giám sát sĩ số |
|---|---|---|---|
| A | Giả lập Vào 13:20 (trước 13:30) | 1 hàng · 21/12/2026 13:20:00 · Ngoài ca · Sự kiện Vào | Lớp 12D2 có mặt 0/1, vắng 1. Drawer: HS A `Chưa điểm danh` |
| A | Giả lập Ra 13:35 (trong ca) | thêm hàng · 13:35:00 · Đúng giờ · Sự kiện Vào. Hàng 13:20 vẫn còn | Có mặt 1/1. Drawer: `Cả lớp đang có mặt` |
| B | Chỉ giả lập Ra 16:40, không chấm lần nào trước | 1 hàng · 16:40:00 · Muộn · Sự kiện Vào | Có mặt cùng lớp 12D2 lên 2/2 |

Kết luận đo được:

1. Lần chấm ngoài khoảng ca **vẫn được ghi** vào lịch sử, nhãn Ngoài ca. Hệ thống không xóa hàng đó.
2. Giám sát **không tính** lần ngoài ca là có mặt. Học sinh vẫn `Chưa điểm danh`.
3. Lần chấm đầu **trong** khoảng ca được gắn như lần vào ca: 13:35 → Đúng giờ; 16:40 → Muộn. Cả hai lần giả lập đều chọn Ra, lịch sử vẫn ghi Sự kiện Vào.
4. Màn giám sát + nút mắt chỉ cho biết ai vắng / chưa điểm danh, không đối chiếu giờ và nhãn với lịch sử.

## Đối chiếu case ma trận sáng đã đo

Cấu hình sáng: 07:00–12:00, muộn từ 07:15, về sớm trước 11:30.

| Case | Đã chấm | Lịch sử đã đo | Nếu áp rule «lần đầu trong ca là lần ghi nhận đầu» |
|---|---|---|---|
| M02 | Vào 06:50, Ra 07:05 | 06:50 Ngoài ca Vào · 07:05 Đúng giờ Vào | Khớp: 06:50 ngoài ca vẫn ghi; 07:05 là lần đầu trong ca nên Đúng giờ, không Về sớm |
| M03 | Vào 06:50, Ra 09:00 | 06:50 Ngoài ca · 09:00 Muộn Vào | Khớp nhãn lần đầu trong ca = Muộn |
| M04 | Vào 06:50, Ra 11:45 | 06:50 Ngoài ca · 11:45 Muộn Vào | Khớp nhãn lần đầu trong ca = Muộn |
| Q06 | Chỉ Ra 06:50 | 06:50 Ngoài ca Vào | Lịch sử vẫn ghi. Spec mong Vào Chưa có / Ra Ngoài ca |
| Q07 | Chỉ Ra 07:05 | 07:05 Đúng giờ Vào | Khớp: 07:05 là lần đầu trong ca |
| Q08 | Chỉ Ra 09:00 | 09:00 Muộn Vào | Khớp: lần đầu trong ca sau 07:15 |
| Q09 | Chỉ Ra 11:45 | 11:45 Muộn Vào | Khớp: lần đầu trong ca, không phải Đúng giờ của lượt ra |
| Q10 | Chỉ Ra 12:30 | 12:30 Ngoài ca Vào | Lịch sử vẫn ghi Ngoài ca |

File ma trận vẫn ghi expected cũ (`Chưa có`, `Về sớm` cho lượt ra). Chưa đổi điểm Excel trong lượt này.

## Cleanup

Lượt probe cleanup máy giả lập bị timeout. Chạy lại `cleanup-satck.mjs`: máy `QA-AUTOTEST-CK-GS-47021970` đã xóa; HS / TB / PIN prefix remain 0. Giám sát sau dọn: sĩ số 2, có mặt 0.

Artifact: `results/probe-gs-view-rule-2026-12-21T09-56-47/` · `results/probe-gs-comat-2026-12-21T10-02-15/` · `results/cleanup-satck-2026-12-21T10-01-23/`
