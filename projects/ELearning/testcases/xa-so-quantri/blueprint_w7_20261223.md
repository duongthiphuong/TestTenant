# Blueprint đợt 7 (phần 6b) — UBND xã · Sở · Thôn · Người dân · Quản trị (tự duyệt 23/12)

**154 case · 31 STT · 12 sheet.** Nguồn: `tc-data/w7.mjs` · câu hỏi: `questions_w7_20261223.md`. Đã sửa theo `review_w7_20261223.md`. Chưa chạm hệ thật.

| Sheet | Prefix | Số case |
|---|---|---|
| UB - Điều hành | UBDH | 16 |
| UB - Chỉ số và hồ sơ | UBCS | 19 |
| UB - Báo cáo và thẩm định | UBBC | 12 |
| UB - Tài khoản và tiện ích | UBTI | 14 |
| Sở - Theo dõi điều hành | SOTD | 14 |
| Sở - Báo cáo và giảng viên | SOBC | 10 |
| Thôn - Điểm học và lịch | THLH | 13 |
| Thôn - Thông báo và tiện ích | THTI | 12 |
| Dân - Đề xuất và khảo sát | DNKS | 6 |
| QT - Đơn vị và tài khoản | QTDV | 14 |
| QT - Danh mục và kênh tin | QTCH | 12 |
| QT - Nhật ký và dữ liệu | QTDL | 12 |

## Cây STT × nhánh kỹ thuật

