// Helper riêng sheet «Sơ đồ chỗ ngồi» (wave 6) — dùng chung cho sdc-a.js / sdc-b.js.
// D-30 mục 6: mỗi case tự tạo phòng `QA-AUTOTEST <MÃ> <RUN_ID> Phòng` (có / không ảnh sơ đồ) + phiên dùng phòng đó;
// sau case xóa phiên trước (phòng đang gán phiên không xóa được — HKG_PH_118) rồi xóa phòng, đọc lại. Không sửa phòng dùng chung.
const W = require('./_w6');
const { DN_ADMIN, GO, FX, FX_PRE, MO_PHIEN, TIEU, BB, TP, GUIDUYET, CONGBO, THE, SUA_PHIEN, DON_PHIEN, NHAN_KHAC, PRE_PHIEN, NGAY_NAY, BATDAU } = W;

const PHG = (m, hau = 'Phòng') => '`QA-AUTOTEST ' + m + ' <RUN_ID> ' + hau + '`';
const MO_PH = 'Menu «Quản lý phiên họp» → «Phòng họp» (`/admin/meetings/rooms`)';
const ANH = 'valid/valid_png_500KB.png';
const ANH2 = 'valid/valid_jpg_500KB.jpg';

// anh: false = không ảnh; chuỗi = 1 ảnh; mảng = nhiều ảnh (chọn lần lượt)
const TAO_PHG = (m, anh = ANH, hau = 'Phòng') => MO_PH + ' → «Thêm mới» → form «Thêm mới phòng họp» → Tên phòng = ' + PHG(m, hau)
  + (anh === false ? ', để trống vùng sơ đồ phòng họp'
    : ', vùng sơ đồ bấm «Kéo ảnh vào đây hoặc bấm để chọn» → chọn ' + [].concat(anh).map(FX).join(', rồi bấm lại vùng đó chọn tiếp '))
  + ' → «Lưu»';
const KV_PHG = (m, hau = 'Phòng') => 'Toast thêm mới thành công; lưới Phòng họp có dòng ' + PHG(m, hau);

const R202 = '«Phòng họp Hội đồng Nhân dân (Phòng 202)»';
// cb = true → Gửi Duyệt + Công bố (cần cho case trong phòng); mặc định phiên giữ Bản nháp
// nay = true → phiên hôm nay (giờ bắt đầu = hiện tại + 10 phút) cho case phải bắt đầu phiên (R-56); chọn ngày giờ sau cùng khi điền form (R-78)
const NGAY_MAI = 'Ngày bắt đầu = ngày mai 09:00, Ngày kết thúc = ngày mai 11:00';
const TAO_PHIEN_P = (m, o = {}) => MO_PHIEN + ' → Bấm «Thêm mới» → Tiêu đề = ' + TIEU(m, ' Phiên') + ', '
  + BB.replace(R202, 'phòng ' + PHG(m, o.hau || 'Phòng'))
    .replace(NGAY_MAI, o.nay ? NGAY_NAY.slice(2) + ' (chọn ngày giờ sau cùng khi điền form, R-78)' : NGAY_MAI)
  + TP + (o.extra || '') + ' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)'
  + (o.cb ? ' → ' + GUIDUYET(m, ' Phiên') + ' → ' + CONGBO(m, ' Phiên') : '');
const KV_PHIEN = (cb) => cb ? 'Phiên ở trạng thái «Công bố» trong lưới Phiên họp' : 'Phiên ở trạng thái «Bản nháp» trong lưới Phiên họp';

const DUNG = (m, o = {}) => [
  [TAO_PHG(m, o.anh === undefined ? ANH : o.anh), KV_PHG(m)],
  [TAO_PHIEN_P(m, o), KV_PHIEN(o.cb)],
];

