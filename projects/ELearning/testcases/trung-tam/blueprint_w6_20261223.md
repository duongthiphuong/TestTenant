# Blueprint đợt 6 (phần a) — Web Trung tâm · 23/12/2026

Phạm vi: STT 1–11, 17, 18, 20, 21, 22, 24, 25, 30, 42–47. Tự duyệt theo QA Phuong.

## 1. Cây STT × nhánh kỹ thuật

### TT - Tổng quan và hồ sơ (TTHS)
- **STT 1 Tổng quan Trung tâm** — 5 case
  - [EP] TTHS_01 Happy path · TTHS_02 Happy path
  - [CROSS-A] TTHS_03 Cross-module
  - [DT] TTHS_04 Business rule
  - [AUTHZ] TTHS_05 Permission
- **STT 2 Hồ sơ Trung tâm** — 6 case
  - [EP] TTHS_06 Happy path · TTHS_07 Positive · TTHS_08 Positive
  - [EG] TTHS_09 Validation · TTHS_10 Validation
  - [CROSS-A] TTHS_11 Cross-module
- **STT 3 Cán bộ, giáo viên, cộng tác viên** — 4 case
  - [EP] TTHS_12 Happy path · TTHS_13 Positive
  - [CROSS-A] TTHS_14 Cross-module
  - [EG] TTHS_15 Validation
- **STT 4 Đơn vị phối hợp** — 4 case
  - [EP] TTHS_16 Happy path · TTHS_18 Positive
  - [ST] TTHS_17 State transition
  - [EG] TTHS_19 Validation
- **STT 5 Điểm học tập** — 5 case
  - [EP] TTHS_20 Happy path
  - [CROSS-A] TTHS_21 Cross-module
  - [DT] TTHS_22 Business rule
  - [ST] TTHS_23 State transition
  - [EG] TTHS_24 Validation (sức chứa -1; spec không có ngưỡng)
- **STT 6 Kinh phí hoạt động** — 4 case
  - [EP] TTHS_25 Happy path · TTHS_27 Positive
  - [DT] TTHS_26 Business rule
  - [EG] TTHS_28 Validation

### TT - Chương trình, kế hoạch (TTKH)
- **STT 7 Chương trình, chủ đề** — 4 case
  - [EP] TTKH_01 Happy path
  - [CROSS-A] TTKH_02 Cross-module
  - [ST] TTKH_03 State transition
  - [EG] TTKH_04 Validation
- **STT 8 Chương trình, kế hoạch mẫu của tỉnh** — 3 case
  - [CROSS-A] TTKH_05 Happy path · TTKH_06 Cross-module
  - [DT] TTKH_07 Business rule
- **STT 9 Kế hoạch năm, quý** — 6 case
  - [EP] TTKH_08 Happy path · TTKH_09 Positive
  - [ST] TTKH_10 State transition
  - [DT] TTKH_11 Business rule
  - [CROSS-A] TTKH_12 Cross-module
  - [AUTHZ] TTKH_13 Permission
- **STT 10 Chỉ tiêu lượt theo thôn** — 5 case
  - [EP] TTKH_14 Happy path
  - [CROSS-A] TTKH_15 Cross-module
  - [EG] TTKH_16 Validation (-1) · TTKH_21 Validation (1,5)
  - [DT] TTKH_17 Combination
- **STT 11 Mời giảng viên cấp tỉnh** — 3 case
  - [EP] TTKH_18 Happy path
  - [CROSS-A] TTKH_19 Cross-module
  - [EG] TTKH_20 Negative

### TT - Học viên và kết quả (TTKQ)
- **STT 17 Khảo sát nhu cầu học tập** — 4 case
  - [EP] TTKQ_01 Happy path
  - [CROSS-A] TTKQ_02 Cross-module
  - [EG] TTKQ_03 Negative · TTKQ_04 Validation
- **STT 18 Dữ liệu cá nhân học viên** — 5 case
  - [CROSS-A] TTKQ_05 Happy path
  - [EP] TTKQ_06 Positive · TTKQ_08 Positive
  - [ST] TTKQ_07 State transition
  - [EG] TTKQ_09 Negative
