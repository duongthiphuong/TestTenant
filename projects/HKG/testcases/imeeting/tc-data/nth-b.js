// Sheet «Nhắn tin & Hỗ trợ» — phần B: HKG_NTH_30…58 (UC-04 Lưu giữ · UC-05 Thao tác tin · UC-06 Tệp · UC-07 Nhóm · UC-08 Yêu cầu hỗ trợ · UC-09 An toàn)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Nội dung hai panel chưa quan sát (R-75) → mọi nhãn kèm câu dự phòng.
const { t: t0, GHI, GN, SAN, CHUOI, PHAT_LAI, BEARER, LANE_SEC, XSS, KV_403, FX, FX_DOI, FTEN, PRE_TEP, XN_TRUOC, THE, SC3_CHAY } = require('./_w7');
const {
  tChan, P, TD, DUNG, OK_CB, MO_NT, MO_HT, VAO_X, OK_VAO, S2, DUNG_CHAY, VAO2, GUI_TN, OK_TN, GUI_HT, OK_HT, F5,
  DON, DON_HT, DON_CHAY, DON_HT_CHAY, DON_CA_HAI, DON_CA_HAI_CHAY, DON_TEP, PRE_L02, PRE_PANEL, PRE_GOC_TN, PRE_GOC_HT, LAY_MAU, KT_2XX, TEN,
  PRE_GOC, PRE_NET, PRE_PANEL_TRANG, DON_RONG_YC, DON_TN,
} = require('./nth-chung');
const t = tChan(t0);

const PT = P.concat([PRE_PANEL]);
const PTN = PT.concat([PRE_GOC_TN]);
const PTH = PT.concat([PRE_GOC_HT]);
const TN = (m, hau) => TEN(m, hau);
const GUI = (m, hau) => [GUI_TN(TN(m, hau)), OK_TN(TN(m, hau))];
const HT = (m, hau) => [GUI_HT(TEN(m, hau)), OK_HT(TEN(m, hau))];
const MO_DONG = 'Bấm menu «⋯» / chuột phải / rê chuột trên dòng tin để hiện nút thao tác (chưa quan sát — chép mọi nút trên dòng tin; nhãn khác → làm theo nhãn thật)';
const KHONG_CO = 'không có control → riêng vế đó Blocked, Spec mismatch (R-75)';

