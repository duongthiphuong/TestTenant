// Helper riêng sheet «Trang chủ» (TCH). Không phải file case — tch.js chứa case.
// Nhãn Observed: menu trái (results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §6, survey-wave5-…/BAO-CAO-KHAO-SAT.md §1.1).
// Thẻ phiên ở Trang chủ → màn chờ: IMPACT-iMeeting-20261006.md §5.1 (ghi chép QA, không phải báo cáo khảo sát → không gắn Observed).
// Chuông thông báo, khối nội dung khác của Trang chủ, menu người dùng, hành vi «Tải ứng dụng» CHƯA quan sát → mọi nhãn kèm câu dự phòng (R-75).
const W = require('./_w7');
const { BASE, DN_ADMIN, PRE_CB, TD_MOI, TIEU, TAOP, GUIDUYET, CONGBO, CB, MO_PHIEN, DON_PHIEN, NHAN_KHAC, PHIEN_XOA } = W;

const H = ' Phiên';
const PH = (m, hau = H) => TIEU(m, hau);
const TC = 'menu trái «Trang chủ» (URL `/admin`)';
const P = [DN_ADMIN, '- ' + MO_PHIEN, PRE_CB];
const KHONG_TAO = 'Không tạo dữ liệu (case chỉ mở màn / đọc menu)';
const TD = (m, them = '') => TD_MOI + ' · phiên ' + PH(m) + ' Công bố, ngày mai 09:00–11:00, Địa điểm «Phòng họp Hội đồng Nhân dân (Phòng 202)», Chủ trì chu_tri, tắt «Gửi Email»' + them;

// Dựng phiên Công bố (admin tạo → Gửi Duyệt → quan_ly Công bố — PRE_CB). Đủ thành phần: chu_tri, thu_ky, thanh_vien, ho_tro
const DUNG = (m, hau = H) => 'Dựng phiên Công bố: ' + MO_PHIEN + ' → ' + CB(m, '', hau).join(' → ');
// Dựng đủ như DUNG nhưng KHÔNG chọn Người tham gia (vẫn có Chủ trì chu_tri, Thư ký, Người hỗ trợ) — thanh_vien là người không thuộc phiên (W7 Jordan #2)
const DUNG_CT = (m, hau = H) => DUNG(m, hau).replace('Dựng phiên Công bố:', 'Dựng phiên Công bố không có Người tham gia (Chủ trì chu_tri, Thư ký, Hỗ trợ; không có thanh_vien):').replace(', Người tham gia = «QA-AUTOTEST Thành viên»', '');
// Phiên thứ hai cùng ngày nhưng khung 14:00–16:00 để không đụng chặn trùng phòng (Q-HKG-101; W7 Jordan #1)
const DUNG_CHIEU = (m, hau = H) => DUNG(m, hau).replace('ngày mai 09:00', 'ngày mai 14:00').replace('ngày mai 11:00', 'ngày mai 16:00');
const PRE_CHIEU = '- Phòng «Phòng họp Hội đồng Nhân dân (Phòng 202)» trống khung 14:00–16:00 ngày mai (phiên thứ hai dựng khung này để không đụng Q-HKG-101). Phòng bận → chọn phòng khác có sẵn trong danh sách Địa điểm, chép tên thật vào evidence';
const OK_CB = (m, hau = H) => 'Phiên ' + PH(m, hau) + ' ở «Công bố» trên lưới Phiên họp của `admin_A`';

// Mở Trang chủ bằng tài khoản khác ở cửa sổ chính / cửa sổ ẩn danh
const VAO_TC = (ai) => 'Đăng xuất, đăng nhập `' + ai + '` tại ' + BASE + '/auth/login → nếu chưa ở Trang chủ thì bấm ' + TC;
const CS2 = (ai) => 'Mở cửa sổ ẩn danh (cửa sổ 2), đăng nhập `' + ai + '` tại ' + BASE + '/auth/login → nếu chưa ở Trang chủ thì bấm ' + TC;
const PRE_CS2 = '- Có cửa sổ ẩn danh (cửa sổ 2) cho tài khoản nhận thông báo đăng nhập song song; cửa sổ chính giữ `admin_A` dựng phiên (bước Công bố tự đổi sang `quan_ly` rồi về `admin_A`)';
const THE = (m, hau = H) => 'thẻ phiên ' + PH(m, hau);
const OK_THE = (m, hau = H) => 'Có ' + THE(m, hau) + ' ở Trang chủ (IMPACT §5.1). Không thấy ở khối nào → Failed, chép mọi khối đang có (cùng nguyên nhân HKG_VDP_09 thì ghi «xem VDP_09», không log riêng)';

