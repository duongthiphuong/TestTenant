# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T07:35:50.701Z → 2026-10-21T07:42:26.501Z

- Run ID: 202610211435 | Môi trường: stag
- Tiến độ: 8 case · PASS 4 · FAIL 1 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 906f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên 906f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2ui 202610211435 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2ui 202610211435 Phòng» · phòng QA-AUTOTEST SDC_P2no 202610211435 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no 202610211435 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202610211435 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211435 Phòng»

## FAIL
### HKG_SDC_15 — Chính tả nhãn vai trò «Thư ký» trong popup
- Priority: P2 · nhãn: Potential Failure — chính tả (Application Bug / Requirement Unclear theo Q-HKG-223)
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; thẻ «QT QA-AUTOTEST Thư ký Email: <email> Thư kí»; nhãn vai trò = «Thư kí» (kỳ vọng «Thư ký» như form phiên; TC: «Thư kí» → Failed D-29; chờ Q-HKG-223 nếu nghiệp vụ chốt «Thư kí» là chuẩn).
- Bằng chứng: evidence/HKG_SDC_15/HKG_SDC_15__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

## BLOCKED
### HKG_SDC_05 — ho_tro chỉ xem sơ đồ trong phòng, không có nút sắp xếp
- Priority: P2 · blockedCause: ENV
- Thực tế: ho_tro không vào được phòng (L-02). ho_tro: URL «/admin/meetings/scheduler?meetingId=946f243a-9b1e-b24f-0b5e-85684c4696df»; màn hình: «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST Hỗ trợ<email> 99+ Quản lý lịch cá nhân Theo dõi và quản lý các cuộc họp cá nhân »
- Dọn: phiên 946f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_06 — Khách mời chỉ xem sơ đồ — cần tài khoản khách mời đăng nhập được
- Priority: P2 · blockedCause: ACCOUNT
- Thực tế: Chưa có tài khoản khách mời đăng nhập được (Q-HKG-01) — Blocked ngay, không tạo dữ liệu. Không bịa tài khoản.

### HKG_SDC_10 — Tài khoản chỉ có quyền Quản lý phòng họp: vào được Phòng họp, không có lối vào sơ đồ của phiên
- Priority: P2 · blockedCause: ACCOUNT
- Thực tế: Chưa có tài khoản chỉ có quyền Quản lý phòng họp (Q-HKG-167 đã đóng theo R-34 nhưng tài khoản chia quyền lẻ vẫn chưa có trong account.md). Blocked ACCOUNT, không tạo dữ liệu.

## PASS
### HKG_SDC_13 — Tab Sơ đồ chưa chọn: chỉ có nút «Chọn sơ đồ phòng họp»
- Priority: P2
- Thực tế: Nút «Chọn sơ đồ phòng họp» = 1; canvas/ảnh = 0; có danh sách người = false; chữ tab: «Sơ đồ chỗ ngồi Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4 Chưa có sơ đồ nào được chọn Chọn sơ đồ phòng họp Lưu Hủy phiên họp Đóng».
- Bằng chứng: evidence/HKG_SDC_13/HKG_SDC_13__tab-so-do.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_16 — Tiêu đề popup + control đổi bố cục (ghi nhận)
- Priority: P3
- Thực tế: Tiêu đề = «Sắp xếp chỗ ngồi Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4 C» (spec SĐCN-TD_4: «Sơ đồ chỗ ngồi» + tên phiên — Spec mismatch, không kết luận bug); control có title/aria: [Đóng | close | right | plus | close-circle | search | multiselect |  QA-AUTOTEST Chủ trì |  QA-AUTOTEST Thư ký |  QA-AUTOTEST Thành viên |  QA-AUTOTEST Hỗ trợ | minus] (ghi nhận «2 chế độ bố cục», chưa chấm); 5xx = 0.
- Bằng chứng: evidence/HKG_SDC_16/HKG_SDC_16__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_21 — Mặc định popup «Chọn sơ đồ phòng họp» khi phòng có ảnh
- Priority: P2
- Thực tế: Drawer: «Chọn sơ đồ phòng họp Quản lý phòng họp Xác nhận»; ảnh (checkbox) = 1; đã chọn = 0; «Quản lý phòng họp» = 1; «Xác nhận» = 1; nút đóng X = 1.
- Bằng chứng: evidence/HKG_SDC_21/HKG_SDC_21__drawer.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_22 — Chọn ảnh rồi bấm X popup chọn sơ đồ → không áp sơ đồ
- Priority: P2
- Thực tế: Ảnh đã tick = true; sau bấm X: «Chưa có sơ đồ nào được chọn» = true; thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4».
- Bằng chứng: evidence/HKG_SDC_22/HKG_SDC_22__da-chon.png · evidence/HKG_SDC_22/HKG_SDC_22__sau-dong.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt
