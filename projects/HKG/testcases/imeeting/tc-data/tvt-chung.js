// Hằng số dùng chung cho sheet «Thư viện tài liệu» (HKG_TVT_) — wave 6, blueprint w6-bp-tvt.md (Cổng 2 — QA ủy quyền D-30)
// Nhãn theo khảo sát results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §5 (Syncfusion FileManager).
// Không có spec cho màn này: chỉ chấm Failed khi sai chính tả hoặc lỗi rõ ràng (5xx, mất dữ liệu, lộ dữ liệu cá nhân).
const W = require('./_w6');

const { TEN, FX, FTEN, FX_DOI, DN, DN_ADMIN, GO, NHAN_KHAC, TD_MOI } = W;

const MO_TV = 'Menu trái «Thư viện tài liệu» (URL `/admin/document-library`, tiêu đề «Thư viện tài liệu»)';
const URL_TV = W.BASE + '/admin/document-library';
const P_TV = [DN_ADMIN, '- ' + MO_TV, GO];
const PT = (alias) => 'Đăng xuất, đăng nhập `' + alias + '` → ' + MO_TV;

// Bấm cây trái không đổi đường dẫn (KS 2026-10-08) → vào thư mục bằng nhấp đúp dòng ở lưới
const VAO_CN = 'Ở lưới gốc «Thư viện văn bản» nhấp đúp dòng «Thư viện cá nhân» → đường dẫn đổi sang «Thư viện cá nhân»';
const VAO_DC = 'Ở lưới gốc «Thư viện văn bản» nhấp đúp dòng «Thư viện dùng chung» → đường dẫn đổi sang «Thư viện dùng chung»';
const VE_GOC = 'Về gốc «Thư viện văn bản» (bấm «Thư viện văn bản» ở đường dẫn hoặc cây trái; không về được → bấm lại menu «Thư viện tài liệu»)';

const TM = (m, hau = 'TM') => TEN(m, hau);
const TAO_TM = (ten) => 'Bấm «Thư mục mới» → dialog «Thư mục» → ô «Nhập tên thư mục của bạn» = ' + ten + ' → «Tạo»';
const TM_OK = (ten) => 'Dialog đóng; dòng ' + ten + ' ở lưới, cột «Thời gian sửa đổi» = giờ hiện tại';
const VAO = (ten) => 'Nhấp đúp dòng ' + ten + ' → đường dẫn đổi sang thư mục đó';
// Dựng thư mục QA trong Thư viện cá nhân rồi đứng trong nó
const DUNG = (m, hau = 'TM') => VAO_CN + ' → ' + TAO_TM(TM(m, hau)) + ' → ' + VAO(TM(m, hau));

const F = (m, rel, ten) => FX_DOI(m, rel, ten);
const FT = (m, ten) => FTEN(m, ten);
const PDF = 'valid/valid_pdf_100KB.pdf';
const DOCX = 'valid/valid_docx_50KB.docx';
const JPG = 'valid/valid_jpg_500KB.jpg';
const TAI = (file) => 'Bấm «Tải lên» → chọn ' + file + ' → chờ dialog «Tải lên tệp» báo xong → đóng dialog nếu còn mở';
const TAI_OK = (ten) => 'Dòng ' + ten + ' ở lưới, đúng tên, cột «Thời gian sửa đổi» = giờ hiện tại';
const CHON = (ten) => 'Bỏ chọn mọi dòng → tick ô đầu dòng ' + ten;
const TIM = (kw) => 'Ô «Tìm kiếm Thư viện văn bản» xóa hết, gõ ' + kw + ' → Enter';
const XOA_XN = 'Bấm «Xóa» trên thanh công cụ → hộp xác nhận (chưa quan sát — ' + NHAN_KHAC + ') → bấm nút xác nhận';
const DOI_TEN = (moi) => 'Bấm «Đổi tên» → dialog đổi tên (chưa quan sát — ' + NHAN_KHAC + ') → xóa hết ô tên, nhập ' + moi + ' → bấm nút lưu của dialog';

