// Sheet «Nhắn tin & Hỗ trợ» — phần A: HKG_NTH_01…29 (UC-01 Lối vào · UC-02 Gửi tin · UC-03 Hội thoại · UC-04 Thời gian thực)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Cập nhật gia tăng sau KS 2026-10-09 (K-06): Nhắn tin chưa phát triển (toast) → lá cần panel Nhắn tin / tạo yêu cầu / ho_tro vào phòng chuyển Blocked qua tChan (nth-chung.js, giữ ID, chèn bước 1 kiểm chặn); panel Hỗ trợ đã Observed (R-75).
const { t: t0, GHI, GN, SAN, CHUOI, SPEC_MM, XN_TRUOC } = require('./_w7');
const {
  CHAT_CHUA_DEV, tChan, P, PH, TD, DUNG, OK_CB, MO_NT, MO_HT, VAO_X, OK_VAO, S2, DUNG_CHAY, VAO2, GUI_TN, OK_TN, F5,
  DON, DON_CHAY, DON_HT_CHAY, PRE_L02, PRE_PANEL, PRE_GOC_TN, TEN, PRE_GOC, PRE_NET, PRE_PANEL_TRANG, DON_RONG_TN,
} = require('./nth-chung');
const t = tChan(t0);

const PT = P.concat([PRE_PANEL]);
const PTN = PT.concat([PRE_GOC_TN]);
const PT_TRANG = P.concat([PRE_PANEL_TRANG]);
const TN = (m, hau) => TEN(m, hau);
const GUI = (m, hau) => [GUI_TN(TN(m, hau)), OK_TN(TN(m, hau))];
const NT_RONG = 'Ô nhập tin nhắn trống, không tạo dữ liệu';

