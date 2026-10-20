# Xử lý danh sách 50 mục HKG theo QA — 19/10/2026

Môi trường bằng chứng: https://hopkhonggiay.ddns.net · stag · kết quả nguồn 12–15/10; alias/commit/bundle tại từng nguồn trong BUNDLES.json. Đây là đối chiếu hồ sơ, chưa phải lượt chạy mới.

## confirm
- #4: HKG_PH_101
- #6: HKG_PH_98
- #7: HKG_LPH_72
- #8: HKG_LPH_91
- #38: HKG_KL_50, HKG_KL_53
- #42: HKG_TCH_13
- #43: HKG_TCH_16
- #44: HKG_LH_34
- #45: HKG_LH_45
- #46: HKG_LH_46

## qaPending
- #11: HKG_TSP_86
- #17: HKG_VDP_71
- #24: HKG_DHP_89
- #31: HKG_GME_66
- #37: HKG_KL_36

## accepted
- #9: HKG_TSP_59
- #25: HKG_TLC_08
- #28: HKG_TLT_71
- #48: HKG_KM_93
- #49: HKG_KM_95

## rerun
- #10: HKG_TSP_70
- #12: HKG_TSP_99
- #14: HKG_TSP_149
- #15: HKG_VDP_27, HKG_VDP_31, HKG_VDP_65, HKG_VDP_73, HKG_VDP_74, HKG_VDP_75, HKG_VDP_83, HKG_VDP_84
- #18: HKG_UQ_78
- #19: HKG_UQ_81
- #20: HKG_DHP_13
- #21: HKG_DHP_20
- #22: HKG_DHP_51, HKG_DHP_59, HKG_DHP_109, HKG_DHP_110, HKG_DHP_111
- #26: HKG_TLC_68
- #27: HKG_TLT_42
- #34: HKG_KL_15, HKG_KL_26
- #35: HKG_KL_21
- #40: HKG_TVT_24
- #47: HKG_PQ_17

## log
- #1: HKG_PH_41
- #2: HKG_KM_41
- #3: HKG_KM_24
- #5: HKG_PH_102
- #13: HKG_TSP_115
- #16: HKG_VDP_64
- #23: HKG_DHP_79, HKG_DHP_87, HKG_DHP_93
- #29: HKG_GME_23
- #32: HKG_GME_78
- #33: HKG_GME_90, HKG_GME_93
- #36: HKG_KL_28
- #39: HKG_TVT_23
- #41: HKG_TVT_27
- #50: HKG_KM_82, HKG_KM_87

## update
- #30: HKG_GME_64

## Điều chỉnh sau kiểm bằng chứng
- #13: Ảnh đã lưu đúng ND1, ND2, ND3. Không log.
- #29: Actual lặp do nối hai bộ đọc toast, chưa chứng minh toast lặp. Không log.
- #36: Chỉ log ô sửa không điền sẵn; không kết luận tạo bản ghi trùng.
- #39: Chỉ log thiếu phản hồi/thông báo chặn ở gốc, không log cấm tạo thư mục là lỗi.
- Popup Công bố kết quả: QA đã log #8383.

## ADO đã tạo và đọc lại
- #1: HKG_PH_41 → #8387
- #2: HKG_KM_41 → #8388
- #3: HKG_KM_24 → #8389
- #5: HKG_PH_102 → #8390
- #16: HKG_VDP_64 → #8391
- #23: HKG_DHP_79, HKG_DHP_87, HKG_DHP_93 → #8392
- #32: HKG_GME_78 → #8393
- #33: HKG_GME_90, HKG_GME_93 → #8394
- #36: HKG_KL_28 → #8395
- #39: HKG_TVT_23 → #8396
- #41: HKG_TVT_27 → #8397
- #50: HKG_KM_82, HKG_KM_87 → #8398
- #30: cập nhật #8350, GET xác minh.

## Testcase đã cập nhật sau nhóm chạy lại
- HKG_KM_93 · Khách mời · dòng 105
- HKG_KM_95 · Khách mời · dòng 107
- HKG_TSP_59 · Phiên họp - Tạo sửa · dòng 67
- HKG_TLC_08 · Tài liệu phiên - Chủ đề, duyệt · dòng 11
- HKG_TLT_71 · Tài liệu phiên - Tệp, nhóm · dòng 85
- Đã đọc lại workbook: K/L của cả năm case giữ nguyên.
- Quyết định: D-60, D-61, D-62, D-63.

## Hoàn tất phần đang dở ngày 20/10/2026
Xem [báo cáo đối soát](../qa50-resume-20261020/BATCH-REPORT.md), RERUN-RESULT.json và WORKBOOK-SYNC.json tại thư mục đó. Các số liệu lượt bị INVALIDATED không được dùng tổng hợp.
