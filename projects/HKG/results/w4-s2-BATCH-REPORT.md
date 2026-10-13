# Báo cáo kiểm thử — HKG wave 4 · Tài liệu phiên - Tệp, nhóm · P1–P3 (phần đã chạy)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · bundle `app-DGInWKRp.js` · alias admin_A (+ thanh_vien / thu_ky / ho_tro / nguoi_uy_quyen khi xem theo vai)
- Ngày chạy 12/10/2026 · lượt: `w4-s2-2026-10-12T14-32-02`, `w4-s2-2026-10-12T14-35-46`, `w4-s2-2026-10-12T14-56-17`, `w4-s2-2026-10-12T15-03-04`, `w4-s2-2026-10-12T15-07-26`, `w4-s2-2026-10-12T15-14-34`, `w4-s2-2026-10-12T15-20-18`, `w4-s2-2026-10-12T15-22-20`, `w4-s2-2026-10-12T15-24-15`, `w4-s2-2026-10-12T15-26-32`, `w4-s2-2026-10-12T15-34-00`
- Cổng dụng cụ đo: selftest 29/29 · Cổng môi trường: đạt
- Cách lấy số: kết quả MỚI NHẤT của từng case; lượt đầu bị lỗi dụng cụ đã sửa thì bị ghi đè.

## Tổng quan (65 case)
- PASS: 49
- OBSERVED: 6
- BLOCKED (SPEC): 7
- BLOCKED (TOOL): 1
- FAIL: 2

## Giới hạn của phép đo này
- Lane Security chưa được gọi tên → không chạy case Security.
- Mọi ngưỡng ⚠0 (MAX_*) chưa chốt → BLOCKED(SPEC), không tự đặt số (K-01).
- Tệp mp4/mp3/mov là dữ liệu tổng hợp tối thiểu (không có ffmpeg) — chỉ kiểm nhận/chặn theo đuôi.
- Telex/IME và hộp thoại native của trình duyệt không mô phỏng được trong headless.
- Case chưa viết: xem mục «Chưa chạy» dưới.

## FAIL tiềm năng (chưa phải bug — QA xác nhận trước khi log, H-02)
- **TLT_42** (P1): ✓ Chọn Truy cập = Thành viên · ✓ Lưu (Lưu tài liệu thành công | Lưu tài liệu thành công | Cập nhật phiên họp thành công) · ✓ thanh_vien thấy TL1 (được truy cập) (iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Quản lý phiếu Thư viện tài liệu Tải ) · ✓ ho_tro thấy TL2 công khai (iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Q — ghi nhận: truy cập TL1: QA-AUTOTEST Thành viên · API sau lưu: [{"ten":" TL1.pdf","isPublic":true,"hasVisitors":["accessExpirationDate=null"]},{"ten":" TL2.pdf","isPublic":false,"hasVisitors":["accessExpirationD
  - Nhãn: Potential Failure — phân loại qua analyze-failure; KHÔNG log bug (H-02)
- **TLT_61** (P1): ✗ Lưu được, giữ đủ 256 (API dài 0; Lưu nhóm tài liệu thành công | Cập nhật phiên họp thất bại: Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!) — ghi nhận: toast: Lưu nhóm tài liệu thành công
  - Nhãn: Potential Failure — phân loại qua analyze-failure; KHÔNG log bug (H-02)

## BLOCKED
- **TLT_17** (P1-P2): Ngưỡng [MAX_SIZE] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)
- **TLT_18** (P1-P2): Ngưỡng [MAX_SIZE] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)
- **TLT_19** (P1-P2): Ngưỡng [MAX_SIZE] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)
- **TLT_21** (P1-P2): Ngưỡng [MAX_FILES] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)
- **TLT_22** (P1-P2): Ngưỡng [MAX_FILES] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)
- **TLT_23** (P1-P2): Ngưỡng [MAX_TOTAL_SIZE] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)
- **TLT_37** (P2): lỗi: TOOL: không thêm được người vào ô truy cập của chủ đề (chọn trong dropdown không tạo thẻ — cùng hạn chế với TLC_68); không chấm để tránh PASS rỗng
- **TLT_41** (P1-P2): Ngưỡng [MAX_LEN tên tài liệu] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)

## OBSERVED (spec chưa chốt — chỉ ghi nhận, không chấm)
- **TLT_09** (P2): không có vế nào chấm được — ghi nhận: TL QA.txt: nhận (toast «») · TL QA.mp3: nhận (toast «») · TL QA.mov: nhận (toast «») · TL QA.webp: nhận (toast «») · TL QA.svg: nhận (toast «»)
- **TLT_31** (P3): không có vế nào chấm được — ghi nhận: emoji: nhận; toast · Lưu: Cập nhật phiên họp thành công; API tên «📄 tai-lieu.pdf»
- **TLT_39** (P3): không có vế nào chấm được — ghi nhận: Thêm tài liệu: Esc → đóng · Sửa tài liệu: Esc → đóng · Nhóm tài liệu: Esc → đóng
- **TLT_49** (P1): không có vế nào chấm được — ghi nhận: hạn = hôm nay: ô bị vô hiệu (spec TLPH_95 chỉ > ngày phiên — ghi nhận)
- **TLT_56** (P2): không có vế nào chấm được — ghi nhận: nhóm có tên, không file → Lưu: toast «Lưu nhóm tài liệu thành công» Lưu nhóm tài liệu thành công; popup đã đóng (Q-HKG-144, D-33 R-23)
- **TLT_64** (P3): không có vế nào chấm được — ghi nhận: nhóm 1 cùng tên: toast «Lưu nhóm tài liệu thành công» · nhóm 2 cùng tên: toast «Lưu nhóm tài liệu thành công» · Lưu: Cập nhật phiên họp thành công; API: 2 nhóm (cho phép hay chặn trùng — chưa chốt)

## CHƯA KẾT LUẬN (lỗi dụng cụ đã xác định)
- (không có)

## PASS
TLT_02 · TLT_03 · TLT_04 · TLT_05 · TLT_06 · TLT_07 · TLT_08 · TLT_13 · TLT_15 · TLT_16 · TLT_20 · TLT_24 · TLT_25 · TLT_26 · TLT_27 · TLT_28 · TLT_29 · TLT_30 · TLT_36 · TLT_38 · TLT_40 · TLT_43 · TLT_46 · TLT_47 · TLT_48 · TLT_51 · TLT_53 · TLT_54 · TLT_55 · TLT_57 · TLT_58 · TLT_59 · TLT_60 · TLT_62 · TLT_66 · TLT_74 · TLT_77 · TLT_78 · TLT_79 · TLT_80 · TLT_81 · TLT_82 · TLT_84 · TLT_100 · TLT_101 · TLT_104 · TLT_105 · TLT_106 · TLT_107

## Dọn dẹp
Mỗi case dựng và xóa phiên theo id, đọc lại 0 (D-01/D-02); quét theo tiền tố `QA-AUTOTEST` + mã case sau mỗi đợt: 0 dòng.
