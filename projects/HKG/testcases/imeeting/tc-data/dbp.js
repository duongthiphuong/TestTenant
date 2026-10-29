// Sheet «Trong phiên - Diễn biến» — HKG_DBP_01…100 · blueprint wave 3 §5 (QA duyệt «ok» 2026-10-07; UC-09 bổ sung sau review Jordan W3)
// Phiên Đang diễn ra dựng bằng CHAY (admin tạo → quan_ly Công bố → chu_tri vào phòng + Bắt đầu). Diễn biến mất theo phiên → dọn bằng SC3_CHAY (Q-HKG-106)
// Người dự vào phòng: Xác nhận khi phiên còn Công bố (CHAY_XN — tránh vùng Q-HKG-115), sau Bắt đầu chỉ còn «Tham gia phiên họp»
const { k, P, PRE_CB, PRE_BD, PRE_DV, TD, CB_NAY, CHAY, CHAY_XN, BATDAU, ND2_NAY, XN, VAO, THE, DB, SC3, SC3_CHAY, GHI, SAN, LANE_SEC, DV } = require('./_w3');

// Tiên quyết chung: dựng phiên Công bố (VDP_08) + chu_tri bắt đầu phiên trong phòng (VDP_38)
const PRE = P.concat([PRE_CB, PRE_BD]);
// Control «Chỉ định phát biểu» chưa quan sát được trên build web (Q-HKG-16)
const PRE_CHIDINH = '- Chưa thấy control «Chỉ định phát biểu» trên build web (Q-HKG-16). Không thấy control Chỉ định → case này Blocked, không Failed';
// Người Đã điểm danh dựng bằng HKG_DHP_50 (thanh_vien tự điểm danh)
const PRE_DIEMDANH = '- Đã chạy HKG_DHP_50 và PASS (thanh_vien điểm danh được). HKG_DHP_50 Failed/Blocked → case này Blocked (R-55)';
// Kiểm trim bằng response, không bằng mắt (HTML tự gộp khoảng trắng)
const PRE_NET = '- Mở DevTools → Network (tick Preserve log) TRƯỚC bước gửi (R-17)';
// Diễn biến hệ thống dựng bởi HKG_DBP_82
const PRE_HT = '- Đã chạy HKG_DBP_82 và PASS; không thấy diễn biến «Bắt đầu phiên họp …» → case này Blocked (R-59)';
// Ba case giao diện dùng chung một phiên (R-34)
const PRE_UI = '- Dùng chung phiên `QA-AUTOTEST DBP_UI <RUN_ID>` với HKG_DBP_04, HKG_DBP_06, HKG_DBP_32 (case chỉ soi giao diện — R-34). Chạy theo nhóm thứ tự 04 → 06 → 32: case đầu làm bước 1–5; case sau thấy phiên đã Đang diễn ra và chu_tri đang trong phòng thì bỏ qua bước 1–5. HKG_DBP_04, 06 hoãn dọn, HKG_DBP_32 dọn. Chạy lẻ một case → tự làm bước 1–5 và tự dọn theo «Sau case» (<MÃ> = DBP_UI)';
const HOAN_UI = (sau) => 'Sau case: hoãn dọn — phiên `QA-AUTOTEST DBP_UI <RUN_ID>` dùng tiếp cho ' + sau + '; case cuối nhóm HKG_DBP_32 dọn (R-34). Chạy lẻ case này → dọn ngay: ' + SC3_CHAY + ' (<MÃ> = DBP_UI)';

// Nội dung tự sinh mang QA-AUTOTEST <MÃ> <RUN_ID> (MÃ = ID bỏ HKG_)
const ND = (ma, extra = '') => 'QA-AUTOTEST ' + ma + ' <RUN_ID>' + (extra ? ' ' + extra : '');
// Dữ liệu thăm dò dài (K-02) — 5.000 không phải ngưỡng (Q-HKG-117)
const C5000 = 'chuỗi 5.000 ký tự `A` sinh bằng `node -e "process.stdout.write(\'A\'.repeat(5000))"` rồi dán vào ô (dữ liệu thăm dò K-02; 5.000 KHÔNG phải ngưỡng — Q-HKG-117)';
// XSS payload có dấu vết (R-19)
const XSS = '<img src=x onerror="document.title=\'XSS\'">';
// Người tham gia thứ hai làm người quan sát «không thấy» (ho_tro xem mọi thứ — README §2)
const NDTL = ', Người tham gia thêm «QA-AUTOTEST Người duyệt TL» (nguoi_duyet_tl)';
const TD_NDTL = ' · Người tham gia thứ hai nguoi_duyet_tl («QA-AUTOTEST Người duyệt TL»)';

// Phiên Đang diễn ra, các alias trong ds đã Xác nhận khi phiên còn Công bố
const CX = (ma, ds, extra = '') => CHAY_XN(ma, extra, '', ds);
// Người dự vào phòng ở cửa sổ ẩn danh (giữ nguyên phiên chu_tri đang mở) — đã Xác nhận ở bước 6
const VAOTV = (alias, ma) => 'Ở cửa sổ trình duyệt thứ hai (ẩn danh) đăng nhập `' + alias + '` → ' + THE(ma) + ' → «Tham gia phiên họp» (vào phòng)';
const VAOW = (alias, ma, cua = 'thứ ba') => 'Ở cửa sổ ' + cua + ' (ẩn danh) đăng nhập `' + alias + '` → ' + THE(ma) + ' → «Tham gia phiên họp»';
// Gắn thẻ @ bằng danh sách gợi ý
const TAG = (go, ten) => 'gõ `@' + go + '` → chọn «' + ten + '» trong danh sách gợi ý';

