// Sheet «Sơ đồ chỗ ngồi» — phần B: HKG_SDC_63–121 (UC-07 Đã xếp · UC-08 Kích thước & xoay · UC-09 Lưu / Hủy · UC-10 Chỉnh sửa · UC-11 Nội dung · UC-12 Sao chép · UC-13 Trong phòng · UC-14 Chỉ định phát biểu · UC-15 An toàn · UC-16 Vòng đời phòng × phiên)
// Blueprint wave 6 (QA ủy quyền, D-30) — nhãn theo khảo sát wave 6 §3 (KS 2026-10-08). Ref spec: SĐCN-CH_n (cấu hình) · SĐCN-TD_n (tham dự).
const W = require('./_w6');
const { t, TD_MOI, GO, GHI, GN, FX, TIEU, ND2, SUA_PHIEN, LUU_PHIEN, MO_PHIEN, L02, NHAN_KHAC, SPEC_MM, XSS, LANE_SEC } = W;
const C = require('./sdc-chung');
const { PHG, MO_PH, ANH, ANH2, DUNG, MO_SD, KV_MO, MO_LAI, MO_LAI2, XN_ROI, LUU_P, KV_LUU_P, CHON_SD, KV_SD, THEM, THEM_HET, KV_HET, LUU_SD, KV_LUU_SD, KEO,
  DON, DON_K, DON_CHAY, VAO, KV_VAO_CT, KV_VAO, MO_SD_PHONG, KV_SD_PHONG, ROI, P0, PA, PC, PRE_LUU, PRE_LUU_DOI, PRE_VAO, TP4,
  UI, PU, TD_UI, KET_UI, DON_UI, PG, PRE_PG, TD_PG, VAO_PG, KET_PG, DON_PG, KV_BD, BATDAU } = C;

const TDX = (m, them = '') => TD_MOI + ' · phòng ' + PHG(m) + ' · phiên ' + TIEU(m, ' Phiên') + ' · ' + TP4 + them;
const ANH_1 = ' · ảnh sơ đồ ' + FX(ANH);
const ANH_2 = ' · 2 ảnh sơ đồ ' + FX(ANH) + ' và ' + FX(ANH2);
const PRE_2ANH = '- Phòng chỉ nhận 1 ảnh (bước tạo phòng không lưu được ảnh thứ hai) → case Blocked, gắn Q-HKG-221, không Failed';
// Tiên quyết theo case gốc (R-55): PL = có bước Lưu dựng sẵn; PV = thêm bước vào phòng
const PL = (p) => p.concat([PRE_LUU]);
const PV = (p) => p.concat([PRE_LUU, PRE_VAO]);
const TIM2 = (kw) => 'Ở «Danh sách đã xếp chỗ» gõ `' + kw + '` vào ô «Tìm kiếm theo tên» → bấm icon tìm';
const LOC2 = (vt) => 'Ở «Danh sách đã xếp chỗ» mở ô «Lọc theo vai trò» → chọn «' + vt + '»';
const HUY = ['Bấm «Hủy»', 'Popup đóng'];

// chọn sơ đồ + xếp đủ 4 người trong popup đang mở
const XEP = (m) => [[MO_SD(m), KV_MO()], [CHON_SD, KV_SD], [THEM_HET, KV_HET()]];
// xếp đủ 4 + lưu popup + lưu phiên
const XEP_LUU = (m) => [...XEP(m), [LUU_SD, KV_LUU_SD], [LUU_P, KV_LUU_P]];
// phiên Công bố có sơ đồ 4 người đã lưu, chu_tri vào phòng và mở popup sơ đồ
const PHONG_CT = (m) => [...DUNG(m, { cb: true }), ...XEP_LUU(m), [VAO('chu_tri', m), KV_VAO_CT], [MO_SD_PHONG, KV_SD_PHONG + '; ảnh có 4 avatar đã lưu']];
// như PHONG_CT nhưng phiên hôm nay và chu_tri bắt đầu phiên (R-56, PRE_BD) — bước 8 vào phòng + Bắt đầu
const PHONG_CHAY = (m) => [...DUNG(m, { cb: true, nay: true }), ...XEP_LUU(m), [BATDAU(m, ' Phiên'), KV_BD], [MO_SD_PHONG, KV_SD_PHONG + '; ảnh có 4 avatar đã lưu']];
const P_CHAY = (q) => PV(PC).concat([L02, W.PRE_BD, '- ' + GHI(q[0], q[1])]);
// nhóm SDC_PHONG: case giữa vào lại phòng đã dựng
const PHONG_PG = [[VAO_PG, KV_VAO_CT], [MO_SD_PHONG, KV_SD_PHONG + '; ảnh có 4 avatar đã lưu']];
const KV_RONG = (m) => 'Tab / popup không có ảnh sơ đồ (vẫn «Chưa có sơ đồ nào được chọn»), «Đã xếp chỗ: 0/4»';