// Chuông (chưa quan sát)
const CHUONG = 'icon chuông «Thông báo» ở header (có kèm huy hiệu số nguyên — [Observed KS 2026-10-09] mọi alias; nội dung danh sách khi mở chưa quan sát: ' + NHAN_KHAC + ')';
const DOC_SO = (ai, n) => 'Ở cửa sổ của `' + ai + '` đọc ' + CHUONG + ' → ghi số trên huy hiệu = ' + n + ' (không có huy hiệu → ' + n + ' = 0, chép lại); chép N0 thực đo vào evidence (khảo sát 2026-10-09 N0 ≠ 0: chu_tri 63, thanh_vien 63, ho_tro 50, thu_ky 53, quan_ly 11, nguoi_duyet_tl 6, nguoi_uy_quyen 5, admin_A «99+»)';
const F5_SO = (ai, n) => 'Ở cửa sổ của `' + ai + '` nhấn F5 → đọc lại số trên huy hiệu chuông = ' + n;
const MO_CHUONG = (ai) => 'Ở cửa sổ của `' + ai + '` bấm icon chuông → danh sách thông báo mở';
const TB = (m, hau = H) => 'thông báo nhắc tiêu đề ' + PH(m, hau);
const PRE_CHUONG = '- Chuông (có, [Observed KS 2026-10-09]) và danh sách thông báo xác định theo HKG_TCH_17 (đọc số) và HKG_TCH_18 (mở danh sách) — nội dung danh sách chưa quan sát. HKG_TCH_17 / HKG_TCH_18 Blocked vì không đo được số chuông hoặc không có thông báo mời → case này Blocked, không Failed (E-05, R-55); HKG_TCH_18 Failed ở vế chính tả không chặn case này (R-71)';
const PRE_BAM = '- Bấm thông báo dùng thao tác của HKG_TCH_19. HKG_TCH_19 Blocked (không có thông báo / bấm không phản hồi) → case này Blocked, không Failed (R-55)';

// Màn chờ (lối vào đã có ở HKG_MC_01)
const OK_MC = (m, hau = H) => 'Màn chờ mở, URL dạng `/admin/meetings/scheduler?meetingId=<id>`, tiêu đề = ' + PH(m, hau) + ', badge «Công bố» (lối vào như HKG_MC_01)';
const LAY_ID = (m, hau = H) => 'Ở cửa sổ chính (`admin_A`): ' + MO_PHIEN + ' → tìm ' + PH(m, hau) + ' → mở Sửa → chép `id` / `meetingId` trên URL (nếu URL không có id: F12 › Network chép `id` trong phản hồi `meeting-config`) = ID_PHIEN';

// Khối PENDING gọn (W7 Jordan #19)
const PEND = (q, phan) => '[PENDING ' + q + '] Phần «' + phan + '»: chép nguyên văn vào evidence, chưa chấm; các vế còn lại vẫn chấm; sàn: không 5xx, không trắng trang, không stack trace (R-28)';
const CT = 'chữ phải đúng chính tả tiếng Việt (D-29): sai chính tả → Failed phần này';
const XSS_T = (m) => '`QA-AUTOTEST ' + m + ' <RUN_ID> Phiên <img src=x onerror="document.title=\'XSS\'">`';

// Dọn (D-01, D-02): đóng cửa sổ ẩn danh, đăng nhập admin_A ở cửa sổ chính rồi xóa phiên, đọc lại 0 dòng. DON(m) nhận mã case TCH_nn (W7 Jordan #6)
const DON = (m, them = '') => 'Sau case (chạy bất kể kết quả): đóng cửa sổ ẩn danh (nếu có)' + them + '; ở cửa sổ chính đăng xuất, đăng nhập `admin_A` → ' + MO_PHIEN
  + ' → ô tìm gõ `QA-AUTOTEST ' + m + ' <RUN_ID>` (' + m + ' = mã của case này) → phải thấy đúng các phiên của case (đối chứng; không thấy → dừng, báo môi trường) → '
  + PHIEN_XOA.replace(/<MÃ>/g, m) + ' → tìm lại `QA-AUTOTEST ' + m + ' <RUN_ID>` → 0 dòng (D-01, D-02). Còn dòng → CLEANUP_FAILED + cảnh báo môi trường';

