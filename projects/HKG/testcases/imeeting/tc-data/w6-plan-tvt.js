/**
 * Cây blueprint wave 6 — sheet 20 «Thư viện tài liệu» (`/admin/document-library`, Syncfusion FileManager). Nguồn sự thật cho ID (R-53).
 * Cổng 2 — QA ủy quyền (D-30). Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?].
 * KHÔNG có report khách cho màn này. Nguồn: khảo sát wave 6 §5 (`KS §5` — nguồn chính, Observed) · D-15 · README §3 ·
 * «Module Họp Không Giấy.xlsx» (UC 13, 24, 32, 54, 128, 129 — chỉ tên UC) · HDSD người dùng v2.4 III.7 «Tài liệu cá nhân» (eCabinet cũ:
 * thêm folder, thêm file, xóa, tải) · Figma `cuoc-hop-nhieu-noi-dung` (picker «Chọn tài liệu từ thư viện tài liệu»). HDSD quản trị v2.4 không có mục thư viện.
 * Hành vi chỉ có trong Observed: kỳ vọng dùng nhãn Observed nhưng chỉ chấm Failed khi sai chính tả / lỗi rõ ràng (5xx, mất dữ liệu, lộ dữ liệu cá nhân).
 * Quy tắc chưa ai chốt → [PENDING Q-HKG-n].
 * Dữ liệu (R-38, R-54): thư mục / tệp `QA-AUTOTEST <MÃ> <RUN_ID> …` trong «Thư viện cá nhân»; dọn bằng DON_THU_VIEN (đọc lại cả Thư viện dùng chung).
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_TVT_', 'Thư viện tài liệu', [
  U('Truy cập, menu & cách ly thư viện cá nhân', [
    B('AUTHZ', 'Vai trò × màn Thư viện tài liệu', [
      ['admin_A: menu trái «Thư viện tài liệu» → `/admin/document-library`, tiêu đề «Thư viện tài liệu», cây «Thư viện văn bản» › «Thư viện cá nhân» · «Thư viện dùng chung», cột Tên tài liệu · Mô tả · Thời gian sửa đổi, ô «Tìm kiếm Thư viện văn bản»', 'P1', '★happy · KS §5 · D-15 · [Observed KS 2026-10-08]'],
      ['chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột', 'P2', 'KS §6 menu chu_tri · [Observed KS 2026-10-08]'],
      ['thanh_vien (Cán bộ) mở màn: thấy cùng thanh công cụ, kể cả «Duyệt» · «Hủy duyệt» — ghi nhận (FAIL tiềm năng KS §7 #4)', 'P1', 'KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-210]'],
      ['Chưa đăng nhập mở thẳng `/admin/document-library` → về `/auth/login`, không thấy lưới, không có `POST /api/DocumentLibrary/FileOperations` trả danh sách', 'P0', 'R-14 · checklist mục 19'],
      ['Tài khoản không có quyền Thư viện tài liệu → menu không có mục; mở URL bị chặn (case gốc phía phiên: HKG_TLP_07, HKG_TLP_60)', 'P2', '[PENDING Q-HKG-167] · [PENDING Q-HKG-01] chưa có tài khoản chia quyền'],
      ['Cách ly Thư viện cá nhân: thư mục + tệp admin_A tạo không hiện với thanh_vien (mở Thư viện cá nhân và tìm `<RUN_ID>`)', 'P0', 'HDSD ND v2.4 III.7 · III.3.12.3 «chỉ hiển thị với cá nhân đó» · mất / lộ dữ liệu cá nhân'],
      ['Thư viện dùng chung: admin_A, chu_tri, thanh_vien mở «Thư viện dùng chung» — ghi nhận ai thấy những gì', 'P2', 'D-15 · [PENDING Q-HKG-211]'],
    ]),
  ]),

  U('Cây thư mục & điều hướng', [
    B('CL/EG', 'Lưới gốc, vào / ra thư mục', [
      ['Mặc định khi mở: đứng ở gốc «Thư viện văn bản», lưới 2 dòng «Thư viện cá nhân» · «Thư viện dùng chung», cột Thời gian sửa đổi dạng `dd/mm/yyyy HH:mm`', 'P2', 'KS §5 «Hai dòng gốc» · [Observed KS 2026-10-08]'],
      ['Nhấp đúp dòng «Thư viện cá nhân» → vào thư viện cá nhân: đường dẫn / thanh địa chỉ đổi, lưới hiện nội dung thư viện cá nhân', 'P1', '★happy · KS §5 «Chưa quan sát: vào được trong Thư viện cá nhân — cần nhấp đúp dòng»'],
      ['Bấm mục «Thư viện cá nhân» ở cây trái → ghi nhận có điều hướng không (KS: bấm cây không đổi đường dẫn)', 'P2', 'KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-216]'],
      ['Thư mục 2 cấp A › B: nhấp đúp vào A rồi B, đường dẫn hiện đủ cấp; quay lên A bằng đường dẫn / nút lên cấp', 'P2', 'checklist mục 1 (điều hướng, breadcrumb)'],
      ['Thư mục vừa tạo hiện ở cây trái dưới «Thư viện cá nhân» không cần F5; mở rộng / thu gọn nút cây được', 'P2', 'KS §5 (cây) · chưa quan sát nút mở rộng'],
      ['Thư mục rỗng: lưới không lỗi, chép chữ trạng thái rỗng (chính tả)', 'P3', 'checklist mục 15.4 · D-29'],
      ['F5 và Back trình duyệt khi đang ở thư mục con → ghi nhận giữ vị trí hay về gốc / rời màn', 'P3', '[PENDING Q-HKG-55] · [PENDING Q-HKG-216]', 'EG'],
      ['Bấm tiêu đề cột «Tên tài liệu» / «Thời gian sửa đổi» → ghi nhận có sắp xếp; ghi thứ tự mặc định của 3 tệp', 'P3', '[PENDING Q-HKG-72]'],
      ['Kéo thả tệp sang thư mục khác, chuột phải tệp (Cắt / Sao chép / Dán) → ghi nhận có hỗ trợ không; có thì tệp ở đúng thư mục đích', 'P3', '[PENDING Q-HKG-219]', 'EG'],
    ]),
  ]),

  U('Thanh công cụ theo ngữ cảnh', [
    B('DT', 'Bộ nút × số dòng đang chọn', [
      ['Không chọn dòng: Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết', 'P2', 'KS §5 · [Observed KS 2026-10-08]'],
      ['Chọn 1 tệp: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu; chọn thêm tệp thứ 2 → ghi nhận «Đổi tên» ẩn / mờ; bỏ chọn → về bộ 8 nút', 'P2', 'KS §5 «Khi chọn dòng» · [Observed KS 2026-10-08] · vế 2 tệp: [ASSUMPTION — error guessing]'],
      ['Chọn 1 thư mục: ghi nhận bộ nút (Tải xuống, Chia sẻ, Đưa vào thư viện chung có với thư mục không)', 'P3', 'KS §5 chỉ thấy khi chọn tệp · [PENDING Q-HKG-215]'],
    ]),
    B('CL', 'Giao diện chung', [
      ['Chính tả và tiếng Việt mọi nhãn: thanh công cụ, cây, cột, dialog, tooltip; nhãn tiếng Anh mặc định của Syncfusion lẫn vào → ghi; zoom 80% / 200% không vỡ, nút tràn vào menu «…»', 'P3', 'checklist mục 1 · D-29 · D-30 mục 3'],
    ]),
  ]),

  U('Thư mục mới (dialog nhập tên)', [
    B('CL', 'Tạo thư mục — luồng chính & mặc định', [
      ['Trong Thư viện cá nhân: «Thư mục mới» → nhập tên hợp lệ → «Tạo» → thư mục ở lưới và cây; F5 vẫn còn', 'P0', '★happy · HDSD ND v2.4 III.7 «Thêm folder» · KS §5 «Chưa quan sát: tạo thư mục thành công»'],
      ['Mặc định dialog: tiêu đề «Thư mục», ô trống placeholder «Nhập tên thư mục của bạn», nút «Tạo»; focus vào ô; Enter trong ô → ghi nhận có tạo như bấm «Tạo»', 'P2', 'KS §5 · [Observed KS 2026-10-08] · vế Enter: [ASSUMPTION — error guessing]'],
      ['Tạo tại gốc «Thư viện văn bản» → «Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!», không có thư mục mới', 'P1', 'KS §5 · [Observed KS 2026-10-08]'],
      ['Tạo thư mục cấp 2 bên trong thư mục QA → nằm đúng trong thư mục cha, không hiện ở cấp Thư viện cá nhân', 'P2', 'HDSD ND v2.4 III.7'],
    ]),
    B('EP/EG', 'Tên thư mục', [
      ['Tên trống → «Tên tệp hoặc thư mục không được để trống.», không tạo, không có request tạo 2xx', 'P1', 'KS §5 · [Observed KS 2026-10-08]'],
      ['Tên chỉ khoảng trắng → ghi nhận chặn như trống hay tạo được', 'P2', '[PENDING Q-HKG-213]'],
      ['Tên có khoảng trắng đầu / cuối → ghi nhận tên lưu có cắt khoảng trắng', 'P3', '[PENDING Q-HKG-213]'],
      ['Tên có dấu và ký tự đặc biệt «Biên bản #1 (Đợt 2) & ‘ý kiến’» → tạo được thì hiện đúng từng ký tự ở lưới, cây, đường dẫn', 'P2', 'checklist mục 2.1'],
      ['Tên chứa «/» (`A/B`) → không sinh thư mục lồng A › B; ghi nhận chặn / báo', 'P2', '[PENDING Q-HKG-213]', 'EG'],
      ['Tên chứa `: * ? " < > |` → ghi nhận chặn / báo, không 5xx', 'P2', '[PENDING Q-HKG-213]', 'EG'],
      ['Tên `..` → không tạo thư mục thoát ra ngoài Thư viện cá nhân, không đổi vị trí thư mục khác', 'P1', 'checklist mục 10.1 (bảo mật tên `../`)', 'EG'],
      ['Tên có emoji «Thư mục 📁» → ghi nhận lưu / hiển thị', 'P3', '[PENDING Q-HKG-85]'],
    ]),
    B('EG', 'Trùng tên, độ dài, thao tác dialog', [
      ['Tạo thư mục trùng tên thư mục đã có cùng cấp → ghi nhận chặn / tự đổi tên / gộp; tệp trong thư mục cũ không mất', 'P1', '[PENDING Q-HKG-213] · sàn: không mất dữ liệu'],
      ['Tên chỉ khác HOA / thường thư mục đã có → ghi nhận coi là trùng hay khác', 'P3', '[PENDING Q-HKG-76] · [PENDING Q-HKG-213]'],
      ['Dán tên 300 ký tự → ghi số ký tự ô nhận và tên lưu được; lưới / cây không vỡ (300 là mẫu — ⊘0)', 'P3', '[PENDING Q-HKG-213] · ⊘0', 'EG'],
      ['Bấm «Tạo» 2 lần thật nhanh → chỉ 1 thư mục', 'P2', 'checklist mục 13.1'],
      ['Nhập dở → Esc / X / bấm ra ngoài dialog → ghi nhận đóng hay giữ; không tạo thư mục', 'P3', '[PENDING Q-HKG-68]'],
    ]),
  ]),

  U('Tải lên tệp', [
    B('CL', 'Tải lên — luồng chính', [
      ['Tải 1 PDF 100KB vào thư mục QA trong Thư viện cá nhân → dialog «Tải lên tệp», tệp ở lưới đúng tên, Thời gian sửa đổi = lúc tải, request tải lên 2xx', 'P0', '★happy · HDSD ND v2.4 III.7 «Thêm file» · KS §5 «Chưa quan sát: tải lên thành công»'],
      ['Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo', 'P2', 'KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-216]'],
      ['Chọn 3 tệp hợp lệ trong một lần chọn (ô chọn tệp `multiple`) → đủ 3 tệp ở lưới', 'P1', 'KS §5 «multiple» · [Observed KS 2026-10-08]'],
      ['Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha', 'P2', 'HDSD ND v2.4 III.7'],
    ]),
    B('EP/EG', 'Định dạng tệp', [
      ['Lần lượt từng đuôi trong `accept`: doc, docx, xls, xlsx, txt, ppt, pptx, pdf, jpg, png, jpeg, zip → đều tải lên được, tên đúng ở lưới', 'P1', 'KS §5 `accept` · [Observed KS 2026-10-08]'],
      ['Đuôi mp4, mp3 (có trong `accept`) → tải lên được', 'P2', 'KS §5 `accept` · [Observed KS 2026-10-08] · không có fixture — chuẩn bị trước'],
      ['Tệp `.exe` → «Loại tệp không được phép», không lên', 'P1', 'KS §5 · [Observed KS 2026-10-08]'],
      ['Tệp hai đuôi `hoa-don.pdf.exe` → bị chặn như `.exe`', 'P1', 'checklist mục 10.1 «Hai đuôi»', 'EG'],
      ['Đuôi ngoài `accept` nhưng không nguy hiểm (`.csv`) → ghi nhận chặn hay nhận', 'P2', '[PENDING Q-HKG-212]'],
      ['Đuôi viết hoa `.PDF` → ghi nhận nhận như `.pdf`', 'P2', '[PENDING Q-HKG-212]'],
      ['Nội dung tệp chạy được (PE) đổi đuôi `.pdf` → cho nhận theo đuôi', 'P2', 'D-99 / N-24 / #8515 Done', 'EG'],
    ]),
    B('BVA/EG', 'Dung lượng & số tệp', [
      ['Tệp 0 byte (`empty_pdf_0B.pdf`) → ghi nhận chặn / nhận, chữ báo', 'P2', '[PENDING Q-HKG-212]'],
      ['Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian; không treo giao diện (⊘0 — màn này không ghi «Tối đa 50MB»)', 'P2', '[PENDING Q-HKG-26] · ⊘0'],
      ['Một lần chọn lẫn tệp hợp lệ và `.exe` → ghi nhận: tệp hợp lệ lên, `.exe` báo riêng, hay từ chối cả lô', 'P2', '[PENDING Q-HKG-212]', 'EG'],
    ]),
    B('EG', 'Tên tệp, trùng, thao tác khi tải', [
      ['Tên tệp tiếng Việt có dấu đầy đủ → lưới hiện đúng tên, tải xuống về đúng tên (không lỗi mã hóa)', 'P2', 'checklist mục 10.1 «Tên file»'],
      ['Tên tệp 255 ký tự → ghi nhận tải lên được, lưới cắt «…» kèm tooltip, không vỡ cột', 'P3', '[PENDING Q-HKG-213]'],
      ['Tải lên tệp trùng tên tệp đã có trong cùng thư mục → ghi nhận ghi đè / tự đổi tên / hỏi; chép kích thước tệp còn lại', 'P1', '[PENDING Q-HKG-213] · rủi ro mất dữ liệu'],
      ['Hủy khi đang tải tệp 10MB (nút hủy / X ở dialog «Tải lên tệp») → ghi nhận tệp có xuất hiện không, không tệp hỏng ở lưới', 'P3', '[ASSUMPTION — error guessing]'],
      ['Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở', 'P3', '[ASSUMPTION — error guessing]'],
    ]),
  ]),

  U('Tải xuống, Chi tiết & Mô tả', [
    B('CL', 'Tải xuống', [
      ['Chọn 1 tệp → «Tải xuống» → tệp về máy đúng tên, đúng kích thước tệp gốc', 'P1', '★happy · HDSD ND v2.4 III.7 «tải file» · KS §5 nút «Tải xuống»'],
      ['Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung', 'P2', '[PENDING Q-HKG-215]'],
      ['Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp', 'P3', '[PENDING Q-HKG-215]'],
      ['Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì', 'P3', '[PENDING Q-HKG-215]'],
    ]),
    B('CL', 'Chi tiết & cột Mô tả', [
      ['«Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị (tên, loại, kích thước, vị trí, thời gian); kích thước khớp tệp gốc; cột «Mô tả» nhập ở đâu', 'P2', 'KS §5 nút «Chi tiết», cột «Mô tả» · [PENDING Q-HKG-215]'],
    ]),
  ]),

  U('Đổi tên', [
    B('CL/EG', 'Đổi tên tệp / thư mục', [
      ['Chọn tệp → «Đổi tên» → dialog điền sẵn tên cũ → tên mới giữ đuôi `.pdf` → lưu → lưới đổi tên, Thời gian sửa đổi cập nhật, F5 vẫn tên mới', 'P1', '★happy · KS §5 nút «Đổi tên» · popup chưa quan sát'],
      ['Đổi tên thư mục có 1 tệp → tên mới ở lưới và cây; vào lại thấy tệp còn nguyên', 'P1', 'KS §5 nút «Đổi tên»'],
      ['Đổi tên để trống → không đổi; chép chữ báo (Observed ở dialog Thư mục mới: «Tên tệp hoặc thư mục không được để trống.»)', 'P2', 'KS §5 · [Observed KS 2026-10-08] (chữ ở dialog Thư mục mới)'],
      ['Đổi tên trùng tệp khác cùng thư mục → ghi nhận chặn / tự đổi; không tệp nào biến mất', 'P1', '[PENDING Q-HKG-213] · sàn: không mất dữ liệu'],
      ['Đổi tên bỏ đuôi hoặc đổi `.pdf` → `.exe` → ghi nhận chặn hay cho (né bộ lọc tải lên)', 'P1', '[PENDING Q-HKG-213] · [PENDING Q-HKG-212]', 'EG'],
      ['Mở «Đổi tên» rồi giữ nguyên tên → lưu → không báo trùng với chính nó, không lỗi', 'P3', 'checklist mục 2.2 (sửa giữ nguyên)', 'EG'],
      ['Chọn dòng gốc «Thư viện cá nhân» / «Thư viện dùng chung» → ghi nhận «Đổi tên», «Xóa» có hiện / mờ không (chỉ quan sát, KHÔNG xác nhận)', 'P1', '[PENDING Q-HKG-216]', 'EG'],
    ]),
  ]),

  U('Xóa', [
    B('CL', 'Xóa tệp / thư mục', [
      ['Chọn 1 tệp → «Xóa» → hộp xác nhận nêu đúng tên → xác nhận → tệp mất; F5 và tìm lại vẫn không có; ghi nhận có mục / cờ «đã xóa» không', 'P1', '★happy · HDSD ND v2.4 III.7 «xóa file» · KS §5 nút «Xóa» · hộp xác nhận chưa quan sát · [PENDING Q-HKG-214]'],
      ['Hộp xác nhận xóa → Hủy → tệp còn', 'P2', 'checklist mục 14'],
      ['Chọn 2 tệp → «Xóa» → xác nhận → cả 2 mất, tệp không chọn còn', 'P2', 'checklist mục 13.4'],
      ['Xóa thư mục rỗng → mất ở lưới và cây', 'P2', 'HDSD ND v2.4 III.7 «Xóa thư mục»'],
      ['Xóa thư mục có tệp → ghi nhận chặn / cảnh báo / xóa cả nội dung', 'P1', '[PENDING Q-HKG-214]'],
      ['Tab A xóa tệp; tab B (chưa làm mới) chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không 5xx, tệp không hiện lại', 'P3', '[PENDING Q-HKG-81]'],
    ]),
  ]),

  U('Tìm kiếm', [
    B('CL/EP/EG', 'Ô «Tìm kiếm Thư viện văn bản»', [
      ['Trong thư mục QA gõ tên đầy đủ một tệp + Enter → chỉ dòng đó, có cột «Đường dẫn» chỉ đúng thư mục chứa', 'P1', '★happy · KS §5 «Tìm kiếm», cột «Đường dẫn» · [Observed KS 2026-10-08]'],
      ['Đứng ở gốc «Thư viện văn bản» tìm `<RUN_ID>` → ghi nhận có ra tệp trong thư mục cấp 2 không (phạm vi tìm)', 'P2', '[PENDING Q-HKG-217]'],
      ['Từ khóa không tồn tại → «Không có kết quả» / «Thử với từ khóa khác», cột «Đường dẫn»; xóa từ khóa → về lưới thư mục đang mở', 'P2', 'KS §5 · [Observed KS 2026-10-08]'],
      ['Tìm chữ thường / không dấu với tên có dấu → ghi nhận', 'P3', '[PENDING Q-HKG-76]', 'EP'],
      ['Từ khóa «%», «_», «</td>» → không lỗi, chữ hiện dạng text, không trả mọi tệp', 'P2', '[PENDING Q-HKG-217] · [PENDING Q-HKG-135]', 'EG'],
      ['Từ khóa «*» và «?» → ghi nhận là ký tự đại diện hay chữ thường', 'P3', '[PENDING Q-HKG-217]', 'EG'],
      ['Nhấp đúp dòng kết quả (thư mục / tệp) → ghi nhận đi tới thư mục chứa hay mở tệp', 'P3', '[PENDING Q-HKG-217]'],
      ['«Làm mới» khi đang có từ khóa, và sau khi tab khác tạo thư mục → ghi nhận giữ từ khóa; thư mục mới hiện', 'P3', '[PENDING Q-HKG-55]'],
    ]),
  ]),

  U('Thư viện dùng chung — Đưa vào, Duyệt, Hủy duyệt', [
    B('ST/DT', 'Đưa vào thư viện chung × Duyệt / Hủy duyệt', [
      ['admin_A chọn tệp cá nhân → «Đưa vào thư viện chung» → ghi nhận popup, nơi tệp xuất hiện ở «Thư viện dùng chung», tệp gốc ở cá nhân còn hay mất', 'P1', '★happy · KS §5 nút «Đưa vào thư viện chung» · popup chưa quan sát · [PENDING Q-HKG-210]'],
      ['chu_tri mở «Thư viện dùng chung» sau khi admin_A đưa tệp vào → ghi nhận thấy tệp ngay hay phải chờ duyệt', 'P2', '[PENDING Q-HKG-210] · [PENDING Q-HKG-211]'],
      ['admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy gì', 'P2', 'KS §5 nút «Duyệt» · [PENDING Q-HKG-210]'],
      ['Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không', 'P2', 'KS §5 nút «Hủy duyệt» · [PENDING Q-HKG-210]'],
      ['«Duyệt» / «Hủy duyệt» với tệp còn ở Thư viện cá nhân (chưa đưa vào chung) → ghi nhận báo gì', 'P3', '[PENDING Q-HKG-210]', 'DT'],
    ]),
    B('AUTHZ', 'Quyền trên Thư viện dùng chung', [
      ['thanh_vien bấm «Duyệt» tệp admin_A vừa đưa vào → ghi nhận được duyệt hay bị chặn (FAIL tiềm năng KS §7 #4)', 'P1', 'KS §5 · [Observed KS 2026-10-08] (thanh_vien thấy nút) · [PENDING Q-HKG-210]'],
      ['admin_A tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn', 'P2', '[PENDING Q-HKG-211]'],
      ['thanh_vien tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn', 'P2', '[PENDING Q-HKG-211]'],
      ['thanh_vien chọn tệp admin_A ở «Thư viện dùng chung» → «Đổi tên» / «Xóa» → ghi nhận được hay chặn (chỉ thao tác trên tệp QA của case)', 'P1', '[PENDING Q-HKG-211] · rủi ro mất dữ liệu'],
    ]),
  ]),

  U('Chia sẻ tài liệu', [
    B('CL/EG', 'Chia sẻ cho người dùng khác', [
      ['admin_A chọn tệp → «Chia sẻ tài liệu» → ghi nhận control popup; bấm xác nhận khi chưa chọn người nhận → ghi nhận chặn; chọn chu_tri → xác nhận → ghi nhận thông báo', 'P1', '★happy · KS §5 nút «Chia sẻ tài liệu» · popup chưa quan sát · [PENDING Q-HKG-218]'],
      ['chu_tri (người nhận) mở Thư viện tài liệu → ghi nhận tệp hiện ở đâu; tải xuống về đúng nội dung tệp gốc', 'P1', '[PENDING Q-HKG-218]'],
      ['thanh_vien (không được chia sẻ) → không thấy tệp ở mọi thư mục, tìm `<RUN_ID>` không ra', 'P1', 'nghĩa «chia sẻ cho người được chọn» · lộ dữ liệu cá nhân'],
      ['chu_tri thử «Đổi tên» / «Xóa» tệp được chia sẻ → ghi nhận được hay chặn; tệp gốc của admin_A còn nguyên', 'P2', '[PENDING Q-HKG-218]'],
      ['admin_A tìm đường thu hồi / bỏ chia sẻ → có thì thu hồi, chu_tri không còn thấy; không có → ghi nhận', 'P2', '[PENDING Q-HKG-218]'],
      ['Không chọn dòng nào bấm «Chia sẻ tài liệu» (nút có ở thanh công cụ trống — KS) → ghi nhận báo gì', 'P3', 'KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-218]', 'EG'],
    ]),
  ]),

  U('Đầu nhận từ màn khác (liên sheet)', [
    B('CL', 'Tệp vào / ra thư viện qua màn phiên', [
      ['Tệp «Thêm vào thư viện cá nhân» từ tài liệu phiên (thao tác HKG_TLP_14) → ở màn thư viện: đúng thư mục đích, đúng tên, tải xuống đúng nội dung; xóa bản ở thư viện không làm mất tài liệu phiên', 'P2', 'UC 32 «Tài liệu phiên họp - Đưa vào thư viện cá nhân» · HKG_TLP_14 · HKG_TLP_120 · [PENDING Q-HKG-145]'],
      ['Thư mục cấp 2 + tệp tạo ở màn thư viện → picker «Chọn từ thư viện tài liệu» ở form phiên hiện đúng cây, đúng thư mục chứa tệp (case gốc chọn tệp: HKG_TLT_32)', 'P2', 'UC 13, 54 · Figma picker «Chọn tài liệu từ thư viện tài liệu» · D-15 · HKG_TLT_32'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'Nội dung độc hại, API trái quyền', [
      ['Tên thư mục `<img src=x onerror=…>` → hiện dạng text ở lưới, cây, đường dẫn, hộp xác nhận xóa; không chạy script', 'P1', '[security] · checklist mục 19'],
      ['Đổi tên tệp thành `<img src=x onerror=…>.pdf` → hiện dạng text, kết quả tìm kiếm cũng vậy; không chạy script', 'P1', '[security] · checklist mục 19'],
      ['Tải lên SVG có script → bị chặn «Loại tệp không được phép», hoặc lên được thì mở / tải không chạy script', 'P2', '[security] · checklist mục 10.1'],
      ['thanh_vien phát lại request đọc thư mục (FileOperations `read`) với đường dẫn thư mục cá nhân của admin_A → không trả tên thư mục / tệp của admin_A', 'P0', '[security] · KS §5 API `FileOperations` · IDOR'],
      ['thanh_vien phát lại request xóa (FileOperations `delete`) tệp cá nhân của admin_A → 4xx, tệp còn', 'P0', '[security] · KS §5 API `FileOperations`'],
      ['Phát lại FileOperations với `path` / `name` chứa `../` → không đọc / ghi ngoài thư viện, không 5xx lộ đường dẫn máy chủ', 'P1', '[security] · checklist mục 10.1, 19'],
      ['Phát lại request tải lên, đổi tên tệp trong thân thành `.exe` → 4xx, không có tệp `.exe` ở lưới', 'P1', '[security] · checklist mục 2.1 (vượt kiểm tra phía giao diện)'],
      ['thanh_vien phát lại request «Duyệt» (lấy mẫu từ admin_A) trên tệp QA → ghi nhận mã HTTP và trạng thái tệp', 'P2', '[security] · [PENDING Q-HKG-210]'],
    ]),
  ]),

  // R-64: case thêm sau review nối cuối, không đánh lại ID cũ
  U('Bổ sung sau review Jordan W6', [
    B('ST', 'Chuyển trạng thái sai ở Thư viện dùng chung', [
      ['«Duyệt» lần hai trên tệp đã duyệt, và «Hủy duyệt» trên tệp chưa duyệt ở «Thư viện dùng chung» → không 5xx; ghi nhận trạng thái và chữ thông báo', 'P2', 'Jordan W6 #23 · learnings ST (≥ 3 chuyển sai) · [PENDING Q-HKG-210]'],
    ]),
    B('AUTHZ', 'Cách ly chiều ngược', [
      ['thanh_vien tạo thư mục + tệp trong Thư viện cá nhân của mình → admin_A không thấy ở lưới và ô tìm (đối chứng: thanh_vien tìm ra)', 'P1', 'Jordan W6 #24 · HDSD ND v2.4 III.3.12.3 «chỉ hiển thị với cá nhân đó» · bổ sung HKG_TVT_06'],
    ]),
    B('EG', 'Hết phiên, dữ liệu đổi bởi người khác', [
      ['Hết phiên đăng nhập giữa thao tác thư viện (xóa token / cookie phiên) → «Thư mục mới» → «Tạo», «Tải lên»: về `/auth/login` hoặc báo hết phiên, không có thư mục / tệp mới', 'P2', 'Jordan W6 #25 · checklist mục 19 · R-14'],
      ['admin_A xóa tệp QA ở «Thư viện dùng chung»; thanh_vien đang mở dùng chung bấm «Làm mới» → dòng mất; dòng còn hiện thì «Tải xuống» báo lỗi, không 5xx', 'P3', 'Jordan W6 #26 · [PENDING Q-HKG-81] · [PENDING Q-HKG-211] · bổ sung HKG_TVT_74'],
    ]),
  ]),

  U('Miss sếp 18/11 — kéo thả gốc dùng chung', [
    B('EG', 'Kéo PDF vào gốc Thư viện dùng chung', [
      ['Kéo thả PDF vào gốc «Thư viện dùng chung» → lên đúng gốc hoặc chặn kèm thông báo rõ; không 5xx/im lặng', 'P0', 'miss sếp #12 · CASE-LIST 20261118 · bổ sung HKG_TVT_56'],
    ]),
  ]),
]);