const CASES = [
  // ───────── UC-07 Danh sách đã xếp chỗ ─────────
  t('HKG_SDC_63', 'Chưa xếp ai: danh sách đã xếp trống với chữ «Tất cả các thành phần tham gia chưa được xếp chỗ»', PU, TD_UI(),
    [[MO_SD(UI), KV_MO()],
      ['Đọc «Danh sách đã xếp chỗ»', 'Trống, hiện «Tất cả các thành phần tham gia chưa được xếp chỗ» (Observed KS 2026-10-08) — spec SĐCN-CH_87 «Chưa có vị…»: ' + SPEC_MM],
      HUY, KET_UI], 'UI'),

  t('HKG_SDC_64', 'Xếp 2 người → danh sách đã xếp đúng 2 người, có «Bỏ chọn tất cả»', PA, TDX('SDC_64', ANH_1),
    [...DUNG('SDC_64'),
      [MO_SD('SDC_64'), KV_MO()],
      [CHON_SD, KV_SD],
      [THEM('«QA-AUTOTEST Chủ trì» và «QA-AUTOTEST Thành viên»'), 'Thống kê «Đã xếp chỗ: 2/4»'],
      ['Đọc «Danh sách đã xếp chỗ»', 'Đúng 2 dòng Chủ trì, Thành viên kèm vai trò; có «Bỏ chọn tất cả» (SĐCN-CH_88, SĐCN-CH_92)'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_65', 'Tick 1 người đã xếp → «Bỏ chọn khỏi sơ đồ phòng họp» → avatar mất, về chưa xếp', PA, TDX('SDC_65', ANH_1),
    [...DUNG('SDC_65'), ...XEP('SDC_65'),
      ['Ở «Danh sách đã xếp chỗ» tick «QA-AUTOTEST Hỗ trợ»', 'Nút «Bỏ chọn khỏi sơ đồ phòng họp» hiện'],
      ['Bấm «Bỏ chọn khỏi sơ đồ phòng họp»', 'Avatar «QA-AUTOTEST Hỗ trợ» mất khỏi ảnh; dòng về «Danh sách chưa xếp chỗ»; «Đã xếp chỗ: 3/4 | Chưa xếp chỗ: 1/4» (SĐCN-CH_90, SĐCN-TD_120)'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_66', '«Bỏ chọn tất cả» → mọi người về chưa xếp, ảnh không còn avatar', PA, TDX('SDC_66', ANH_1),
    [...DUNG('SDC_66'), ...XEP('SDC_66'),
      ['Ở «Danh sách đã xếp chỗ» bấm «Bỏ chọn tất cả» → bấm «Bỏ chọn khỏi sơ đồ phòng họp» (nếu nút hiện)', 'Ảnh không còn avatar; 4 người về «Danh sách chưa xếp chỗ»; «Đã xếp chỗ: 0/4» (SĐCN-CH_93, SĐCN-TD_121)'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_67', 'Icon X trên avatar ở ảnh → người đó về danh sách chưa xếp', PA, TDX('SDC_67', ANH_1),
    [...DUNG('SDC_67'), ...XEP('SDC_67'),
      ['Trên ảnh, đưa chuột vào avatar «QA-AUTOTEST Thư ký» → bấm icon X của avatar', 'Avatar mất; «QA-AUTOTEST Thư ký» về «Danh sách chưa xếp chỗ»; «Đã xếp chỗ: 3/4» (SĐCN-CH_116, SĐCN-TD_119; icon chưa quan sát — ' + NHAN_KHAC + ')'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_68', 'Tìm tên có trong danh sách đã xếp → chỉ người đó', PU, TD_UI(),
    [...XEP(UI),
      [TIM2('QA-AUTOTEST Chủ trì'), '«Danh sách đã xếp chỗ» chỉ còn «QA-AUTOTEST Chủ trì» (SĐCN-CH_94, SĐCN-TD_82)'],
      HUY, KET_UI], 'Positive'),

  t('HKG_SDC_69', 'Tìm tên không có trong danh sách đã xếp → «Không có dữ liệu phù hợp»', PU, TD_UI(' · từ khóa `QA-AUTOTEST SDC_69 <RUN_ID> KhongCo`'),
    [...XEP(UI),
      [TIM2('QA-AUTOTEST SDC_69 <RUN_ID> KhongCo'), 'Danh sách trống + «Không có dữ liệu phù hợp» (SĐCN-TD_83/86; khách ghi không hiện → FAIL tiềm năng); khác chữ → ' + SPEC_MM],
      HUY, KET_UI], 'Negative'),

  t('HKG_SDC_70', 'Danh sách đã xếp: tìm theo đơn vị / SĐT / email / vai trò — ghi nhận', PA.concat(['- ' + GHI('Q-HKG-200', 'ô tìm có tìm theo đơn vị / vai trò không')]), TDX('SDC_70', ANH_1 + ' · thêm đơn vị «Phòng Công nghệ thông tin»'),
    [...DUNG('SDC_70', { extra: W.DV }),
      [MO_SD('SDC_70'), 'Popup mở'],
      [CHON_SD, KV_SD],
      [THEM_HET, 'Mọi dòng chuyển sang «Danh sách đã xếp chỗ»'],
      [TIM2('Phòng Công nghệ thông tin'), GN('tìm theo đơn vị — SĐCN-CH_98 «không tìm» / SĐCN-TD_85 «tìm theo đơn vị»')],
      [TIM2('Người hỗ trợ'), 'Ra «QA-AUTOTEST Hỗ trợ» → ô tìm có tìm theo vai trò; trống / «Không có dữ liệu phù hợp» → chỉ tìm theo tên; chép nguyên văn, chưa chấm (Q-HKG-200)'],
      HUY, DON], 'Exploratory'),

  t('HKG_SDC_71', 'Vệ sinh ô tìm danh sách đã xếp: khoảng trắng đầu / cuối, chữ thường, `</td>`', PU, TD_UI(),
    [...XEP(UI),
      [TIM2('  QA-AUTOTEST Thư ký  '), 'Chỉ còn «QA-AUTOTEST Thư ký» (SĐCN-CH_99)'],
      [TIM2('qa-autotest thư ký'), 'Chỉ còn «QA-AUTOTEST Thư ký»'],
      [TIM2('</td>'), 'Không vỡ bố cục, không lỗi Console đỏ; «Không có dữ liệu phù hợp» (SĐCN-CH_100)'],
      HUY, KET_UI], 'Boundary'),

  t('HKG_SDC_72', 'Danh sách đã xếp: lọc vai trò mặc định «Lọc tất cả», có mục thư ký', PU, TD_UI(),
    [...XEP(UI),
      ['Đọc ô «Lọc theo vai trò» của «Danh sách đã xếp chỗ» → mở ô', 'Mặc định «Lọc tất cả» (SĐCN-CH_101); spec SĐCN-TD_91: Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ. Có mục vai trò thư ký (chữ «Thư kí» hay «Thư ký» không chấm ở đây — HKG_SDC_15); «Cá nhân tham gia» thay cho «Người tham gia», «Người hỗ trợ» thay cho «Hỗ trợ» → ghi Spec mismatch, không Failed; thiếu hẳn mục thư ký → Failed (khách SĐCN-TD_92)'],
      ['Đóng ô lọc', 'Không đổi danh sách'],
      HUY, KET_UI], 'Positive'),

  t('HKG_SDC_73', 'Danh sách đã xếp: lọc «Thư ký» → chỉ thu_ky', PU, TD_UI(),
    [...XEP(UI),
      [LOC2('Thư ký'), 'Chỉ còn «QA-AUTOTEST Thư ký» (SĐCN-CH_102; khách SĐCN-TD_93 không lọc được → FAIL tiềm năng)'],
      ['Chọn lại «Lọc tất cả»', 'Về đủ 4'],
      HUY, KET_UI], 'Positive'),

  t('HKG_SDC_74', 'Danh sách đã xếp: chọn nhiều vai trò → hiện đủ người các vai trò (case cuối nhóm SDC_UI — dọn)', PU, TD_UI(),
    [...XEP(UI),
      ['Ở «Danh sách đã xếp chỗ» mở «Lọc theo vai trò» → chọn «Thư ký» → chọn thêm «Hỗ trợ»', 'Chỉ «QA-AUTOTEST Thư ký» và «QA-AUTOTEST Hỗ trợ» (SĐCN-TD_94); chỉ chọn được 1 → ghi nhận, Spec mismatch'],
      HUY, 'Đóng form «Cập nhật phiên họp» không Lưu (' + XN_ROI + ')', DON_UI], 'Positive'),

  // ───────── UC-08 Kích thước & xoay sơ đồ (trong phòng) ─────────
  t('HKG_SDC_75', 'Trong phòng: mặc định ảnh sơ đồ vừa màn hình, có icon «Hiển thị kích thước vừa màn hình» (case đầu nhóm SDC_PHONG — dựng)', PV(PC).concat([PRE_PG]), TD_PG(),
    [...PHONG_CT(PG),
      ['Đọc vùng ảnh và thanh công cụ của ảnh', 'Ảnh hiển thị trọn trong khung, không phải cuộn; có icon «Hiển thị kích thước vừa màn hình» (SĐCN-TD_77; chưa quan sát — ' + NHAN_KHAC + ')'],
      ['Đóng popup', 'Popup đóng'],
      ROI, 'Giữ phòng + phiên SDC_PHONG cho các case nhóm — case cuối nhóm HKG_SDC_110 dọn (R-69); chạy lẻ → dọn theo bước cuối của HKG_SDC_110'], 'UI'),

  t('HKG_SDC_76', 'Trong phòng: phóng to / full màn hình → avatar giữ đúng vị trí tương đối', PV(PC).concat([PRE_PG]), TD_PG(),
    [...PHONG_PG,
      ['Chụp ảnh màn hình, ghi vị trí avatar «QA-AUTOTEST Thư ký» so với ảnh', 'Có ảnh đối chiếu'],
      ['Bấm icon phóng to / full màn hình', 'Ảnh phóng to; avatar «QA-AUTOTEST Thư ký» vẫn ở cùng chỗ trên ảnh (SĐCN-TD_78)'],
      ['Thoát full màn hình (Esc hoặc icon) → đóng popup', 'Popup đóng'],
      ROI, KET_PG], 'UI'),

  t('HKG_SDC_77', 'Trong phòng: từ full màn hình về kích thước mặc định → avatar không lệch', PV(PC).concat([PRE_PG]), TD_PG(),
    [...PHONG_PG,
      ['Bấm icon phóng to / full màn hình', 'Ảnh phóng to'],
      ['Bấm icon «Hiển thị kích thước vừa màn hình»', 'Ảnh về như lúc mở; avatar không lệch (SĐCN-TD_79)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, KET_PG], 'UI'),

  t('HKG_SDC_78', 'Trong phòng: xoay 180° → avatar không lệch khỏi ảnh', PV(PC).concat([PRE_PG]), TD_PG(),
    [...PHONG_PG,
      ['Bấm icon xoay 2 lần (mỗi lần 90°) hoặc icon xoay 180°', 'Ảnh xoay 180° theo chiều kim đồng hồ; 4 avatar xoay theo, vẫn nằm trên ảnh (SĐCN-TD_80)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, KET_PG], 'UI'),

  t('HKG_SDC_79', 'Trong phòng: phóng to kết hợp xoay 180° → avatar không lệch', PV(PC).concat([PRE_PG]), TD_PG(),
    [...PHONG_PG,
      ['Bấm icon phóng to', 'Ảnh phóng to'],
      ['Bấm icon xoay tới 180°', 'Ảnh xoay; avatar vẫn đúng chỗ trên ảnh (SĐCN-TD_81)'],
      ['Thoát full màn hình → đóng popup', 'Popup đóng'],
      ROI, KET_PG], 'UI'),

  // ───────── UC-09 Lưu / Hủy / đóng ─────────
  t('HKG_SDC_80', 'Chọn sơ đồ → xếp 4 người → Lưu popup → Lưu phiên → mở lại thấy sơ đồ + 4 vị trí', PA, TDX('SDC_80', ANH_1),
    [...DUNG('SDC_80'),
      [MO_SD('SDC_80'), KV_MO()],
      [CHON_SD, KV_SD],
      [THEM_HET, KV_HET()],
      [LUU_SD, KV_LUU_SD + ' (SĐCN-CH_104)'],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_80'), 'Ảnh sơ đồ đã chọn, 4 avatar đúng tên; «Đã xếp chỗ: 4/4 | Chưa xếp chỗ: 0/4» (SĐCN-CH_8)'],
      HUY, DON], 'Happy path'),

  t('HKG_SDC_81', 'Chọn sơ đồ, không xếp ai → Lưu → mở lại có sơ đồ, 0/4', PA, TDX('SDC_81', ANH_1),
    [...DUNG('SDC_81'),
      [MO_SD('SDC_81'), KV_MO()],
      [CHON_SD, KV_SD],
      [LUU_SD, KV_LUU_SD + ' (SĐCN-CH_105)'],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_81'), 'Có ảnh sơ đồ, không avatar; «Đã xếp chỗ: 0/4 | Chưa xếp chỗ: 4/4»'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_82', 'Phiên Bản nháp: xếp 2 người → Lưu popup → Lưu phiên → «Gửi Duyệt» → mở lại giữ sơ đồ', PL(PA), TDX('SDC_82', ANH_1),
    [...DUNG('SDC_82'),
      [MO_SD('SDC_82'), KV_MO()],
      [CHON_SD, KV_SD],
      [THEM('«QA-AUTOTEST Chủ trì» và «QA-AUTOTEST Thư ký»'), '«Đã xếp chỗ: 2/4»'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [W.GUIDUYET('SDC_82', ' Phiên'), 'Phiên sang «Chờ duyệt» (SĐCN-CH_104 bước 5)'],
      [SUA_PHIEN('SDC_82') + ' → tab «Sơ đồ chỗ ngồi» → mở popup sơ đồ', 'Ảnh có 2 avatar Chủ trì, Thư ký; «Đã xếp chỗ: 2/4»'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_83', 'Phòng chưa cấu hình sơ đồ → Lưu popup — ghi nhận', P0.concat(['- ' + GHI('Q-HKG-201', 'Lưu khi chưa có sơ đồ')]), TDX('SDC_83', ' · phòng không có ảnh sơ đồ'),
    [...DUNG('SDC_83', { anh: false }),
      [MO_SD('SDC_83'), KV_MO()],
      [LUU_SD, GN('Lưu khi chưa chọn sơ đồ: lưu được / báo lỗi — SĐCN-CH_105 vs SĐCN-CH_107')],
      ['Còn popup → «Hủy»; Đóng form không Lưu', 'Không lỗi'],
      DON], 'Exploratory'),

  t('HKG_SDC_84', 'Bấm Lưu popup 2 lần thật nhanh → không lỗi, mở lại đúng một bộ vị trí', PA, TDX('SDC_84', ANH_1),
    [...DUNG('SDC_84'), ...XEP('SDC_84'),
      ['Double-click nút «Lưu» ở chân popup', 'Không lỗi, không 5xx; tối đa một toast «Lưu sơ đồ phòng họp thành công!»'],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_84'), 'Đúng 4 avatar, không nhân đôi; «Đã xếp chỗ: 4/4»'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_85', 'Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ', PA.concat([PRE_LUU_DOI]), TDX('SDC_85', ANH_1),
    [...DUNG('SDC_85'), ...XEP('SDC_85'),
      ['Bấm «Hủy» ở chân popup', 'Popup đóng (SĐCN-CH_108)'],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_85'), KV_RONG('SDC_85')],
      HUY, DON], 'Negative'),

  t('HKG_SDC_86', 'Xếp chỗ → X popup → Lưu phiên → mở lại không có sơ đồ', PA.concat([PRE_LUU_DOI]), TDX('SDC_86', ANH_1),
    [...DUNG('SDC_86'), ...XEP('SDC_86'),
      ['Bấm X ở góc popup', 'Popup đóng (SĐCN-CH_110)'],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_86'), KV_RONG('SDC_86')],
      HUY, DON], 'Negative'),

  t('HKG_SDC_87', 'Xếp chỗ → F5 → mở lại không có sơ đồ', PA.concat([PRE_LUU_DOI, '- ' + GHI('Q-HKG-55', 'trang về đâu sau F5')]), TDX('SDC_87', ANH_1),
    [...DUNG('SDC_87'), ...XEP('SDC_87'),
      ['Nhấn F5', GN('trang sau F5 (form / lưới)') + '; không lỗi'],
      ['Nếu sau F5 form còn mở → bấm «Đóng» (không Lưu, có hộp xác nhận thì chọn không lưu); rồi ' + MO_LAI2('SDC_87'), KV_RONG('SDC_87') + ' (SĐCN-CH_109)'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_88', 'Xếp chỗ → Lưu popup → «Đóng» form phiên (không Lưu phiên) → mở lại không có sơ đồ', PA.concat([PRE_LUU_DOI]), TDX('SDC_88', ANH_1),
    [...DUNG('SDC_88'), ...XEP('SDC_88'),
      [LUU_SD, KV_LUU_SD],
      ['Bấm «Đóng» ở chân form phiên (không bấm Lưu). ' + XN_ROI, 'Form đóng, về lưới Phiên họp'],
      [MO_LAI2('SDC_88'), KV_RONG('SDC_88') + ' — Lưu popup chỉ lưu tạm tới khi Lưu phiên (SĐCN-CH_112)'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_89', 'Xếp chỗ → Lưu popup → X form phiên → mở lại không có sơ đồ', PA.concat([PRE_LUU_DOI]), TDX('SDC_89', ANH_1),
    [...DUNG('SDC_89'), ...XEP('SDC_89'),
      [LUU_SD, KV_LUU_SD],
      ['Bấm X ở góc form phiên. ' + XN_ROI, 'Form đóng'],
      [MO_LAI2('SDC_89'), KV_RONG('SDC_89') + ' (SĐCN-CH_113)'],
      HUY, DON], 'Negative'),

  // ───────── UC-10 Chỉnh sửa sơ đồ đã lưu ─────────
  t('HKG_SDC_90', 'Kéo avatar đã lưu sang vị trí khác → Lưu → mở lại ở vị trí mới', PL(PA).concat(['- ' + GHI('Q-HKG-205', 'có kéo được avatar không'), '- Avatar không kéo được → vế đổi chỗ Blocked, không Failed']), TDX('SDC_90', ANH_1 + ' · sơ đồ 4 người đã lưu'),
    [...DUNG('SDC_90'), ...XEP_LUU('SDC_90'),
      [MO_LAI('SDC_90'), 'Ảnh có 4 avatar đã lưu; chụp ảnh màn hình'],
      [KEO('QA-AUTOTEST Thư ký'), 'Avatar nằm ở góc trên-trái ảnh (SĐCN-CH_114)'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_90'), 'Avatar «QA-AUTOTEST Thư ký» ở góc trên-trái; 3 avatar còn lại không đổi'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_91', 'Thêm «QA-AUTOTEST Người duyệt TL» vào phiên → hiện ở chưa xếp → xếp → Lưu → mở lại có 5 người', PL(PA), TDX('SDC_91', ANH_1 + ' · sơ đồ 4 người đã lưu · thêm Người tham gia «QA-AUTOTEST Người duyệt TL»'),
    [...DUNG('SDC_91'), ...XEP_LUU('SDC_91'),
      [SUA_PHIEN('SDC_91') + ' → ô Người tham gia thêm «QA-AUTOTEST Người duyệt TL»', 'Ô Người tham gia có thêm người này'],
      ['Tab «Sơ đồ chỗ ngồi» → mở popup sơ đồ', 'Thống kê «Tổng: 5 | Đã xếp chỗ: 4/5 | Chưa xếp chỗ: 1/5»; «QA-AUTOTEST Người duyệt TL» ở «Danh sách chưa xếp chỗ» (SĐCN-TD_104)'],
      [THEM('«QA-AUTOTEST Người duyệt TL»'), '«Đã xếp chỗ: 5/5»'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_91'), 'Ảnh có 5 avatar (SĐCN-CH_115)'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_92', 'Bỏ 1 người bằng icon X trên avatar → Lưu → mở lại người đó ở chưa xếp', PL(PA), TDX('SDC_92', ANH_1 + ' · sơ đồ 4 người đã lưu'),
    [...DUNG('SDC_92'), ...XEP_LUU('SDC_92'),
      [MO_LAI('SDC_92'), '4 avatar'],
      ['Bấm icon X trên avatar «QA-AUTOTEST Hỗ trợ»', 'Avatar mất; «Đã xếp chỗ: 3/4»'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_92'), '3 avatar; «QA-AUTOTEST Hỗ trợ» ở «Danh sách chưa xếp chỗ» (SĐCN-CH_116)'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_93', 'Form phiên: đổi sang ảnh sơ đồ khác khi đã xếp → người đã xếp còn chỗ', PL(PA).concat([PRE_2ANH]), TDX('SDC_93', ANH_2 + ' · sơ đồ 4 người trên ảnh PNG'),
    [...DUNG('SDC_93', { anh: [ANH, ANH2] }),
      [MO_SD('SDC_93'), KV_MO()],
      ['Bấm «Chọn sơ đồ phòng họp» → bấm ảnh PNG → «Xác nhận»', 'Hiện ảnh PNG'],
      [THEM_HET, KV_HET()],
      ['Bấm «Chọn sơ đồ phòng họp» → bấm ảnh JPG → «Xác nhận»', 'Hiện ảnh JPG; 4 người vẫn ở «Danh sách đã xếp chỗ», «Đã xếp chỗ: 4/4» (khách SĐCN-TD_109: người đã gán mất chỗ → FAIL tiềm năng); có hỏi xác nhận thì chép nguyên văn'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_93'), 'Ảnh JPG với 4 avatar'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_94', 'Sửa (bỏ 1 người) → Hủy / X popup → mở lại giữ bản cũ', PL(PA), TDX('SDC_94', ANH_1 + ' · sơ đồ 4 người đã lưu'),
    [...DUNG('SDC_94'), ...XEP_LUU('SDC_94'),
      [MO_LAI('SDC_94'), '4 avatar'],
      ['Bấm icon X trên avatar «QA-AUTOTEST Thư ký» → bấm «Hủy» ở chân popup', 'Popup đóng (SĐCN-CH_118)'],
      ['Mở lại popup sơ đồ', 'Vẫn 4 avatar, «Đã xếp chỗ: 4/4»'],
      ['Bấm icon X trên avatar «QA-AUTOTEST Thư ký» → bấm X ở góc popup', 'Popup đóng (SĐCN-CH_120)'],
      ['Mở lại popup sơ đồ', 'Vẫn 4 avatar'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_95', 'Sửa → Lưu popup → «Đóng» form phiên không Lưu → mở lại giữ bản cũ', PL(PA), TDX('SDC_95', ANH_1 + ' · sơ đồ 4 người đã lưu'),
    [...DUNG('SDC_95'), ...XEP_LUU('SDC_95'),
      [MO_LAI('SDC_95'), '4 avatar'],
      ['Bấm icon X trên avatar «QA-AUTOTEST Thư ký»', '«Đã xếp chỗ: 3/4»'],
      [LUU_SD, KV_LUU_SD],
      ['Bấm «Đóng» ở chân form phiên (không Lưu). ' + XN_ROI, 'Form đóng (SĐCN-CH_121)'],
      [MO_LAI2('SDC_95'), 'Vẫn 4 avatar, «Đã xếp chỗ: 4/4»'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_96', 'Sửa sơ đồ khi phiên Đang diễn ra — ghi nhận', PL(PC).concat([L02, W.PRE_BD, '- ' + GHI('Q-HKG-37', 'sửa sơ đồ khi phiên Đang diễn ra')]), TDX('SDC_96', ANH_1 + ' · phiên Công bố hôm nay (giờ bắt đầu = hiện tại + 10 phút) → Đang diễn ra'),
    [...DUNG('SDC_96', { cb: true, nay: true }), ...XEP_LUU('SDC_96'),
      [BATDAU('SDC_96', ' Phiên'), KV_BD],
      ['Đăng xuất, đăng nhập `admin_A` → ' + SUA_PHIEN('SDC_96') + ' → tab «Sơ đồ chỗ ngồi»', GN('form có cho sửa sơ đồ khi Đang diễn ra')],
      ['Nếu sửa được: bấm icon X trên avatar «QA-AUTOTEST Thư ký» → Lưu popup → Lưu phiên', GN('kết quả lưu')],
      DON_CHAY], 'Exploratory'),

  t('HKG_SDC_97', 'Gỡ thành phần đã xếp khỏi phiên → ghi nhận avatar còn trên sơ đồ hay mất', PL(PA).concat(['- ' + GHI('Q-HKG-202', 'avatar của người bị gỡ khỏi phiên')]), TDX('SDC_97', ANH_1 + ' · sơ đồ 4 người đã lưu'),
    [...DUNG('SDC_97'), ...XEP_LUU('SDC_97'),
      [SUA_PHIEN('SDC_97') + ' → ô Người hỗ trợ bỏ «QA-AUTOTEST Hỗ trợ» → ' + LUU_PHIEN, 'Toast cập nhật thành công'],
      [MO_LAI('SDC_97'), GN('avatar «QA-AUTOTEST Hỗ trợ» còn / mất; thống kê Tổng')],
      HUY, DON], 'Exploratory'),

  // ───────── UC-11 Sơ đồ theo nội dung & đồng bộ ─────────
  t('HKG_SDC_98', 'ND1 «Đồng bộ từ phiên họp» → sơ đồ ND1 giống sơ đồ phiên', PL(PA).concat(['- Khối sơ đồ trong nội dung và nút «Đồng bộ từ phiên họp» chưa quan sát: ' + NHAN_KHAC]), TDX('SDC_98', ANH_1 + ' · nội dung ND1, ND2 · sơ đồ phiên 4 người'),
    [...DUNG('SDC_98', { extra: ND2() }), ...XEP_LUU('SDC_98'),
      [SUA_PHIEN('SDC_98') + ' → tab Nội dung → mở ND1 → tìm khối sơ đồ chỗ ngồi', 'Có nút «Đồng bộ từ phiên họp» (SĐCN-CH_9)'],
      ['Bấm «Đồng bộ từ phiên họp»', 'Sơ đồ ND1 có ảnh và 4 avatar giống sơ đồ phiên'],
      [LUU_P, KV_LUU_P],
      ['Mở lại ND1 → khối sơ đồ', 'Giữ ảnh + 4 avatar'],
      'Đóng form', DON], 'Positive'),

  t('HKG_SDC_99', 'Sau đồng bộ, sửa sơ đồ phiên → ND1 đổi theo hay không — ghi nhận', PL(PA).concat(['- ' + GHI('Q-HKG-204', 'đồng bộ một lần hay liên kết')]), TDX('SDC_99', ANH_1 + ' · nội dung ND1, ND2'),
    [...DUNG('SDC_99', { extra: ND2() }), ...XEP_LUU('SDC_99'),
      [SUA_PHIEN('SDC_99') + ' → tab Nội dung → ND1 → «Đồng bộ từ phiên họp» → ' + LUU_PHIEN, 'ND1 có 4 avatar'],
      [MO_LAI('SDC_99') + ' → icon X trên avatar «QA-AUTOTEST Thư ký» → ' + LUU_SD + ' → ' + LUU_PHIEN, 'Sơ đồ phiên còn 3 avatar'],
      [SUA_PHIEN('SDC_99') + ' → tab Nội dung → ND1 → khối sơ đồ', GN('ND1 còn 4 hay 3 avatar')],
      'Đóng form', DON], 'Exploratory'),

  t('HKG_SDC_100', 'Trong phòng: mặc định hiện sơ đồ của phiên', PV(PC), TDX('SDC_100', ANH_1 + ' · phiên Công bố · nội dung ND1, ND2 · sơ đồ phiên 4 người'),
    [...DUNG('SDC_100', { cb: true, extra: ND2() }), ...XEP_LUU('SDC_100'),
      [VAO('chu_tri', 'SDC_100'), KV_VAO_CT],
      [MO_SD_PHONG, KV_SD_PHONG],
      ['Đọc ô chọn phiên / nội dung và ảnh', 'Ô chọn mặc định là tên phiên ' + TIEU('SDC_100', ' Phiên') + '; ảnh có 4 avatar (SĐCN-TD_7)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'Positive'),

  t('HKG_SDC_101', 'Trong phòng: ô chọn phiên / nội dung liệt kê tên phiên + ND1, ND2; chỉ chọn được 1', PV(PC).filter((x) => x !== PRE_LUU), TDX('SDC_101', ANH_1 + ' · phiên Công bố · nội dung ND1, ND2'),
    [...DUNG('SDC_101', { cb: true, extra: ND2() }),
      [VAO('chu_tri', 'SDC_101'), KV_VAO_CT],
      [MO_SD_PHONG, KV_SD_PHONG],
      ['Mở ô chọn phiên / nội dung', 'Có 3 mục: tên phiên, «ND1 QA», «ND2 QA» (SĐCN-TD_8/9)'],
      ['Chọn «ND1 QA» rồi mở lại ô chọn «ND2 QA»', 'Chỉ một mục được chọn tại một thời điểm (SĐCN-TD_10)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'UI'),

  t('HKG_SDC_102', 'Trong phòng: chọn ND1 → hiện sơ đồ và thành phần của ND1', PV(PC).filter((x) => x !== PRE_LUU).concat(['- Thành phần riêng của ND1 nhập ở tab Nội dung (wave 2). Không đặt được thành phần riêng → Blocked, không Failed']), TDX('SDC_102', ANH_1 + ' · phiên Công bố · ND1 chỉ có Chủ trì + Thư ký'),
    [...DUNG('SDC_102', { cb: true, extra: ND2() + ', ND1 thành phần chỉ «QA-AUTOTEST Chủ trì» và «QA-AUTOTEST Thư ký»' }),
      [VAO('chu_tri', 'SDC_102'), KV_VAO_CT],
      [MO_SD_PHONG, KV_SD_PHONG],
      ['Ô chọn phiên / nội dung → chọn «ND1 QA»', 'Danh sách chỉ Chủ trì và Thư ký, «Tổng: 2» (SĐCN-TD_11; khách: hiện sai thành phần → FAIL tiềm năng)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'Positive'),

  t('HKG_SDC_103', 'Trong phòng: thống kê Tổng / Đã xếp chỗ / Chưa xếp chỗ đúng số đã xếp', PV(PC), TDX('SDC_103', ANH_1 + ' · phiên Công bố · sơ đồ 3 người'),
    [...DUNG('SDC_103', { cb: true }),
      [MO_SD('SDC_103'), KV_MO()],
      [CHON_SD, KV_SD],
      [THEM('«QA-AUTOTEST Chủ trì», «QA-AUTOTEST Thư ký», «QA-AUTOTEST Thành viên»'), '«Đã xếp chỗ: 3/4»'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [VAO('chu_tri', 'SDC_103'), KV_VAO_CT],
      [MO_SD_PHONG, '«Tổng: 4 | Đã xếp chỗ: 3/4 | Chưa xếp chỗ: 1/4» (SĐCN-TD_4/12)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'Positive'),

  // ───────── UC-12 Sao chép phiên ─────────
  t('HKG_SDC_104', 'Sao chép phiên đã lưu sơ đồ → bản sao có cùng ảnh và vị trí', PL(PA), TDX('SDC_104', ANH_1 + ' · sơ đồ 4 người · bản sao ' + TIEU('SDC_104', ' Bản sao')),
    [...DUNG('SDC_104'), ...XEP_LUU('SDC_104'),
      ['Đóng form → ' + MO_PHIEN + ' → tìm ' + TIEU('SDC_104', ' Phiên') + ' → icon «Sao chép» trên dòng', 'Form sao chép mở, Tiêu đề trống (D-20)'],
      ['Tiêu đề = ' + TIEU('SDC_104', ' Bản sao') + ' → «Lưu»', 'Bản sao mới trên lưới'],
      [SUA_PHIEN('SDC_104').replace('<RUN_ID> Phiên', '<RUN_ID> Bản sao') + ' → tab «Sơ đồ chỗ ngồi» → mở popup sơ đồ', 'Cùng ảnh, 4 avatar cùng vị trí như phiên nguồn (SĐCN-CH_103)'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_105', 'Sửa sơ đồ của bản sao → sơ đồ phiên nguồn không đổi', PL(PA), TDX('SDC_105', ANH_1 + ' · bản sao ' + TIEU('SDC_105', ' Bản sao')),
    [...DUNG('SDC_105'), ...XEP_LUU('SDC_105'),
      ['Đóng form → ' + MO_PHIEN + ' → tìm ' + TIEU('SDC_105', ' Phiên') + ' → «Sao chép» → Tiêu đề = ' + TIEU('SDC_105', ' Bản sao') + ' → «Lưu»', 'Bản sao mới trên lưới'],
      [SUA_PHIEN('SDC_105').replace('<RUN_ID> Phiên', '<RUN_ID> Bản sao') + ' → tab «Sơ đồ chỗ ngồi» → mở popup → icon X trên avatar «QA-AUTOTEST Thư ký» → ' + LUU_SD + ' → ' + LUU_PHIEN, 'Bản sao còn 3 avatar'],
      [MO_LAI('SDC_105'), 'Phiên nguồn vẫn 4 avatar (SĐCN-CH_103)'],
      HUY, DON], 'Negative'),

  // ───────── UC-13 Sơ đồ trong phòng họp ─────────
  t('HKG_SDC_106', 'chu_tri: popup sơ đồ trong phòng có tiêu đề + tên phiên, thống kê, hai danh sách, chọn sơ đồ', PV(PC).filter((x) => x !== PRE_LUU), TDX('SDC_106', ANH_1 + ' · phiên Công bố'),
    [...DUNG('SDC_106', { cb: true }),
      [VAO('chu_tri', 'SDC_106'), KV_VAO_CT],
      [MO_SD_PHONG, KV_SD_PHONG],
      ['Đọc popup', 'Tiêu đề «Sơ đồ chỗ ngồi» + tên phiên (SĐCN-TD_4); thống kê «Tổng: 4 | Đã xếp chỗ: 0/4 | Chưa xếp chỗ: 4/4»; «Danh sách chưa xếp chỗ» 4 người; «Danh sách đã xếp chỗ» trống; nút chọn sơ đồ (SĐCN-TD_5/6); khác → ' + SPEC_MM],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'UI'),

  t('HKG_SDC_107', 'Đồng bộ hai chiều form phiên ↔ phòng: admin_A lưu → chu_tri thấy; chu_tri bỏ 1 người → admin_A thấy', PV(PC), TDX('SDC_107', ANH_1 + ' · phiên Công bố · sơ đồ 4 người'),
    [...PHONG_CT('SDC_107'),
      ['Ở «Danh sách đã xếp chỗ» tick «QA-AUTOTEST Hỗ trợ» → «Bỏ chọn khỏi sơ đồ phòng họp» → «Lưu»', '«Đã xếp chỗ: 3/4»; toast lưu thành công (SĐCN-TD_120)'],
      [ROI],
      [MO_LAI('SDC_107'), 'Form phiên thấy 3 avatar; «QA-AUTOTEST Hỗ trợ» ở chưa xếp'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_108', 'Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ', PV(PC).concat([PRE_2ANH]), TDX('SDC_108', ANH_2 + ' · phiên Công bố · sơ đồ 4 người trên ảnh PNG'),
    [...DUNG('SDC_108', { cb: true, anh: [ANH, ANH2] }),
      [MO_SD('SDC_108'), KV_MO()],
      ['Bấm «Chọn sơ đồ phòng họp» → ảnh PNG → «Xác nhận»', 'Hiện ảnh PNG'],
      [THEM_HET, KV_HET()],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [VAO('chu_tri', 'SDC_108'), KV_VAO_CT],
      [MO_SD_PHONG, KV_SD_PHONG],
      ['Bấm chọn sơ đồ → ảnh JPG → «Xác nhận»', 'Hiện ảnh JPG; 4 người vẫn đã xếp chỗ (SĐCN-TD_109; khách: mất chỗ → FAIL tiềm năng)'],
      ['Bấm «Hủy» (không lưu) → đóng popup', 'Popup đóng'],
      ROI, DON], 'Negative'),

  t('HKG_SDC_109', 'Trong phòng sửa rồi Hủy / X → sơ đồ không đổi', PV(PC), TDX('SDC_109', ANH_1 + ' · phiên Công bố · sơ đồ 4 người'),
    [...PHONG_CT('SDC_109'),
      ['Bấm icon X trên avatar «QA-AUTOTEST Thư ký» → bấm «Hủy»', 'Popup đóng (SĐCN-TD_110)'],
      [MO_SD_PHONG, 'Vẫn 4 avatar'],
      ['Bấm icon X trên avatar «QA-AUTOTEST Thư ký» → bấm X ở góc popup', 'Popup đóng (SĐCN-TD_111)'],
      [MO_SD_PHONG, 'Vẫn 4 avatar, «Đã xếp chỗ: 4/4»'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'Negative'),

  t('HKG_SDC_110', 'Tìm & lọc trong phòng (parity): tên đầy đủ, tên không có, lọc Chủ trì (case cuối nhóm SDC_PHONG — dọn)', PV(PC).concat([PRE_PG]), TD_PG(),
    [...PHONG_PG,
      [TIM2('QA-AUTOTEST Thư ký'), 'Chỉ «QA-AUTOTEST Thư ký» (SĐCN-TD_82)'],
      [TIM2('QA-AUTOTEST SDC_110 <RUN_ID> KhongCo'), '«Không có dữ liệu phù hợp» (SĐCN-TD_83)'],
      ['Xóa ô tìm → ' + LOC2('Chủ trì'), 'Chỉ «QA-AUTOTEST Chủ trì» (SĐCN-TD_93)'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON_PG], 'Positive'),

  // ───────── UC-14 Chỉ định phát biểu — phase 2 (Q-HKG-16) ─────────
  t('HKG_SDC_111', 'Chỉ định phát biểu: nút hiện với chu_tri cho người đã điểm danh; không với thanh_vien; không cho người Chưa điểm danh', P_CHAY(['Q-HKG-16', 'Chỉ định phát biểu (phase 2)']).concat(['- UI không có nút → ghi nhận, Not test theo D-19']), TDX('SDC_111', ANH_1 + ' · phiên hôm nay Đang diễn ra · sơ đồ 4 người · thu_ky đã điểm danh'),
    [...PHONG_CHAY('SDC_111'),
      ['Cửa sổ ẩn danh: đăng nhập `thu_ky` → ' + W.THE('SDC_111', ' Phiên') + ' → «Xác nhận tham gia» → «Tham gia phiên họp» (điểm danh)', 'thu_ky vào phòng. Không vào được → Blocked theo L-02, dừng case, vẫn dọn'],
      ['Ở cửa sổ `chu_tri`: bấm avatar «QA-AUTOTEST Thư ký» (đã điểm danh)', 'Có «Chỉ định phát biểu» (SĐCN-TD_63); không có → ghi nhận, dừng'],
      ['Bấm avatar «QA-AUTOTEST Hỗ trợ» (chưa điểm danh)', 'Không chỉ định được (SĐCN-TD_65)'],
      [ROI + ' → ' + VAO('thanh_vien', 'SDC_111') + ' → ' + MO_SD_PHONG + ' → bấm avatar «QA-AUTOTEST Thư ký»', 'Không có «Chỉ định phát biểu» (SĐCN-TD_64); không vào phòng được → L-02'],
      ROI, DON_CHAY], 'Exploratory'),

  t('HKG_SDC_112', 'Chỉ định phát biểu: Nội dung trống → «Nội dung chỉ định phát biểu không được để trống»', P_CHAY(['Q-HKG-16', 'Chỉ định phát biểu (phase 2)']), TDX('SDC_112', ANH_1 + ' · phiên hôm nay Đang diễn ra'),
    [...PHONG_CHAY('SDC_112'),
      ['Bấm avatar «QA-AUTOTEST Thư ký» → «Chỉ định phát biểu»', 'Popup nhập nội dung (SĐCN-TD_66)'],
      ['Để trống Nội dung → bấm xác nhận', '«Nội dung chỉ định phát biểu không được để trống», không chỉ định (SĐCN-TD_67)'],
      ['Nội dung = 3 khoảng trắng → bấm xác nhận', 'Như để trống (SĐCN-TD_68)'],
      ['Hủy popup → đóng popup sơ đồ', 'Không lỗi'],
      ROI, DON_CHAY], 'Exploratory'),

  t('HKG_SDC_113', 'Chỉ định phát biểu: nội dung hợp lệ (dấu, số, ký tự đặc biệt, HTML dạng text, trim, dán)', P_CHAY(['Q-HKG-16', 'Chỉ định phát biểu (phase 2)']), TDX('SDC_113', ANH_1 + ' · phiên hôm nay Đang diễn ra · nội dung `  QA-AUTOTEST SDC_113 <RUN_ID> Phát biểu số 1 <b>đậm</b> @#  `'),
    [...PHONG_CHAY('SDC_113'),
      ['Bấm avatar «QA-AUTOTEST Thư ký» → «Chỉ định phát biểu»', 'Popup nhập nội dung'],
      ['Dán Nội dung `  QA-AUTOTEST SDC_113 <RUN_ID> Phát biểu số 1 <b>đậm</b> @#  ` → xác nhận', 'Chỉ định thành công; nơi hiện nội dung chỉ định (chép vị trí) hiện đúng `QA-AUTOTEST SDC_113 <RUN_ID> Phát biểu số 1 <b>đậm</b> @#`, không có khoảng trắng hai đầu, `<b>` hiện nguyên chữ, không in đậm; không tìm thấy chỗ hiện nội dung → vế hiển thị Blocked, Spec mismatch (SĐCN-TD_69–76)'],
      ['Đóng popup sơ đồ', 'Không lỗi'],
      ROI, DON_CHAY], 'Exploratory'),

  t('HKG_SDC_114', 'Chỉ định thành công → người đó «Đang trong phát biểu», người phát biểu trước dừng', P_CHAY(['Q-HKG-16', 'Chỉ định phát biểu (phase 2)']), TDX('SDC_114', ANH_1 + ' · phiên hôm nay Đang diễn ra'),
    [...PHONG_CHAY('SDC_114'),
      ['Chỉ định «QA-AUTOTEST Thư ký» với Nội dung `QA-AUTOTEST SDC_114 <RUN_ID> PB1`', 'Thư ký «Đang trong phát biểu» (SĐCN-TD_122)'],
      ['Chỉ định «QA-AUTOTEST Thành viên» với Nội dung `QA-AUTOTEST SDC_114 <RUN_ID> PB2`', 'Thành viên «Đang trong phát biểu»; Thư ký dừng phát biểu (SĐCN-TD_123)'],
      ['Đóng popup sơ đồ', 'Không lỗi'],
      ROI, DON_CHAY], 'Exploratory'),

  t('HKG_SDC_115', 'Duyệt / Từ chối đăng ký phát biểu từ sơ đồ (lý do từ chối bắt buộc) — chi tiết ở HKG_DBP_', P_CHAY(['Q-HKG-16', 'Chỉ định phát biểu (phase 2)']), TDX('SDC_115', ANH_1 + ' · phiên hôm nay Đang diễn ra · thanh_vien đăng ký phát biểu'),
    [...PHONG_CHAY('SDC_115'),
      ['Cửa sổ ẩn danh: `thanh_vien` vào phòng → đăng ký phát biểu (theo HKG_DBP_)', 'Avatar Thành viên trên sơ đồ có dấu đăng ký; không vào phòng được → L-02'],
      ['chu_tri bấm avatar Thành viên → «Từ chối» → để trống lý do → xác nhận', 'Báo lý do bắt buộc (SĐCN-TD_125)'],
      ['Bấm «Duyệt»', 'Thành viên được duyệt phát biểu (SĐCN-TD_124)'],
      ['Đóng popup; thanh_vien rời phòng → đóng cửa sổ ẩn danh của `thanh_vien`', 'Không lỗi'],
      ROI, DON_CHAY], 'Exploratory'),

  t('HKG_SDC_116', 'Kết thúc phát biểu từ sơ đồ → «Đã phát biểu» — chi tiết ở HKG_DHP_ / HKG_DBP_', P_CHAY(['Q-HKG-16', 'Chỉ định phát biểu (phase 2)']), TDX('SDC_116', ANH_1 + ' · phiên hôm nay Đang diễn ra'),
    [...PHONG_CHAY('SDC_116'),
      ['Chỉ định «QA-AUTOTEST Thư ký» với Nội dung `QA-AUTOTEST SDC_116 <RUN_ID> PB`', '«Đang trong phát biểu»'],
      ['Bấm avatar Thư ký → «Kết thúc phát biểu»', 'Trạng thái «Đã phát biểu» (SĐCN-TD_127)'],
      ['Đóng popup sơ đồ', 'Không lỗi'],
      ROI, DON_CHAY], 'Exploratory'),

  // ───────── UC-15 An toàn thông tin ─────────
  t('HKG_SDC_117', '[security] Ảnh sơ đồ SVG có script → hiển thị ở popup chọn sơ đồ và popup Sắp xếp không chạy script', P0.concat([W.FX_PRE, C.PRE_PH, C.PRE_NHAN, LANE_SEC]), TDX('SDC_117', ' · ảnh sơ đồ ' + FX('security/security_svg_co_script.svg')),
    [[C.TAO_PHG('SDC_117', 'security/security_svg_co_script.svg'), 'Hai nhánh: (a) phòng lưu được, lưới có dòng ' + PHG('SDC_117') + ' → làm tiếp bước 2; (b) bị chặn khi chọn ảnh hoặc khi Lưu phòng → chép nguyên văn thông báo vào evidence. Chặn là hành vi an toàn: vế chặn Passed (HKG_PH_119). Bỏ qua bước 2–6, chạy thẳng bước dọn (phòng chưa tạo thì chỉ tìm lại để xác nhận 0 dòng)'],
      ['Chỉ khi bước 1 đi nhánh (a): ' + C.TAO_PHIEN_P('SDC_117'), C.KV_PHIEN()],
      [MO_SD('SDC_117') + ' → F12 › Console', KV_MO()],
      ['Bấm «Chọn sơ đồ phòng họp» → xem ảnh SVG', 'Không có hộp alert, tiêu đề tab không đổi, Console không chạy script của SVG'],
      [CHON_SD, 'Ảnh SVG hiện trong popup Sắp xếp; vẫn không chạy script'],
      HUY, DON], 'Security'),

  t('HKG_SDC_118', '[security] Khách mời tên có `<img onerror>` → hiện dạng text ở hai danh sách và nhãn avatar', PA.concat([LANE_SEC]), TDX('SDC_118', ANH_1 + ' · khách mời Họ và tên = `QA-AUTOTEST SDC_118 <RUN_ID> ' + XSS + '`'),
    [['Menu «Quản lý phiên họp» → «Khách mời» (`/admin/meetings/guests`) → «Thêm mới» → Họ và tên = `QA-AUTOTEST SDC_118 <RUN_ID> ' + XSS + '` → Lưu', 'Lưu được hoặc bị chặn; bị chặn → ghi thông báo, dừng case Passed phần chặn'],
      ...DUNG('SDC_118', { extra: ', Khách mời = khách `QA-AUTOTEST SDC_118 <RUN_ID>…`' }),
      [MO_SD('SDC_118'), 'Popup mở; tên khách hiện nguyên văn có `<img`, tiêu đề tab không đổi thành «XSS»'],
      [CHON_SD, KV_SD],
      [THEM('khách `QA-AUTOTEST SDC_118 <RUN_ID>…`'), 'Nhãn avatar và «Danh sách đã xếp chỗ» hiện tên dạng chữ; không có ảnh vỡ, không alert, tiêu đề tab không đổi'],
      HUY, DON_K], 'Security'),

  t('HKG_SDC_119', '[security] Ô «Tìm kiếm theo tên» gõ payload `<img src=x onerror>` → không chạy, hiện dạng text', P0.concat([LANE_SEC]), TDX('SDC_119', ' · phòng không có ảnh sơ đồ · từ khóa `' + XSS + '`'),
    [...DUNG('SDC_119', { anh: false }),
      [MO_SD('SDC_119'), KV_MO()],
      ['Ở «Danh sách chưa xếp chỗ» dán `' + XSS + '` vào ô «Tìm kiếm theo tên» → icon tìm', 'Không alert, tiêu đề tab không đổi thành «XSS»; «Không có dữ liệu phù hợp»'],
      ['Ở «Danh sách đã xếp chỗ» làm như bước trên', 'Như trên'],
      HUY, DON], 'Security'),

  // ───────── UC-16 Vòng đời phòng × phiên ─────────
  t('HKG_SDC_120', 'Đổi Địa điểm phiên sang phòng khác sau khi đã lưu sơ đồ — ghi nhận', PL(PA).concat(['- ' + GHI('Q-HKG-202', 'sơ đồ khi đổi Địa điểm')]), TDX('SDC_120', ANH_1 + ' · phòng thứ hai ' + PHG('SDC_120', 'Phòng 2') + ' có ảnh ' + FX(ANH2)),
    [...DUNG('SDC_120'),
      [C.TAO_PHG('SDC_120', ANH2, 'Phòng 2'), C.KV_PHG('SDC_120', 'Phòng 2')],
      ...XEP_LUU('SDC_120'),
      [SUA_PHIEN('SDC_120') + ' → Địa điểm = phòng ' + PHG('SDC_120', 'Phòng 2') + ' → ' + LUU_PHIEN, 'Toast cập nhật thành công'],
      [MO_LAI('SDC_120'), GN('sơ đồ cũ (ảnh PNG + 4 avatar) giữ / xóa / có cảnh báo')],
      HUY, DON], 'Exploratory'),

  t('HKG_SDC_121', 'Xóa ảnh khỏi phòng khi phiên đang dùng ảnh đó — ghi nhận sơ đồ của phiên', PL(PA).concat(['- ' + GHI('Q-HKG-202', 'sơ đồ khi ảnh bị xóa khỏi phòng'), '- ' + GHI('Q-HKG-59', 'xóa / thay ảnh sơ đồ của phòng')]), TDX('SDC_121', ANH_1 + ' · sơ đồ 4 người'),
    [...DUNG('SDC_121'), ...XEP_LUU('SDC_121'),
      ['Đóng form → ' + MO_PH + ' → tìm ' + PHG('SDC_121') + ' → «Sửa» → xóa ảnh ở vùng sơ đồ → «Lưu»', GN('cho xóa ảnh đang được phiên dùng / chặn / cảnh báo')],
      [MO_LAI('SDC_121'), GN('sơ đồ phiên còn ảnh + avatar hay trống')],
      HUY, DON], 'Exploratory'),

  // ───────── UC-17 Bổ sung sau review Jordan W6 ─────────
  t('HKG_SDC_122', 'Hai phiên dùng chung một phòng: sơ đồ của phiên A không bị ghi sang phiên B và ngược lại', PL(PA), TDX('SDC_122', ANH_1 + ' · phiên thứ hai ' + TIEU('SDC_122', ' Phiên B') + ' cùng phòng, ngày mai 14:00–16:00, cùng 4 thành phần'),
    [...DUNG('SDC_122'),
      [C.TAO_PHIEN_P('SDC_122').replace(TIEU('SDC_122', ' Phiên'), TIEU('SDC_122', ' Phiên B')).replace('ngày mai 09:00', 'ngày mai 14:00').replace('ngày mai 11:00', 'ngày mai 16:00'), 'Phiên B ở «Bản nháp»; báo trùng lịch phòng → chép nguyên văn, Blocked, vẫn dọn'],
      [MO_SD('SDC_122'), KV_MO()],
      [CHON_SD, KV_SD],
      [THEM_HET, KV_HET()],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      ['Đóng form → ' + SUA_PHIEN('SDC_122').replace('<RUN_ID> Phiên`', '<RUN_ID> Phiên B`') + ' → tab «Sơ đồ chỗ ngồi» → mở popup sơ đồ', 'Phiên B: «Chưa có sơ đồ nào được chọn», «Đã xếp chỗ: 0/4»; thấy ảnh / avatar của phiên A → Failed (sơ đồ lưu theo phòng thay vì theo phiên)'],
      [CHON_SD + ' → ' + THEM('«QA-AUTOTEST Thư ký»'), '«Đã xếp chỗ: 1/4»'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_122'), 'Phiên A vẫn đủ 4 avatar ở vị trí cũ, «Đã xếp chỗ: 4/4» (đối chứng)'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_123', 'thu_ky bỏ 1 người khỏi sơ đồ trong phòng → Lưu → admin_A thấy ở form phiên', PV(PC).concat([L02]), TDX('SDC_123', ANH_1 + ' · phiên Công bố · sơ đồ 4 người'),
    [...DUNG('SDC_123', { cb: true }), ...XEP_LUU('SDC_123'),
      [VAO('thu_ky', 'SDC_123'), KV_VAO],
      [MO_SD_PHONG, KV_SD_PHONG + '; ảnh có 4 avatar đã lưu'],
      ['Ở «Danh sách đã xếp chỗ» tick «QA-AUTOTEST Hỗ trợ» → «Bỏ chọn khỏi sơ đồ phòng họp» → «Lưu»', '«Đã xếp chỗ: 3/4»; toast lưu thành công (SĐCN-CH_3, SĐCN-TD_120)'],
      ROI,
      [MO_LAI('SDC_123'), '3 avatar; «QA-AUTOTEST Hỗ trợ» ở «Danh sách chưa xếp chỗ»'],
      HUY, DON], 'Positive'),

  t('HKG_SDC_124', 'Double-click «Thêm vào sơ đồ phòng họp» → không nhân đôi avatar', PL(PA), TDX('SDC_124', ANH_1),
    [...DUNG('SDC_124'),
      [MO_SD('SDC_124'), KV_MO()],
      [CHON_SD, KV_SD],
      ['Ở «Danh sách chưa xếp chỗ» tick ô chọn của «QA-AUTOTEST Thư ký» → double-click «Thêm vào sơ đồ phòng họp»', 'Một avatar Thư ký; «Đã xếp chỗ: 1/4»; «Danh sách đã xếp chỗ» một dòng; không lỗi Console đỏ'],
      [LUU_SD, KV_LUU_SD],
      [LUU_P, KV_LUU_P],
      [MO_LAI('SDC_124'), 'Vẫn một avatar Thư ký; «Đã xếp chỗ: 1/4»'],
      HUY, DON], 'Negative'),

  t('HKG_SDC_125', 'F5 trong phòng khi đang sửa sơ đồ chưa Lưu → giữ bản đã lưu', PV(PC).concat(['- ' + GHI('Q-HKG-55', 'trang về đâu sau F5 trong phòng')]), TDX('SDC_125', ANH_1 + ' · phiên Công bố · sơ đồ 4 người'),
    [...PHONG_CT('SDC_125'),
      ['Bấm icon X trên avatar «QA-AUTOTEST Thư ký»', '«Đã xếp chỗ: 3/4»'],
      ['Nhấn F5', GN('trang sau F5 trong phòng (còn trong phòng / màn chờ / trang chủ)') + '; không lỗi'],
      ['Còn trong phòng → ' + MO_SD_PHONG + '; về màn chờ → «Tham gia phiên họp» → ' + MO_SD_PHONG, 'Vẫn 4 avatar, «Đã xếp chỗ: 4/4»'],
      ['Đóng popup', 'Popup đóng'],
      ROI, DON], 'Negative'),
];

module.exports = CASES;
