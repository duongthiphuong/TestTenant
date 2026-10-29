/**
 * Cây blueprint wave 5 — sheet 19a «Phiếu - Danh sách & form» (`/admin/votings/surveys`: quyền, lưới, tìm/lọc, form tạo/sửa/sao chép/xóa).
 * Nguồn sự thật cho ID (R-53). CHƯA DUYỆT (cổng 2).
 * Ref: QLPLYK_x («Test report Quản lý phiếu biểu quyết» sheet Quản lý), PBQCHPH_x (sheet Cấu hình phiên họp — form trong phiên lặp lại),
 * «#n» = số lỗi khách ghi trong report. Spec UI cũ: lệch iMeeting ghi «Spec mismatch», không tự kết luận bug.
 * Dữ liệu (R-38): phiếu `QA-AUTOTEST <MÃ> <RUN_ID>`, mẫu `… MAU`; phiếu Đang biểu quyết phải Kết thúc rồi mới Xóa (Observed KS 2026-10-08).
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_PLQ_', 'Phiếu - Danh sách & form', [
  U('Quyền truy cập & menu', [
    B('AUTHZ', 'Vai trò × màn Phiếu lấy ý kiến (QLPLYK_1–3, 45–46, 103–104, 158–159, 220–221)', [
      ['admin_A: menu Quản lý phiếu → «Phiếu lấy ý kiến» → `/admin/votings/surveys` «Danh sách phiếu lấy ý kiến», có Thêm mới · Xóa; thấy phiếu do người khác tạo', 'P1', '★happy · QLPLYK_1 · QLPLYK_2 · [Observed KS 2026-10-08]'],
      ['chu_tri (Lãnh đạo): thấy «Phiếu lấy ý kiến» dạng chỉ đọc — không Thêm mới / Xóa, nút dòng chỉ «Xem»; ghi nhận phạm vi phiếu hiện (của mình điều hành hay tất cả)', 'P1', 'QLPLYK_1 · QLPLYK_9 · QLPLYK_46 · [Observed KS 2026-10-08] · [PENDING Q-HKG-167]'],
      ['thanh_vien (Cán bộ): menu Quản lý phiếu chỉ có «Phiếu của tôi»; mở thẳng `/admin/votings/surveys` → bị chặn, không thấy dòng phiếu', 'P0', 'QLPLYK_3 · [Observed KS 2026-10-08: menu]'],
      ['Người tạo phiếu không có quyền Xem tất cả → chỉ thấy phiếu mình tạo hoặc được gán điều hành', 'P1', 'QLPLYK_1 (#5283, #3325) · [PENDING Q-HKG-167]'],
      ['Không có quyền Tạo phiếu → không có Thêm mới / Sao chép', 'P2', 'QLPLYK_46 · QLPLYK_104 · [PENDING Q-HKG-167]'],
      ['Không có quyền Sửa và không phải người tạo → không có icon Sửa ở mọi trạng thái', 'P1', 'QLPLYK_159 · PBQCHPH_106 (#5347) · [PENDING Q-HKG-167]'],
      ['Không có quyền Xóa phiếu → không có icon Xóa và nút Xóa', 'P2', 'QLPLYK_221 · [PENDING Q-HKG-167]'],
    ]),
  ]),

  U('Lưới & nút theo trạng thái × vai trò', [
    B('CL', 'Lưới (QLPLYK_4–5)', [
      ['Mặc định: cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Trạng thái · Hành động; nút Làm mới · Thêm mới · Xóa; ô «Tìm theo tiêu đề phiếu», bộ lọc Trạng thái, «Tìm kiếm nâng cao»', 'P2', 'QLPLYK_5 · [Observed KS 2026-10-08] · Spec mismatch: tiêu đề spec «Danh sách phiếu biểu quyết»'],
      ['Cột Nơi sử dụng: phiếu độc lập «Độc lập»; gắn phiên «Phiên họp: <tên>»; gắn nội dung «Phiên họp / Nội dung: …»', 'P1', '[Observed KS 2026-10-08]'],
      ['Tổng thể giao diện màn danh sách, chính tả', 'P3', 'QLPLYK_4'],
    ]),
    B('DT', 'Nút dòng theo trạng thái — admin_A (QLPLYK_7–8)', [
      ['Bản nháp: ghi nhận nút (spec người tạo: Sửa · Sao chép · Xóa); không có Chạy phiếu', 'P1', 'QLPLYK_8 · QLPLYK_232 · [PENDING Q-HKG-180]'],
      ['Hoạt động, độc lập: Chạy phiếu · Sao chép · Sửa · Xóa', 'P1', 'QLPLYK_8 · [Observed KS 2026-10-08]'],
      ['Hoạt động, gắn phiên: không có Chạy phiếu ở lưới này', 'P1', 'QLPLYK_230'],
      ['Đang biểu quyết: Xem kết quả · Sao chép · Sửa · Xóa; không có Chạy phiếu', 'P1', 'QLPLYK_8 · QLPLYK_231 · [Observed KS 2026-10-08]'],
      ['Kết thúc: Xem kết quả · Xem · Sao chép · Xóa; không có Sửa', 'P1', 'QLPLYK_8 · QLPLYK_216 · [Observed KS 2026-10-08]'],
      ['Đã công bố: Xem kết quả · Xem · Sao chép · Xóa; không có Sửa', 'P1', 'QLPLYK_217 · [Observed KS 2026-10-08] · D-10 · D-28'],
    ]),
    B('AUTHZ', 'Người điều hành không phải người tạo (QLPLYK_6, 44)', [
      ['chu_tri là người điều hành phiếu Hoạt động độc lập do admin_A tạo → ở lưới `/admin/votings/surveys` của chu_tri: ghi nhận nút (spec: Xem chi tiết · Chạy · Sao chép; Observed: chỉ «Xem»)', 'P1', 'QLPLYK_6 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-180]'],
      ['Icon Xem → màn chi tiết chỉ đọc, đủ thông tin, không ô nào sửa được; mở được ngay không cần tải lại trang', 'P1', 'QLPLYK_44 (#5485, #4550)'],
    ]),
  ]),

  U('Tìm kiếm & lọc', [
    B('CL', 'Ô tìm, bộ lọc Trạng thái, Tìm kiếm nâng cao (QLPLYK_10–43)', [
      ['Tìm tiêu đề đầy đủ + Enter → đúng phiếu; ghi nhận có nhãn «Tiêu đề: …» / «Bỏ chọn tất cả» như spec không', 'P1', '★happy · QLPLYK_10 · Spec UI cũ (nhãn dán)'],
      ['Tìm chuỗi con «<RUN_ID>» → mọi phiếu chứa chuỗi', 'P2', 'QLPLYK_11'],
      ['Tìm tiêu đề không tồn tại → trạng thái trống, không lỗi; ghi chữ thật (spec «Không có dữ liệu nào để hiển thị»)', 'P2', 'QLPLYK_12 · [PENDING Q-HKG-173]'],
      ['Xóa từ khóa (X ở ô hoặc ở nhãn) → về danh sách theo các điều kiện còn lại', 'P2', 'QLPLYK_13 · QLPLYK_14'],
      ['Từ khóa «%», «_», «</td>» → không lỗi, không trả toàn bộ, hiện dạng text', 'P2', '[PENDING Q-HKG-85]', 'EG'],
      ['Lọc Trạng thái «Đang biểu quyết» → chỉ phiếu đang biểu quyết; chọn thêm «Hoạt động» → hợp hai trạng thái', 'P1', 'QLPLYK_25 · [Observed KS 2026-10-08: lọc nhiều lựa chọn]'],
      ['Danh sách lọc Trạng thái có đủ trạng thái phiếu — ghi chữ thật (D-10: Bản nháp · Hoạt động · Đang biểu quyết · Kết thúc · Công bố)', 'P2', 'D-10 · [Observed KS 2026-10-08: «Đã công bố»] · D-28'],
      ['Tìm kiếm nâng cao: Người tạo = admin_A → chỉ phiếu admin_A tạo', 'P2', 'QLPLYK_20'],
      ['Người tạo gõ tên không có → danh sách báo không có dữ liệu', 'P3', 'QLPLYK_21'],
      ['Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu; ghi nhận kiểu control (ô chọn hay ô gõ)', 'P2', 'QLPLYK_29 · QLPLYK_30'],
      ['Ngày tạo Từ = Đến = hôm nay → có phiếu vừa tạo; khoảng không có phiếu → trống', 'P2', 'QLPLYK_34 · QLPLYK_35', 'BVA'],
      ['Ngày tạo Từ > Đến → ghi nhận chặn hay báo', 'P3', 'mục 6 checklist', 'BVA'],
      ['Kết hợp Tiêu đề + Trạng thái + Nơi sử dụng + Ngày tạo → giao các điều kiện', 'P2', 'QLPLYK_39'],
      ['Xóa bộ lọc → về toàn bộ danh sách được xem', 'P2', 'QLPLYK_17 · QLPLYK_40'],
      ['F5 / đăng xuất rồi vào lại → giữ bộ lọc và từ khóa', 'P3', 'QLPLYK_42 · QLPLYK_43 · [PENDING Q-HKG-55]'],
      ['Đổi số dòng mỗi trang → đúng số dòng, số trang; chuyển trang đúng dữ liệu', 'P3', 'QLPLYK_41 · [PENDING Q-HKG-72]'],
    ]),
  ]),

  U('Form tạo phiếu — giao diện, Mẫu phiếu, Tiêu đề', [
    B('CL', 'Giao diện (QLPLYK_47–48)', [
      ['Thêm mới → form «Tạo mới phiếu biểu quyết»: nhãn «Bản nháp», công tắc «Cho phép xem thông tin biểu quyết» (ghi mặc định), Mẫu phiếu, Tiêu đề *, 2 radio thời gian, khối Thành phần tham gia (công tắc «Tự động đồng bộ từ nơi sử dụng», Người điều hành *, Cá nhân/Đơn vị/Nhóm biểu quyết *), Tệp đính kèm «Chưa có tệp nào.», Nội dung phiếu + «Xóa nội dung phiếu», nút Lưu nháp · Hoàn thành · Hủy', 'P2', 'QLPLYK_48 · [Observed KS 2026-10-08]'],
      ['Tổng thể form: dấu * đúng trường bắt buộc, chính tả', 'P3', 'QLPLYK_47'],
    ]),
    B('EP', 'Mẫu phiếu (QLPLYK_51–52)', [
      ['Chọn mẫu `QA-AUTOTEST PLQ_xx <RUN_ID> MAU` → Nội dung phiếu = nội dung mẫu (đủ vấn đề, loại, phương án); sửa được sau khi chọn', 'P1', '★happy · QLPLYK_51'],
      ['Dropdown «Mẫu phiếu» liệt kê cả mẫu và phiếu đã có → ghi nhận cách phân biệt hai loại', 'P2', '[Observed KS 2026-10-08: dropdown có cả mẫu và phiếu]'],
      ['Gõ tên mẫu không có → báo không có dữ liệu', 'P3', 'QLPLYK_52'],
      ['Đã nhập nội dung tay rồi chọn mẫu → ghi nhận có hỏi ghi đè không, nội dung tay mất hay giữ', 'P2', 'QLPLYK_51', 'EG'],
      ['«Xóa nội dung phiếu» → nội dung về trạng thái trống — ghi nhận có hộp xác nhận không', 'P3', '[Observed KS 2026-10-08]'],
    ]),
    B('EP', 'Tiêu đề (QLPLYK_53–56)', [
      ['Tiêu đề trống / chỉ khoảng trắng → Hoàn thành: lỗi «Tiêu đề không được bỏ trống», toast đúng chính tả (UI đang hiện «Vui điền đầy đủ và chính xác thông tin…», thiếu «lòng»)', 'P1', 'QLPLYK_53 · QLPLYK_54 · QLPLYK_4 (chính tả, D-29) · [Observed KS 2026-10-08]'],
      ['Khoảng trắng đầu / cuối → lưu đã cắt', 'P2', 'QLPLYK_55'],
      ['256 ký tự → lưu đủ; gõ ký tự 257 → ô giữ 256', 'P2', 'QLPLYK_56 · [Observed KS 2026-10-08: maxlength=256] · [PENDING Q-HKG-168]', 'BVA'],
      ['Tiêu đề trùng phiếu khác → ghi nhận chặn hay cho lưu (spec không nêu)', 'P3', '[PENDING Q-HKG-169]', 'EG'],
    ]),
    B('CL', 'Công tắc «Cho phép xem thông tin biểu quyết» (QLPLYK_49–50)', [
      ['Bật → Hoàn thành → mở Sửa vẫn Bật; Tắt → lưu Tắt (hiệu lực kiểm ở sheet «Phiếu - Biểu quyết & kết quả»)', 'P2', 'QLPLYK_49 · QLPLYK_50'],
    ]),
  ]),

  U('Thời gian biểu quyết', [
    B('EP', 'Hai radio thời gian (QLPLYK_57–59)', [
      ['Chọn «Chọn thời gian biểu quyết», nhập 1 giờ 0 phút → Hoàn thành → mở lại thấy 1 giờ 0 phút', 'P1', '★happy · [Observed KS 2026-10-08]'],
      ['Gõ «a», «-», «1.5» vào ô giờ, phút → ô không nhận ký tự khác số', 'P2', 'QLPLYK_57'],
      ['Chuyển sang radio «Chọn thời điểm kết thúc» → ô giờ / phút bị khóa; chuyển lại → ô thời điểm bị khóa; chỉ 1 radio được chọn', 'P2', 'QLPLYK_58 · QLPLYK_59'],
      ['Không chọn radio nào → Hoàn thành → ghi nhận chặn hay phiếu không giới hạn thời gian', 'P1', 'QLPLYK_59 «hoặc để trống» · [PENDING Q-HKG-175]'],
    ]),
    B('BVA', 'Giờ / phút (UI báo «nhập số từ 1 đến 99999») — ⚠0', [
      ['0 giờ 0 phút → Hoàn thành → báo «Thời gian biểu quyết không hợp lệ, vui lòng nhập số từ 1 đến 99999» — ghi nhận, chấm khi Q-HKG-175 chốt', 'P1', '[Observed KS 2026-10-08] · [PENDING Q-HKG-175] · ⚠0'],
      ['0 giờ 1 phút → ghi nhận lưu được không', 'P2', '[PENDING Q-HKG-175] · ⚠0'],
      ['99999 giờ → ghi nhận lưu được; 100000 → ghi nhận báo lỗi', 'P2', '[Observed KS 2026-10-08: thông báo 1–99999] · [PENDING Q-HKG-175] · ⚠0'],
      ['0 giờ 60 phút, 0 giờ 75 phút → ghi nhận chặn hay quy đổi ra giờ', 'P2', '[PENDING Q-HKG-175] · ⚠0'],
    ]),
    B('BVA', 'Thời điểm kết thúc (QLPLYK_60–63)', [
      ['Chọn radio thời điểm mà để trống → lỗi «Thời điểm kết thúc biểu quyết không được để trống»', 'P1', '[Observed KS 2026-10-08]'],
      ['Chọn hôm nay +1 giờ từ lịch → lưu, mở lại đúng «DD/MM/YYYY HH:mm»', 'P1', 'QLPLYK_62'],
      ['Lịch không cho chọn ngày quá khứ', 'P2', 'QLPLYK_62'],
      ['Hôm nay, giờ nhỏ hơn hiện tại → báo «Thời điểm kết thúc không được nhỏ hơn thời điểm hiện tại. Vui lòng kiểm tra lại!»', 'P1', 'QLPLYK_63'],
      ['Gõ tay sai định dạng «2026-10-08 10:00» → ô đỏ hoặc bị xóa, không lưu', 'P2', 'QLPLYK_60 (#3333) · [PENDING Q-HKG-176]', 'EP'],
      ['Gõ ngày không tồn tại «32/12/2026 10:00», «29/02/2027 10:00» → ô về trống, báo lỗi khi lưu', 'P2', 'QLPLYK_61', 'EP'],
      ['Hôm nay, giờ = phút hiện tại +1 → ghi nhận lưu được (biên sát hiện tại)', 'P3', '[PENDING Q-HKG-176]'],
    ]),
  ]),

  U('Thành phần tham gia', [
    B('EP', 'Người điều hành (QLPLYK_64–67)', [
      ['Để trống → lỗi «Người điều hành không được bỏ trống»', 'P1', 'QLPLYK_64 · [Observed KS 2026-10-08]'],
      ['Gõ họ tên chu_tri → danh sách lọc, chọn → hiện thẻ chu_tri', 'P1', 'QLPLYK_65 · [Observed KS 2026-10-08]'],
      ['Gõ tên không có → báo không có dữ liệu', 'P3', 'QLPLYK_66'],
      ['Chọn 2 người, bỏ 1 bằng X → còn 1, Lưu đúng 1', 'P2', 'QLPLYK_67'],
    ]),
    B('EP', 'Cá nhân / Đơn vị / Nhóm biểu quyết (QLPLYK_68–73)', [
      ['Để trống → lỗi «Người lấy biểu quyết không được bỏ trống»', 'P1', 'QLPLYK_68 · [Observed KS 2026-10-08] · Spec mismatch: nhãn lỗi khác nhãn trường'],
      ['Mở cây đơn vị, chọn cá nhân thanh_vien → hiện thẻ thanh_vien', 'P1', '★happy · QLPLYK_69 · [Observed KS 2026-10-08]'],
      ['Chọn cả đơn vị «Phòng Công nghệ thông tin» → ghi nhận thẻ đơn vị hay bung thành từng người', 'P2', 'QLPLYK_70 · [PENDING Q-HKG-181]'],
      ['Chọn Nhóm → ghi nhận cây có Nhóm không; nếu có, thành viên nhóm vào danh sách biểu quyết', 'P2', 'QLPLYK_71 · QLPLYK_156 (#4553) · [PENDING Q-HKG-181]'],
      ['Bỏ thẻ bằng X → mất khỏi danh sách', 'P3', 'QLPLYK_73'],
      ['Một người vừa là Người điều hành vừa là người biểu quyết → ghi nhận cho phép không, kết quả đếm thế nào', 'P2', '[PENDING Q-HKG-178]', 'EG'],
    ]),
    B('CL', 'Tự động đồng bộ ở phiếu độc lập', [
      ['Phiếu độc lập bật «Tự động đồng bộ từ nơi sử dụng» → ghi nhận công tắc làm gì khi chưa có nơi sử dụng (nghiệp vụ chính ở sheet «Phiếu trong phiên»)', 'P3', 'QLPLYK_74 · [PENDING Q-HKG-178]'],
    ]),
  ]),

  U('Tệp đính kèm', [
    B('EP', 'Tải lên (QLPLYK_75–78) — ngưỡng và định dạng chờ chốt', [
      ['Thêm tài liệu PDF 1MB từ máy → hiện trong danh sách; Hoàn thành → mở lại còn file (khảo sát wave 4 thấy file mất sau Lưu ở form phiên — đọc lại sau lưu)', 'P1', '★happy · QLPLYK_78 · [Observed KS 2026-10-08: «Chưa có tệp nào.»]'],
      ['Chọn từ Thư viện cá nhân → thêm vào danh sách', 'P2', 'QLPLYK_75 · [PENDING Q-HKG-145]'],
      ['[Đã nghỉ D-97] Kéo thả file — bỏ; chỉ kiểm đính kèm bằng chọn file', 'P2', 'QLPLYK_78 · retired HKG_PLQ_75'],
      ['File .exe → báo không đúng định dạng, không thêm', 'P1', 'QLPLYK_77 · [PENDING Q-HKG-177]'],
      ['File .mp4 (spec phiếu không cho, popup tài liệu phiên cho) → ghi nhận nhận hay chặn', 'P2', 'QLPLYK_77 ≠ PBQCHPH_42 · [PENDING Q-HKG-177]'],
      ['File vượt 50MB (sinh lúc chạy) → báo vượt dung lượng — ghi chữ thật («Tài liệu không được quá 50MB» ≠ «Tài liệu vượt quá 50MB. Vui lòng kiểm tra lại!»)', 'P1', 'QLPLYK_76 · PBQCHPH_41 · [PENDING Q-HKG-177] · [PENDING Q-HKG-26] · ⚠0'],
      ['File đúng 50MB → ghi nhận nhận hay chặn', 'P2', '[PENDING Q-HKG-26] · ⚠0', 'BVA'],
      ['File 0 byte không nhận; PE đổi đuôi .pdf cho nhận theo đuôi', 'P2', 'D-99 / N-24 (0 byte vẫn D-97)', 'EG'],
    ]),
    B('CL', 'Xem, tải, xóa (QLPLYK_79–90)', [
      ['Xem file gốc → trình xem mở đúng; không bắt buộc nút < >', 'P2', 'QLPLYK_81–84 · D-97'],
      ['Tải file ở danh sách và trong trình xem → đúng tên, mở được', 'P2', 'QLPLYK_79 · QLPLYK_85 · QLPLYK_87 (#4573)'],
      ['Toàn màn hình → Thu nhỏ → X', 'P3', 'QLPLYK_86 · QLPLYK_89 · QLPLYK_90'],
      ['Xóa file khỏi danh sách → Hoàn thành → mở lại không còn file', 'P2', 'QLPLYK_80'],
    ]),
  ]),

  U('Nội dung phiếu (dùng chung với Mẫu phiếu)', [
    B('CL', 'Chỉ kiểm phần khác — loại / phương án / vấn đề phủ ở sheet «Mẫu phiếu» (R-13)', [
      ['Nội dung biểu quyết trống → Hoàn thành: lỗi «Nội dung biểu quyết không được để trống», không tạo phiếu', 'P1', 'QLPLYK_91 · [Observed KS 2026-10-08]'],
      ['Phiếu 3 vấn đề 3 loại (Biểu quyết, Chọn 1, Chọn nhiều) → Hoàn thành → mở Sửa hiện đúng', 'P1', 'QLPLYK_92–97'],
      ['Thêm / nhân bản / xóa vấn đề trong form phiếu hoạt động như form mẫu (smoke)', 'P3', 'QLPLYK_95–97'],
    ]),
  ]),

  U('Lưu nháp / Hoàn thành / Hủy', [
    B('ST', 'Vòng đời khi tạo (QLPLYK_98–102, 156–157, 211–212)', [
      ['Đủ thông tin → Hoàn thành: toast «Tạo phiếu biểu quyết thành công», form ở lại URL `?surveyId=…&command=Edit` với nhãn «Hoạt động»; lưới có dòng mới «Độc lập» · Hoạt động', 'P0', '★happy · QLPLYK_98 · [Observed KS 2026-10-08] · Spec mismatch: spec gọi trạng thái «Hoàn thành» · D-28'],
      ['Đủ thông tin → Lưu nháp → trạng thái «Bản nháp», không có Chạy phiếu', 'P1', 'QLPLYK_156 · QLPLYK_232'],
      ['Lưu nháp khi thiếu Người điều hành / người biểu quyết → ghi nhận chặn hay cho lưu nháp (QLPLYK_64 chặn cả Lưu nháp ≠ PBQCHPH_55 cho Lưu nháp trống thành phần)', 'P1', 'QLPLYK_64 · PBQCHPH_55 · [PENDING Q-HKG-178]'],
      ['Bản nháp → Sửa → Hoàn thành → «Hoạt động», có Chạy phiếu', 'P1', 'QLPLYK_212'],
      ['Hoạt động → Sửa → Lưu nháp → ghi nhận quay về Bản nháp được không', 'P2', 'QLPLYK_211'],
      ['Sau Hoàn thành (form còn mở ở command=Edit) sửa tiếp → Hoàn thành lần 2 → không sinh phiếu thứ hai', 'P1', '[Observed KS 2026-10-08: form ở lại sau Hoàn thành]', 'EG'],
      ['Bấm Hoàn thành 2 lần thật nhanh → chỉ 1 phiếu', 'P2', 'mục 7 checklist', 'EG'],
      ['Nhập dở → Hủy → không có phiếu mới', 'P2', 'QLPLYK_101'],
      ['Nhập dở → X / Esc → không có phiếu mới; ghi nhận có hỏi xác nhận không', 'P3', 'QLPLYK_102 · [PENDING Q-HKG-68]'],
      ['F5 khi đang ở `?surveyId=…&command=Edit` → mở lại đúng phiếu, không mất dữ liệu đã lưu', 'P3', '[PENDING Q-HKG-55]'],
    ]),
  ]),

  U('Sửa phiếu theo trạng thái', [
    B('ST', 'Sửa (QLPLYK_211–219)', [
      ['Sửa phiếu Hoạt động: đổi tiêu đề, thời gian, người biểu quyết, thêm vấn đề → Hoàn thành → lưới và chi tiết đổi đúng', 'P1', 'QLPLYK_212'],
      ['Sửa phiếu Đang biểu quyết → modal «Cập nhật phiếu biểu quyết — Đang biểu quyết» chỉ còn Lưu / Hủy, không có Thêm vấn đề / Nhân bản; đổi Tiêu đề → Lưu → lưới đổi, vẫn Đang biểu quyết', 'P1', 'QLPLYK_214 · [Observed KS 2026-10-08]'],
      ['Đang biểu quyết: thêm người biểu quyết mới → người đó thấy phiếu ở «Phiếu của tôi» với «Tham gia biểu quyết»', 'P1', 'QLPLYK_214'],
      ['Đang biểu quyết: bỏ người đã gửi phiếu khỏi danh sách → ghi nhận kết quả còn tính phiếu của họ không', 'P2', '[PENDING Q-HKG-179]', 'EG'],
      ['Đang biểu quyết: rút ngắn thời gian xuống dưới thời gian đã trôi → ghi nhận chặn hay tự Kết thúc', 'P2', '[PENDING Q-HKG-179]', 'EG'],
      ['Đang biểu quyết: ghi nhận nội dung vấn đề / phương án còn sửa được không (spec chỉ liệt kê Tiêu đề, thời gian, người, tệp)', 'P2', 'QLPLYK_214 · [PENDING Q-HKG-179]'],
      ['Kết thúc / Đã công bố: không có icon Sửa; mở thẳng URL `?surveyId=…&command=Edit` → chỉ đọc hoặc bị chặn', 'P1', 'QLPLYK_216 · QLPLYK_217', 'EG'],
      ['Sửa rồi Hủy / X → dữ liệu như cũ', 'P2', 'QLPLYK_218 · QLPLYK_219'],
    ]),
  ]),

  U('Sao chép phiếu', [
    B('CL', 'Sao chép (QLPLYK_156–157)', [
      ['Sao chép phiếu Đã công bố → form tạo mới điền sẵn nội dung; ghi nhận Tiêu đề (trống hay giữ), thành phần, tệp có được chép', 'P1', 'QLPLYK_156 · QLPLYK_157'],
      ['Sao chép giữ nguyên → Lưu nháp → phiếu mới «Bản nháp», phiếu gốc không đổi', 'P2', 'QLPLYK_156 (#4553)'],
      ['Sao chép, đổi nội dung → Hoàn thành → «Hoạt động», chạy được', 'P2', 'QLPLYK_157'],
      ['Sao chép phiếu gắn phiên → ghi nhận Nơi sử dụng của bản sao («Độc lập» hay giữ phiên)', 'P2', 'mục 7 checklist', 'EG'],
    ]),
  ]),

  U('Xóa phiếu', [
    B('ST', 'Xóa theo trạng thái (QLPLYK_222–228)', [
      ['Icon Xóa phiếu Hoạt động → popconfirm «Xóa phiếu — Bạn có chắc chắn muốn xóa …?» → Xóa → dòng mất, tìm lại 0 dòng', 'P1', 'QLPLYK_224 · QLPLYK_223 · [Observed KS 2026-10-08] · Spec mismatch: tiêu đề spec «Xóa phiếu biểu quyết»'],
      ['Xóa phiếu Đang biểu quyết → không xóa được, phiếu còn; ghi chữ thật (UI «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã kết thúc» ≠ spec «Không thể xóa phiếu đang chạy. Vui lòng thử lại khi phiếu đã được đóng»)', 'P0', 'QLPLYK_228 (#3354) · [Observed KS 2026-10-08] · [PENDING Q-HKG-173]'],
      ['Xóa phiếu Kết thúc / Đã công bố → xóa được; phiếu cũng mất khỏi «Phiếu của tôi» của thanh_vien', 'P1', 'QLPLYK_225 · QLPLYK_226'],
      ['Xóa phiếu Bản nháp → xóa được', 'P2', 'QLPLYK_224'],
      ['Tick nhiều phiếu (Hoạt động + Kết thúc) → nút Xóa → cả hai mất', 'P2', 'QLPLYK_225'],
      ['Tick lẫn phiếu Đang biểu quyết với phiếu Hoạt động → Xóa → ghi nhận: xóa phần được, báo phần không được, hay chặn cả lô', 'P2', 'QLPLYK_228', 'EG'],
      ['Popconfirm → Hủy → phiếu còn', 'P2', 'QLPLYK_227'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'API trái quyền, nội dung độc hại', [
      ['thanh_vien gọi `POST /api/survey` bằng phiên của mình → 401/403, không tạo phiếu', 'P0', '[security]'],
      ['thanh_vien gọi `PUT /api/survey/run/<id>` phiếu mình không điều hành → 4xx, trạng thái không đổi', 'P0', '[security]'],
      ['chu_tri gọi `DELETE /api/survey/<id>` phiếu do admin_A tạo → 4xx, phiếu còn', 'P1', '[security]'],
      ['Tiêu đề phiếu `<img src=x onerror=alert(1)>` → hiện dạng text ở lưới, popconfirm, «Phiếu của tôi», modal kết quả', 'P1', 'mục 19 checklist'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID)', [
    B('ST', 'TC phát sinh do QA chọn 2026-10-08', [
      ['Sau Hoàn thành (form ở `command=Edit`) bấm «Hủy» → form đóng, phiếu vẫn «Hoạt động», dữ liệu giữ nguyên (case gốc của bước đóng form trong mọi case dựng phiếu)', 'P1', 'QLPLYK_98 · R-55 · [Jordan W5 #48]'],
      ['Phát lại request tạo phiếu với tiêu đề 300 ký tự → 4xx hoặc lưu đã cắt — ghi nhận; KHÔNG được lưu đủ 300', 'P2', '[security] · [PENDING Q-HKG-168] · [Jordan W5 #49]', 'EG'],
      ['Tìm phiếu bằng chữ thường / không dấu với tiêu đề có dấu → ghi nhận', 'P3', '[PENDING Q-HKG-76] · [Jordan W5 #50]', 'EG'],
    ]),
  ]),
]);
