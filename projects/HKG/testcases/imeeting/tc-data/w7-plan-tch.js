/**
 * Cây blueprint wave 7 — sheet 02 «Trang chủ» (`/admin` sau đăng nhập: nội dung trang chủ, menu trái theo vai trò, menu người dùng,
 * chuông thông báo, «Tải ứng dụng»). Nguồn sự thật cho ID (R-53). Cổng 2 — QA ủy quyền (D-30).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm nguồn, ★happy, [Observed KS 2026-10-08] (chỉ nhãn có trong
 * báo cáo khảo sát wave 5 §1.1 / wave 6 §6 — R-75), [PENDING Q-…], [security], «Spec mismatch».
 * Spec không có mục riêng cho Trang chủ / chuông (w7-spec.md, Module Họp Không Giấy.xlsx) → nội dung trang chủ, chuông, menu người dùng
 * viết theo IMPACT §5.1 (thẻ phiên) + README §1 (công bố gửi thông báo mời) + checklist; nhãn chưa quan sát → câu dự phòng NHAN_KHAC.
 * Dữ liệu (R-38): phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` Công bố ngày mai, Chủ trì chu_tri, tắt «Gửi Email» — dọn sau case (DON_PHIEN).
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_TCH_', 'Trang chủ', [
  U('Nội dung Trang chủ theo vai trò', [
    B('CL', 'Trang chủ sau đăng nhập — happy path', [
      ['chu_tri đăng nhập → về `/admin` «Trang chủ»; phiên QA Công bố (chu_tri là Chủ trì) hiện thẻ có tiêu đề; giờ / địa điểm / badge nếu hiện phải khớp phiên; chép mọi khối (widget, số liệu, danh sách) khác', 'P0', '★happy · IMPACT §5.1 thẻ phiên · HKG_VDP_09 · README §1 · [Observed KS 2026-10-09] bố cục: lời chào, ô thống kê «Lịch cá nhân», «Phiên họp hôm nay / sắp tới», «Lối tắt», thẻ có giờ bắt đầu / kết thúc, badge, tiêu đề, phòng · nghi vấn ô «Đang diễn ra» ≠ badge thẻ (chuyển QA) · [PENDING Q-HKG-237] định nghĩa ô thống kê · giờ lệch → HKG_TSP_77'],
      ['chu_tri bấm thẻ phiên ở Trang chủ → màn chờ `/admin/meetings/scheduler?meetingId=…` đúng phiên; Back trình duyệt về lại Trang chủ', 'P1', 'IMPACT §5.1 · HKG_MC_01 (cùng lối vào với thanh_vien) · checklist 12'],
      ['Link / nút khác trên Trang chủ (xem tất cả, chuyển lịch, ô số liệu…) → mở đúng màn đích; chép từng link và URL đích', 'P2', 'checklist 12 · 15.4 · [Observed KS 2026-10-09] nhãn «Xem tất cả», «Lối tắt» · đích link chưa quan sát · [PENDING Q-HKG-237]', 'EG'],
    ]),
    B('AUTHZ', 'Phạm vi phiên trên Trang chủ theo vai trò', [
      ['thanh_vien: phiên A (có mời thanh_vien) hiện thẻ; phiên B (không mời thanh_vien) — ghi nhận có hiện không', 'P1', 'IMPACT §5.1 · KS wave 6 §6 «Quản lý lịch cá nhân — … cuộc họp cá nhân được mời tham dự hoặc nhận ủy quyền» · [PENDING Q-HKG-237] · R-59 đối chứng'],
      ['admin_A: phiên QA không mời admin_A — ghi nhận có hiện ở Trang chủ không', 'P2', '[PENDING Q-HKG-237] · Q-HKG-94 (phạm vi lưới /admin/meetings)'],
    ]),
    B('ST', 'Trang chủ theo trạng thái phiên', [
      ['Phiên mời chu_tri bị «Hủy phiên họp» → Trang chủ chu_tri: thẻ mất hay còn kèm badge «Đã hủy» — ghi nhận', 'P2', 'D-08 badge «Đã hủy» · HKG_VDP_29 · [PENDING Q-HKG-237]'],
    ]),
    B('EG', 'Nhiều phiên, trạng thái rỗng', [
      ['Hai phiên QA (ngày mai, ngày mai + 1) → cả hai thẻ hiện; ghi nhận thứ tự', 'P3', '[PENDING Q-HKG-237] · Q-HKG-72 thứ tự mặc định'],
      ['Tài khoản không có phiên nào → trạng thái rỗng của Trang chủ, chép chữ; không xóa dữ liệu người khác để tạo trạng thái rỗng', 'P3', 'checklist 15.4 · [Observed KS 2026-10-09] «Không có phiên họp hôm nay» / «Không có phiên họp sắp tới», «Hôm nay bạn không có lịch họp nào» · [PENDING Q-HKG-237] · D-01'],
    ]),
  ]),

  U('Menu trái theo vai trò', [
    B('AUTHZ', 'Mục menu × vai trò (đối chiếu khảo sát)', [
      ['admin_A: Trang chủ · Quản lý phiên họp (Phiên họp · Loại phiên họp · Phòng họp · Khách mời · Lịch họp cá nhân · Lịch họp đơn vị) · Quản lý phiếu (Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi) · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng', 'P1', '[Observed KS 2026-10-08] wave 6 §6 (QL lịch đơn vị) · wave 5 §1.1 (Quản lý phiếu) · IMPACT §1 (mục con Quản lý phiên họp)'],
      ['chu_tri: Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu (Phiếu lấy ý kiến · Phiếu của tôi) · Thư viện tài liệu · Tải ứng dụng; không có Loại phiên họp · Phòng họp · Khách mời · Lịch họp đơn vị · Mẫu phiếu · QL lịch đơn vị', 'P0', '[Observed KS 2026-10-08] wave 6 §6 · wave 5 §1.1 · [Observed KS 2026-10-09] bộ mục khớp · route trái quyền → HKG_PQ_'],
      ['thanh_vien: Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu (chỉ Phiếu của tôi) · Thư viện tài liệu · Tải ứng dụng; không có mục quản trị', 'P0', 'IMPACT §5.1 · [Observed KS 2026-10-08] wave 5 §1.1 · route trái quyền → HKG_PQ_'],
      ['quan_ly: có «Lịch họp đơn vị» (IMPACT: quan_ly xem được Lịch họp đơn vị); chép các mục còn lại, có / không «QL lịch đơn vị»', 'P2', 'IMPACT §5.1 · D-22 · D-26 · [Observed KS 2026-10-09] bộ mục menu quan_ly (Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến; không Khách mời, Mẫu phiếu, QL lịch đơn vị) · [PENDING Q-HKG-259] đúng thiết kế không'],
      ['thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen: menu trùng bộ mục của nhóm không phải admin (như thanh_vien, phần Quản lý phiếu chép lại)', 'P2', 'IMPACT §5.1 «Menu (mọi vai trò không phải admin)» · D-22 · [Observed KS 2026-10-09] bốn alias cùng bộ mục'],
    ]),
    B('CL', 'Điều hướng bằng menu', [
      ['admin_A bấm lần lượt từng mục menu → đúng route `/admin/…` và tiêu đề màn; mục đang chọn được làm nổi bật; ghi nhận mở / đóng nhóm menu con', 'P2', 'IMPACT §1 bảng route · checklist 1 (menu / điều hướng) · 12'],
    ]),
  ]),

  U('Menu người dùng (góc phải header)', [
    B('CL', 'Menu tài khoản', [
      ['chu_tri mở menu người dùng: tên hiển thị «QA-AUTOTEST Chủ trì»; chép mọi mục (Thông tin tài khoản, Đăng xuất…); mục Đăng xuất có mặt — luồng đăng xuất chi tiết ở sheet Đăng nhập', 'P2', 'D-22 tên hiển thị · chưa quan sát · [PENDING Q-HKG-240] · đăng xuất → HKG_DN_'],
      ['«Thông tin tài khoản» (hoặc mục tương đương) → mở màn / popup, chép trường; đúng tên, đơn vị «Phòng Công nghệ thông tin»; không 500', 'P2', 'D-22 · IMPACT §3 `/Account/Manage` → 500 (FAIL tiềm năng) · [PENDING Q-HKG-240]', 'EG'],
    ]),
  ]),

  U('Chuông thông báo', [
    B('CL', 'Luồng thông báo — happy path', [
      ['chu_tri ghi số trên chuông → admin_A dựng phiên Công bố mời chu_tri → chu_tri F5 → số chuông tăng đúng 1', 'P1', '★happy · README §1 «công bố thì hệ thống gửi thông báo mời» · HKG_VDP_09 · [Observed KS 2026-10-09] chuông «Thông báo» + huy hiệu số nguyên (N0 ≠ 0) · nội dung danh sách chưa quan sát · [PENDING Q-HKG-238] cách đếm'],
      ['chu_tri mở danh sách chuông: thông báo mới nhất ở đầu, nhắc tiêu đề phiên; chép chữ, thời gian; đúng chính tả', 'P1', '★happy · D-29 · HKG_VDP_09 · [PENDING Q-HKG-238] chữ thông báo'],
      ['chu_tri bấm thông báo mời → mở màn chờ đúng phiên (`meetingId` khớp phiên vừa dựng)', 'P1', '★happy · [PENDING Q-HKG-20] đích deep link (vế «đúng phiên» vẫn chấm) · [Observed KS 2026-10-09] chuông có; nội dung danh sách chưa quan sát → vế bấm thông báo có thể Blocked'],
      ['Sau khi bấm: thông báo đổi sang kiểu đã đọc, số chuông giảm 1; F5 vẫn giữ trạng thái đã đọc', 'P1', '[PENDING Q-HKG-238] cơ chế đánh dấu đã đọc'],
      ['«Đánh dấu tất cả đã đọc» (nếu có) → mọi thông báo đã đọc, số chuông về 0 / ẩn; không có nút → ghi nhận', 'P2', 'chưa quan sát · [PENDING Q-HKG-238]'],
    ]),
    B('AUTHZ', 'Thông báo đúng người nhận', [
      ['Phiên chỉ mời chu_tri: chu_tri nhận thông báo (đối chứng), thanh_vien không nhận, số chuông thanh_vien không đổi', 'P1', 'README §1 · HKG_VDP_06 (chưa Công bố) · R-59'],
    ]),
    B('ST', 'Thông báo theo trạng thái phiên', [
      ['Phiên đã «Hủy phiên họp»: chu_tri có thông báo hủy không (ghi nhận); bấm lại thông báo mời cũ → không 5xx, không trắng trang, ghi nhận đích', 'P2', 'HKG_VDP_29 · [PENDING Q-HKG-238] thông báo hủy / thông báo mời cũ · [PENDING Q-HKG-20]'],
    ]),
    B('EG', 'Nhiều thông báo, rỗng, cập nhật, XSS', [
      ['Hai phiên mời chu_tri liên tiếp → số chuông tăng 2; thông báo phiên sau nằm trên', 'P2', '[PENDING Q-HKG-238] thứ tự'],
      ['Chuông khi không còn thông báo chưa đọc: huy hiệu ẩn / hiện 0; danh sách rỗng → chép chữ', 'P3', 'checklist 15.4 · [PENDING Q-HKG-238]'],
      ['chu_tri đang đứng ở Trang chủ (không F5) khi phiên mời được Công bố → ghi nhận chuông tự cập nhật hay phải F5', 'P3', '[PENDING Q-HKG-238]'],
      ['Phiên có tiêu đề chứa `<img src=x onerror=…>` Công bố mời chu_tri → danh sách chuông và thẻ Trang chủ hiện dạng chữ, không chạy script', 'P1', '[security] · checklist 19 · HKG_TSP_150 (lưới, form, panel, trang chủ người dự)'],
    ]),
  ]),

  U('Tải ứng dụng', [
    B('CL', 'Mục menu «Tải ứng dụng»', [
      ['chu_tri bấm «Tải ứng dụng» → ghi nhận hành vi (tải tệp / mở trang / mã QR), tên tệp, URL; không 5xx, không trang trắng', 'P2', '[Observed KS 2026-10-08] mục menu wave 6 §6 · [Observed KS 2026-10-09] thẻ «Lối tắt» «Tải ứng dụng» · hành vi chưa quan sát · [PENDING Q-HKG-239] · D-06, D-07 (APK)'],
    ]),
  ]),

  U('Giao diện chung Trang chủ', [
    B('CL', 'Bố cục, chính tả, bàn phím, F5, kích thước cửa sổ', [
      ['Tổng thể Trang chủ: font, căn lề, chính tả mọi nhãn menu / header / thẻ; tiêu đề tab trình duyệt; Tab / Shift+Tab đi qua menu, chuông, thẻ theo thứ tự', 'P3', 'checklist 1 · D-29'],
      ['F5 trên Trang chủ → vẫn `/admin`, cùng nội dung, không về trang đăng nhập', 'P3', 'checklist 17 (F5 khi đang ở màn) · R-14'],
      ['Thu nhỏ cửa sổ (rộng ~800 px) và zoom 80% / 200% → ghi nhận menu, chuông, thẻ có vỡ / bị che không', 'P3', 'checklist 1 · [PENDING Q-HKG-70] responsive'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W7', [
    B('ST', 'Phiên chưa Công bố không sinh thẻ / thông báo', [
      ['Phiên ở Chờ duyệt (chưa Công bố) mời chu_tri → Trang chủ và chuông chu_tri không có gì mới; sau khi quan_ly Công bố thì thẻ và thông báo xuất hiện', 'P1', 'README §1 «công bố thì hệ thống gửi thông báo mời» · IMPACT §5.1 · HKG_VDP_06 · R-59 · [PENDING Q-HKG-237] thẻ · [PENDING Q-HKG-238] thông báo', 'AUTHZ'],
    ]),
    B('AUTHZ', 'Người tham gia nhận thông báo mời', [
      ['thanh_vien là Người tham gia của phiên Công bố → nhận thông báo mời (đối xứng dương của HKG_TCH_22); chu_tri làm đối chứng', 'P1', 'README §1 · R-59 · [PENDING Q-HKG-238]'],
    ]),
    B('EG', 'Thông báo của phiên đã xóa', [
      ['Sau khi phiên bị Hủy rồi Xóa: bấm thông báo mồ côi trong chuông chu_tri → không 5xx, không trắng trang; ghi nhận đích', 'P3', 'HKG_TCH_23 · [PENDING Q-HKG-20] · [PENDING Q-HKG-238] · D-01'],
    ]),
    B('CL', 'Lối về Trang chủ', [
      ['Bấm logo / tên hệ thống ở header khi đang ở màn khác → về Trang chủ `/admin`', 'P3', 'checklist 1 (điều hướng) · chưa quan sát logo bấm được'],
    ]),
  ]),

  U('Miss sếp 18/11 — visual trước khách', [
    B('UI', 'Menu · Lối tắt · Dashboard scroll', [
      ['Menu trái (sidebar mở đủ): mọi nhãn mục/con đọc đủ, không truncate `…`', 'P1', 'miss sếp #1 · CASE-LIST 20261118'],
      ['Khối Lối tắt trên Trang chủ: căn hàng, không chồng/tràn; bấm từng lối → đúng URL', 'P1', 'miss sếp #2 · CASE-LIST 20261118'],
      ['Trang chủ 1440×900: vùng hero + thống kê + lối tắt + phiên hôm nay — ghi nhận / chấm scroll dọc', 'P1', 'miss sếp #3 · CASE-LIST 20261118 · [PENDING Q-HKG-237] nếu design cho scroll'],
    ]),
  ]),
]);
