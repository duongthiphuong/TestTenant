/**
 * Cây blueprint wave 6 — sheet 11 «Sơ đồ chỗ ngồi» (tab Sơ đồ ở form phiên + popup sơ đồ trong phòng). Nguồn sự thật cho ID (R-53).
 * Cổng 2 — QA ủy quyền (D-30). Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?].
 * Ref hai report của khách (UI cũ): `SĐCN-CH_n` = «(Cấu hình phiên họp) Sơ đồ chỗ ngồi» · `SĐCN-TD_n` = «(Tham dự) Sơ đồ chỗ ngồi».
 * Lệch UI iMeeting → «Spec mismatch»; chỉ nhãn có trong báo cáo khảo sát wave 6 §3 mới gắn [Observed KS 2026-10-08] (R-75).
 * Dữ liệu (R-38, D-30 mục 6): phòng `QA-AUTOTEST <MÃ> <RUN_ID> Phòng` (có / không ảnh sơ đồ) + phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên`
 * dùng phòng đó — sau case xóa phiên rồi xóa phòng, đọc lại. Không sửa phòng dùng chung.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_SDC_', 'Sơ đồ chỗ ngồi', [
  U('Quyền truy cập & lối vào sơ đồ', [
    B('AUTHZ', 'Vai trò × sơ đồ (SĐCN-CH_1–6 · SĐCN-TD_1–2, 17–18)', [
      ['admin_A (người tạo phiên): form «Cập nhật phiên họp» → tab «Sơ đồ chỗ ngồi» → «Chọn sơ đồ phòng họp» → popup «Sắp xếp chỗ ngồi» có Lưu · Hủy, thao tác được', 'P1', '★happy · SĐCN-CH_1 · SĐCN-CH_5 · [Observed KS 2026-10-08]'],
      ['chu_tri vào phòng (phiên Công bố) → panel Thành phần tham dự → «Sơ đồ chỗ ngồi» → popup sơ đồ có chọn sơ đồ, thêm vào sơ đồ, Lưu (được sắp xếp)', 'P1', 'SĐCN-CH_2 · SĐCN-TD_1 · [Observed KS 2026-10-08: nút «Sơ đồ chỗ ngồi»] · popup trong phòng chưa quan sát'],
      ['thu_ky vào phòng → «Sơ đồ chỗ ngồi» → được sắp xếp như chu_tri; không vào được phòng khi phiên Công bố → Blocked theo L-02', 'P1', 'SĐCN-CH_3 · SĐCN-TD_1 · L-02 · chưa quan sát với thu_ky'],
      ['thanh_vien (người tham dự) xem sơ đồ trong phòng chỉ đọc: không có chọn sơ đồ / thêm vào sơ đồ / Lưu; cần vào phòng → L-02', 'P1', 'SĐCN-CH_6 · SĐCN-TD_2 · L-02'],
      ['ho_tro (Hỗ trợ) chỉ xem sơ đồ, không có nút sắp xếp; cần vào phòng → L-02', 'P2', 'SĐCN-TD_2 · L-02'],
      ['Khách mời chỉ xem sơ đồ — chưa có tài khoản khách mời đăng nhập được', 'P2', 'SĐCN-TD_2 · [PENDING Q-HKG-01]'],
      ['thanh_vien không có lối vào popup «Sắp xếp chỗ ngồi» của form phiên: «Phiên họp» không có icon Sửa với phiên được mời, hoặc «Không đủ quyền truy cập»', 'P1', 'SĐCN-CH_1 · SĐCN-CH_6'],
      ['admin_A (có quyền quản lý phòng họp): popup «Chọn sơ đồ phòng họp» có nút «Quản lý phòng họp»', 'P1', 'SĐCN-CH_5 · SĐCN-TD_17 · [Observed KS 2026-10-08]'],
      ['chu_tri (không quản lý phòng họp) trong phòng: popup chọn sơ đồ không có «Quản lý phòng họp»', 'P1', 'SĐCN-TD_18 · SĐCN-TD_13 · [PENDING Q-HKG-167] quyền Phòng họp của Lãnh đạo chưa rõ · [PENDING Q-HKG-222]'],
      ['Tài khoản chỉ có quyền Quản lý phòng họp (không tạo phiên): vào `/admin/meetings/rooms` được, không có lối vào sơ đồ của phiên', 'P2', 'SĐCN-CH_4 · [PENDING Q-HKG-167] chưa có tài khoản chia quyền lẻ · [PENDING Q-HKG-222]'],
      ['thanh_vien phát lại request lưu sơ đồ của phiên (mẫu lấy từ admin_A) bằng token của mình → 4xx, sơ đồ không đổi', 'P0', '[security] · SĐCN-CH_6 · R-60 · R-72'],
      ['nguoi_duyet_tl (không được mời) phát lại request đọc phiên kèm sơ đồ → 4xx, không trả danh sách thành phần / vị trí', 'P1', '[security] · SĐCN-TD_2 · R-81'],
    ]),
  ]),

  U('Popup «Sắp xếp chỗ ngồi» — giao diện', [
    B('CL', 'Tab Sơ đồ & popup (SĐCN-CH_7, 10–11 · SĐCN-TD_3–6)', [
      ['Tab «Sơ đồ chỗ ngồi» của phiên chưa chọn sơ đồ: chỉ có nút «Chọn sơ đồ phòng họp»', 'P2', 'SĐCN-CH_7 · SĐCN-TD_13 · [Observed KS 2026-10-08]'],
      ['Mặc định popup: «Tổng: 4 | Đã xếp chỗ: 0/4 | Chưa xếp chỗ: 4/4» · «Chưa có sơ đồ nào được chọn» · «Chọn sơ đồ phòng họp» · hai danh sách (Chọn tất cả / Bỏ chọn tất cả) · «Tìm kiếm theo tên» · «Lọc theo vai trò» · Lưu · Hủy', 'P1', 'SĐCN-CH_11 · SĐCN-TD_4 · SĐCN-TD_5 · SĐCN-TD_6 · [Observed KS 2026-10-08]'],
      ['Chính tả popup: nhãn vai trò «Thư kí» (nơi khác «Thư ký») → Failed theo D-29; đọc hết chữ trong popup', 'P2', 'SĐCN-CH_10 · SĐCN-TD_3 · [Observed KS 2026-10-08: «Thư kí»] · FAIL tiềm năng (KS §7.2) · [PENDING Q-HKG-223] ma trận quyền của khách cũng viết «Thư kí»'],
      ['Tiêu đề popup («Sắp xếp chỗ ngồi» ở SĐCN-CH_11, «Sơ đồ chỗ ngồi» + tên phiên ở SĐCN-TD_4) và «2 chế độ thay đổi bố cục» (SĐCN-CH_11 mục 3) — ghi nhận', 'P3', 'SĐCN-CH_11 · SĐCN-TD_4 · Spec mismatch · [PENDING Q-HKG-205]'],
      ['Zoom 80% và 200%: popup không vỡ, Lưu / Hủy vẫn bấm được', 'P3', 'checklist 1 · [PENDING Q-HKG-70]'],
      ['Tab / Shift+Tab đi trong popup không lọt ra form phía sau; Esc / bấm ngoài popup khi đã xếp dở → ghi nhận đóng hay giữ', 'P3', 'checklist 14 · [PENDING Q-HKG-68]'],
    ]),
  ]),

  U('Chọn sơ đồ phòng họp', [
    B('CL', 'Popup «Chọn sơ đồ phòng họp» (SĐCN-CH_17–22, 107 · SĐCN-TD_13–16)', [
      ['Phòng của phiên chưa có ảnh sơ đồ → popup hiện «Phòng họp chưa được cấu hình sơ đồ» + «Quản lý phòng họp» + «Xác nhận»', 'P1', 'SĐCN-CH_21 · SĐCN-CH_22 · SĐCN-CH_107 · [Observed KS 2026-10-08]'],
      ['Phòng có 1 ảnh sơ đồ → popup hiện ảnh; chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh, hết «Chưa có sơ đồ nào được chọn»', 'P0', '★happy · SĐCN-CH_17 · SĐCN-CH_19 · SĐCN-TD_13 · lưới ảnh chưa quan sát'],
      ['Mặc định popup chọn sơ đồ khi phòng có ảnh: tiêu đề «Chọn sơ đồ phòng họp», danh sách ảnh, «Quản lý phòng họp», «Xác nhận», nút đóng', 'P2', 'SĐCN-CH_18 · [Observed KS 2026-10-08: tiêu đề, Quản lý phòng họp, Xác nhận]'],
      ['Chọn ảnh rồi bấm đóng (X) → không áp sơ đồ, vẫn «Chưa có sơ đồ nào được chọn»', 'P2', 'SĐCN-CH_20 · SĐCN-TD_16'],
      ['Chỉ chọn được 1 ảnh: phòng có 2 ảnh → bấm ảnh 1 rồi ảnh 2 → chỉ ảnh 2 được chọn, Xác nhận hiện ảnh 2', 'P2', 'SĐCN-TD_15 · [PENDING Q-HKG-221] phòng nhận một hay nhiều ảnh'],
    ]),
    B('EG', 'Xác nhận khi chưa có / chưa chọn ảnh', [
      ['Phòng chưa có sơ đồ → bấm «Xác nhận» → ghi nhận đóng popup / báo lỗi', 'P3', 'SĐCN-CH_107 · [PENDING Q-HKG-201]'],
      ['Phòng có ảnh → «Xác nhận» khi chưa bấm ảnh nào → ghi nhận chặn / báo / giữ trống', 'P3', '[PENDING Q-HKG-201]'],
    ]),
  ]),

  U('Quản lý phòng họp từ popup (D-30 mục 5 — chi tiết trường ở HKG_PH_)', [
    B('CL', 'Lối vào và một lượt Lưu (SĐCN-CH_23, 106, 117 · SĐCN-TD_17, 19, 113–116)', [
      ['«Quản lý phòng họp» mở form «Thêm mới phòng họp» (Mã PH… tự sinh, Tên phòng *, Trạng thái «Hoạt động» mờ, Kinh độ / Vĩ độ ±, Sơ đồ) — spec: popup chỉnh sửa phòng của phiên', 'P1', 'SĐCN-CH_23 · SĐCN-TD_19 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-199] · FAIL tiềm năng (KS §7.3)'],
      ['Lưu một phòng mới đủ trường từ popup → toast thêm mới, quay về popup chọn sơ đồ; ghi nhận ảnh phòng mới có hiện trong danh sách không', 'P1', 'SĐCN-CH_106 · SĐCN-TD_113 · [PENDING Q-HKG-199] · chi tiết trường HKG_PH_42–HKG_PH_102'],
      ['Hủy / X ở form phòng mở từ popup → không tạo phòng, quay lại popup chọn sơ đồ', 'P2', 'SĐCN-TD_114 · SĐCN-TD_115 · SĐCN-TD_116 · SĐCN-CH_118 · HKG_PH_103 · HKG_PH_104'],
      ['Thêm ảnh JPG cho phòng của phiên ở `/admin/meetings/rooms` → mở lại popup chọn sơ đồ thấy ảnh mới', 'P1', 'SĐCN-CH_117 · SĐCN-TD_113 (khách: «Không hiện ảnh có dung lượng lớn khi xem lại») · HKG_PH_109'],
    ]),
    B('EP', 'Thông báo riêng của form phòng (SĐCN-TD_20–62 · SĐCN-CH_24–55)', [
      ['Tên phòng để trống → «Tên phòng họp không được để trống» báo ngay, không lưu', 'P2', 'SĐCN-CH_25 · SĐCN-TD_20 · [Observed KS 2026-10-08] · HKG_PH_52'],
      ['Tên phòng trùng phòng khác → «Tên phòng họp đã tồn tại!», không lưu', 'P2', 'SĐCN-CH_30 · SĐCN-TD_29 · HKG_PH_64'],
      ['Kinh độ gõ `abc` → spec «Vui lòng chỉ nhập số!»; UI ô số có nút ± — ghi', 'P2', 'SĐCN-TD_30 · SĐCN-TD_33 · SĐCN-CH_39 · Spec mismatch · HKG_PH_76'],
      ['Kinh độ `200` → «Vui lòng nhập kinh độ từ -180 đến 180 độ!» hoặc UI kẹp về biên', 'P2', 'SĐCN-TD_34 · SĐCN-CH_43 · [PENDING Q-HKG-58] · HKG_PH_75', 'BVA'],
      ['Vĩ độ `-91` → «Vui lòng nhập vĩ độ từ -90 đến 90 độ!» hoặc UI kẹp về biên', 'P2', 'SĐCN-TD_43 · SĐCN-CH_52 · [PENDING Q-HKG-58] · HKG_PH_83', 'BVA'],
      ['Vĩ độ gõ `abc` → spec «Vui lòng chỉ nhập số!» — ghi', 'P3', 'SĐCN-TD_39 · SĐCN-CH_48 · Spec mismatch · HKG_PH_84'],
      ['Sơ đồ từ thiết bị là `.pdf` → «Không đúng định dạng cho phép: JPG, JPEG, WEBP, SVG!», không nhận; UI `accept` có `.png` (spec không có)', 'P2', 'SĐCN-TD_48 · SĐCN-CH_55 · [Observed KS 2026-10-08: accept] · Spec mismatch · HKG_PH_92'],
      ['Hộp chọn tệp của «Kéo ảnh vào đây hoặc bấm để chọn» chỉ lọc ảnh jpg / jpeg / png / webp / svg', 'P3', 'SĐCN-CH_54 · SĐCN-CH_55 · SĐCN-TD_50 · [Observed KS 2026-10-08: accept]'],
      ['Ảnh sơ đồ > 50MB (ảnh thăm dò 51MB sinh lúc chạy) → «Vượt quá dung lượng cho phép: 50MB!» — ⊘0, chỉ ghi số đo', 'P2', 'SĐCN-TD_49 · SĐCN-TD_62 · [PENDING Q-HKG-26] · [PENDING Q-HKG-59] · HKG_PH_97', 'BVA'],
      ['«Chọn từ thư viện tài liệu»: PDF trong Thư viện cá nhân không hiện, hoặc chọn → «Không đúng định dạng…»', 'P2', 'SĐCN-TD_56 · SĐCN-TD_61 · [Observed KS 2026-10-08: «Chọn từ thư viện tài liệu»] · HKG_PH_101'],
      ['Chọn 2 ảnh một lần vào vùng sơ đồ → ghi nhận nhận 1 hay nhiều (spec «không giới hạn số lượng»)', 'P3', 'SĐCN-TD_52 · SĐCN-TD_57 · [PENDING Q-HKG-221]'],
    ]),
  ]),

  U('Danh sách chưa xếp chỗ — xếp chỗ', [
    B('CL', 'Hiển thị & thêm vào sơ đồ (SĐCN-CH_70–77 · SĐCN-TD_5, 117–118)', [
      ['Mặc định «Danh sách chưa xếp chỗ»: 4 thành phần kèm vai trò (Chủ trì · Thư kí · Cá nhân tham gia · Người hỗ trợ), nút «Chọn tất cả»', 'P1', 'SĐCN-CH_70 · SĐCN-TD_5 · [Observed KS 2026-10-08]'],
      ['Phiên mời thêm đơn vị «Phòng Công nghệ thông tin» → danh sách hiện đơn vị hay từng cá nhân; nhiều dòng → hai danh sách có thanh cuộn', 'P3', 'SĐCN-CH_71 · SĐCN-CH_89 · [PENDING Q-HKG-200]'],
      ['Tick «QA-AUTOTEST Thư ký» → «Thêm vào sơ đồ phòng họp» → avatar + tên trên ảnh, chuyển sang danh sách đã xếp, thống kê «Đã xếp chỗ: 1/4 | Chưa xếp chỗ: 3/4»', 'P0', '★happy · SĐCN-CH_74 · SĐCN-TD_117'],
      ['«Thêm vào sơ đồ phòng họp» chỉ hiện khi đã tick ≥ 1 cá nhân; bỏ tick → ẩn', 'P2', 'SĐCN-CH_73'],
      ['Tick 2 cá nhân → Thêm → 2 avatar, thống kê 2/4 · 2/4', 'P1', 'SĐCN-CH_75'],
      ['«Chọn tất cả» → tick hết → Thêm → 4 lên sơ đồ, danh sách chưa xếp trống, «Chọn tất cả» ẩn', 'P1', 'SĐCN-CH_76 · SĐCN-CH_77 · SĐCN-TD_118 · SĐCN-TD_5'],
      ['Kéo một cá nhân từ danh sách chưa xếp thả lên ảnh sơ đồ → avatar tại điểm thả (nếu UI hỗ trợ kéo-thả)', 'P2', 'KẾ-HOẠCH sheet 11 «kéo-thả gán ghế» · [PENDING Q-HKG-205]'],
      ['Phòng chưa cấu hình sơ đồ → tick cá nhân → «Thêm vào sơ đồ phòng họp» → ghi nhận nút bị khóa / báo', 'P2', 'SĐCN-CH_107 · [PENDING Q-HKG-201]', 'EG'],
    ]),
  ]),

  U('Tìm kiếm & lọc — danh sách chưa xếp chỗ', [
    B('EP', 'Ô «Tìm kiếm theo tên» (SĐCN-CH_78–84 · SĐCN-TD_95–103)', [
      ['Gõ tên đầy đủ «QA-AUTOTEST Thư ký» → bấm icon tìm → chỉ thu_ky', 'P1', 'SĐCN-CH_78 · SĐCN-TD_95 · [Observed KS 2026-10-08: ô «Tìm kiếm theo tên»]'],
      ['Nhấn Enter thay cho icon tìm → cùng kết quả', 'P2', 'SĐCN-CH_80'],
      ['Gõ từ cuối «Hỗ trợ» → ra «QA-AUTOTEST Hỗ trợ»', 'P2', 'SĐCN-CH_81'],
      ['Tên không có trong danh sách → «Không có dữ liệu phù hợp» (khách ghi: không hiện ghi chú)', 'P1', 'SĐCN-TD_96 · SĐCN-TD_99 · SĐCN-CH_79 · FAIL tiềm năng (khách)'],
      ['Tìm theo tên đơn vị «Phòng Công nghệ thông tin» → SĐCN-CH_82/98 không tìm theo đơn vị, SĐCN-TD_97/98 tìm theo đơn vị — ghi nhận', 'P2', 'SĐCN-TD_97 · SĐCN-TD_98 · SĐCN-CH_82 · [PENDING Q-HKG-200]'],
      ['Khoảng trắng đầu / cuối «  QA-AUTOTEST Thư ký  » → cắt khoảng trắng, ra thu_ky', 'P2', 'SĐCN-CH_83 · SĐCN-TD_95'],
      ['Chữ thường «qa-autotest thư ký» → cùng kết quả; không dấu «QA-AUTOTEST Thu ky» → ghi nhận', 'P2', 'SĐCN-TD_95 · [PENDING Q-HKG-76]'],
      ['Từ khóa `</td>` → không lỗi, «Không có dữ liệu phù hợp», ô tìm hiện nguyên văn', 'P2', 'SĐCN-CH_84 · checklist 2.6'],
    ]),
    B('CL', 'Lọc theo vai trò (SĐCN-CH_85–86 · SĐCN-TD_105–108)', [
      ['Mặc định «Lọc tất cả»; mở ra có Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ (khách: thiếu Thư ký)', 'P1', 'SĐCN-CH_85 · SĐCN-TD_105 · SĐCN-TD_106 · FAIL tiềm năng (khách)'],
      ['Lọc «Chủ trì» → chỉ chu_tri (khách: không lọc được)', 'P1', 'SĐCN-CH_86 · SĐCN-TD_107 · FAIL tiềm năng (khách)'],
      ['Chọn nhiều vai trò Chủ trì + Hỗ trợ → hiện đúng 2 người', 'P2', 'SĐCN-TD_108'],
      ['Phiên có khách mời → lọc «Khách mời» → chỉ khách', 'P2', 'SĐCN-TD_105 · SĐCN-TD_106'],
      ['Tìm «QA-AUTOTEST» + lọc Thư ký → chỉ thu_ky; bỏ lọc → về đủ 4', 'P2', 'checklist 3', 'EG'],
      ['Phiên có ủy quyền → danh sách hiện người ủy quyền hay người nhận (spec cắt «Nếu ủy quyền thì sẽ hiện…»)', 'P3', 'SĐCN-TD_97 · SĐCN-TD_100 · [PENDING Q-HKG-203]', 'EG'],
    ]),
  ]),

  U('Danh sách đã xếp chỗ', [
    B('CL', 'Hiển thị & bỏ khỏi sơ đồ (SĐCN-CH_87–93, 116 · SĐCN-TD_6, 119–121)', [
      ['Chưa xếp ai: danh sách đã xếp trống, chữ «Tất cả các thành phần tham gia chưa được xếp chỗ» (spec «Chưa có vị…»)', 'P2', 'SĐCN-CH_87 · SĐCN-TD_6 · [Observed KS 2026-10-08] · Spec mismatch'],
      ['Xếp 2 người → danh sách đã xếp đúng 2 người, có «Bỏ chọn tất cả»', 'P2', 'SĐCN-CH_88 · SĐCN-CH_92'],
      ['Tick 1 người đã xếp → «Bỏ chọn khỏi sơ đồ phòng họp» → avatar mất khỏi ảnh, về chưa xếp, thống kê giảm', 'P1', 'SĐCN-CH_90 · SĐCN-TD_120'],
      ['«Bỏ chọn tất cả» → mọi người về chưa xếp, ảnh không còn avatar, «Đã xếp chỗ: 0/4»', 'P1', 'SĐCN-CH_93 · SĐCN-TD_121'],
      ['Icon X trên avatar ở ảnh sơ đồ → người đó về danh sách chưa xếp', 'P1', 'SĐCN-CH_116 · SĐCN-TD_119'],
    ]),
    B('EP', 'Tìm & lọc (SĐCN-CH_94–102 · SĐCN-TD_82–94)', [
      ['Tìm tên có trong danh sách đã xếp → chỉ người đó', 'P2', 'SĐCN-CH_94 · SĐCN-TD_82'],
      ['Tìm tên không có → «Không có dữ liệu phù hợp» (khách: không hiện ghi chú)', 'P1', 'SĐCN-TD_83 · SĐCN-TD_86 · SĐCN-CH_95 · FAIL tiềm năng (khách)'],
      ['Tìm theo đơn vị / SĐT / email / vai trò → SĐCN-CH_98 «không tìm» vs SĐCN-TD_85 «tìm theo đơn vị» — ghi nhận', 'P2', 'SĐCN-CH_98 · SĐCN-TD_85 · [PENDING Q-HKG-200]'],
      ['Vệ sinh ô tìm (parity với danh sách chưa xếp): khoảng trắng đầu / cuối, chữ thường, `</td>`', 'P3', 'SĐCN-CH_99 · SĐCN-CH_100 · SĐCN-TD_88'],
      ['Lọc vai trò mặc định «Lọc tất cả», danh sách có Thư ký (khách: thiếu Thư ký)', 'P1', 'SĐCN-CH_101 · SĐCN-TD_91 · SĐCN-TD_92 · FAIL tiềm năng (khách)', 'CL'],
      ['Lọc «Thư ký» → chỉ thu_ky (khách: không lọc được)', 'P1', 'SĐCN-CH_102 · SĐCN-TD_93 · FAIL tiềm năng (khách)', 'CL'],
      ['Chọn nhiều vai trò ở danh sách đã xếp → hiện đủ người của các vai trò đã chọn', 'P2', 'SĐCN-TD_94', 'CL'],
    ]),
  ]),

  U('Kích thước & xoay sơ đồ (trong phòng)', [
    B('CL', 'Thay đổi kích thước, xoay (SĐCN-TD_77–81)', [
      ['Mặc định ảnh sơ đồ vừa màn hình, có icon «Hiển thị kích thước vừa màn hình»', 'P2', 'SĐCN-TD_77 · chưa quan sát'],
      ['Phóng to / full màn hình → avatar giữ đúng vị trí tương đối trên ảnh', 'P2', 'SĐCN-TD_78'],
      ['Từ full màn hình về kích thước mặc định → avatar không lệch', 'P3', 'SĐCN-TD_79'],
      ['Xoay 180° theo chiều kim đồng hồ → avatar không lệch khỏi ảnh', 'P2', 'SĐCN-TD_80'],
      ['Phóng to kết hợp xoay 180° → avatar không lệch', 'P3', 'SĐCN-TD_81'],
    ]),
  ]),

  U('Lưu / Hủy / đóng — thêm mới sơ đồ', [
    B('ST', 'Lưu (SĐCN-CH_8, 104–105, 107)', [
      ['Chọn sơ đồ → xếp 4 người → Lưu popup «Lưu sơ đồ phòng họp thành công!» → Lưu phiên → mở lại thấy sơ đồ + 4 vị trí', 'P0', '★happy · SĐCN-CH_104 · SĐCN-CH_8'],
      ['Chọn sơ đồ, không xếp ai → Lưu → Lưu phiên → mở lại có sơ đồ, «Đã xếp chỗ: 0/4»', 'P1', 'SĐCN-CH_105'],
      ['Phiên Bản nháp: xếp 2 người ở tab Sơ đồ → Lưu popup → Lưu phiên → «Gửi Duyệt» → mở lại giữ sơ đồ', 'P2', 'SĐCN-CH_104 bước 5 (Gửi duyệt)'],
      ['Phòng chưa cấu hình sơ đồ → Lưu popup → ghi nhận lưu được / báo lỗi', 'P2', 'SĐCN-CH_107 · [PENDING Q-HKG-201]'],
      ['Bấm Lưu popup 2 lần thật nhanh → không lỗi, mở lại đúng một bộ vị trí', 'P3', 'checklist 13.1', 'EG'],
    ]),
    B('ST', 'Hủy / F5 / X / Đóng (SĐCN-CH_108–113)', [
      ['Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ', 'P1', 'SĐCN-CH_108'],
      ['Xếp chỗ → X popup → Lưu phiên → mở lại không có sơ đồ', 'P2', 'SĐCN-CH_110'],
      ['Xếp chỗ → F5 → mở lại không có sơ đồ', 'P2', 'SĐCN-CH_109'],
      ['Xếp chỗ → Lưu popup → «Đóng» form phiên (không Lưu phiên) → mở lại không có sơ đồ', 'P1', 'SĐCN-CH_112'],
      ['Xếp chỗ → Lưu popup → X form phiên → mở lại không có sơ đồ', 'P2', 'SĐCN-CH_113'],
    ]),
  ]),

  U('Chỉnh sửa sơ đồ đã lưu', [
    B('ST', 'Sửa & hủy sửa (SĐCN-CH_114–122 · SĐCN-TD_109–112)', [
      ['Kéo avatar đã lưu sang vị trí khác → Lưu → Lưu phiên → mở lại ở vị trí mới', 'P1', 'SĐCN-CH_114 · [PENDING Q-HKG-205]'],
      ['Thêm «QA-AUTOTEST Người duyệt TL» vào phiên → hiện ở chưa xếp → xếp → Lưu → mở lại có 5 người trên ảnh', 'P1', 'SĐCN-CH_115 · SĐCN-TD_104'],
      ['Bỏ 1 người bằng icon X trên avatar → Lưu → Lưu phiên → mở lại người đó ở chưa xếp', 'P1', 'SĐCN-CH_116'],
      ['Đổi sang ảnh sơ đồ khác khi đã xếp (form phiên) → người đã xếp còn chỗ (khách: mất chỗ)', 'P1', 'SĐCN-TD_109 · SĐCN-CH_117 · FAIL tiềm năng (khách)'],
      ['Sửa (bỏ 1 người) → Hủy / X popup → mở lại giữ bản cũ', 'P2', 'SĐCN-CH_118 · SĐCN-CH_120 · SĐCN-TD_110'],
      ['Sửa → Lưu popup → «Đóng» form phiên không Lưu → mở lại giữ bản cũ', 'P2', 'SĐCN-CH_121 · SĐCN-CH_122'],
      ['Sửa sơ đồ khi phiên Đang diễn ra — ghi nhận (L-02)', 'P3', '[PENDING Q-HKG-37] · L-02', 'EG'],
      ['Gỡ thành phần đã xếp khỏi phiên → ghi nhận avatar còn trên sơ đồ hay mất', 'P2', '[PENDING Q-HKG-202]', 'EG'],
    ]),
  ]),

  U('Sơ đồ theo nội dung & đồng bộ', [
    B('CL', 'Nội dung phiên (SĐCN-CH_9 · SĐCN-TD_7–12)', [
      ['Phiên có ND1, ND2 và sơ đồ đã lưu → ND1 «Đồng bộ từ phiên họp» → sơ đồ ND1 giống sơ đồ phiên', 'P1', 'SĐCN-CH_9 · chưa quan sát'],
      ['Sau đồng bộ, sửa sơ đồ phiên → ND1 đổi theo hay không — ghi nhận', 'P3', 'SĐCN-CH_9 · [PENDING Q-HKG-204]', 'EG'],
      ['Trong phòng: mặc định hiện sơ đồ của phiên', 'P2', 'SĐCN-TD_7'],
      ['Ô chọn phiên / nội dung liệt kê tên phiên + ND1, ND2; chỉ chọn được 1', 'P2', 'SĐCN-TD_8 · SĐCN-TD_9 · SĐCN-TD_10'],
      ['Chọn ND1 → hiện sơ đồ và thành phần của ND1 (khách: hiện sai thành phần)', 'P1', 'SĐCN-TD_11 · FAIL tiềm năng (khách)'],
      ['Thống kê Tổng / Đã xếp chỗ / Chưa xếp chỗ trong phòng đúng số đã xếp', 'P2', 'SĐCN-TD_4 · SĐCN-TD_12'],
    ]),
  ]),

  U('Sao chép phiên', [
    B('CL', 'Bản sao mang sơ đồ (SĐCN-CH_103 · D-20)', [
      ['Sao chép phiên đã lưu sơ đồ → bản sao có cùng ảnh và vị trí', 'P1', 'SĐCN-CH_103 · D-20'],
      ['Sửa sơ đồ của bản sao → sơ đồ phiên nguồn không đổi', 'P2', 'SĐCN-CH_103', 'EG'],
    ]),
  ]),

  U('Sơ đồ trong phòng họp (chu_tri, thu_ky)', [
    B('CL', 'Popup trong phòng (SĐCN-TD_1, 4–6, 82–112, 117–121)', [
      ['chu_tri: popup sơ đồ trong phòng có tiêu đề «Sơ đồ chỗ ngồi» + tên phiên, thống kê, hai danh sách, chọn sơ đồ', 'P1', 'SĐCN-TD_4 · SĐCN-TD_5 · SĐCN-TD_6 · [Observed KS 2026-10-08: nút «Sơ đồ chỗ ngồi»]'],
      ['Đồng bộ hai chiều: admin_A lưu ở form phiên → chu_tri thấy trong phòng; chu_tri bỏ 1 người → Lưu → admin_A mở form thấy', 'P1', 'SĐCN-TD_117 · SĐCN-TD_120 · SĐCN-CH_104'],
      ['Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ (khách: mất chỗ)', 'P1', 'SĐCN-TD_109 · FAIL tiềm năng (khách)'],
      ['Trong phòng sửa rồi Hủy / X → sơ đồ không đổi', 'P2', 'SĐCN-TD_110 · SĐCN-TD_111 · SĐCN-TD_112'],
      ['Tìm & lọc trong phòng (parity đại diện): tên đầy đủ, tên không có, lọc Chủ trì', 'P2', 'SĐCN-TD_82 · SĐCN-TD_83 · SĐCN-TD_93 · parity UC-06/UC-07'],
    ]),
  ]),

  U('Chỉ định phát biểu từ sơ đồ — phase 2 (D-19)', [
    B('CL', 'Untest ở report (SĐCN-TD_63–76, 122–127)', [
      ['Nút «Chỉ định phát biểu» hiện với chu_tri cho người đã điểm danh; không hiện với thanh_vien; không chỉ định được người Chưa điểm danh / Vắng mặt', 'P3', 'SĐCN-TD_63 · SĐCN-TD_64 · SĐCN-TD_65 · [PENDING Q-HKG-16] · L-02'],
      ['Popup nhập nội dung: Nội dung trống → «Nội dung chỉ định phát biểu không được để trống»', 'P3', 'SĐCN-TD_66 · SĐCN-TD_67 · SĐCN-TD_68 · [PENDING Q-HKG-16]'],
      ['Nội dung hợp lệ: có dấu, số, ký tự đặc biệt, thẻ HTML hiện dạng text, cắt khoảng trắng, dán, trùng nội dung trước', 'P3', 'SĐCN-TD_69–76 · [PENDING Q-HKG-16]'],
      ['Chỉ định thành công → người đó «Đang trong phát biểu», người đang phát biểu trước dừng', 'P3', 'SĐCN-TD_122 · SĐCN-TD_123 · [PENDING Q-HKG-16]'],
      ['Duyệt / Từ chối đăng ký phát biểu từ sơ đồ (lý do từ chối bắt buộc) — chi tiết ở HKG_DBP_', 'P3', 'SĐCN-TD_124 · SĐCN-TD_125 · SĐCN-TD_126 · [PENDING Q-HKG-16]'],
      ['Kết thúc phát biểu từ sơ đồ → «Đã phát biểu» — chi tiết ở HKG_DHP_ / HKG_DBP_', 'P3', 'SĐCN-TD_127 · [PENDING Q-HKG-16]'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'Nội dung độc hại', [
      ['Ảnh sơ đồ SVG có script (phòng QA) → hiển thị ở popup chọn sơ đồ và popup Sắp xếp không chạy script', 'P1', '[security] · HKG_PH_119 · checklist 19'],
      ['Khách mời tên có `<img onerror>` mời vào phiên → hiện dạng text ở hai danh sách và nhãn avatar', 'P2', '[security] · checklist 19'],
      ['Ô «Tìm kiếm theo tên» gõ `<img src=x onerror>` → không chạy, hiện dạng text', 'P2', '[security] · checklist 19 · checklist 2.6'],
    ]),
  ]),

  U('Vòng đời phòng × phiên', [
    B('EG', 'Đổi phòng / ảnh sau khi đã lưu sơ đồ', [
      ['Đổi Địa điểm phiên sang phòng khác sau khi đã lưu sơ đồ → ghi nhận sơ đồ cũ giữ / xóa', 'P2', '[PENDING Q-HKG-202]'],
      ['Xóa ảnh khỏi phòng (sửa phòng) khi phiên đang dùng ảnh đó → ghi nhận sơ đồ của phiên', 'P2', '[PENDING Q-HKG-202] · [PENDING Q-HKG-59]'],
    ]),
  ]),

  // Thêm cuối plan (R-64: không đánh số lại lá cũ) — TC phát sinh Jordan W6 #26–#29
  U('Bổ sung sau review Jordan W6', [
    B('EG', 'TC phát sinh sau review', [
      ['Hai phiên dùng chung một phòng: sơ đồ của phiên A không bị ghi sang phiên B (sơ đồ lưu theo phiên, không theo phòng)', 'P1', 'Jordan W6 #26 · SĐCN-CH_104'],
      ['thu_ky bỏ 1 người khỏi sơ đồ trong phòng → Lưu → admin_A thấy ở form phiên; không vào được phòng → Blocked theo L-02', 'P2', 'Jordan W6 #27 · SĐCN-CH_3 · SĐCN-TD_120 · L-02', 'AUTHZ'],
      ['Double-click «Thêm vào sơ đồ phòng họp» → không nhân đôi avatar', 'P3', 'Jordan W6 #28 · checklist 13.1'],
      ['F5 trong phòng khi đang sửa sơ đồ chưa Lưu → giữ bản đã lưu', 'P3', 'Jordan W6 #29 · SĐCN-TD_110 · [PENDING Q-HKG-55]', 'ST'],
    ]),
  ]),
]);