// Menu theo vai trò
const MENU_ADMIN = '«Trang chủ» · «Quản lý phiên họp» (Phiên họp · Loại phiên họp · Phòng họp · Khách mời · Lịch họp cá nhân · Lịch họp đơn vị) · «Quản lý phiếu» (Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi) · «Thư viện tài liệu» · «QL lịch đơn vị» · «Tải ứng dụng»';
const MENU_CT = '«Trang chủ» · «Quản lý phiên họp» (Phiên họp · Lịch họp cá nhân) · «Quản lý phiếu» (Phiếu lấy ý kiến · Phiếu của tôi) · «Thư viện tài liệu» · «Tải ứng dụng»';
const MENU_TV = '«Trang chủ» · «Quản lý phiên họp» (Phiên họp · Lịch họp cá nhân) · «Quản lý phiếu» (Phiếu của tôi) · «Thư viện tài liệu» · «Tải ứng dụng»';
const MO_NHOM = 'Bấm mở từng nhóm «Quản lý phiên họp», «Quản lý phiếu» (nếu đang đóng) → chép nguyên văn toàn bộ mục menu trái, kể cả mục con';
const MENU_OBS_ADMIN = '[Observed KS 2026-10-09] admin_A: Trang chủ · Phiên họp · Loại phiên họp · Phòng họp · Khách mời · Lịch họp cá nhân · Lịch họp đơn vị · Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng (đủ như MENU_ADMIN)';
const MENU_OBS_CT = '[Observed KS 2026-10-09] chu_tri: Trang chủ · Phiên họp · Lịch họp cá nhân · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng (đủ như MENU_CT; không có Loại phiên họp, Phòng họp, Khách mời, Lịch họp đơn vị, Mẫu phiếu, QL lịch đơn vị)';
const MENU_OBS_TV = '[Observed KS 2026-10-09] thanh_vien: Trang chủ · Phiên họp · Lịch họp cá nhân · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng (đủ như MENU_TV; không có Phiếu lấy ý kiến)';
const MENU_OBS_QL = '[Observed KS 2026-10-09] quan_ly: Trang chủ · Phiên họp · Loại phiên họp · Phòng họp · Lịch họp cá nhân · Lịch họp đơn vị · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng; không có Khách mời, Mẫu phiếu, QL lịch đơn vị (route QL lịch đơn vị bị chặn)';
const MENU_OBS_KPA = '[Observed KS 2026-10-09] thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen (và thanh_vien): cùng bộ Trang chủ · Phiên họp · Lịch họp cá nhân · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng; không có Phiếu lấy ý kiến';
// Bố cục Trang chủ đã quan sát 2026-10-09 (BAO-CAO-KHAO-SAT §3; RESULT.json bước trang-chu)
const BO_CUC_OBS = '[Observed KS 2026-10-09] Trang chủ gồm: dòng ngày «Thứ Sáu, 09/10/2026» · lời chào «Chào buổi chiều, <tên hiển thị>» + «Hôm nay bạn có N phiên họp cần tham dự.» (N = 0 → «Hôm nay bạn không có lịch họp nào. Chúc bạn một ngày làm việc hiệu quả!») · ô thống kê «Lịch cá nhân»: «Hôm nay N phiên họp» / «Tuần này N phiên họp» / «Đang diễn ra N phiên họp» · khối «Phiên họp hôm nay — Các cuộc họp diễn ra trong ngày» + «Xem tất cả» · khối «Phiên họp sắp tới — Các cuộc họp trong những ngày tới» + «Xem tất cả» · khối «Lối tắt — Truy cập nhanh các chức năng chính» (Lịch cá nhân · Danh sách phiên họp · Tải ứng dụng; admin_A thêm QL lịch đơn vị, quan_ly thêm Lịch họp đơn vị)';
const THE_OBS = '[Observed KS 2026-10-09] thẻ phiên ở khối «Phiên họp hôm nay» hiện: giờ bắt đầu, giờ kết thúc, badge trạng thái (vd «Công bố»), tiêu đề, phòng';
const RONG_OBS = '[Observed KS 2026-10-09] (nguoi_duyet_tl, quan_ly) trạng thái rỗng: «Không có phiên họp hôm nay» (khối hôm nay), «Không có phiên họp sắp tới» (khối sắp tới); ô thống kê «Hôm nay» và «Đang diễn ra» = 0 phiên họp';
// Nghi vấn đã quan sát, chuyển QA phân loại — KHÔNG chấm Failed (H-02)
const NGHI_DANG_DIEN_RA = 'Lưu ý nghi vấn (chuyển QA phân loại, không chấm Failed): khảo sát 2026-10-09 ô «Đang diễn ra N phiên họp» ghi 2 trong khi cả hai thẻ phiên hôm nay có badge «Công bố» (chu_tri, thanh_vien, ho_tro, nguoi_uy_quyen) — số liệu thống kê và trạng thái thẻ có vẻ không cùng định nghĩa; chép số ô «Đang diễn ra», badge và giờ từng thẻ để QA đối chiếu';
const MENU_PQ = 'mở route trái quyền bằng URL kiểm ở sheet «Phân quyền tổng» (HKG_PQ_), sheet này chỉ kiểm mục hiện trên menu';

module.exports = {
  H, PH, TC, P, KHONG_TAO, TD, DUNG, DUNG_CT, DUNG_CHIEU, PRE_CHIEU, OK_CB, VAO_TC, CS2, PRE_CS2, THE, OK_THE,
  CHUONG, DOC_SO, F5_SO, MO_CHUONG, TB, PRE_CHUONG, PRE_BAM, OK_MC, LAY_ID, CT, XSS_T, DON, PEND,
  MENU_ADMIN, MENU_CT, MENU_TV, MO_NHOM, MENU_PQ,
  MENU_OBS_ADMIN, MENU_OBS_CT, MENU_OBS_TV, MENU_OBS_QL, MENU_OBS_KPA, BO_CUC_OBS, THE_OBS, RONG_OBS, NGHI_DANG_DIEN_RA,
};