const CASES = [
  // ───────── UC-01 Lối vào panel Nhắn tin / Hỗ trợ ─────────
  t('HKG_NTH_01', 'chu_tri vào phòng phiên Công bố → icon «message» → panel Nhắn tin mở; chép tiêu đề, danh sách hội thoại, ô nhập, nút', PT, TD('NTH_01', ' (case không gửi tin)'),
    S2('NTH_01').concat([
      ['Bấm icon «message» trên thanh công cụ đáy', 'Panel Nhắn tin mở (TGPH dòng 116, 118; icon Observed KS 2026-10-08). Chép nguyên văn tiêu đề panel, danh sách hội thoại (hoặc chữ trạng thái rỗng), ô nhập (placeholder), mọi nút / icon; nhãn spec ≠ nhãn thật → Spec mismatch, ghi nhận'],
      ['Chụp panel; bấm icon «message» lần nữa', 'Panel đóng (hoặc ghi nhận hành vi: ẩn / giữ mở); không lỗi console'],
      DON]), 'Happy path'),

  t('HKG_NTH_02', 'chu_tri vào phòng → icon «customer-service» → panel Hỗ trợ mở; chép tiêu đề, danh sách yêu cầu, nút tạo yêu cầu', PT, TD('NTH_02', ' (case không tạo yêu cầu)'),
    S2('NTH_02').concat([
      ['Bấm icon «customer-service» trên thanh công cụ đáy', 'Panel Hỗ trợ mở (TGPH dòng 78, 80; icon Observed KS 2026-10-08). [Observed KS 2026-10-09] tiêu đề «Hỗ trợ»; bốn tab lọc «Tất cả (0)» · «Chưa xử lý (0)» · «Đang xử lý (0)» · «Đã hoàn thành (0)»; trạng thái rỗng «Chưa có yêu cầu hỗ trợ»; chu_tri KHÔNG có nút tạo yêu cầu («Thêm yêu cầu / Gửi yêu cầu / Thêm mới» đều không thấy) — đối chiếu và chép nguyên văn; có nút tạo hoặc nhãn khác → ghi nhận, Spec mismatch, không kết luận bug (người tạo yêu cầu là ai: Q-HKG-268)'],
      ['Chụp panel; bấm icon «customer-service» lần nữa', 'Panel đóng (hoặc ghi nhận hành vi); không lỗi console'],
      DON]), 'Happy path'),

  t('HKG_NTH_03', 'Tổng thể hai panel Nhắn tin / Hỗ trợ: căn lề, font, chính tả mọi nhãn / placeholder; đóng panel; chuyển qua icon khác; zoom 80% / 200% không vỡ', PT, TD('NTH_03', ' (case không gửi tin, không tạo yêu cầu; vế Nhắn tin Blocked nếu panel chưa mở được — KS 2026-10-09)'),
    S2('NTH_03').concat([
      ['Mở ' + MO_NT + '; chụp ở 100%; đọc mọi nhãn, nút, placeholder', '[Observed KS 2026-10-09] bấm icon «Trò chuyện» chỉ hiện toast «Tính năng đang phát triển», không panel → vế panel Nhắn tin Blocked «tính năng chưa phát triển (KS 2026-10-09)» (chép nguyên văn toast, chấm chính tả toast theo D-29/Spec mismatch), bỏ các vế Nhắn tin ở các bước sau, các bước Hỗ trợ vẫn chạy. Panel mở được → nhãn, ô, nút cùng font, căn trái, không chồng chữ; chữ đúng chính tả tiếng Việt (D-29): sai chính tả → Failed phần này'],
      ['Mở ' + MO_HT + ' (panel Nhắn tin đang mở thì bấm icon «customer-service» để chuyển); chụp; đọc mọi nhãn, nút, placeholder', 'Panel Hỗ trợ hiện [Observed KS 2026-10-09: tiêu đề «Hỗ trợ», bốn tab «Tất cả (0)» «Chưa xử lý (0)» «Đang xử lý (0)» «Đã hoàn thành (0)», rỗng «Chưa có yêu cầu hỗ trợ»]; panel Nhắn tin đóng hoặc chuyển (nếu đã mở được; ghi nhận cách chuyển); chữ đúng chính tả (D-29)'],
      ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Panel Hỗ trợ không vỡ, nút không bị che; 200% cuộn được nếu tràn (panel Nhắn tin chỉ chấm nếu mở được)'],
      ['Bấm icon của panel đang mở để đóng; bấm icon thanh công cụ khác (vd «solution») rồi quay lại icon «message»', 'Panel đóng đúng; chuyển icon không treo; quay lại panel còn nguyên (ghi nhận giữ / mất nội dung đã gõ; riêng icon «message» nếu vẫn chỉ ra toast thì chép toast, Blocked vế này). Icon không tooltip đã phủ ở HKG_DHP_09'],
      DON]), 'UI'),

  t('HKG_NTH_04', 'thu_ky vào phòng: ghi nhận có icon Nhắn tin, Hỗ trợ; nếu có thì mở được hai panel', PT.concat(PRE_L02).concat([CHAT_CHUA_DEV]), TD('NTH_04', ' (case không gửi tin)'),
    [[DUNG('NTH_04'), OK_CB('NTH_04')],
      [VAO_X('thu_ky', 'NTH_04'), 'Phòng họp mở [Observed KS 2026-10-09: thu_ky vào được phòng phiên Công bố]; không vào được (khác KS) → Blocked (L-02), dừng case, vẫn dọn'],
      ['Đọc thanh công cụ đáy', 'Chép thu_ky có / không có icon «message» và icon «customer-service» ([Observed KS 2026-10-09] lượt 1 có «message» và bấm ra toast; lượt 2 thanh công cụ thu_ky không còn «message», chỉ «customer-service» — chưa kết luận, Q-HKG-267; ma trận quyền không có dòng Nhắn tin / Hỗ trợ; Q-HKG-247 chưa chốt nên KHÔNG chấm Failed ở vế có / không có icon). Cả hai icon đều không có → bước bấm icon Blocked (không có lối vào), vẫn dọn; có đủ → đi tiếp'],
      ['Bấm icon «message» (nếu có) rồi icon «customer-service»', 'Icon «message»: toast «Tính năng đang phát triển», không panel [Observed KS 2026-10-09] → vế Nhắn tin Blocked «tính năng chưa phát triển (KS 2026-10-09)» (CHAT_CHUA_DEV), không Failed; panel mở được thì không trang trắng. Panel Hỗ trợ mở được, không trang trắng, không 4xx/5xx ở Network (' + SAN + '); không mở được → ghi nhận hành vi, chưa chấm (Q-HKG-247)'],
      DON], 'Positive'),

  t('HKG_NTH_05', 'thanh_vien trong phòng Đang diễn ra: ghi nhận có icon Nhắn tin; nếu có thì gửi được 1 tin, chu_tri thấy tin', PT.concat(PRE_L02), TD('NTH_05', ' · tin ' + TN('NTH_05', 'TN1')),
    DUNG_CHAY('NTH_05', ['thanh_vien']).concat([
      [VAO2('thanh_vien', 'NTH_05'), 'thanh_vien vào phòng. Chép thanh_vien có / không có icon «message» (Q-HKG-247, KHÔNG chấm). Không có icon → các bước mở panel, gửi tin, chu_tri thấy tin: Blocked riêng vế này, vẫn dọn'],
      ['Ở cửa sổ 2 bấm icon «message»', 'Panel Nhắn tin mở'],
      GUI('NTH_05', 'TN1'),
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_NT, 'chu_tri thấy ' + TN('NTH_05', 'TN1') + ' trong hội thoại của phiên (phạm vi: ' + GN('hội thoại chung của phiên hay riêng (Q-HKG-248)').split(';')[0] + ')'],
      DON_CHAY]), 'Positive'),

  t('HKG_NTH_06', 'ho_tro trong phòng Đang diễn ra: panel Hỗ trợ có danh sách yêu cầu của phiên và nút xử lý; panel Nhắn tin mở được', PT.concat(PRE_L02).concat([PRE_GOC('44', 'tạo yêu cầu')]), TD('NTH_06', ' · yêu cầu ' + TN('NTH_06', 'HT1') + ' do chu_tri gửi (thao tác của HKG_NTH_44 bước 4)'),
    DUNG_CHAY('NTH_06', ['ho_tro']).concat([
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_HT + ' → bấm nút tạo yêu cầu → nhập ' + TN('NTH_06', 'HT1') + ' → gửi', 'Yêu cầu hiện ở danh sách (TGPH dòng 78); không tạo được → Blocked, ghi nhận thao tác'],
      [VAO2('ho_tro', 'NTH_06'), 'ho_tro vào phòng; thanh công cụ đáy có icon «customer-service»'],
      ['Ở cửa sổ 2 bấm icon «customer-service»', 'Panel Hỗ trợ có dòng ' + TN('NTH_06', 'HT1') + ' và nút xử lý (đổi trạng thái / ghi chú — TGPH dòng 80, 83; chưa quan sát — chép nhãn nút). ' + GHI('Q-HKG-247', 'ho_tro thấy yêu cầu của mọi người trong phiên hay chỉ của mình')],
      ['Ở cửa sổ 2 bấm icon «message»', 'Panel Nhắn tin mở được, không trang trắng (' + SAN + ')'],
      DON_HT_CHAY]), 'Positive'),

  // ───────── UC-02 Gửi tin nhắn ─────────
  t('HKG_NTH_07', 'chu_tri gửi TN1 → tin hiện cuối khung hội thoại kèm tên người gửi và giờ gửi; ô nhập trống lại; F5 vẫn còn', PT, TD('NTH_07', ' · tin ' + TN('NTH_07', 'TN1')),
    S2('NTH_07').concat([
      ['Mở ' + MO_NT, 'Panel Nhắn tin mở'],
      GUI('NTH_07', 'TN1'),
      [F5 + MO_NT, 'Tin ' + TN('NTH_07', 'TN1') + ' vẫn còn, đúng nội dung, tên người gửi, giờ gửi giữ nguyên (TGPH dòng 118)'],
      DON]), 'Happy path'),

  t('HKG_NTH_08', 'Cách gửi: nút gửi, Enter, Shift+Enter → ghi nhận phím nào gửi, phím nào xuống dòng', PT.concat(PRE_GOC_TN), TD('NTH_08', ' · tin ' + TN('NTH_08', 'A') + ', ' + TN('NTH_08', 'B') + ', ' + TN('NTH_08', 'C')),
    S2('NTH_08').concat([
      ['Mở ' + MO_NT + '; gõ ' + TN('NTH_08', 'A') + ' → bấm nút gửi', 'Tin A hiện (bằng chứng nút gửi hoạt động)'],
      ['Gõ ' + TN('NTH_08', 'B') + ' → nhấn Enter', GN('Enter gửi tin hay xuống dòng (Q-HKG-249)') + ' Chép: Enter gửi / xuống dòng; có tin B hay không'],
      ['Gõ ' + TN('NTH_08', 'C') + ' → nhấn Shift+Enter → gõ thêm `dòng hai` ', GN('Shift+Enter xuống dòng hay gửi (Q-HKG-249)') + ' Chép: con trỏ xuống dòng / tin gửi đi'],
      DON]), 'Exploratory'),

  t('HKG_NTH_09', 'Ô nhập để trống → gửi: ghi nhận chặn hay tạo tin rỗng (đề xuất: không thêm tin, không có request gửi 2xx)', PT_TRANG.concat([PRE_GOC_TN, PRE_NET]), TD('NTH_09', ' · ' + NT_RONG),
    S2('NTH_09').concat([
      ['Mở ' + MO_NT + '; F12 › Network xóa log; ô nhập để trống', 'Panel mở, ô nhập trống'],
      ['Đếm và chép số tin đang có trong khung hội thoại (mốc so sánh)', 'Có số mốc N0 (chép)'],
      ['Bấm nút gửi (không nhập gì)', GHI('Q-HKG-249', 'tin rỗng: chặn hay tạo tin') + ' Chép: có thông báo lỗi không (nguyên văn); số dòng sau gửi = N0 hay N0 + 1; có request gửi 2xx không. Chữ thông báo lỗi: ' + GHI('Q-HKG-107', 'chữ thông báo nội dung trống').split(';')[0]],
      ['Nhấn Enter khi ô trống', 'Ghi nhận như bước bấm nút gửi ở trên (số dòng so với mốc N0, thông báo lỗi, request gửi)'],
      DON_RONG_TN]), 'Negative'),

  t('HKG_NTH_10', 'Chỉ khoảng trắng → ghi nhận chặn như để trống hay gửi tin trắng', PT_TRANG.concat([PRE_GOC_TN]), TD('NTH_10', ' · nội dung 3 dấu cách'),
    S2('NTH_10').concat([
      ['Mở ' + MO_NT + '; đếm và chép số tin đang có trong khung hội thoại (mốc so sánh)', 'Có số mốc N0 (chép)'],
      ['Gõ 3 dấu cách vào ô nhập → bấm gửi', GHI('Q-HKG-249', 'tin chỉ khoảng trắng: chặn hay tạo tin trắng') + ' Chép: số dòng sau gửi = N0 hay N0 + 1; thông báo lỗi nguyên văn nếu có'],
      [F5 + MO_NT, 'Nếu bước gửi có tạo tin trắng → F5 vẫn còn (ghi nhận); không có → số dòng vẫn bằng N0'],
      DON_RONG_TN]), 'Negative'),

  t('HKG_NTH_11', 'Chữ có dấu, số, ký tự đặc biệt; dán bằng Ctrl+V → hiện đúng nguyên văn', PTN, TD('NTH_11', ' · tin ' + TN('NTH_11', 'Hội họp số 15 & họp (ghi chú) ~!@#$%') + ' (gõ) và ' + TN('NTH_11', 'DÁN 123') + ' (dán bằng Ctrl+V)'),
    S2('NTH_11').concat([
      ['Mở ' + MO_NT + '; gõ ' + TN('NTH_11', 'Hội họp số 15 & họp (ghi chú) ~!@#$%') + ' → gửi', 'Tin hiện đúng nguyên văn, không biến chữ có dấu thành ký tự lạ, `&` không thành `&amp;`'],
      ['Chép ' + TN('NTH_11', 'DÁN 123') + ' từ Notepad → dán bằng Ctrl+V vào ô nhập → gửi', 'Tin dán hiện đúng nguyên văn, không kèm định dạng thừa'],
      DON]), 'Positive'),

  t('HKG_NTH_12', 'Thẻ HTML «<b>đậm</b>» → hiện nguyên văn dạng chữ (không in đậm), F5 vẫn vậy', PTN, TD('NTH_12', ' · tin ' + TN('NTH_12', '<b>đậm</b>')),
    S2('NTH_12').concat([
      ['Mở ' + MO_NT + '; gõ ' + TN('NTH_12', '<b>đậm</b>') + ' → gửi', 'Tin hiện nguyên chuỗi `<b>đậm</b>` dạng chữ, không in đậm (mục 20 #1)'],
      [F5 + MO_NT, 'Vẫn hiện nguyên chuỗi dạng chữ; Inspect dòng tin: không có phần tử `<b>` do nội dung sinh ra'],
      DON]), 'Security'),

  t('HKG_NTH_13', 'Khoảng trắng đầu / cuối → ghi nhận cắt hay giữ', PTN, TD('NTH_13', ' · tin `   ` + ' + TN('NTH_13', 'KT') + ' + `   ` (3 dấu cách đầu và cuối)'),
    S2('NTH_13').concat([
      ['Mở ' + MO_NT + '; gõ 3 dấu cách + ' + TN('NTH_13', 'KT') + ' + 3 dấu cách → gửi', GN('khoảng trắng đầu / cuối: cắt hay giữ (Q-HKG-249)') + ' Chép nội dung tin hiển thị; chuột phải dòng › Inspect, đếm khoảng trắng ở đầu / cuối'],
      DON]), 'Edge case'),

  t('HKG_NTH_14', '3 dòng có 1 dòng trống ở giữa → hiển thị giữ đúng xuống dòng', PTN.concat([PRE_GOC('08', 'xuống dòng')]), TD('NTH_14', ' · tin 3 dòng: ' + TN('NTH_14', 'dòng1') + ' / dòng trống / `dòng3`'),
    S2('NTH_14').concat([
      ['Mở ' + MO_NT + '; gõ ' + TN('NTH_14', 'dòng1') + ' → Shift+Enter (hoặc phím xuống dòng của HKG_NTH_08) 2 lần → gõ `dòng3` → gửi', 'Không xuống dòng được bằng phím nào → riêng vế này Blocked, dùng dán nội dung 3 dòng'],
      ['Đọc tin vừa gửi', GN('hiển thị xuống dòng (Q-HKG-249)') + ' Chép: tin hiện 3 dòng có dòng trống ở giữa / gộp một dòng'],
      [F5 + MO_NT, 'Hiển thị sau F5 giống bước đọc tin ở trên'],
      DON]), 'Edge case'),

  t('HKG_NTH_15', 'Emoji gõ / dán trong nội dung; nút biểu tượng cảm xúc (nếu có) → ghi nhận', PTN, TD('NTH_15', ' · tin ' + TN('NTH_15', 'E 😀👍') + ' (emoji dán, ký tự 4 byte)'),
    S2('NTH_15').concat([
      ['Mở ' + MO_NT + '; đọc ô nhập: có nút biểu tượng cảm xúc không (chưa quan sát; TGPH dòng 122 «chưa ưu tiên», D-19)', 'Ghi nhận có / không có nút; không có → bỏ bước dùng nút biểu tượng cảm xúc'],
      ['Gõ ' + TN('NTH_15', 'E 😀👍') + ' (dán emoji) → gửi', GHI('Q-HKG-85', 'emoji 4 byte: lưu được hay báo lỗi') + ' Chép: tin hiện đủ emoji / mất / `????`; thông báo lỗi nếu có'],
      ['Nếu có nút biểu tượng cảm xúc: bấm nút, chọn 1 biểu tượng, gửi kèm ' + TN('NTH_15', 'E2'), 'Biểu tượng chèn vào ô nhập và hiện trong tin (ghi nhận)'],
      [F5 + MO_NT, 'Emoji sau F5 giống bước gửi emoji ở trên'],
      DON]), 'Exploratory'),

  t('HKG_NTH_16', '2.000 ký tự → ghi nhận gửi đủ / cắt / chặn, không 5xx (2.000 là mẫu thăm dò, ⊘0)', PT.concat(['- [⊘0] Spec không ghi độ dài tối đa tin nhắn — 2.000 ký tự là mẫu thăm dò, không phải ngưỡng; chỉ ghi số đo, không chấm tới khi Q-HKG-249 chốt (K-01)']).concat([PRE_GOC_TN, PRE_NET]), TD('NTH_16', ' · tin ' + CHUOI(2000)),
    S2('NTH_16').concat([
      ['Mở ' + MO_NT + '; F12 › Network xóa log; dán ' + CHUOI(2000) + ' vào ô nhập (đọc `.length` trong Console = 2000) → gửi', GHI('Q-HKG-249', 'độ dài tối đa tin nhắn') + ' Chép: gửi đủ / cắt còn bao nhiêu ký tự / chặn kèm thông báo (nguyên văn)'],
      ['Đọc mã HTTP của request gửi tin; đọc khung hội thoại (tin dài có bể bố cục không)', 'Không 5xx, không trắng trang (' + SAN + '); ghi nhận chữ tràn / xuống dòng tự động'],
      DON]), 'Exploratory (⊘0)'),

  t('HKG_NTH_17', 'Dán 20.000 ký tự → ghi nhận, không treo, không 5xx (⊘0)', PT.concat(['- [⊘0] Spec không ghi độ dài tối đa — 20.000 ký tự là mẫu thăm dò, không phải ngưỡng (K-01)']).concat([PRE_GOC_TN, PRE_NET]), TD('NTH_17', ' · tin ' + CHUOI(20000)),
    S2('NTH_17').concat([
      ['Mở ' + MO_NT + '; F12 › Network xóa log; dán ' + CHUOI(20000) + ' vào ô nhập → ghi thời gian ô nhập phản hồi', 'Ghi số giây từ lúc dán tới lúc ô nhập gõ được lại (chép số đo, không chấm quá hạn). Trang không đứng hẳn (còn cuộn / gõ được); đứng hẳn → ghi nhận, chờ Q-HKG-249. ' + GN('độ dài tối đa (Q-HKG-249)')],
      ['Bấm gửi; đọc mã HTTP và khung hội thoại', 'Không 5xx, không trắng trang (' + SAN + '); ghi nhận gửi đủ / cắt / chặn kèm thông báo nguyên văn'],
      DON]), 'Exploratory (⊘0)'),

  t('HKG_NTH_18', 'Bấm gửi 2 lần thật nhanh → chỉ 1 tin', PT.concat([PRE_GOC_TN, PRE_NET]), TD('NTH_18', ' · tin ' + TN('NTH_18', 'TN1')),
    S2('NTH_18').concat([
      ['Mở ' + MO_NT + '; F12 › Network xóa log; gõ ' + TN('NTH_18', 'TN1') + ' vào ô nhập', 'Ô nhập có nội dung'],
      ['Nhấp đúp nút gửi (2 lần trong dưới 0,3 giây; thao tác bằng chuột)', 'Chỉ 1 tin ' + TN('NTH_18', 'TN1') + ' hiện ở hội thoại; Network chỉ 1 request gửi tin (checklist 13.1). Có 2 tin → Failed, ghi số tin'],
      [F5 + MO_NT, 'Sau F5 vẫn đúng số tin như bước nhấp đúp ở trên'],
      DON]), 'Negative'),

  t('HKG_NTH_19', 'Gửi 10 tin liên tiếp → đủ 10 tin đúng thứ tự; ghi nhận có chặn gửi dồn không (⊘0)', PT.concat(['- [⊘0] Spec không ghi chống gửi dồn — 10 tin là mẫu thăm dò, không phải ngưỡng (K-01)']).concat([PRE_GOC_TN]), TD('NTH_19', ' · 10 tin ' + TN('NTH_19', 'T01') + ' … ' + TN('NTH_19', 'T10')),
    S2('NTH_19').concat([
      ['Mở ' + MO_NT + '; lần lượt gửi 10 tin ' + TN('NTH_19', 'T01') + ' … ' + TN('NTH_19', 'T10') + ', mỗi tin cách nhau dưới 1 giây', GN('chặn gửi dồn / giới hạn tần suất (Q-HKG-249)') + ' Chép: tin thứ mấy bị chặn (nếu có), thông báo nguyên văn'],
      ['Đọc thứ tự các tin trong khung hội thoại', 'Đủ số tin đã nhận, đúng thứ tự gửi T01 → T10 từ trên xuống; tin bị mất / đảo thứ tự → Failed'],
      [F5 + MO_NT, 'Thứ tự sau F5 giống bước đọc thứ tự ở trên'],
      DON]), 'Exploratory (⊘0)'),

  // ───────── UC-03 Hội thoại, tìm kiếm, phạm vi ─────────
  t('HKG_NTH_20', 'Danh sách hội thoại: ghi nhận có hội thoại chung của phiên / riêng từng người / nhóm; thứ tự sắp xếp', PT, TD('NTH_20', ' · tin ' + TN('NTH_20', 'TN1') + ' (để hội thoại có nội dung)'),
    S2('NTH_20').concat([
      ['Mở ' + MO_NT + '; chép danh sách hội thoại ngay khi mở (tên, tin cuối, giờ)', GN('loại hội thoại: chung của phiên / riêng / nhóm (Q-HKG-248)') + ' Chép từng dòng danh sách'],
      GUI('NTH_20', 'TN1'),
      ['Đọc lại danh sách hội thoại', GN('thứ tự sắp xếp mặc định (Q-HKG-72)') + ' Chép: hội thoại vừa nhắn lên đầu / giữ vị trí'],
      DON]), 'Exploratory'),

  t('HKG_NTH_21', 'Tìm kiếm đoạn hội thoại theo tên → ra đúng hội thoại; không có → trạng thái rỗng (chép chữ)', PT.concat([PRE_GOC('07', 'gửi tin')]), TD('NTH_21', ' · hội thoại của phiên ' + PH('NTH_21') + ' · tin ' + TN('NTH_21', 'TN1') + ' nếu danh sách hội thoại rỗng; từ khóa không tồn tại `qa_khong_co_<RUN_ID>`'),
    S2('NTH_21').concat([
      ['Mở ' + MO_NT + ', chép danh sách hội thoại. Danh sách rỗng → gửi ' + TN('NTH_21', 'TN1') + ' (thao tác HKG_NTH_07 bước 4) để có ít nhất một hội thoại; vẫn rỗng → Blocked', 'Danh sách có ≥ 1 hội thoại (chép tên từng dòng; Q-HKG-248 chưa chốt hội thoại chung có sẵn hay không)'],
      ['Ô tìm đoạn hội thoại (chưa quan sát; nhãn theo màn thật, chép lại; không có ô → Blocked, Spec mismatch) gõ nguyên văn tên hội thoại đã chép ở bước trước (HKG_NTH_20) → Enter', 'Danh sách còn đúng hội thoại có tên đó (TGPH dòng 117); đối chứng: có ≥ 1 dòng kết quả'],
      ['Xóa ô tìm; gõ `qa_khong_co_<RUN_ID>` → Enter', 'Danh sách rỗng, hiện chữ trạng thái rỗng (chép nguyên văn, chính tả D-29); không lỗi, không 5xx'],
      ['Xóa ô tìm', 'Danh sách trở lại đầy đủ như trước khi tìm'],
      DON]), 'Positive'),

  t('HKG_NTH_22', 'Tìm kiếm tin nhắn đã gửi theo từ khóa → ra đúng tin; HOA / thường; không dấu', PTN, TD('NTH_22', ' · tin ' + TN('NTH_22', 'Họp Khẩn') + ' (có dấu, có HOA đầu từ)'),
    S2('NTH_22').concat([
      ['Mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_22', 'Họp Khẩn'),
      ['Ô tìm tin nhắn (chưa quan sát; nhãn theo màn thật; không có → Blocked, Spec mismatch) gõ `Họp Khẩn` → Enter', 'Ra đúng tin ' + TN('NTH_22', 'Họp Khẩn') + ' (TGPH dòng 120)'],
      ['Xóa ô tìm; gõ `họp khẩn` (thường) → Enter; rồi gõ `hop khan` (không dấu) → Enter', GHI('Q-HKG-76', 'tìm HOA-thường và có dấu - không dấu') + ' Chép: mỗi lần tìm có ra tin hay không'],
      DON]), 'Positive'),

  t('HKG_NTH_23', 'Xem thông tin chi tiết hội thoại → chép các trường (tên, thành viên…)', PT.concat([PRE_GOC('07', 'gửi tin')]), TD('NTH_23', ' · tin ' + TN('NTH_23', 'TN1') + ' nếu danh sách hội thoại rỗng'),
    S2('NTH_23').concat([
      ['Mở ' + MO_NT + ', chép danh sách hội thoại. Danh sách rỗng → gửi ' + TN('NTH_23', 'TN1') + ' (thao tác HKG_NTH_07 bước 4); vẫn rỗng → Blocked', 'Danh sách có ≥ 1 hội thoại để chọn'],
      ['Chọn một hội thoại ở danh sách; bấm nút xem thông tin chi tiết (chưa quan sát; TGPH dòng 131; nhãn theo màn thật; không có → Blocked, Spec mismatch)', 'Hiện thông tin chi tiết: chép nguyên văn mọi trường (tên hội thoại, danh sách thành viên, ngày tạo…); chính tả đúng (D-29)'],
      ['Đóng thông tin chi tiết', 'Quay lại khung hội thoại, không mất nội dung'],
      DON]), 'Exploratory'),

  t('HKG_NTH_24', 'Phạm vi hội thoại theo phiên: tin ở phòng phiên A không hiện ở phòng phiên B (chu_tri vào cả hai)', PT.concat(['- Cần 2 phiên cùng Công bố hôm nay (A, B); phòng họp khác nhau hoặc giờ không chồng nhau']).concat([PRE_GOC_TN]), TD('NTH_24', ' · hai phiên ' + 'A, B (tên `QA-AUTOTEST NTH_24 <RUN_ID> Phiên` và `QA-AUTOTEST NTH_24 <RUN_ID> Phiên B`) · tin ' + TN('NTH_24', 'TN-A')),
    [[DUNG('NTH_24') + ' (phiên A); dựng phiên B tương tự với Tiêu đề `QA-AUTOTEST NTH_24 <RUN_ID> Phiên B`, phòng khác phiên A', 'Hai phiên ở «Công bố»'],
      [VAO_X('chu_tri', 'NTH_24'), OK_VAO],
      ['Mở ' + MO_NT + '; gửi ' + TN('NTH_24', 'TN-A') + ' (thao tác HKG_NTH_07 bước 4)', 'Tin hiện ở phiên A'],
      ['Thoát phòng A (Rời phiên họp, thao tác HKG_DHP_10); vào phòng phiên B (chu_tri Xác nhận → Tham gia) → ' + MO_NT, GHI('Q-HKG-248', 'phạm vi hội thoại theo phiên') + ' Chép: phòng B có thấy ' + TN('NTH_24', 'TN-A') + ' không. Đề xuất: không thấy (hội thoại theo phiên). Thấy → ghi nhận, chưa kết luận Failed'],
      DON.replace('(2) ', '(2) [xóa cả hai phiên A và B] ')], 'Negative'),

  t('HKG_NTH_25', 'Nhắn riêng chu_tri → thu_ky (nút nhắn tin từng người ở panel Thành phần): thu_ky thấy, thanh_vien không thấy', PTN.concat(PRE_L02), TD('NTH_25', ' · tin riêng ' + TN('NTH_25', 'RIENG')),
    DUNG_CHAY('NTH_25', ['thu_ky', 'thanh_vien']).concat([
      ['Ở cửa sổ chính (chu_tri) mở panel Thành phần → dòng thu_ky → nút nhắn tin từng người (IMPACT 2026-10-06 §5.1; chưa quan sát nhãn / icon — chép lại; không có → Blocked, Spec mismatch)', 'Mở hội thoại riêng chu_tri ↔ thu_ky (' + GN('cách mở hội thoại riêng (Q-HKG-248)') + ')'],
      GUI('NTH_25', 'RIENG'),
      [VAO2('thu_ky', 'NTH_25') + ' → ' + MO_NT, 'thu_ky thấy hội thoại riêng với chu_tri chứa ' + TN('NTH_25', 'RIENG') + ' (TGPH dòng 118); không thấy → Failed. Bước này là đối chứng cho bước sau: thu_ky đọc được `RIENG`'],
      [VAO2('thanh_vien', 'NTH_25').replace('Ở cửa sổ 2 (ẩn danh) đăng nhập', 'Ở cửa sổ 3 (ẩn danh khác) đăng nhập') + ' → ' + MO_NT + '; mở lần lượt từng hội thoại trong danh sách, dùng ô tìm tin (nếu có) gõ `RIENG`', 'Panel Nhắn tin của thanh_vien mở và hiện ít nhất một hội thoại (chép danh sách — đối chứng là panel đang tải được; danh sách trống hoàn toàn → Blocked, không Passed). Không dòng nào chứa ' + TN('NTH_25', 'RIENG') + '. Thấy → Failed (riêng tư, P0)'],
      DON_CHAY]), 'Security'),

  // ───────── UC-04 Thời gian thực và thông báo ─────────
  t('HKG_NTH_26', 'chu_tri gửi → thu_ky (cửa sổ 2, panel mở) thấy không cần F5; thu_ky trả lời → chu_tri thấy', PTN.concat(PRE_L02), TD('NTH_26', ' · tin ' + TN('NTH_26', 'TN1') + ', ' + TN('NTH_26', 'TL1')),
    DUNG_CHAY('NTH_26', ['thu_ky']).concat([
      [VAO2('thu_ky', 'NTH_26') + ' → ' + MO_NT + ' (giữ panel mở)', 'Panel Nhắn tin của thu_ky mở'],
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_NT, 'Panel mở'],
      GUI('NTH_26', 'TN1'),
      ['Nhìn cửa sổ 2 (thu_ky), KHÔNG F5, bấm đồng hồ tới khi ' + TN('NTH_26', 'TN1') + ' hiện (dừng chờ ở 30 giây — mốc dừng của tester, không phải ngưỡng của sản phẩm)', 'Ghi nhận: tự hiện sau N giây (chép N) / không tự hiện, F5 mới thấy → ghi «cần F5». Realtime chưa có trong spec (TGPH dòng 121 chỉ có tên UC) nên KHÔNG chấm Failed ở vế này (chờ Q-HKG-262). ' + TN('NTH_26', 'TN1') + ' không hiện kể cả sau F5 → Failed'],
      ['Ở cửa sổ 2 gửi ' + TN('NTH_26', 'TL1') + ' (thao tác HKG_NTH_07 bước 4)', 'Tin hiện ở cửa sổ 2'],
      ['Nhìn cửa sổ chính (chu_tri), KHÔNG F5, bấm đồng hồ tới khi ' + TN('NTH_26', 'TL1') + ' hiện (dừng chờ ở 30 giây — mốc dừng của tester, không phải ngưỡng của sản phẩm)', 'Ghi nhận: tự hiện sau N giây (chép N) / không tự hiện, F5 mới thấy → ghi «cần F5» (chưa chấm Failed vế realtime, chờ Q-HKG-262). Đúng thứ tự sau ' + TN('NTH_26', 'TN1') + ' (vế thứ tự vẫn chấm). ' + TN('NTH_26', 'TL1') + ' không hiện kể cả sau F5 → Failed'],
      DON_CHAY]), 'Happy path'),

  t('HKG_NTH_27', 'Panel Nhắn tin đóng ở cửa sổ 2 khi có tin mới → ghi nhận dấu báo (badge / chấm / toast) ở icon «message»; mở panel thấy tin', PTN.concat(PRE_L02), TD('NTH_27', ' · tin ' + TN('NTH_27', 'TN1')),
    DUNG_CHAY('NTH_27', ['thu_ky']).concat([
      [VAO2('thu_ky', 'NTH_27'), 'thu_ky trong phòng, KHÔNG mở panel Nhắn tin (đóng); chụp icon «message»'],
      ['Ở cửa sổ chính (chu_tri) mở ' + MO_NT + ' rồi gửi ' + TN('NTH_27', 'TN1'), OK_TN(TN('NTH_27', 'TN1'))],
      ['Ở cửa sổ 2 nhìn icon «message» và góc màn hình trong 5 giây; chụp', GHI('Q-HKG-251', 'dấu báo tin mới (badge / chấm / toast / âm thanh)') + ' Chép: có / không dấu báo, hình thức, chữ nguyên văn'],
      ['Ở cửa sổ 2 bấm icon «message»', 'Panel mở, thấy ' + TN('NTH_27', 'TN1') + '; dấu báo (nếu có) biến mất sau khi mở'],
      DON_CHAY]), 'Positive'),

  t('HKG_NTH_28', 'Bật / tắt thông báo hội thoại → tắt thì không báo tin mới; bật lại thì báo', PTN.concat(PRE_L02), TD('NTH_28', ' · tin ' + TN('NTH_28', 'TN0') + ', ' + TN('NTH_28', 'TN1') + ', ' + TN('NTH_28', 'TN2')),
    DUNG_CHAY('NTH_28', ['thu_ky']).concat([
      [VAO2('thu_ky', 'NTH_28') + ' → ' + MO_NT + ' → hội thoại của phiên → nút bật / tắt thông báo hội thoại (TGPH dòng 132; chưa quan sát; không có → Blocked, Spec mismatch)', 'Chép trạng thái mặc định (bật / tắt) và nhãn nút'],
      ['Giữ thông báo ở mặc định, đóng panel; ở cửa sổ chính (chu_tri) gửi ' + TN('NTH_28', 'TN0') + ' (thao tác HKG_NTH_07 bước 4); ở cửa sổ 2 quan sát icon «message» và góc màn hình, bấm đồng hồ tới khi có dấu báo (dừng chờ ở 30 giây — mốc dừng của tester)', 'Chép dấu báo có / không, hình thức, số giây (' + GHI('Q-HKG-251', 'dấu báo tin mới').split(';')[0] + '). Không có dấu báo nào ở mặc định → các bước TẮT / BẬT Blocked (không có gì để tắt), dừng case, vẫn dọn'],
      ['Đặt thông báo TẮT; đóng panel; ở cửa sổ chính (chu_tri) gửi ' + TN('NTH_28', 'TN1') + '; quan sát cửa sổ 2 đúng khoảng thời gian bằng 2 lần số giây đo ở bước mặc định', 'Cửa sổ 2 KHÔNG có dấu báo / toast cho TN1; mở panel thấy TN1 (GHI: ' + GHI('Q-HKG-251', 'thông báo hội thoại tắt: phạm vi tắt gồm dấu báo nào').split(';')[0] + ')'],
      ['Đặt thông báo BẬT; đóng panel; ở cửa sổ chính gửi ' + TN('NTH_28', 'TN2'), 'Cửa sổ 2 có dấu báo cho TN2 (hình thức như bước mặc định)'],
      DON_CHAY]), 'Positive'),

  t('HKG_NTH_29', 'Rời phòng (thao tác HKG_DHP_10) rồi vào lại → lịch sử tin còn đủ, đúng thứ tự', PTN, TD('NTH_29', ' · tin ' + TN('NTH_29', 'TN1') + ', ' + TN('NTH_29', 'TN2') + ', ' + TN('NTH_29', 'TN3')),
    S2('NTH_29').concat([
      ['Mở ' + MO_NT + '; gửi lần lượt ' + TN('NTH_29', 'TN1') + ', ' + TN('NTH_29', 'TN2') + ', ' + TN('NTH_29', 'TN3') + ' (thao tác HKG_NTH_07 bước 4)', 'Ba tin hiện đúng thứ tự'],
      ['Rời phòng theo thao tác HKG_DHP_10 (Rời phiên họp); vào lại: ' + VAO_X('chu_tri', 'NTH_29') + ' → ' + MO_NT, 'Lịch sử còn đủ TN1, TN2, TN3 đúng thứ tự, giờ gửi giữ nguyên (TGPH dòng 118). Mất tin → Failed'],
      DON]), 'Positive'),
];

module.exports = CASES;
