/**
 * Cây blueprint wave 4 — sheet 10 «Tài liệu phiên - Cấu hình» (tab Tài liệu trong form Tạo mới / Cập nhật phiên họp).
 * Nguồn sự thật cho ID — blueprint và tc-data sinh từ đây (R-53).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec (TLPH_n / «TLPH R<hàng>»), ★happy,
 * [PENDING Q-HKG-n], [Observed …], [security], [lỗi khách #n], [Spec UI cũ], ⚠0 (ngưỡng spec không ghi số).
 * Spec = report khách «Tài liệu phiên họp» viết cho UI cũ → lệch UI iMeeting ghi «Spec mismatch», Observed không tự dùng chấm Fail.
 * Câu hỏi mới Q-HKG-129…165 dùng chung cả wave 4 (bảng ở blueprint_wave4) — một câu có thể gắn lá ở nhiều sheet.
 * Dữ liệu (R-38, R-54): phiên `QA-AUTOTEST <MÃ> <RUN_ID>`, chủ đề/nhóm/file mang hậu tố sau <RUN_ID>; file mẫu lấy từ
 * shared/upload-fixtures (D-03, không copy vào dự án).
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_TLC_', 'Tài liệu phiên - Cấu hình', [
  U('Giao diện tab Tài liệu', [
    B('CL', 'Mặc định & bố cục (mục 1, 8.1, 13.1)', [
      ['admin_A mở «Tạo mới phiên họp» → tab Tài liệu → Thêm chủ đề: «Người duyệt tài liệu chung», khối «Danh sách chủ đề» (ô «Từ khóa» placeholder «Tìm kiếm theo tên chủ đề», Thêm chủ đề, Sắp xếp chủ đề), chủ đề mới tên «Chủ đề chưa đặt tên» + nút xóa, công tắc «Đồng bộ từ phiên họp» Bật · «Cho phép đồng bộ» Tắt · «Tự động duyệt» Bật, «Tên chủ đề *», «Người duyệt tài liệu của chủ đề» (khóa), «Cá nhân/ Đơn vị chuẩn bị», «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu», «Danh sách tài liệu» (Thêm tài liệu · Thêm nhóm tài liệu), lưới Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Hành động', 'P1', '★happy · TLPH_8 · TLPH_9 · TLPH_47 · [Observed KS 2026-10-08]'],
      ['Form «Cập nhật phiên họp» → tab «Tài liệu»: cùng khối như Tạo mới; spec UI cũ có thêm Xóa nhóm, Thay đổi thứ tự nhóm, Đồng bộ chủ đề — ghi nhận có / không', 'P2', 'TLPH_171–172 · [PENDING Q-HKG-139] · [Observed KS 2026-10-08]: tab «Tài liệu», chưa thấy Xóa nhóm / Đồng bộ chủ đề'],
      ['Nhãn theo biên bản («Tự động duyệt tài liệu», «Người duyệt tài liệu của chủ đề này», «tìm kiếm theo tên chủ đề», dấu * ở Tên tài liệu / Tên nhóm) so với UI thật («Tự động duyệt», «Người duyệt tài liệu của chủ đề», «Tìm kiếm theo tên chủ đề», «Tên nhóm tài liệu *») — ghi nhận', 'P3', 'Note TL 09-08-2024 · Note meeting 02/08/2024 · [PENDING Q-HKG-139] · [Observed KS 2026-10-08]'],
      ['Tab / Shift+Tab qua các control theo thứ tự hợp lý; Zoom 80% / 200% không vỡ khung chủ đề và lưới tài liệu', 'P3', 'mục 1 · [PENDING Q-HKG-70]'],
      ['Bấm Xóa / Tải xuống / Xem chi tiết ở lưới tài liệu → trang không tự nhảy xuống tab «Sơ đồ chỗ ngồi»', 'P2', 'Note demo QTTL 11.10.2024 (lỗi cũ)', 'EG'],
      ['Thêm chủ đề + 1 tài liệu → chuyển sang tab Thông tin rồi quay lại → chủ đề và tài liệu vẫn còn', 'P2', 'mục 16', 'EG'],
      ['Chủ đề có 25 tài liệu → lưới cuộn, không phân trang, không vỡ khung', 'P3', 'Note TL 09-08-2024 «scroll thay phân trang»'],
    ]),
  ]),

  U('Chủ đề tài liệu', [
    B('CL', 'Thêm / xóa chủ đề (13.1, 14)', [
      ['admin_A tạo phiên, tab Tài liệu → Thêm chủ đề → Tên `QA-AUTOTEST <MÃ> <RUN_ID> CĐ1` → Lưu phiên → mở lại tab Tài liệu thấy CĐ1', 'P0', '★happy · TLPH_10 · R-38'],
      ['Thêm 3 chủ đề CĐ1, CĐ2, CĐ3 → Lưu → mở lại đủ 3, đúng thứ tự thêm', 'P1', 'TLPH_10'],
      ['Thêm 30 chủ đề (spec «không giới hạn») → lưu được, giao diện không vỡ — ghi nhận số đã thử, 30 không phải ngưỡng', 'P3', 'TLPH_10 · K-01'],
      ['Phiên có 1 chủ đề → Xóa chủ đề → popup «Xác nhận xóa thông tin!» → Đồng ý → chủ đề mất → Lưu → mở lại không còn', 'P1', 'TLPH_271 · TLPH_275'],
      ['3 chủ đề → xóa chủ đề đầu → còn CĐ2, CĐ3 đúng thứ tự sau Lưu', 'P2', 'TLPH_272'],
      ['3 chủ đề → xóa chủ đề giữa → còn CĐ1, CĐ3', 'P2', 'TLPH_274'],
      ['3 chủ đề → xóa chủ đề cuối → còn CĐ1, CĐ2', 'P2', 'TLPH_273'],
      ['Xóa chủ đề → popup xác nhận → Hủy → chủ đề còn nguyên', 'P2', 'TLPH_276'],
      ['Xóa chủ đề đang có 2 tài liệu → Lưu → mở lại: tài liệu đi theo chủ đề — ghi nhận xóa hẳn hay xóa mềm', 'P1', '[PENDING Q-HKG-138] · [PENDING Q-HKG-73]'],
      ['Phiên đã Công bố, chủ đề có tài liệu Đã duyệt → Xóa chủ đề — ghi nhận được hay bị chặn', 'P2', '[PENDING Q-HKG-138]'],
      ['Thêm chủ đề → Đóng form → hộp hỏi hủy thay đổi → Xác nhận → mở lại phiên không có chủ đề; F5 không lưu → không có chủ đề', 'P2', 'TLPH_16–18 · [PENDING Q-HKG-92] · [Observed KS 2026-10-08]: Đóng khi có thay đổi hiện hộp hỏi hủy thay đổi'],
      ['Phiên đã lưu: thêm chủ đề rồi Đóng → có cảnh báo «Bạn đã có thay đổi» / tự lưu nháp không — ghi nhận', 'P3', 'Note meeting 02/08/2024 · TLPH_178–180 · [PENDING Q-HKG-92]'],
    ]),
    B('CL', 'Tên chủ đề (2.1)', [
      ['Xóa hết tên mặc định «Chủ đề chưa đặt tên» để trống Tên chủ đề → Lưu phiên → báo «Tên chủ đề tài liệu là bắt buộc!», phiên không lưu', 'P1', 'TLPH_11 · TLPH_49 · [Observed KS 2026-10-08]: chủ đề mới có tên mặc định'],
      ['Tên toàn khoảng trắng → như để trống', 'P2', 'mục 2.1'],
      ['Tên «  CĐ trim  » → lưu đã cắt khoảng trắng đầu/cuối', 'P3', 'mục 2.1'],
      ['Tên đúng 256 ký tự → lưu đủ 256', 'P1', 'TLPH_54 «Không được dài quá 256 ký tự!»', 'BVA'],
      ['Tên 257 ký tự → báo «Không được dài quá 256 ký tự!», không lưu', 'P1', 'TLPH_54', 'BVA'],
      ['Hai chủ đề cùng tên `QA-AUTOTEST <MÃ> <RUN_ID> CĐ1` trong một phiên → báo «Tên chủ đề đã tồn tại!»', 'P1', 'TLPH_50'],
      ['Trùng khác HOA/thường «cđ1» với «CĐ1» trong một phiên — ghi nhận', 'P3', '[PENDING Q-HKG-76]'],
      ['Tên chủ đề trùng với chủ đề của phiên khác → cho phép', 'P2', 'TLPH_50 (chỉ chặn trong phiên)'],
      ['Tên có số và ký tự đặc biệt `CĐ 1 !@#$%^&*()` → lưu, hiển thị đúng', 'P3', 'TLPH_52–53'],
      ['Tên `<b>CĐ</b><img src=x onerror="document.title=\'XSS\'">` → không thực thi (title không đổi); spec «báo lỗi» — ghi nhận báo lỗi hay lưu dạng text', 'P1', 'TLPH_51 · R-19 · [PENDING Q-HKG-135] · [security]'],
      ['Tên có emoji «CĐ 📁» — ghi nhận', 'P3', '[PENDING Q-HKG-85]'],
      ['Dán (Ctrl+V) chuỗi 300 ký tự → xử lý như gõ tay 257 (báo lỗi / chặn)', 'P3', 'TLPH_55'],
      ['Gõ Telex «Chủ đề ngân sách» → không mất dấu, không nhảy con trỏ', 'P3', 'R-47'],
    ]),
    B('CL', 'Tìm chủ đề (2.6)', [
      ['3 chủ đề «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ còn Beta', 'P1', '★happy · TLPH_37'],
      ['Gõ chuỗi con «eta» → ra Beta', 'P2', 'TLPH_40'],
      ['Gõ «khongco» hoặc email «a@b.vn» → danh sách trống, không lỗi — ghi nhận chữ', 'P2', 'TLPH_38–39'],
      ['Gõ `<b>Beta</b>` → không thực thi, không vỡ giao diện', 'P2', 'TLPH_36 · [security]'],
      ['Xóa từ khóa → hiện lại đủ 3 chủ đề', 'P2', 'mục 2.6'],
      ['Gõ «beta» / «chu de» (khác HOA, không dấu) — ghi nhận', 'P3', '[PENDING Q-HKG-76]'],
      ['Gõ `%` hoặc `_` → không ra toàn bộ chủ đề', 'P3', 'mục 2.6', 'EG'],
      ['Tìm theo tên tài liệu / tên nhóm tài liệu (biên bản bổ sung) — ghi nhận có hay không', 'P2', 'Note TL 09-08-2024 · [PENDING Q-HKG-142]'],
    ]),
    B('CL', 'Sắp xếp chủ đề & nhóm (form Chỉnh sửa)', [
      ['Sắp xếp chủ đề → popup kéo thả CĐ3 lên đầu → Áp dụng → thứ tự mới; Lưu → mở lại giữ', 'P1', 'TLPH_188–189'],
      ['Kéo thả → Đóng popup → thứ tự cũ', 'P2', 'TLPH_189'],
      ['Thay đổi thứ tự 2 nhóm tài liệu → Lưu → mở lại giữ thứ tự mới', 'P2', 'TLPH_172'],
    ]),
  ]),

  U('Người duyệt tài liệu', [
    B('CL', 'Người duyệt tài liệu chung (4.2)', [
      ['Chọn nguoi_duyet_tl ở «Người duyệt tài liệu chung» → hiện thẻ → Lưu phiên → mở lại còn thẻ', 'P0', '★happy · TLPH_19–20 · TLPH_13'],
      ['Gõ một phần tên → danh sách lọc đúng', 'P2', 'TLPH_19'],
      ['Chọn 2 người (nguoi_duyet_tl, thu_ky) → người đã chọn ẩn khỏi danh sách', 'P2', 'TLPH_22'],
      ['Không chọn được cùng một người hai lần', 'P2', 'TLPH_21'],
      ['Gõ tên không tồn tại → «Không tìm thấy kết quả»', 'P3', 'TLPH_23 · [Spec UI cũ]'],
      ['Bỏ thẻ (x) → Lưu → mở lại không còn', 'P2', 'mục 4.2'],
      ['Gõ `<b>x</b>` vào ô tìm → không thực thi; spec «báo lỗi» — ghi nhận', 'P2', 'TLPH_23 · [PENDING Q-HKG-135] · [security]'],
      ['Thẻ người đã chọn hiện trạng thái «chưa tham gia» — ghi nhận nhãn và nghĩa', 'P3', 'TLPH_20 · [PENDING Q-HKG-49]'],
    ]),
    B('CL', 'Tìm kiếm nâng cao «Thêm thành phần tham dự» (14)', [
      ['Mở popup → chế độ Tất cả / Đơn vị / Nhóm → chọn đơn vị «Phòng Công nghệ thông tin» → về thành thẻ', 'P1', '★happy · TLPH_24–27 · D-22'],
      ['Tìm theo tên cá nhân (gõ rồi Enter) → hiện kèm đơn vị cha', 'P2', 'TLPH_28–30 · TLPH_32'],
      ['Tìm bằng chữ thứ hai trở đi của tên → vẫn ra', 'P3', 'TLPH_33'],
      ['Từ khóa không có hoặc là email → «Không có kết quả phù hợp»', 'P3', 'TLPH_31 · TLPH_34'],
    ]),
    B('CL', 'Người duyệt chủ đề (4.2)', [
      ['Tắt Tự động duyệt → chọn nguoi_duyet_tl làm người duyệt CĐ1 → Lưu → mở lại còn', 'P1', '★happy · TLPH_56 · TLPH_48'],
      ['Chọn 2 người duyệt chủ đề', 'P2', 'TLPH_57'],
      ['Không chọn trùng; gõ tên không có → «Không tìm thấy kết quả»', 'P3', 'TLPH_58–59'],
      ['CĐ1 người duyệt nguoi_duyet_tl, CĐ2 người duyệt thu_ky → lưu đúng từng chủ đề', 'P2', 'TLPH_14'],
    ]),
  ]),

  U('Người chuẩn bị & người truy cập', [
    B('CL', 'Cá nhân/đơn vị chuẩn bị (4.2)', [
      ['Chọn thanh_vien làm người chuẩn bị CĐ1 → Lưu → mở lại còn', 'P1', '★happy · TLPH_60'],
      ['Để trống người chuẩn bị → người tạo phiên là người chuẩn bị (xem cột «Thành phần chuẩn bị» ở Quản trị phiên)', 'P1', 'TLPH_7 · TLPH_12 · [Observed cột Thành phần chuẩn bị]'],
      ['Chọn đơn vị «Phòng Công nghệ thông tin» → thẻ đơn vị', 'P2', 'TLPH_62–63'],
      ['Chọn nhiều (thanh_vien, ho_tro)', 'P2', 'TLPH_64'],
      ['Không chọn trùng; gõ tên không có → «Không tìm thấy kết quả»', 'P3', 'TLPH_61 · TLPH_65'],
      ['Người chuẩn bị (cá nhân / người chuẩn bị của đơn vị) nhận thông báo khi được gán — ghi nhận kênh và chữ', 'P2', 'TLPH_15 · TLPH_63 · [PENDING Q-HKG-134]'],
    ]),
    B('CL', 'Cá nhân/đơn vị/nhóm truy cập chủ đề (4.2)', [
      ['Truy cập CĐ1 = thanh_vien → thanh_vien thấy tài liệu Đã duyệt của CĐ1, ho_tro (thành phần phiên) không thấy', 'P1', '★happy · TLPH_67–68'],
      ['Để trống truy cập → mọi thành phần phiên thấy tài liệu Đã duyệt', 'P1', 'TLPH_12 · TLPH_67'],
      ['Chọn nhiều, không chọn trùng', 'P3', 'TLPH_70–73'],
      ['Bật «Đồng bộ từ phiên họp» (mặc định Bật) → chủ trì, thư ký, người tham gia, khách mời, hỗ trợ tự vào ô truy cập, không xóa được', 'P1', 'TLPH_44'],
      ['Thêm tay nguoi_uy_quyen (ngoài thành phần) vào truy cập → Tắt «Đồng bộ từ phiên họp» → thành phần bị gỡ, nguoi_uy_quyen còn', 'P1', 'TLPH_45–46'],
      ['Đồng bộ đang Bật, thêm ho_tro ở tab Thông tin → ô truy cập tự có ho_tro', 'P2', 'TLPH_44 · Note TL 09-08-2024 · [PENDING Q-HKG-102]'],
      ['Truy cập chủ đề đồng bộ xuống truy cập của tài liệu / nhóm thêm sau', 'P2', 'TLPH_87 · Note meeting 02/08/2024'],
    ]),
  ]),

  U('Công tắc chủ đề & luồng duyệt', [
    B('CL', 'Toggle «Tự động duyệt» điều khiển Người duyệt chủ đề (8.3)', [
      ['Mặc định Bật → ô «Người duyệt tài liệu của chủ đề» bị vô hiệu', 'P1', '★happy · TLPH_47 · Note TL 09-08-2024 · [Observed KS 2026-10-08]'],
      ['Tắt → ô Người duyệt chủ đề mở', 'P1', 'TLPH_48'],
      ['Đã chọn người duyệt chủ đề → Bật lại → ghi nhận người đã chọn bị xóa hay giữ (mờ), lưu ra sao', 'P2', '[PENDING Q-HKG-136]', 'EG'],
      ['Tắt → Lưu → mở lại vẫn Tắt', 'P2', 'mục 8.1'],
      ['Bấm nhanh 2 lần → về trạng thái ban đầu; Focus + Space đổi trạng thái', 'P3', 'mục 8.1'],
    ]),
    B('DT', 'Tự động duyệt × người duyệt chung × người duyệt chủ đề → trạng thái tài liệu', [
      ['Tự động Bật, không người duyệt chung → tài liệu thanh_vien (người chuẩn bị) tải lên ở «Đã duyệt»', 'P0', 'TLPH_12 · TLPH_47'],
      ['Tự động Bật, có người duyệt chung → tài liệu không qua người duyệt chung (Đã duyệt)', 'P1', 'TLPH_47 · Note meeting 02/08/2024 · mâu thuẫn TLPH_13 · [PENDING Q-HKG-136]'],
      ['Tự động Tắt, chỉ có người duyệt chung → «Chờ duyệt»; người duyệt chung duyệt → «Đã duyệt»', 'P0', 'TLPH_13 · thao tác duyệt ở sheet 12 · L-01'],
      ['Tự động Tắt, chỉ có người duyệt chủ đề → người duyệt chủ đề duyệt → «Đã duyệt»', 'P1', 'TLPH_14'],
      ['Tự động Tắt, có cả hai → người duyệt chủ đề duyệt trước, người duyệt chung duyệt sau mới «Đã duyệt»', 'P0', 'TLPH_15 · TLPH_48'],
      ['Tự động Tắt, không người duyệt nào → ghi nhận trạng thái tài liệu', 'P1', '[PENDING Q-HKG-136]'],
      ['chu_tri tải tài liệu lên khi có người duyệt → mặc định «Đã duyệt»', 'P1', 'Note demo QTTL 04.10.2024 · README §4.2'],
    ]),
    B('ST', 'Vòng đời tài liệu (README §4.2)', [
      ['Chờ duyệt → người duyệt chủ đề Từ chối kèm lý do → «Từ chối», người chuẩn bị thấy lý do', 'P1', 'README §4.2 · TLPH_2 · L-01'],
      ['Từ chối → người chuẩn bị sửa / tải lại → về «Chờ duyệt» — ghi nhận', 'P2', 'README §4.2 · [PENDING Q-HKG-143]'],
      ['Đã duyệt → người chuẩn bị không sửa / xóa được tài liệu đó', 'P1', 'TLPH_4 «chỉ TL chưa duyệt»'],
      ['Tài liệu gửi lên → người duyệt nhận «Bạn có tài liệu mới cần duyệt!»', 'P2', 'Note demo QTTL 04.10.2024 · [PENDING Q-HKG-134]'],
    ]),
    B('CL', 'Toggle «Cho phép đồng bộ» chủ đề vào nội dung (8.3)', [
      ['Bật cho CĐ1 có 1 tài liệu → tài liệu hiện ở «Tài liệu thuộc nội dung» của `ND1 QA`, người truy cập đồng bộ theo', 'P1', '★happy · TLPH_41 · Note TL 09-08-2024 · [PENDING Q-HKG-102]'],
      ['Tắt → tài liệu gỡ khỏi nội dung', 'P2', 'TLPH_42'],
      ['Đang Bật, thêm tài liệu mới vào chủ đề → nội dung tự cập nhật', 'P2', 'TLPH_43'],
      ['Form Chỉnh sửa: nút «Đồng bộ chủ đề» → «Đồng bộ chủ đề thành công»', 'P2', 'TLPH_190 · [Spec UI cũ]'],
      ['Hai hàng không mã, kỳ vọng trống trong report — ghi nhận hành vi', 'P3', 'TLPH R65 · TLPH R66 · [PENDING Q-HKG-140]'],
    ]),
    B('DT', 'Công tắc «Chuẩn bị tài liệu sau khi công bố» — hiệu lực lên người chuẩn bị', [
      ['Tắt → thanh_vien (người chuẩn bị) tải tài liệu khi phiên Chờ duyệt (chưa công bố) → được', 'P1', 'TSP-BR11 · README §4.1 · HKG_REG_015 · công tắc kiểm ở HKG_TSP_105–109'],
      ['Tắt → sau Công bố vẫn tải được', 'P1', 'TSP-BR11'],
      ['Bật → trước Công bố bị chặn — ghi nhận cách chặn (ẩn nút / báo lỗi / API 4xx)', 'P1', 'TSP-BR11 · HKG_REG_016 · [PENDING Q-HKG-141]'],
      ['Bật → sau Công bố tải được', 'P1', 'TSP-BR11'],
    ]),
    // Nối cuối UC-05 (UC cuối của sheet TLC — w4-plan.js cắt ucs.slice(0, 5)) để ID cũ giữ nguyên (R-64)
    B('EG', 'Bổ sung sau Jordan review 2026-10-08', [
      ['«Đồng bộ từ phiên họp» Tắt → gỡ thẻ «Hỗ trợ» → Lưu → Bật lại → ô truy cập đủ 4 thành phần → Lưu → mở lại', 'P2', 'TLPH_44–46 · R-46 · [Jordan W4 #7]', 'CL'],
      ['Form «Tạo mới phiên họp»: thêm chủ đề (tên, Tự động duyệt Tắt, người chuẩn bị) rồi Lưu một lần → mở lại đủ', 'P1', 'TLPH_8 · TLPH_10 · [PENDING Q-HKG-148] · [Jordan W4 #8]', 'CL'],
      ['Hai chủ đề cùng tên mặc định «Chủ đề chưa đặt tên» → Lưu → báo trùng tên', 'P2', 'TLPH_50 (BR01 trùng tên) · [Observed KS 2026-10-08]: chủ đề mới có tên mặc định · [Jordan W4 TC phát sinh]'],
      ['Giữ tên mặc định «Chủ đề chưa đặt tên» → Lưu → mở lại — ghi nhận', 'P3', 'TLPH_11 · TLPH_49 · [Observed KS 2026-10-08] · [Jordan W4 TC phát sinh]'],
      ['Tự động duyệt Tắt, có cả hai người duyệt → người duyệt chung duyệt trước tầng chủ đề → chưa «Đã duyệt»', 'P1', 'TLPH_15 · L-01 · [Jordan W4 #2]', 'DT'],
    ]),
  ]),

  U('Thêm tài liệu (upload)', [
    B('CL', 'Popup Thêm tài liệu (14)', [
      ['Thêm tài liệu → chọn `valid/` PDF 1MB (shared/upload-fixtures) → «File chờ xác nhận (1)» → Xác nhận → hiện ở lưới → Lưu phiên → mở lại còn, tải về đúng nội dung (so hash)', 'P0', '★happy · TLPH_75–76 · D-03 · [Observed KS 2026-10-08]: 3/3 lượt file mất sau Lưu (files = []) — FAIL tiềm năng, chưa log bug'],
      ['Popup «Thêm tài liệu»: chữ «Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp.», vùng kéo thả / bấm chọn, danh sách đuôi, «Tối đa 50MB», nút «Chọn từ thư viện tài liệu», khối «File chờ xác nhận (n)» mỗi file có Xem · Tải xuống, Hủy · Xác nhận — chép nguyên văn; Hủy → không gắn file nào', 'P2', 'TLPH_75 · [Observed KS 2026-10-08] · [Spec UI cũ: 2 lựa chọn Tải lên từ thiết bị / Chọn từ thư viện]'],
      ['Hộp chọn file lọc theo định dạng — ghi nhận `accept` thật và so với danh sách popup hiện «txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, webp, svg, mov, mp3, mp4, pptx, ppt»', 'P1', 'TLPH_77 · [PENDING Q-HKG-129] · [Observed KS 2026-10-08]'],
    ]),
    B('EP', 'Định dạng file (10.1) — mỗi đuôi một case', [
      ['Tải `.docx` → nhận', 'P1', 'TLPH_77 · TLPH_139'],
      ['Tải `.xlsx` và `.xls`, `.doc` → nhận', 'P2', 'TLPH_77'],
      ['Tải ảnh `.jpg` / `.png` → nhận', 'P2', 'TLPH_77 «img» · TLPH_139'],
      ['Tải video `.mp4` → nhận', 'P2', 'TLPH_77 «video» · TLPH_139'],
      ['Tải `.pptx` / `.ppt` — TLPH_77 không có, TLPH_139 có — ghi nhận', 'P1', '[PENDING Q-HKG-129]'],
      ['Tải `.txt`, `.mp3`, `.mov`, `.webp`, `.svg` (chỉ TLPH_139 có) — ghi nhận từng đuôi', 'P2', '[PENDING Q-HKG-129]'],
      ['Tải `.html` → bị chặn', 'P1', 'Note demo QTTL 04.10.2024 «không dùng file html» · [security]'],
      ['Tải `.exe` → bị chặn, báo lỗi rõ', 'P0', 'mục 10.1 · [Jordan W4 #33] QA bỏ lane security — kiểm chức năng, chạy lượt thường'],
      ['File `.exe` đổi đuôi thành `.pdf` (mime-mismatch/) → cho nhận theo đuôi', 'P0', 'mục 10.1 · D-99 / N-24 · [security]'],
      ['File không có đuôi → bị chặn hoặc báo lỗi', 'P2', 'mục 10.1'],
      ['File hai đuôi `bao-cao.pdf.exe` → bị chặn', 'P1', 'mục 10.1 · [security]'],
      ['Đuôi viết HOA `.PDF` → xử lý như `.pdf`', 'P3', 'mục 10.1'],
    ]),
    B('BVA', 'Dung lượng (10.1)', [
      ['File 0 byte (empty/) → bị chặn, toast «File rỗng, không thể tải lên», không thêm vào «File chờ xác nhận»', 'P1', 'mục 10.1 · K-02 · [Observed KS 2026-10-08]'],
      ['File đúng [MAX_SIZE] → nhận', 'P1', '⚠0 · [PENDING Q-HKG-26] · [Observed KS 2026-10-08]: popup ghi «Tối đa 50MB» — chưa dùng làm ngưỡng (§13 câu 3)'],
      ['File [MAX_SIZE]+1 byte → chặn, báo lỗi rõ, không 5xx / 413 trang trắng', 'P1', '⚠0 · [PENDING Q-HKG-26] · R-28'],
      ['File [MAX_SIZE]−1 byte → nhận', 'P2', '⚠0 · [PENDING Q-HKG-26]'],
    ]),
    B('EP', 'Nhiều file (10.2)', [
      ['Chọn 3 file (pdf, docx, xlsx) một lần → đủ 3 dòng ở lưới', 'P1', '★happy · TLPH_76 · mục 10.2'],
      ['Chọn đúng [MAX_FILES] file một lần → nhận đủ', 'P2', '⚠0 · [PENDING Q-HKG-130]', 'BVA'],
      ['Chọn [MAX_FILES]+1 file → chặn, báo lỗi', 'P2', '⚠0 · [PENDING Q-HKG-130]', 'BVA'],
      ['Tổng dung lượng lô vượt [MAX_TOTAL_SIZE] → chặn, báo lỗi', 'P2', '⚠0 · [PENDING Q-HKG-130]', 'BVA'],
      ['Lô lẫn hợp lệ + không hợp lệ (pdf + exe) → `.exe` không lọt; ghi nhận nhận phần hợp lệ hay chặn cả lô', 'P1', 'mục 10.2 · [security]'],
      ['Tải file trùng tên với file đã có trong chủ đề — ghi nhận ghi đè / thêm (1) / báo lỗi', 'P2', '[PENDING Q-HKG-137]'],
      ['Cùng một file tải vào 2 chủ đề khác nhau → cho phép', 'P3', 'mục 10.2'],
      ['Lưới 3 file trước khi Lưu → xóa file đầu / giữa / cuối → đúng file mất', 'P2', 'mục 10.2 · TLPH_82'],
    ]),
    B('EG', 'Dữ liệu thăm dò (K-02)', [
      ['PDF hỏng cắt 50% (corrupted/) → nhận hay chặn; mở xem không treo, không 5xx', 'P2', 'K-02 · R-28'],
      ['Tên file 255 ký tự (filename-edge/) → lưới hiển thị cắt «…» có tooltip, tải về đủ tên', 'P2', 'K-02 · [PENDING Q-HKG-131]'],
      ['Tên file «Báo cáo quý 3 #&%;.pdf» → giữ nguyên tên có dấu và ký tự đặc biệt khi hiển thị và tải về', 'P2', 'TLPH_155 · filename-edge/'],
      ['Tên file có emoji «📄 tai-lieu.pdf» — ghi nhận', 'P3', 'R-36 · [PENDING Q-HKG-85]'],
    ]),
    B('CL', 'Chọn từ thư viện tài liệu cá nhân', [
      ['Tải trước `QA-AUTOTEST <MÃ> <RUN_ID> TV.pdf` vào Thư viện tài liệu → popup Thêm tài liệu → «Chọn từ thư viện tài liệu» → chọn → hiện ở lưới', 'P1', '★happy · TLPH_78 · D-15 · R-38 · [Observed KS 2026-10-08]'],
      ['Chọn nhiều file từ thư viện', 'P2', 'TLPH_79'],
      ['Tìm theo tên file trong popup thư viện; không có → «Không tìm thấy kết quả»', 'P2', 'TLPH_80'],
      ['Xóa file gốc trong thư viện sau khi đã gắn vào phiên → tài liệu phiên còn hay mất — ghi nhận', 'P2', '[PENDING Q-HKG-145]'],
    ]),
  ]),

  U('Sửa tài liệu (popup «Sửa tài liệu»)', [
    B('CL', 'Popup Sửa tài liệu (14)', [
      ['Nút hàng tài liệu (Observed: Đổi tên · Xem file · Thêm hành động) → mở popup «Sửa tài liệu» (ghi đường mở thật): Tên, xóa / tải / sửa file, toggle «Tài liệu không công khai», Hạn truy cập dd/mm/yyyy, Truy cập, Lưu, Hủy → thêm thanh_vien vào Truy cập → Lưu → «Lưu tài liệu thành công»', 'P1', '★happy · TLPH_85–87'],
      ['Truy cập mặc định kế thừa từ chủ đề', 'P2', 'TLPH_87'],
      ['Sửa rồi Hủy → không đổi gì', 'P2', 'TLPH_89'],
      ['Bấm ra ngoài popup / Esc — ghi nhận', 'P3', 'TLPH_90 · [PENDING Q-HKG-68]'],
      ['Tên tài liệu để trống → không lưu được (dấu *)', 'P2', 'Note TL 09-08-2024 · mục 2.1'],
      ['Tên tài liệu dài [MAX_LEN] / [MAX_LEN]+1', 'P2', '⚠0 · [PENDING Q-HKG-131]', 'BVA'],
    ]),
    B('DT', 'Không công khai × truy cập', [
      ['Bật «Tài liệu không công khai», truy cập = thanh_vien → chỉ thanh_vien thấy; ho_tro (thành phần phiên) không thấy', 'P1', 'TLPH_91'],
      ['Tắt → mọi thành phần phiên thấy', 'P1', 'TLPH_92'],
      ['Thêm nguoi_uy_quyen (không có quyền chủ đề) vào truy cập tài liệu → người đó thấy tài liệu', 'P2', 'Note meeting 02/08/2024'],
      ['Người duyệt chung với tài liệu không công khai: chỉ xem trước khi duyệt, không tải — ghi nhận sau khi duyệt', 'P2', 'TLPH_2 · [PENDING Q-HKG-143]'],
    ]),
    B('BVA', 'Hạn truy cập (5)', [
      ['Không chọn hạn → tài liệu xem được không giới hạn', 'P1', '★happy · TLPH_96 · Note meeting 02/08/2024'],
      ['Chọn hạn = ngày mai (tính lúc chạy) → lưu, hiển thị dd/mm/yyyy', 'P1', 'TLPH_93–94 · R-61'],
      ['Ngày hôm qua bị vô hiệu trên lịch', 'P1', 'TLPH_93'],
      ['Chọn hạn = hôm nay — ghi nhận chọn được không', 'P1', 'TLPH_93 «từ ngày hiện tại» · [PENDING Q-HKG-133]'],
      ['Phiên họp sau 7 ngày, chọn hạn = ngày mai (trước ngày họp) → TLPH_95 «chỉ > ngày phiên» chặn — ghi nhận', 'P1', 'TLPH_95 · mâu thuẫn TLPH_93 · [PENDING Q-HKG-133]'],
      ['Gõ tay «31/02/2027», «abc» → không nhận / báo lỗi', 'P2', 'mục 5', 'EP'],
      ['Tài liệu đã hết hạn → thanh_vien không xem được; người có quyền sửa hạn vẫn thấy ở màn Quản trị', 'P2', 'TLPH_95 · Note demo QTTL 11.10.2024 · [PENDING Q-HKG-133]'],
    ]),
  ]),

  U('Nhóm tài liệu', [
    B('CL', 'Popup «Nhóm tài liệu» (14)', [
      ['Thêm nhóm tài liệu → popup «Nhóm tài liệu» (Tên nhóm tài liệu *, Danh sách tài liệu + Thêm tài liệu, Hạn truy cập, công tắc «Nhóm tài liệu không công khai», Cá nhân/ Đơn vị/ Nhóm truy cập, «Đồng bộ từ chủ đề», Lưu · Hủy) → tên `QA-AUTOTEST <MÃ> <RUN_ID> Nhóm1` + 2 file (pdf, docx) → Lưu → «Lưu nhóm tài liệu thành công», nhóm hiện trong chủ đề', 'P1', '★happy · TLPH_103–107 · [Observed KS 2026-10-08]'],
      ['Hủy → không tạo nhóm; spec toast «Lưu nhóm tài liệu không thành công» — ghi nhận chữ', 'P3', 'TLPH_108 · [PENDING Q-HKG-144]'],
      ['Hộp chọn file của nhóm chỉ hiện doc, docx, xls, xlsx, pdf (ảnh bị ẩn) — khác tài liệu đơn — ghi nhận', 'P1', 'TLPH_105 · [PENDING Q-HKG-129]'],
      ['Nhóm không có file nào → Lưu — ghi nhận', 'P2', '[PENDING Q-HKG-144]'],
      ['Xóa 1 trong 2 file của nhóm → còn file kia sau Lưu', 'P2', 'TLPH_104'],
    ]),
    B('BVA', 'Tên nhóm (2.1)', [
      ['Tên nhóm trống → «Không thể để trống!»', 'P1', 'TLPH_113', 'CL'],
      ['Tên nhóm toàn khoảng trắng → «Không thể để trống!»', 'P2', 'TLPH_115', 'CL'],
      ['Tên «  Nhóm trim  » → lưu đã cắt', 'P3', 'TLPH_114', 'CL'],
      ['Tên nhóm 256 ký tự → lưu được', 'P1', 'TLPH_116 «không vượt quá 256 ký tự» (bước test ghi 265)'],
      ['Tên nhóm 257 ký tự → «Tên nhóm tài liệu không vượt quá 256 ký tự!»', 'P1', 'TLPH_116'],
      ['Tên `<img src=x onerror="document.title=\'XSS\'">` → không thực thi', 'P2', 'R-19 · [PENDING Q-HKG-135] · [security]', 'EG'],
      ['Hai nhóm trùng tên trong một chủ đề — ghi nhận', 'P3', '[PENDING Q-HKG-144]', 'EG'],
    ]),
    B('DT', 'Nhóm: không công khai × hạn × truy cập', [
      ['Bật không công khai, truy cập = thanh_vien → chỉ thanh_vien thấy nhóm; truy cập kế thừa chủ đề, thêm được người', 'P2', 'TLPH_117–120 · TLPH_125–128'],
      ['Hạn = ngày mai → lưu; không hạn → không giới hạn', 'P2', 'TLPH_121–124 · R-61'],
    ]),
  ]),

  U('Xem · tải · đổi tên · xóa tài liệu', [
    B('CL', 'Xem tài liệu (dialog)', [
      ['Xem chi tiết PDF → dialog toàn màn, có < >, Tải về, Toàn màn hình', 'P1', '★happy · TLPH_129–133'],
      ['Xem `.docx`, `.xlsx` → hiển thị đúng', 'P2', 'TLPH_133'],
      ['Xem ảnh `.jpg`: xoay 90°, phóng to / thu nhỏ, đặt lại; xem `.mp4` / `.mp3`: tua được', 'P3', 'TLPH_148–153'],
      ['Xem `.pptx` / `.ppt` — ghi nhận', 'P2', 'TLPH_134 · [lỗi khách #4256]'],
      ['< > đi vòng đầu ↔ cuối; chủ đề có 1 tài liệu thì không có < >', 'P3', 'TLPH_141–143'],
      ['Tải lên và xem file Word 45–50MB — ghi nhận thời gian mở, không chấm ngưỡng', 'P3', 'TLPH_154 · [lỗi khách #4310] · K-01'],
      ['Xem SVG có `<script>` (security/) → script không chạy (title không đổi)', 'P1', 'mục 10 bảo mật upload · R-19 · [security]'],
    ]),
    B('CL', 'Tải xuống', [
      ['Tải tài liệu → tên + đuôi đúng, nội dung khớp (so hash)', 'P1', '★happy · TLPH_155'],
      ['Tên file `<script>alert(1)</script>.pdf` → tải về giữ tên + đuôi gốc, không thực thi', 'P2', 'TLPH_156 · [security]'],
      ['Tải nhóm → file `.zip` mang tên nhóm, đủ file, tên file bên trong đúng', 'P1', 'TLPH_157 · Note TL 09-08-2024 (lỗi sai tên trong zip)'],
    ]),
    B('CL', 'Đổi tên tài liệu (2.1)', [
      ['Sửa tên → tích V → tên mới, giữ đuôi', 'P1', '★happy · TLPH_158'],
      ['Sửa tên → X → về tên cũ', 'P2', 'TLPH_159'],
      ['Tên trống hoặc toàn khoảng trắng → không cho lưu', 'P2', 'TLPH_160–161'],
      ['Trùng tên cùng đuôi → popup «Cập nhật tên tệp» đề xuất `…_(1)` → Xác nhận → tên thêm (1)', 'P1', 'TLPH_164'],
      ['Popup trùng tên → Hủy / X → về tên cũ', 'P2', 'TLPH_165'],
      ['Trùng tên khác đuôi → cho phép', 'P3', 'TLPH_163'],
      ['Tên chứa `<script>` → lưu và hiển thị dạng text', 'P2', 'TLPH_170 · [security]'],
    ]),
    B('CL', 'Xóa tài liệu', [
      ['Xóa tài liệu → xác nhận → mất khỏi lưới; Lưu → mở lại không còn', 'P1', 'TLPH_82 · README §4.2'],
    ]),
  ]),

  U('Quyền theo vai trò & an toàn thông tin', [
    B('AUTHZ', 'Vai trò × tài liệu (TLPH_1–7)', [
      ['chu_tri xem / tải tài liệu Đã duyệt', 'P1', 'TLPH_1'],
      ['thu_ky xem / tải tài liệu Đã duyệt', 'P1', 'TLPH_1'],
      ['nguoi_duyet_tl (duyệt chung) xem, duyệt / từ chối tài liệu Chờ duyệt, không có nút tải', 'P1', 'TLPH_2 · [PENDING Q-HKG-49]'],
      ['nguoi_duyet_tl là người duyệt CĐ1 → không duyệt được tài liệu CĐ2', 'P1', 'TLPH_3'],
      ['thanh_vien (người chuẩn bị) thêm / sửa / xóa tài liệu chưa duyệt của mình; tài liệu của người khác không có nút sửa / xóa', 'P1', 'TLPH_4 · Note demo QTTL 04.10.2024'],
      ['Người chuẩn bị cho đơn vị (thành viên Phòng Công nghệ thông tin) thấy tài liệu chưa duyệt của đơn vị — ghi nhận', 'P2', 'TLPH_5 · [PENDING Q-HKG-01]'],
      ['thanh_vien (không chuẩn bị) chỉ xem / tải tài liệu Đã duyệt được gán, không thấy Chờ duyệt', 'P1', 'TLPH_6'],
      ['ho_tro và khách mời — ghi nhận quyền thật (khách mời chưa có tài khoản)', 'P2', 'HKG_SM_64 · [PENDING Q-HKG-01]'],
      ['nguoi_uy_quyen (không thuộc phiên) → không thấy tài liệu phiên', 'P0', 'mục 19 · R-59'],
    ]),
    B('EG', 'ATTT (19) — chỉ chạy khi gọi tên lane security', [
      ['IDOR: thanh_vien gọi API tải tài liệu của phiên khác (id lấy bằng admin_A) → 4xx, kỳ vọng 403, KHÔNG 2xx', 'P0', 'R-60 · [security]'],
      ['Chưa đăng nhập mở URL file trực tiếp → không tải được', 'P0', 'mục 10 · [security]'],
      ['thanh_vien gọi API (cURL) thêm / xóa tài liệu ở chủ đề không được giao → 4xx, kỳ vọng 403, KHÔNG 2xx; lỡ 2xx thì dọn bản ghi', 'P0', 'R-60 · [security]'],
      ['thanh_vien gọi API tải tài liệu «không công khai» không được gán → 4xx, KHÔNG 2xx', 'P1', 'R-60 · [security]'],
      ['Tên file `../../etc/passwd.pdf` → server làm sạch tên, không thoát thư mục', 'P1', 'security/ · [security]'],
      ['File thử EICAR đổi đuôi `.pdf` → bị chặn — ghi nhận nếu không quét', 'P2', '[PENDING Q-HKG-132] · [security]'],
    ]),
    B('EG', 'Lưu phiên & đồng thời', [
      ['Gửi Duyệt phiên có 2 chủ đề, 3 tài liệu → mở lại đủ', 'P2', 'TLPH_271–275 (Lưu nháp / Gửi duyệt)'],
      ['Bấm Lưu 2 lần nhanh → không nhân đôi chủ đề / tài liệu', 'P2', 'mục 13.1'],
      ['Hai admin cùng sửa tab Tài liệu của một phiên — ghi nhận ghi đè', 'P3', '[PENDING Q-HKG-81]'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W4', [
    B('CL', 'TC phát sinh sau review (R-64 — nối cuối)', [
      ['Tải PDF vào phiên Công bố → Lưu → mở lại còn file, GET cấu hình có file, SHA-256 khớp (case gốc «file mất sau Lưu» ở phiên Công bố)', 'P0', 'TLPH_75–76 · R-55 · [Observed KS 2026-10-08]: file mất sau Lưu ở phiên Công bố · [Jordan W4 #20]'],
      ['Hạn truy cập gõ tay «abc» → không nhận', 'P2', 'mục 5 · R-51 · tách từ HKG_TLT_51 · [Jordan W4 #22]', 'EP'],
      ['Đổi tên tại lưới thành 3 dấu cách → không cho lưu', 'P2', 'TLPH_161 · tách từ HKG_TLT_79 · [Jordan W4 #23]'],
      ['Đổi tên tại lưới → Lưu phiên → mở lại vẫn tên mới', 'P1', 'TLPH_158 · [Jordan W4 #37]'],
      ['Popup «Sửa tài liệu»: tên toàn khoảng trắng → không lưu được (như để trống)', 'P2', 'mục 2.1 · Note TL 09-08-2024 · [Jordan W4 TC phát sinh]'],
    ]),
  ]),
]);