- **STT 20 Hình ảnh minh chứng buổi học** — 5 case
  - [EP] TTKQ_10 Happy path · TTKQ_11 Positive
  - [EG] TTKQ_12 Error handling · TTKQ_13 Validation
  - [CROSS-A] TTKQ_14 Cross-module
- **STT 21 Kiểm tra cuối khóa, kết quả học tập** — 5 case
  - [EP] TTKQ_15 Happy path · TTKQ_16 Happy path
  - [DT] TTKQ_17 Combination · TTKQ_18 Business rule
  - [CROSS-A] TTKQ_19 Cross-module
- **STT 22 Giấy chứng nhận điện tử** — 5 case
  - [EP] TTKQ_20 Happy path
  - [DT] TTKQ_21 Negative · TTKQ_24 Business rule
  - [CL] TTKQ_22 Output conformance
  - [CROSS-A] TTKQ_23 Cross-module
- **STT 24 Đánh giá của học viên** — 3 case
  - [CROSS-A] TTKQ_25 Happy path
  - [EP] TTKQ_26 Positive
  - [DT] TTKQ_27 Business rule
- **STT 25 Sổ lớp và sổ điểm danh** — 5 case
  - [CL] TTKQ_28 Happy path · TTKQ_29 Happy path · TTKQ_30 Output conformance
  - [CROSS-A] TTKQ_31 Cross-module
  - [EG] TTKQ_32 Error handling

### TT - Minh chứng, báo cáo (TTMC)
- **STT 42 Lập, xuất hồ sơ minh chứng 4-5-6** — 6 case
  - [CL] TTMC_01 Happy path · TTMC_02 Output conformance
  - [CROSS-A] TTMC_03 Cross-module
  - [ST] TTMC_04 State transition
  - [DT] TTMC_05 Business rule
  - [AUTHZ] TTMC_06 Permission
- **STT 43 Xác nhận hồ sơ chỉ số 2, 3** — 4 case
  - [ST] TTMC_07 Happy path · TTMC_08 State transition
  - [EG] TTMC_09 Validation
  - [AUTHZ] TTMC_10 Permission
- **STT 44 Thống kê, báo cáo hoạt động** — 8 case
  - [EP] TTMC_11 Happy path · TTMC_13 Positive
  - [DT] TTMC_12 Combination · TTMC_15 Business rule
  - [CL] TTMC_14, TTMC_22 (báo cáo định kỳ) Output conformance
  - [EP] TTMC_21 Positive (lọc chủ đề)
  - [EG] TTMC_16 Error handling
- **STT 45 Giải trình hậu kiểm** — 4 case
  - [ST] TTMC_17 Happy path · TTMC_20 State transition
  - [CROSS-A] TTMC_18 Cross-module
  - [EG] TTMC_19 Validation

### TT - Tự học và tiện ích (TTTI)
- **STT 30 Khóa tự học** — 5 case
  - [EP] TTTI_01 Happy path · TTTI_02 Happy path
  - [CROSS-A] TTTI_03 Cross-module
  - [ST] TTTI_04 State transition
  - [EG] TTTI_05 Validation
- **STT 46 Tìm kiếm** — 5 case
  - [EP] TTTI_06 Happy path · TTTI_07 Happy path
  - [AUTHZ] TTTI_08 Permission
  - [DT] TTTI_09 Combination
  - [EG] TTTI_10 Negative
- **STT 47 Hướng dẫn sử dụng** — 3 case
  - [EP] TTTI_11 Happy path · TTTI_12 Happy path
  - [DT] TTTI_13 Permission

## 2. Happy path