```
STT 48 Tổng quan hoạt động (xã) (4)
├─ [EP] UBDH_01, UBDH_02
├─ [CROSS] UBDH_03
├─ [AUTHZ] UBDH_04
STT 49 Duyệt kế hoạch năm, quý (6)
├─ [EP] UBDH_05
├─ [DT] UBDH_06
├─ [ST] UBDH_07
├─ [EG] UBDH_08
├─ [CROSS] UBDH_09
├─ [AUTHZ] UBDH_10
STT 50 Giao chỉ tiêu lượt theo thôn (6)
├─ [EP] UBDH_11
├─ [CROSS] UBDH_12, UBDH_15
├─ [BVA] UBDH_13
├─ [EG] UBDH_14
├─ [AUTHZ] UBDH_16
STT 54 Chỉ số 5 — tài liệu số hóa (4)
├─ [EP] UBCS_01, UBCS_02
├─ [CROSS] UBCS_03
├─ [DT] UBCS_04
STT 55 Chỉ số 6 — lớp trực tuyến, kết hợp (5)
├─ [EP] UBCS_05, UBCS_06, UBCS_07
├─ [EG] UBCS_08
├─ [DT] UBCS_09
STT 56 Lập, xuất hồ sơ minh chứng (5)
├─ [EP] UBCS_10, UBCS_11
├─ [ST] UBCS_12
├─ [EG] UBCS_13
├─ [AUTHZ] UBCS_14
STT 57 Xác nhận hồ sơ minh chứng (5)
├─ [EP] UBCS_15
├─ [ST] UBCS_16
├─ [AUTHZ] UBCS_17
├─ [DT] UBCS_18
├─ [EG] UBCS_19
STT 58 Thống kê, báo cáo hoạt động (7)
├─ [EP] UBBC_01, UBBC_02, UBBC_03, UBBC_04
├─ [CL] UBBC_05
├─ [EG] UBBC_06, UBBC_07
STT 59 Tài khoản đoàn thẩm định (xã cấp) (5)
├─ [EP] UBBC_08
├─ [AUTHZ] UBBC_09, UBBC_10
├─ [ST] UBBC_11
├─ [BVA] UBBC_12
STT 60 Tài khoản người dùng của xã (8)
├─ [EP] UBTI_01, UBTI_02
├─ [ST] UBTI_03, UBTI_04, UBTI_05
├─ [AUTHZ] UBTI_06, UBTI_07
├─ [EG] UBTI_08
STT 62 Tìm kiếm (xã) (3)
├─ [EP] UBTI_09
├─ [AUTHZ] UBTI_10
├─ [EG] UBTI_11
STT 63 Hướng dẫn và hỗ trợ kỹ thuật (xã) (3)
├─ [EP] UBTI_12, UBTI_13
├─ [EG] UBTI_14
STT 64 Tổng quan toàn tỉnh (5)
├─ [EP] SOTD_01
├─ [DT] SOTD_02, SOTD_03
├─ [CROSS] SOTD_04
├─ [AUTHZ] SOTD_05
STT 65 Theo dõi, nhắc việc xã chậm (5)
├─ [EP] SOTD_06, SOTD_07
├─ [AUTHZ] SOTD_08
├─ [ST] SOTD_09
├─ [EG] SOTD_10
STT 66 Hậu kiểm số liệu, minh chứng (4)
├─ [EP] SOTD_11, SOTD_12
├─ [ST] SOTD_13
├─ [AUTHZ] SOTD_14
STT 67 Tài khoản đoàn thẩm định (Sở cấp) (2)
├─ [EP] SOBC_01
├─ [AUTHZ] SOBC_02
STT 68 Tổng hợp, báo cáo toàn tỉnh (3)
├─ [EP] SOBC_03, SOBC_04
├─ [EG] SOBC_05
STT 72 Giảng viên dùng chung cấp tỉnh (5)
├─ [EP] SOBC_06, SOBC_07
├─ [ST] SOBC_08
├─ [DT] SOBC_09
├─ [AUTHZ] SOBC_10
STT 74 Điểm học tập của thôn (4)
├─ [EP] THLH_01
├─ [CROSS] THLH_02
├─ [BVA] THLH_03
├─ [AUTHZ] THLH_04
STT 75 Lịch học tại điểm thôn (4)
├─ [EP] THLH_05
├─ [DT] THLH_06
├─ [ST] THLH_07
├─ [AUTHZ] THLH_08
STT 81 Ảnh minh chứng buổi học (5)
├─ [EP] THLH_09, THLH_12
├─ [CROSS] THLH_10
├─ [EG] THLH_11
├─ [AUTHZ] THLH_13
STT 84 Thông báo, nhắc lịch của thôn (7)
├─ [EP] THTI_01, THTI_02, THTI_04, THTI_05
├─ [AUTHZ] THTI_03
├─ [EG] THTI_06
├─ [CROSS] THTI_07
STT 85 Tìm kiếm (thôn) (3)
├─ [EP] THTI_08
├─ [AUTHZ] THTI_09, THTI_10
STT 86 Hướng dẫn và hỗ trợ (thôn) (2)
├─ [EP] THTI_11, THTI_12
STT 92 Đề xuất nhu cầu, khảo sát (6)
├─ [EP] DNKS_01, DNKS_02
├─ [EG] DNKS_03, DNKS_04
├─ [ST] DNKS_05
├─ [AUTHZ] DNKS_06
STT 102 Xã, Trung tâm, tài khoản quản trị (7)
├─ [EP] QTDV_01, QTDV_02
├─ [ST] QTDV_03, QTDV_06
├─ [EG] QTDV_04, QTDV_05
├─ [AUTHZ] QTDV_07
STT 103 Người dùng, phân quyền (7)
├─ [EP] QTDV_08
├─ [ST] QTDV_09
├─ [DT] QTDV_10, QTDV_11
├─ [AUTHZ] QTDV_12, QTDV_13
├─ [EG] QTDV_14
STT 104 Danh mục, biểu mẫu (6)
├─ [EP] QTCH_01, QTCH_05
├─ [CROSS] QTCH_02
├─ [ST] QTCH_03
├─ [EG] QTCH_04
├─ [AUTHZ] QTCH_06
STT 106 Kênh gửi tin nhắn (6)
├─ [EP] QTCH_07, QTCH_08
├─ [BVA] QTCH_09
├─ [EG] QTCH_10
├─ [CROSS] QTCH_11
├─ [AUTHZ] QTCH_12
STT 107 Nhật ký, sao lưu, kết xuất (7)
├─ [EP] QTDL_01, QTDL_04
├─ [DT] QTDL_02
├─ [AUTHZ] QTDL_03, QTDL_07
├─ [EG] QTDL_05
├─ [ST] QTDL_06
STT 108 Bảo vệ dữ liệu cá nhân (5)
├─ [EP] QTDL_08, QTDL_10
├─ [ST] QTDL_09, QTDL_11
├─ [AUTHZ] QTDL_12
```

