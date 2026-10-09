/**
 * Cây blueprint wave 4 — sheet 16 «Trong phiên - Tài liệu, ghi chú» (phía người dự: màn chờ + phòng họp).
 * Nguồn sự thật cho ID — blueprint và tc-data sinh từ đây (R-53).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec, ★happy, [PENDING Q-HKG-n],
 * [Observed …], [security], [lỗi khách #n], [Spec UI cũ], ⚠0 (ngưỡng spec không ghi số).
 * Ký hiệu ref (report «Màn hình tham dự phiên họp» và «Màn hình chờ» viết cho UI cũ — trùng tiền tố nên đổi tên khi trích):
 *   TPTDt_x = sheet «Tài liệu phiên họp» trong phòng (report gốc dùng TPTD_, trùng TPTD_ thành phần phòng của wave 3)
 *   TLCN_x  = sheet «Tài liệu cá nhân» trong phòng · TLCNc_x = sheet «Màn tài liệu cá nhân» ở màn chờ
 *   TLPHc_x = sheet «Màn tài liệu phiên họp» ở màn chờ (report gốc dùng TLPH_, trùng TLPH_ của sheet 10 «Tài liệu phiên - Cấu hình»)
 *   GC_x    = sheet «Ghi chú» · hàng không có mã: «<sheet> R<hàng>»
 * Spec viết cho UI cũ → lệch UI iMeeting ghi «Spec mismatch», Observed không tự dùng chấm Fail.
 * Câu hỏi mới Q-HKG-129…165 dùng chung cả wave 4 (bảng ở blueprint_wave4) — một câu có thể gắn lá ở nhiều sheet.
 * Đề xuất tách 2 sheet theo ranh giới UC: UC-01…UC-09 → «Trong phiên - Tài liệu» (HKG_TLP_) ·
 * UC-10…UC-18 → «Trong phiên - Ghi chú, TL cá nhân» (HKG_GCN_). Chưa duyệt tách thì giữ một prefix HKG_TLP_.
 * Dữ liệu (R-38, R-54): phiên `QA-AUTOTEST <MÃ> <RUN_ID>`, tài liệu / nhóm / ghi chú mang hậu tố sau <RUN_ID>;
 * file mẫu lấy từ shared/upload-fixtures (D-03, không copy vào dự án).
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_TLP_', 'Trong phiên - Tài liệu, ghi chú', [
  // ═══════════════ ĐỀ XUẤT SHEET A «Trong phiên - Tài liệu» (UC-01 … UC-09) ═══════════════
  U('Màn chờ — Tài liệu phiên họp (chỉ xem)', [
    B('CL', 'Happy path & giao diện (mục 1, 15)', [
      ['thanh_vien mở màn chờ phiên Công bố có CĐ1 chứa `QA-AUTOTEST <MÃ> <RUN_ID> TL1.pdf` (chu_tri thêm, Đã duyệt) → mục «Tài liệu phiên họp»: tiêu đề «Tài liệu phiên họp», cột Tiêu đề · Hành động, cây Phiên họp › Nội dung › Chủ đề › TL1.pdf, ô Tìm kiếm, nút Xem · Thêm vào thư viện cá nhân · Tải xuống; KHÔNG có Thêm tài liệu', 'P0', '★happy · TLPHc_2 · MC_90 (wave 3 chỉ kiểm khối có hiển thị) · [Spec UI cũ]'],
      ['Bố cục, font, chính tả mục Tài liệu phiên họp — ghi nhận lỗi UI cũ #4782 còn hay hết', 'P3', 'TLPHc_1 · [lỗi khách #4782]'],
      ['Phiên Công bố chưa có tài liệu nào → mục hiện trạng thái rỗng, không lỗi — chép nguyên văn chữ', 'P2', 'mục 15.4 · [PENDING Q-HKG-107]'],
      ['CĐ1 có 30 tài liệu (PDF 1KB) → cây cuộn, không phân trang, không vỡ khung', 'P3', 'Note TL 09-08-2024 «scroll thay phân trang»'],
    ]),
    B('AUTHZ', 'Ai thấy tài liệu ở màn chờ', [
      ['Tài liệu TL1 có Cá nhân truy cập = thanh_vien → thanh_vien thấy; ho_tro (thành phần phiên, không trong truy cập) không thấy', 'P1', 'Màn tài liệu phiên họp R41 (tiền đề «chỉ cá nhân/đơn vị trong Cá nhân/Đơn vị truy cập») · R-38'],
      ['thanh_vien gửi duyệt `… CN1.pdf` từ Tài liệu cá nhân (Chờ duyệt) → ho_tro không thấy CN1 ở mục Tài liệu phiên họp của màn chờ', 'P1', 'TPTDt_1 · README §4.2'],
      ['Tài khoản không có quyền Thư viện tài liệu → không có nút «Thêm vào thư viện cá nhân»; tài khoản có quyền → có', 'P2', 'Màn tài liệu phiên họp R19–R20 · [PENDING Q-HKG-01] (cần tài khoản bị tắt quyền Thư viện)'],
    ]),
    B('CL', 'Ô tìm kiếm (2.6)', [
      ['Gõ «TL1» → chỉ còn TL1 kèm nhánh cha', 'P1', '★happy · TLPHc_14'],
      ['Gõ tên nhóm `… NhomA` → hiện nhóm và các file trong nhóm', 'P2', 'TLPHc_15'],
      ['Gõ tên chủ đề CĐ1 → hiện chủ đề và mọi tài liệu của nó', 'P2', 'TLPHc_16'],
      ['Gõ tên nội dung `ND1 QA` → hiện nội dung và mọi chủ đề con', 'P2', 'TLPHc_17'],
      ['Gõ «  TL1  » (khoảng trắng đầu/cuối) → kết quả như «TL1» — ghi nhận lỗi #4787 còn hay hết', 'P2', 'TLPHc_11 · [lỗi khách #4787]'],
    ]),
    B('CL', 'Xem · thư viện · tải xuống ở màn chờ (chi tiết ở UC «Xem tài liệu», «Thư viện cá nhân & tải xuống»)', [
      ['Ở màn chờ: Xem TL1.pdf mở đúng file; Tải xuống TL1.pdf đúng tên + đuôi, hash khớp file gốc', 'P1', 'TLPHc_19–38 · TLPHc_44'],
      ['Ở màn chờ: Thêm vào thư viện cá nhân → «Thêm vào thư mục cá nhân thành công»; Thư viện tài liệu › Thư viện cá nhân › Thư mục gốc có TL1.pdf', 'P2', 'TLPHc_40–43 · D-15'],
      ['Tải xuống nhóm `… NhomA` có 1 file → .zip đúng nội dung — ghi nhận lỗi #4835 còn hay hết', 'P2', 'TLPHc_45 · [lỗi khách #4835]'],
    ]),
  ]),

  U('Phòng họp — icon Tài liệu: mở, giao diện, ai thấy gì', [
    B('CL', 'Happy path & giao diện (mục 1)', [
      ['thanh_vien trong phòng (phiên Đang diễn ra, dựng bằng CHAY_XN) bấm icon Tài liệu (icon thư mục, thứ 2 từ trái) ở thanh công cụ đáy → panel «Tài liệu»: tab Phiên họp / Cá nhân, bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt, cây Phiên › Nội dung / Chủ đề, nút Thêm tài liệu · Thêm nhóm tài liệu · Xem · Thêm vào thư viện · Chỉnh sửa · Tải xuống — chép nguyên văn nhãn; ghi có tooltip ở icon không', 'P0', '★happy · TPTDt_1 · TPTDt_8–10 · R-66 · [Observed KS 2026-10-08 (chu_tri, phiên Công bố): tab Phiên họp / Cá nhân, bộ đếm, Thêm chủ đề, Thêm hành động; icon không tooltip] · [Spec UI cũ]'],
      ['Tiêu đề panel: spec TPTDt_9 ghi «Tài liệu cá nhân» (chép nhầm từ sheet cá nhân) — chấm theo «Tài liệu phiên họp», lệch ghi Spec mismatch', 'P3', 'TPTDt_9 · [Spec UI cũ]'],
      ['Tab / Shift+Tab trong panel; Zoom 80% / 200% không vỡ cây', 'P3', 'mục 1 · [PENDING Q-HKG-70]'],
      ['Phiên Công bố chưa Bắt đầu, thanh_vien đã Xác nhận → «Tham gia phiên họp» có bấm được không; vào được thì icon Tài liệu mở được, thấy TL1 Đã duyệt', 'P1', 'TPTDt_1 · tiền đề sheet Ghi chú «phiên Công bố» · [Observed KS 2026-10-08]: nút «Tham gia phiên họp» của thanh_vien bị mờ, URL &join=1 quay về màn chờ; chu_tri vào được'],
      ['Phiên Đã kết thúc → mở lại màn chờ / phòng: tài liệu còn xem / tải được không, nút Thêm còn không — ghi nhận', 'P1', 'D-09 · [PENDING Q-HKG-163]'],
    ]),
    B('DT', 'Vai trò × trạng thái tài liệu → thấy gì (README §4.2)', [
      ['Dựng CĐ1: TL-DD (chu_tri thêm, Đã duyệt), TL-CD (thanh_vien thêm, Chờ duyệt), TL-CD2 (nguoi_duyet_tl mời làm Người tham gia thứ hai, thêm, Chờ duyệt) → thanh_vien thấy TL-DD + TL-CD (nhãn «Chờ duyệt»), KHÔNG thấy TL-CD2', 'P0', 'TPTDt_1 · README §4.2 · R-38'],
      ['TL-TC của thanh_vien bị chu_tri từ chối → thanh_vien thấy TL-TC ở panel phiên hay chỉ ở Tài liệu cá nhân — ghi nhận', 'P2', 'TPTDt_1 · TLCN_140'],
      ['chu_tri thấy cả TL-DD, TL-CD, TL-CD2, TL-TC kèm nhãn trạng thái', 'P1', 'TPTDt_6'],
      ['thu_ky thấy như chu_tri', 'P1', 'TPTDt_7'],
      ['nguoi_duyet_tl là người duyệt CĐ1 (không mời làm người tham gia): thấy TL-DD + mọi Chờ duyệt của CĐ1, không thấy Chờ duyệt của CĐ2; có nút Duyệt / Từ chối (hành vi duyệt chấm ở sheet 12)', 'P1', 'TPTDt_3 · [PENDING Q-HKG-49]'],
      ['nguoi_duyet_tl là Người duyệt tài liệu chung của phiên → thấy Chờ duyệt của cả CĐ1 và CĐ2', 'P2', 'TPTDt_4 · [PENDING Q-HKG-49]'],
      ['Người duyệt theo nội dung ND1 → thấy Chờ duyệt của chủ đề thuộc ND1, không thấy của ND2 — ghi nhận cách gán', 'P2', 'TPTDt_5 · [PENDING Q-HKG-49]'],
      ['ho_tro chỉ thấy TL-DD; không thấy TL-CD, TL-CD2, TL-TC', 'P1', 'Phân tích nghiệp vụ (Hỗ trợ: xem tài liệu cuộc họp) · README §2'],
      ['Đại diện đơn vị (đơn vị «Phòng Công nghệ thông tin» ủy quyền cho cá nhân) thấy TL-DD + tài liệu mọi thành viên đơn vị gửi lên', 'P2', 'TPTDt_2 · [PENDING Q-HKG-01] · [PENDING Q-HKG-110]'],
      ['Khách mời: xem tài liệu cuộc họp — chưa có tài khoản', 'P2', 'Phân tích nghiệp vụ · [PENDING Q-HKG-01]'],
      ['TL-DD có Cá nhân truy cập = thanh_vien → ho_tro không thấy TL-DD trong phòng', 'P1', 'Màn tài liệu phiên họp R41 · Note meeting 02/08/2024'],
      ['TL-DD Hạn truy cập = hôm nay; chạy lại sau 00:00 ngày mai → thanh_vien còn thấy / mở được không — ghi nhận', 'P1', 'Note demo QTTL 11.10.2024 · R-61 · [PENDING Q-HKG-133]'],
    ]),
    B('ST', 'Panel cập nhật khi trạng thái tài liệu đổi', [
      ['thanh_vien đang mở panel; chu_tri duyệt TL-CD (đường duyệt sheet 12) → thanh_vien thấy «Đã duyệt» sau Làm mới / F5; ho_tro bắt đầu thấy TL-CD', 'P1', 'TPTDt_138 · sheet 12 · L-01'],
      ['chu_tri từ chối TL-CD lý do `QA-AUTOTEST <MÃ> <RUN_ID> lý do` → thanh_vien thấy «Bị từ chối», bấm «?» thấy đúng lý do', 'P1', 'TPTDt_139 · TLCN_123'],
      ['chu_tri xóa TL-CD (của thanh_vien) khỏi phiên → Tài liệu cá nhân của thanh_vien còn file, trạng thái «(Không có)» — ghi nhận nghĩa', 'P2', 'TPTDt_136 · [PENDING Q-HKG-162]'],
    ]),
    B('CL', 'Tài liệu theo nội dung', [
      ['CĐ1 bật «Cho phép đồng bộ» vào ND1 → mở ND1 (màn chờ mục Nội dung / trong phòng) thấy khối «Tài liệu thuộc nội dung» có TL-DD, bấm Xem mở đúng file', 'P1', 'NDPH_4 · TLPH_41 (sheet 10) · MC_90'],
      ['ND2 không có tài liệu → khối hiện trạng thái rỗng, không lỗi', 'P3', 'NDPH_4'],
    ]),
  ]),

  U('Phòng họp — tìm kiếm & lọc tài liệu phiên', [
    B('CL', 'Ô tìm trên cây (2.6)', [
      ['Gõ «TL1» → kết quả kèm đường dẫn «/ND1 QA/CĐ1/TL1.pdf»', 'P1', '★happy · TPTDt_63–70 · TLCN_36–43'],
      ['Gõ tên chủ đề → «/chủ đề/nhóm/tài liệu»', 'P2', 'TLCN_37'],
      ['Gõ tên nội dung → «/nội dung/chủ đề/…»', 'P2', 'TLCN_38'],
      ['Gõ «khongco123» ở panel phòng → «Không có giá trị hợp lệ» (chép nguyên văn)', 'P2', 'TLCN_41 · TLPHc_18 · [PENDING Q-HKG-107]'],
      ['chu_tri gõ «TL1» + lọc «Đã duyệt» rồi F5 → giữ từ khóa và lọc (spec) — ghi nhận', 'P3', 'TLCN_43 · TLCN_50 · [PENDING Q-HKG-55] · [Spec UI cũ]'],
      ['Gõ `%^&*()` rồi `</table>` → không lỗi, không thực thi, từ khóa hiện dạng text', 'P2', 'TPTDt_13–20 · TLPHc_6–13 · mục 20 #3'],
      ['Gõ `%` rồi `_` → không trả toàn bộ cây', 'P3', 'mục 2.6', 'EG'],
      ['Gõ «tl1» / «Bao cao» (khác HOA, không dấu) — ghi nhận', 'P3', 'TPTDt_13–20 · [PENDING Q-HKG-76]'],
      ['Dán chuỗi 300 ký tự → không lỗi — ghi nhận giới hạn', 'P3', '⚠0 · [PENDING Q-HKG-77]', 'BVA'],
    ]),
    B('DT', 'Lọc trạng thái × từ khóa (chủ trì, thư ký, người duyệt)', [
      ['chu_tri: CĐ1 có đúng 1 tài liệu mỗi trạng thái Đã duyệt / Bị từ chối / Chờ duyệt → Tổng 3, mỗi lọc đúng 1 dòng, số đếm khớp', 'P1', 'TPTDt_82–88 · R-59'],
      ['Lọc trạng thái đang 0 tài liệu → «Không có tài liệu»', 'P2', 'TLCN_47 · [PENDING Q-HKG-107]'],
      ['Lọc «Chờ duyệt» + từ khóa «TL» → giao hai điều kiện', 'P2', 'TLCN_48'],
      ['thanh_vien: không có bộ lọc trạng thái — ghi nhận', 'P2', 'TPTDt_82 (chỉ chủ trì, thư ký, người duyệt)', 'AUTHZ'],
    ]),
  ]),

  U('Phòng họp — thêm tài liệu phiên (thiết bị / thư viện)', [
    B('DT', 'Ai thêm × trạng thái ban đầu', [
      ['thanh_vien chọn CĐ1 → Thêm tài liệu → Tải lên từ thiết bị → `valid/` PDF 1MB đổi tên `QA-AUTOTEST <MÃ> <RUN_ID> TL1.pdf` → hiện ở CĐ1 nhãn «Chờ duyệt», đồng thời có trong Tài liệu cá nhân của thanh_vien', 'P0', '★happy · TPTDt_89 · R-38 · D-03'],
      ['chu_tri thêm `… TL2.pdf` → «Đã duyệt» ngay; thanh_vien, ho_tro thấy', 'P0', '★happy · TPTDt_6 · UC Quản lý tài liệu «chủ trì, thư ký thêm mặc định đã duyệt»'],
      ['thu_ky thêm → «Đã duyệt» ngay', 'P1', 'TPTDt_7'],
      ['nguoi_duyet_tl (người duyệt CĐ1) thêm tài liệu → ghi nhận trạng thái ban đầu', 'P2', 'TPTDt_116 · [PENDING Q-HKG-136]'],
      ['ho_tro thêm tài liệu phiên → ghi nhận có nút / được lưu / bị chặn', 'P1', 'Phân tích nghiệp vụ, README §2 (không thêm) ↔ TPTDt_117 (thêm được) · [PENDING Q-HKG-158]'],
      ['thanh_vien không thuộc «Cá nhân/đơn vị chuẩn bị» của CĐ1 thêm vào CĐ1 → ghi nhận được hay bị chặn', 'P1', 'TPTDt_1 ↔ TLPH_4 (sheet 10) · [PENDING Q-HKG-164]'],
      ['CĐ1 bật «Tự động duyệt», thanh_vien thêm → ghi nhận «Đã duyệt» hay «Chờ duyệt»', 'P1', 'TLPH_47 (sheet 10) ↔ TPTDt_89 · [PENDING Q-HKG-136]'],
      ['Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật, phiên đã Công bố → thanh_vien thêm được (vế «trước công bố» kiểm ở sheet 10)', 'P2', 'TSP-BR11 · HKG_TSP_105–109'],
    ]),
    B('CL', 'Popup Thêm tài liệu (10.1, 10.2, 14)', [
      ['Thêm tài liệu → «Chọn tài liệu từ thư viện» → chọn `QA-AUTOTEST <MÃ> <RUN_ID> TV.pdf` (đã tải trước vào Thư viện cá nhân) → hiện ở CĐ1 «Chờ duyệt»', 'P1', '★happy · TPTDt_103–114 · D-15'],
      ['Tài khoản không có quyền Thư viện tài liệu → không có lựa chọn «Chọn tài liệu từ thư viện»', 'P2', 'TPTDt_11–12 · TLCN_4–5 · [PENDING Q-HKG-01]', 'AUTHZ'],
      ['Kéo-thả `valid/` DOCX vào vùng tải lên → nhận như chọn file', 'P2', 'TLCN_52'],
      ['Mở cửa sổ chọn file → Cancel → không thêm gì; popup X → đóng, không thêm', 'P2', 'TLCN_56 · mục 10.1'],
      ['F5 khi đang tải file 40MB → file không được thêm', 'P2', 'TLCN_55'],
      ['Chọn 3 file (pdf, docx, xlsx) một lần → đủ 3 dòng, hiện lần lượt', 'P1', 'TLCN_53 · mục 10.2'],
      ['Chọn 50 file một lần → lên đủ 50, không treo (50 là số spec đã thử, spec ghi «không giới hạn», không phải ngưỡng)', 'P2', 'TLCN_53 · ⚠0 · [PENDING Q-HKG-130]'],
      ['Chọn 3 file + 1 thư mục (kéo-thả) → thư mục bị loại, 3 file lên', 'P3', 'TLCN_63'],
      ['Chọn file trùng tên với tài liệu đã có trong CĐ1 → tự đổi «<tên>_(1)»', 'P2', 'TLCN_61'],
    ]),
    B('EP', 'Định dạng (TLCN_57: txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, img, webp, svg, mov, mp3, mp4, pptx, ppt)', [
      ['Văn phòng: `.doc` `.docx` `.xls` `.xlsx` `.ppt` `.pptx` (valid/) → nhận cả 6, mở / tải lại được', 'P1', 'TLCN_57 · TPTDt_89–102'],
      ['`.txt` và ảnh `.jpg` `.jpeg` `.png` `.webp` → nhận', 'P2', 'TLCN_57'],
      ['Media `.mp3` `.mp4` `.mov` → nhận', 'P2', 'TLCN_57'],
      ['`.svg` sạch (không script) → nhận', 'P2', 'TLCN_57'],
      ['Đuôi «img» trong danh sách spec không phải định dạng thật — ghi nhận hộp chọn file lọc gì (`accept`)', 'P2', 'TLCN_57 · [PENDING Q-HKG-129]'],
      ['Đuôi viết HOA `.PDF` → nhận như `.pdf`', 'P3', 'mục 10.1'],
      ['`.exe` (invalid/) → bị chặn, báo lỗi rõ', 'P0', 'TLCN_57 · mục 10.1'],
      ['`.html` (invalid/) → bị chặn', 'P1', 'TLCN_57 · Note demo QTTL 04.10.2024 «không dùng file html»'],
      ['`.csv` (không có trong danh sách) → ghi nhận chặn hay nhận', 'P2', 'TLCN_57 · [PENDING Q-HKG-129]'],
      ['`.zip` (archive/ zip sạch) → ghi nhận chặn hay nhận', 'P2', 'TLCN_57 · [PENDING Q-HKG-129]'],
      ['File không có đuôi → bị chặn / báo lỗi', 'P2', 'mục 10.1'],
      ['File hai đuôi `bao-cao.pdf.exe` (security/) → bị chặn', 'P1', 'mục 10.1 · [security]'],
      ['File `.exe` đổi đuôi thành `.pdf` (mime-mismatch/) → bị chặn — ghi nhận nếu chỉ kiểm đuôi', 'P1', 'mục 10.1 · [PENDING Q-HKG-132] · [security]'],
    ]),
    B('BVA', 'Dung lượng (spec 50MB: TLCN_58–60)', [
      ['File đúng 50MB → tải lên được', 'P1', 'TLCN_59 · [PENDING Q-HKG-26] (50MB = 50×1024² hay 50×10⁶ byte)'],
      ['File 50MB + 1 byte → không tải lên, báo «Chỉ cho phép upload file từ 50MB trở xuống» (chép nguyên văn chữ thật)', 'P1', 'TLCN_58 · [PENDING Q-HKG-26]'],
      ['File 50MB − 1 byte → tải lên được', 'P2', 'TLCN_60 · [PENDING Q-HKG-26]'],
      ['File 100MB (boundary/) → chặn, không treo, không trang lỗi 413', 'P2', 'TLCN_58 · mục 10.1'],
      ['File 0 byte (empty/) → «<tên file> không hợp lệ! Không thể tải lên»', 'P1', 'TLCN_64'],
      ['Lô 3 file có 1 file 0 byte → 2 file kia vẫn lên, chỉ file 0 byte bị loại', 'P1', 'TLCN_64'],
      ['Từ thư viện: chọn file 0 byte → hệ chặn', 'P2', 'TLCN_76'],
    ]),
    B('EG', 'Dữ liệu thăm dò (K-02)', [
      ['PDF hỏng cắt 50% (corrupted/) → ghi nhận nhận hay chặn; mở xem không treo, không 5xx', 'P2', 'K-02 · R-28 · [PENDING Q-HKG-132]'],
      ['Tên file 200 ký tự → nhận', 'P2', 'TLCN_62'],
      ['Tên file 255 ký tự (filename-edge/) → cây hiển thị cắt «…» có tooltip, tải về đủ tên', 'P2', 'TLCN_62 «theo cấu hình thiết bị» · ⚠0 · [PENDING Q-HKG-130]'],
      ['Tên file «Báo cáo quý 3 #&%;.pdf» → giữ đúng tên có dấu và ký tự đặc biệt ở cây và khi tải về', 'P2', 'filename-edge/ · mục 10.1'],
      ['Tên file có emoji «📄 tai-lieu.pdf» — ghi nhận', 'P3', 'R-36 · [PENDING Q-HKG-85]'],
      ['Lô lẫn `valid/` PDF + `invalid/` EXE → EXE không lọt; ghi nhận PDF lên hay cả lô bị chặn', 'P1', 'mục 10.2 · [security]'],
    ]),
  ]),

  U('Phòng họp — nhóm tài liệu, sửa, xóa tài liệu phiên', [
    B('DT', 'Ai thêm nhóm × ai thấy nhóm', [
      ['chu_tri Thêm nhóm tài liệu → nhóm «Nhóm tài liệu mới» Đã duyệt; mọi thành phần thấy ở panel phiên; ở Tài liệu cá nhân chỉ chu_tri thấy', 'P1', '★happy · TPTDt_115'],
      ['nguoi_duyet_tl thêm nhóm (chưa duyệt) → chu_tri, thu_ky, người duyệt thấy; thanh_vien, ho_tro không thấy', 'P2', 'TPTDt_116'],
      ['thanh_vien thêm nhóm (chưa duyệt) → chu_tri, thu_ky, người duyệt, chính thanh_vien thấy; ho_tro không thấy', 'P1', 'TPTDt_117'],
    ]),
    B('CL', 'Sửa tài liệu / nhóm trong panel phiên (MORE → Chỉnh sửa)', [
      ['thanh_vien MORE → Chỉnh sửa TL1 (Chờ duyệt, của mình) → tên `QA-AUTOTEST <MÃ> <RUN_ID> TL1 sửa` → Lưu → tên mới ở panel phiên và Tài liệu cá nhân', 'P1', '★happy · TPTDt_118–135'],
      ['thanh_vien không có Chỉnh sửa / Xóa trên TL2 của chu_tri', 'P1', 'TPTDt_1 · TLPH_4 (sheet 10)', 'AUTHZ'],
      ['Tên tài liệu 257 ký tự → ghi nhận tự cắt còn 256 hay báo lỗi', 'P2', 'TPTDt_44–62 · [PENDING Q-HKG-131]', 'BVA'],
      ['Hạn truy cập: ngày hôm qua bị vô hiệu trên lịch; chọn ngày mai → lưu, hiển thị đúng ngày', 'P2', 'TPTDt_58 · R-61', 'BVA'],
    ]),
    B('CL', 'chu_tri / thu_ky xóa tài liệu khỏi phiên (14)', [
      ['chu_tri xóa TL2 → popup «Bạn có chắc chắc muốn xóa: <tên>» → Xóa → mất khỏi panel của chu_tri, thanh_vien, ho_tro', 'P1', 'TPTDt_136'],
      ['chu_tri xóa nhóm → nhóm và file mất khỏi phiên', 'P2', 'Tài liệu phiên họp R183'],
      ['Popup xóa → Hủy → tài liệu còn', 'P2', 'mục 14'],
    ]),
  ]),

  U('Phòng họp — chủ đề (chủ trì / thư ký, smoke)', [
    B('CL', 'Thêm / sửa / xóa chủ đề trong phòng — quy tắc trường kiểm ở sheet 10', [
      ['chu_tri Thêm chủ đề → «Chủ đề mới»; thu_ky thấy, thanh_vien chưa thấy khi chủ đề chưa có tài liệu Đã duyệt — ghi nhận', 'P2', 'TPTDt_71–80'],
      ['chu_tri sửa tên chủ đề thành `QA-AUTOTEST <MÃ> <RUN_ID> CĐ2` → lưu, mọi người thấy tên mới', 'P2', 'TPTDt_21–43 · HKG_TLC_ (sheet 10)'],
      ['Sửa chủ đề: bật «Tự động duyệt» → ô Người duyệt chủ đề bị vô hiệu', 'P2', 'TPTDt_21–43'],
      ['Xóa chủ đề có 1 tài liệu của thanh_vien → tài liệu mất khỏi phiên và khỏi Tài liệu cá nhân của thanh_vien', 'P1', 'TPTDt_71–80 · [PENDING Q-HKG-73]'],
      ['thanh_vien, ho_tro không có Thêm / Sửa / Xóa chủ đề', 'P1', 'TPTDt_71–80', 'AUTHZ'],
    ]),
  ]),

  U('Xem tài liệu (trình xem — dùng chung mọi lối vào)', [
    B('CL', 'Dialog xem trước & toàn màn hình (17)', [
      ['Nhấp đúp TL1.pdf ở panel phiên → dialog xem trước có < >, Tải về, Toàn màn hình', 'P0', '★happy · TPTDt_140–160 · TLCN_91–111'],
      ['Toàn màn hình `.docx` / `.xlsx` / `.pdf` → có thanh công cụ sửa, chú thích', 'P2', 'TLCN_94'],
      ['Xem `.txt` `.jpg` `.png` `.webp` `.svg` `.mp3` `.mp4` `.mov` → hiện đúng nội dung', 'P2', 'TLCN_95 · TLCN_99'],
      ['Xem `.pptx` / `.ppt` — ghi nhận (UI cũ không preview được ppt)', 'P2', 'TLCN_95 · TPTDt_140–160 · [lỗi khách: ppt không preview]'],
      ['Ảnh: xoay 90°, phóng to, thu nhỏ, đặt lại', 'P3', 'TLCN_91–111'],
      ['mp3 / mp4: tua tới / lui được', 'P3', 'TLCN_91–111'],
      ['Tải về trong dialog và trong chế độ toàn màn hình → đúng tên + đuôi', 'P2', 'TLCN_93 · TLCN_96'],
    ]),
    B('EG', 'Điều hướng & tình huống lỗi', [
      ['< ở file đầu → sang file cuối; > ở file cuối → về file đầu; chủ đề chỉ 1 file → không có < >', 'P3', 'TLCN_104 · TLCN_91–111'],
      ['Phím mũi tên trái / phải chuyển file khi xem `.doc` — ghi nhận lỗi #5395', 'P3', '[lỗi khách #5395]'],
      ['Mở file Word 45–50MB → ghi thời gian mở, không chấm ngưỡng — lỗi #4310', 'P3', 'TLCN_111 · [lỗi khách #4310] · K-01'],
      ['Mở PDF hỏng (corrupted/ cắt 50%) đã lọt lên → báo lỗi thân thiện, không treo, không 5xx', 'P2', 'K-02 · R-28'],
    ]),
  ]),

  U('Thư viện cá nhân & tải xuống', [
    B('CL', 'Thêm vào thư viện cá nhân', [
      ['MORE → Thêm vào thư viện cá nhân → Thư mục gốc → Lưu → «Thêm vào thư mục cá nhân thành công»; Thư viện tài liệu có TL1.pdf', 'P1', '★happy · TLCN_134 · TPTDt_163–166 · D-15'],
      ['Popup thư viện → X → không thêm', 'P3', 'TLCN_135'],
      ['Thêm nhóm 2 file vào thư viện → chỉ 2 file vào Thư mục gốc, không tạo thư mục nhóm', 'P2', 'TLCN_136'],
      ['Thêm TL1.pdf vào thư viện lần 2 → ghi nhận ghi đè / thêm «_(1)» / báo trùng', 'P3', 'TLCN_61 · mục 10.2', 'EG'],
    ]),
    B('CL', 'Tải xuống', [
      ['Trong phòng: Tải xuống TL1.pdf → đúng tên + đuôi, hash khớp file gốc', 'P1', '★happy · TLCN_138 · TPTDt_167'],
      ['Tải nhóm 2 file → .zip mang tên nhóm, đủ 2 file, tên file bên trong đúng', 'P1', 'TLCN_139 · Note TL 09-08-2024 (lỗi sai tên trong zip)'],
      ['Tải nhóm 1 file → .zip đúng nội dung — ghi nhận lỗi #5486', 'P2', 'TPTDt_168 · [lỗi khách #5486]'],
      ['ho_tro tải được TL-DD (Đã duyệt)', 'P1', 'Phân tích nghiệp vụ (Hỗ trợ: tải tài liệu) · HKG_SM_64', 'AUTHZ'],
    ]),
  ]),

  U('An toàn thông tin — tài liệu phiên', [
    B('EG', 'Truy cập trái quyền, XSS, injection (19) — chỉ chạy khi gọi tên lane security', [
      ['nguoi_uy_quyen (không thuộc phiên) mở URL màn chờ và gọi API danh sách tài liệu phiên (cURL lấy từ thanh_vien) → 4xx (kỳ vọng 403), KHÔNG 2xx, không lộ tên tài liệu', 'P0', 'mục 19 · MC-BR01 · R-60 · [security]'],
      ['ho_tro gọi API tải TL-DD có truy cập = thanh_vien (id lấy bằng chu_tri) → 4xx, KHÔNG 2xx', 'P0', 'R-60 · Màn tài liệu phiên họp R41 · [security]'],
      ['Chưa đăng nhập mở URL file TL1 trực tiếp (chép từ Network) → không tải được', 'P0', 'mục 10.1 · [security]'],
      ['thanh_vien gọi API thêm tài liệu vào phiên khác (không là thành phần) → 4xx; lỡ 2xx thì lấy id, xóa bằng API, ghi Failed', 'P1', 'R-60 · R-33 · [security]'],
      ['ho_tro gọi API thêm tài liệu khi UI không có nút (áp khi Q-HKG-158 chốt «không được thêm») → 4xx', 'P1', 'R-60 · [PENDING Q-HKG-158] · [security]'],
      ['Tên file `<img src=x onerror="document.title=\'XSS\'">.pdf` → cây hiện dạng text, title không đổi', 'P1', 'mục 19 · R-19 · [security]'],
      ['SVG có `<script>` (security/) → xem trong trình xem không chạy script (title không đổi)', 'P1', 'mục 10.1 · R-19 · [security]'],
      ['PDF có OpenAction JS (security/) → mở trong trình xem không chạy JS', 'P2', 'mục 10.1 · [security]'],
      ['Tên file `../../a.pdf` (filename-edge/TEN-PATH-TRAVERSAL.json, đặt tên lúc dựng multipart) → tên được làm sạch, không thoát thư mục', 'P2', 'mục 10.1 · [security]'],
      ['Ô tìm cây gõ `\' OR \'1\'=\'1` → không lỗi SQL, không lộ tài liệu Chờ duyệt của người khác', 'P1', 'mục 19 · [security]'],
    ]),
    // Nối cuối UC-09 thay vì U mới: w4-plan.js cắt sheet TLP bằng slice(0, 9) — U thứ 10 sẽ rơi sang HKG_GCN_
    B('CL', 'Bổ sung sau review Jordan W4 — TC phát sinh A1…A7 (nối cuối, R-64)', [
      ['thanh_vien ở màn chờ phiên Đang diễn ra xem tài liệu phiên — thấy TL1 Đã duyệt, mở xem được', 'P1', 'bảng happy path «Màn chờ × Đang diễn ra» · [Jordan W4 #70]'],
      ['chu_tri trong phòng phiên Công bố chọn tài liệu từ thư viện → tài liệu vào CĐ1 nhãn «Đã duyệt»', 'P2', 'TPTDt_8–10 · [Jordan W4 TC phát sinh A2]'],
      ['thanh_vien thấy tài liệu Chờ duyệt của chính mình ở màn chờ — ghi nhận', 'P2', 'README §4.2 · [Jordan W4 TC phát sinh A3]', 'DT'],
      ['thanh_vien trong phòng gõ «TL1» ở ô tìm cây → ra TL1, không ra tài liệu khác', 'P1', 'bảng happy path TLP_38–46 · [Jordan W4 #90]'],
      ['Tài liệu không công khai, Đơn vị truy cập = Phòng Công nghệ thông tin → người thuộc đơn vị thấy, người ngoài đơn vị không thấy', 'P2', 'TPTDt_1 · [PENDING Q-HKG-01] · [Jordan W4 TC phát sinh A5]', 'AUTHZ'],
      ['thu_ky trong phòng dùng bộ lọc trạng thái Tổng · Đã duyệt · Từ chối · Chờ duyệt → số đếm và danh sách khớp', 'P2', 'TPTDt_82 · [Jordan W4 TC phát sinh A6]', 'DT'],
      ['Sửa tên tài liệu thành chuỗi đúng 256 ký tự → ghi nhận (chấm khi Q-HKG-131 chốt)', 'P2', 'spec 256 · [PENDING Q-HKG-131] · [Jordan W4 TC phát sinh A7]', 'BVA'],
    ]),
  ]),

  // ═══════════ ĐỀ XUẤT SHEET B «Trong phiên - Ghi chú, TL cá nhân» (UC-10 … UC-18) ═══════════
  U('Tài liệu cá nhân — danh sách, tìm, lọc (màn chờ + phòng)', [
    B('CL', 'Happy path & giao diện (mục 1, 15)', [
      ['thanh_vien mở màn chờ → mục «Tài liệu cá nhân»: ô tìm, lọc Tổng | Đã duyệt | Từ chối | Chờ duyệt, Thêm tài liệu, Thêm nhóm tài liệu, icon Xem · Sửa · Xóa · Gửi Duyệt · Hủy Duyệt · Xem chú thích · Xem lý do từ chối · Thêm vào thư viện · Tải xuống — chép nguyên văn', 'P0', '★happy · TLCNc_2 · [Spec UI cũ]'],
      ['Trong phòng: icon Tài liệu → tab «Cá nhân» (lối vào Tài liệu cá nhân thấy ở chu_tri) → với thanh_vien có đủ control như TLCN_2; không có tab Cá nhân thì ghi đường mở thật', 'P0', '★happy · TLCN_2 · [Observed KS 2026-10-08]: panel Tài liệu có tab Phiên họp / Cá nhân · [PENDING Q-HKG-165]'],
      ['Danh sách gồm tài liệu đã đưa lên phiên (kèm trạng thái) + tài liệu chưa gửi của chính thanh_vien', 'P1', 'TLCN_140'],
      ['Tài liệu thêm ở màn chờ hiện trong phòng và ngược lại (cùng một kho)', 'P1', 'TLCN_140 · TLCNc_2', 'DT'],
      ['Bố cục lưới / cây — ghi nhận lỗi UI #5209 còn hay hết', 'P3', 'TLCN_3 · [lỗi khách #5209]'],
    ]),
    B('CL', 'Ô tìm (2.6)', [
      ['Gõ «CN1» → ra CN1 kèm đường dẫn', 'P1', '★happy · TLCN_6–13 · TLCN_36–43'],
      ['Gõ `</table>` → spec «không bị mã hóa khi view» — chấm theo mục 20 #3: hiển thị dạng text, không thực thi', 'P2', 'TLCN_10 · mục 20 #3'],
    ]),
    B('DT', 'Lọc trạng thái × từ khóa', [
      ['4 tài liệu: chưa gửi, Chờ duyệt, Đã duyệt, Bị từ chối → mỗi lọc đúng 1 dòng, bộ lọc đang chọn nổi bật, Tổng hiện số 4', 'P1', 'TLCN_44–50 · TLCNc_42–49 · R-59'],
      ['Lọc đang 0 kết quả → «Không có tài liệu»; màn chờ lọc Tổng = 0 vẫn hiện tên phiên / nội dung / chủ đề', 'P2', 'TLCN_47 · TLCNc_47'],
      ['Lọc «Chờ duyệt» + từ khóa «CN» → giao hai điều kiện', 'P2', 'TLCN_48'],
    ]),
  ]),

  U('Tài liệu cá nhân — thêm tài liệu, nhóm tài liệu', [
    B('CL', 'Thêm tài liệu (đủ biến thể upload ở UC «Phòng họp — thêm tài liệu phiên», ở đây chỉ chạy đại diện)', [
      ['Màn chờ: thanh_vien chọn CĐ1 → Thêm tài liệu → thiết bị → `QA-AUTOTEST <MÃ> <RUN_ID> CN1.pdf` (1MB) → có trong Tài liệu cá nhân, chưa gửi; chu_tri KHÔNG thấy CN1 ở panel phiên', 'P0', '★happy · TLCNc_50–63 · R-38'],
      ['Trong phòng: thêm `… CN2.docx` → có trong Tài liệu cá nhân, chưa gửi', 'P1', '★happy · TLCN_51–64'],
      ['Từ thư viện (có quyền): chọn `… TV.pdf` → có trong Tài liệu cá nhân', 'P1', 'TLCN_65–76 · D-15'],
      ['Màn chờ: `.exe` bị chặn', 'P1', 'TLCNc_56 · mục 10.1', 'EP'],
      ['Màn chờ: file 0 byte → «<tên file> không hợp lệ! Không thể tải lên», file khác cùng lô vẫn lên', 'P1', 'TLCNc_63', 'EG'],
      ['Màn chờ: file 50MB + 1 byte bị chặn', 'P1', 'TLCNc_57 · [PENDING Q-HKG-26]', 'BVA'],
    ]),
    B('CL', 'Nhóm tài liệu (14)', [
      ['Màn chờ: Thêm nhóm tài liệu → popup nhập tên `QA-AUTOTEST <MÃ> <RUN_ID> NhomCN` → Lưu → nhóm hiện', 'P1', '★happy · TLCNc_76–82'],
      ['Màn chờ: tên nhóm trống → «Tên của nhóm tài liệu không được để trống»', 'P2', 'TLCNc_76–82'],
      ['Màn chờ: popup nhóm → Hủy / X → không tạo nhóm', 'P3', 'TLCNc_76–82'],
      ['Trong phòng: Thêm nhóm → tự tạo «Nhóm tài liệu mới», lần 2 «Nhóm tài liệu mới (1)» (không popup) — ghi nhận khác màn chờ', 'P2', 'TLCN_77–78 ↔ TLCNc_76 · [PENDING Q-HKG-159]'],
      ['Thêm 2 file vào nhóm → nhóm có đủ 2 file', 'P2', 'TLCN_51–64'],
    ]),
  ]),

  U('Tài liệu cá nhân — sửa, đổi tên', [
    B('BVA', 'Độ dài tên tài liệu / tên nhóm (spec 256)', [
      ['Tên tài liệu 255 ký tự → lưu đủ 255', 'P1', 'TLCN_20 «giới hạn dưới 256» · [PENDING Q-HKG-131]'],
      ['Tên tài liệu 256 ký tự → ghi nhận lưu đủ hay bị cắt', 'P1', 'TLCN_20 · [PENDING Q-HKG-131]'],
      ['Tên tài liệu 257 ký tự → tự xóa ký tự sau 256, không báo lỗi', 'P1', 'TLCN_20 · TLCNc_20'],
      ['Tên nhóm 257 ký tự (gõ) và dán chuỗi 300 ký tự → đều tự cắt còn 256', 'P2', 'TLCN_31 · TLCNc_31 · mục 2.1'],
    ]),
    B('CL', 'Tên tài liệu / tên nhóm (2.1)', [
      ['Sửa tên CN1 thành `QA-AUTOTEST <MÃ> <RUN_ID> Báo cáo đã sửa` → Lưu → F5 vẫn tên mới', 'P1', '★happy · TLCN_79–90'],
      ['Tên trống → «Tên của tài liệu không được để trống»', 'P1', 'TLCN_14–24'],
      ['Tên toàn khoảng trắng → «Tên của tài liệu không được để trống»', 'P2', 'TLCN_14–24'],
      ['Tên nhóm toàn khoảng trắng → «Tên của nhóm tài liệu không được để trống»', 'P2', 'TLCN_25–35'],
      ['Tên «  CN trim  » → lưu đã cắt khoảng trắng đầu/cuối', 'P3', 'TLCN_14–24'],
      ['Tên `</table><b>x</b>` → hiển thị dạng text, không vỡ cây', 'P2', 'TLCN_21 · mục 20 #1'],
      ['Đổi tên nhóm trùng nhóm khác → «Không thể cập nhật trùng tên nhóm tài liệu»', 'P2', 'TLCN_86'],
      ['Sửa → Đóng / X / F5 → tên không đổi', 'P3', 'TLCN_79–90'],
    ]),
    B('CL', 'Đổi tên inline (màn chờ)', [
      ['Đổi tên inline CN1 → tích V → tên mới, giữ đuôi .pdf', 'P1', 'TLCNc_95–113'],
      ['Đổi tên inline → X → về tên cũ', 'P2', 'TLCNc_95–113'],
      ['Trùng tên khác đuôi (CN1.pdf ↔ CN1.docx) → cho phép', 'P3', 'TLCNc_100'],
      ['Trùng tên cùng đuôi → popup «Cập nhật tên tệp: Tên tệp này đã tồn tại, bạn có muốn đổi tên thành <tên>_(1) không?» → Xác nhận → tên thêm «_(1)»', 'P1', 'TLCNc_101'],
      ['Popup trùng tên → X rồi Hủy → giữ tên cũ', 'P2', 'TLCNc_103–104'],
      ['Xóa đuôi khi đổi tên («ảnh.png» → «ảnh») → ghi nhận hệ giữ đuôi hay không', 'P2', 'TLCNc_102'],
    ]),
    B('CL', 'Hạn truy cập khi sửa', [
      ['Sửa CN1: Hạn truy cập = ngày mai → lưu; ngày hôm qua bị vô hiệu', 'P2', 'TLCN_79–90 · TPTDt_58 · R-61', 'BVA'],
    ]),
  ]),

  U('Tài liệu cá nhân — gửi duyệt, thu hồi', [
    B('ST', 'Chưa gửi ──Gửi duyệt──► Chờ duyệt', [
      ['Màn chờ: chọn CN1 (chưa gửi) → Gửi Duyệt → «Chờ duyệt», nút đổi thành «Hủy Duyệt»; chu_tri thấy CN1 «Chờ duyệt» ở panel phiên', 'P0', '★happy · TLCNc_135–138 · R-38'],
      ['Trong phòng: chưa chọn tài liệu thì không có nút Gửi duyệt; chọn CN2 → Gửi duyệt → «Chờ duyệt»', 'P0', '★happy · TLCN_112 «nút hiện khi bấm vào tài liệu»'],
      ['Gửi duyệt 1 file trong nhóm 2 file → chỉ file đó «Chờ duyệt»', 'P2', 'TLCN_113'],
      ['Gửi duyệt cả nhóm → mọi file «Chờ duyệt»', 'P1', 'TLCN_114'],
      ['Thêm file thứ 3 vào nhóm đã gửi → file mới cũng «Chờ duyệt»', 'P2', 'TLCN_115'],
      ['Bấm Gửi duyệt 2 lần nhanh → chu_tri chỉ thấy 1 bản CN1 «Chờ duyệt»', 'P2', 'mục 13.1', 'EG'],
      ['Người duyệt nhận «Bạn có tài liệu mới cần duyệt!» — ghi nhận kênh và chữ', 'P2', 'Note demo QTTL 04.10.2024 · [PENDING Q-HKG-134]'],
    ]),
    B('ST', 'Thu hồi (Hủy Duyệt)', [
      ['Chờ duyệt → Thu hồi → về chưa gửi; chu_tri không còn thấy CN1 ở panel phiên', 'P1', 'TLCN_116 · TLCNc_139–142'],
      ['Bị từ chối → Thu hồi → về chưa gửi; ghi nhận nút Gửi duyệt sau thu hồi', 'P2', 'TLCN_116–122'],
      ['Đã duyệt → Thu hồi → chờ chu_tri / thu_ky đồng ý; chu_tri đồng ý → CN1 rời phiên', 'P1', 'TLCN_117 · Tài liệu cá nhân R154 · [PENDING Q-HKG-160]'],
      ['Đã duyệt → Thu hồi → chu_tri từ chối → CN1 giữ «Đã duyệt» trong phiên', 'P1', 'TLCN_118 · Tài liệu cá nhân R155 · [PENDING Q-HKG-160]'],
      ['Màn chờ: Đã duyệt → Hủy Duyệt — ghi nhận có bước chờ đồng ý không', 'P2', 'TLCNc_139–142 (không nhắc) · [PENDING Q-HKG-160]'],
      ['Bị từ chối kèm lý do `QA-AUTOTEST <MÃ> <RUN_ID> lý do` → bấm «?» → đúng lý do', 'P1', 'TLCN_123 · TLCNc_143'],
    ]),
    B('ST', 'Chuyển trạng thái không hợp lệ / chưa rõ', [
      ['CN1 Đã duyệt → không có nút Gửi duyệt', 'P2', 'mục 16'],
      ['CN1 Chờ duyệt → Sửa / Đổi tên → ghi nhận được hay bị khóa', 'P2', 'README §4.2 «thu hồi để sửa»', 'EG'],
      ['CN1 Bị từ chối → Gửi duyệt lại không qua thu hồi → ghi nhận', 'P2', 'README §4.2 · [PENDING Q-HKG-160]'],
      ['Phiên Đã kết thúc → Gửi duyệt tài liệu cá nhân → ghi nhận', 'P2', 'D-09 · [PENDING Q-HKG-163]'],
    ]),
  ]),

  U('Tài liệu cá nhân — xóa', [
    B('DT', 'Trạng thái × xóa', [
      ['CN1 chưa gửi → Xóa → popup «Bạn có chắc chắc muốn xóa: <tên>» → Xóa → mất khỏi Tài liệu cá nhân', 'P1', '★happy · TLCN_124 · TLCNc_144–151'],
      ['CN1 Chờ duyệt → Xóa → spec: mất khỏi Tài liệu cá nhân, CÒN ở panel phiên — đối chiếu README «phải thu hồi trước»', 'P1', 'TLCN_125 ↔ README §4.2 · [PENDING Q-HKG-161]'],
      ['CN1 Đã duyệt → Xóa → spec: mất khỏi Tài liệu cá nhân, còn ở phiên', 'P1', 'TLCN_126 · [PENDING Q-HKG-161]'],
      ['CN1 Bị từ chối → Xóa → mất', 'P2', 'TLCN_127 · README §4.2'],
      ['Xóa nhóm 2 file (chưa gửi) → nhóm và file mất', 'P2', 'TLCN_124–131'],
    ]),
    B('CL', 'Popup xác nhận xóa (14)', [
      ['Popup xóa → Hủy → còn nguyên', 'P2', 'TLCN_130'],
      ['Popup xóa → X → còn nguyên', 'P3', 'TLCN_131'],
      ['Popup xóa → Esc / bấm ra ngoài — ghi nhận', 'P3', '[PENDING Q-HKG-68]'],
      ['Nội dung popup nêu đúng tên tài liệu đang xóa; ghi nhận chính tả «chắc chắc»', 'P3', 'TLCN_124 · mục 20 #11'],
    ]),
  ]),

  U('Ghi chú cá nhân — thêm, sửa, xóa', [
    B('CL', 'Happy path & giao diện (mục 1)', [
      ['thanh_vien trong phòng bấm icon Ghi chú → panel «Ghi chú»: ô «Tìm kiếm ghi chú», Tiêu đề ghi chú, Nội dung ghi chú, nút Gửi, danh sách có Xem · Chỉnh sửa · Xóa — chép nguyên văn', 'P0', '★happy · GC_3 · GC_5 · [Spec UI cũ]'],
      ['Nội dung `QA-AUTOTEST <MÃ> <RUN_ID> ghi chú 1` → Gửi → ghi chú hiện ở danh sách; F5 vẫn còn', 'P0', '★happy · GC_25'],
      ['Nội dung → nhấn Enter → thêm như bấm Gửi', 'P2', 'GC_25'],
      ['chu_tri, thu_ky, ho_tro mỗi người thêm 1 ghi chú → mỗi người chỉ thấy ghi chú của mình', 'P1', 'GC_1 · README thuật ngữ «chỉ mình thấy»', 'AUTHZ'],
      ['Ghi chú 1.000 ký tự → danh sách rút gọn kèm «Xem thêm», bấm hiện đủ', 'P3', 'GC_45'],
      ['Rời phòng rồi vào lại → ghi chú còn; mở phòng phiên khác → không thấy ghi chú phiên này — ghi nhận phạm vi', 'P2', 'GC_1 · [PENDING Q-HKG-157]'],
    ]),
    B('CL', 'Ô Nội dung ghi chú (2.10)', [
      ['Để trống → GC_14 «không bắt buộc» ↔ GC_26 «Gửi mờ + Nội dung ghi chú không được để trống» — ghi nhận', 'P1', 'GC_14 ↔ GC_26 · [PENDING Q-HKG-156]'],
      ['Toàn khoảng trắng → như để trống', 'P2', 'GC_20 · [PENDING Q-HKG-156]'],
      ['«  ghi chú trim  » → lưu đã cắt khoảng trắng đầu/cuối', 'P3', 'GC_20'],
      ['Có dấu, số, `!@#$%^&*()` → lưu và hiển thị đúng', 'P2', 'GC_13–22'],
      ['`</table><b>x</b>` → hiện dạng text', 'P2', 'GC_19 · mục 20 #1'],
      ['Shift+Enter xuống dòng (Enter = Gửi) → ghi nhận nhập nhiều dòng được không', 'P3', 'GC_25 · mục 2.10', 'EG'],
      ['5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (5.000 là mẫu thăm dò, không phải ngưỡng)', 'P2', 'GC_18 «không giới hạn» · ⚠0 · [PENDING Q-HKG-117]', 'BVA'],
      ['Hai ghi chú trùng nội dung → cho phép', 'P3', 'GC_22'],
      ['Emoji «Ghi chú 📝» — ghi nhận', 'P3', 'R-36 · [PENDING Q-HKG-85]'],
    ]),
    B('CL', 'Ô Tiêu đề ghi chú', [
      ['Ô Tiêu đề ghi chú có trên UI không; nhập `QA-AUTOTEST <MÃ> <RUN_ID> TĐ` → hiện ở danh sách — ghi nhận', 'P2', 'GC_3 · [PENDING Q-HKG-157]'],
      ['Tiêu đề trống, tiêu đề 300 ký tự — ghi nhận', 'P3', '⚠0 · [PENDING Q-HKG-157]'],
    ]),
    B('CL', 'Sửa ghi chú', [
      ['Chỉnh sửa → nội dung mới → V (lần 2: Enter) → hiện nội dung mới, F5 còn', 'P1', '★happy · GC_30'],
      ['Chỉnh sửa → X → giữ nội dung cũ', 'P2', 'GC_31 · GC_34'],
      ['Xóa hết nội dung khi sửa → không lưu rỗng — ghi nhận chữ', 'P2', 'GC_33 · [PENDING Q-HKG-156]'],
    ]),
    B('CL', 'Xóa ghi chú (14)', [
      ['Xóa → popup «Bạn có chắc chắn muốn xóa <tên ghi chú>?» → Xóa → mất, F5 không còn', 'P1', '★happy · GC_37–38'],
      ['Popup → Hủy → còn (kỳ vọng GC_41 viết ngược — ghi nhận)', 'P2', 'GC_41 · [Spec UI cũ]'],
    ]),
  ]),

  U('Ghi chú cá nhân — tìm kiếm', [
    B('CL', 'Ô «Tìm kiếm ghi chú» (2.6)', [
      ['3 ghi chú «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ Beta', 'P1', '★happy · GC_23'],
      ['Ghi chú: gõ «khongco123» → «Không có giá trị hợp lệ»', 'P2', 'GC_24 · [PENDING Q-HKG-107]'],
      ['Gõ «beta» → ra Beta (không phân biệt HOA/thường)', 'P2', 'GC_6–12'],
      ['Gõ «Kết luận» (có dấu) → ra đúng ghi chú', 'P3', 'GC_6–12'],
      ['Gõ `%^&*()` rồi `</table>` → không lỗi, không thực thi', 'P2', 'GC_6–12 · mục 20 #3'],
      ['Gõ «  Beta  » → như «Beta»', 'P3', 'GC_6–12'],
      ['Tìm theo tiêu đề ghi chú', 'P3', 'GC_1 · [PENDING Q-HKG-157]'],
    ]),
  ]),

  U('Ghi chú cá nhân — đồng bộ chú thích PDF', [
    B('ST', 'Chú thích PDF → ghi chú', [
      ['Mở TL1.pdf (Đã duyệt) → thêm chú thích trang 2 `QA-AUTOTEST <MÃ> <RUN_ID> CT` → «Lưu và Đồng bộ» → panel Ghi chú có mục: tên file, trang 2, nội dung, Xem · Sửa · Xóa', 'P0', '★happy · GC_29 · Note TL 09-08-2024 (biên bản: comment PDF chưa chạy)'],
      ['Chú thích → chỉ «Lưu» → không có trong Ghi chú', 'P1', 'GC_36 · TLCN_132'],
      ['Sửa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú cập nhật', 'P1', 'GC_35'],
      ['Xóa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú mất', 'P1', 'GC_42'],
      ['Xóa chú thích trong PDF + chỉ «Lưu» → ghi chú còn', 'P2', 'GC_43'],
      ['Chú thích trên PDF của Tài liệu cá nhân: «Lưu» / «Lưu và đồng bộ»', 'P2', 'TLCN_132–133 · TLCNc_152–153'],
    ]),
    B('ST', 'Ghi chú → chú thích PDF', [
      ['Sửa ghi chú gốc PDF trong panel → mở PDF thấy chú thích đã đổi', 'P1', 'GC_32'],
      ['Xóa ghi chú gốc PDF → chú thích trong PDF mất', 'P1', 'GC_39'],
      ['Xem ghi chú gốc PDF → mở TL1.pdf đúng trang 2', 'P1', 'GC_44'],
      ['chu_tri xóa TL1 khỏi phiên → ghi chú còn, hiện «<tên> (Đã bị xóa)», chỉ còn Sửa · Xóa', 'P1', 'GC_40 (Ghi chú R61)'],
      ['ho_tro mở cùng TL1.pdf → không thấy chú thích của thanh_vien', 'P0', 'README thuật ngữ «Ghi chú cá nhân — chỉ mình thấy»', 'AUTHZ'],
    ]),
  ]),

  U('An toàn thông tin — tài liệu cá nhân, ghi chú', [
    B('EG', 'IDOR, XSS, phiên đăng nhập (19) — chỉ chạy khi gọi tên lane security', [
      ['thanh_vien gọi API đọc / sửa / xóa ghi chú của ho_tro (id lấy từ phiên đăng nhập ho_tro) → 4xx (kỳ vọng 403), KHÔNG 2xx; lỡ 2xx thì hoàn nguyên, ghi Failed', 'P0', 'mục 19 · R-60 · R-33 · [security]'],
      ['thanh_vien gọi API tải tài liệu cá nhân chưa gửi của ho_tro → 4xx, KHÔNG 2xx', 'P0', 'mục 19 · R-60 · [security]'],
      ['thanh_vien gọi API Thu hồi / Xóa tài liệu cá nhân của ho_tro → 4xx; lỡ 2xx thì ghi Failed', 'P0', 'R-60 · [security]'],
      ['thanh_vien gọi API Gửi duyệt vào phiên mình không là thành phần → 4xx', 'P1', 'R-60 · [security]'],
      ['Nội dung ghi chú `<img src=x onerror="document.title=\'XSS\'">` → title không đổi khi hiện ở danh sách và khi «Xem thêm»', 'P1', 'mục 19 · R-19 · [security]'],
      ['Tên tài liệu cá nhân chứa payload XSS → không thực thi ở cây màn chờ, phòng và panel phiên của chu_tri sau khi gửi duyệt', 'P1', 'mục 19 · R-19 · [security]'],
      ['Chưa đăng nhập gọi API danh sách ghi chú → 401 / chuyển đăng nhập, không lộ dữ liệu', 'P1', 'mục 19 · [security]'],
    ]),
  ]),
  U('Bổ sung sau review Jordan W4 (R-64 — nối cuối, không đánh lại ID)', [
    B('CL', 'TC phát sinh do QA chọn 2026-10-08', [
      ['chu_tri trong phòng phiên Công bố: thêm, sửa, xóa ghi chú cá nhân — happy path không vướng L-02', 'P0', '★happy · GC_25 · [Jordan W4 #92]'],
      ['chu_tri trong phòng phiên Công bố: tab «Cá nhân» thêm tài liệu → chưa gửi; lọc «Đã duyệt» → «Không có tài liệu»; tab «Phiên họp» không có', 'P1', 'TLCN_47 · TLCN_51–64 · [Jordan W4 #92] · [Jordan W4 #111]'],
      ['Màn chờ: tài liệu cá nhân đúng 52.428.800 B — chỉ ghi nhận nhận / chặn, chữ thông báo, mã HTTP', 'P2', 'TLCNc_57 · [PENDING Q-HKG-26] · [Jordan W4 #99]', 'BVA'],
      ['thanh_vien gọi API đổi tên tài liệu cá nhân của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx; tên của ho_tro giữ nguyên', 'P0', 'mục 19 · R-60 · R-33 · [security] · [Jordan W4 TC phát sinh]', 'EG'],
      ['Hai tab cùng phòng cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng', 'P2', '[Jordan W4 TC phát sinh]', 'EG'],
    ]),
  ]),
]);
