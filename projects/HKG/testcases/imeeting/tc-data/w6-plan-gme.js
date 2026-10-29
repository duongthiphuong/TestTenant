/**
 * Cây blueprint wave 6 — sheet 08 «Giấy mời & Email» (form «Cập nhật phiên họp» › khối «Giấy mời», «Cấu hình gửi Email»; màn chờ người dự).
 * Nguồn sự thật cho ID (R-53). Cổng 2 — QA ủy quyền (D-30).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec (BMTPH_x «Giấy mời trong phiên họp», CHGES_x «Cấu hình gửi Email/SMS»,
 * kèm số lỗi khách «#n» nếu report có), ★happy, [PENDING Q-HKG-n], [Observed KS 2026-10-08], [security], «Spec mismatch».
 * Spec = report khách viết cho UI cũ → lệch UI iMeeting ghi «Spec mismatch», Observed không tự dùng chấm Fail.
 * Bảng rich text CHGES_44–148 gộp theo nhóm công cụ (D-30 mục 4); dòng spec «Fail» / «Untest» vẫn thành lá (lỗi cũ cần kiểm lại).
 * Dữ liệu (R-38, R-54): phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên`, tệp / giấy mời `QA-AUTOTEST <MÃ> <RUN_ID> …` — dọn ngay sau case.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_GME_', 'Giấy mời & Email', [
  U('Lối vào & quyền', [
    B('AUTHZ', 'Vai trò × khối Giấy mời / Email (BMTPH_2, CHGES_2)', [
      ['admin_A: form «Cập nhật phiên họp» › tab «Thông tin phiên họp» có khối «Giấy mời» (Tạo mới giấy mời · Tải lên giấy mời · ô «Tìm kiếm theo tên giấy mời» · bảng Tiêu đề · Hành động · rỗng «Không có hồ sơ để hiển thị») và khối «Cấu hình gửi Email» (công tắc «Gửi Email»)', 'P1', '★happy · BMTPH_2 · CHGES_2 · [Observed KS 2026-10-08]'],
      ['Form Thêm mới phiên và form Sửa phiên Bản nháp: ghi nhận có khối «Giấy mời» / «Cấu hình gửi Email» không (khảo sát chỉ thấy ở form Sửa phiên Công bố)', 'P2', 'BMTPH_2 · CHNND_158 · [Observed KS 2026-10-08]', 'EG'],
      ['thanh_vien (thành phần phiên Công bố): màn chờ chỉ có «Xem giấy mời · Tải giấy mời», không có Sửa / Xóa / Tải lên; danh sách phiên không cho mở form Sửa phiên', 'P0', '[Observed KS 2026-10-08] · Q-HKG-94'],
      ['chu_tri (thấy danh sách phiên): ghi nhận có mở được form Sửa phiên và thao tác giấy mời của phiên mình chủ trì không', 'P2', '[PENDING Q-HKG-94]'],
      ['Tài khoản không có quyền Sửa phiên họp → không thêm / xóa được giấy mời', 'P2', '[PENDING Q-HKG-01] · [PENDING Q-HKG-167] chưa có tài khoản chia quyền'],
      ['Chưa đăng nhập mở thẳng URL tải giấy mời đã chép → không nhận được nội dung tệp, về `/auth/login`', 'P1', 'R-14 · mục 19 checklist'],
    ]),
  ]),

  U('Danh sách & tìm giấy mời', [
    B('CL', 'Bảng giấy mời, ô tìm (BMTPH_1–5)', [
      ['Tổng thể khối Giấy mời: font, chính tả, căn lề; zoom 80% / 200% không vỡ', 'P3', 'BMTPH_1'],
      ['Phiên có 2 giấy mời (1 tải lên, 1 tạo mới): bảng 2 dòng, cột Tiêu đề đúng tên, cột Hành động đủ 6 nút; ghi nhận thứ tự dòng', 'P2', 'BMTPH_2 #3960 · [Observed KS 2026-10-08] · [PENDING Q-HKG-72] thứ tự'],
      ['Tìm tên giấy mời đầy đủ → chỉ dòng đó', 'P1', '★happy · BMTPH_3'],
      ['Tìm chuỗi con `<RUN_ID>` → mọi giấy mời chứa chuỗi; xóa từ khóa → bảng về đủ', 'P2', 'BMTPH_4'],
      ['Tìm tên không tồn tại → bảng rỗng; UI «Không có hồ sơ để hiển thị» ≠ spec «Không có dữ liệu nào để hiển thị»', 'P2', 'BMTPH_5 · [Observed KS 2026-10-08] · Spec mismatch'],
      ['Tìm chữ thường / không dấu với tên có dấu — ghi nhận', 'P3', '[PENDING Q-HKG-76]', 'EP'],
      ['Từ khóa `%`, `_`, `</td>` → không lỗi, ô tìm hiện nguyên văn', 'P3', '[PENDING Q-HKG-135]', 'EG'],
    ]),
  ]),

  U('Tạo mới giấy mời bằng trình soạn', [
    B('CL', 'Giao diện trình soạn (BMTPH_38–39)', [
      ['Bấm «Tạo mới giấy mời» → trình soạn «Tạo mới giấy mời họp»: thanh công cụ Open · Mở biểu mẫu · Cập nhật thông tin · Undo · Redo · Image · Table · Link · Bookmark · Table of Contents · Find · Xuất · Xuất PDF; chân Lưu · Hủy; font mặc định Calibri 11; chính tả, zoom', 'P2', 'BMTPH_38 · BMTPH_39 #3964 · [Observed KS 2026-10-08]'],
      ['Nhãn công cụ tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) và «Xuất / Xuất PDF» ≠ spec «Mở · Hoàn tác · Làm lại · Hình ảnh · Bảng · Liên kết · Tải xuống · Tải xuống PDF» — ghi nhận', 'P3', 'BMTPH_39–48 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-188]'],
    ]),
    B('CL', 'Thanh công cụ (BMTPH_40–48)', [
      ['Open: chọn tệp Word .docx (và .doc) → nội dung tệp hiện ở vùng soạn', 'P1', 'BMTPH_40 · BMTPH_52 · [Observed KS 2026-10-08: nút Open]'],
      ['Open: chọn tệp .pdf → không nạp vào vùng soạn (spec chỉ Doc, Docx); chép chữ báo nếu có', 'P2', 'BMTPH_52', 'EP'],
      ['Undo / Redo (và Ctrl+Z / Ctrl+Y): gõ chữ → Undo mất → Redo hiện lại', 'P2', 'BMTPH_41–42 · Spec mismatch nhãn'],
      ['Image + Table: chèn ảnh PNG và bảng 3 cột × 4 hàng → hiện đúng ở vùng soạn, gõ được vào ô bảng', 'P2', 'BMTPH_43–44'],
      ['Link: bôi đen chữ → chèn liên kết → chữ thành liên kết, Ctrl+click mở đúng địa chỉ', 'P2', 'BMTPH_45–46'],
      ['Xuất → tải tệp Word; Xuất PDF → tải tệp PDF; cả hai mở được, nội dung khớp vùng soạn', 'P2', 'BMTPH_47–48 · Spec mismatch nhãn «Tải xuống» → «Xuất»'],
      ['Bookmark · Table of Contents · Find (spec BMTPH_39: Đánh dấu trang · Mục lục · Tìm kiếm) → mở được, không lỗi; nhãn tiếng Anh — ghi nhận', 'P3', 'BMTPH_39 · [Observed KS 2026-10-08] · Spec mismatch nhãn · [PENDING Q-HKG-188]'],
    ]),
    B('DT', 'Mở biểu mẫu × Cập nhật thông tin (BMTPH_49–51)', [
      ['Chưa chọn biểu mẫu → «Cập nhật thông tin» → «Vui lòng chọn biểu mẫu giấy mời!», nội dung vùng soạn giữ nguyên', 'P1', 'BMTPH_49'],
      ['«Mở biểu mẫu» → chọn một biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn', 'P1', 'BMTPH_39 · [Observed KS 2026-10-08: nút Mở biểu mẫu] · [PENDING Q-HKG-45] nguồn biểu mẫu'],
      ['Đã chọn biểu mẫu → «Cập nhật thông tin» → popup «Xác nhận cập nhật biểu mẫu» «Thao tác này sẽ thay đổi thông tin trước đó. Bạn có chắc chắn không?» → xác nhận → chữ gõ tay trước đó mất, 5 trường tự động của phiên được điền', 'P1', 'BMTPH_50–51 · BMTPH_53 · [PENDING Q-HKG-220] trường ngoài danh sách'],
      ['Popup «Xác nhận cập nhật biểu mẫu» → Hủy → nội dung vùng soạn giữ nguyên', 'P2', 'BMTPH_50'],
      ['Trường tự điền khớp thông tin phiên (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, nội dung họp); trường khác ghi nhận', 'P1', 'BMTPH_53 · BMTPH_54 · BMTPH_72 · [PENDING Q-HKG-220] trường ngoài danh sách', 'EG'],
    ]),
    B('ST', 'Lưu giấy mời — tạm thời tới khi Lưu phiên (BMTPH_52–56)', [
      ['Soạn → «Lưu» → popup «Thông tin giấy mời», «Tên giấy mời *» = tên → xác nhận → dòng mới ở bảng → Lưu phiên → mở lại còn, Xem đúng nội dung', 'P0', '★happy · BMTPH_52–53 #3026 · [Observed KS 2026-10-08]'],
      ['Tạo giấy mời tạm rồi «Đóng» form phiên không Lưu → mở lại không có giấy mời', 'P1', 'BMTPH_55–56'],
      ['Trình soạn đã gõ nội dung → «Hủy» → không thêm dòng', 'P2', 'BMTPH_54'],
      ['Popup «Thông tin giấy mời» → đóng (Hủy / X) → ghi nhận quay về trình soạn còn nội dung không', 'P3', '[PENDING Q-HKG-68]'],
      ['Tạo 2 giấy mời liên tiếp → 2 dòng; trình soạn lần 2 không giữ nội dung lần 1', 'P2', 'BMTPH_53', 'EG'],
      ['Bấm nút xác nhận của popup «Thông tin giấy mời» 2 lần thật nhanh → chỉ 1 dòng', 'P2', 'mục 13.1 checklist', 'EG'],
    ]),
    B('EP', 'Tên giấy mời (popup «Thông tin giấy mời»)', [
      ['Tên trống → không lưu, báo lỗi ở ô «Tên giấy mời» (chép chữ)', 'P1', '[Observed KS 2026-10-08: dấu *] · mục 2.1 checklist'],
      ['Tên toàn khoảng trắng → chặn như trống', 'P2', 'mục 2.1 checklist'],
      ['Tên có dấu, số, ký tự đặc biệt «Giấy mời số 01/2026 — (Đợt 2) & ‘họp’» → bảng hiện nguyên văn', 'P2', 'mục 2.1 checklist'],
      ['Tên có khoảng trắng đầu / cuối → ghi nhận cắt hay giữ', 'P3', '[PENDING Q-HKG-191]'],
      ['Tên trùng giấy mời đã có trong phiên → ghi nhận chặn / cho / tự đổi tên', 'P2', '[PENDING Q-HKG-191]', 'EG'],
      ['Tên 256 ký tự và dán 1.000 ký tự → ghi nhận lưu đủ / cắt / chặn, không 5xx (⊘0)', 'P3', '[PENDING Q-HKG-191] · ⊘0', 'BVA'],
    ]),
  ]),

  U('Sửa giấy mời & sửa tên', [
    B('CL', 'Trình soạn Cập nhật (BMTPH_57–70)', [
      ['Icon «Sửa» trên dòng giấy mời .docx → trình soạn tiêu đề «Cập nhật giấy mời họp», nội dung tệp hiện sẵn, đủ nút như trình soạn tạo', 'P1', 'BMTPH_58 #3964 · BMTPH_74 · chưa quan sát tiêu đề trình soạn sửa'],
      ['Ở trình soạn sửa: Open, Undo / Redo, Image, Table, Link, Xuất, Xuất PDF hoạt động như trình soạn tạo; «Cập nhật thông tin» khi chưa chọn biểu mẫu → «Vui lòng chọn biểu mẫu giấy mời!»', 'P3', 'BMTPH_57 · BMTPH_59–68'],
    ]),
    B('ST', 'Lưu sửa (BMTPH_69–74)', [
      ['Thêm dòng chữ → «Lưu» → Lưu phiên → Xem thấy chữ mới', 'P1', '★happy · BMTPH_71'],
      ['«Mở biểu mẫu» khác → «Cập nhật thông tin» → xác nhận → nội dung theo biểu mẫu mới, trường phiên tự điền', 'P2', 'BMTPH_69 · BMTPH_72–73 · [PENDING Q-HKG-220] trường ngoài danh sách'],
      ['Sửa rồi «Hủy» → nội dung giấy mời như cũ', 'P2', 'BMTPH_74'],
      ['Sửa, «Lưu» ở trình soạn, rồi «Đóng» form phiên không Lưu → mở lại: ghi nhận nội dung cũ hay mới', 'P2', 'BMTPH_55 · [PENDING Q-HKG-192]', 'EG'],
    ]),
    B('DT', 'Loại tệp × Sửa (BMTPH_75)', [
      ['Giấy mời không phải Word (.pdf, .png, .xlsx) → không có «Sửa» hoặc chỉ xem được, không sửa', 'P1', 'BMTPH_75'],
    ]),
    B('CL', 'Sửa tên giấy mời (spec mục «sửa tên tài liệu» trống — nút Observed)', [
      ['«Sửa tên giấy mời» → đổi tên → bảng hiện tên mới; Hủy giữ tên cũ; Lưu phiên → mở lại vẫn tên mới', 'P2', '[Observed KS 2026-10-08: nút Sửa tên giấy mời] · spec mục trống'],
      ['Sửa tên để trống / toàn khoảng trắng → chặn', 'P2', 'mục 2.1 checklist', 'EP'],
      ['Sửa tên rồi «Đóng» form phiên không Lưu → mở lại: ghi nhận tên cũ hay mới', 'P3', '[PENDING Q-HKG-192]', 'EG'],
    ]),
  ]),

  U('Tải lên giấy mời', [
    B('CL', 'Modal «Thêm giấy mời» (BMTPH_76–77)', [
      ['«Tải lên giấy mời» → modal «Thêm giấy mời»: chữ hướng dẫn, danh sách đuôi, «Tối đa 50MB», «Chọn từ thư viện tài liệu», Hủy · Xác nhận; chính tả, zoom', 'P2', 'BMTPH_76–77 · [Observed KS 2026-10-08]'],
    ]),
    B('EP', 'Định dạng (BMTPH_78–79, 110)', [
      ['Tải lên .docx → «File chờ xác nhận (1)» Xem · Tải xuống · Xóa → Xác nhận → dòng ở bảng; Lưu phiên → mở lại còn', 'P0', '★happy · BMTPH_110 #3027 · [Observed KS 2026-10-08]'],
      ['Tài liệu .doc, .xlsx, .pdf (10MB), .pptx, .txt → mỗi đuôi tải lên được', 'P1', 'BMTPH_110'],
      ['Ảnh .png, .jpg, .jpeg → tải lên được', 'P1', 'BMTPH_110'],
      ['.ppt: UI cho, spec không có → ghi nhận', 'P2', 'BMTPH_79 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-189]'],
      ['.exe → toast «Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg», không có dòng chờ', 'P1', 'BMTPH_79 #3027 · [Observed KS 2026-10-08]'],
      ['.html → chặn như .exe', 'P2', 'BMTPH_79'],
      ['.xls (không có trong danh sách) → chặn; nhận thì ghi nhận', 'P2', 'BMTPH_78–79 · [PENDING Q-HKG-189]'],
      ['Đuôi viết hoa .PDF → nhận như .pdf', 'P3', 'mục 10.1 checklist'],
      ['Đuôi kép `….pdf.exe` → chặn', 'P2', 'mục 10.1 checklist'],
      ['Nội dung .exe đổi đuôi .pdf → cho nhận theo đuôi', 'P2', 'D-99 / N-24 / #8515 Done', 'EG'],
      ['Tệp .docx 0 byte → không cho nhận', 'P3', 'D-97 / Q-HKG-132', 'EG'],
    ]),
    B('BVA', 'Dung lượng (BMTPH_80 · popup «Tối đa 50MB»)', [
      ['Tệp đúng 52.428.800 B (50 × 1024²) và 50.000.000 B → ghi nhận nhận / chặn (⊘0)', 'P1', 'BMTPH_80 · [PENDING Q-HKG-26] · ⊘0'],
      ['Tệp 52.428.801 B → ghi nhận chặn và chữ (spec «Không được quá 50MB») (⊘0)', 'P1', 'BMTPH_80 #3965 · [PENDING Q-HKG-26] · ⊘0'],
    ]),
    B('CL', 'File chờ xác nhận (BMTPH_81, 106–109)', [
      ['File chờ: «Xem» mở đúng tệp; «Tải xuống» tải đúng tên, mở được', 'P2', 'BMTPH_81 · BMTPH_108 · [Observed KS 2026-10-08: Xem · Tải xuống]'],
      ['File chờ: «Xóa» → mất khỏi «File chờ xác nhận»; Xác nhận không thêm dòng', 'P2', 'BMTPH_109'],
      ['Sửa tên tài liệu chờ (spec BMTPH_106–107) — UI chỉ có Xem · Tải xuống · Xóa → ghi nhận', 'P3', 'BMTPH_106–107 #3963 · [Observed KS 2026-10-08] · Spec mismatch'],
      ['Chọn 3 tệp một lần → «File chờ xác nhận (3)» → Xác nhận → 3 dòng', 'P2', 'BMTPH_110 · [PENDING Q-HKG-130] số tệp tối đa'],
      ['Có file chờ → Hủy → không thêm dòng', 'P2', 'mục 10.2 checklist'],
      ['Xác nhận khi chưa chọn tệp → ghi nhận (nút mờ / báo / không làm gì)', 'P3', 'mục 13.1 checklist', 'EG'],
      ['Tệp trùng tên giấy mời đã có → ghi nhận', 'P3', '[PENDING Q-HKG-137]', 'EG'],
      ['Tên tệp tiếng Việt có dấu, khoảng trắng, ngoặc, # → bảng hiện đúng tên', 'P3', 'mục 10.1 checklist'],
      ['Kéo-thả tệp vào modal → nhận như chọn', 'P3', '[Observed KS 2026-10-08: «Kéo file từ máy vào»]'],
    ]),
    B('CL', 'Chọn từ thư viện tài liệu (BMTPH_78, 111)', [
      ['«Chọn từ thư viện tài liệu» → chọn .docx ở Thư viện cá nhân → dòng ở bảng; Lưu phiên → mở lại còn', 'P1', 'BMTPH_111 #3029 · [Observed KS 2026-10-08: nút] · [PENDING Q-HKG-145]'],
      ['Chọn từ thư viện tệp đuôi thư viện nhận nhưng giấy mời không cho (.zip) → «Không đúng định dạng cho phép…»', 'P2', 'BMTPH_78 #3027', 'EP'],
      ['Xóa tệp gốc trong thư viện sau khi đã chọn → giấy mời của phiên còn xem / tải được không — ghi nhận', 'P2', '[PENDING Q-HKG-145]', 'EG'],
    ]),
  ]),

  U('Xem, tải xuống, xóa giấy mời', [
    B('CL', 'Xem trước (BMTPH_6–7, 81–105)', [
      ['Icon «Xem» → dialog xem trước toàn màn: nội dung đúng, icon tải, toàn màn hình, X; X / bấm ra ngoài → về form phiên', 'P1', '★happy · BMTPH_6–7 #3961 · BMTPH_82–83 · BMTPH_90 · [Observed KS 2026-10-08: nút Xem]'],
      ['Tải về từ xem trước → đúng tên và đuôi', 'P2', 'BMTPH_84'],
      ['Toàn màn hình với .docx: có thanh công cụ; tải về; thu nhỏ → về xem trước; X → về form', 'P2', 'BMTPH_85–89'],
      ['Mỗi định dạng .docx, .pdf, .xlsx, .pptx, .txt, .png xem được', 'P2', 'BMTPH_91'],
      ['1 giấy mời: không có < >; 3 giấy mời: < > chuyển trái / phải, đầu bấm < → cuối, cuối bấm > → đầu', 'P2', 'BMTPH_92–96'],
      ['Ảnh: xoay trái / phải 90°, phóng to / thu nhỏ, kéo, về ban đầu không méo', 'P3', 'BMTPH_100–104'],
      ['Lưu comment / chỉnh sửa ở chế độ toàn màn hình (spec ghi Pending) — ghi nhận', 'P3', 'BMTPH_97–99 · [PENDING Q-HKG-193]'],
      ['Xem trước giấy mời 45–50MB → ghi thời gian hiện nội dung (⊘0)', 'P3', 'BMTPH_105 #4310 · [PENDING Q-HKG-194] · ⊘0'],
    ]),
    B('CL', 'Tải xuống (BMTPH_33)', [
      ['Icon «Tải xuống» → tên tệp = tiêu đề giấy mời, mở được; sau khi đổi tên → ghi nhận tên tệp tải về', 'P2', 'BMTPH_33'],
    ]),
    B('ST', 'Xóa giấy mời — có hiệu lực sau Lưu phiên (BMTPH_34–37)', [
      ['Phiên 2 giấy mời: «Xóa» dòng A → popup «Bạn có chắc chắn muốn xóa giấy mời <Tiêu đề> không?» Hủy · Xóa → Xóa → chỉ A mất; Lưu phiên → mở lại chỉ còn B', 'P1', '★happy · BMTPH_34'],
      ['Xóa → «Đóng» form không Lưu → mở lại giấy mời còn', 'P1', 'BMTPH_36–37'],
      ['Popup xóa → Hủy → còn; X / Esc / bấm ra ngoài → ghi nhận', 'P2', 'BMTPH_37 · [PENDING Q-HKG-68]'],
    ]),
    B('CL', 'Thêm vào thư viện cá nhân', [
      ['«Thêm vào thư viện cá nhân» → toast (chép); «Thư viện tài liệu» › «Thư viện cá nhân» có tệp; bấm lần 2 → ghi nhận trùng', 'P2', '[Observed KS 2026-10-08: nút] · [PENDING Q-HKG-213] lần 2'],
      ['Xóa giấy mời khỏi phiên (Lưu) sau khi đã thêm vào thư viện → tệp trong thư viện còn', 'P3', '[PENDING Q-HKG-145]', 'EG'],
    ]),
  ]),

  U('Giấy mời ở màn chờ người dự', [
    B('CL', 'Màn chờ thành phần phiên Công bố', [
      ['thanh_vien: mục «Giấy mời <tên>» cho từng giấy mời (2 giấy mời → 2 mục) với «Xem giấy mời · Tải giấy mời»', 'P1', '★happy · MTT_8 · [Observed KS 2026-10-08]'],
      ['«Xem giấy mời» → xem đúng tệp', 'P1', '[Observed KS 2026-10-08]'],
      ['«Tải giấy mời» → tải đúng tệp, mở được', 'P2', '[Observed KS 2026-10-08]'],
      ['Mở màn chờ lần 2 (về Trang chủ rồi mở lại; F5) → vẫn có giấy mời', 'P1', '[Observed KS 2026-10-08: lần mở thứ hai rỗng — FAIL tiềm năng §7 #5]', 'EG'],
      ['chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ', 'P2', 'MTT_8'],
      ['Xóa giấy mời + Lưu phiên → màn chờ không còn; thêm giấy mời mới + Lưu → hiện', 'P2', 'BMTPH_34 · BMTPH_53', 'EG'],
      ['nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ của phiên → không thấy giấy mời', 'P1', 'mục 19 checklist', 'AUTHZ'],
    ]),
  ]),

  U('Cấu hình gửi Email — công tắc & Tiêu đề email', [
    B('DT', 'Công tắc «Gửi Email» × khối email (CHGES_2)', [
      ['Tắt → không có «Chọn mẫu email», «Tiêu đề email»; Bật → hiện «Tiêu đề email *», «Chọn mẫu email», trình soạn nội dung', 'P1', 'CHGES_2 · [Observed KS 2026-10-08: Tắt ẩn «Chọn mẫu email»; Bật chưa quan sát]'],
      ['Bật → nhập tiêu đề → Tắt → Bật lại: ghi nhận giữ hay mất; Tắt rồi Lưu → không đòi tiêu đề (trỏ HKG_TSP_111)', 'P3', 'mục 8.3 checklist'],
    ]),
    B('CL', 'Giao diện khối email (CHGES_1–5)', [
      ['Tổng thể khi Bật: font, chính tả, căn lề; zoom 80% / 200% không vỡ', 'P3', 'CHGES_1 #4731 · CHGES_5'],
      ['Tab / Shift+Tab qua Tiêu đề email → Chọn mẫu email → trình soạn — ghi nhận thứ tự (spec «phải qua trái, dưới lên trên»)', 'P3', 'CHGES_3–4 · [PENDING Q-HKG-195]'],
    ]),
    B('EP', 'Tiêu đề email (CHGES_14–24)', [
      ['Nhập chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste → ô nhận nguyên văn (không Lưu)', 'P2', 'CHGES_14 · CHGES_17–19 · CHGES_23'],
      ['Toàn khoảng trắng → Lưu bị chặn như trống, chép chữ (spec «Vui lòng không bỏ trống trường tiêu đề!»)', 'P1', 'CHGES_15–16 · [PENDING Q-HKG-25]'],
      ['Khoảng trắng đầu / cuối → Lưu → ghi nhận cắt hay giữ', 'P2', 'CHGES_22 · [PENDING Q-HKG-196]'],
      ['Thẻ `<b>…</b>` trong tiêu đề → Lưu → ghi nhận theo phương án nào (spec CHGES_21 ba phương án)', 'P2', 'CHGES_21 · [PENDING Q-HKG-196]'],
      ['Tiêu đề email trùng tiêu đề phiên → Lưu được', 'P2', 'CHGES_24'],
      ['Emoji ở Tiêu đề email và nội dung email — ghi nhận', 'P3', '[PENDING Q-HKG-85]'],
    ]),
    B('BVA', 'Độ dài Tiêu đề email (spec «không giới hạn»)', [
      ['1.000 ký tự → ô nhận đủ (không maxlength), không Lưu', 'P2', 'CHGES_20'],
      ['Dán 5.000 ký tự → Lưu → ghi nhận giới hạn thật (⊘0)', 'P3', 'CHGES_20 · [PENDING Q-HKG-196] · ⊘0'],
    ]),
    B('ST', 'Lưu / Đóng khi «Gửi Email» Bật (CHGES_25–28)', [
      ['Bật, chọn mẫu, sửa tiêu đề + nội dung → Lưu → mở lại giữ đúng; hộp thư test nhận mail đúng tiêu đề, nội dung', 'P1', '★happy · CHGES_25 · [PENDING Q-HKG-25]'],
      ['Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt, tiêu đề / nội dung không lưu', 'P2', 'CHGES_28'],
      ['Tiêu đề có, nội dung email trống → Lưu → ghi nhận bắt buộc hay không', 'P3', '[PENDING Q-HKG-196]', 'EG'],
    ]),
  ]),

  U('Mẫu email — chọn, tìm, xem trước', [
    B('CL', 'Sidebar «Chọn mẫu email» (CHGES_2, 6–7, 29–36)', [
      ['«Chọn mẫu email» → sidebar: ô Tìm kiếm trống, danh sách mẫu kèm Thời gian chỉnh sửa dd/MM/yyyy, người tạo', 'P2', 'CHGES_2 · CHGES_6–7 · chưa quan sát'],
      ['Chọn 1 mẫu → sidebar đóng, Tiêu đề email + nội dung = mẫu', 'P1', '★happy · CHGES_29 #4724'],
      ['Chọn mẫu rồi bấm «Đóng» sidebar → mẫu bỏ chọn, nội dung mẫu không hiện ra ngoài', 'P2', 'CHGES_31'],
      ['Đã chọn mẫu A, sửa nội dung, chọn mẫu B → tiêu đề, nội dung thay bằng B', 'P2', 'CHGES_32 #4754 · CHGES_34 #4726 · CHGES_36'],
      ['Chọn mẫu rồi xóa trống Tiêu đề email → ghi nhận lỗi «Vui lòng không bỏ trống trường tiêu đề» hiện lúc nào (không Lưu)', 'P2', 'CHGES_33 · CHGES_35'],
    ]),
    B('EP', 'Tìm mẫu email (CHGES_6–13, 37–39)', [
      ['Tìm tiêu đề mẫu đầy đủ → đúng mẫu đó', 'P2', 'CHGES_37 #4700'],
      ['Tìm chuỗi con, đổi HOA ↔ thường → không phân biệt HOA-thường', 'P2', 'CHGES_9 · CHGES_38'],
      ['Tìm chuỗi không có → «Không tìm thấy mẫu email»', 'P2', 'CHGES_39 #4701'],
      ['Từ khóa có khoảng trắng đầu / cuối, có dấu tiếng Việt, dán bằng Ctrl+V → cắt khoảng trắng, tìm được', 'P3', 'CHGES_8 · CHGES_11 #4698 · CHGES_12–13'],
      ['Từ khóa ký tự đặc biệt, thẻ `</table>` → không lỗi, hiện dạng text', 'P3', 'CHGES_10'],
    ]),
    B('CL', 'Xem trước mẫu email (CHGES_40–43)', [
      ['Icon xem trước → popup: Tiêu đề email in đậm + nội dung', 'P2', 'CHGES_40 #4705'],
      ['Đóng popup xem trước bằng nút đóng, X, Esc, bấm ra ngoài → về danh sách mẫu (CHGES_43 từng Fail)', 'P2', 'CHGES_41 #4756 · CHGES_42 · CHGES_43 #4757'],
    ]),
  ]),

  U('Trình soạn nội dung email (gộp nhóm công cụ — D-30)', [
    B('CL', 'Nhóm công cụ (CHGES_44–148)', [
      ['Mặc định & nhập: gõ / sửa chữ; mặc định Times New Roman, cỡ 13, căn trái, chữ đen, màu đánh dấu Không', 'P1', 'CHGES_44 · CHGES_47 · CHGES_50 · CHGES_71 · CHGES_76 · CHGES_122 · CHGES_125'],
      ['Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4): gõ mới và đoạn bôi đen', 'P2', 'CHGES_45–46'],
      ['Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn', 'P2', 'CHGES_47–52'],
      ['In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U): gõ mới, bôi đen, bỏ định dạng', 'P2', 'CHGES_53–70'],
      ['Màu chữ, màu đánh dấu: bảng màu, gõ mới, đoạn bôi đen; đoạn không bôi đen giữ nguyên', 'P3', 'CHGES_122–127'],
      ['Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề: áp và bỏ', 'P2', 'CHGES_71–95'],
      ['Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ (CHGES_102 từng Fail, 103–105 chưa test)', 'P2', 'CHGES_100–105 · #4727'],
      ['Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ (CHGES_108 từng Fail, 109–111 chưa test)', 'P2', 'CHGES_106–111 · #4728'],
      ['Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)', 'P2', 'CHGES_96–99'],
      ['Chèn ảnh (hộp chọn chỉ ảnh, ảnh không che chữ, tối đa 2 ảnh trên một dòng) và chèn icon', 'P2', 'CHGES_112–113 · CHGES_117–118', 'BVA'],
      ['Chèn bảng: lưới tối đa 10 cột × 10 dòng (CHGES_114 từng Fail), nhập chữ vào ô, kéo độ rộng cột', 'P2', 'CHGES_114–116 · #4729', 'BVA'],
      ['Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ (CHGES_119 từng Fail)', 'P2', 'CHGES_119–121 · #4730 · #4755'],
      ['Cắt / sao chép / dán / di chuyển đoạn văn và ảnh; dán không định dạng → về mặc định', 'P2', 'CHGES_128–130 · CHGES_133–138'],
      ['Dán từ Word (chữ đậm, bảng, ảnh) → ghi nhận giữ định dạng gì', 'P3', 'mục 11 checklist · [PENDING Q-HKG-197]'],
      ['Xóa tất cả định dạng → về mặc định; spec ghi cỡ 12 ≠ mặc định 13 — ghi nhận phần cỡ', 'P2', 'CHGES_131–132 · [PENDING Q-HKG-197]'],
      ['Tìm và thay thế, Tìm kiếm (spec chưa test), In → hộp thoại, đếm số kết quả, thay thế đúng; In có xem trước', 'P3', 'CHGES_139–146 · #4729'],
      ['Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng; chữ `<b>` gõ ở chế độ soạn hiện dạng text ở chế độ HTML', 'P2', 'CHGES_147–148'],
      ['Nội dung 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận nhận đủ / cắt, có thanh cuộn (⊘0)', 'P3', 'mục 11 checklist · [PENDING Q-HKG-197] · ⊘0', 'BVA'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'Nội dung độc hại, API trái quyền', [
      ['Nội dung email qua chế độ Mã HTML `<img src=x onerror=…>` → không thực thi ở vùng soạn và popup xem trước', 'P1', 'CHGES_149–150 · [security]'],
      ['Tiêu đề email `<script>…</script>` → không thực thi; báo lỗi từ chối hay hiện dạng text — ghi nhận', 'P1', 'CHGES_21 · CHGES_149 · [security] · [PENDING Q-HKG-196]'],
      ['Tên giấy mời `<img src=x onerror=…>` → bảng, popup xóa, màn chờ thanh_vien hiện dạng text, không thực thi', 'P1', 'mục 19 checklist · [security]'],
      ['thanh_vien phát lại request Lưu phiên (thêm / xóa giấy mời) trên phiên của admin_A → 4xx, giấy mời không đổi', 'P0', '[security]'],
      ['nguoi_duyet_tl (không thuộc phiên) mở URL tải giấy mời đã chép → 4xx, không nhận nội dung', 'P1', '[security] · IDOR'],
    ]),
  ]),

  U('Khác & liên sheet', [
    B('EG', 'Sao chép phiên, đồng thời, đóng trình soạn, SMS', [
      ['Sao chép phiên có giấy mời → bản sao có giấy mời (D-20: chép tất cả trừ Tiêu đề và phiếu)', 'P2', 'D-20'],
      ['Hai tab cùng mở form phiên, tab A xóa giấy mời + Lưu, tab B thêm giấy mời + Lưu → ghi nhận kết quả cuối', 'P3', '[PENDING Q-HKG-81]'],
      ['F5 khi đang ở trình soạn giấy mời → ghi nhận', 'P3', '[PENDING Q-HKG-55]'],
      ['Esc / bấm ra ngoài trình soạn khi đang soạn dở → ghi nhận', 'P3', '[PENDING Q-HKG-68]'],
      ['Cấu hình gửi SMS (report «Cấu hình gửi Email/SMS») không có trên UI → ghi nhận', 'P3', 'Spec mismatch · [PENDING Q-HKG-198]'],
    ]),
  ]),
  U('Bổ sung sau review Jordan W6', [
    B('CL', 'Trình soạn email — chèn icon, mở lại sidebar mẫu (CHGES_34, 117–118)', [
      ['Chèn icon trong nội dung email: icon hiện tại vị trí con trỏ; bôi đen đoạn rồi chèn → đoạn được thay bằng icon; xem trước email thấy icon', 'P3', 'CHGES_117–118 #4729 · CHGES_40'],
      ['Chọn mẫu → Xác nhận → sửa nội dung email → mở lại sidebar mẫu: mẫu đã bị bỏ chọn, nội dung đã sửa giữ nguyên', 'P3', 'CHGES_34 #4726'],
    ]),
    B('ST', 'Giấy mời — F5 trước Lưu phiên, cập nhật thông tin sau khi đổi phiên (BMTPH_35, 56, 73)', [
      ['Xóa giấy mời rồi F5 trước khi Lưu phiên → giấy mời vẫn còn; tạo giấy mời mới rồi F5 → giấy mời không có', 'P2', 'BMTPH_35 · BMTPH_56 · [PENDING Q-HKG-55] hành vi F5 của form'],
      ['Đổi Thời gian bắt đầu và Chủ trì của phiên → Lưu → sửa giấy mời tạo từ biểu mẫu → «Cập nhật thông tin» → giá trị mới thay giá trị cũ', 'P2', 'BMTPH_73'],
    ]),
  ]),
]);