## Bảng happy path

| STT | Case | Vai / nội dung |
|---|---|---|
| 48 | UBDH_01 | Cán bộ xã xem tổng quan Trung tâm của xã mình |
| 48 | UBDH_02 | Lãnh đạo xã xem tổng quan của xã mình |
| 49 | UBDH_05 | Lãnh đạo xã duyệt kế hoạch quý Trung tâm trình |
| 50 | UBDH_11 | Cán bộ xã giao chỉ tiêu lượt cho từng thôn |
| 54 | UBCS_01 | Cán bộ xã xem danh mục tài liệu và tỉ lệ số hóa của Trung tâm |
| 54 | UBCS_02 | Lãnh đạo xã xem được chỉ số 5 |
| 55 | UBCS_05 | Cán bộ xã xem danh sách lớp trực tuyến, kết hợp trong năm |
| 55 | UBCS_06 | Lãnh đạo xã xem được danh sách chỉ số 6 |
| 56 | UBCS_10 | Lập hồ sơ chỉ số 1, 2, 3 và xuất Excel |
| 57 | UBCS_15 | Lãnh đạo xã xác nhận hồ sơ chỉ số 4, 5, 6 |
| 58 | UBBC_01 | Lọc báo cáo theo chương trình, thôn, giới tính, độ tuổi, hình thức, tháng |
| 58 | UBBC_02 | Lãnh đạo xã xem báo cáo của xã |
| 59 | UBBC_08 | Cấp tài khoản thẩm định và đăng nhập tra cứu được |
| 60 | UBTI_01 | Tạo tài khoản cán bộ Trung tâm, dùng được không cần tỉnh duyệt |
| 62 | UBTI_09 | Tìm lớp, học viên, giáo viên theo từ khóa có dấu và tiêu chí lọc |
| 63 | UBTI_12 | Cán bộ xã xem được video hướng dẫn của vai trò mình |
| 63 | UBTI_13 | Gửi yêu cầu hỗ trợ và theo dõi trạng thái |
| 64 | SOTD_01 | Cán bộ Sở xem tổng quan toàn tỉnh |
| 65 | SOTD_06 | Xã mới chưa nhập số liệu năm gốc và chưa mở lớp nằm trong danh sách chậm |
| 65 | SOTD_07 | Gửi nhắc việc và xã nhận được |
| 66 | SOTD_11 | Chỉ định một lớp để hậu kiểm và xem đủ minh chứng |
| 67 | SOBC_01 | Sở cấp tài khoản thẩm định cho một xã và tra cứu được |
| 68 | SOBC_03 | Tổng hợp theo kỳ, so sánh giữa các xã và khu vực |
| 72 | SOBC_06 | Thêm giảng viên tỉnh và thấy ở danh sách mời của Trung tâm |
| 74 | THLH_01 | Cập nhật địa chỉ, sức chứa, thiết bị, người phụ trách điểm học của thôn |
| 75 | THLH_05 | Cán bộ thôn lập buổi mới cho lớp tại điểm mình |
| 81 | THLH_09 | Tải ảnh lớp học và bản chụp danh sách ký tên, tự gắn thời gian, vị trí, buổi |
| 84 | THTI_01 | Gửi thông báo trong ứng dụng tới người dân thôn mình |
| 85 | THTI_08 | Cán bộ thôn tìm được lớp và học viên theo từ khóa, gồm học viên thôn khác |
| 86 | THTI_11 | Cán bộ thôn xem video hướng dẫn đúng vai trò |
| 86 | THTI_12 | Cán bộ thôn gửi và theo dõi yêu cầu hỗ trợ của mình |
| 92 | DNKS_01 | Người dân đề xuất chủ đề muốn học |
| 92 | DNKS_02 | Người dân trả lời phiếu khảo sát Trung tâm gửi |
| 102 | QTDV_01 | Khởi tạo xã, Trung tâm và cấp tài khoản quản trị |
| 103 | QTDV_08 | Tạo, cập nhật tài khoản và phân quyền theo ba cấp |
| 104 | QTCH_01 | Thêm lĩnh vực, loại tài liệu và thấy ở màn sử dụng |
| 106 | QTCH_07 | Thiết lập kênh cho từng loại tin và kết nối tài khoản gửi |
| 107 | QTDL_01 | Tra cứu nhật ký thêm, sửa, xóa có người thực hiện và thời gian |
| 108 | QTDL_08 | Tra cứu ghi nhận đồng ý của học viên |

