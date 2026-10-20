// Sheet «Kết luận» — phần A: HKG_KL_01…48 (UC-01 Quyền · UC-02 Giao diện · UC-03 Thêm · UC-04 Sửa · UC-05 Xóa · UC-06 Tìm kiếm)
// Blueprint wave 6 (Cổng 2 — QA ủy quyền, D-30) · nhãn theo khảo sát results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §4
// Mỗi case tự dựng phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` Công bố hôm nay, kết luận `QA-AUTOTEST <MÃ> <RUN_ID> <hậu tố>`; dọn sau case (R-38, D-01).
const { t, DN_ADMIN, GO, PRE_CB, NET, GHI, GN, SAN, SPEC_MM, CHUOI, L02, XN_TRUOC, BATDAU, THE, CB_NAY, ND2_NAY } = require('./_w6');
const {
  H, PH, P, TD, KL, DUNG, OK_CB, MO_TAB, VAO, OK_VAO, LUU_KL, MO_O, TAO, OK_TAO, SUA, XOA, TIM, CHON_ND, CT_KL,
  PRE_TAO, PRE_SUA, PRE_XOA, PRE_TV2, PRE_L02, DUNG_CHAY, VAO2, DON, DON_CHAY,
} = require('./kl-chung');

const S2 = (m) => [[DUNG(m), OK_CB(m)], [VAO('chu_tri', m), OK_VAO]];
const PT = P.concat([PRE_TAO]);
const PTN = PT.concat([NET]);
const T = (m, hau) => [TAO(KL(m, hau)), OK_TAO(KL(m, hau))];
const F5 = 'Nhấn F5 → ' + MO_TAB;
const DOC_TEXT = 'chuột phải dòng › Inspect (phần tử nội dung được chọn thành `$0`)';
const PRE_00 = '- [⊘0] Spec ghi «không giới hạn» (KL_23) — độ dài trong case là mẫu thăm dò, không phải ngưỡng; chỉ ghi số đo, không chấm tới khi Q-HKG-117 chốt (K-01)';
const VAO_TK2 = (m) => 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thu_ky` → ' + THE(m, H) + ' → «Xác nhận tham gia» → «Tham gia phiên họp» → ' + MO_TAB;
const TK_VAO = 'thu_ky vào phòng, tab «Kết luận» có dòng ' ;
const TK_L02 = '; thu_ky không vào được phòng khi phiên Công bố → Blocked (L-02), dừng case, vẫn dọn';

const CASES = [
  // ───────── UC-01 Quyền & lối vào tab Kết luận ─────────
  t('HKG_KL_01', 'chu_tri vào phòng phiên Công bố → panel Điều hành → tab «Kết luận»: đủ nút Lọc kết luận · Tạo văn bản kết luận · Tạo kết luận, hai select, ô tìm và ô «Nhập kết luận...»', P, TD('KL_01', ' (case không tạo kết luận)'),
    S2('KL_01').concat([
      ['Đọc thanh nút và các ô của tab «Kết luận»; ô nhập chưa hiện thì bấm «Tạo kết luận»', 'Có nút «Lọc kết luận», «Tạo văn bản kết luận», «Tạo kết luận»; select «Chọn biểu mẫu văn bản kết luận»; select «Nội dung: <tiêu đề phiên>»; ô «Tìm kiếm kết luận»; ô nhập placeholder «Nhập kết luận...» (Observed KS 2026-10-08; KL_1, KL_4)'],
      DON]), 'Happy path'),

  t('HKG_KL_02', 'thu_ky vào phòng phiên Công bố: tab «Kết luận» có Tạo kết luận · Tạo văn bản kết luận và tạo được 1 kết luận', PT, TD('KL_02', ' · kết luận ' + KL('KL_02', 'TK1')),
    [[DUNG('KL_02'), OK_CB('KL_02')],
      [VAO('thu_ky', 'KL_02'), 'Panel Điều hành có tab «Kết luận»' + TK_L02],
      ['Đọc thanh nút tab «Kết luận»', 'Có «Tạo kết luận», «Tạo văn bản kết luận» (KL_1, ma trận dòng 77)'],
      T('KL_02', 'TK1'),
      DON], 'Positive'),

  t('HKG_KL_03', 'thanh_vien trong phòng Đang diễn ra thấy kết luận chu_tri vừa tạo và ô tìm; không có Tạo kết luận · Tạo văn bản kết luận · sửa · xóa', PT.concat(PRE_L02), TD('KL_03', ' · kết luận ' + KL('KL_03', 'KL1')),
    DUNG_CHAY('KL_03', ['thanh_vien']).concat([
      T('KL_03', 'KL1'),
      [VAO2('thanh_vien', 'KL_03'), 'thanh_vien vào phòng; ở panel Điều hành › tab «Kết luận» (hoặc icon khác chép ở bước này) thấy ' + KL('KL_03', 'KL1') + ' (KL_2, ma trận dòng 75). Có tab / nơi hiện kết luận mà không có KL1 → Failed phần xem; không tìm thấy tab / icon kết luận nào → Blocked, Spec mismatch (R-75), chép danh sách icon thanh công cụ đáy'],
      ['Ở cửa sổ 2 đọc mọi nút quanh danh sách kết luận và trên dòng KL1', 'Không có «Tạo kết luận», «Tạo văn bản kết luận», ô «Nhập kết luận...», nút sửa / xóa trên dòng (ma trận dòng 77–79); có ô «Tìm kiếm kết luận» (KL_2 mục 3)'],
      DON_CHAY]), 'Negative'),

  t('HKG_KL_04', 'ho_tro trong phòng Đang diễn ra: ghi nhận có xem được kết luận không; không có nút Tạo / sửa / xóa', PT.concat(PRE_L02), TD('KL_04', ' · kết luận ' + KL('KL_04', 'KL1')),
    DUNG_CHAY('KL_04', ['ho_tro']).concat([
      T('KL_04', 'KL1'),
      [VAO2('ho_tro', 'KL_04'), GHI('Q-HKG-208', 'ho_tro thấy kết luận ' + KL('KL_04', 'KL1') + ' hay không (KL_2 có; ma trận dòng 75 không)')],
      ['Ở cửa sổ 2 đọc mọi nút quanh danh sách kết luận (nếu thấy)', 'Không có «Tạo kết luận», «Tạo văn bản kết luận», ô «Nhập kết luận...», nút sửa / xóa (KL_1 và ma trận dòng 77–79 đều không cho hỗ trợ)'],
      DON_CHAY]), 'Negative'),

  t('HKG_KL_05', 'Khách mời trong phòng Đang diễn ra xem được kết luận, không có nút Tạo / sửa / xóa',
    PT.concat(['- Cần tài khoản khách mời đăng nhập được và mời được vào phiên (Q-HKG-01 — chưa có). Không có → Blocked ngay, dừng case, không tạo dữ liệu']).concat(PRE_L02),
    TD('KL_05', ' · thêm `<tài khoản khách mời>` vào ô Khách mời của phiên · kết luận ' + KL('KL_05', 'KL1')),
    [['Xác nhận có tài khoản khách mời theo tiên quyết', 'Có tài khoản; không có → Blocked, dừng case, không tạo dữ liệu'],
      ['Dựng phiên Công bố hôm nay: ' + CB_NAY('KL_05', ND2_NAY + ', Khách mời = `<tài khoản khách mời>`', H).join(' → '), OK_CB('KL_05') + ', khách mời có trong thành phần'],
      XN_TRUOC('KL_05', ['<tài khoản khách mời>'], H),
      [BATDAU('KL_05', H) + ' → ' + MO_TAB, 'Phiên «Đang diễn ra». Vẫn «Công bố» → Blocked (L-02), dừng case, vẫn dọn'],
      T('KL_05', 'KL1'),
      [VAO2('<tài khoản khách mời>', 'KL_05'), 'Khách mời vào phòng; ở panel Điều hành › tab «Kết luận» (hoặc icon khác chép ở bước này) thấy ' + KL('KL_05', 'KL1') + ' (KL_2, ma trận dòng 75). Có tab / nơi hiện kết luận mà không có KL1 → Failed phần xem; không tìm thấy tab / icon kết luận nào → Blocked, Spec mismatch (R-75), chép danh sách icon thanh công cụ đáy'],
      ['Ở cửa sổ 2 đọc mọi nút quanh danh sách kết luận', 'Không có «Tạo kết luận», «Tạo văn bản kết luận», nút sửa / xóa'],
      DON_CHAY], 'Negative'),

  // ───────── UC-02 Giao diện tab Kết luận ─────────
  t('HKG_KL_06', 'Tổng thể tab «Kết luận»: căn lề, font, chính tả mọi nhãn / placeholder; zoom 80% và 200% không vỡ', PT, TD('KL_06', ' · kết luận ' + KL('KL_06', 'KL1')),
    S2('KL_06').concat([
      T('KL_06', 'KL1'),
      ['Chụp tab ở 100%; đọc mọi nhãn, nút, placeholder và dòng kết luận', 'Nhãn, ô, nút cùng font, căn trái, không chồng chữ (KL_3); ' + CT_KL],
      ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Panel không vỡ, nút không bị che; 200% cuộn được nếu tràn'],
      DON]), 'UI'),

  t('HKG_KL_07', 'Mặc định tab «Kết luận»: ô tìm trống, select «Nội dung: <phiên>», ô nhập trống; ghi lệch spec «Lọc theo: Không có»', P, TD('KL_07', ' (case không tạo kết luận)'),
    S2('KL_07').concat([
      ['Đọc giá trị mặc định của ô «Tìm kiếm kết luận», select «Nội dung», ô «Nhập kết luận...» (bấm «Tạo kết luận» nếu ô chưa hiện)', 'Ô tìm trống (KL_6); select hiện «Nội dung: <tiêu đề phiên>» (Observed KS 2026-10-08); ô nhập trống, placeholder «Nhập kết luận...»'],
      ['Đối chiếu KL_4 («Tìm kiếm theo tên; Lọc theo») và KL_14 («mặc định Không có»)', 'Select mặc định là phiên, không phải «Không có» → ' + SPEC_MM],
      DON]), 'UI'),

  t('HKG_KL_08', 'Danh sách kết luận: chữ căn trái, rê chuột đổi màu nền dòng; ghi nhận thứ tự mặc định', PT, TD('KL_08', ' · kết luận ' + KL('KL_08', 'KL1') + ', ' + KL('KL_08', 'KL2')),
    S2('KL_08').concat([
      T('KL_08', 'KL1'), T('KL_08', 'KL2'),
      ['Đọc 2 dòng kết luận; rê chuột lên từng dòng', 'Nội dung căn trái; rê chuột đổi màu nền dòng (KL_5)'],
      ['Ghi KL1 / KL2 dòng nào nằm trên', GHI('Q-HKG-72', 'thứ tự sắp xếp mặc định')],
      DON]), 'UI'),

  t('HKG_KL_09', 'Mở tab «Kết luận»: ghi nhận toast «Không thể tải danh sách biểu mẫu» và danh sách select «Chọn biểu mẫu văn bản kết luận»', P.concat([NET]), TD('KL_09', ' (case không tạo kết luận)'),
    [[DUNG('KL_09'), OK_CB('KL_09')],
      [VAO('chu_tri', 'KL_09'), OK_VAO],
      ['Quan sát góc màn trong 5 giây sau khi mở tab; ở Network lọc request có chữ «template» / «biểu mẫu» / «form»', GHI('Q-HKG-207', 'toast «Không thể tải danh sách biểu mẫu» có hiện không (Observed KS 2026-10-08: có — FAIL tiềm năng §7.1)') + '; chép URL + mã HTTP request tải biểu mẫu'],
      ['Bấm select «Chọn biểu mẫu văn bản kết luận»; đọc danh sách', GHI('Q-HKG-207', 'danh sách biểu mẫu (rỗng / có mục nào)')],
      DON], 'Exploratory'),

  t('HKG_KL_10', 'Phiên chưa có kết luận: trạng thái rỗng của danh sách — chép chữ', PT, TD('KL_10', ' · kết luận đối chứng ' + KL('KL_10', 'KL1')),
    S2('KL_10').concat([
      ['Đọc vùng danh sách kết luận', 'Không có dòng kết luận nào; ' + GHI('Q-HKG-107', 'chữ trạng thái rỗng')],
      [TAO(KL('KL_10', 'KL1')), 'Dòng ' + KL('KL_10', 'KL1') + ' hiện; chữ trạng thái rỗng vừa chép biến mất (đối chứng vùng danh sách — R-59)'],
      DON]), 'UI'),

  // ───────── UC-03 Thêm kết luận ─────────
  t('HKG_KL_11', 'chu_tri nhập nội dung → lưu → kết luận hiện ở danh sách và còn sau F5 (phiên còn Công bố)', P.concat([NET]), TD('KL_11', ' · kết luận ' + KL('KL_11', 'KL1')),
    S2('KL_11').concat([
      [TAO(KL('KL_11', 'KL1')), GHI('Q-HKG-206', 'tạo được khi phiên còn «Công bố» hay bị chặn (chặn → chép nguyên văn thông báo)') + '. Tạo được: ' + OK_TAO(KL('KL_11', 'KL1')) + ', ô nhập trống lại; Network có request ghi kết luận 2xx (chép phương thức + URL — case gốc cho các case tạo kết luận)'],
      ['Đọc dòng vừa tạo', 'Nội dung đúng ' + KL('KL_11', 'KL1') + ' (KL_18); chép thông tin khác trên dòng (người tạo, thời gian) nếu có'],
      [F5, 'Kết luận ' + KL('KL_11', 'KL1') + ' vẫn còn (KL_37)'],
      DON]), 'Happy path'),

  t('HKG_KL_12', 'Chọn «Nội dung» = ND1 rồi tạo kết luận → kết luận thuộc ND1; ghi nhận hiển thị khi chọn lại phiên', PT, TD('KL_12', ' · kết luận ' + KL('KL_12', 'ND1')),
    S2('KL_12').concat([
      [CHON_ND('ND1 QA'), 'Select hiện «ND1 QA»'],
      T('KL_12', 'ND1'),
      [CHON_ND('<tiêu đề phiên>') + ' (mục của phiên)', GN('kết luận ND1 còn hiện khi chọn phiên không')],
      [CHON_ND('ND1 QA'), 'Có kết luận ' + KL('KL_12', 'ND1') + ' (KL_37 «nội dung», KL_16)'],
      DON]), 'Positive'),

  t('HKG_KL_13', 'Ô «Nhập kết luận...» để trống → lưu: bị chặn, báo lỗi, không thêm dòng', PTN, TD('KL_13', ' · ô nhập để trống'),
    S2('KL_13').concat([
      [MO_O + ' → để trống → ' + LUU_KL, 'Không thêm dòng nào; không có request ghi kết luận 2xx ở Network (nút lưu mờ cũng tính là chặn); ' + GHI('Q-HKG-107', 'chữ lỗi (spec KL_19 «nội dung kết luận không được để trống»)')],
      DON]), 'Negative'),

  t('HKG_KL_14', 'Ô «Nhập kết luận...» chỉ có 5 khoảng trắng → bị chặn như để trống', PTN, TD('KL_14', ' · ô nhập = `     ` (5 khoảng trắng)'),
    S2('KL_14').concat([
      [MO_O + ' → nhập `     ` (5 khoảng trắng) → ' + LUU_KL, 'Không thêm dòng (KL_19, KL_25); không có request ghi kết luận 2xx; ' + GHI('Q-HKG-107', 'chữ lỗi')],
      DON]), 'Negative'),

  t('HKG_KL_15', 'Nội dung có dấu và không dấu «Kết luận phiên họp — ket luan» → lưu, hiện đúng nguyên văn', PT, TD('KL_15', ' · kết luận ' + KL('KL_15', 'Kết luận phiên họp — ket luan')),
    S2('KL_15').concat([
      [TAO(KL('KL_15', 'Kết luận phiên họp — ket luan')), 'Dòng hiện đúng nguyên văn, đủ dấu, không lỗi font (KL_20)'],
      [F5, 'Vẫn đúng nguyên văn'],
      DON]), 'Positive'),

  t('HKG_KL_16', 'Nội dung có dãy số «1234567890» → lưu, hiện đúng', PT, TD('KL_16', ' · kết luận ' + KL('KL_16', '1234567890')),
    S2('KL_16').concat([
      [TAO(KL('KL_16', '1234567890')), 'Dòng hiện đúng dãy số, không đổi định dạng (KL_21)'],
      DON]), 'Positive'),

  t('HKG_KL_17', 'Nội dung có ký tự đặc biệt «@ # $ % ^ & * ( ) [ ] { } / \\ ; : ? ! _ -» → lưu, hiện đúng', PT, TD('KL_17', ' · kết luận ' + KL('KL_17', '@ # $ % ^ & * ( ) [ ] { } / \\ ; : ? ! _ -')),
    S2('KL_17').concat([
      [TAO(KL('KL_17', '@ # $ % ^ & * ( ) [ ] { } / \\ ; : ? ! _ -')), 'Dòng hiện đúng từng ký tự, không mất ký tự (KL_22)'],
      [F5, 'Vẫn đúng'],
      DON]), 'Positive'),

  t('HKG_KL_18', 'Nội dung có thẻ HTML «<b>đậm</b> <i>nghiêng</i>» → hiện nguyên văn dạng chữ, không in đậm', PT, TD('KL_18', ' · kết luận ' + KL('KL_18', '<b>đậm</b> <i>nghiêng</i>')),
    S2('KL_18').concat([
      [TAO(KL('KL_18', '<b>đậm</b> <i>nghiêng</i>')), 'Dòng hiện nguyên văn «<b>đậm</b> <i>nghiêng</i>» dạng chữ; chữ «đậm» không in đậm, «nghiêng» không in nghiêng (KL_24)'],
      [F5, 'Vẫn hiện nguyên văn dạng chữ; ' + SAN],
      DON]), 'Negative'),

  t('HKG_KL_19', 'Nội dung có 3 khoảng trắng đầu và cuối → lưu đã cắt khoảng trắng', PT, TD('KL_19', ' · nhập `   QA-AUTOTEST KL_19 <RUN_ID> trim   `'),
    S2('KL_19').concat([
      [MO_O + ' → nhập `   QA-AUTOTEST KL_19 <RUN_ID> trim   ` → ' + LUU_KL, 'Thêm 1 dòng'],
      ['Ở dòng vừa tạo: ' + DOC_TEXT + ' → Console gõ `JSON.stringify($0.textContent)`', 'Giá trị = «QA-AUTOTEST KL_19 <RUN_ID> trim», không có khoảng trắng đầu / cuối (KL_25)'],
      DON]), 'Positive'),

  t('HKG_KL_20', 'Dán (Ctrl+V) nội dung từ clipboard vào ô «Nhập kết luận...» → lưu đúng nội dung đã dán', PT, TD('KL_20', ' · kết luận ' + KL('KL_20', 'dán')),
    S2('KL_20').concat([
      ['Mở Notepad, gõ `QA-AUTOTEST KL_20 <RUN_ID> dán` → Ctrl+A, Ctrl+C', ''],
      [MO_O + ' → Ctrl+V → ' + LUU_KL, 'Ô nhận đúng chuỗi đã dán; dòng mới = ' + KL('KL_20', 'dán') + ' (KL_26)'],
      DON]), 'Positive'),

  t('HKG_KL_21', 'Nội dung trùng kết luận đã có → vẫn tạo được, danh sách có 2 dòng giống nhau', PT, TD('KL_21', ' · 2 lần kết luận ' + KL('KL_21', 'Trùng')),
    S2('KL_21').concat([
      T('KL_21', 'Trùng'),
      [TAO(KL('KL_21', 'Trùng')), 'Tạo được, không báo trùng; danh sách có 2 dòng ' + KL('KL_21', 'Trùng') + ' (KL_27)'],
      DON]), 'Positive'),

  t('HKG_KL_22', 'Nội dung nhiều dòng: ghi nhận Enter gửi hay xuống dòng; kết luận 3 dòng giữ đúng xuống dòng', PT, TD('KL_22', ' · kết luận ' + KL('KL_22', 'Dòng 1') + ' (bước 3); khi Enter gửi: ' + KL('KL_22', 'A') + ' + `Dòng 2`, `Dòng 3` bằng Shift+Enter'),
    S2('KL_22').concat([
      [MO_O + ' → gõ ' + KL('KL_22', 'Dòng 1') + ' → nhấn Enter', GN('Enter gửi kết luận hay xuống dòng')],
      ['Nếu bước 3 Enter đã gửi: ' + MO_O + ' → gõ ' + KL('KL_22', 'A') + ', Shift+Enter, `Dòng 2`, Shift+Enter, `Dòng 3` → ' + LUU_KL, 'Kết luận nhiều dòng hiện xuống dòng đúng thứ tự (checklist 2.10); bước 3 Enter xuống dòng → bước này ghi «không áp dụng»'],
      ['Nếu bước 3 Enter xuống dòng: gõ tiếp `Dòng 2`, Enter, `Dòng 3` → ' + LUU_KL, 'Kết luận nhiều dòng hiện xuống dòng đúng thứ tự (checklist 2.10); bước 3 Enter đã gửi → bước này ghi «không áp dụng»'],
      [F5, 'Vẫn giữ xuống dòng'],
      DON]), 'Positive'),

  t('HKG_KL_23', 'Nội dung có emoji «Kết luận 📌» → ghi nhận lưu / hiện', PT, TD('KL_23', ' · kết luận ' + KL('KL_23', 'Kết luận 📌')),
    S2('KL_23').concat([
      [TAO(KL('KL_23', 'Kết luận 📌')), GHI('Q-HKG-85', 'lưu được hay báo lỗi; emoji hiện đúng hay thành «?»')],
      DON]), 'Exploratory'),

  t('HKG_KL_24', 'Nội dung 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi, không 5xx', PTN.concat([PRE_00]), TD('KL_24', ' · ' + CHUOI(5000)),
    S2('KL_24').concat([
      [MO_O + ' → dán ' + CHUOI(5000) + ' → ' + LUU_KL, GHI('Q-HKG-117', 'lưu đủ / bị cắt / báo lỗi; mã HTTP request ghi') + '; không treo'],
      ['Có dòng mới: ' + DOC_TEXT + ' → Console gõ `$0.textContent.length` → ghi số', 'Ghi số ký tự đã lưu (5.000 = lưu đủ theo KL_23); không chấm tới khi Q-HKG-117 chốt'],
      DON]), 'Boundary'),

  t('HKG_KL_25', 'Dán 20.000 ký tự → ghi nhận, không treo, không 5xx', PTN.concat([PRE_00]), TD('KL_25', ' · ' + CHUOI(20000)),
    S2('KL_25').concat([
      [MO_O + ' → dán ' + CHUOI(20000) + ' → ' + LUU_KL, GHI('Q-HKG-117', 'lưu đủ / bị cắt / báo lỗi; mã HTTP request ghi') + '; trình duyệt không treo'],
      ['Có dòng mới: ' + DOC_TEXT + ' → Console gõ `$0.textContent.length` → ghi số', 'Ghi số ký tự đã lưu'],
      DON]), 'Boundary'),

  t('HKG_KL_26', 'Bấm lưu 2 lần thật nhanh → chỉ 1 kết luận được tạo', PTN, TD('KL_26', ' · kết luận ' + KL('KL_26', 'Nhanh')),
    S2('KL_26').concat([
      [MO_O + ' → nhập ' + KL('KL_26', 'Nhanh') + ' → bấm nút lưu 2 lần liên tiếp thật nhanh (lưu bằng Enter thì nhấn Enter 2 lần nhanh)', 'Danh sách đúng 1 dòng ' + KL('KL_26', 'Nhanh') + '; Network chỉ 1 request ghi kết luận 2xx (checklist 13.1)'],
      [F5, 'Vẫn 1 dòng'],
      DON]), 'Negative'),

  t('HKG_KL_27', 'Tạo 3 kết luận liên tiếp → đủ 3 dòng, ô nhập trống lại sau mỗi lần', PT, TD('KL_27', ' · ' + KL('KL_27', 'KL1') + ', ' + KL('KL_27', 'KL2') + ', ' + KL('KL_27', 'KL3')),
    S2('KL_27').concat([
      [TAO(KL('KL_27', 'KL1')), 'Dòng KL1; ô nhập trống lại'],
      [TAO(KL('KL_27', 'KL2')), 'Dòng KL2; ô nhập trống lại, không giữ chữ KL1'],
      [TAO(KL('KL_27', 'KL3')), 'Đủ 3 dòng KL1, KL2, KL3 (KL_37); không báo lỗi'],
      DON]), 'Positive'),

  // ───────── UC-04 Sửa kết luận ─────────
  t('HKG_KL_28', 'chu_tri sửa nội dung kết luận → lưu → hiện nội dung mới và còn sau F5', PT, TD('KL_28', ' · ' + KL('KL_28', 'KL1') + ' → sửa thành ' + KL('KL_28', 'Sửa')),
    S2('KL_28').concat([
      T('KL_28', 'KL1'),
      [SUA(KL('KL_28', 'KL1')) + ' → xóa hết, nhập ' + KL('KL_28', 'Sửa') + ' → bấm lưu', 'Dòng hiện ' + KL('KL_28', 'Sửa') + ', không còn KL1, không thêm dòng mới (KL_39); chép nhãn nút sửa và nút lưu thật (case gốc cho HKG_KL_29–32)'],
      [F5, 'Vẫn là nội dung đã sửa'],
      DON]), 'Happy path'),

  t('HKG_KL_29', 'Sửa kết luận, xóa trống nội dung → lưu bị chặn, giữ nội dung cũ', PT.concat([PRE_SUA]), TD('KL_29', ' · ' + KL('KL_29', 'KL1') + ' → sửa thành chuỗi rỗng'),
    S2('KL_29').concat([
      T('KL_29', 'KL1'),
      [SUA(KL('KL_29', 'KL1')) + ' → xóa hết nội dung → bấm lưu', 'Không lưu (KL_19, KL_39); ' + GHI('Q-HKG-107', 'chữ lỗi')],
      ['Thoát chế độ sửa (Hủy / Esc) → ' + F5, 'Dòng vẫn là ' + KL('KL_29', 'KL1') + '; không có dòng rỗng'],
      DON]), 'Negative'),

  t('HKG_KL_30', 'Sửa kết luận rồi Hủy / Esc → giữ nội dung cũ; ghi nhận có hỏi bỏ thay đổi không', PT.concat([PRE_SUA]), TD('KL_30', ' · ' + KL('KL_30', 'KL1') + ' · chữ sửa dở ' + KL('KL_30', 'Bỏ')),
    S2('KL_30').concat([
      T('KL_30', 'KL1'),
      [SUA(KL('KL_30', 'KL1')) + ' → xóa hết, nhập ' + KL('KL_30', 'Bỏ') + ' → bấm «Hủy» (không có thì nhấn Esc), không bấm lưu', 'Dòng vẫn là ' + KL('KL_30', 'KL1') + '; ' + GHI('Q-HKG-68', 'có hỏi xác nhận bỏ thay đổi không')],
      [F5, 'Không có nội dung «Bỏ»'],
      DON]), 'Negative'),

  t('HKG_KL_31', 'thu_ky sửa kết luận do chu_tri tạo → ghi nhận được hay bị chặn', PT.concat([PRE_SUA]), TD('KL_31', ' · ' + KL('KL_31', 'CT') + ' do chu_tri tạo · thu_ky sửa thành ' + KL('KL_31', 'TK sửa')),
    S2('KL_31').concat([
      T('KL_31', 'CT'),
      [VAO('thu_ky', 'KL_31'), TK_VAO + KL('KL_31', 'CT') + TK_L02],
      ['Ở dòng ' + KL('KL_31', 'CT') + ' đọc các nút', GHI('Q-HKG-208', 'thu_ky có nút sửa trên kết luận của chu_tri không')],
      ['Có nút sửa → ' + SUA(KL('KL_31', 'CT')) + ' → nhập ' + KL('KL_31', 'TK sửa') + ' → bấm lưu', GHI('Q-HKG-208', 'sửa được hay bị chặn (chép thông báo)')],
      DON]), 'Negative'),

  t('HKG_KL_32', 'chu_tri và thu_ky cùng mở sửa một kết luận, lần lượt lưu → ghi nhận ghi đè hay báo xung đột', PT.concat([PRE_SUA, PRE_TV2]), TD('KL_32', ' · ' + KL('KL_32', 'KL1') + ' · hai bản sửa ' + KL('KL_32', 'CT') + ', ' + KL('KL_32', 'TK')),
    S2('KL_32').concat([
      T('KL_32', 'KL1'),
      [VAO_TK2('KL_32'), TK_VAO + KL('KL_32', 'KL1') + TK_L02],
      ['Cửa sổ chính: ' + SUA(KL('KL_32', 'KL1')) + ' → nhập ' + KL('KL_32', 'CT') + ', chưa lưu', ''],
      ['Cửa sổ 2: ' + SUA(KL('KL_32', 'KL1')) + ' → nhập ' + KL('KL_32', 'TK') + ' → bấm lưu', 'Cửa sổ 2 hiện ' + KL('KL_32', 'TK')],
      ['Cửa sổ chính: bấm lưu; sau đó F5 cả hai cửa sổ', GHI('Q-HKG-81', 'ghi đè (nội dung cuối = CT) hay báo xung đột') + '; chỉ còn 1 dòng, không nhân bản'],
      DON]), 'Exploratory'),

  // ───────── UC-05 Xóa kết luận ─────────
  t('HKG_KL_33', 'chu_tri xóa kết luận → dòng mất, F5 không còn; kết luận đối chứng còn', PT, TD('KL_33', ' · ' + KL('KL_33', 'KL1') + ' (xóa), ' + KL('KL_33', 'KL2') + ' (đối chứng)'),
    S2('KL_33').concat([
      T('KL_33', 'KL1'), T('KL_33', 'KL2'),
      [XOA(KL('KL_33', 'KL1')), 'KL1 mất khỏi danh sách; KL2 còn (KL_38); chép nhãn nút xóa và câu hộp xác nhận (case gốc cho HKG_KL_34–36)'],
      [F5, 'KL1 không còn; KL2 còn'],
      DON]), 'Happy path'),

  t('HKG_KL_34', 'Xóa kết luận → hộp xác nhận → Hủy → kết luận còn; ghi nhận có hộp xác nhận không', PT.concat([PRE_XOA]), TD('KL_34', ' · ' + KL('KL_34', 'KL1')),
    S2('KL_34').concat([
      T('KL_34', 'KL1'),
      ['Ở dòng ' + KL('KL_34', 'KL1') + ' bấm nút xóa', GN('có hộp xác nhận không; chép câu hỏi và các nút')],
      ['Có hộp xác nhận → bấm «Hủy» (hoặc nút tương đương) → ' + F5, 'KL1 vẫn còn (checklist 14). Không có hộp xác nhận (xóa ngay) → riêng vế Hủy Blocked, ghi nhận'],
      DON]), 'Negative'),

  t('HKG_KL_35', 'Sau khi chu_tri xóa kết luận, thanh_vien trong phòng không còn thấy kết luận đó', PT.concat([PRE_XOA]).concat(PRE_L02), TD('KL_35', ' · ' + KL('KL_35', 'KL1') + ' (xóa), ' + KL('KL_35', 'KL2') + ' (đối chứng)'),
    DUNG_CHAY('KL_35', ['thanh_vien']).concat([
      T('KL_35', 'KL1'), T('KL_35', 'KL2'),
      [VAO2('thanh_vien', 'KL_35'), 'thanh_vien thấy KL1 và KL2; không thấy kết luận ở đâu → Blocked (vế xem chấm ở HKG_KL_03)'],
      ['Cửa sổ chính: ' + XOA(KL('KL_35', 'KL1')), 'KL1 mất ở cửa sổ chính'],
      ['Cửa sổ 2: nhấn F5 → mở lại nơi hiện kết luận', 'Không còn KL1; KL2 còn (KL_38 «các thành phần tham gia không còn nhìn thấy kết luận đã bị xóa»)'],
      DON_CHAY]), 'Positive'),

  t('HKG_KL_36', 'thu_ky xóa kết luận do chu_tri tạo → ghi nhận được hay bị chặn', PT.concat([PRE_XOA]), TD('KL_36', ' · ' + KL('KL_36', 'CT') + ' do chu_tri tạo'),
    S2('KL_36').concat([
      T('KL_36', 'CT'),
      [VAO('thu_ky', 'KL_36'), TK_VAO + KL('KL_36', 'CT') + TK_L02],
      ['Ở dòng ' + KL('KL_36', 'CT') + ' đọc các nút', GHI('Q-HKG-208', 'thu_ky có nút xóa trên kết luận của chu_tri không')],
      ['Có nút xóa → ' + XOA(KL('KL_36', 'CT')), GHI('Q-HKG-208', 'xóa được hay bị chặn (chép thông báo)')],
      DON]), 'Negative'),

  // ───────── UC-06 Tìm kiếm kết luận ─────────
  t('HKG_KL_37', 'Ô «Tìm kiếm kết luận» để trống, Enter → hiện đủ kết luận, không báo bắt buộc', PT, TD('KL_37', ' · ' + KL('KL_37', 'Alpha') + ', ' + KL('KL_37', 'Beta')),
    S2('KL_37').concat([
      T('KL_37', 'Alpha'), T('KL_37', 'Beta'),
      ['Ô «Tìm kiếm kết luận» để trống → Enter', 'Hiện đủ Alpha và Beta; không báo lỗi bắt buộc (KL_6, KL_7)'],
      DON]), 'Positive'),

  t('HKG_KL_38', 'Tìm từ khóa «ngân sách» có trong nội dung → chỉ kết luận chứa từ khóa', PT, TD('KL_38', ' · ' + KL('KL_38', 'Alpha ngân sách') + ', ' + KL('KL_38', 'Beta nhân sự') + ' · từ khóa `ngân sách`'),
    S2('KL_38').concat([
      T('KL_38', 'Alpha ngân sách'), T('KL_38', 'Beta nhân sự'),
      [TIM('`ngân sách`'), 'Chỉ dòng ' + KL('KL_38', 'Alpha ngân sách') + '; không có Beta; chữ không lỗi font (KL_28, KL_8)'],
      DON]), 'Happy path'),

  t('HKG_KL_39', 'Tìm «KẾT LUẬN ALPHA» và «kết luận alpha» → cùng ra kết luận «Kết luận Alpha»', PT, TD('KL_39', ' · ' + KL('KL_39', 'Kết luận Alpha') + ', ' + KL('KL_39', 'Beta')),
    S2('KL_39').concat([
      T('KL_39', 'Kết luận Alpha'), T('KL_39', 'Beta'),
      [TIM('`KẾT LUẬN ALPHA`'), 'Ra dòng «… Kết luận Alpha», không có Beta'],
      [TIM('`kết luận alpha`'), 'Cùng kết quả như bước trên (KL_9)'],
      DON]), 'Positive'),

  t('HKG_KL_40', 'Tìm không dấu «ngan sach» với nội dung có dấu «Ngân sách» → ghi nhận', PT, TD('KL_40', ' · ' + KL('KL_40', 'Ngân sách')),
    S2('KL_40').concat([
      T('KL_40', 'Ngân sách'),
      [TIM('`ngan sach`'), GHI('Q-HKG-76', 'có ra kết luận «Ngân sách» không')],
      DON]), 'Exploratory'),

  t('HKG_KL_41', 'Tìm «%», «Alp_a», «</td>», «@#$» → không lỗi, không trả nhầm kết luận, từ khóa hiện dạng chữ', PT, TD('KL_41', ' · ' + KL('KL_41', 'Alpha') + ' · từ khóa `%`, `Alp_a`, `</td>`, `@#$`'),
    S2('KL_41').concat([
      T('KL_41', 'Alpha'),
      [TIM('`%`'), 'Không lỗi; không ra dòng Alpha (Alpha không chứa «%») — ra Alpha nghĩa là «%» bị hiểu như ký tự đại diện → Failed (KL_10)'],
      [TIM('`Alp_a`'), 'Không lỗi; không ra dòng Alpha (nội dung không có chuỗi «Alp_a»). Ra Alpha nghĩa là «_» bị hiểu như ký tự đại diện một ký tự → Failed (KL_10)'],
      [TIM('`</td>`'), 'Không lỗi, bố cục panel không vỡ; ô tìm hiện đúng «</td>»'],
      [TIM('`@#$`'), 'Không lỗi; ' + SAN],
      DON]), 'Negative'),

  t('HKG_KL_42', 'Từ khóa «   Alpha   » có khoảng trắng đầu / cuối → vẫn ra kết luận Alpha', PT, TD('KL_42', ' · ' + KL('KL_42', 'Alpha') + ' · từ khóa `   Alpha   `'),
    S2('KL_42').concat([
      T('KL_42', 'Alpha'),
      [TIM('`   Alpha   `'), 'Ra dòng Alpha (KL_11 — đã cắt khoảng trắng)'],
      DON]), 'Positive'),

  t('HKG_KL_43', 'Từ khóa có dấu «biên bản» gõ bằng bộ gõ Telex → ra đúng, không lỗi font', PT, TD('KL_43', ' · ' + KL('KL_43', 'Biên bản họp')),
    S2('KL_43').concat([
      T('KL_43', 'Biên bản họp'),
      ['Bật bộ gõ Telex, gõ «biên bản» vào ô «Tìm kiếm kết luận» → Enter; ghi tên bộ gõ (R-68)', 'Ô tìm hiện đúng «biên bản»; ra dòng «… Biên bản họp» (KL_12); không lỗi font'],
      DON]), 'Positive'),

  t('HKG_KL_44', 'Dán từ khóa «Gamma» (Ctrl+V) vào ô tìm → ra đúng', PT, TD('KL_44', ' · ' + KL('KL_44', 'Gamma')),
    S2('KL_44').concat([
      T('KL_44', 'Gamma'),
      ['Chép chữ `Gamma` từ Notepad → bấm ô «Tìm kiếm kết luận» → Ctrl+V → Enter', 'Ô nhận đúng «Gamma»; ra dòng Gamma (KL_13)'],
      DON]), 'Positive'),

  t('HKG_KL_45', 'Tìm từ khóa không tồn tại → danh sách trống kèm chữ trạng thái', PT, TD('KL_45', ' · ' + KL('KL_45', 'Alpha') + ' · từ khóa `khong-ton-tai-QA-<RUN_ID>`'),
    S2('KL_45').concat([
      T('KL_45', 'Alpha'),
      [TIM('`khong-ton-tai-QA-<RUN_ID>`'), 'Danh sách trống, không lỗi; ' + GHI('Q-HKG-107', 'chữ trạng thái (spec KL_29 «Không có giá trị hợp lệ», chữ đen)')],
      DON]), 'Negative'),

  t('HKG_KL_46', 'Tìm theo tên nội dung «ND1 QA» và tên phiên → ghi nhận có trả kết luận không', PT, TD('KL_46', ' · kết luận ND1 ' + KL('KL_46', 'Delta')),
    S2('KL_46').concat([
      [CHON_ND('ND1 QA') + ' → ' + TAO(KL('KL_46', 'Delta')), OK_TAO(KL('KL_46', 'Delta'))],
      [CHON_ND('<tiêu đề phiên>') + ' → ' + TIM('`ND1 QA`'), GN('có trả kết luận Delta khi tìm theo tên nội dung không (ghi chú khách KL_28)')],
      [TIM('`Phiên`'), GN('có trả kết luận khi tìm theo chữ trong tên phiên không')],
      DON]), 'Exploratory'),

  t('HKG_KL_47', 'Xóa từ khóa, Enter → về danh sách mặc định', PT, TD('KL_47', ' · ' + KL('KL_47', 'Alpha') + ', ' + KL('KL_47', 'Beta')),
    S2('KL_47').concat([
      T('KL_47', 'Alpha'), T('KL_47', 'Beta'),
      [TIM('`Alpha`'), 'Chỉ dòng Alpha'],
      ['Xóa hết ô «Tìm kiếm kết luận» → Enter', 'Hiện lại đủ Alpha và Beta (KL_31)'],
      DON]), 'Positive'),

  t('HKG_KL_48', 'F5 sau khi tìm → ghi nhận giữ hay mất từ khóa', PT, TD('KL_48', ' · ' + KL('KL_48', 'Alpha') + ', ' + KL('KL_48', 'Beta')),
    S2('KL_48').concat([
      T('KL_48', 'Alpha'), T('KL_48', 'Beta'),
      [TIM('`Alpha`'), 'Chỉ dòng Alpha'],
      [F5, GHI('Q-HKG-55', 'ô tìm giữ «Alpha» và danh sách đã lọc, hay về mặc định')],
      DON]), 'Exploratory'),
];

module.exports = CASES;

// QA_CONFIRM_20261020: cập nhật gia tăng theo QA, giữ kết quả lịch sử.
for(const t of module.exports.filter(x=>['HKG_KL_31','HKG_KL_36'].includes(x.id))){t.prerequisites+='\n- D-67: Thư ký phải nhìn thấy kết luận do Chủ trì tạo; không thấy là FAIL phần xem. Quyền sửa/xóa vẫn chờ Q-HKG-208.';t.expectedResult+='\n- Bắt buộc thu_ky thấy kết luận của chu_tri. Chỉ ghi nhận việc sửa/xóa; không chấm quyền này khi chưa chốt. (D-67)';t.ref+=' · D-67';}

// QA_CLOSEOUT_20261020: chỉ áp các ID đã được QA chốt, không regenerate.
require('./qa-decisions-20261020').apply(module.exports);
