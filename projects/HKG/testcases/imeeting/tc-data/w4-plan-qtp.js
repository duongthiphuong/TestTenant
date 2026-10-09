/**
 * Cây blueprint wave 4 — sheet 12 «Quản trị phiên» (panel Quản trị: tab Tài liệu · Thành phần tham dự · Phiếu biểu quyết giữ chỗ).
 * Nguồn sự thật cho ID — blueprint và tc-data sinh từ đây (R-53). CHƯA DUYỆT (cổng 2).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec (MHQT_x sheet Thành phần tham dự; QTTL_x / «QTPH R<hàng>» sheet Tài liệu
 * của «Test report - Meeting Quản trị phiên họp»), ★happy, [PENDING Q-HKG-n],
 * [Observed …], [security], [Spec UI cũ], «case gốc HKG_…» (wave 2/3 đã phủ — lá này chỉ kiểm phần khác).
 * Spec = report khách viết cho UI cũ → lệch UI iMeeting ghi «Spec mismatch», Observed không tự dùng chấm Fail.
 * Dữ liệu luồng (R-38): phiên mới `QA-AUTOTEST <MÃ> <RUN_ID>`, tài liệu `TL1 QA.pdf` · `TL2 QA.docx` …, lý do mang `QA-AUTOTEST … <RUN_ID>` — dọn cùng phiên.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_QTP_', 'Quản trị phiên', [
  U('Mở panel Quản trị & quyền truy cập', [
    B('AUTHZ', 'Vai trò mở được panel (MHQT_1–3, QTTL_1–7)', [
      ['chu_tri mở panel Quản trị của phiên Công bố mình chủ trì → đủ 3 tab Tài liệu · Phiếu biểu quyết · Thành phần tham dự, header tiêu đề · ngày-giờ · trạng thái phiên', 'P1', '★happy · MHQT_1 · MHQT_5 · case gốc HKG_DSP_74 (admin mở panel) — lá này chỉ kiểm vai trò chu_tri'],
      ['thu_ky mở panel Quản trị của phiên mình làm thư ký → đủ 3 tab', 'P1', 'MHQT_1'],
      ['thanh_vien (Người tham gia) không có nút Quản trị; mở thẳng URL ?administrationMeetingId=<phiên mình được mời> → bị chặn, không thấy danh sách tài liệu / thành phần', 'P0', 'MHQT_2 · khác HKG_VDP_40 (chỉ kiểm nút Bắt đầu)'],
      ['ho_tro (Người hỗ trợ) không mở được panel Quản trị (nút và URL)', 'P1', 'MHQT_2'],
      ['Khách mời không mở được panel Quản trị', 'P2', 'MHQT_2 · [PENDING Q-HKG-01] chưa có tài khoản khách mời'],
      ['nguoi_duyet_tl được gán duyệt tài liệu của phiên: vào tab Tài liệu bằng đường nào (thông báo / danh sách phiên) và thấy những gì — ghi nhận', 'P1', 'QTTL_2 · Note demo 04.10.2024 · [PENDING Q-HKG-146] · [PENDING Q-HKG-49] · [Observed IMPACT 2026-10-06: không thấy phiên]'],
      ['thanh_vien được gán Người chuẩn bị tài liệu: vào tab Tài liệu, thấy tất cả tài liệu của phiên — ghi nhận đường vào', 'P1', 'QTTL_1 · Note demo 04.10.2024 · [PENDING Q-HKG-146]'],
      ['quan_ly (QL lịch «Phòng Công nghệ thông tin») khi đơn vị được gán chuẩn bị tài liệu → có quyền như người chuẩn bị tài liệu', 'P2', 'QTTL_1 · D-26 · [PENDING Q-HKG-146]'],
    ]),
    B('DT', 'Trạng thái phiên × panel', [
      ['Phiên Bản nháp / Chờ duyệt: panel Quản trị mở được không, tab Tài liệu và Thành phần thao tác được không — ghi nhận', 'P2', 'MHQT_1 tiền điều kiện «phiên đã công bố» · [PENDING Q-HKG-147] · khác HKG_VDP_42 (chỉ kiểm nút Bắt đầu)'],
      ['Phiên Đã hủy / Hoàn thành: còn Duyệt / Từ chối tài liệu và đổi trạng thái thành phần không — ghi nhận', 'P2', '[PENDING Q-HKG-147] · [PENDING Q-HKG-115]'],
    ]),
  ]),

  U('Tab Tài liệu — giao diện & lưới', [
    B('CL', 'Giao diện chung, bộ đếm, lưới (mục 1, 15)', [
      ['Phiên có 3 tài liệu (TL1 Đã duyệt · TL2 Bị từ chối · TL3 Chờ duyệt): bộ đếm «Tổng 3 | Đã duyệt 1 | Từ chối 1 | Chờ duyệt 1», số dòng khớp, nhãn trạng thái đúng từng dòng', 'P1', '★happy · QTPH R28 · R126–129'],
      ['Mặc định tab Tài liệu: header tên phiên + «dd/mm/yyyy hh:mm - hh:mm» + badge trạng thái + nút Bắt đầu phiên họp, «Lọc theo thành phần chuẩn bị», bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt, nút Duyệt · Từ chối, cột Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Trạng thái · Hành động, cây Phiên › Chủ đề / Nội dung', 'P2', 'QTPH R28 · [Observed KS 2026-10-08] · [Spec UI cũ]'],
      ['Phiên chưa có tài liệu nào → Tổng 0, không có dòng ma, không lỗi', 'P1', 'QTPH R131 (Fail ở report) · L-01 ADO #7981 «Tổng 0 dòng ma»'],
      ['Tài liệu nằm đúng nhánh Nội dung › Chủ đề › Nhóm tài liệu (phiên 2 nội dung ND1 QA · ND2 QA)', 'P2', 'QTPH R115 · R131 · [Spec UI cũ] · [PENDING Q-HKG-148 — phần Nhóm] · [Observed KS 2026-10-08]: cây có cấp Chủ đề'],
      ['Hover dòng đổi màu nền; tooltip đúng tên cho từng icon Duyệt · Từ chối · Xem · Xem lý do từ chối · Tải xuống · Xóa · Chỉnh sửa', 'P3', 'QTPH R29 · checklist 15.1'],
      ['Tổng thể giao diện tab Tài liệu (bố cục, font, chính tả); zoom 80% / 200% không vỡ', 'P3', 'QTPH R27 · mục 1'],
      ['Phiên 30 tài liệu → cuộn trong lưới, không phân trang, thao tác Duyệt vẫn được — ghi nhận thời gian tải (30 là mẫu, không phải ngưỡng)', 'P3', 'QTPH R257 (Fail, lỗi khách #4679) · Note Tài liệu 09-08-2024 «bỏ phân trang»', 'EG'],
    ]),
  ]),

  U('Tab Tài liệu — tìm kiếm & lọc', [
    B('CL', 'Ô tìm theo tiêu đề (mục 2.6)', [
      ['Tìm «TL1 QA» + Enter → chỉ dòng TL1 QA', 'P1', '★happy · QTPH R111'],
      ['Tìm tên nội dung «ND1 QA» → hiện nội dung kèm toàn bộ tài liệu của nội dung (có nhóm tài liệu thì kèm tài liệu trong nhóm)', 'P2', 'QTPH R113 · R115 · [Spec UI cũ] · [PENDING Q-HKG-148]'],
      ['Tìm «không-tồn-tại-QA» → «Không có giá trị hợp lệ», không lỗi', 'P2', 'QTPH R112 · [chữ: PENDING Q-HKG-107]'],
      ['Tìm «tl1 qa» (chữ thường) → ra TL1 QA; «TL1 QA» không dấu với tên có dấu — ghi nhận', 'P3', 'QTPH R34 · [PENDING Q-HKG-76]', 'EP'],
      ['Từ khóa «%», «T_1» («_» không thành ký tự đại diện), «</table>» → không lỗi, không trả về toàn bộ danh sách, chữ hiện dạng text (emoji → QTP_101)', 'P2', 'QTPH R33 · R35 · [PENDING Q-HKG-85] · [Jordan W4 #51, #118]', 'EG'],
      ['Từ khóa 500 ký tự → không lỗi — ghi nhận cắt / báo lỗi (⚠0, 500 không phải ngưỡng)', 'P3', '[PENDING Q-HKG-77]', 'BVA'],
      ['F5 sau khi tìm → giữ từ khóa và kết quả', 'P3', 'QTPH R116 · [PENDING Q-HKG-55]'],
    ]),
    B('CL', 'Ô lọc Thành phần chuẩn bị (mục 4.2 chọn nhiều)', [
      ['Mặc định «Chọn tất cả»; danh sách = người chuẩn bị tài liệu + người đã thêm tài liệu (chủ trì, thư ký, người quản trị, người tạo)', 'P2', 'QTPH R39–40 · [PENDING Q-HKG-166]'],
      ['Chọn thanh_vien → chỉ tài liệu thanh_vien tải; chọn thêm chu_tri → hợp tài liệu của hai người', 'P1', 'QTPH R120–121'],
      ['Danh sách > 10 người → hiện tối đa 10, cuộn trong danh sách (cần ≥ 11 người chuẩn bị — chỉ có 8 alias → BLOCKED nếu thiếu, không bịa)', 'P3', 'QTPH R40 · K-02 · [PENDING Q-HKG-01]', 'BVA'],
    ]),
    B('DT', 'Bộ đếm làm bộ lọc trạng thái × tìm × người chuẩn bị', [
      ['Bấm «Chờ duyệt» → chỉ tài liệu Chờ duyệt, số dòng = số đếm, nút được tô nền; bấm «Tổng» → về đủ', 'P1', 'QTPH R126 · R129 · Note demo 04.10.2024 «click bộ đếm để lọc»'],
      ['Bấm lần lượt «Đã duyệt» rồi «Từ chối» → mỗi lần đúng tập tài liệu và đúng số đếm', 'P2', 'QTPH R127–128'],
      ['Bấm bộ đếm đang là 0 (vd Từ chối 0) → «Không có tài liệu»', 'P3', 'QTPH R130'],
      ['«Chờ duyệt» + từ khóa «TL» + người chuẩn bị thanh_vien → giao cả 3 điều kiện; F5 → giữ nguyên lọc', 'P2', 'QTPH R132–133 · [PENDING Q-HKG-55]'],
    ]),
  ]),

  U('Duyệt tài liệu đơn lẻ', [
    B('ST', 'Chờ duyệt ──Duyệt──► Đã duyệt', [
      ['End-to-end: thanh_vien (Người chuẩn bị tài liệu) tải «TL1 QA.pdf» → Chờ duyệt, Chờ duyệt +1; chu_tri mở panel → Duyệt (tích xanh) → «Đã duyệt», Đã duyệt +1, Chờ duyệt −1', 'P0', '★happy · QTPH R210 · README §4.2 · L-01 ADO #7981 (Duyệt không có tác dụng — Failed thì gắn L-01, không log mới)'],
      ['Trước khi duyệt ho_tro không thấy TL1 QA ở màn chờ «Tài liệu phiên họp»; sau khi chu_tri Duyệt thì thấy', 'P1', 'README §4.2 · ranh giới sheet 16 (chỉ kiểm có/không thấy)'],
      ['admin_A (người quản trị phiên) Duyệt tài liệu Chờ duyệt → Đã duyệt', 'P1', 'QTTL_5'],
      ['thu_ky Duyệt tài liệu Chờ duyệt → Đã duyệt', 'P2', 'QTTL_6 (hàng Thư kí)'],
      ['nguoi_duyet_tl được gán duyệt Chủ đề / Nội dung ND1 Duyệt tài liệu thuộc ND1 → Đã duyệt', 'P1', 'QTTL_2 · QTTL_4 · [PENDING Q-HKG-49] · [PENDING Q-HKG-146]'],
      ['chu_tri tự tải «TL2 QA.docx» ở panel → vào thẳng «Đã duyệt», không qua Chờ duyệt', 'P1', 'QTTL_5–6 · README §4.2 · Phân tích nghiệp vụ «chủ trì/thư ký thêm mặc định duyệt»'],
      ['Duyệt rồi đóng panel mở lại / F5 → vẫn «Đã duyệt», bộ đếm không đổi', 'P2', 'QTPH R222–223 (tương tự)'],
      ['Bấm Duyệt 2 lần thật nhanh → duyệt 1 lần, Đã duyệt chỉ +1, không lỗi', 'P2', 'mục 13.1', 'EG'],
    ]),
    B('ST', 'Chuyển trạng thái chưa rõ', [
      ['Tài liệu «Bị từ chối» → có nút Duyệt không, Duyệt được thì thành «Đã duyệt» và lý do cũ còn không — ghi nhận', 'P1', '[PENDING Q-HKG-143]'],
      ['Tài liệu «Đã duyệt» → còn Từ chối / Hủy duyệt không — ghi nhận', 'P1', 'Phân tích nghiệp vụ «Duyệt/Hủy duyệt» · [PENDING Q-HKG-143]'],
      ['Có tài liệu Chờ duyệt mới → người duyệt nhận thông báo «Bạn có tài liệu mới cần duyệt!»; người chuẩn bị nhận kết quả duyệt — ghi nhận kênh', 'P2', 'Note demo 04.10.2024 · [PENDING Q-HKG-134]'],
    ]),
    B('AUTHZ', 'Người không có quyền duyệt', [
      ['thanh_vien (Người chuẩn bị tài liệu) không có nút Duyệt / Từ chối trên tài liệu, kể cả tài liệu mình tải', 'P1', 'QTTL_1'],
    ]),
  ]),

  U('Từ chối tài liệu & popup lý do', [
    B('ST', 'Chờ duyệt ──Từ chối + lý do──► Bị từ chối', [
      ['chu_tri Từ chối (tích đỏ) TL1 QA, lý do «QA-AUTOTEST <MÃ> <RUN_ID> thiếu chữ ký» → «Bị từ chối», Từ chối +1, Chờ duyệt −1; bấm «?» xem đúng lý do', 'P0', '★happy · QTPH R216 · R98'],
      ['thanh_vien (người tải) thấy TL1 QA «Bị từ chối» và xem được lý do', 'P1', 'Note demo 11.10.2024 (callout Xem lý do từ chối) · README §4.2'],
      ['Nhập lý do rồi bấm Đóng → tài liệu giữ «Chờ duyệt»', 'P2', 'QTPH R222'],
    ]),
    B('CL', 'Ô lý do từ chối (mục 2.10, 14)', [
      ['Mặc định popup: ô lý do trống, có dấu *, nút Từ chối · Đóng · X', 'P2', 'QTPH R97 · R99'],
      ['Lý do để trống → «Lý do từ chối không được để trống», không đổi trạng thái', 'P1', 'QTPH R99–100 · [chữ: PENDING Q-HKG-107]', 'EP'],
      ['Lý do toàn khoảng trắng → cùng lỗi, không đổi trạng thái', 'P2', 'QTPH R100', 'EP'],
      ['Lý do «Khánh QC 1234323232 $%$#^&$%» → lưu và hiện đúng', 'P3', 'QTPH R101–103'],
      ['Lý do «  thiếu chữ ký  » → lưu đã cắt khoảng trắng đầu/cuối', 'P3', 'QTPH R106'],
      ['Lý do 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (⚠0, spec «không giới hạn», 5.000 không phải ngưỡng)', 'P2', 'QTPH R104 · [PENDING Q-HKG-117]', 'BVA'],
      ['Gõ Telex «Thieeus chuwx kys» → «Thiếu chữ ký», không mất/nhân đôi ký tự', 'P3', 'R-47 · mục 2.10'],
      ['Nhập dở rồi Esc / bấm ngoài popup → ghi nhận đóng hay giữ, trạng thái không đổi', 'P3', '[PENDING Q-HKG-68]'],
    ]),
  ]),

  U('Duyệt / Từ chối hàng loạt', [
    B('CL', 'Checkbox lưới + nút trên thanh công cụ (mục 6.3, 13)', [
      ['Tick TL1 QA, TL2 QA (Chờ duyệt) → Duyệt trên thanh công cụ → cả hai «Đã duyệt», Đã duyệt +2, Chờ duyệt −2', 'P1', '★happy · [Observed IMPACT 2026-10-06: nút Duyệt · Từ chối] · L-01 ADO #7981 · [Spec UI cũ: spec duyệt theo nhóm/chủ đề/nội dung/phiên R211–214]'],
      ['Tick 2 tài liệu → Từ chối, nhập 1 lý do → cả hai «Bị từ chối», cùng lý do', 'P1', 'QTPH R218–221'],
      ['Không tick dòng nào → nút Duyệt / Từ chối khóa hoặc báo chọn tài liệu — ghi nhận', 'P2', 'mục 13 · [PENDING Q-HKG-149]'],
      ['Lọc «Chờ duyệt» rồi tick ô chọn tất cả ở header → chỉ chọn các dòng đang hiển thị', 'P2', 'mục 6.3'],
      ['Tick lẫn 1 Đã duyệt + 1 Chờ duyệt → Duyệt: Đã duyệt giữ nguyên, Chờ duyệt → Đã duyệt; hoặc bị chặn — ghi nhận', 'P2', '[PENDING Q-HKG-143]'],
      ['Tick 2 tài liệu → Từ chối → Đóng popup lý do → không tài liệu nào đổi', 'P2', 'QTPH R222'],
    ]),
    B('ST', 'Duyệt theo phạm vi (spec UI cũ)', [
      ['Duyệt cả nội dung ND1 QA (2 tài liệu) → chỉ tài liệu ND1 «Đã duyệt», tài liệu ND2 QA giữ Chờ duyệt', 'P2', 'QTPH R213 · QTTL_4 · [Spec UI cũ]'],
      ['Duyệt / Từ chối tất cả tài liệu của phiên — có nút không, có thì mọi tài liệu đổi trạng thái — ghi nhận', 'P2', 'QTPH R214 · R221 · QTTL_3 · Note demo 04.10.2024 «thêm» ↔ Note demo 11.10.2024 «chưa có» · [PENDING Q-HKG-149]'],
      ['nguoi_duyet_tl chỉ được gán ND1 tick tài liệu cả ND1 và ND2 → Duyệt: chỉ ND1 đổi, ND2 bị chặn', 'P2', 'QTTL_4 · [PENDING Q-HKG-49] · [PENDING Q-HKG-146]', 'AUTHZ'],
    ]),
  ]),

  U('Hiển thị tài liệu theo vai trò × trạng thái', [
    B('DT', 'Vai trò × trạng thái tài liệu (README §4.2)', [
      ['Tài liệu Chờ duyệt: người tải và chu_tri thấy; ho_tro (không phải người chuẩn bị) không thấy ở màn chờ', 'P1', 'README §4.2'],
      ['Tài liệu Bị từ chối: thành phần khác (ho_tro) có thấy không — ghi nhận', 'P1', 'README §4.2 · [PENDING Q-HKG-150]'],
      ['Tài liệu Đã duyệt với «Cá nhân/Đơn vị truy cập» chỉ chọn thanh_vien → thanh_vien thấy, ho_tro không thấy', 'P1', 'QTPH R68–71 · Note Tài liệu 09-08-2024 · ranh giới sheet 10 (cấu hình truy cập chỉ dùng làm tiền đề)'],
      ['Tài liệu có Hạn truy cập đã qua: người có quyền sửa vẫn thấy ở panel, thành phần khác không thấy — ghi nhận (đặt được ngày quá khứ không cũng ghi)', 'P2', 'Note demo 11.10.2024 · [PENDING Q-HKG-133]'],
      ['Trạng thái «Bản nháp» / «Thu hồi» (README §4.2) có xuất hiện ở panel không — bộ đếm chỉ có 3 trạng thái — ghi nhận', 'P2', 'README §4.2 ↔ QTPH R28 · [PENDING Q-HKG-151]'],
      ['Toggle «Chuẩn bị tài liệu sau khi công bố» Tắt → sau Công bố người chuẩn bị không thêm được tài liệu ở panel; Bật → thêm được', 'P2', 'README §4.1 · [PENDING Q-HKG-90] · case gốc lưu toggle ở wave 2 (Toggle 8.1)'],
    ]),
    B('AUTHZ', 'Sửa / xóa theo chủ sở hữu', [
      ['thanh_vien (người chuẩn bị) không có icon Sửa / Xóa trên tài liệu do chu_tri tải', 'P1', 'QTTL_1'],
      ['thanh_vien xóa được tài liệu mình tải khi Chờ duyệt và khi Bị từ chối; khi Đã duyệt — ghi nhận', 'P1', 'QTTL_1 · README §4.2 «xóa được khi chưa gửi / thu hồi / bị từ chối» · [PENDING Q-HKG-143]'],
    ]),
  ]),

  U('Thao tác khác trên tài liệu ở panel (smoke — kiểm trường ở sheet 10, xem chi tiết ở sheet 16)', [
    B('CL', 'Thêm · sửa · xóa · xem · tải', [
      ['Thêm tài liệu từ panel (Tải lên từ thiết bị «TL3 QA.pdf») → có dòng mới, trạng thái theo vai trò người tải', 'P1', 'QTPH R135 · validate tải lên: sheet 10 · [PENDING Q-HKG-155]'],
      ['Sửa tên tài liệu ở panel thành «TL1 QA sửa» → Lưu → tên mới ở lưới, trạng thái duyệt — ghi nhận giữ hay về Chờ duyệt', 'P2', 'QTPH R170 · [PENDING Q-HKG-143] · validate trường Tên: sheet 10'],
      ['Xóa tài liệu → popup «Bạn có chắc chắc muốn xóa: TL1 QA.pdf» → Xóa → mất dòng, Tổng −1', 'P1', 'QTPH R203'],
      ['Xem (preview) và Tải xuống TL1 QA từ panel → đúng file, đúng tên', 'P2', 'QTPH R225 · R254 · chi tiết trình xem: sheet 16'],
    ]),
  ]),

  U('Tab Thành phần tham dự', [
    B('CL', 'Giao diện, bộ đếm, tìm, lọc vai trò', [
      ['Phiên chuẩn (chu_tri, thu_ky, thanh_vien, ho_tro) vừa Công bố → «Tổng 4 · Tham gia 0 · Vắng mặt 0 · Chưa phản hồi 4», đủ 4 dòng', 'P1', '★happy · MHQT_37 · [Observed IMPACT 2026-10-06: Tổng không tính nguoi_duyet_tl] · [PENDING Q-HKG-118 khi mời đơn vị]'],
      ['Mặc định tab: ô Tìm theo tên, lọc vai trò, bộ đếm Tổng / Tham gia / Vắng mặt / Chưa phản hồi, bảng thành phần; màu Tổng xanh dương · Tham gia xanh lá · Vắng đỏ · Chưa phản hồi đen', 'P3', 'MHQT_5 · MHQT_36 · [Spec UI cũ]'],
      ['Bấm «Chưa phản hồi» → chỉ dòng Chưa phản hồi; bấm lại → bỏ lọc', 'P2', 'MHQT_40 · MHQT_42'],
      ['Tìm «thanh» → chỉ dòng thanh_vien; tìm tên đơn vị «Phòng Công nghệ» → dòng đơn vị', 'P2', 'MHQT_15 · MHQT_18'],
      ['Lọc vai trò chọn Thư ký + Người hỗ trợ → thu_ky và ho_tro; bấm X → về đủ', 'P2', 'MHQT_33–35 (MHQT_24–32 chép từ textbox, bỏ)'],
      ['Phiên có ND1 không bật đồng bộ thành phần → thành phần riêng ND1 không hiện ở danh sách phiên; ND2 bật đồng bộ → hiện thêm — ghi nhận', 'P2', 'MHQT_65–66 · [PENDING Q-HKG-154]'],
      ['Panel có nút Thêm / Xóa thành phần không — ghi nhận; luồng thêm / xóa thành phần đã có ở case gốc HKG_DHP_79, HKG_DHP_89', 'P3', 'Module Họp Không Giấy (Quản trị phiên: thêm/xóa thành phần «Chờ duyệt»)'],
    ]),
    B('ST', 'Đổi trạng thái tham dự hộ (Chưa phản hồi · Tham gia · Vắng mặt)', [
      ['admin_A đổi thanh_vien Chưa phản hồi → Tham gia → «Xác nhận tham gia thành công phiên họp», Tham gia +1, Chưa phản hồi −1; thanh_vien thấy «Tham gia» ở màn chờ', 'P0', '★happy · MHQT_56 · [chữ: PENDING Q-HKG-107]'],
      ['Tham gia → Vắng mặt: popup lý do, nhập «QA-AUTOTEST <MÃ> <RUN_ID> đi công tác» → Lưu → «Vắng mặt», Tham gia −1, Vắng mặt +1', 'P0', 'MHQT_60 · MHQT_41 ghi ngược dấu → [PENDING Q-HKG-152]'],
      ['Vắng mặt → Tham gia, Vắng mặt → Chưa phản hồi, Tham gia → Chưa phản hồi → mỗi lần đổi đúng, bộ đếm đúng', 'P2', 'MHQT_59 · MHQT_63–64 · [chữ: PENDING Q-HKG-107]'],
      ['Dropdown trạng thái có đúng 3 giá trị Tham gia · Vắng mặt · Chưa phản hồi, mặc định Chưa phản hồi, chỉ chọn 1', 'P3', 'MHQT_43–46'],
      ['Phiên Đang diễn ra → dropdown trạng thái bị khóa (chỉ đổi được khi Công bố)', 'P1', 'MHQT_45'],
    ]),
    B('CL', 'Popup lý do vắng (mục 2.10, 14)', [
      ['Lý do để trống → không lưu, trạng thái giữ nguyên', 'P1', 'MHQT_48', 'EP'],
      ['Lý do toàn khoảng trắng → không lưu — ghi nhận', 'P2', 'MHQT_48 · MHQT_49 · [PENDING Q-HKG-153]', 'EP'],
      ['Lý do 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (⚠0, 5.000 không phải ngưỡng)', 'P3', 'MHQT_53 «không giới hạn» · [PENDING Q-HKG-117]', 'BVA'],
      ['Nhập lý do rồi Hủy → giữ trạng thái cũ', 'P2', 'MHQT_61'],
    ]),
  ]),

  U('Tab Phiếu biểu quyết (giữ chỗ — nghiệp vụ phiếu ở wave 5)', [
    B('CL', 'Chỉ kiểm có mặt', [
      ['Chuyển tab Tài liệu ↔ Phiếu biểu quyết ↔ Thành phần tham dự → tab đang chọn được tô màu, nội dung đổi đúng; tab Phiếu có nút Công bố · Xem kết quả · Chạy phiếu — chỉ ghi nhận, không thao tác', 'P3', 'MHQT_6–14 (MHQT_9–11 Untest ở report) · [Observed IMPACT 2026-10-06] · [Spec UI cũ: màu #0D6EFD]'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'Gọi API trái quyền, IDOR, XSS (mục 19)', [
      ['thanh_vien gọi API Duyệt tài liệu (cURL, phiên đăng nhập thanh_vien) → 401/403, tài liệu vẫn Chờ duyệt', 'P0', '[security] · R-33 · R-60'],
      ['Người chuẩn bị tài liệu gọi API Duyệt chính tài liệu mình tải → 4xx, vẫn Chờ duyệt', 'P0', '[security] · QTTL_1'],
      ['thanh_vien tải tài liệu (theo id) của phiên mình không được mời → 403/404, không trả nội dung file', 'P0', '[security] · IDOR'],
      ['chu_tri phiên A gọi API Duyệt tài liệu của phiên B (không là thành phần) → 4xx', 'P1', '[security] · IDOR'],
      ['Lý do từ chối `<img src=x onerror=alert(1)>` → không thực thi ở popup «?», ở màn của người tải', 'P0', '[security] · QTPH R105'],
      ['Lý do vắng `<script>alert(1)</script>` ở tab Thành phần → không thực thi, hiện dạng text', 'P1', '[security] · MHQT_54'],
      ['ho_tro gọi API danh sách tài liệu của panel → không nhận tài liệu Chờ duyệt / Bị từ chối', 'P1', '[security] · README §4.2'],
      ['Chưa đăng nhập mở URL ?administrationMeetingId=<phiên thật> → về đăng nhập, không lộ dữ liệu', 'P0', 'khác HKG_DSP_76 (id ngẫu nhiên, đã đăng nhập) · QA bỏ lane security [Jordan W4 #53]'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W4', [
    B('EG', 'Tìm kiếm tài liệu — dữ liệu thăm dò tách riêng (R-51)', [
      ['Từ khóa emoji «📁» ở ô tìm theo tiêu đề → không lỗi, không trả toàn bộ danh sách, emoji hiện nguyên', 'P3', 'QTPH R33 · R35 · [PENDING Q-HKG-85] · [Jordan W4 #51]', 'EG'],
    ]),
    B('CL', 'Tab Thành phần tham dự — dialog chi tiết, tìm / lọc kết hợp, lý do vắng', [
      ['Bấm dòng thành phần → dialog chi tiết đúng người, vai trò, trạng thái, lý do vắng', 'P2', 'QTP-BR18 · Note demo quản trị thành phần 10-09-2024 · [Jordan W4 — TC phát sinh]'],
      ['Tìm tên không tồn tại → 0 dòng; tìm + lọc vai trò + bộ đếm «Chưa phản hồi» → giao các điều kiện', 'P2', 'MHQT_15–42 · QTP-BR15 · [Jordan W4 #43]'],
    ]),
    B('ST', 'Duyệt / từ chối theo nội dung và người duyệt chung', [
      ['[Spec UI cũ] Từ chối cả nội dung ND1 QA có lý do → chỉ tài liệu ND1 Bị từ chối, ND2 giữ Chờ duyệt', 'P2', 'QTPH R216–223 · QTTL_4 · [Spec UI cũ] · [PENDING Q-HKG-149] · [Jordan W4 — TC phát sinh]', 'ST'],
      ['Người duyệt tài liệu chung bấm Duyệt tài liệu của chủ đề không có người duyệt riêng → Đã duyệt', 'P1', 'QTTL_2 · QTP-BR03 · case gốc HKG_TLC_80 · [PENDING Q-HKG-146] · [PENDING Q-HKG-49] · [Jordan W4 #5]'],
    ]),
    B('EG', 'Lý do vắng — ký tự đặc biệt, khoảng trắng', [
      ['Lý do vắng có khoảng trắng đầu / cuối và «$%#^&*()» → lưu đã cắt khoảng trắng, ký tự đặc biệt giữ nguyên', 'P2', 'MHQT_49 · mục 2.10 · [Jordan W4 — TC phát sinh]', 'EG'],
    ]),
  ]),
]);
