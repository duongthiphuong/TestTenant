# Blueprint đợt 2 — Người học (hồ sơ, thẻ QR, thôn, người dân)

Tự duyệt theo QA Phuong 23/12. Chưa chạm hệ thật.
Căn cứ: `danh-muc-chuc-nang.md` STT 14, 15, 76–80, 87–89, 93–95, và «quét thẻ học viên» của STT 19 · `decisions.md` D-11…D-28 · Q-EL-11 (phần đã trả lời 23/12).

**Tổng: 85 case** · P0 31 · P1 38 · P2 15 · P3 1 (sau review `review_w2_20261223.md`).

## Cây STT × nhánh

| Sheet (prefix) | STT | Nhánh kỹ thuật | Case |
|---|---|---|---|
| Hồ sơ học viên (HVHS) | 14 | EP tạo/sửa · DT trùng CCCD/SĐT · ST gộp · EP nhập Excel · EG/BVA trường, tuổi CCCD (13 / 14 / 15) | 17 |
| Thôn - Hồ sơ học viên (HVHST) | 76 | EP tạo, nhập tệp · DT phạm vi thôn · ST trùng chuyển Trung tâm | 6 |
| Thẻ QR học viên (HVTHE) | 15, 77 | EP cấp/in/quét đăng ký · DT phạm vi thôn · ST cấp lại | 7 |
| Điểm danh quét thẻ (HVDDT) | 19 (hoãn đợt 1) | EP quét · EG quét lại, chưa ghi danh, mã lạ | 4 |
| Thôn - Đăng ký hộ (HVDKH) | 78 | EP quét thẻ · ST kết quả · BVA danh sách chờ · DT phạm vi | 4 |
| Thôn - Nhập khảo sát (HVKS) | 79 | EP nhập, tổng hợp · DT phạm vi · EG nhập hai lần | 5 |
| Thôn - Điểm danh (HVDDTH) | 80 | EP tick / QR / thẻ · DT phạm vi điểm học, lượt · ST sau khóa | 6 |
| Dân - Tài khoản (HVTK) | 87 | EP đăng ký, đăng nhập · EG số điện thoại · DT quyền · liên kết hồ sơ | 8 |
| Dân - Chữ lớn (HVCL) | 88 | EP · ST bật/tắt/giữ · màn hẹp | 4 |
| Dân - Dữ liệu cá nhân (HVDL) | 89 | EP đồng ý, yêu cầu · ST kết quả · DT cách ly · IDOR (lane security) | 8 |
| Dân - Đăng ký lớp (HVDK) | 93 | EP QR nhà văn hóa · ST theo dõi/hủy · EG chưa công bố | 6 |
| Dân - Lịch học (HVLH) | 94 | EP lịch, nhắc lịch · DT cách ly · ST sau hủy | 5 |
| Dân - Điểm danh QR (HVQR) | 95 | EP lớp kết hợp · ST chưa đăng nhập, danh sách chờ, đúng buổi, buổi đã kết thúc | 5 |

## Bảng happy path

| STT | Vai trò có case thành công |
|---|---|
| 14 | BGD_A, CB_A (D-24) |
| 15 | BGD_A |
| 19 quét thẻ | CB_A |
| 76–80 | THON_A |
| 87–89, 93–95 | Người dân |

## Phần trùng đã phủ ở đợt 1 (chỉ viết phần khác)

| STT | Đã có ở đợt 1 | Đợt 2 viết thêm |
|---|---|---|
| 19 | DD_01–16 (tick, QR, trạng thái, lượt) | Quét thẻ |
| 78 | GD_02 (nhập hộ), GD_08 (chặn trùng) | Quét thẻ, theo dõi kết quả, danh sách chờ, phạm vi thôn |
| 80 | DD_01–03 ở Trung tâm | Vai thôn, phạm vi điểm học |
| 93 | GD_01, 07, 10, 12 | QR nhà văn hóa, trạng thái chờ, hủy khi chờ / đã điểm danh, lớp chưa công bố |
| 94 | LIC_02 (đổi giờ, thông báo) | Xem lịch, cách ly, sau hủy, nhắc trước buổi |
| 95 | DD_03, 15, 16 | Lớp kết hợp, chưa đăng nhập, danh sách chờ, đúng buổi, buổi đã kết thúc |

## Chỗ hở

| Mã | Ảnh hưởng |
|---|---|
| Q-EL-01, Q-EL-37 | Thiếu tài khoản / màn (kể cả vế số lượt): chạy là Blocked |
| Q-EL-11 | Ai xem CCCD đầy đủ, hồ sơ thiếu CCCD: chưa sinh case |
| Q-EL-61 | Case sĩ số Blocked nếu chỉ có «số lượng dự kiến» |
| D-31 | Tài khoản người dân, lớp đã khóa không xóa được: giữ lại, ghi CLEANUP_FAILED |
| Q-EL-45, Q-EL-67, Q-EL-68, Q-EL-73, Q-EL-74, Q-EL-77 | `questions_w2_20261223.md` |

## Not covered

- Mã xác thực sai, hết hạn, gửi lại: expected đã chốt (D-29); môi trường test bypass OTP (D-11) nên Not test, chưa sinh case.
- Gửi nhắc lịch qua SMS, Zalo OA, Tammi OA: không dùng số / tài khoản thật.
- «Điện thoại cấu hình thấp» (STT 88): đo hiệu năng, ngoài phạm vi test tay.
- Ma trận theo từng control và GRID cho danh sách hồ sơ: chưa xem được form thật (Q-EL-37), bổ sung sau.
- Hoàn tác gộp hồ sơ; hồ sơ thành viên hộ dùng chung máy (STT 155, mobile).