const MO_SD = (m) => SUA_PHIEN(m) + ' → tab «Sơ đồ chỗ ngồi» → bấm «Chọn sơ đồ phòng họp»';
const KV_MO = (n = 4) => 'Popup «Sắp xếp chỗ ngồi» mở; thống kê «Tổng: ' + n + ' | Đã xếp chỗ: 0/' + n + ' | Chưa xếp chỗ: ' + n + '/' + n + '» (Observed KS 2026-10-08)';
const MO_LAI = (m) => 'Đóng form → ' + SUA_PHIEN(m) + ' → tab «Sơ đồ chỗ ngồi» → mở popup sơ đồ (nút «Chọn sơ đồ phòng họp» hoặc nút mở sơ đồ đang hiện) — mở lại để đọc giá trị đã lưu';
// Mở lại khi form đã đóng ở bước trước
const MO_LAI2 = (m) => MO_LAI(m).replace('Đóng form → ', '');
const XN_ROI = 'Có hộp xác nhận rời form → chọn phương án không lưu, chép nguyên văn hộp vào evidence (qa-core luật 7)';
const LUU_P = 'Bấm «Lưu» ở chân form «Cập nhật phiên họp»';
const KV_LUU_P = 'Toast «Cập nhật phiên họp thành công» (Observed)';

const CHON_SD = 'Trong popup bấm «Chọn sơ đồ phòng họp» → popup «Chọn sơ đồ phòng họp» → bấm ảnh sơ đồ của phòng → «Xác nhận»';
const KV_SD = 'Popup «Sắp xếp chỗ ngồi» hiện ảnh sơ đồ vừa chọn; không còn chữ «Chưa có sơ đồ nào được chọn»';
const THEM = (ai) => 'Ở «Danh sách chưa xếp chỗ» tick ô chọn của ' + ai + ' → bấm «Thêm vào sơ đồ phòng họp»';
const THEM_HET = 'Ở «Danh sách chưa xếp chỗ» bấm «Chọn tất cả» → bấm «Thêm vào sơ đồ phòng họp»';
const KV_HET = (n = 4) => 'Ảnh sơ đồ có ' + n + ' avatar kèm tên; «Danh sách chưa xếp chỗ» trống; thống kê «Đã xếp chỗ: ' + n + '/' + n + ' | Chưa xếp chỗ: 0/' + n + '»';
const LUU_SD = 'Bấm «Lưu» ở chân popup «Sắp xếp chỗ ngồi»';
const KV_LUU_SD = 'Toast «Lưu sơ đồ phòng họp thành công!», popup đóng, về tab «Sơ đồ chỗ ngồi»';
const KEO = (ai) => 'Trên ảnh sơ đồ: đưa chuột vào avatar «' + ai + '», giữ chuột trái, kéo tới góc trên-trái của ảnh rồi thả';

const DON_PHG = 'Sau đó (vẫn `admin_A`) ' + MO_PH + ' → ô «Tìm theo tên, mã phòng» gõ `QA-AUTOTEST <MÃ> <RUN_ID>` → Enter → từng dòng: icon «Xóa» → xác nhận → tìm lại → 0 dòng (D-01, D-02). Báo phòng đang được sử dụng (HKG_PH_118) → còn phiên chưa xóa, quay lại xóa phiên rồi xóa phòng lại; vẫn còn → CLEANUP_FAILED + cảnh báo môi trường. Không xóa / sửa phòng không mang tiền tố của case';
const DON_KM = 'Sau đó mở «Quản lý phiên họp › Khách mời» (`/admin/meetings/guests`) → ô «Tìm theo tên, số điện thoại, email» gõ `QA-AUTOTEST <MÃ> <RUN_ID>` → Enter → Xóa từng dòng → xác nhận → tìm lại → 0 dòng (D-01, D-02); còn → CLEANUP_FAILED';
const DON_GOC = DON_PHIEN + '. ' + DON_PHG;
const DON = DON_GOC + '. <MÃ> ở câu dọn = TC-ID bỏ «HKG_» (vd HKG_SDC_66 → SDC_66)';
const DON_K = DON + '. ' + DON_KM;
// Phiên có thể đang «Đang diễn ra»: kết thúc trước rồi mới xóa (R-67, như SC3_CHAY)
const DON_CHAY = 'Đóng mọi cửa sổ ẩn danh. Phiên còn Đang diễn ra → đăng nhập `chu_tri` → vào phòng → «Kết thúc phiên họp» → đăng nhập lại `admin_A`. Rồi ' + DON;

