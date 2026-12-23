# Blueprint đợt 4 — Trực tuyến, kết hợp, liên xã (tự duyệt theo QA 23/12)

45 case (sau review Jordan): ONTT 10 · ONKH 4 · ONGH 8 · ONLX 9 · ONKN 6 · ONTG 8. P0 21 · P1 17 · P2 7.
Căn cứ: danh mục STT 26–29, 73, 82, 83, 96 · `decisions.md` D-08, D-13, D-17…D-19, D-23, D-28. Chưa chạm hệ thật.

## Cây STT × nhánh

```
STT 26 (ONTT)  [EP] tạo phòng từ lịch + vào bằng đường dẫn: BGĐ, cán bộ TT
               [CL] chia sẻ màn hình · bảng trắng · mic/camera giáo viên
               [ST] bật / tắt chế độ đường truyền yếu (chỉ bằng UI)
               [ST/EG] tự ghi thời gian tham dự · ra vào lại
               [DT] thôn, người dân không tạo được phòng
               (hỏi đáp: phủ ở ONTG_03)
STT 27 (ONKH)  [EP] giảng cho điểm thôn bằng mã lớp
               [CL] hai điểm cùng lúc   [EG] ngắt, kết nối lại
               [DT] điểm danh tại điểm + vào phòng = 1 lượt
STT 28 (ONGH)  [EP] ghi hình: cán bộ TT, BGĐ, lớp kết hợp
               [DT] học viên xem lại · người chưa ghi danh (PENDING)
               [ST/EG] ghi nhiều đoạn · rời phòng khi đang ghi
               [DT] người dân không ghi hình được · chưa đăng nhập không mở được bản ghi (D-29)
STT 29 (ONLX 01–03)  [EP] BGĐ, cán bộ được phân công   [DT] không phân công
STT 73 (ONLX 04–07)  [EP] giảng liên xã  [ST] phát một chiều  [DT] lượt đúng xã/thôn · TT không tạo được
STT 83 (ONLX 08–09)  [EP] thôn kết nối + điểm danh  [DT] không cộng trùng lượt
STT 82 (ONKN)  [EP] nhập mã, chiếu tivi · điểm danh tại chỗ
               [EG] mã sai · bỏ trống   [DT] học viên thôn khác · lớp Trực tiếp (PENDING)
STT 96 (ONTG)  [EP] vào từ lịch · vào từ đường dẫn
               [CL] chat · giơ tay · camera/mic
               [DT] chưa ghi danh · buổi ngày mai   [EG] trước / sau giờ (ghi nhận mốc, không chấm, D-31; không BVA)
```

## Happy path

| STT | Vai trò | Case |
|---|---|---|
| 26 | BGĐ · cán bộ TT | ONTT_01 · ONTT_02 |
| 27 | Cán bộ TT | ONKH_01 |
| 28 | Cán bộ TT · BGĐ · học viên xem lại | ONGH_01 · ONGH_02 · ONGH_04 |
| 29 | BGĐ · cán bộ TT | ONLX_01 · ONLX_02 |
| 73 | Cán bộ Sở | ONLX_04 |
| 82 | Cán bộ thôn | ONKN_01 · ONKN_02 |
| 83 | Cán bộ thôn | ONLX_08 |
| 96 | Người dân | ONTG_01 · ONTG_02 |

## Phần trùng, chỉ viết phần khác

- Tạo lớp hình thức Trực tuyến / Kết hợp: đã phủ ở đợt 1 (LH_02, LH_03).
- STT 83 so với 82: mã lớp sai / trống không lặp lại; chỉ phủ liên xã và cách đếm lượt.
- STT 29 so với 26: công cụ trong phòng không lặp lại; chỉ phủ vai và phân công.
- STT 83 / 73: lượt đúng xã, thôn đặt ở ONLX_06.

## Chỗ hở

| Mã | Ảnh hưởng |
|---|---|
| Q-EL-01 | Thiếu tài khoản (nhất là xã thứ hai) → Blocked |
| Q-EL-12, Q-EL-37 | Màn và phân công lớp liên xã của Trung tâm |
| Q-EL-37 | Không xem được lượt / lịch bằng tài khoản Trung tâm |
| D-31 | Tài khoản người dân, lớp đã khóa không xóa được: giữ lại, ghi CLEANUP_FAILED |
| D-26 | Case dùng chung GV và điểm học của THON_A → chạy tuần tự |
| Q-EL-94, Q-EL-96, Q-EL-99, Q-EL-100, Q-EL-101 (vai trò được xem bản ghi), Q-EL-103 | Xem `questions_w4_20261223.md` |

## Not covered

- Giả lập mạng yếu / mất mạng, hiệu năng, số người tối đa trong phòng.
- Bảo mật token LiveKit (đổi API, IDOR): chưa sinh, chờ lane security.
- Xóa / tải bản ghi: spec không nêu.
- Bản mobile (STT 122, 123, 125, 136, 146, 148, 163): đợt 7.
- Tỉ lệ lớp trực tuyến, kết hợp (chỉ số 6): đợt 3.
- Ma trận control từng ô: chưa xem được form thật.