## Trùng hành vi — chỉ viết phần khác

| STT | Đã phủ ở | Đợt này chỉ viết |
|---|---|---|
| 48 | STT 1 (tổng quan Trung tâm) | vai xã, phạm vi xã, số liệu chảy lên |
| 50 | STT 10 | vai xã, quan hệ với chỉ tiêu Trung tâm |
| 67 | STT 59 | Sở cấp, giới hạn xã được thẩm định (hết hạn, hạn quá khứ: UBBC) |
| 75 | STT 13, LIC_09/LIC_10 đợt 1 (sửa + duyệt / không duyệt) | thôn lập buổi, trùng lịch, thông báo, phạm vi thôn |
| 86 | STT 63 | vai thôn, yêu cầu của riêng mình |
| 103 | STT 60 | cấp tỉnh, kiêm nhiệm, phạm vi dữ liệu |

## Chỗ hở

- Q-EL-01: thiếu tài khoản XA_A, LDXA_A, SO_A, QTHT_A, THON_A → chạy là Blocked.
- Q-EL-37: số liệu và màn Trung tâm chưa xem được trên môi trường thử.
- Còn mở: Q-EL-38, Q-EL-73, Q-EL-74, Q-EL-121, Q-EL-122, Q-EL-123, Q-EL-136, Q-EL-141, Q-EL-142, Q-EL-143, Q-EL-146, Q-EL-147, Q-EL-151, Q-EL-153, Q-EL-154, Q-EL-156, Q-EL-157. Phần còn lại đã chốt theo D-29, D-30, D-31 (dọn dữ liệu không xóa được: giữ tiền tố, ghi CLEANUP_FAILED).
- Chốt an toàn — thiếu điều kiện thì Blocked, không làm liều: xã/kỳ kiểm thử cho hồ sơ xác nhận (Q-EL-156); người nhận tin chỉ là số thử; cấu hình kênh cấp tỉnh cần khung giờ riêng (Q-EL-157); xã thứ hai có đủ tài khoản; khôi phục chỉ ở môi trường riêng; sáp nhập chỉ trên đơn vị do case tạo; danh mục/mẫu chỉ sửa, xóa mục của case.
- Nhãn, trạng thái, trường form chưa quan sát trên hệ: case ghi nhận nguyên văn, chưa chấm.
- Chưa có ma trận control từng ô (chưa có form thật).

## Not covered

- STT 61 (danh mục thôn và mẫu biểu của xã): không thuộc STT được giao.
- Gửi thật SMS / Zalo OA / Tammi OA tới máy người nhận và phát trên loa: ngoài hệ thống, chỉ kiểm trạng thái, thống kê, tệp.
- Lịch gửi / thu chi phí tin theo hóa đơn nhà mạng.
- Khôi phục dữ liệu trên UAT dùng chung (case có, chỉ chạy ở môi trường riêng).
- Performance, giả lập mạng, gọi hàm nội bộ; bản mobile (đợt mobile).