const VAO = (ai, m) => 'Đăng xuất, đăng nhập `' + ai + '` → ' + THE(m, ' Phiên') + ' → «Xác nhận tham gia» → «Tham gia phiên họp»';
const KV_VAO_CT = 'Vào phòng họp, URL có `&join=1` (Observed KS 2026-10-08: chu_tri vào được khi phiên còn Công bố)';
const KV_VAO = 'Vào được phòng họp → làm tiếp; dừng ở màn chờ / không có nút «Tham gia phiên họp» → dừng case, Blocked theo L-02 (không Failed)';
const MO_SD_PHONG = 'Thanh công cụ đáy bấm icon Thành phần tham dự (aria-label `team`) → panel «Thành phần tham dự» → bấm «Sơ đồ chỗ ngồi»';
const KV_SD_PHONG = 'Popup sơ đồ chỗ ngồi mở (nút «Sơ đồ chỗ ngồi» Observed KS 2026-10-08; popup chưa quan sát — ' + NHAN_KHAC + ')';
const ROI = 'Rời phòng: bấm «Rời phiên họp» → xác nhận → đăng xuất, đăng nhập lại `admin_A`';

const PRE_DL = '- Case tự tạo phòng + phiên `QA-AUTOTEST <MÃ> <RUN_ID> …`, không dùng / sửa / xóa phòng dùng chung (D-30 mục 6)';
const PRE_PH = '- Thêm phòng có ảnh dùng thao tác của HKG_PH_46. Lưu phòng không được → case Blocked, gắn HKG_PH_46, không Failed (E-05, R-71)';
const PRE_NHAN = '- Nhãn «Thêm vào sơ đồ phòng họp», «Bỏ chọn khỏi sơ đồ phòng họp», toast «Lưu sơ đồ phòng họp thành công!» và lưới ảnh của popup «Chọn sơ đồ phòng họp» lấy từ spec, chưa quan sát: ' + NHAN_KHAC;
const PRE_PHONG = '- Popup sơ đồ trong phòng chưa quan sát (KS 2026-10-08). Bấm «Sơ đồ chỗ ngồi» không mở popup → Blocked, Spec mismatch, không Failed. Lỡ mở popup «Rời phiên họp» → bấm «Hủy»';

// Case gốc của thao tác dựng (R-55, R-59, R-71)
const PRE_LUU = '- Bước dựng «Lưu popup → Lưu phiên» dùng thao tác của case gốc HKG_SDC_80 (bước 6–8). HKG_SDC_80 Failed/Blocked cùng build → case này Blocked, không Failed (R-55, E-05)';
const PRE_LUU_DOI = '- Vế «mở lại không có sơ đồ» chỉ chấm khi HKG_SDC_80 PASS cùng build (đối chứng Lưu có tác dụng — R-59, R-71). HKG_SDC_80 Failed/Blocked → vế này Blocked, không Passed';
const PRE_VAO = '- Bước vào phòng / mở popup dùng thao tác của HKG_SDC_02; HKG_SDC_02 Failed/Blocked → case này Blocked';

const P0 = [DN_ADMIN, GO, PRE_DL];
const PA = P0.concat([FX_PRE, PRE_PH, PRE_NHAN]);
const PC = PA.concat([PRE_PHIEN, PRE_PHONG]);

const TP4 = '4 thành phần chuẩn D-22: QA-AUTOTEST Chủ trì · QA-AUTOTEST Thư ký · QA-AUTOTEST Thành viên · QA-AUTOTEST Hỗ trợ';

// Nhóm SDC_UI (R-69): case chỉ đọc / thao tác rồi «Hủy» dùng chung một phòng + phiên — HKG_SDC_13 dựng, HKG_SDC_74 dọn
const UI = 'SDC_UI';
const PRE_UI = '- Nhóm SDC_UI (R-69): dùng phòng ' + PHG(UI) + ' (ảnh PNG) + phiên ' + TIEU(UI, ' Phiên') + ' Bản nháp do HKG_SDC_13 dựng (bước 1–2). '
  + 'Thứ tự chạy: HKG_SDC_13 → các case nhóm (HKG_SDC_14–18, 41, 49–52, 54–59, 61, 63, 68, 69, 71–73) → HKG_SDC_74 dọn. '
  + 'Chạy lẻ mà chưa có phiên → tự dựng theo bước 1–2 của HKG_SDC_13 và tự dọn theo bước cuối của HKG_SDC_74. '
  + 'Không Lưu popup / phiên trong nhóm; mỗi case kết thúc bằng «Hủy» để popup về 0/4. Nhóm dừng giữa chừng → chạy ngay bước dọn của case cuối nhóm HKG_SDC_74';