module.exports = [
  // ───────── UC-01 Panel Diễn biến ─────────
  k('HKG_DBP_01', 'Panel Diễn biến — bố cục mặc định khi chưa Bắt đầu (empty-state)', P.concat([PRE_CB]), TD('DBP_01'),
    CB_NAY('DBP_01').concat(['Chờ tới khi đồng hồ qua Giờ bắt đầu đã đặt; ' + XN('chu_tri', 'DBP_01') + ' → «Tham gia phiên họp» (KHÔNG bấm «Bắt đầu phiên họp»)', 'Mở panel Diễn biến']),
    { 6: 'Panel có tiêu đề + ngày hôm nay, icon Tìm · Trình chiếu · Mở rộng · X, nút Làm mới diễn biến; danh sách hiện «Hiện tại chưa có diễn biến nào để hiển thị.» [Observed 2026-10-07]. Không mở được panel khi chưa Bắt đầu → riêng vế empty-state Blocked, chép hiện trạng; ' + SAN + '; ' + SC3 }, 'Output conformance'),

  k('HKG_DBP_02', 'chu_tri và thu_ky có ô thêm diễn biến chung', PRE, TD('DBP_02'),
    CX('DBP_02', ['thu_ky']).concat(['Mở panel Diễn biến (chu_tri trong phòng), đọc khu nhập', VAO('thu_ky', 'DBP_02') + ' → mở panel Diễn biến, đọc khu nhập']),
    { 7: 'chu_tri có ô thêm diễn biến chung (không phải ô «Nhập nội dung phát biểu…»)', 8: 'thu_ky cũng có ô thêm diễn biến chung (DBPH_1–2); ' + SC3_CHAY }, 'Permission'),

  k('HKG_DBP_03', 'thanh_vien và ho_tro chỉ có ô «Nhập nội dung phát biểu…»', PRE, TD('DBP_03'),
    CX('DBP_03', ['thanh_vien', 'ho_tro']).concat([VAO('thanh_vien', 'DBP_03') + ' → mở panel Diễn biến, đọc khu nhập', VAO('ho_tro', 'DBP_03') + ' → mở panel Diễn biến, đọc khu nhập']),
    { 7: 'thanh_vien có ô «Nhập nội dung phát biểu…», KHÔNG có ô thêm diễn biến chung', 8: 'ho_tro cũng chỉ có ô «Nhập nội dung phát biểu…», KHÔNG có ô thêm diễn biến chung (DBPH_3); ' + SC3_CHAY }, 'Permission'),

  k('HKG_DBP_04', 'Tổng thể giao diện panel Diễn biến', PRE.concat([PRE_UI]), TD('DBP_UI'),
    CHAY('DBP_UI').concat(['Mở panel Diễn biến, rà bố cục, font, chính tả, căn lề, header/footer']),
    { 6: 'Các label/nút cùng font, căn lề thống nhất; không lỗi chính tả; bố cục hợp lý; ' + SAN + '; ' + HOAN_UI('HKG_DBP_06, HKG_DBP_32') }, 'Output conformance'),

  k('HKG_DBP_05', 'Bấm Làm mới → chu_tri thấy diễn biến người khác vừa thêm', PRE, TD('DBP_05'),
    CX('DBP_05', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_05') + ' → ô «Nhập nội dung phát biểu…» nhập `' + ND('DBP_05', 'dang-ky') + '` → gửi', 'Ở trình duyệt chu_tri (chưa làm mới): đọc panel Diễn biến', 'chu_tri bấm nút Làm mới diễn biến']),
    { 8: '[ASSUMPTION — error guessing] Ghi nhận chu_tri đã thấy diễn biến đăng ký trước khi Làm mới hay chưa (realtime / không); không chấm. Đã thấy → vế 9 Blocked (không chứng minh được tác dụng Làm mới)', 9: 'Sau Làm mới, chu_tri thấy diễn biến «' + ND('DBP_05', 'dang-ky') + '» của «QA-AUTOTEST Thành viên»; ' + SAN + '; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_06', 'Trình chiếu / Mở rộng panel Diễn biến', PRE.concat([PRE_UI]), TD('DBP_UI'),
    CHAY('DBP_UI').concat(['chu_tri: trên panel Diễn biến bấm «Mở rộng»', 'Bấm «Trình chiếu»', 'Bấm X / Esc để thoát']),
    { 6: 'Panel chiếm vùng lớn hơn trạng thái trước (chụp hai ảnh so sánh), nội dung diễn biến vẫn đọc được', 7: 'Vào chế độ trình chiếu, chép bố cục vào evidence ([Observed] — chỉ ghi nhận)', 8: 'Trở về bố cục ban đầu, không mất diễn biến; ' + SAN + '; ' + HOAN_UI('HKG_DBP_32') }, 'Positive'),

  // ───────── UC-02 Thêm diễn biến ─────────
  k('HKG_DBP_07', 'chu_tri thêm diễn biến → hiển thị tên, nội dung, giờ, xếp cũ trước mới sau', PRE, TD('DBP_07'),
    CHAY('DBP_07').concat([DB(ND('DBP_07', 'dien-bien-1')), DB(ND('DBP_07', 'dien-bien-2'))]),
    { 6: 'Diễn biến 1 hiện tên người thêm «QA-AUTOTEST Chủ trì», nội dung «' + ND('DBP_07', 'dien-bien-1') + '», giờ gửi trùng giờ đồng hồ trên header phòng họp (lệch ≤ 1 phút — chỉ là tiêu chí đọc, không phải ngưỡng nghiệp vụ); More có «Thêm diễn biến · Chỉnh sửa · Xóa» (DBPH_67)', 7: 'Diễn biến 2 xếp DƯỚI diễn biến 1 (cũ trước, mới sau) (DBPH_67); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_08', 'Thêm diễn biến gắn thẻ @QA-AUTOTEST Thành viên', PRE, TD('DBP_08'),
    CHAY('DBP_08').concat(['Mở panel Diễn biến → ' + TAG('QA-AUTOTEST Th', 'QA-AUTOTEST Thành viên') + ' → gõ tiếp ` ' + ND('DBP_08', 'tong-hop') + '` → Gửi']),
    { 6: 'Diễn biến hiện «QA-AUTOTEST Thành viên» dạng thẻ (khác chữ thường); theo DBPH_68 tên người thêm hiển thị là người được nhắc — khác thì chép nguyên văn, [Spec UI cũ] ghi «Spec mismatch». Không có danh sách gợi ý sau `@` → case Blocked; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_09', 'Thêm diễn biến gắn 2 người', PRE, TD('DBP_09'),
    CHAY('DBP_09').concat(['Mở panel Diễn biến → ' + TAG('QA-AUTOTEST Th', 'QA-AUTOTEST Thành viên') + ' → ' + TAG('QA-AUTOTEST H', 'QA-AUTOTEST Hỗ trợ') + ' → gõ tiếp ` ' + ND('DBP_09') + '` → Gửi']),
    { 6: 'Diễn biến có hai thẻ «QA-AUTOTEST Thành viên» và «QA-AUTOTEST Hỗ trợ» (DBPH_69). Không có danh sách gợi ý sau `@` → case Blocked; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_10', 'Chèn diễn biến sau diễn biến khác (More → Thêm diễn biến → V)', PRE, TD('DBP_10'),
    CHAY('DBP_10').concat([DB(ND('DBP_10', 'A')), 'More trên diễn biến «' + ND('DBP_10', 'A') + '» → «Thêm diễn biến» → nhập `' + ND('DBP_10', 'chen-duoi-A') + '` → V (Gửi)']),
    { 7: 'Diễn biến «' + ND('DBP_10', 'chen-duoi-A') + '» hiển thị NGAY DƯỚI diễn biến A (DBPH_70); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_11', 'Chèn diễn biến rồi X → không thêm', PRE, TD('DBP_11'),
    CHAY('DBP_11').concat([DB(ND('DBP_11', 'A')), 'More trên diễn biến «' + ND('DBP_11', 'A') + '» → «Thêm diễn biến» → nhập `' + ND('DBP_11', 'huy') + '` → X']),
    { 7: 'Không thêm diễn biến mới, danh sách giữ nguyên (DBPH_71); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_12', 'Thêm diễn biến toàn khoảng trắng → nút Gửi bị khóa', PRE, TD('DBP_12') + ' · nội dung = 5 dấu cách (dữ liệu thăm dò K-02)',
    CHAY('DBP_12').concat(['Mở panel Diễn biến → nhập 5 dấu cách vào ô thêm diễn biến']),
    { 6: 'Nút Gửi bị disable, không gửi được diễn biến toàn khoảng trắng (DBPH_15); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_13', 'Thêm diễn biến chữ có dấu «Khánh QC»', PRE, TD('DBP_13') + ' · nội dung chứa `Khánh QC` (thăm dò chữ có dấu, K-02)',
    CHAY('DBP_13').concat([DB('Khánh QC ' + ND('DBP_13'))]),
    { 6: 'Nhận chữ có dấu, hiển thị «Khánh QC …» không lỗi font (DBPH_16); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_14', 'Thêm diễn biến số và ký tự đặc biệt «1234323232 $%$#^&$%»', PRE, TD('DBP_14') + ' · nội dung `1234323232 $%$#^&$%` (thăm dò K-02)',
    CHAY('DBP_14').concat([DB('1234323232 $%$#^&$% ' + ND('DBP_14'))]),
    { 6: 'Nhận số và ký tự đặc biệt, hiển thị đúng không lỗi font (DBPH_17–18); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_15', 'Thêm diễn biến 5.000 ký tự (ghi nhận Q-HKG-117)', PRE, TD('DBP_15') + ' · ' + C5000,
    CHAY('DBP_15').concat(['Mở panel Diễn biến → dán ' + C5000 + ' vào ô → Gửi']),
    { 6: GHI('Q-HKG-117', 'độ dài tối đa nội dung diễn biến') + ' (ghi nhận hệ lưu đủ / cắt / báo lỗi, chép số ký tự thực tế); ' + SC3_CHAY }, 'Boundary'),

  k('HKG_DBP_16', 'Thêm diễn biến thẻ HTML «<b>Test</b>» → hiển thị dạng text', PRE, TD('DBP_16') + ' · nội dung `<b>Test</b>` (thăm dò K-02)',
    CHAY('DBP_16').concat([DB('<b>Test</b> ' + ND('DBP_16'))]),
    { 6: 'Hiển thị literal `<b>Test</b>`, không in đậm, không mã hóa sai (DBPH_20); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_17', 'Thêm diễn biến có khoảng trắng đầu/cuối → trim', PRE.concat([PRE_NET]), TD('DBP_17') + ' · nội dung có 3 dấu cách đầu và cuối (thăm dò K-02)',
    CHAY('DBP_17').concat([DB('   ' + ND('DBP_17', 'trim') + '   ')]),
    { 6: 'Response của request thêm diễn biến (hoặc ô «Chỉnh sửa» mở lại) có nội dung = `' + ND('DBP_17', 'trim') + '`, không có dấu cách đầu/cuối (DBPH_21). Không tìm thấy request chứa nội dung → riêng vế trim Blocked; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_18', 'Dán nội dung diễn biến → như gõ tay', PRE, TD('DBP_18'),
    CHAY('DBP_18').concat(['Copy chuỗi `' + ND('DBP_18', 'dan') + '` → dán vào ô thêm diễn biến → Gửi']),
    { 6: 'Nội dung dán hiển thị như gõ tay, lưu đủ (DBPH_22); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_19', 'Thêm diễn biến trùng nội dung trước → cho phép', PRE, TD('DBP_19'),
    CHAY('DBP_19').concat([DB(ND('DBP_19', 'trung')), DB(ND('DBP_19', 'trung'))]),
    { 7: 'Cho phép 2 diễn biến trùng nội dung «' + ND('DBP_19', 'trung') + '» (DBPH_23); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_20', 'Thêm diễn biến Shift+Enter xuống dòng, Enter gửi', PRE, TD('DBP_20'),
    CHAY('DBP_20').concat(['Mở ô thêm diễn biến → gõ `dòng 1` → Shift+Enter → gõ `' + ND('DBP_20', 'dong-2') + '` → Enter']),
    { 6: 'Enter gửi diễn biến (DBPH_67). Riêng Shift+Enter: [ASSUMPTION — Note demo 20.11.2024] ghi nhận xuống dòng hay gửi, chép thực tế. ' + SAN + '; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_21', 'thanh_vien thấy diễn biến chu_tri vừa thêm (hiển thị đồng nhất)', PRE, TD('DBP_21'),
    CX('DBP_21', ['thanh_vien']).concat([DB(ND('DBP_21', 'tu-chu-tri')), VAOTV('thanh_vien', 'DBP_21') + ' → mở panel Diễn biến → Làm mới']),
    { 8: 'thanh_vien thấy diễn biến «' + ND('DBP_21', 'tu-chu-tri') + '» của «QA-AUTOTEST Chủ trì», nội dung giống hệt màn chu_tri (DBPH_3 «Xem diễn biến» · DBPH_67); ' + SC3_CHAY }, 'Positive'),

  // ───────── UC-03 Sửa / xóa diễn biến ─────────
  k('HKG_DBP_22', 'chu_tri sửa diễn biến của mình → nội dung mới', PRE, TD('DBP_22'),
    CHAY('DBP_22').concat([DB(ND('DBP_22', 'cu')), 'More trên diễn biến «' + ND('DBP_22', 'cu') + '» → Chỉnh sửa → đổi nội dung thành `' + ND('DBP_22', 'moi') + '` → Gửi', 'Nhấn F5, mở lại panel Diễn biến']),
    { 7: 'Diễn biến hiển thị nội dung mới «' + ND('DBP_22', 'moi') + '» (DBPH_76)', 8: 'Vẫn hiện `' + ND('DBP_22', 'moi') + '`, không còn bản `cu`; ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_23', 'Sửa diễn biến xóa hết nội dung → Gửi bị khóa (chữ Q-HKG-107)', PRE, TD('DBP_23'),
    CHAY('DBP_23').concat([DB(ND('DBP_23')), 'More trên diễn biến vừa thêm → Chỉnh sửa → xóa hết nội dung → đọc ô và nút Gửi']),
    { 7: 'Nút Gửi/Enter bị disable, không lưu nội dung rỗng; ' + GHI('Q-HKG-107', 'chữ «Nội dung không được để trống»') + '; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_24', 'Sửa diễn biến rồi X → giữ nội dung cũ', PRE, TD('DBP_24'),
    CHAY('DBP_24').concat([DB(ND('DBP_24', 'cu')), 'More → Chỉnh sửa → đổi nội dung → X']),
    { 7: 'Diễn biến giữ nội dung cũ «' + ND('DBP_24', 'cu') + '» (DBPH_78); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_25', 'Không sửa được diễn biến hệ thống «Bắt đầu phiên họp»', PRE.concat([PRE_HT]), TD('DBP_25'),
    CHAY('DBP_25').concat(['Chọn diễn biến hệ thống «Bắt đầu phiên họp …» (sinh khi chu_tri Bắt đầu — DBPH_72) → More']),
    { 6: 'Không có nút «Chỉnh sửa» / không sửa được diễn biến hệ thống tự tạo (DBPH_79); ' + SC3_CHAY }, 'Business rule'),

  k('HKG_DBP_26', 'chu_tri xóa diễn biến → xác nhận → mất khỏi danh sách', PRE, TD('DBP_26'),
    CHAY('DBP_26').concat([DB(ND('DBP_26')), 'More trên diễn biến vừa thêm → Xóa → đọc popup → Xóa (xác nhận)', 'Nhấn F5, mở lại panel Diễn biến']),
    { 7: 'Hiện popup xác nhận xóa; sau Xóa, diễn biến mất khỏi danh sách (DBPH_83)', 8: 'Diễn biến `' + ND('DBP_26') + '` vẫn không có; ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_27', 'Xóa diễn biến rồi Hủy → còn nguyên', PRE, TD('DBP_27'),
    CHAY('DBP_27').concat([DB(ND('DBP_27')), 'More → Xóa → popup → Hủy']),
    { 7: 'Diễn biến còn nguyên trên danh sách (DBPH_84); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_28', 'Không xóa được diễn biến hệ thống «Bắt đầu phiên họp»', PRE.concat([PRE_HT]), TD('DBP_28'),
    CHAY('DBP_28').concat(['Chọn diễn biến hệ thống «Bắt đầu phiên họp …» (DBPH_72) → More → tìm nút Xóa']),
    { 6: 'Không xóa được diễn biến hệ thống tự tạo (DBPH_85); ' + SC3_CHAY }, 'Business rule'),

  k('HKG_DBP_29', 'thanh_vien sửa nội dung phát biểu của mình → nội dung mới', PRE, TD('DBP_29'),
    CX('DBP_29', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_29') + ' → ô «Nhập nội dung phát biểu…» nhập `' + ND('DBP_29', 'cu') + '` → gửi', 'thanh_vien: More trên nội dung phát biểu của mình → Chỉnh sửa → đổi thành `' + ND('DBP_29', 'moi') + '` → V']),
    { 8: 'Nội dung phát biểu mới «' + ND('DBP_29', 'moi') + '» hiển thị (DBPH_80); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_30', 'thanh_vien sửa nội dung phát biểu rồi X → giữ', PRE, TD('DBP_30'),
    CX('DBP_30', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_30') + ' → nhập nội dung phát biểu `' + ND('DBP_30', 'cu') + '` → gửi', 'thanh_vien: More → Chỉnh sửa → đổi nội dung → X']),
    { 8: 'Giữ nội dung phát biểu cũ «' + ND('DBP_30', 'cu') + '» (DBPH_81); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_31', 'thanh_vien không sửa được diễn biến của người khác', PRE, TD('DBP_31'),
    CX('DBP_31', ['thanh_vien']).concat([DB(ND('DBP_31', 'cua-chu-tri')), VAOTV('thanh_vien', 'DBP_31') + ' → More trên diễn biến «' + ND('DBP_31', 'cua-chu-tri') + '» của chu_tri']),
    { 8: 'Menu More trên diễn biến của chu_tri (nếu có) không có «Chỉnh sửa» và không có «Xóa» (DBPH_82, DBPH_3); ' + SC3_CHAY }, 'Permission'),

  // ───────── UC-04 Tìm kiếm diễn biến ─────────
  k('HKG_DBP_32', 'Ô tìm diễn biến — mặc định trống, placeholder «Tìm kiếm diễn biến»', PRE.concat([PRE_UI]), TD('DBP_UI'),
    CHAY('DBP_UI').concat(['Mở panel Diễn biến → đọc ô Tìm']),
    { 6: 'Ô Tìm trống, placeholder «Tìm kiếm diễn biến» (DBPH_5); ' + SC3_CHAY + ' (<MÃ> = DBP_UI — dọn cho cả nhóm HKG_DBP_04, 06, 32)' }, 'Output conformance'),

  k('HKG_DBP_33', 'Tìm diễn biến theo từ khóa có → chỉ diễn biến chứa từ khóa', PRE, TD('DBP_33'),
    CHAY('DBP_33').concat([DB(ND('DBP_33', 'ALPHA')), DB(ND('DBP_33', 'BETA')), 'Ô Tìm → nhập `ALPHA` → Enter']),
    { 8: 'Chỉ hiện diễn biến chứa «ALPHA», ẩn diễn biến «BETA» (DBPH_64); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_34', 'Tìm diễn biến từ khóa không có → «Không có giá trị hợp lệ»', PRE, TD('DBP_34'),
    CHAY('DBP_34').concat([DB(ND('DBP_34')), 'Ô Tìm → nhập `ZZZKHONGTONTAI` → Enter']),
    { 7: 'Danh sách không còn diễn biến nào (kể cả `' + ND('DBP_34') + '`); hiện thông báo không có kết quả. Riêng chữ: spec «Không có giá trị hợp lệ» (DBPH_65); khác thì chép nguyên văn, riêng vế chữ Blocked, báo QA (R-20). ' + SAN + '; ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_35', 'F5 sau khi tìm diễn biến → giữ từ khóa và kết quả', PRE, TD('DBP_35'),
    CHAY('DBP_35').concat([DB(ND('DBP_35', 'GAMMA')), 'Ô Tìm → nhập `GAMMA` → Enter', 'Nhấn F5']),
    { 8: 'Sau F5, ô Tìm vẫn giữ «GAMMA», kết quả vẫn lọc (DBPH_66); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_36', 'Tìm diễn biến chữ HOA → không phân biệt hoa thường', PRE, TD('DBP_36'),
    CHAY('DBP_36').concat([DB(ND('DBP_36', 'alphathuong')), DB(ND('DBP_36', 'khac')), 'Ô Tìm → nhập `ALPHATHUONG` (chữ HOA) → Enter']),
    { 8: 'Vẫn tìm thấy diễn biến chứa «alphathuong», không phân biệt hoa thường (DBPH_8) và diễn biến «' + ND('DBP_36', 'khac') + '» bị ẩn; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_37', 'Tìm diễn biến ký tự đặc biệt «%^&*()» → không lỗi', PRE, TD('DBP_37') + ' · từ khóa `%^&*()` (thăm dò K-02)',
    CHAY('DBP_37').concat([DB(ND('DBP_37')), 'Ô Tìm → nhập `%^&*()` → Enter']),
    { 7: 'Danh sách 0 diễn biến + thông báo không có kết quả (chữ theo HKG_DBP_34); ô Tìm giữ nguyên chuỗi literal `%^&*()`, không lỗi font (DBPH_7); ' + SAN + '; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_38', 'Tìm diễn biến thẻ HTML → không lỗi', PRE, TD('DBP_38') + ' · từ khóa `</table><b>x</b>` (thăm dò K-02)',
    CHAY('DBP_38').concat([DB(ND('DBP_38')), 'Ô Tìm → nhập `</table><b>x</b>` → Enter']),
    { 7: 'Danh sách 0 diễn biến + thông báo không có kết quả (chữ theo HKG_DBP_34); ô Tìm giữ nguyên chuỗi literal `</table><b>x</b>`, chữ không in đậm (DBPH_9); ' + SAN + '; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_39', 'Tìm diễn biến có khoảng trắng đầu/cuối → trim', PRE, TD('DBP_39'),
    CHAY('DBP_39').concat([DB(ND('DBP_39', 'spacesearch')), DB(ND('DBP_39', 'khac')), 'Ô Tìm → nhập `  spacesearch  ` → Enter']),
    { 8: 'Trim đầu/cuối, tìm như «spacesearch», hiển thị diễn biến (DBPH_10) và diễn biến «' + ND('DBP_39', 'khac') + '» bị ẩn; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_40', 'Tìm diễn biến tiếng Việt có dấu', PRE, TD('DBP_40'),
    CHAY('DBP_40').concat([DB('Báo cáo quý ' + ND('DBP_40')), DB(ND('DBP_40', 'khac')), 'Ô Tìm → nhập `Báo cáo` → Enter']),
    { 8: 'Tìm thấy diễn biến chứa «Báo cáo», không lỗi font (DBPH_11) và diễn biến «' + ND('DBP_40', 'khac') + '» (không chứa «Báo cáo») bị ẩn; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_41', 'Dán từ khóa tìm diễn biến', PRE, TD('DBP_41'),
    CHAY('DBP_41').concat([DB(ND('DBP_41', 'dankhoa')), DB(ND('DBP_41', 'khac')), 'Copy `dankhoa` → dán vào ô Tìm → Enter']),
    { 8: 'Dán hoạt động, tìm thấy diễn biến chứa «dankhoa» (DBPH_12) và diễn biến «' + ND('DBP_41', 'khac') + '» (không chứa «dankhoa») bị ẩn; ' + SC3_CHAY }, 'Positive'),

  // ───────── UC-05 Đăng ký & hủy phát biểu ─────────
  k('HKG_DBP_42', 'thanh_vien đăng ký phát biểu → diễn biến ở chu_tri, thu_ky, người đăng ký; người khác không thấy', PRE, TD('DBP_42', TD_NDTL),
    CX('DBP_42', ['thanh_vien', 'thu_ky', 'nguoi_duyet_tl'], NDTL).concat([VAOTV('thanh_vien', 'DBP_42') + ' → ô «Nhập nội dung phát biểu…» nhập `' + ND('DBP_42', 'dang-ky') + '` → gửi', 'Ở trình duyệt chu_tri: mở panel Diễn biến / «Danh sách đăng ký phát biểu» → Làm mới', VAOW('thu_ky', 'DBP_42') + ' → panel Diễn biến → Làm mới', VAOW('nguoi_duyet_tl', 'DBP_42', 'thứ tư') + ' → panel Diễn biến → Làm mới']),
    { 7: 'thanh_vien thấy diễn biến đăng ký của mình', 8: 'chu_tri thấy diễn biến đăng ký + «QA-AUTOTEST Thành viên» trong «Danh sách đăng ký phát biểu» (DBPH_88)', 9: 'thu_ky thấy diễn biến đăng ký `' + ND('DBP_42', 'dang-ky') + '` và dòng «QA-AUTOTEST Thành viên» trong Danh sách đăng ký phát biểu', 10: 'nguoi_duyet_tl KHÔNG thấy diễn biến đăng ký này (DBPH_88); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_43', 'Gửi đăng ký phát biểu để trống nội dung (ghi nhận)', PRE, TD('DBP_43'),
    CX('DBP_43', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_43') + ' → ô «Nhập nội dung phát biểu…» để trống → Enter / biểu tượng Gửi']),
    { 7: 'Ghi nhận hành vi gửi đăng ký rỗng — spec DBPH_57 «không bắt buộc nhập»; chép thực tế (cho đăng ký không nội dung / nút khóa); ' + SAN + '; ' + SC3_CHAY }, 'Boundary'),

  k('HKG_DBP_44', 'Nội dung đăng ký phát biểu ký tự đặc biệt → không lỗi', PRE, TD('DBP_44') + ' · nội dung `1234323232 $%$#^&$%` (thăm dò K-02)',
    CX('DBP_44', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_44') + ' → nhập nội dung phát biểu `1234323232 $%$#^&$% ' + ND('DBP_44') + '` → gửi']),
    { 7: 'Nhận số và ký tự đặc biệt, hiển thị đúng không lỗi font (DBPH_58); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_45', 'Nội dung đăng ký phát biểu thẻ HTML → dạng text', PRE, TD('DBP_45') + ' · nội dung `<b>Test</b>` (thăm dò K-02)',
    CX('DBP_45', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_45') + ' → nhập nội dung phát biểu `<b>Test</b> ' + ND('DBP_45') + '` → gửi']),
    { 7: 'Hiển thị literal `<b>Test</b>`, không thực thi (DBPH_60); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_46', 'Nội dung đăng ký phát biểu khoảng trắng đầu/cuối → trim', PRE.concat([PRE_NET]), TD('DBP_46'),
    CX('DBP_46', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_46') + ' → nhập nội dung phát biểu `  ' + ND('DBP_46', 'trim') + '  ` → gửi']),
    { 7: 'Response của request đăng ký phát biểu có nội dung = `' + ND('DBP_46', 'trim') + '`, không có dấu cách đầu/cuối (DBPH_61). Không tìm thấy request chứa nội dung → riêng vế trim Blocked; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_47', 'Nội dung đăng ký phát biểu tiếng Việt có dấu', PRE, TD('DBP_47'),
    CX('DBP_47', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_47') + ' → nhập nội dung phát biểu `Báo cáo quý ' + ND('DBP_47') + '` → gửi']),
    { 7: 'Tiếng Việt có dấu hiển thị đúng không lỗi font (DBPH_62); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_48', 'Dán nội dung đăng ký phát biểu', PRE, TD('DBP_48'),
    CX('DBP_48', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_48') + ' → copy `' + ND('DBP_48', 'dan') + '` → dán vào ô nội dung phát biểu → gửi']),
    { 7: 'Dán hoạt động như gõ tay, lưu đủ (DBPH_63); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_49', 'Danh sách đăng ký phát biểu (chu_tri) hiển thị đủ cột và nút Duyệt/Từ chối', PRE.concat(['- Chạy HKG_DBP_49 trước UC-05/06; ô đăng ký bị khóa khi chưa có nội dung → báo QA, UC-05/06 Blocked']), TD('DBP_49') + ' · nội dung phiên ND1 QA, ND2 QA',
    CX('DBP_49', ['thanh_vien'], ND2_NAY).concat(['chu_tri «Bắt đầu nội dung» `ND1 QA`', VAOTV('thanh_vien', 'DBP_49') + ' → nhập nội dung phát biểu `' + ND('DBP_49') + '` → gửi', 'Ở trình duyệt chu_tri: mở «Danh sách đăng ký phát biểu» → Làm mới']),
    { 9: 'Danh sách hiển thị «QA-AUTOTEST Thành viên» với cột Tên · Chức vụ: chép giá trị hiển thị (trống thì ghi nhận, không Failed) · Đơn vị «Phòng Công nghệ thông tin» (D-22) · Nội dung phiên = «ND1 QA» · Nội dung phát biểu «' + ND('DBP_49') + '» · nút Duyệt + Từ chối (TPTD_5); ' + SC3_CHAY }, 'Output conformance'),

  k('HKG_DBP_50', 'Hủy đăng ký trước khi duyệt → mất khỏi danh sách chu_tri', PRE, TD('DBP_50'),
    CX('DBP_50', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_50') + ' → nhập nội dung phát biểu `' + ND('DBP_50') + '` → gửi', 'Ở trình duyệt chu_tri: «Danh sách đăng ký phát biểu» → Làm mới', 'Ở cửa sổ thanh_vien: bấm «Hủy phát biểu»', 'Ở trình duyệt chu_tri: Làm mới «Danh sách đăng ký phát biểu»']),
    { 8: 'chu_tri thấy thanh_vien trong danh sách đăng ký', 10: 'Sau khi hủy, chu_tri không còn thấy thanh_vien trong danh sách đăng ký (DBPH_97); ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_51', 'Thành viên đại diện đơn vị đăng ký phát biểu thay đơn vị (Q-HKG-110)', PRE.concat([PRE_DV]), TD('DBP_51') + DV,
    CHAY('DBP_51', DV).concat(['Xác định đại diện đơn vị «Phòng Công nghệ thông tin» (Q-HKG-110 chưa chốt ai là đại diện) → đăng nhập đại diện → vào phòng → đăng ký phát biểu thay đơn vị `' + ND('DBP_51') + '`']),
    { 6: GHI('Q-HKG-110', 'ai là đại diện đơn vị và đăng ký phát biểu thay đơn vị') + '; ' + SC3_CHAY }, 'Business rule'),

  k('HKG_DBP_52', 'Đăng ký phát biểu 2 lần liên tiếp (ghi nhận)', PRE, TD('DBP_52'),
    CX('DBP_52', ['thanh_vien']).concat([VAO('thanh_vien', 'DBP_52') + ' → nhập nội dung phát biểu `' + ND('DBP_52', 'lan-1') + '` → gửi', 'thanh_vien: nhập nội dung phát biểu `' + ND('DBP_52', 'lan-2') + '` → gửi (đăng ký lần 2 liên tiếp)']),
    { 8: 'Ghi nhận hệ cho đăng ký 2 lần hay chặn; chép thực tế; ' + SAN + '; ' + SC3_CHAY }, 'Boundary'),

  // ───────── UC-06 Duyệt · từ chối · kết thúc phát biểu ─────────
  k('HKG_DBP_53', 'chu_tri Duyệt đăng ký → người đó Đang phát biểu, mọi người thấy', PRE, TD('DBP_53'),
    CX('DBP_53', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_53') + ' → nhập nội dung phát biểu `' + ND('DBP_53') + '` → gửi', 'Ở trình duyệt chu_tri: «Danh sách đăng ký» → Duyệt (tích xanh) đăng ký của thanh_vien', 'Ở cửa sổ thanh_vien: Làm mới panel Diễn biến', VAOW('ho_tro', 'DBP_53') + ' → Làm mới panel Diễn biến']),
    { 8: 'thanh_vien «Đang phát biểu»; diễn biến [Đang phát biểu]; nút đổi thành «Kết thúc phát biểu» (TPTD_87 · DBPH_90)', 9: 'thanh_vien thấy diễn biến [Đang phát biểu] của chính mình', 10: 'ho_tro cũng thấy diễn biến [Đang phát biểu] của «QA-AUTOTEST Thành viên» (DBPH_90 — hiển thị cho tất cả); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_54', 'Duyệt thêm khi đang có người phát biểu (ghi nhận)', PRE, TD('DBP_54'),
    CX('DBP_54', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_54') + ' → đăng ký phát biểu `' + ND('DBP_54', 'tv') + '`', VAOW('ho_tro', 'DBP_54') + ' → đăng ký phát biểu `' + ND('DBP_54', 'ht') + '`', 'chu_tri Duyệt đăng ký thanh_vien', 'chu_tri Duyệt đăng ký ho_tro (khi thanh_vien đang phát biểu)']),
    { 10: 'Ghi nhận cả thanh_vien và ho_tro cùng «Đang phát biểu» (TPTD_88); ' + SAN + '; ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_55', 'Duyệt 1 trong 2 đăng ký → người còn lại vẫn trong danh sách', PRE, TD('DBP_55'),
    CX('DBP_55', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_55') + ' → đăng ký phát biểu `' + ND('DBP_55', 'tv') + '`', VAOW('ho_tro', 'DBP_55') + ' → đăng ký phát biểu `' + ND('DBP_55', 'ht') + '`', 'chu_tri Duyệt đăng ký thanh_vien', 'chu_tri đọc «Danh sách đăng ký»']),
    { 10: 'ho_tro vẫn trong danh sách, dòng của ho_tro còn nút Duyệt + Từ chối (DBPH_91); ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_56', 'chu_tri Từ chối + lý do → mất khỏi danh sách; chữ [Từ chối]/lý do bôi đỏ; diễn biến chỉ hiện người liên quan', PRE, TD('DBP_56', TD_NDTL),
    CX('DBP_56', ['thanh_vien', 'thu_ky', 'nguoi_duyet_tl'], NDTL).concat([VAOTV('thanh_vien', 'DBP_56') + ' → đăng ký phát biểu `' + ND('DBP_56') + '`', 'chu_tri Từ chối đăng ký thanh_vien → nhập lý do `' + ND('DBP_56', 'ly-do') + '` → V', 'Đọc màn chu_tri: màu chữ nhãn/trạng thái [Từ chối] và lý do (Inspect color / ảnh)', 'Đọc màn thanh_vien (cửa sổ 2); ' + VAOW('thu_ky', 'DBP_56') + ' → đọc Diễn biến; ' + VAOW('nguoi_duyet_tl', 'DBP_56', 'thứ tư') + ' → đọc Diễn biến']),
    { 8: 'thanh_vien mất khỏi danh sách đăng ký; diễn biến [Từ chối] hiện ở màn chu_tri', 9: 'Chữ **[Từ chối]** / lý do từ chối **bôi đỏ** (hoặc style cảnh báo rõ), dễ phân biệt với nội dung phát biểu thường — không đỏ / cùng style chữ phát biểu → Failed (L-129/#8541)', 10: 'thanh_vien và thu_ky thấy diễn biến [Từ chối] kèm lý do `' + ND('DBP_56', 'ly-do') + '`; nguoi_duyet_tl KHÔNG thấy (TPTD_89 · DBPH_93); ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_57', 'Từ chối đăng ký rồi X → vẫn còn nút Duyệt/Từ chối', PRE, TD('DBP_57'),
    CX('DBP_57', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_57') + ' → đăng ký phát biểu `' + ND('DBP_57') + '`', 'chu_tri Từ chối đăng ký thanh_vien → popup lý do → X']),
    { 8: 'Vẫn còn 2 nút Duyệt / Từ chối với đăng ký của thanh_vien (DBPH_95); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_58', 'Từ chối đăng ký để trống lý do → chặn, báo bắt buộc', PRE, TD('DBP_58'),
    CX('DBP_58', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_58') + ' → đăng ký phát biểu `' + ND('DBP_58') + '`', 'chu_tri Từ chối đăng ký thanh_vien → để trống lý do → V']),
    { 8: 'Chặn + báo lý do bắt buộc (D-98 / Q-HKG-114 / L-114/#8516). Cho qua → Failed. Áp mọi form lý do bắt buộc, không hỏi lại; ' + SC3_CHAY }, 'Business rule'),

  k('HKG_DBP_59', 'Lý do từ chối phát biểu thẻ HTML → dạng text', PRE, TD('DBP_59') + ' · lý do `<b>Test</b>` (thăm dò K-02)',
    CX('DBP_59', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_59') + ' → đăng ký phát biểu `' + ND('DBP_59') + '`', 'chu_tri Từ chối đăng ký thanh_vien → lý do `<b>Test</b> ' + ND('DBP_59', 'ly-do') + '` → V']),
    { 8: 'Lý do hiển thị literal `<b>Test</b>`, không thực thi (DBPH_52); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_60', 'Lý do từ chối phát biểu khoảng trắng đầu/cuối → trim', PRE.concat([PRE_NET]), TD('DBP_60'),
    CX('DBP_60', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_60') + ' → đăng ký phát biểu `' + ND('DBP_60') + '`', 'chu_tri Từ chối đăng ký thanh_vien → lý do `  ' + ND('DBP_60', 'ly-do') + '  ` → V']),
    { 8: 'Response request từ chối có lý do = `' + ND('DBP_60', 'ly-do') + '`, không có dấu cách đầu/cuối (DBPH_53). Không tìm thấy request chứa nội dung → riêng vế trim Blocked; ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_61', 'Từ chối đăng ký với lý do dài → người ra khỏi danh sách, bộ đếm giảm', PRE, TD('DBP_61') + ' · ' + C5000,
    CX('DBP_61', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_61') + ' → đăng ký phát biểu `' + ND('DBP_61') + '`', 'chu_tri đọc số đăng ký → Từ chối thanh_vien → dán ' + C5000 + ' vào ô lý do → V → đọc lại số đăng ký']),
    { 8: 'Từ chối có hiệu lực: thanh_vien hết trong danh sách đăng ký; bộ đếm giảm ≥1 (D-98 / L-115/#8517). Số đăng ký không đổi → Failed. Độ dài lý do: chép số đo, không chấm ngưỡng (Q-HKG-117); ' + SC3_CHAY }, 'Boundary'),

  k('HKG_DBP_62', 'Kết thúc phát biểu → diễn biến chuyển kết thúc, mất khỏi danh sách', PRE, TD('DBP_62'),
    CX('DBP_62', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_62') + ' → đăng ký phát biểu `' + ND('DBP_62') + '`', 'chu_tri Duyệt đăng ký thanh_vien', 'chu_tri bấm «Kết thúc phát biểu» với thanh_vien', 'Ở cửa sổ thanh_vien: Làm mới panel Diễn biến']),
    { 9: 'Danh sách đăng ký phát biểu của chu_tri không còn dòng «QA-AUTOTEST Thành viên»; diễn biến [Đang phát biểu] của thanh_vien chuyển sang trạng thái kết thúc phát biểu (chép nhãn nguyên văn) (TPTD_90)', 10: 'Màn thanh_vien không còn nhãn/trạng thái «Đang phát biểu»; ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_63', 'Người đã kết thúc phát biểu đăng ký lại được (TPTD_90)', PRE, TD('DBP_63'),
    CX('DBP_63', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_63') + ' → đăng ký phát biểu `' + ND('DBP_63', 'lan-1') + '`', 'chu_tri Duyệt → «Kết thúc phát biểu» với thanh_vien', 'Ở cửa sổ thanh_vien: đăng ký phát biểu lại `' + ND('DBP_63', 'lan-2') + '`; ở trình duyệt chu_tri Làm mới «Danh sách đăng ký phát biểu»']),
    { 9: 'thanh_vien gửi được đăng ký lần 2; chu_tri Làm mới thấy dòng mới với nội dung `' + ND('DBP_63', 'lan-2') + '` và nút Duyệt/Từ chối (TPTD_90); ' + SAN + '; ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_64', 'Đơn vị đăng ký được duyệt → đại diện/được ủy quyền phát biểu (Q-HKG-110)', PRE.concat([PRE_DV]), TD('DBP_64') + DV,
    CHAY('DBP_64', DV).concat(['Đại diện/được ủy quyền đơn vị «Phòng Công nghệ thông tin» đăng ký phát biểu thay đơn vị (Q-HKG-110 chưa chốt đại diện) → chu_tri Duyệt']),
    { 6: GHI('Q-HKG-110', 'đơn vị đăng ký được duyệt → ai (đại diện/được ủy quyền) phát biểu') + '; ' + SC3_CHAY }, 'Business rule'),

  // ───────── UC-07 Chỉ định phát biểu ─────────
  k('HKG_DBP_65', 'Chỉ định phát biểu từ diễn biến @QA-AUTOTEST Thành viên', PRE.concat([PRE_CHIDINH]), TD('DBP_65'),
    CX('DBP_65', ['thanh_vien']).concat(['chu_tri: ở khu nhập diễn biến bấm (+) → «Chỉ định phát biểu» → ' + TAG('QA-AUTOTEST Th', 'QA-AUTOTEST Thành viên') + ' → gõ ` ' + ND('DBP_65') + '` → Gửi', VAOTV('thanh_vien', 'DBP_65') + ' → More trên diễn biến chỉ định → Chỉnh sửa → thêm ` tv-sua` → V']),
    { 7: 'Diễn biến chỉ định hiện trên danh sách (DBPH_86)', 8: 'thanh_vien sửa được, nội dung kết thúc bằng `tv-sua` (DBPH_86); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_66', 'Chỉ định phát biểu cho đơn vị @Phòng Công nghệ thông tin', PRE.concat([PRE_CHIDINH]), TD('DBP_66') + DV,
    CX('DBP_66', ['thanh_vien'], DV).concat(['chu_tri: (+) → «Chỉ định phát biểu» → `@Phòng Công nghệ thông tin phát biểu` → Gửi', VAOTV('thanh_vien', 'DBP_66') + ' (thuộc «Phòng Công nghệ thông tin» — D-22) → More trên diễn biến chỉ định đơn vị → Chỉnh sửa → thêm ` tv-sua` → V']),
    { 7: 'Diễn biến chỉ định đơn vị «Phòng Công nghệ thông tin» hiện trên danh sách (DBPH_87)', 8: 'Thành viên đơn vị sửa được, nội dung kết thúc bằng `tv-sua` (DBPH_87); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_67', 'Chỉ định phát biểu từ danh sách người Đã điểm danh', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_67'),
    CX('DBP_67', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_67') + ' → tự điểm danh (nút Điểm danh) → «Đã điểm danh»', 'chu_tri: panel Thành phần → chọn thanh_vien (Đã điểm danh) → nhập nội dung chỉ định `' + ND('DBP_67') + '` → icon tích xanh']),
    { 8: 'thanh_vien lên đầu Danh sách đăng ký phát biểu; diễn biến [Chỉ định phát biểu]; tự vào chế độ phát biểu, có nút «Kết thúc phát biểu» (TPTD_63); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_68', 'Chỉ định phát biểu khi đang có người phát biểu', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_68'),
    CX('DBP_68', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_68') + ' → tự điểm danh', VAOW('ho_tro', 'DBP_68') + ' → đăng ký phát biểu → chu_tri Duyệt (ho_tro Đang phát biểu)', 'chu_tri: chọn thanh_vien (Đã điểm danh) → nhập nội dung chỉ định `' + ND('DBP_68') + '` → tích xanh']),
    { 9: 'Chỉ định thành công kể cả khi ho_tro đang phát biểu: thanh_vien có diễn biến [Chỉ định phát biểu] (TPTD_64); ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_69', 'Chỉ định phát biểu bỏ trống nội dung', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_69'),
    CX('DBP_69', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_69') + ' → tự điểm danh', 'chu_tri: chọn thanh_vien (Đã điểm danh) → bỏ trống nội dung chỉ định → icon tích xanh']),
    { 8: 'Chỉ định thành công không nội dung: thanh_vien có diễn biến [Chỉ định phát biểu] (TPTD_65); ' + SC3_CHAY }, 'Boundary'),

  k('HKG_DBP_70', 'Chỉ định phát biểu rồi X → không chỉ định', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_70'),
    CX('DBP_70', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_70') + ' → tự điểm danh', 'chu_tri: chọn thanh_vien → nhập nội dung chỉ định `' + ND('DBP_70') + '` → icon X']),
    { 8: 'Không chỉ định, nội dung không lưu, thanh_vien không có trong Danh sách đăng ký (TPTD_66); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_71', 'Chỉ định phát biểu F5 giữa chừng → không chỉ định', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_71'),
    CX('DBP_71', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_71') + ' → tự điểm danh', 'chu_tri: chọn thanh_vien → nhập `' + ND('DBP_71') + '` → F5 trước khi bấm tích xanh']),
    { 8: 'Không chỉ định, nội dung không lưu, thanh_vien không có trong Danh sách đăng ký (TPTD_67); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_72', 'Không chỉ định phát biểu người Chưa điểm danh / Vắng mặt', PRE.concat([PRE_CHIDINH]), TD('DBP_72'),
    CX('DBP_72', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_72') + ' (KHÔNG điểm danh → trạng thái «Chưa điểm danh»)', 'chu_tri: panel Thành phần → thử chọn thanh_vien (Chưa điểm danh) để chỉ định phát biểu', VAOW('ho_tro', 'DBP_72') + ' → Báo vắng trong phòng (Q-HKG-113 b — không làm được → riêng vế này Blocked)', 'chu_tri thử chỉ định ho_tro']),
    { 8: 'Không chọn được / không có nút chỉ định với thanh_vien «Chưa điểm danh» (TPTD_68 / D-98 / L-119/#8521). Còn nút và chỉ định được → Failed', 10: 'Không chỉ định được người Vắng mặt (TPTD_68 / L-119/#8521); ' + SC3_CHAY }, 'Negative'),

  k('HKG_DBP_73', 'Nội dung chỉ định phát biểu toàn khoảng trắng → trim', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_73') + ' · nội dung chỉ định = 5 dấu cách (dữ liệu thăm dò K-02)',
    CX('DBP_73', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_73') + ' → tự điểm danh', 'chu_tri: chọn thanh_vien (Đã điểm danh) → nhập 5 dấu cách vào nội dung chỉ định → tích xanh']),
    { 8: 'Trim, vẫn chỉ định không nội dung: thanh_vien có diễn biến [Chỉ định phát biểu] (TPTD_10); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_74', 'Nội dung chỉ định phát biểu thẻ HTML → dạng text', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_74') + ' · nội dung chỉ định `<b>Test</b>` (thăm dò K-02)',
    CX('DBP_74', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_74') + ' → tự điểm danh', 'chu_tri: chọn thanh_vien (Đã điểm danh) → nhập `<b>Test</b>` vào nội dung chỉ định → tích xanh']),
    { 8: 'Nội dung chỉ định hiển thị literal `<b>Test</b>`, không in đậm, không thực thi (TPTD_15); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_75', 'Nội dung chỉ định phát biểu 5.000 ký tự (Q-HKG-117)', PRE.concat([PRE_CHIDINH, PRE_DIEMDANH]), TD('DBP_75') + ' · ' + C5000,
    CX('DBP_75', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_75') + ' → tự điểm danh', 'chu_tri: chọn thanh_vien (Đã điểm danh) → dán ' + C5000 + ' vào nội dung chỉ định → tích xanh']),
    { 8: GHI('Q-HKG-117', 'độ dài tối đa nội dung chỉ định phát biểu') + ' (ghi nhận lưu đủ / cắt / báo lỗi, chép số ký tự thực tế); ' + SC3_CHAY }, 'Boundary'),

  // ───────── UC-08 An toàn thông tin & đồng thời ─────────
  k('HKG_DBP_76', '[security] Stored XSS ở diễn biến → không thực thi ở màn thanh_vien', [LANE_SEC].concat(PRE), TD('DBP_76') + ' · payload `' + XSS + '` (thăm dò K-02, R-19)',
    CX('DBP_76', ['thanh_vien']).concat(['chu_tri: mở DevTools Console (Preserve log) ở màn chu_tri TRƯỚC khi Gửi (R-17) → mở panel Diễn biến → nhập `' + XSS + ' ' + ND('DBP_76') + '` → Gửi', 'Ở cửa sổ thứ hai: mở DevTools → tab Console (bật Preserve log) TRƯỚC (R-17) → đăng nhập `thanh_vien` → ' + THE('DBP_76') + ' → «Tham gia phiên họp» → mở panel Diễn biến', 'Đọc tiêu đề tab trình duyệt thứ hai và Console']),
    { 7: 'Diễn biến hiện trên màn chu_tri dạng literal `<img src=x onerror=…>`, tiêu đề tab chu_tri KHÔNG đổi thành «XSS»', 8: 'Ở màn thanh_vien, payload hiển thị literal `' + XSS + '`', 9: 'document.title KHÔNG đổi thành «XSS», Console không có log/thực thi onerror (R-19); ' + SAN + '; ' + SC3_CHAY }, 'Error handling'),

  k('HKG_DBP_77', '[security] Stored XSS ở nội dung phát biểu → không thực thi ở màn chu_tri', [LANE_SEC].concat(PRE), TD('DBP_77') + ' · payload `' + XSS + '` (thăm dò K-02, R-19)',
    CX('DBP_77', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_77') + ' → ô «Nhập nội dung phát biểu…» nhập `' + XSS + ' ' + ND('DBP_77') + '` → gửi', 'Ở trình duyệt chu_tri: mở DevTools Console (Preserve log) TRƯỚC (R-17) → mở panel Diễn biến / Danh sách đăng ký → Làm mới', 'Đọc tiêu đề tab và Console ở màn chu_tri']),
    { 8: 'Ở màn chu_tri, payload hiển thị literal `' + XSS + '`', 9: 'document.title KHÔNG đổi thành «XSS», Console không thực thi onerror (R-19); ' + SAN + '; ' + SC3_CHAY }, 'Error handling'),

  k('HKG_DBP_78', '[security] thanh_vien gọi API duyệt phát biểu → bị từ chối', [LANE_SEC].concat(PRE), TD('DBP_78') + ' · mẫu request duyệt lấy từ bản ghi QA-AUTOTEST của chính case (R-42)',
    CX('DBP_78', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_78') + ' → đăng ký phát biểu `' + ND('DBP_78', 'dk-tv') + '`', VAOW('ho_tro', 'DBP_78') + ' → đăng ký phát biểu `' + ND('DBP_78', 'dk-mau') + '` (bản ghi QA-AUTOTEST để lấy mẫu request duyệt)', 'Ở trình duyệt chu_tri: bật Network (tick Preserve log) TRƯỚC (R-17) → Duyệt đăng ký của ho_tro → Copy as cURL request duyệt; từ response danh sách đăng ký (màn chu_tri) chép id đăng ký `' + ND('DBP_78', 'dk-tv') + '`', 'Sửa cURL: gửi bằng cookie `thanh_vien` (giữ token), đổi id đăng ký sang của thanh_vien; trước khi gửi mở lại bản ghi xác nhận tiêu đề phiên bắt đầu `QA-AUTOTEST DBP_78 <RUN_ID>` (không phải → dừng, R-33) → gửi', 'Đọc mã phản hồi; nếu 2xx: hoàn nguyên bằng nút «Kết thúc phát biểu» trên UI chu_tri, chụp ảnh (R-60)']),
    { 10: 'Request trả mã 4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx', 11: '2xx → thanh_vien được duyệt trái quyền → Failed + hoàn nguyên; 4xx → thanh_vien vẫn chỉ «Đã đăng ký»; ' + SC3_CHAY }, 'Permission'),

  k('HKG_DBP_79', '[security] thanh_vien gọi API xóa diễn biến của chu_tri → bị từ chối', [LANE_SEC].concat(PRE), TD('DBP_79') + ' · mẫu request xóa lấy từ diễn biến QA-AUTOTEST của chính case (R-42)',
    CX('DBP_79', ['thanh_vien']).concat(['chu_tri: thêm diễn biến `' + ND('DBP_79', 'giu') + '` (mục tiêu, giữ lại)', 'chu_tri: thêm diễn biến `' + ND('DBP_79', 'mau') + '` (để lấy mẫu request xóa)', 'Ở trình duyệt chu_tri: bật Network (Preserve log) TRƯỚC (R-17) → More trên diễn biến «mau» → Xóa → xác nhận → Copy as cURL request xóa', 'Ở cửa sổ ẩn danh đăng nhập `thanh_vien` → ' + THE('DBP_79') + ' → «Tham gia phiên họp» → mở Network (Preserve log) → Làm mới panel Diễn biến → chép cookie/token từ một request của thanh_vien (Copy as cURL); từ response danh sách diễn biến chép id của «' + ND('DBP_79', 'giu') + '»', 'Sửa cURL: gửi bằng cookie `thanh_vien`, đổi id sang diễn biến «giu» của chu_tri; trước khi gửi xác nhận tiêu đề phiên `QA-AUTOTEST DBP_79 <RUN_ID>` (R-33) → gửi', 'chu_tri Làm mới panel Diễn biến, đọc diễn biến «giu»']),
    { 11: 'Request trả mã 4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx', 12: 'Diễn biến «giu» của chu_tri còn nguyên; 2xx/«giu» bị xóa → Failed (diễn biến mất theo phiên nên vẫn dọn); ' + SC3_CHAY }, 'Permission'),

  k('HKG_DBP_80', 'chu_tri và thu_ky cùng duyệt một đăng ký → nhất quán, không 5xx', PRE, TD('DBP_80'),
    CX('DBP_80', ['thanh_vien', 'thu_ky']).concat([VAOTV('thanh_vien', 'DBP_80') + ' → đăng ký phát biểu `' + ND('DBP_80') + '`', 'Ở trình duyệt chu_tri mở «Danh sách đăng ký»; ' + VAOW('thu_ky', 'DBP_80') + ' → mở «Danh sách đăng ký»', 'chu_tri và thu_ky cùng bấm Duyệt đăng ký của thanh_vien gần như đồng thời (2 trình duyệt)', 'Làm mới cả hai màn, đọc trạng thái thanh_vien và diễn biến']),
    { 9: 'Không 5xx, không trắng trang', 10: 'thanh_vien «Đang phát biểu» một lần, không nhân đôi diễn biến [Đang phát biểu]; kết quả nhất quán hai màn; ' + SAN + '; ' + SC3_CHAY }, 'Combination'),

  k('HKG_DBP_81', 'chu_tri xóa diễn biến trong khi thu_ky đang sửa diễn biến đó → thu_ky phải được báo tải lại', PRE.concat(['- Đã chạy HKG_DBP_87 và PASS (thu_ky sửa được diễn biến của mình). thu_ky không có «Chỉnh sửa» trên diễn biến của chu_tri (HKG_DBP_89) → case này Blocked, không Failed']), TD('DBP_81'),
    CX('DBP_81', ['thu_ky']).concat(['chu_tri: thêm diễn biến `' + ND('DBP_81') + '`', VAOW('thu_ky', 'DBP_81', 'thứ hai') + ' → More trên diễn biến đó → Chỉnh sửa → đổi nội dung (chưa Gửi)', 'Ở trình duyệt chu_tri: More trên diễn biến đó → Xóa → xác nhận', 'Ở cửa sổ thu_ky: bấm Gửi để lưu bản sửa']),
    { 9: 'Diễn biến bị xóa ở màn chu_tri, không 5xx', 10: 'thu_ky không lưu được: toast/báo cần tải lại trang (D-98 / D-86·D-89 hai tab — nguyên tắc: phiên/tab sau thao tác trên bản ghi đã đổi phải báo reload). Chỉ «Rejected» không hướng dẫn reload → Failed; không 5xx; ' + SAN + '; ' + SC3_CHAY }, 'Combination'),

  // ───────── UC-09 Bổ sung sau review Jordan W3 ─────────
  k('HKG_DBP_82', 'Diễn biến hệ thống khi Bắt đầu / Kết thúc phiên', PRE, TD('DBP_82'),
    CHAY('DBP_82').concat(['Mở panel Diễn biến, đọc diễn biến đầu tiên', 'chu_tri: panel Quản trị → «Kết thúc phiên họp»', 'Mở lại phòng / panel Diễn biến (nếu UI còn cho xem)']),
    { 6: 'Có diễn biến hệ thống: tên người thêm «QA-AUTOTEST Chủ trì», chữ «Bắt đầu phiên họp …» kèm tiêu đề `QA-AUTOTEST DBP_82 <RUN_ID>` (chép nguyên văn), giờ ≈ lúc bấm Bắt đầu; More không có Chỉnh sửa / Xóa (DBPH_72)', 8: 'Có diễn biến «Kết thúc phiên họp …» (DBPH_73); không mở lại được → riêng vế này Blocked. Không sinh diễn biến → [Spec UI cũ] ghi «Spec mismatch», không tự kết luận bug (blueprint §1); ' + SC3_CHAY + ' (phiên Hoàn thành, Q-HKG-106)' }, 'Business rule'),

  k('HKG_DBP_83', 'Diễn biến hệ thống khi Bắt đầu / Kết thúc nội dung ND1', PRE, TD('DBP_83') + ' · nội dung phiên ND1 QA, ND2 QA',
    CHAY('DBP_83', ND2_NAY).concat(['chu_tri bấm «Bắt đầu nội dung» với `ND1 QA`', 'Đọc panel Diễn biến', 'chu_tri bấm «Kết thúc nội dung» với `ND1 QA`', 'Đọc panel Diễn biến']),
    { 7: 'Thêm diễn biến «Bắt đầu nội dung ND1 QA», xếp dưới diễn biến bắt đầu phiên (cũ trước, mới sau) (DBPH_72)', 9: 'Thêm diễn biến «Kết thúc nội dung ND1 QA» (DBPH_73). Không sinh diễn biến → [Spec UI cũ] ghi «Spec mismatch», không tự kết luận bug (blueprint §1); ' + SC3_CHAY }, 'Business rule'),

  k('HKG_DBP_84', 'Diễn biến còn đủ sau F5 và sau khi rời phòng vào lại', PRE, TD('DBP_84'),
    CHAY('DBP_84').concat([DB(ND('DBP_84', 'dien-bien-1')), DB(ND('DBP_84', 'dien-bien-2')), 'Nhấn F5, mở lại panel Diễn biến', 'Rời phòng họp (về Trang chủ) → ' + THE('DBP_84') + ' → «Tham gia phiên họp» → mở panel Diễn biến']),
    { 8: '2 diễn biến `dien-bien-1`, `dien-bien-2` còn đủ, đúng thứ tự (cũ trước, mới sau) (DBPH_67)', 9: '2 diễn biến vẫn còn đủ, đúng thứ tự; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_85', 'Phiên Hoàn thành: diễn biến chỉ đọc — không thêm được', PRE, TD('DBP_85'),
    CX('DBP_85', ['thanh_vien']).concat([DB(ND('DBP_85', 'truoc-kt')), 'chu_tri: panel Quản trị → «Kết thúc phiên họp»', 'Mở lại phòng / panel Diễn biến (nếu UI còn cho xem), đọc danh sách và ô thêm diễn biến; còn ô thì nhập `' + ND('DBP_85', 'sau-kt') + '` → Gửi', VAOTV('thanh_vien', 'DBP_85') + ' (nếu còn vào được) → ô «Nhập nội dung phát biểu…» nhập `' + ND('DBP_85', 'sau-kt-dk') + '` → gửi']),
    { 9: 'Chỉ đọc (D-33 R-21 / D-98 / L-116/#8518): còn xem `truoc-kt`; không còn ô thêm / thêm không lưu được. Thêm được → Failed', 10: 'Không đăng ký phát biểu được sau Hoàn thành; đăng ký được → Failed; ' + SC3_CHAY + ' (phiên Hoàn thành, Q-HKG-106)' }, 'Boundary'),

  k('HKG_DBP_86', 'thu_ky thêm diễn biến → hiện tên thư ký, nội dung, giờ', PRE, TD('DBP_86'),
    CX('DBP_86', ['thu_ky']).concat([VAO('thu_ky', 'DBP_86'), DB(ND('DBP_86', 'tk'))]),
    { 8: 'Diễn biến hiện tên «QA-AUTOTEST Thư ký», nội dung «' + ND('DBP_86', 'tk') + '», giờ gửi (DBPH_2, DBPH_67); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_87', 'thu_ky sửa diễn biến của chính mình', PRE, TD('DBP_87'),
    CX('DBP_87', ['thu_ky']).concat([VAO('thu_ky', 'DBP_87'), DB(ND('DBP_87', 'cu')), 'More trên diễn biến «' + ND('DBP_87', 'cu') + '» → Chỉnh sửa → đổi nội dung thành `' + ND('DBP_87', 'moi') + '` → Gửi']),
    { 9: 'Diễn biến hiển thị nội dung mới «' + ND('DBP_87', 'moi') + '», tên người thêm «QA-AUTOTEST Thư ký» (DBPH_2, DBPH_76); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_88', 'thu_ky xóa diễn biến của chính mình', PRE, TD('DBP_88'),
    CX('DBP_88', ['thu_ky']).concat([VAO('thu_ky', 'DBP_88'), DB(ND('DBP_88')), 'More trên diễn biến vừa thêm → Xóa → đọc popup → Xóa (xác nhận)']),
    { 9: 'Hiện popup xác nhận xóa; sau Xóa, diễn biến `' + ND('DBP_88') + '` mất khỏi danh sách (DBPH_2, DBPH_83); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_89', 'thu_ky trên diễn biến (timeline) của chu_tri: không có Sửa/Xóa', PRE, TD('DBP_89'),
    CX('DBP_89', ['thu_ky']).concat([DB(ND('DBP_89', 'cua-chu-tri')), VAO('thu_ky', 'DBP_89'), 'More trên diễn biến «' + ND('DBP_89', 'cua-chu-tri') + '» của chu_tri → đọc menu', 'Nếu có «Chỉnh sửa»: bấm → thêm ` tk-sua` → Gửi', 'Nếu có «Xóa»: bấm → xác nhận']),
    { 9: 'Đây là quyền trên dòng diễn biến trong panel Diễn biến (timeline trong phòng), không phải Database. Đã đo: thu_ky không thấy menu Sửa/Xóa (D-98). Có Sửa/Xóa và dùng được → Failed (Q-HKG-127 / D-36 R-31)', 11: 'Nếu có nút mà thao tác bị chặn: chép toast; ' + SC3_CHAY }, 'Permission'),

  k('HKG_DBP_90', 'Tìm diễn biến theo tên người tham dự `Thành viên`', PRE, TD('DBP_90'),
    CX('DBP_90', ['thanh_vien']).concat([DB(ND('DBP_90', 'cua-chu-tri')), VAOTV('thanh_vien', 'DBP_90') + ' → ô «Nhập nội dung phát biểu…» nhập `' + ND('DBP_90', 'cua-tv') + '` → gửi', 'Ở trình duyệt chu_tri: Làm mới panel Diễn biến → ô Tìm nhập `Thành viên` → Enter']),
    { 9: 'Hiện diễn biến của «QA-AUTOTEST Thành viên» (`cua-tv`), ẩn diễn biến `cua-chu-tri`; không lọc theo tên → chép thực tế, Failed theo DBPH_64; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_91', 'Nội dung chỉ định phát biểu từ diễn biến toàn khoảng trắng → nút Gửi khóa', PRE.concat([PRE_CHIDINH]), TD('DBP_91') + ' · nội dung = 5 dấu cách (dữ liệu thăm dò K-02)',
    CHAY('DBP_91').concat(['chu_tri: ở khu nhập diễn biến bấm (+) → «Chỉ định phát biểu» → nhập 5 dấu cách → đọc nút Gửi']),
    { 6: 'Nút Gửi disable, không gửi được (DBPH_26); ' + SC3_CHAY }, 'Validation'),

  k('HKG_DBP_92', 'Chỉ định trùng người đang được chỉ định', PRE.concat([PRE_CHIDINH]), TD('DBP_92'),
    CHAY('DBP_92').concat(['chu_tri: ở khu nhập diễn biến bấm (+) → «Chỉ định phát biểu» → ' + TAG('QA-AUTOTEST Th', 'QA-AUTOTEST Thành viên') + ' → gõ ` ' + ND('DBP_92', 'lan-1') + '` → Gửi', 'Lặp lại: (+) → «Chỉ định phát biểu» → ' + TAG('QA-AUTOTEST Th', 'QA-AUTOTEST Thành viên') + ' → gõ ` ' + ND('DBP_92', 'lan-2') + '` → Gửi', 'Đọc panel Diễn biến']),
    { 8: 'Cả hai diễn biến chỉ định `lan-1`, `lan-2` được tạo (DBPH_34); ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_93', 'thu_ky Duyệt / Từ chối đăng ký phát biểu', PRE, TD('DBP_93'),
    CX('DBP_93', ['thanh_vien', 'ho_tro', 'thu_ky']).concat([VAOTV('thanh_vien', 'DBP_93') + ' → đăng ký phát biểu `' + ND('DBP_93', 'tv') + '`', VAOW('ho_tro', 'DBP_93') + ' → đăng ký phát biểu `' + ND('DBP_93', 'ht') + '`', 'Ở trình duyệt chính: ' + VAO('thu_ky', 'DBP_93') + ' → «Danh sách đăng ký phát biểu» → Làm mới', 'thu_ky Duyệt (tích xanh) đăng ký của thanh_vien', 'thu_ky Từ chối đăng ký của ho_tro → lý do `' + ND('DBP_93', 'ly-do') + '` → V']),
    { 9: 'thu_ky thấy 2 dòng «QA-AUTOTEST Thành viên», «QA-AUTOTEST Hỗ trợ», mỗi dòng có Duyệt + Từ chối (DBPH_2)', 10: 'thanh_vien «Đang phát biểu»; diễn biến [Đang phát biểu] (TPTD_87)', 11: 'ho_tro mất khỏi danh sách đăng ký; diễn biến [Từ chối] kèm lý do `' + ND('DBP_93', 'ly-do') + '` (TPTD_89); ' + SC3_CHAY }, 'Happy path'),

  k('HKG_DBP_94', 'Người bị từ chối đăng ký lại — ghi nhận', PRE, TD('DBP_94'),
    CX('DBP_94', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_94') + ' → đăng ký phát biểu `' + ND('DBP_94', 'lan-1') + '`', 'chu_tri Từ chối đăng ký thanh_vien → lý do `' + ND('DBP_94', 'ly-do') + '` → V', 'Ở cửa sổ thanh_vien: đăng ký phát biểu `' + ND('DBP_94', 'lan-2') + '`; ở trình duyệt chu_tri Làm mới «Danh sách đăng ký phát biểu»']),
    { 8: 'thanh_vien mất khỏi danh sách đăng ký (TPTD_89)', 9: '[ASSUMPTION — error guessing] Ghi nhận được/không đăng ký lại, chép thực tế; ' + SAN + '; ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_95', 'Duyệt dòng đăng ký đã bị hủy (tab cũ) → không vào Đang phát biểu', PRE, TD('DBP_95'),
    CX('DBP_95', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_95') + ' → đăng ký phát biểu `' + ND('DBP_95') + '`', 'Ở trình duyệt chu_tri: mở «Danh sách đăng ký phát biểu» → Làm mới', 'Ở cửa sổ thanh_vien: bấm «Hủy phát biểu»', 'Ở trình duyệt chu_tri (KHÔNG làm mới): bấm Duyệt trên dòng cũ của thanh_vien', 'Làm mới cả hai màn, đọc trạng thái thanh_vien và diễn biến']),
    { 8: 'chu_tri thấy dòng «QA-AUTOTEST Thành viên» có Duyệt + Từ chối', 11: 'thanh_vien không vào «Đang phát biểu», không sinh diễn biến [Đang phát biểu]; ' + SAN + '; ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_96', 'Hủy đăng ký khi đang phát biểu — ghi nhận', PRE, TD('DBP_96'),
    CX('DBP_96', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_96') + ' → đăng ký phát biểu `' + ND('DBP_96') + '`', 'chu_tri Duyệt đăng ký thanh_vien', 'Ở cửa sổ thanh_vien: đọc khu phát biểu; nếu còn nút «Hủy phát biểu» → bấm', 'Làm mới cả hai màn, đọc trạng thái thanh_vien và diễn biến']),
    { 8: 'thanh_vien «Đang phát biểu» (TPTD_87)', 10: '[ASSUMPTION — error guessing] Ghi nhận nút «Hủy phát biểu» còn/không và trạng thái sau đó, chép thực tế; ' + SAN + '; ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_97', 'Từ chối dòng đã được duyệt — ghi nhận', PRE, TD('DBP_97'),
    CX('DBP_97', ['thanh_vien', 'thu_ky']).concat([VAOTV('thanh_vien', 'DBP_97') + ' → đăng ký phát biểu `' + ND('DBP_97') + '`', 'Ở trình duyệt chu_tri: mở «Danh sách đăng ký phát biểu» → Làm mới', VAOW('thu_ky', 'DBP_97') + ' → «Danh sách đăng ký phát biểu» → Làm mới → Duyệt đăng ký của thanh_vien', 'Ở trình duyệt chu_tri (KHÔNG làm mới): Từ chối dòng của thanh_vien → lý do `' + ND('DBP_97', 'ly-do') + '` → V', 'Làm mới cả ba màn, đọc trạng thái thanh_vien và diễn biến']),
    { 9: 'thanh_vien «Đang phát biểu» (TPTD_87)', 11: '[ASSUMPTION — error guessing] Ghi nhận trạng thái sau khi Từ chối dòng đã duyệt (giữ «Đang phát biểu» hay chuyển Từ chối), chép thực tế; ' + SAN + '; ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_98', 'Từ chối 1 trong 2 đăng ký → người còn lại vẫn có Duyệt / Từ chối', PRE, TD('DBP_98'),
    CX('DBP_98', ['thanh_vien', 'ho_tro']).concat([VAOTV('thanh_vien', 'DBP_98') + ' → đăng ký phát biểu `' + ND('DBP_98', 'tv') + '`', VAOW('ho_tro', 'DBP_98') + ' → đăng ký phát biểu `' + ND('DBP_98', 'ht') + '`', 'Ở trình duyệt chu_tri: «Danh sách đăng ký phát biểu» → Làm mới', 'chu_tri Từ chối đăng ký thanh_vien → lý do `' + ND('DBP_98', 'ly-do') + '` → V', 'chu_tri đọc «Danh sách đăng ký phát biểu»']),
    { 9: 'Danh sách có 2 dòng «QA-AUTOTEST Thành viên», «QA-AUTOTEST Hỗ trợ»', 11: 'ho_tro vẫn trong danh sách với Duyệt + Từ chối (DBPH_94 · DBPH_91); ' + SC3_CHAY }, 'State transition'),

  k('HKG_DBP_99', 'chu_tri sửa nội dung đăng ký của thanh_vien', PRE, TD('DBP_99'),
    CX('DBP_99', ['thanh_vien']).concat([VAOTV('thanh_vien', 'DBP_99') + ' → đăng ký phát biểu `' + ND('DBP_99', 'cu') + '`', 'Ở trình duyệt chu_tri: Làm mới panel Diễn biến → More trên diễn biến đăng ký của thanh_vien → Chỉnh sửa → đổi thành `' + ND('DBP_99', 'ct-sua') + '` → Gửi', 'Ở cửa sổ thanh_vien: Làm mới panel Diễn biến']),
    { 8: 'Nội dung mới `' + ND('DBP_99', 'ct-sua') + '` hiện ở màn chu_tri (DBPH_88)', 9: 'Nội dung mới cũng hiện ở màn thanh_vien; ' + SC3_CHAY }, 'Positive'),

  k('HKG_DBP_100', 'Khách mời đăng ký phát biểu — chưa có tài khoản', ['- [PENDING Q-HKG-01] Có tài khoản khách mời. Chưa có → case này Blocked'].concat(PRE), TD('DBP_100', ' · khách `QA-AUTOTEST DBP_100 <RUN_ID> KM` gắn tài khoản khách mời (alias chờ Q-HKG-01)'),
    CB_NAY('DBP_100', ', Khách mời = «QA-AUTOTEST DBP_100 <RUN_ID> KM»').flatMap((b, i) => (i === 0 ? [b, 'Ở «Khách mời» thêm khách `QA-AUTOTEST DBP_100 <RUN_ID> KM` (gắn tài khoản khách mời) → Lưu; quay lại Phiên họp'] : [b])).concat(['Trước Giờ bắt đầu (phiên còn Công bố): đăng xuất, đăng nhập tài khoản khách mời → ' + THE('DBP_100') + ' → «Xác nhận tham gia»', BATDAU('DBP_100'), 'Ở cửa sổ trình duyệt thứ hai (ẩn danh) đăng nhập tài khoản khách mời → ' + THE('DBP_100') + ' → «Tham gia phiên họp» → ô «Nhập nội dung phát biểu…» nhập `' + ND('DBP_100', 'khach') + '` → gửi', 'Ở trình duyệt chu_tri: «Danh sách đăng ký phát biểu» → Làm mới']),
    { 9: 'chu_tri thấy khách trong Danh sách đăng ký phát biểu với nội dung `' + ND('DBP_100', 'khach') + '` (DBPH_3, DBPH_88); ' + SC3_CHAY + '; rồi ở «Khách mời» xóa khách «QA-AUTOTEST <MÃ> <RUN_ID> KM» → tìm lại 0 dòng' }, 'Permission'),
];

// D-94: cập nhật gia tăng theo QA; cùng hành vi áp cùng quy tắc.
require('./qa-decisions-20261027').apply(module.exports);
