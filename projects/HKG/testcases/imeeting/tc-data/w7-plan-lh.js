/**
 * Cây blueprint wave 7 — sheet 21 «Lịch họp» (lịch cá nhân `/admin/meetings/scheduler`, lịch đơn vị `/admin/meetings/scheduler-organization`,
 * QL lịch đơn vị `/admin/organization-unit-calendar-managers`). Nguồn sự thật cho ID (R-53). Cổng 2 — QA ủy quyền (D-30).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm nguồn, ★happy, [PENDING Q-…],
 * [Observed KS 2026-10-08] (chỉ nhãn có trong báo cáo khảo sát wave 6 §6: tiêu đề, mô tả, CHÚ THÍCH, Today…Agenda, menu), [security].
 * Spec «UC lịch họp.docx» + sheet «Quản lý lịch cá nhân» / «Quản lý lịch đơn vị» chỉ có UC «Xem» — không có quy tắc trường, ngưỡng,
 * định dạng ngày, múi giờ → không tự đặt chuẩn, lá ghi nhận + câu hỏi. Khảo sát wave 7 chưa chạy (server timeout) → nhãn trong
 * màn lịch đơn vị / QL lịch đơn vị «chưa quan sát» (R-75).
 * Đã phủ ở wave trước, không lặp: HKG_VDP_09 (Trang chủ + lịch sau Công bố), HKG_VDP_65 (hủy + xóa → biến khỏi lịch),
 * HKG_VDP_82 (sửa giờ → giờ mới), HKG_MC_02 / HKG_MC_08 (lịch ↔ màn chờ), HKG_MC_34 / HKG_MC_57 (màu Tham gia / Vắng mặt đơn lẻ),
 * HKG_MC_14 (URL màn chờ phiên không mời), HKG_UQ_24 / HKG_UQ_32 (người nhận ủy quyền có / mất phiên trên lịch),
 * HKG_UQ_52 (phiên đơn vị trên lịch đơn vị), HKG_UQ_85 (QL đơn vị cha không thấy con), HKG_DHP_89 (bị xóa khỏi thành phần),
 * HKG_TSP_77 (case gốc lệch múi giờ).
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_LH_', 'Lịch họp', [
  U('Lịch họp cá nhân — lối vào và phiên được hiển thị', [
    B('CL', 'Lối vào, giao diện tổng (checklist 1)', [
      ['thanh_vien mở «Quản lý phiên họp › Lịch họp cá nhân» → `/admin/meetings/scheduler`: tiêu đề «Quản lý lịch cá nhân», mô tả, CHÚ THÍCH 4 mục, thanh công cụ Today · Day · Week · Month · Year · Agenda', 'P1', '★happy · [Observed KS 2026-10-08] §6 (chu_tri) · IMPACT §5.1 (menu, route) · UC Lịch họp cá nhân — Thành phần tham dự'],
      ['Các vai trò chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen, admin_A đều có menu «Lịch họp cá nhân» và mở được cùng bố cục', 'P2', 'IMPACT §5.1 · 3 UC lịch cá nhân (thành phần, người duyệt / chuẩn bị TL, người nhận ủy quyền)', 'DT'],
      ['Chính tả tiêu đề / mô tả / chú thích; zoom 80% / 200% không vỡ bố cục, chú thích không đè lịch', 'P3', 'checklist 1 · D-29'],
      ['Nhãn thanh công cụ là tiếng Anh (Today / Day / Week / Month / Year / Agenda, nút Previous / Next) trên giao diện tiếng Việt', 'P2', 'FAIL tiềm năng IMPACT §3 · [Observed KS 2026-10-08] [Observed KS 2026-10-09] nhãn tiếng Anh: Previous/Next/Today/Day/Week/Month/Year/Agenda · chữ tiếng Việt chuẩn [PENDING Q-HKG-242]'],
      ['Tab / Shift+Tab qua thanh công cụ lịch: thứ tự focus, Enter trên «Today» / «Week» chuyển đúng', 'P3', 'checklist 1 · Q-HKG-70'],
    ]),
    B('AUTHZ', 'Chưa đăng nhập (R-14)', [
      ['Ẩn danh mở `/admin/meetings/scheduler` → về đăng nhập; không có response API nào trả danh sách sự kiện / phiên', 'P1', 'R-14 · checklist 19 · quay lại đâu sau đăng nhập: sheet Đăng nhập (HKG_DN_) — không lặp'],
    ]),
    B('DT', 'Phiên nào hiện trên lịch cá nhân (R-59)', [
      ['Phiên Công bố mời thanh_vien hiện; phiên Công bố cùng ngày KHÔNG mời thanh_vien (đối chứng: hiện ở lịch chu_tri) không hiện trên lịch thanh_vien', 'P0', 'R-59 · UC Lịch họp cá nhân · mô tả màn «cuộc họp … được mời tham dự hoặc nhận ủy quyền» [Observed KS 2026-10-08]'],
      ['Phiên Bản nháp / Chờ duyệt / bị Từ chối duyệt có thanh_vien trong thành phần: ghi nhận có hiện trên lịch không', 'P2', '[PENDING Q-HKG-241] · CHNND_148 (mời gửi khi Công bố)'],
      ['Phiên Công bố rồi bị Hủy (chưa xóa): ghi nhận còn trên lịch thanh_vien không; còn thì bấm vào thấy trạng thái «Đã hủy»', 'P1', '[PENDING Q-HKG-241] · D-08 (badge «Đã hủy») · hủy + xóa → biến mất: HKG_VDP_65 (không lặp)'],
      ['admin_A tạo phiên nhưng không có trong thành phần: ghi nhận phiên có trên lịch cá nhân admin_A không', 'P3', '[PENDING Q-HKG-241]', 'EG'],
      ['thanh_vien được mời cá nhân và đơn vị «Phòng Công nghệ thông tin» (có thanh_vien) cũng được mời: ghi nhận lịch cá nhân 1 hay 2 sự kiện', 'P3', '[PENDING Q-HKG-241] · D-22 (mọi tài khoản thuộc Phòng CNTT) · Q-HKG-123 (trường hợp ủy quyền tương tự)', 'EG'],
      ['chu_tri vừa là Chủ trì vừa được chọn thêm ở Người tham gia (form cho chọn) → lịch chu_tri chỉ 1 sự kiện', 'P2', 'README §11 (một người nhiều vai) · form không cho chọn trùng → ghi lại, phần lịch Not applicable', 'EG'],
      ['nguoi_duyet_tl là Người duyệt tài liệu của chủ đề (không trong thành phần) → phiên Công bố hiện trên lịch cá nhân nguoi_duyet_tl', 'P1', 'UC «Xem lịch cá nhân - Người chuẩn bị và người duyệt tài liệu» · [PENDING Q-HKG-49] (IMPACT 2026-10-06: không thấy)'],
    ]),
  ]),

  U('Chế độ xem và điều hướng', [
    B('CL', 'Chế độ xem Day / Week / Month / Year / Agenda (Syncfusion — IMPACT §1)', [
      ['Week: hai phiên ngày mai và ngày mai + 1 nằm đúng hai cột ngày, đúng khung giờ', 'P2', 'UC Lịch họp cá nhân · IMPACT §1 · giờ lệch → gắn HKG_TSP_77'],
      ['Day: chuyển sang Day, tới ngày mai → sự kiện chiếm đúng 09:00–11:00, ngày khác không có', 'P2', 'UC Lịch họp cá nhân · [Observed KS 2026-10-08] nút Day'],
      ['Month: ô ngày mai có sự kiện của phiên; ô ngày mai + 1 (không phiên QA) không có sự kiện QA', 'P2', 'UC Lịch họp cá nhân · [Observed KS 2026-10-08] nút Month'],
      ['Year: ghi nhận cách đánh dấu ngày có phiên; bấm ngày mai → ghi nhận chuyển tới chế độ nào', 'P3', '[PENDING Q-HKG-242]'],
      ['Agenda: liệt kê phiên ngày mai kèm giờ; hai phiên tạo ngược thứ tự (14:00 trước, 09:00 sau) hiện theo giờ tăng dần', 'P2', 'UC Lịch họp cá nhân · checklist 15 (thứ tự) · [Observed KS 2026-10-08] nút Agenda'],
      ['Agenda ở khoảng không có phiên → trạng thái rỗng: chép nguyên văn, không 5xx', 'P3', 'checklist 15.4 · chữ rỗng [PENDING Q-HKG-242]'],
      ['Chế độ mặc định khi mở, ngày đầu tuần, định dạng tiêu đề khoảng ngày và định dạng giờ trên sự kiện: ghi nhận', 'P3', '[Observed KS 2026-10-09] tuần bắt đầu Chủ nhật, khoảng ngày «04 - 10 Tháng 10 2026» · chế độ mặc định, định dạng giờ trên ô [PENDING Q-HKG-242] · checklist 5 · brief: không tự đặt chuẩn'],
    ]),
    B('ST', 'Điều hướng Today / Previous / Next', [
      ['Week: Next → 7 ngày kế tiếp, tiêu đề khoảng đổi; Previous hai lần → tuần trước tuần hiện tại; Today → tuần chứa hôm nay, ô hôm nay nổi bật', 'P2', '[Observed KS 2026-10-08] Today · [Observed KS 2026-10-09] tuần bắt đầu Chủ nhật, khoảng «04 - 10 Tháng 10 2026» · UC ghi chú «Thiếu chuyển đổi giữa các chế độ xem lịch»'],
      ['Day / Month / Year: Next và Previous tiến lùi đúng 1 ngày / 1 tháng / 1 năm (đọc tiêu đề khoảng)', 'P2', 'checklist 5'],
      ['Đang ở Month tháng sau → bấm Day: ghi nhận ngày được hiển thị (giữ ngữ cảnh hay về hôm nay)', 'P3', '[PENDING Q-HKG-242]'],
      ['Bấm tiêu đề khoảng ngày → bảng chọn ngày (nếu có) → chọn ngày mai + 30 → lịch nhảy tới khoảng chứa ngày đó', 'P3', 'checklist 5 · chưa quan sát bảng chọn — không có → Not applicable'],
      ['Đổi sang Month + Next rồi F5: ghi nhận giữ chế độ / tháng hay về mặc định', 'P3', '[PENDING Q-HKG-55]', 'EG'],
      ['Next sang tuần sau rồi Previous về: sự kiện phiên QA vẫn hiện (tải lại đúng khi điều hướng)', 'P2', 'EG — sự kiện mất sau điều hướng', 'EG'],
    ]),
  ]),

  U('Ngày giờ, nội dung và màu sự kiện', [
    B('EP', 'Ngày giờ sự kiện', [
      ['Phiên Công bố ngày mai 09:00–11:00 → lịch thanh_vien có sự kiện đúng ngày, đúng giờ bắt đầu – kết thúc, đúng tiêu đề như form phiên', 'P0', '★happy · UC Lịch họp cá nhân · CHNND_148 · lệch 7 tiếng → Failed gắn HKG_TSP_77 · Trang chủ: HKG_VDP_09 (không lặp)'],
      ['Phiên hôm nay (giờ hiện tại + 10 phút): Day hôm nay có sự kiện đúng khung giờ, sau vạch giờ hiện tại (nếu lịch có vạch)', 'P2', 'R-56 · UC Lịch họp cá nhân'],
      ['Múi giờ hiển thị: ghi giờ trên lịch khi máy ở UTC+7 và khi đổi máy sang UTC+0 (cùng phiên)', 'P3', '[PENDING Q-HKG-242] · checklist 5 (múi giờ ⚠ HỎI QA) · case gốc HKG_TSP_77'],
      ['Phiên qua nửa đêm (ngày mai 22:00 → ngày mai + 1 01:00): ghi nhận hiển thị ở Week / Month / Agenda', 'P3', '[PENDING Q-HKG-125] · brief: ghi nhận'],
      ['Phiên kéo dài nhiều ngày (ngày mai 09:00 → ngày mai + 2 11:00): ghi nhận sự kiện trải mấy ngày ở Week / Month', 'P3', '[PENDING Q-HKG-125]', 'EG'],
    ]),
    B('EG', 'Trùng giờ, nhiều sự kiện, nội dung dài', [
      ['Hai phiên cùng ngày mai 09:00–11:00 (Phòng 202, Phòng 204) mời thanh_vien → Week và Day hiện cả hai, không đè mất, bấm được từng sự kiện', 'P1', 'brief «nhiều phiên cùng giờ» · Q-HKG-101 · HKG_TSP_51 (trùng phòng)'],
      ['Ba phiên chồng một phần (09:00–11:00, 10:00–12:00, 10:30–11:30): Day hiện 3 khối cạnh nhau, giờ từng khối đúng', 'P2', 'EG — sự kiện chồng'],
      ['Bốn phiên cùng ngày mai: ô Month ghi nhận cách hiện (đủ 4 hay «+n»); bấm «+n» (nếu có) liệt kê đủ 4', 'P2', 'checklist 15 · nhãn «+n» chưa quan sát'],
      ['Tiêu đề phiên dài (dữ liệu thăm dò, không phải ngưỡng) → sự kiện cắt gọn / tooltip, không vỡ ô; popup hiện đủ tiêu đề', 'P3', 'checklist 15 · Q-HKG-104 (giới hạn tiêu đề)'],
      ['Tiêu đề có ký tự đặc biệt và thẻ HTML `<b>` → sự kiện hiện nguyên văn dạng chữ', 'P2', 'checklist 19 (hiển thị an toàn)'],
    ]),
    B('DT', 'Màu sự kiện theo trạng thái tham dự (CHÚ THÍCH)', [
      ['Phiên vừa Công bố (thanh_vien chưa phản hồi) → màu nền sự kiện = màu ô «Chưa phản hồi» ở CHÚ THÍCH (đọc `background-color`)', 'P1', '[Observed KS 2026-10-08] CHÚ THÍCH · UC Lịch họp cá nhân'],
      ['Bốn phiên trên lịch thanh_vien ở 4 trạng thái (Chưa phản hồi, Xác nhận tham gia, Báo vắng, nhận ủy quyền rồi Đồng ý) → mỗi màu khớp đúng ô chú thích và 4 màu khác nhau', 'P1', '[Observed KS 2026-10-08] CHÚ THÍCH · MTT_59 · màu đơn lẻ Tham gia / Vắng mặt: HKG_MC_34 / HKG_MC_57 (không lặp)'],
      ['nguoi_uy_quyen nhận ủy quyền, CHƯA Đồng ý: ghi nhận sự kiện có trên lịch không và màu nào', 'P2', '[PENDING Q-HKG-243] · Q-HKG-111 · có phiên sau Đồng ý: HKG_UQ_24 (không lặp)'],
      ['Lịch người ủy quyền (thanh_vien) sau khi người nhận Đồng ý: ghi nhận sự kiện còn không, màu nào', 'P2', '[PENDING Q-HKG-243] · Q-HKG-111'],
      ['Ủy quyền từ đơn vị: quan_ly ủy quyền đại diện đơn vị cho thanh_vien → lịch cá nhân thanh_vien có phiên; màu ghi nhận', 'P2', 'UC «Xem lịch cá nhân - Người nhận ủy quyền từ đơn vị» · HKG_UQ_55 · màu [PENDING Q-HKG-243]'],
      ['Xác nhận tham gia ở màn chờ rồi quay về lịch (không F5): ghi nhận màu đổi ngay hay cần F5; sau F5 phải là «Tham gia»', 'P3', 'EG · [Observed KS 2026-10-08] CHÚ THÍCH', 'EG'],
      ['Báo vắng rồi Xác nhận tham gia lại (nút còn) → màu từ «Vắng mặt» về «Tham gia»', 'P2', 'MTT_3 · nút không còn sau Báo vắng → ghi lại, Not applicable · Q-HKG-111', 'ST'],
    ]),
  ]),

  U('Bấm sự kiện và giới hạn thao tác trên lịch', [
    B('CL', 'Bấm sự kiện (IMPACT §5.1: popup)', [
      ['Week: bấm sự kiện → popup (hoặc màn chờ) — chép nội dung, có đường tới màn chờ đúng `meetingId` của phiên', 'P1', 'IMPACT §5.1 · [Observed KS 2026-10-09] popup: trạng thái cá nhân, THỜI GIAN, ĐỊA ĐIỂM / PHÒNG HỌP, LOẠI CUỘC HỌP, nút «Quản trị», «Chi tiết» · checklist 17 · mở màn chờ: HKG_MC_02 (không lặp)'],
      ['Popup sự kiện đóng được bằng X, Esc, bấm ra ngoài; lịch giữ nguyên ngày đang xem', 'P3', 'checklist 14'],
      ['Bấm sự kiện ở Month và ở Agenda → mở cùng phiên (meetingId khớp với Week)', 'P2', 'checklist 17'],
    ]),
    B('EG', 'Phiên thay đổi khi lịch đang mở', [
      ['thanh_vien đang mở lịch; admin_A hủy + xóa phiên ở cửa sổ khác → thanh_vien bấm sự kiện cũ (không F5): không 5xx, không trắng trang; F5 thì sự kiện mất', 'P2', 'EG · HKG_VDP_65 (mất sau F5 — không lặp phần đó)'],
    ]),
    B('EG', 'Lịch chỉ để xem — UC chỉ có «Xem»', [
      ['Double-click ô trống ở Week: ghi nhận có mở hộp tạo sự kiện không; có thì đóng không lưu', 'P2', '[PENDING Q-HKG-246] · UC chỉ có Xem'],
      ['thanh_vien kéo thả sự kiện sang 14:00 → giờ phiên (admin_A đọc ở form) vẫn 09:00–11:00', 'P1', 'thanh_vien không sửa được phiên (ma trận màn quản lý phiên) · CHNND_165 (sửa giờ Công bố phải duyệt lại) · [PENDING Q-HKG-246] phần cho kéo'],
      ['thanh_vien kéo giãn mép dưới sự kiện tới 12:00 → giờ kết thúc phiên không đổi', 'P2', 'CHNND_165 · [PENDING Q-HKG-246] phần cho kéo'],
      ['thanh_vien chọn sự kiện, nhấn Delete → phiên không bị xóa, F5 sự kiện vẫn còn', 'P2', 'UC chỉ có Xem · checklist 18'],
    ]),
  ]),

  U('Lịch họp đơn vị', [
    B('CL', 'Xem lịch đơn vị `/admin/meetings/scheduler-organization`', [
      ['quan_ly mở «Lịch họp đơn vị» → URL `/admin/meetings/scheduler-organization`, chép tiêu đề / chú thích / thanh công cụ; phiên mời đơn vị «Phòng Công nghệ thông tin» có sự kiện ngày mai 09:00–11:00', 'P1', '★happy · UC Lịch họp đơn vị — Người quản lý lịch của đơn vị · IMPACT §5.1 · D-26 · nhãn chưa quan sát · có phiên: HKG_UQ_52'],
      ['Lịch đơn vị ở Day / Month / Agenda: sự kiện phiên đơn vị đúng ngày giờ; Today / Previous / Next chạy như lịch cá nhân', 'P2', 'UC Lịch họp đơn vị · gộp chế độ xem (D-30)'],
      ['Phiên chỉ mời cá nhân thanh_vien (không mời đơn vị): ghi nhận có hiện trên lịch đơn vị không', 'P2', '[PENDING Q-HKG-244] · sheet «Quản lý lịch đơn vị» dòng 9 «Xem danh sách lịch họp của đơn vị»', 'DT'],
      ['Phiên mời một đơn vị khác (không phải Phòng CNTT): ghi nhận có hiện trên lịch đơn vị của quan_ly không; phiên mời Phòng CNTT cùng ngày (đối chứng) hiện', 'P1', 'R-59 · UC Lịch họp đơn vị · cha / con: HKG_UQ_85 · [PENDING Q-HKG-244]', 'DT'],
      ['Màu sự kiện trên lịch đơn vị sau khi quan_ly Xác nhận tham gia cho đơn vị: ghi nhận màu, có CHÚ THÍCH không', 'P2', '[PENDING Q-HKG-243] · Q-HKG-122'],
      ['Bấm sự kiện ở lịch đơn vị → màn chờ của đơn vị đúng `meetingId`', 'P2', 'HKG_UQ_49 (đường vào) · Q-HKG-110'],
      ['admin_A: ghi nhận có menu «Lịch họp đơn vị» không; mở URL thấy đơn vị nào', 'P3', '[PENDING Q-HKG-244]', 'EG'],
    ]),
    B('AUTHZ', 'Ai được xem lịch đơn vị', [
      ['thanh_vien (không là QL lịch đơn vị): menu không có «Lịch họp đơn vị»; mở thẳng URL → không thấy sự kiện của đơn vị', 'P0', 'UC Lịch họp đơn vị (tác nhân: Người quản lý lịch của đơn vị) · IMPACT §5.1 (menu) · route này chưa quét; route cấm khác [Observed KS 2026-10-09] → /auth/unauthorized «Không đủ quyền truy cập» · trang trắng không thông báo (route chưa quét) = FAIL tiềm năng IMPACT §5.3'],
      ['chu_tri, ho_tro, nguoi_duyet_tl mở thẳng URL lịch đơn vị → không thấy sự kiện của đơn vị', 'P1', 'UC Lịch họp đơn vị · ma trận đủ vai trò: sheet Phân quyền tổng (HKG_PQ_)', 'DT'],
      ['thanh_vien phát lại request tải sự kiện lịch đơn vị (mẫu của quan_ly) bằng token của mình → 4xx, không trả phiên đơn vị', 'P0', '[security] · R-60 · R-72 · R-81'],
    ]),
  ]),

  U('QL lịch đơn vị — gán người quản lý lịch', [
    B('CL', 'Màn QL lịch đơn vị (admin_A)', [
      ['admin_A mở menu «QL lịch đơn vị» → `/admin/organization-unit-calendar-managers`; chọn «Phòng Công nghệ thông tin» → có dòng «QA-AUTOTEST Quản lý lịch»', 'P1', '★happy · [Observed KS 2026-10-08] menu «QL lịch đơn vị» · [Observed KS 2026-10-09] màn: «Người quản lý lịch đơn vị», «Đơn vị», «Chọn đơn vị» (gần trống tới khi chọn đơn vị) · IMPACT §5.1 · D-26 · nhãn trong màn chưa quan sát'],
      ['Cây đơn vị: mở rộng / thu gọn; chọn đơn vị chưa có người QL → trạng thái rỗng chép nguyên văn; chính tả, zoom 80% / 200%', 'P3', 'checklist 1 · 15.4 · D-29'],
    ]),
    B('ST', 'Gán / gỡ người quản lý lịch', [
      ['Thêm nguoi_uy_quyen làm QL lịch «Phòng Công nghệ thông tin» → Lưu → có dòng mới, F5 còn; dòng D-26 giữ nguyên', 'P0', '★happy · UC Lịch họp đơn vị · D-26 · R-82 (chỉ đối tượng QA-AUTOTEST, khôi phục sau case)'],
      ['Sau khi gán: nguoi_uy_quyen thấy menu «Lịch họp đơn vị» và phiên mời Phòng CNTT; quan_ly vẫn thấy', 'P1', 'UC Lịch họp đơn vị · [PENDING Q-HKG-245] phần nhiều người QL'],
      ['Gỡ nguoi_uy_quyen → hộp xác nhận (chép câu) → Xác nhận → dòng mất, F5 vẫn mất; nguoi_uy_quyen không còn thấy lịch đơn vị', 'P1', 'checklist 14 · 18'],
      ['Gỡ → hộp xác nhận → Hủy → dòng còn', 'P2', 'checklist 14'],
      ['Sửa dòng người QL (nếu có nút): đổi nguoi_uy_quyen → nguoi_duyet_tl; ghi nhận có chức năng sửa không', 'P2', '[PENDING Q-HKG-245] · checklist 18'],
    ]),
    B('EP', 'Ràng buộc khi thêm', [
      ['Lưu khi chưa chọn người: ghi nhận chặn / chữ lỗi; không có dòng rỗng sau F5', 'P2', '[PENDING Q-HKG-245] · spec không ghi bắt buộc'],
      ['Thêm nguoi_uy_quyen lần 2 cho cùng đơn vị: ghi nhận chặn trùng hay nhân đôi', 'P2', '[PENDING Q-HKG-245]', 'EG'],
      ['Gán nguoi_uy_quyen cho Phòng CNTT và một đơn vị thứ hai: ghi nhận lịch đơn vị có chọn / chuyển đơn vị không', 'P2', '[PENDING Q-HKG-244] · UC ghi chú «Chuyển đổi giữa các đơn vị?» · Q-HKG-245'],
      ['Ô chọn người: gõ «QA-AUTOTEST Người» lọc đúng; gõ ký tự đặc biệt `%_\'"<b>` → không lỗi, không 5xx', 'P3', 'checklist 4 · dữ liệu thăm dò', 'CL'],
      ['Ô chữ tự do trên form (nếu có): nhập tiền tố + ký tự đặc biệt + thẻ HTML → lưu, hiện nguyên văn dạng chữ', 'P3', 'checklist 2 · 19 · không có ô chữ → Not applicable · [PENDING Q-HKG-245]', 'EG'],
      ['Ô chữ tự do (nếu có): độ dài — chỉ đo, không chấm', 'P3', '⊘0 · [PENDING Q-HKG-245] · K-01 · dữ liệu thăm dò độ dài, không phải biên của spec', 'EG'],
      ['Double-click «Lưu» khi thêm → chỉ 1 dòng', 'P2', 'checklist 18 (double-submit)', 'EG'],
    ]),
    B('AUTHZ', 'Quyền vào màn QL lịch đơn vị', [
      ['thanh_vien: không có menu «QL lịch đơn vị»; mở thẳng URL → không thấy cây đơn vị / danh sách người QL, không thao tác được', 'P0', '[Observed KS 2026-10-08] menu chu_tri không có · [Observed KS 2026-10-09] route → /auth/unauthorized «Không đủ quyền truy cập» (không trang trắng); admin_A mở được, màn gần trống tới khi chọn «Đơn vị» · IMPACT §5.1 (trang trắng, lệch) · ma trận đủ vai trò: HKG_PQ_'],
      ['quan_ly (QL lịch nhưng không phải admin) mở thẳng URL → không gán / gỡ được người QL', 'P1', 'IMPACT §5.1 (vai trò không admin → trang trắng) · D-22'],
      ['thanh_vien phát lại request thêm người QL (mẫu của admin_A) bằng token mình → 4xx, không có dòng mới', 'P0', '[security] · R-60 · R-72 · R-81'],
      ['thanh_vien phát lại request gỡ người QL (mẫu của admin_A) bằng token mình → 4xx, dòng còn', 'P1', '[security] · R-60 · R-72 · R-81'],
    ]),
  ]),

  U('An toàn thông tin trên lịch', [
    B('EG', 'Hiển thị và API', [
      ['Tiêu đề phiên chứa payload XSS → Week / Month / Agenda / popup không chạy script, hiện dạng chữ', 'P1', '[security] · checklist 19'],
      ['thanh_vien sửa tham số request tải sự kiện lịch cá nhân (khoảng ngày rộng, id người dùng khác nếu có) → không trả phiên không mời thanh_vien', 'P1', '[security] · IDOR · R-81 · màn chờ trực tiếp: HKG_MC_14 (không lặp)'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W7', [
    B('ST', 'Thay đổi giữa chừng và Today-highlight', [
      ['Gỡ thanh_vien khỏi thành phần phiên đã Công bố → sự kiện biến mất khỏi lịch thanh_vien; phiên đối chứng giữ nguyên còn', 'P1', 'Jordan W7 #35 · HKG_VDP_65 (hủy + xóa) và HKG_VDP_82 (sửa giờ) không phủ gỡ thành viên · CHNND_165', 'ST'],
      ['QL lịch đơn vị đang mở lịch thì admin_A gỡ quyền: Next và bấm sự kiện không lỗi; F5 mất menu và dữ liệu đơn vị', 'P2', 'Jordan W7 #36 · [PENDING Q-HKG-254] · D-26 không đụng quan_ly', 'EG'],
      ['Today-highlight ở Month và Day: ô hôm nay nổi bật duy nhất, Today về hôm nay từ mọi khoảng', 'P3', 'Jordan W7 #37 · LH_21 chỉ phủ Week · [Observed KS 2026-10-08] nút Today', 'ST'],
    ]),
  ]),
]);