const PU = [DN_ADMIN, GO, FX_PRE, PRE_PH, PRE_NHAN, PRE_UI];
const TD_UI = (them = '') => 'Dùng chung nhóm SDC_UI (tạo trong lượt, tiền tố QA-AUTOTEST — R-69): phòng ' + PHG(UI) + ' có ảnh sơ đồ ' + FX(ANH)
  + ' · phiên ' + TIEU(UI, ' Phiên') + ' Bản nháp · ' + TP4 + them;
const KET_UI = 'Đóng form «Cập nhật phiên họp» không Lưu (' + XN_ROI + '). Không dọn phòng / phiên — case cuối nhóm HKG_SDC_74 dọn (R-69); chạy lẻ → dọn theo bước cuối của HKG_SDC_74';
const DON_UI = 'Dọn nhóm SDC_UI — ' + DON_GOC.split('<MÃ>').join(UI);

// Nhóm SDC_PHONG (R-69): phiên Công bố có sơ đồ 4 người đã lưu, case trong phòng chỉ xem — HKG_SDC_75 dựng, HKG_SDC_110 dọn
const PG = 'SDC_PHONG';
const PRE_PG = '- Nhóm SDC_PHONG (R-69): dùng phòng ' + PHG(PG) + ' + phiên ' + TIEU(PG, ' Phiên') + ' Công bố có sơ đồ 4 người đã lưu, do HKG_SDC_75 dựng (bước 1–7). '
  + 'Thứ tự chạy: HKG_SDC_75 → 76 → 77 → 78 → 79 → HKG_SDC_110 dọn. Chạy lẻ mà chưa có phiên → tự dựng theo bước 1–7 của HKG_SDC_75 và tự dọn theo bước cuối của HKG_SDC_110. '
  + 'Không sửa / Lưu sơ đồ trong nhóm. Nhóm dừng giữa chừng → chạy ngay bước dọn của case cuối nhóm HKG_SDC_110';
const TD_PG = (them = '') => 'Dùng chung nhóm SDC_PHONG (tạo trong lượt, tiền tố QA-AUTOTEST — R-69): phòng ' + PHG(PG) + ' có ảnh sơ đồ ' + FX(ANH)
  + ' · phiên ' + TIEU(PG, ' Phiên') + ' Công bố · ' + TP4 + ' · sơ đồ 4 người đã lưu' + them;
const VAO_PG = 'Đăng xuất, đăng nhập `chu_tri` → ' + THE(PG, ' Phiên') + ' → «Xác nhận tham gia» (nếu còn hiện) → «Tham gia phiên họp»';
const KET_PG = 'Không dọn phòng / phiên — case cuối nhóm HKG_SDC_110 dọn (R-69); chạy lẻ → dọn theo bước cuối của HKG_SDC_110';
const DON_PG = 'Dọn nhóm SDC_PHONG — ' + DON_GOC.split('<MÃ>').join(PG);

// Phiên hôm nay → chu_tri bắt đầu phiên (R-56, PRE_BD)
const KV_BD = 'Phiên sang «Đang diễn ra»; vẫn «Công bố» → dừng case, Blocked theo L-02, vẫn dọn';

module.exports = {
  PHG, MO_PH, ANH, ANH2, TAO_PHG, KV_PHG, TAO_PHIEN_P, KV_PHIEN, DUNG, MO_SD, KV_MO, MO_LAI, MO_LAI2, XN_ROI, LUU_P, KV_LUU_P,
  CHON_SD, KV_SD, THEM, THEM_HET, KV_HET, LUU_SD, KV_LUU_SD, KEO,
  DON_PHG, DON_KM, DON_GOC, DON, DON_K, DON_CHAY, VAO, KV_VAO_CT, KV_VAO, MO_SD_PHONG, KV_SD_PHONG, ROI,
  PRE_DL, PRE_PH, PRE_NHAN, PRE_PHONG, PRE_LUU, PRE_LUU_DOI, PRE_VAO, P0, PA, PC, TP4,
  UI, PRE_UI, PU, TD_UI, KET_UI, DON_UI, PG, PRE_PG, TD_PG, VAO_PG, KET_PG, DON_PG, KV_BD, BATDAU,
};