const PRE_DUNG = '- Bước dựng dùng thao tác của case gốc: vào Thư viện cá nhân (HKG_TVT_09), tạo thư mục (HKG_TVT_21), tải lên (HKG_TVT_38). Tạo / tải lên thành công chưa quan sát (KS 2026-10-08) — bước dựng không ra thư mục / tệp → case này Blocked, gắn case gốc, không Failed (R-55, R-71)'
  + '\n- Trước lô: chụp lưới «Thư viện cá nhân» của từng tài khoản dùng trong lô làm mốc so sánh khi dọn (thư viện cá nhân trên hệ test có thể có dữ liệu thật)';
const PRE_FX = '- Đã chạy `node shared/upload-fixtures/gen-upload-testdata.js --nhe` và `verify-upload-testdata.js` PASS (`data/` không commit)';
const PRE_HAI = '- Hai cửa sổ: cửa sổ thường cho `admin_A`, cửa sổ ẩn danh cho tài khoản còn lại — không đăng xuất qua lại làm mất trạng thái';
const PRE_POP = (ten) => '- Popup «' + ten + '» chưa quan sát (KS 2026-10-08): làm theo nhãn thật, chép tiêu đề, trường, nút vào evidence; không mở được popup → case Blocked, Spec mismatch (R-75)';
const CT_TV = 'chữ phải đúng chính tả tiếng Việt: sai chính tả → Failed phần này (D-29, D-30 mục 3)';
const KO_DL = 'Không tạo dữ liệu — case chỉ mở màn, không có gì để dọn';
const TD = (m, them = '') => TD_MOI + ' · thư mục ' + TM(m) + ' trong Thư viện cá nhân' + them;

// Dọn (D-01, D-02, R-74): tệp / thư mục thư viện không mất theo phiên — dọn riêng, đọc lại cả Thư viện dùng chung.
// Bản cục bộ thay DON_THU_VIEN của _w6: phạm vi ô tìm chưa chốt (Q-HKG-217) nên đọc lại bằng duyệt lưới, không chỉ bằng tìm kiếm.
const DON = 'Sau case (chạy bất kể kết quả): (a) Trước khi xóa: `admin_A` (và tài khoản đã thao tác) mở «Thư viện tài liệu» → «Thư viện cá nhân» → ô «Tìm kiếm Thư viện văn bản» gõ `<RUN_ID>` — phải ra ≥ 1 dòng nếu case đã tạo dữ liệu; ra 0 dòng → ô tìm không phủ thư mục con, chuyển sang dọn bằng duyệt lưới (nhấp đúp vào từng thư mục). '
  + '(b) Xóa mọi dòng `QA-AUTOTEST <MÃ> <RUN_ID>…` → «Xóa» → xác nhận; chỉ xóa dòng có đúng tiền tố này, không xóa dòng khác dù khớp tìm kiếm. Thư mục còn tệp mà không xóa được → vào thư mục xóa tệp trước rồi xóa thư mục. '
  + '(c) Đọc lại bằng duyệt lưới: về gốc, nhấp đúp «Thư viện cá nhân», rồi «Thư viện dùng chung» — không còn dòng nào chứa `<RUN_ID>` ở cấp đầu; thêm tìm `<RUN_ID>` → «Không có kết quả»; UI có mục / cờ «đã xóa» thì kiểm cả ở đó. '
  + '(d) Ở dùng chung, admin_A không xóa được dòng do tài khoản khác tạo → đăng nhập đúng tài khoản đã tạo để xóa; Thư viện cá nhân của tài khoản khác chỉ tài khoản đó thấy → dọn bằng chính tài khoản đó. '
  + 'Còn sót → CLEANUP_FAILED, báo môi trường (D-01, D-02)';
// Bằng chứng thành công qua Network: lỗi nghiệp vụ Syncfusion có thể về HTTP 200 kèm `error` trong thân
const KHONG_ERR = ' và thân phản hồi không có `error` khác null';

module.exports = {
  ...W,
  MO_TV, URL_TV, P_TV, PT, VAO_CN, VAO_DC, VE_GOC,
  TM, TAO_TM, TM_OK, VAO, DUNG,
  F, FT, PDF, DOCX, JPG, TAI, TAI_OK, CHON, TIM, XOA_XN, DOI_TEN,
  PRE_DUNG, PRE_FX, PRE_HAI, PRE_POP, CT_TV, KO_DL, TD, DON, KHONG_ERR, FX, DN,
};