const CASES = [
  // ───────── UC-04 (tiếp) Lưu giữ lịch sử ─────────
  t('HKG_NTH_30', 'Phiên kết thúc → ghi nhận còn xem / còn gửi tin không', PTN.concat(PRE_L02), TD('NTH_30', ' · tin ' + TN('NTH_30', 'TN1') + ', ' + TN('NTH_30', 'TN2')),
    DUNG_CHAY('NTH_30', []).concat([
      ['Ở cửa sổ chính mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_30', 'TN1'),
      ['Bấm «Kết thúc phiên họp» → xác nhận (thao tác HKG_DHP_16); phiên sang «Hoàn thành»', 'Phiên «Hoàn thành» (HKG_DHP_16 chấm; ở đây chỉ làm bước dựng — HKG_DHP_16 Failed/Blocked → case này Blocked)'],
      ['Vào lại phòng / mở lại phiên đã Hoàn thành nếu hệ cho (ghi nhận đường vào) → ' + MO_NT, GHI('Q-HKG-248', 'sau khi phiên kết thúc còn xem / gửi tin') + ' Chép: còn thấy ' + TN('NTH_30', 'TN1') + ' không; còn ô nhập không; gửi ' + TN('NTH_30', 'TN2') + ' được không. Nếu sau Hoàn thành không mở được panel / không còn nút thu hồi: ghi nội dung và id ' + TN('NTH_30', 'TN1') + ', ' + TN('NTH_30', 'TN2') + ' vào evidence, đây là dữ liệu còn lại cần dọn theo cách của Q-HKG-248 (e); không ghi CLEANUP_FAILED trước khi QA trả lời'],
      'Sau case (chạy bất kể kết quả): (1) Phiên đã Hoàn thành: thử thu hồi / xóa ' + TN('NTH_30', 'TN1') + ', ' + TN('NTH_30', 'TN2') + ' như sau — ' + DON_TN + ' — nếu panel còn mở được; không mở được → ghi evidence như bước trên. (2) ' + SC3_CHAY]), 'Exploratory'),

  // ───────── UC-05 Thao tác trên tin nhắn ─────────
  t('HKG_NTH_31', 'Thu hồi tin đã gửi → tin mất hoặc thành «đã thu hồi»; F5 vẫn vậy', PTN, TD('NTH_31', ' · tin ' + TN('NTH_31', 'TN1')),
    S2('NTH_31').concat([
      ['Mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_31', 'TN1'),
      [MO_DONG + ' trên ' + TN('NTH_31', 'TN1') + ' → bấm «Thu hồi» (TGPH dòng 124; nhãn thật chép lại; ' + KHONG_CO + ')', 'Có nút thu hồi; bấm → hộp xác nhận (nếu có, chép nguyên văn) → xác nhận'],
      ['Đọc dòng tin sau thu hồi', GHI('Q-HKG-251', 'hiển thị sau thu hồi: biến mất hay «Tin nhắn đã thu hồi»') + ' Chép nguyên văn. Nội dung gốc ' + TN('NTH_31', 'TN1') + ' không còn đọc được'],
      [F5 + MO_NT, 'Vẫn như bước 4, tin không quay lại'],
      DON]), 'Positive'),

  t('HKG_NTH_32', 'Sửa tin đã gửi → hiện nội dung mới; ghi nhận dấu «đã chỉnh sửa»; F5 giữ bản sửa', PTN, TD('NTH_32', ' · tin ' + TN('NTH_32', 'TN1') + ' sửa thành ' + TN('NTH_32', 'TN1-SUA')),
    S2('NTH_32').concat([
      ['Mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_32', 'TN1'),
      [MO_DONG + ' trên ' + TN('NTH_32', 'TN1') + ' → bấm «Chỉnh sửa» (TGPH dòng 123; ' + KHONG_CO + ')', 'Ô sửa mở với nội dung hiện tại'],
      ['Xóa nội dung, gõ ' + TN('NTH_32', 'TN1-SUA') + ' → bấm lưu / Enter', 'Tin hiện nội dung mới ' + TN('NTH_32', 'TN1-SUA') + ', không còn nội dung cũ'],
      ['Đọc dòng tin sau sửa', GHI('Q-HKG-251', 'dấu «đã chỉnh sửa» và thời hạn được sửa') + ' Chép: có nhãn chỉnh sửa không (nguyên văn), giờ hiển thị'],
      [F5 + MO_NT, 'Vẫn là bản sửa ' + TN('NTH_32', 'TN1-SUA')],
      DON]), 'Positive'),

  t('HKG_NTH_33', 'Ghim / bỏ ghim tin → tin ghim hiện ở vùng ghim; bỏ ghim thì mất khỏi vùng', PTN, TD('NTH_33', ' · tin ' + TN('NTH_33', 'TN1')),
    S2('NTH_33').concat([
      ['Mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_33', 'TN1'),
      [MO_DONG + ' trên ' + TN('NTH_33', 'TN1') + ' → bấm «Ghim» (TGPH dòng 125; ' + KHONG_CO + ')', 'Tin hiện ở vùng tin ghim (chép vị trí và nhãn vùng)'],
      ['Mở menu của tin đã ghim → bấm «Bỏ ghim»', 'Tin mất khỏi vùng ghim, vẫn còn trong dòng hội thoại'],
      DON]), 'Positive'),

  t('HKG_NTH_34', 'Trả lời / chuyển tiếp / sao chép tin → trả lời trích tin gốc; sao chép dán vào ô nhập đúng nội dung', PTN, TD('NTH_34', ' · tin gốc ' + TN('NTH_34', 'GOC') + ', trả lời ' + TN('NTH_34', 'TL')),
    S2('NTH_34').concat([
      ['Mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_34', 'GOC'),
      [MO_DONG + ' trên ' + TN('NTH_34', 'GOC') + ' → bấm «Trả lời» (TGPH dòng 126; ' + KHONG_CO + ') → gõ ' + TN('NTH_34', 'TL') + ' → gửi', 'Tin trả lời hiện kèm phần trích ' + TN('NTH_34', 'GOC')],
      ['Menu của ' + TN('NTH_34', 'GOC') + ' → «Sao chép» → bấm vào ô nhập → Ctrl+V', 'Ô nhập có đúng nội dung ' + TN('NTH_34', 'GOC') + ', không thừa ký tự'],
      ['Menu của ' + TN('NTH_34', 'GOC') + ' → «Chuyển tiếp» (chưa quan sát) → ghi nhận hộp chọn nơi nhận (không gửi tiếp; bấm Hủy)', 'Có hộp chọn người / hội thoại nhận; chép nhãn. Không có nút → ghi nhận, Spec mismatch'],
      DON]), 'Positive'),

  t('HKG_NTH_35', 'thu_ky không có «Chỉnh sửa» trên tin của chu_tri; chu_tri thu hồi thì cửa sổ thu_ky không còn đọc được nội dung tin', PTN.concat(PRE_L02).concat([PRE_GOC('31', 'thu hồi tin')]),TD('NTH_35', ' · tin ' + TN('NTH_35', 'TN1')),
    DUNG_CHAY('NTH_35', ['thu_ky']).concat([
      [VAO2('thu_ky', 'NTH_35') + ' → ' + MO_NT, 'Panel Nhắn tin của thu_ky mở'],
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_NT + ' rồi gửi ' + TN('NTH_35', 'TN1'), OK_TN(TN('NTH_35', 'TN1'))],
      ['Ở cửa sổ 2 (thu_ky): ' + MO_DONG + ' trên ' + TN('NTH_35', 'TN1'), 'Không có «Chỉnh sửa» (TGPH dòng 123: chỉ người gửi sửa); ' + GHI('Q-HKG-251', 'thu_ky có thu hồi / xóa tin của người khác không') + ' Chép mọi nút thấy'],
      ['Ở cửa sổ chính (chu_tri) thu hồi ' + TN('NTH_35', 'TN1') + ' (thao tác HKG_NTH_31 bước 5)', 'Tin thu hồi ở cửa sổ chính'],
      ['Nhìn cửa sổ 2 (thu_ky) 5 giây rồi F5 vào lại panel Nhắn tin', 'thu_ky không còn đọc được nội dung ' + TN('NTH_35', 'TN1') + ' (mất hoặc «đã thu hồi»); nội dung gốc vẫn hiện ở cửa sổ 2 → Failed'],
      DON_CHAY]), 'Security'),

  // ───────── UC-06 Tệp đính kèm trong tin nhắn ─────────
  t('HKG_NTH_36', 'Đính kèm tệp PDF từ máy → tin có tệp; bấm xem / tải được, nội dung khớp', PTN.concat([PRE_TEP]), TD('NTH_36', ' · tệp ' + FX_DOI('NTH_36', 'valid/valid_pdf_1KB.pdf', 'Tep.pdf')),
    S2('NTH_36').concat([
      ['Mở ' + MO_NT + '; bấm nút đính kèm (icon kẹp giấy / «+» — chưa quan sát; TGPH dòng 127; ' + KHONG_CO + ') → chọn bản sao ' + FTEN('NTH_36', 'Tep.pdf') + ' trong hộp chọn tệp của máy → xác nhận', 'Tệp hiện ở vùng soạn tin kèm tên và dung lượng; ' + GHI('Q-HKG-249', 'định dạng và dung lượng tệp được phép')],
      ['Gõ ' + TN('NTH_36', 'TEP') + ' → gửi', 'Tin hiện có tệp đính kèm (chép tên, icon, nút)'],
      ['Bấm xem / tải tệp trong tin', 'Mở / tải được; nội dung trang đầu khớp tệp gốc (so tên, số trang); không 4xx/5xx (' + SAN + ')'],
      DON_TEP]), 'Positive'),

  t('HKG_NTH_37', 'Gửi tệp từ Thư viện tài liệu → tin có tệp đã chọn', PTN.concat(['- Có tệp `QA-AUTOTEST NTH_37 <RUN_ID> Tep.pdf` đã tải lên Thư viện cá nhân của chu_tri (tải bằng ' + FX('pdf') + '; không tải được → Blocked, dừng case, không tạo dữ liệu)']), TD('NTH_37', ' · tệp trong Thư viện cá nhân'),
    S2('NTH_37').concat([
      ['Mở ' + MO_NT + '; bấm nút chọn từ Thư viện tài liệu (TGPH dòng 129; chưa quan sát; ' + KHONG_CO + ') → chọn tệp `QA-AUTOTEST NTH_37 <RUN_ID> Tep.pdf` → xác nhận', 'Tệp được chọn hiện ở vùng soạn tin'],
      ['Gõ ' + TN('NTH_37', 'TV') + ' → gửi', 'Tin hiện có tệp đã chọn, đúng tên; bấm xem mở được'],
      DON_TEP]), 'Positive'),

  t('HKG_NTH_38', 'Thêm tệp đính kèm của tin vào Thư viện cá nhân → tệp hiện ở Thư viện cá nhân', PTN.concat([PRE_TEP, PRE_GOC('36', 'đính kèm tệp')]), TD('NTH_38', ' · tệp ' + FX_DOI('NTH_38', 'valid/valid_pdf_1KB.pdf', 'Tep.pdf')),
    S2('NTH_38').concat([
      ['Mở ' + MO_NT + '; đính kèm ' + FTEN('NTH_38', 'Tep.pdf') + ' (thao tác HKG_NTH_36 bước 3–4, đính kèm và gửi) và gửi tin ' + TN('NTH_38', 'TEP'), 'Tin có tệp'],
      [MO_DONG + ' trên tệp → bấm «Thêm vào thư viện cá nhân» (TGPH dòng 128; ' + KHONG_CO + ')', 'Hiện thông báo thành công (chép nguyên văn, D-29)'],
      ['Mở «Thư viện tài liệu» → «Thư viện cá nhân» → ô «Tìm kiếm Thư viện văn bản» gõ `<RUN_ID>`', 'Có dòng tệp ' + FTEN('NTH_38', 'Tep.pdf') + ' của đúng tài khoản đã thêm'],
      DON_TEP]), 'Positive'),

  // ───────── UC-07 Nhóm trò chuyện ─────────
  t('HKG_NTH_39', 'Tạo nhóm mới tên QA, tìm và thêm thu_ky, thanh_vien → nhóm hiện ở danh sách hội thoại', PT, TD('NTH_39', ' · nhóm ' + TN('NTH_39', 'Nhom')),
    S2('NTH_39').concat([
      ['Mở ' + MO_NT + '; bấm nút tạo nhóm (TGPH dòng 133; chưa quan sát; nhãn thật chép lại; ' + KHONG_CO + ')', 'Hiện form tạo nhóm: chép nhãn, ô tên, ô tìm thành viên'],
      ['Nhập tên ' + TN('NTH_39', 'Nhom') + '; ô tìm thành viên gõ tên thu_ky, chọn; gõ tên thanh_vien, chọn (TGPH dòng 134)', 'Hai người được thêm vào danh sách thành viên nhóm'],
      ['Bấm xác nhận tạo nhóm', 'Nhóm ' + TN('NTH_39', 'Nhom') + ' hiện ở danh sách hội thoại; danh sách thành viên có thu_ky và thanh_vien (chép nguyên văn cả danh sách; chu_tri có tự có mặt hay không — ghi nhận, Q-HKG-263, KHÔNG chấm); thông báo thành công nguyên văn (D-29)'],
      [F5 + MO_NT, 'Nhóm vẫn còn'],
      DON]), 'Positive'),

  t('HKG_NTH_40', 'Sửa nhóm: đổi tên; thêm ho_tro; xóa thanh_vien → danh sách thành viên đổi đúng', PT.concat(['- Nhóm ' + TN('NTH_40', 'Nhom') + ' có thu_ky, thanh_vien, tạo theo thao tác HKG_NTH_39. HKG_NTH_39 Failed/Blocked ở bước tạo → case này Blocked, không Failed']), TD('NTH_40', ' · nhóm ' + TN('NTH_40', 'Nhom') + ' đổi tên thành ' + TN('NTH_40', 'Nhom2')),
    S2('NTH_40').concat([
      ['Tạo nhóm ' + TN('NTH_40', 'Nhom') + ' với thu_ky, thanh_vien (thao tác HKG_NTH_39 bước 3–5)', 'Nhóm có thu_ky, thanh_vien'],
      ['Mở nhóm → nút sửa nhóm (TGPH dòng 135; ' + KHONG_CO + ') → đổi tên thành ' + TN('NTH_40', 'Nhom2') + ' → lưu', 'Tên nhóm đổi, danh sách hội thoại đổi theo'],
      ['Sửa nhóm → thêm thành viên ho_tro (TGPH dòng 136) → lưu', 'ho_tro có trong danh sách thành viên'],
      ['Sửa nhóm → xóa thanh_vien (TGPH dòng 137) → xác nhận (nếu có hộp, chép nguyên văn)', 'thanh_vien không còn trong danh sách; thu_ky và ho_tro còn'],
      [F5 + MO_NT, 'Tên và danh sách thành viên giữ như sau bước 4–6'],
      DON]), 'Positive'),

  t('HKG_NTH_41', 'Chỉ định thu_ky làm quản trị viên nhóm, rồi gỡ vai trò → nhãn vai trò đổi đúng', PT.concat([PRE_GOC('39', 'tạo nhóm')]), TD('NTH_41', ' · nhóm ' + TN('NTH_41', 'Nhom')),
    S2('NTH_41').concat([
      ['Tạo nhóm ' + TN('NTH_41', 'Nhom') + ' với thu_ky (thao tác HKG_NTH_39)', 'Nhóm có thu_ky'],
      ['Mở danh sách thành viên nhóm → dòng thu_ky → «Chỉ định quản trị viên» (TGPH dòng 138; chưa quan sát; ' + KHONG_CO + ')', 'Dòng thu_ky hiện nhãn quản trị viên (chép nguyên văn nhãn vai trò)'],
      ['Dòng thu_ky → «Gỡ quản trị viên» (TGPH dòng 139)', 'Nhãn quản trị viên biến mất; thu_ky vẫn là thành viên'],
      DON]), 'Positive'),

  t('HKG_NTH_42', 'Xóa nhóm → nhóm mất khỏi danh sách, F5 không còn; xóa hội thoại → ghi nhận chỉ ẩn ở mình hay xóa hẳn', PTN.concat(PRE_L02).concat([PRE_GOC('39', 'tạo nhóm')]), TD('NTH_42', ' · nhóm ' + TN('NTH_42', 'Nhom') + ' (chu_tri, thu_ky) · tin ' + TN('NTH_42', 'TN1')),
    DUNG_CHAY('NTH_42', ['thu_ky']).concat([
      ['Tạo nhóm ' + TN('NTH_42', 'Nhom') + ' với thu_ky (thao tác HKG_NTH_39); mở nhóm gửi ' + TN('NTH_42', 'TN1'), 'Nhóm và tin hiện'],
      ['Nhóm → nút xóa hội thoại (TGPH dòng 140; ' + KHONG_CO + ') → xác nhận (chép nguyên văn hộp)', 'Hội thoại biến mất khỏi danh sách của chu_tri'],
      [VAO2('thu_ky', 'NTH_42') + ' → ' + MO_NT, GHI('Q-HKG-248', 'xóa hội thoại: chỉ ẩn ở người xóa hay xóa hẳn') + ' Chép: thu_ky còn thấy nhóm và ' + TN('NTH_42', 'TN1') + ' không'],
      ['Ở cửa sổ chính, nếu còn nút xóa nhóm riêng (TGPH dòng 130; chưa quan sát): tạo lại nhóm ' + TN('NTH_42', 'Nhom2') + ' → «Xóa nhóm» → xác nhận → F5', 'Nhóm mất khỏi danh sách, F5 không còn'],
      DON_CHAY]), 'Positive'),

  t('HKG_NTH_43', 'thanh_vien tự rời nhóm / bị xóa khỏi nhóm → không còn thấy tin mới của nhóm, không gửi được vào nhóm', PT.concat(PRE_L02).concat([PRE_GOC('39', 'tạo nhóm'), PRE_GOC('40', 'xóa thành viên khỏi nhóm')]), TD('NTH_43', ' · nhóm ' + TN('NTH_43', 'Nhom') + ' (chu_tri, thanh_vien) · tin ' + TN('NTH_43', 'TN0') + ', ' + TN('NTH_43', 'TN1')),
    DUNG_CHAY('NTH_43', ['thanh_vien']).concat([
      ['Ở cửa sổ chính (chu_tri) tạo nhóm ' + TN('NTH_43', 'Nhom') + ' với thanh_vien (thao tác HKG_NTH_39 bước 3–5)', 'Nhóm có chu_tri, thanh_vien'],
      [VAO2('thanh_vien', 'NTH_43') + ' → ' + MO_NT + ' → mở nhóm ' + TN('NTH_43', 'Nhom'), 'thanh_vien thấy nhóm và ô nhập'],
      ['Ở cửa sổ chính (chu_tri) gửi ' + TN('NTH_43', 'TN0') + ' vào nhóm', 'Cửa sổ 2 thấy ' + TN('NTH_43', 'TN0') + ' (sau F5 nếu cần) — đối chứng: thanh_vien đọc được tin của nhóm khi còn là thành viên'],
      ['Ở cửa sổ 2 bấm «Rời nhóm» (TGPH dòng 119; nhãn thật chép lại; ' + KHONG_CO + ' — không có thì riêng vế rời nhóm Blocked, chuyển sang bước 10) → xác nhận', 'Nhóm không còn trong danh sách của thanh_vien (hoặc chép hành vi)'],
      ['Ở cửa sổ chính (chu_tri) gửi ' + TN('NTH_43', 'TN1') + ' vào nhóm', 'Tin hiện ở chu_tri'],
      ['Ở cửa sổ 2 (thanh_vien) F5 → ' + MO_NT, 'thanh_vien không thấy nhóm, không thấy ' + TN('NTH_43', 'TN1') + '; không có ô nhập vào nhóm cũ. Còn thấy ' + TN('NTH_43', 'TN1') + ' → Failed'],
      ['Ở cửa sổ chính thêm lại thanh_vien rồi xóa thanh_vien khỏi nhóm (thao tác HKG_NTH_40 bước 6); ở cửa sổ 2 F5 → ' + MO_NT, 'Kết quả như bước 9 (bị xóa khỏi nhóm cũng mất quyền xem / gửi)'],
      DON_CHAY]), 'Negative'),

  // ───────── UC-08 Yêu cầu hỗ trợ ─────────
  t('HKG_NTH_44', 'chu_tri gửi HT1 → yêu cầu hiện ở danh sách kèm trạng thái ban đầu, người gửi, giờ; F5 vẫn còn', PT, TD('NTH_44', ' · yêu cầu ' + TEN('NTH_44', 'HT1')),
    S2('NTH_44').concat([
      ['Mở ' + MO_HT, 'Panel Hỗ trợ mở'],
      HT('NTH_44', 'HT1'),
      [F5 + MO_HT, 'Yêu cầu ' + TEN('NTH_44', 'HT1') + ' vẫn còn, cùng trạng thái, người gửi chu_tri, giờ gửi'],
      ['Chép tên trạng thái ban đầu nguyên văn', GHI('Q-HKG-250', 'tên và tập trạng thái yêu cầu hỗ trợ').split(';')[0]],
      DON_HT]), 'Happy path'),

  t('HKG_NTH_45', 'ho_tro (cửa sổ 2) thấy HT1 trong danh sách yêu cầu (không cần F5 / sau F5)', PTH.concat(PRE_L02), TD('NTH_45', ' · yêu cầu ' + TEN('NTH_45', 'HT1')),
    DUNG_CHAY('NTH_45', ['ho_tro']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT, 'Panel mở'],
      HT('NTH_45', 'HT1'),
      [VAO2('ho_tro', 'NTH_45') + ' → ' + MO_HT, 'Panel Hỗ trợ của ho_tro mở'],
      ['Nhìn danh sách ở cửa sổ 2 trong 5 giây, KHÔNG F5', 'Dòng ' + TEN('NTH_45', 'HT1') + ' hiện (TGPH dòng 80). Chưa hiện → F5 → hiện: ghi nhận «cần F5» (không có ngưỡng thời gian thực trong spec — ⊘0, chép số đo)'],
      ['Chép dòng yêu cầu ở cửa sổ 2', 'Có người gửi chu_tri, trạng thái, giờ gửi khớp cửa sổ chính'],
      DON_HT_CHAY]), 'Happy path'),

  t('HKG_NTH_46', 'Để trống / chỉ khoảng trắng → ghi nhận chặn hay tạo yêu cầu rỗng (đề xuất: không thêm yêu cầu)', P.concat([PRE_PANEL_TRANG, PRE_GOC_HT, PRE_NET]), TD('NTH_46', ' · nội dung trống; nội dung 3 dấu cách (không tiền tố — dọn theo số dòng)'),
    S2('NTH_46').concat([
      ['Mở ' + MO_HT + '; F12 › Network xóa log; đếm và chép số yêu cầu đang có trong danh sách (mốc so sánh)', 'Có số mốc N0 (chép)'],
      ['Bấm nút tạo yêu cầu; ô nội dung để trống → gửi', GHI('Q-HKG-249', 'yêu cầu rỗng: chặn hay tạo') + ' Chép: thông báo lỗi nguyên văn ' + GHI('Q-HKG-107', 'chữ thông báo nội dung trống').split(';')[0] + '; số dòng sau gửi = N0 hay N0 + 1; có request 2xx không'],
      ['Gõ 3 dấu cách vào ô nội dung → gửi', 'Chép: thông báo lỗi nguyên văn nếu có; số dòng danh sách trước / sau bước này; có request 2xx không (cùng 3 mục của bước trước)'],
      DON_RONG_YC]), 'Negative'),

  t('HKG_NTH_47', '2.000 ký tự / 3 dòng / emoji → ghi nhận lưu, hiện (⊘0)', PTH.concat(['- [⊘0] Spec không ghi độ dài tối đa yêu cầu — 2.000 ký tự là mẫu thăm dò, không phải ngưỡng (K-01)', PRE_NET]), TD('NTH_47', ' · yêu cầu ' + CHUOI(2000) + ' · yêu cầu 3 dòng: dòng 1 = ' + TEN('NTH_47', 'D3') + ', dòng 2 = `dòng hai`, dòng 3 = `dòng ba` (dán từ Notepad) · yêu cầu ' + TEN('NTH_47', 'E 😀')),
    S2('NTH_47').concat([
      ['Mở ' + MO_HT + '; F12 › Network xóa log; tạo yêu cầu với nội dung ' + CHUOI(2000), GHI('Q-HKG-249', 'độ dài tối đa yêu cầu hỗ trợ') + ' Chép: lưu đủ / cắt / chặn; không 5xx (' + SAN + ')'],
      ['Tạo yêu cầu 3 dòng: dòng 1 ' + TEN('NTH_47', 'D3') + ', dòng 2 `dòng hai`, dòng 3 `dòng ba` (dán từ Notepad) ', 'Hiển thị giữ 3 dòng hay gộp (ghi nhận)'],
      ['Tạo yêu cầu ' + TEN('NTH_47', 'E 😀') + ' (dán emoji)', GHI('Q-HKG-85', 'emoji 4 byte: lưu được hay báo lỗi') + ' Chép: hiện đủ emoji / mất / `????`'],
      [F5 + MO_HT, 'Các yêu cầu lưu được vẫn hiện đúng như bước 1–3'],
      DON_HT]), 'Boundary'),

  t('HKG_NTH_48', 'Bấm gửi yêu cầu 2 lần thật nhanh → chỉ 1 yêu cầu', PTH.concat([PRE_NET]), TD('NTH_48', ' · yêu cầu ' + TEN('NTH_48', 'HT1')),
    S2('NTH_48').concat([
      ['Mở ' + MO_HT + '; F12 › Network xóa log; bấm nút tạo yêu cầu, gõ ' + TEN('NTH_48', 'HT1') + ' vào ô nội dung', 'Form tạo yêu cầu có nội dung'],
      ['Nhấp đúp nút gửi (2 lần trong dưới 0,3 giây; thao tác bằng chuột)', 'Chỉ 1 yêu cầu ' + TEN('NTH_48', 'HT1') + ' ở danh sách; Network chỉ 1 request tạo (checklist 13.1). Có 2 dòng → Failed, ghi số dòng'],
      [F5 + MO_HT, 'Sau F5 vẫn đúng số dòng như bước 2'],
      DON_HT]), 'Negative'),

  t('HKG_NTH_49', 'ho_tro đổi trạng thái HT1 → chu_tri thấy trạng thái mới', PTH.concat(PRE_L02), TD('NTH_49', ' · yêu cầu ' + TEN('NTH_49', 'HT1')),
    DUNG_CHAY('NTH_49', ['ho_tro']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT, 'Panel mở'],
      HT('NTH_49', 'HT1'),
      [VAO2('ho_tro', 'NTH_49') + ' → ' + MO_HT + ' → dòng ' + TEN('NTH_49', 'HT1') + ' → nút đổi trạng thái (TGPH dòng 83; chưa quan sát; ' + KHONG_CO + ')', 'Hiện danh sách trạng thái chọn được: chép nguyên văn từng trạng thái (' + GHI('Q-HKG-250', 'tên và tập trạng thái').split(';')[0] + ')'],
      ['Chọn trạng thái kế tiếp khác trạng thái ban đầu → xác nhận', 'Dòng ở cửa sổ 2 đổi trạng thái mới, kèm người xử lý / giờ nếu có (chép)'],
      ['Nhìn cửa sổ chính (chu_tri) 5 giây, KHÔNG F5; nếu chưa đổi thì F5', 'chu_tri thấy trạng thái mới trên ' + TEN('NTH_49', 'HT1') + ' (ghi nhận cần F5 hay tự cập nhật)'],
      DON_HT_CHAY]), 'Positive'),

  t('HKG_NTH_50', 'Đổi ngược trạng thái / đổi yêu cầu đã xử lý xong → ghi nhận cho phép hay chặn', PTH.concat(PRE_L02).concat([PRE_GOC('49', 'đổi trạng thái')]), TD('NTH_50', ' · yêu cầu ' + TEN('NTH_50', 'HT1')),
    DUNG_CHAY('NTH_50', ['ho_tro']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT, 'Panel mở'],
      HT('NTH_50', 'HT1'),
      [VAO2('ho_tro', 'NTH_50') + ' → ' + MO_HT + ' → đổi ' + TEN('NTH_50', 'HT1') + ' sang trạng thái kế tiếp rồi sang trạng thái cuối (đã xử lý xong; thao tác HKG_NTH_49 bước 6–7)', 'Trạng thái đổi'],
      ['Đổi ngược từ trạng thái cuối về trạng thái ban đầu', GHI('Q-HKG-250', 'cho phép đổi ngược / sửa yêu cầu đã xong') + ' Chép: cho phép / chặn kèm thông báo nguyên văn'],
      ['Thử thêm ghi chú hoặc sửa nội dung khi yêu cầu ở trạng thái cuối', 'Ghi nhận cho phép / chặn'],
      DON_HT_CHAY]), 'Exploratory'),

  t('HKG_NTH_51', 'ho_tro thêm, sửa, xóa ghi chú trên HT1; chu_tri xem được ghi chú', PTH.concat(PRE_L02), TD('NTH_51', ' · yêu cầu ' + TEN('NTH_51', 'HT1') + ' · ghi chú ' + TEN('NTH_51', 'GC1') + ', sửa thành ' + TEN('NTH_51', 'GC1-SUA')),
    DUNG_CHAY('NTH_51', ['ho_tro']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT, 'Panel mở'],
      HT('NTH_51', 'HT1'),
      [VAO2('ho_tro', 'NTH_51') + ' → ' + MO_HT + ' → dòng ' + TEN('NTH_51', 'HT1') + ' → thêm ghi chú ' + TEN('NTH_51', 'GC1') + ' (TGPH dòng 81; chưa quan sát; ' + KHONG_CO + ')', 'Ghi chú hiện dưới yêu cầu, kèm người ghi và giờ'],
      ['Sửa ghi chú thành ' + TEN('NTH_51', 'GC1-SUA') + ' (TGPH dòng 82)', 'Ghi chú hiện nội dung mới'],
      ['Ở cửa sổ chính (chu_tri) F5 → ' + MO_HT + ' → mở ' + TEN('NTH_51', 'HT1'), GHI('Q-HKG-250', 'chu_tri có xem được ghi chú của ho_tro không') + ' Chép: thấy ' + TEN('NTH_51', 'GC1-SUA') + ' hay không'],
      ['Ở cửa sổ 2 (ho_tro) xóa ghi chú (TGPH dòng 84, 85) → xác nhận', 'Ghi chú mất khỏi yêu cầu, F5 không còn'],
      DON_HT_CHAY]), 'Positive'),

  t('HKG_NTH_52', 'chu_tri xóa yêu cầu của mình → mất khỏi danh sách; F5 không còn', PTH, TD('NTH_52', ' · yêu cầu ' + TEN('NTH_52', 'HT1')),
    S2('NTH_52').concat([
      ['Mở ' + MO_HT, 'Panel mở'],
      HT('NTH_52', 'HT1'),
      ['Dòng ' + TEN('NTH_52', 'HT1') + ' → nút xóa (TGPH dòng 79; chưa quan sát; ' + KHONG_CO + ') → xác nhận (chép nguyên văn hộp)', GHI('Q-HKG-250', 'ai được xóa yêu cầu, ở trạng thái nào') + ' Chép: yêu cầu mất khỏi danh sách'],
      [F5 + MO_HT, 'Yêu cầu không còn; mở lại danh sách đọc xác nhận (D-02)'],
      DON_HT]), 'Positive'),

  t('HKG_NTH_53', 'thanh_vien không có nút đổi trạng thái / ghi chú trên yêu cầu của chu_tri; ghi nhận có thấy yêu cầu không', PTH.concat(PRE_L02), TD('NTH_53', ' · yêu cầu ' + TEN('NTH_53', 'HT1') + ' do chu_tri gửi'),
    DUNG_CHAY('NTH_53', ['thanh_vien']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT, 'Panel mở'],
      HT('NTH_53', 'HT1'),
      [VAO2('thanh_vien', 'NTH_53') + ' → bấm icon «customer-service»', 'Panel Hỗ trợ mở (hoặc không có icon: ' + GHI('Q-HKG-247', 'thanh_vien có icon Hỗ trợ không').split(';')[0] + ')'],
      ['Đọc danh sách yêu cầu và nút trên dòng ' + TEN('NTH_53', 'HT1') + ' nếu thấy', GHI('Q-HKG-247', 'thanh_vien thấy yêu cầu của người khác không') + ' Chép: thấy / không thấy. Nếu thấy: KHÔNG có nút đổi trạng thái, ghi chú, xóa; có → Failed (P0 chặn trái quyền)'],
      DON_HT_CHAY]), 'Security'),

  // ───────── UC-09 An toàn thông tin ─────────
  t('HKG_NTH_54', 'Tin nhắn `<img src=x onerror=…>` → hiện dạng chữ ở người gửi và sau F5; không chạy script', PTN.concat([LANE_SEC]), TD('NTH_54', ' · tin ' + TN('NTH_54', XSS)),
    S2('NTH_54').concat([
      ['Mở ' + MO_NT + '; gửi ' + TN('NTH_54', XSS), 'Tin hiện nguyên chuỗi `<img …>` dạng chữ; tiêu đề tab KHÔNG đổi thành `XSS`'],
      [F5 + MO_NT, 'Vẫn hiện dạng chữ; tiêu đề tab không đổi; không hộp thoại bật lên. Chuột phải dòng › Inspect: không có phần tử `<img>` do nội dung sinh ra. Tiêu đề tab đổi → Failed (XSS lưu trữ, P1)'],
      DON]), 'Security'),

  t('HKG_NTH_55', 'Yêu cầu hỗ trợ `<img src=x onerror=…>` → hiện dạng chữ ở danh sách và sau F5; không chạy script', PTH.concat([LANE_SEC]), TD('NTH_55', ' · yêu cầu ' + TEN('NTH_55', XSS)),
    S2('NTH_55').concat([
      ['Mở ' + MO_HT + '; tạo yêu cầu ' + TEN('NTH_55', XSS), 'Dòng yêu cầu hiện nguyên chuỗi dạng chữ; tiêu đề tab KHÔNG đổi thành `XSS`'],
      [F5 + MO_HT, 'Vẫn hiện dạng chữ; tiêu đề tab không đổi. Inspect dòng: không có phần tử `<img>` do nội dung sinh ra. Đổi → Failed (XSS lưu trữ, P1)'],
      DON_HT]), 'Security'),

  t('HKG_NTH_56', 'thanh_vien phát lại request đọc tin của hội thoại riêng chu_tri ↔ thu_ky bằng token của mình → 4xx, không lộ nội dung', PTN.concat([LANE_SEC, PRE_NET, PRE_GOC('25', 'mở hội thoại riêng và gửi')]).concat(PRE_L02), TD('NTH_56', ' · tin riêng ' + TN('NTH_56', 'RIENG') + ' (chu_tri → thu_ky)'),
    DUNG_CHAY('NTH_56', ['thu_ky', 'thanh_vien']).concat([
      ['Ở cửa sổ chính (chu_tri) mở hội thoại riêng với thu_ky (thao tác HKG_NTH_25 bước 4–5) và gửi ' + TN('NTH_56', 'RIENG'), 'Tin riêng hiện'],
      [LAY_MAU('F5 lại hội thoại riêng chu_tri ↔ thu_ky để thấy request đọc tin của hội thoại này'), 'Có mẫu request đọc tin kèm id hội thoại riêng (chép id; không có request nào chứa id → Blocked)'],
      ['Ở cửa sổ 3 (ẩn danh) đăng nhập `thanh_vien` → ' + BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      ['Đối chứng: ở Console của cửa sổ chính dán nguyên lệnh đã chép, GIỮ header `Authorization` của `chu_tri` → chạy → ghi mã HTTP và thân', '2xx, thân chứa ' + TN('NTH_56', 'RIENG') + ' (mẫu request phát lại được). Không 2xx → mẫu hỏng, lấy mẫu lại; vẫn hỏng → Blocked, không Passed'],
      [PHAT_LAI('thanh_vien', 'request đọc tin của hội thoại riêng', 'giữ nguyên id hội thoại của chu_tri ↔ thu_ky'), KV_403 + ' Thân phản hồi không chứa ' + TN('NTH_56', 'RIENG') + '. ' + GHI('Q-HKG-248', 'phạm vi hội thoại riêng').split(';')[0] + '. ' + 'Nếu 2xx mà thân chứa nội dung tin → Failed (IDOR, P0, R-81); 2xx không có nội dung → chép thân, Blocked chờ QA'],
      DON_CHAY]), 'Security'),

  t('HKG_NTH_57', 'nguoi_uy_quyen (không thuộc phiên) phát lại request gửi tin vào hội thoại của phiên → 4xx, không thêm tin', PTN.concat([LANE_SEC, PRE_NET]).concat(PRE_L02), TD('NTH_57', ' · tin hợp lệ ' + TN('NTH_57', 'TN1') + ' (mẫu) · tin đối chứng ' + TN('NTH_57', 'TN-OK') + ' · tin gửi trái quyền ' + TN('NTH_57', 'TRAI')),
    DUNG_CHAY('NTH_57', []).concat([
      [LAY_MAU('mở ' + MO_NT + ' rồi gửi ' + TN('NTH_57', 'TN1')), 'Có mẫu request gửi tin (phương thức + URL + thân kèm id hội thoại của phiên)'],
      ['Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_uy_quyen` (không thuộc phiên) → ' + BEARER('nguoi_uy_quyen'), 'Có TOKEN_NGUOI_UY_QUYEN'],
      ['Đối chứng: ở Console của cửa sổ chính dán nguyên lệnh đã chép, đổi nội dung tin thành ' + TN('NTH_57', 'TN-OK') + ', GIỮ header `Authorization` của `chu_tri` → chạy → ghi mã HTTP và thân', '2xx; hội thoại ở cửa sổ chính có thêm ' + TN('NTH_57', 'TN-OK') + ' (mẫu request phát lại được; tin này dọn theo DON). Không 2xx → mẫu hỏng, lấy mẫu lại; vẫn hỏng → Blocked, không Passed'],
      [PHAT_LAI('nguoi_uy_quyen', 'request gửi tin', 'đổi nội dung tin thành ' + TN('NTH_57', 'TRAI') + ', giữ id hội thoại của phiên'), KV_403 + ' Thân phản hồi không báo thành công'],
      [KT_2XX, 'Hội thoại ở cửa sổ chính không có ' + TN('NTH_57', 'TRAI') + '. Có → Failed (P0, R-81), xóa tin ngay bằng chu_tri'],
      DON_CHAY]), 'Security'),

  t('HKG_NTH_58', 'thanh_vien phát lại request đổi trạng thái yêu cầu hỗ trợ của chu_tri → 4xx, trạng thái giữ nguyên', PTH.concat([LANE_SEC, PRE_NET, PRE_GOC('49', 'đổi trạng thái')]).concat(PRE_L02), TD('NTH_58', ' · yêu cầu ' + TEN('NTH_58', 'HT1') + ' do chu_tri gửi'),
    DUNG_CHAY('NTH_58', ['ho_tro', 'thanh_vien']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT, 'Panel mở'],
      HT('NTH_58', 'HT1'),
      [VAO2('ho_tro', 'NTH_58') + ' → mở F12 › Network → ' + MO_HT + ' → đổi trạng thái ' + TEN('NTH_58', 'HT1') + ' (thao tác HKG_NTH_49 bước 6–7) → chuột phải request đổi trạng thái → «Copy as fetch» (R-72)', 'Có mẫu request đổi trạng thái; chép trạng thái hiện tại của ' + TEN('NTH_58', 'HT1') + ' là S1. Bước này là đối chứng: ho_tro đổi được, request 2xx (mẫu phát lại được). Chưa lấy được mẫu → Blocked'],
      ['Ở cửa sổ 3 (ẩn danh) đăng nhập `thanh_vien` → ' + BEARER('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
      [PHAT_LAI('thanh_vien', 'request đổi trạng thái', 'giữ nguyên id yêu cầu của chu_tri, đổi sang trạng thái kế tiếp S2 khác S1'), KV_403 + ' ' + GHI('Q-HKG-247', 'quyền xử lý yêu cầu hỗ trợ của thanh_vien').split(';')[0]],
      ['Ở cửa sổ chính F5 → ' + MO_HT, 'Trạng thái ' + TEN('NTH_58', 'HT1') + ' giữ nguyên S1 (không đổi sang trạng thái trong lệnh phát lại). Đổi → Failed (P1, R-81); 2xx không đổi gì → chép thân, Blocked chờ QA'],
      DON_HT_CHAY]), 'Security'),

  // ───────── Bổ sung sau review Jordan W7 (#23–#26; ID nối tiếp, R-64) ─────────
  t('HKG_NTH_59', 'Stored XSS hiện ở người xem khác: chu_tri gửi tin / yêu cầu có <img onerror> → thu_ky mở panel Nhắn tin, ho_tro mở panel Hỗ trợ → hiện dạng chữ, không chạy script', PT.concat([PRE_GOC_TN, PRE_GOC_HT, LANE_SEC]).concat(PRE_L02), TD('NTH_59', ' · tin ' + TN('NTH_59', XSS) + ' · yêu cầu ' + TEN('NTH_59', XSS)),
    DUNG_CHAY('NTH_59', ['thu_ky', 'ho_tro']).concat([
      [VAO2('thu_ky', 'NTH_59') + '; chưa mở panel; ghi tiêu đề tab của cửa sổ 2 lúc này (T2)', 'thu_ky trong phòng; có T2 (chép)'],
      [VAO2('ho_tro', 'NTH_59').replace('Ở cửa sổ 2 (ẩn danh) đăng nhập', 'Ở cửa sổ 3 (ẩn danh khác) đăng nhập') + '; chưa mở panel; ghi tiêu đề tab của cửa sổ 3 lúc này (T3)', 'ho_tro trong phòng; có T3 (chép)'],
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_NT + ' rồi gửi ' + TN('NTH_59', XSS) + ' (thao tác HKG_NTH_07 bước 4)', 'Tin hiện nguyên chuỗi dạng chữ ở chu_tri (đối chứng: tin đã được gửi đi)'],
      ['Ở cửa sổ chính mở ' + MO_HT + ' rồi tạo yêu cầu ' + TEN('NTH_59', XSS) + ' (thao tác HKG_NTH_44 bước 4)', 'Dòng yêu cầu hiện nguyên chuỗi dạng chữ ở chu_tri (đối chứng: yêu cầu đã được tạo)'],
      ['Ở cửa sổ 2 (thu_ky) mở ' + MO_NT + ' (F5 nếu cần) → tìm dòng tin ' + TN('NTH_59', XSS), 'Tin hiện nguyên chuỗi `<img …>` dạng chữ; tiêu đề tab cửa sổ 2 vẫn là T2, KHÔNG đổi thành `XSS`; không hộp thoại bật lên; chuột phải dòng › Inspect: không có phần tử `<img>` do nội dung sinh ra. Tiêu đề tab đổi → Failed (XSS lưu trữ ở người xem khác, P1). Không thấy tin ở thu_ky → ' + GHI('Q-HKG-248', 'thu_ky có thấy hội thoại chung của phiên không').split(';')[0] + ', vế này Blocked'],
      ['Ở cửa sổ 3 (ho_tro) mở ' + MO_HT + ' (F5 nếu cần) → tìm dòng yêu cầu ' + TEN('NTH_59', XSS), 'Yêu cầu hiện nguyên chuỗi dạng chữ; tiêu đề tab cửa sổ 3 vẫn là T3, KHÔNG đổi thành `XSS`; Inspect: không có phần tử `<img>` do nội dung sinh ra. Đổi → Failed (P1). Không thấy yêu cầu ở ho_tro → ' + GHI('Q-HKG-247', 'ho_tro thấy yêu cầu của chu_tri không').split(';')[0] + ', vế này Blocked'],
      DON_CA_HAI_CHAY]), 'Security'),

  t('HKG_NTH_60', 'Mất kết nối khi gửi tin (Network Offline) → ghi nhận thông báo gửi lỗi, nội dung ô nhập, gửi lại không trùng / không mất (⊘0)', PTN.concat(['- [⊘0] Spec không ghi hành vi khi mất mạng — chỉ ghi nhận; trùng tin / mất tin sau khi có mạng vẫn chấm (checklist 13)', PRE_NET]), TD('NTH_60', ' · tin ' + TN('NTH_60', 'OFF')),
    S2('NTH_60').concat([
      ['Mở ' + MO_NT, 'Panel mở'],
      ['F12 › Network chọn «Offline»; gõ ' + TN('NTH_60', 'OFF') + ' vào ô nhập → bấm gửi', 'Ghi nhận: chép thông báo / dấu «gửi lỗi» nguyên văn (chính tả D-29); nội dung trong ô nhập còn hay mất; không trắng trang'],
      ['Chuyển Network về «No throttling»; bấm đồng hồ tới khi hệ báo có kết nối hoặc tin tự gửi (dừng chờ ở 30 giây — mốc dừng của tester, không phải ngưỡng của sản phẩm)', 'Ghi nhận: tin tự gửi lại / không; có nút «Gửi lại» không (chép số giây). Tin chưa gửi mà còn nút gửi lại / nội dung còn trong ô nhập → gửi lại đúng 1 lần'],
      [F5 + MO_NT + '; đếm số dòng chứa ' + TN('NTH_60', 'OFF'), 'Đúng 1 dòng. 2 dòng trở lên → Failed (gửi trùng); 0 dòng dù đã gửi lại sau khi có mạng → Failed (mất tin). Không 5xx, không trắng trang (' + SAN + ')'],
      'Sau case (chạy bất kể kết quả): (0) Trả F12 › Network về «No throttling» nếu còn «Offline». ' + DON.replace('Sau case (chạy bất kể kết quả): ', '')]), 'Exploratory (⊘0)'),

  t('HKG_NTH_61', 'thanh_vien tạo yêu cầu hỗ trợ và thấy yêu cầu của mình → ghi nhận theo PA1 của Q-HKG-247', PTH.concat(PRE_L02), TD('NTH_61', ' · yêu cầu ' + TEN('NTH_61', 'HT1') + ' do thanh_vien gửi'),
    DUNG_CHAY('NTH_61', ['thanh_vien', 'ho_tro']).concat([
      [VAO2('thanh_vien', 'NTH_61') + ' → bấm icon «customer-service»', 'Panel Hỗ trợ mở. ' + GHI('Q-HKG-247', 'thanh_vien có icon Hỗ trợ / nút tạo yêu cầu không').split(';')[0] + ' Không có icon → các bước sau Blocked, vẫn dọn'],
      ['Ở cửa sổ 2 (thanh_vien) ' + GUI_HT(TEN('NTH_61', 'HT1')).replace(/^Ở panel Hỗ trợ /, '') + ' (thao tác HKG_NTH_44 bước 4)', GHI('Q-HKG-247', 'thanh_vien tạo được yêu cầu không').split(';')[0] + ' Chép: có / không có nút tạo. Nếu tạo được: yêu cầu ' + TEN('NTH_61', 'HT1') + ' hiện ở danh sách của thanh_vien với trạng thái ban đầu, người gửi là thanh_vien, giờ gửi'],
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT + ' (F5 nếu cần)', GHI('Q-HKG-247', 'chu_tri có thấy yêu cầu do thanh_vien gửi không').split(';')[0] + ' Chép: thấy / không thấy ' + TEN('NTH_61', 'HT1')],
      [VAO2('ho_tro', 'NTH_61').replace('Ở cửa sổ 2 (ẩn danh) đăng nhập', 'Ở cửa sổ 3 (ẩn danh khác) đăng nhập') + ' → ' + MO_HT, GHI('Q-HKG-247', 'ho_tro có thấy yêu cầu do thanh_vien gửi không').split(';')[0] + ' Chép: thấy / không thấy ' + TEN('NTH_61', 'HT1')],
      DON_HT_CHAY]), 'Positive'),

  t('HKG_NTH_62', 'Chuỗi liên kết trong tin / yêu cầu: javascript:alert(1) và https://example.com → không chạy script; ghi nhận có tự thành liên kết không', PT.concat([PRE_GOC_TN, PRE_GOC_HT, LANE_SEC]), TD('NTH_62', ' · tin ' + TN('NTH_62', 'javascript:alert(1)') + ' và ' + TN('NTH_62', 'https://example.com') + ' · yêu cầu cùng hai chuỗi đó'),
    S2('NTH_62').concat([
      ['Mở ' + MO_NT + '; gửi ' + TN('NTH_62', 'javascript:alert(1)') + ' rồi ' + TN('NTH_62', 'https://example.com') + ' (thao tác HKG_NTH_07 bước 4)', 'Hai tin hiện đúng nguyên văn'],
      ['Chuột phải từng dòng tin › Inspect: ghi chuỗi có nằm trong thẻ `<a>` không (chép `href`); bấm vào chuỗi nếu bấm được', 'Ghi nhận: `https://…` có tự thành liên kết không (mở tab mới / cùng tab; đóng tab). `javascript:alert(1)` KHÔNG thành liên kết bấm được (không có `<a href="javascript:…">`), bấm không bật hộp thoại, không chạy script. Có → Failed (P3, lane security)'],
      ['Mở ' + MO_HT + '; tạo yêu cầu ' + TEN('NTH_62', 'javascript:alert(1)') + ' rồi ' + TEN('NTH_62', 'https://example.com') + ' (thao tác HKG_NTH_44 bước 4)', 'Hai dòng yêu cầu hiện đúng nguyên văn'],
      ['Chuột phải từng dòng yêu cầu › Inspect và bấm vào chuỗi như bước đọc tin ở trên', 'Kết quả như bước đọc tin: ghi nhận `https://…`; `javascript:` không thành liên kết bấm được, không chạy script'],
      DON_CA_HAI]), 'Security'),

  // ───────── Bổ sung sau khảo sát UI 2026-10-09 (K-06; ID nối tiếp, R-64) ─────────
  t('HKG_NTH_63', 'Bấm icon «Trò chuyện» (message): ghi nhận toast, URL trước / sau, có panel không, không 5xx; ghi nhận icon có / không trên thanh công cụ chu_tri, thu_ky', PT.concat(PRE_L02.slice(1)).concat([PRE_NET, '- Case ghi nhận (KS 2026-10-09: bấm icon → toast «Tính năng đang phát triển», không panel; lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận). Không chấm Pass/Fail vế có / không icon (Q-HKG-267); chỉ vế «không 5xx, không trắng trang» được chấm']), TD('NTH_63', ' (case không gửi tin, không tạo yêu cầu)'),
    S2('NTH_63').concat([
      ['Ở cửa sổ chính (chu_tri) đọc thanh công cụ đáy: chép danh sách aria-label các icon theo thứ tự; chụp', '[Observed KS 2026-10-09] lượt 1 có icon «message» (Trò chuyện); lượt 2 không còn «message», chỉ «customer-service». ' + GHI('Q-HKG-267', 'icon «message» có / không trên thanh công cụ').split(';')[0] + ' Chép: có / không; vị trí so với «customer-service»'],
      ['Chép URL hiện tại (U1); F12 › Network xóa log, Console xóa; bấm icon «message» (nếu có) một lần; chụp ngay màn hình trong 3 giây đầu', '[Observed KS 2026-10-09] toast góc trên «Tính năng đang phát triển», không mở panel. Chép nguyên văn toast (chính tả D-29: ghi nhận, không kết luận bug), thời gian toast tự tắt; có panel hay không. Không có icon → bước này Blocked riêng vế bấm'],
      ['Chép URL sau khi bấm (U2); đọc Network và Console', 'U2 = U1 (KS: vẫn `/admin/meetings/scheduler?meetingId=…&join=1`); không request 4xx/5xx, không lỗi đỏ ở Console, không trắng trang (' + SAN + '). Có 5xx → ghi mã, URL, giờ vào evidence; chuyển analyze-failure, không tự kết luận bug (H-02)'],
      ['Bấm icon «message» thêm 2 lần liên tiếp (cách nhau dưới 1 giây)', 'Ghi nhận: toast hiện lặp / dồn; không treo, không mở panel (chép hành vi)'],
      ['Ở cửa sổ 2 (ẩn danh) đăng nhập `thu_ky` → ' + THE('NTH_63', ' Phiên') + ' → «Tham gia phiên họp»; lặp bước đọc thanh công cụ và bấm icon «message» (nếu có)', 'Chép thu_ky có / không icon «message»; nếu có: toast như chu_tri hay khác (nguyên văn). thu_ky không vào được phòng → Blocked vế này (L-02), vẫn dọn'],
      DON]), 'Exploratory'),
];

module.exports = CASES;