| STT | Case | Vai / nội dung |
|---|---|---|
| STT 1 Tổng quan Trung tâm | TTHS_01 | Giám đốc xem tổng quan đủ 4 khối số liệu của Trung tâm |
| STT 1 Tổng quan Trung tâm | TTHS_02 | Phó Giám đốc xem được tổng quan Trung tâm |
| STT 2 Hồ sơ Trung tâm | TTHS_06 | Lưu thông tin phần mềm và người quản trị của Trung tâm |
| STT 3 Cán bộ, giáo viên, cộng tác viên | TTHS_12 | Thêm giáo viên với lĩnh vực, đơn vị công tác, liên hệ |
| STT 4 Đơn vị phối hợp | TTHS_16 | Thêm đơn vị phối hợp và thấy trong danh sách |
| STT 5 Điểm học tập | TTHS_20 | Thêm điểm học thôn đủ địa chỉ, sức chứa, thiết bị, người phụ trách |
| STT 6 Kinh phí hoạt động | TTHS_25 | Ghi nguồn kinh phí và khoản chi của lớp kèm chứng từ |
| STT 7 Chương trình, chủ đề | TTKH_01 | Tạo chương trình, chủ đề theo lĩnh vực và chọn được khi tạo lớp |
| STT 8 Chương trình, kế hoạch mẫu của tỉnh | TTKH_05 | Lập kế hoạch từ kế hoạch mẫu Sở ban hành |
| STT 9 Kế hoạch năm, quý | TTKH_08 | Lập kế hoạch quý đủ thông tin và trình duyệt |
| STT 10 Chỉ tiêu lượt theo thôn | TTKH_14 | Giao chỉ tiêu lượt cho một thôn trong năm học |
| STT 11 Mời giảng viên cấp tỉnh | TTKH_18 | Xem danh sách và lịch giảng của giảng viên cấp tỉnh theo lĩnh vực |
| STT 17 Khảo sát nhu cầu học tập | TTKQ_01 | Tạo đợt khảo sát và mở cho người dân |
| STT 18 Dữ liệu cá nhân học viên | TTKQ_05 | Tiếp nhận và xử lý yêu cầu chỉnh sửa thông tin của học viên |
| STT 20 Hình ảnh minh chứng buổi học | TTKQ_10 | Cán bộ tải ảnh lớp học và bản chụp danh sách ký tên, gắn đúng buổi |
| STT 21 Kiểm tra cuối khóa, kết quả học tập | TTKQ_15 | Giám đốc tạo bài kiểm tra, đặt điều kiện hoàn thành |
| STT 21 Kiểm tra cuối khóa, kết quả học tập | TTKQ_16 | Cán bộ Trung tâm tạo bài kiểm tra và ghi nhận kết quả đầu ra |
| STT 22 Giấy chứng nhận điện tử | TTKQ_20 | Cấp giấy chứng nhận cho học viên đủ điều kiện |
| STT 24 Đánh giá của học viên | TTKQ_25 | Xem tổng hợp đánh giá của lớp với 2 phiếu |
| STT 25 Sổ lớp và sổ điểm danh | TTKQ_28 | Giám đốc lập và in sổ điểm danh khớp dữ liệu lớp |
| STT 25 Sổ lớp và sổ điểm danh | TTKQ_29 | Cán bộ Trung tâm in sổ theo dõi lớp học |
| STT 42 Lập, xuất hồ sơ minh chứng 4-5-6 | TTMC_01 | Lập và xuất Excel hồ sơ minh chứng chỉ số 4, 5, 6 |
| STT 43 Xác nhận hồ sơ chỉ số 2, 3 | TTMC_07 | Giám đốc xem và xác nhận hồ sơ chỉ số 2, 3 do UBND xã gửi |
| STT 44 Thống kê, báo cáo hoạt động | TTMC_11 | Báo cáo lọc theo chương trình đếm đúng 1 lớp, 1 lượt |
| STT 45 Giải trình hậu kiểm | TTMC_17 | Trung tâm nhận yêu cầu, gửi giải trình kèm tài liệu |
| STT 30 Khóa tự học | TTTI_01 | Giám đốc soạn khóa tự học đủ 4 loại bài |
| STT 30 Khóa tự học | TTTI_02 | Cán bộ Trung tâm soạn khóa tự học |
| STT 46 Tìm kiếm | TTTI_06 | Giám đốc tìm ra đủ lớp, học viên, giáo viên, tài liệu, tin theo từ khóa |
| STT 46 Tìm kiếm | TTTI_07 | Cán bộ Trung tâm tìm ra lớp được phân công |
| STT 47 Hướng dẫn sử dụng | TTTI_11 | Giám đốc xem video hướng dẫn theo vai trò |
| STT 47 Hướng dẫn sử dụng | TTTI_12 | Cán bộ Trung tâm xem video hướng dẫn theo vai trò |

## 3. Chỗ hở
- Tài khoản theo vai chưa đủ (Q-EL-01); `admin_dongkinh` không tải nhiều màn (Q-EL-37) → case liên quan Blocked.
- Smoke 21/12 không thấy menu cho STT 3 (cán bộ, giáo viên) và STT 11 (mời giảng) → không có màn thì Blocked, Spec mismatch.
- Dọn lớp đã khóa, tài khoản dân, hồ sơ đã gửi/xác nhận, kế hoạch đã duyệt chưa có đường chắc chắn → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED (D-31).
- STT 2, 10 sửa dữ liệu dùng chung: chép giá trị cũ, trả lại; không chạy song song với case đọc tổng quan / hồ sơ minh chứng.
- Câu của đợt (`questions_w6_20261223.md`) còn mở: Q-EL-119, Q-EL-120, Q-EL-121, Q-EL-122, Q-EL-123, Q-EL-125, Q-EL-126, Q-EL-127, Q-EL-129, Q-EL-130, Q-EL-131, Q-EL-133, Q-EL-136; case còn dùng thêm Q-EL-04, Q-EL-45, Q-EL-74. Phần còn lại đã chốt theo D-30, D-31 hoặc gộp.

- D-09 (1 thôn = 1 điểm học): case tạo điểm cần thôn trống, hết thôn trống → Blocked. Case dựng lớp dùng chung «Điểm học tập trung tâm» (D-15) và GV_A: chạy tuần tự, D-26 chặn trùng giờ.
- ID bổ sung sau review (TTKH_21, TTMC_21, TTMC_22) nối cuối sheet, không đánh lại ID. Tổng 116 case: TTHS 28 · TTKH 21 · TTKQ 32 · TTMC 22 · TTTI 13.

## 4. Phần trùng hành vi, chỉ viết phần khác
- STT 7: tạo lớp gắn chương trình đã phủ đợt 1 (STT 12); ở đây chỉ phủ danh mục, thống kê lượt, lưu trữ.
- STT 21/22/25: điểm danh, khóa lớp (STT 19, 23) đợt 1 đã phủ; ở đây chỉ dùng làm bước dựng.
- STT 42/43: phía UBND xã (STT 56, 57) chỉ đi qua như vai đối ứng.
- STT 8, 9, 11, 17, 18, 24, 45: phía Sở / xã / thôn / dân (STT 71, 49, 72, 79, 92, 89, 101, 66) chỉ đi qua như nguồn hoặc đích dữ liệu.

## 5. Not covered
- STT 44 tổng hợp số liệu «Cộng đồng học tập» cấp xã (chưa có mục số liệu; mẫu, kỳ báo cáo ghi nhận theo hệ thống, D-31); lọc theo độ tuổi ngoài TTMC_15 (spec không chia nhóm tuổi).
- Bản mobile (STT 109–129) và phân hệ khác: đợt khác.
- STT 17 thu ý kiến qua cuộc gọi / SMS; STT 18, 20 giới hạn dung lượng, số lượng tệp (spec không có ngưỡng).
- STT 30 tiếng dân tộc, giới hạn độ dài video; STT 46 tìm trong nội dung tài liệu OCR (STT 32).
- STT 42 kỳ tính của năm trước; kỳ vắt năm học (Q-EL-44).
- Performance, giả lập mạng, IDOR/đổi request API (chỉ khi gọi lane security).
