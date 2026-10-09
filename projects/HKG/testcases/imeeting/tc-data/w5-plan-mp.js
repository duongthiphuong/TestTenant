/**
 * Cây blueprint wave 5 — sheet 18 «Mẫu phiếu» (`/admin/votings`). Nguồn sự thật cho ID (R-53). CHƯA DUYỆT (cổng 2).
 * Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec (MPLYK_x của «Test Report Quản lý mẫu phiếu biểu quyết»,
 * kèm số lỗi khách «#n» nếu report có), ★happy, [PENDING Q-HKG-n], [Observed KS 2026-10-08], [security], «Spec mismatch».
 * Spec = report khách viết cho UI cũ → lệch UI iMeeting ghi «Spec mismatch», Observed không tự dùng chấm Fail.
 * Dữ liệu (R-38): mẫu `QA-AUTOTEST <MÃ> <RUN_ID>` — xóa ngay sau case, đọc lại lưới còn 0 dòng.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_MP_', 'Mẫu phiếu', [
  U('Quyền truy cập & menu', [
    B('AUTHZ', 'Vai trò × màn Mẫu phiếu (MPLYK_1–2, 8–9, 29–30, 50–51, 71–72)', [
      ['admin_A: menu Quản lý phiếu → «Mẫu phiếu» → `/admin/votings`, tiêu đề «Danh sách mẫu phiếu», có nút Thêm mới · Xóa mẫu phiếu đã chọn và icon Sao chép · Sửa · Xóa trên dòng', 'P1', '★happy · MPLYK_1 · MPLYK_8 · MPLYK_29 · MPLYK_50 · MPLYK_71 · [Observed KS 2026-10-08]'],
      ['thanh_vien (Cán bộ): menu Quản lý phiếu không có «Mẫu phiếu»; mở thẳng `/admin/votings` → chuyển `/auth/unauthorized` «Không đủ quyền truy cập», không thấy dòng mẫu nào', 'P0', 'MPLYK_2 · [Observed KS 2026-10-08]'],
      ['chu_tri (Lãnh đạo): menu không có «Mẫu phiếu»; mở `/admin/votings` → «Không đủ quyền truy cập»', 'P1', 'MPLYK_2 · [Observed KS 2026-10-08]'],
      ['Tài khoản có quyền Quản lý mẫu phiếu nhưng không có quyền Tạo → thấy lưới, không có Thêm mới; ghi nhận icon Sao chép (report: Sao chép và Thêm mới đang là 2 quyền riêng)', 'P2', 'MPLYK_9 · MPLYK_30 (#4048) · [PENDING Q-HKG-167] chưa có tài khoản chia quyền chi tiết'],
      ['Tài khoản không có quyền Sửa mẫu phiếu → không có icon Sửa trên dòng', 'P2', 'MPLYK_51 · [PENDING Q-HKG-167]'],
      ['Tài khoản không có quyền Xóa mẫu phiếu → không có icon Xóa và nút «Xóa mẫu phiếu đã chọn»', 'P2', 'MPLYK_72 · [PENDING Q-HKG-167]'],
    ]),
  ]),

  U('Danh sách & tìm kiếm', [
    B('CL', 'Lưới, bộ lọc (MPLYK_3–7)', [
      ['Mặc định lưới: cột Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động; bộ lọc «Tìm theo tiêu đề», Người tạo, Thời gian sửa Từ / Đến; nút Làm mới · Thêm mới · Xóa mẫu phiếu đã chọn · Xóa bộ lọc', 'P2', 'MPLYK_4 · [Observed KS 2026-10-08] · Spec mismatch: spec ghi «Thời gian chỉnh sửa», không có lọc Người tạo / Thời gian sửa'],
      ['Tổng thể giao diện màn danh sách: bố cục, font, chính tả; zoom 80% / 200% không vỡ', 'P3', 'MPLYK_3'],
      ['Mẫu vừa tạo: Người tạo = admin_A, Thời gian tạo = lúc Lưu (dd/mm/yyyy hh:mm) — ghi nhận vị trí dòng (thứ tự sắp xếp mặc định)', 'P2', 'MPLYK_25 · [PENDING Q-HKG-72]'],
      ['Tìm tiêu đề đầy đủ `QA-AUTOTEST MP_xx <RUN_ID>` + Enter → chỉ dòng đó', 'P1', '★happy · MPLYK_5 (#3164)'],
      ['Tìm chuỗi con «<RUN_ID>» → mọi mẫu có chuỗi này, không có mẫu khác', 'P2', 'MPLYK_6 (#3164)'],
      ['Tìm «không-tồn-tại-QA» → trạng thái trống, không lỗi; ghi chữ thật (spec «Không có dữ liệu nào để hiển thị»)', 'P2', 'MPLYK_7 · [PENDING Q-HKG-173]'],
      ['Tìm chữ thường / không dấu với tiêu đề có dấu («mau phieu» ↔ «Mẫu phiếu») — ghi nhận', 'P3', '[PENDING Q-HKG-76]', 'EP'],
      ['Từ khóa «%», «_», «</td>» → không lỗi, không trả toàn bộ danh sách, chữ hiện dạng text', 'P2', '[PENDING Q-HKG-85]', 'EG'],
      ['Lọc Người tạo = admin_A → chỉ mẫu admin_A tạo; Xóa bộ lọc → về đủ danh sách', 'P2', '[Observed KS 2026-10-08] (spec không có lọc này)'],
      ['Lọc Thời gian sửa Từ = Đến = hôm nay → có mẫu vừa sửa; Từ > Đến → ghi nhận chặn hay báo', 'P2', '[Observed KS 2026-10-08]', 'BVA'],
      ['Làm mới khi đang có từ khóa → ghi nhận giữ hay xóa từ khóa; F5 → ghi nhận giữ từ khóa', 'P3', '[PENDING Q-HKG-55]'],
    ]),
  ]),

  U('Form Thêm mới — giao diện & Tiêu đề, Mô tả', [
    B('CL', 'Giao diện form (MPLYK_10–11)', [
      ['Bấm Thêm mới → modal «Tạo mới mẫu phiếu biểu quyết»: Tiêu đề * trống, Mô tả trống, «Vấn đề 1» loại «Biểu quyết» với 2 phương án khóa Đồng ý / Không đồng ý; vấn đề có Nhân bản · Xóa; nút Thêm vấn đề · Lưu · Hủy', 'P2', 'MPLYK_11 · [Observed KS 2026-10-08]'],
      ['Tổng thể form: dấu * ở Tiêu đề, Loại biểu quyết, Nội dung biểu quyết; chính tả; Tab đi lần lượt qua các ô', 'P3', 'MPLYK_10'],
    ]),
    B('EP', 'Tiêu đề (MPLYK_12–15)', [
      ['Để trống cả form → Lưu: toast «Vui lòng nhập đầy đủ thông tin», lỗi dưới ô «Tiêu đề của mẫu không được để trống» và «Nội dung biểu quyết không được để trống», không có `POST /api/voting`', 'P1', 'MPLYK_12 · MPLYK_18 · [Observed KS 2026-10-08]'],
      ['Tiêu đề chỉ khoảng trắng → Lưu bị chặn như để trống, không tạo mẫu', 'P1', 'MPLYK_13 (#3167)'],
      ['Tiêu đề có khoảng trắng đầu / cuối → Lưu → lưới và form Sửa hiện tiêu đề đã cắt khoảng trắng', 'P2', 'MPLYK_15 (#3167) · [Observed KS 2026-10-08: lưu được, chưa đọc lại giá trị]'],
      ['Tiêu đề trùng mẫu đã có → toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!», 403, lưới không thêm dòng', 'P1', 'MPLYK_14 (#3168) · [Observed KS 2026-10-08: POST /api/voting 403]'],
      ['Tiêu đề chỉ khác HOA / thường, hoặc trùng sau khi cắt khoảng trắng → ghi nhận chặn hay cho lưu', 'P2', '[PENDING Q-HKG-169]'],
      ['Tiêu đề có dấu và ký tự đặc biệt «Mẫu #1 — (Đợt 2) & ‘ý kiến’» → lưu, hiện đúng nguyên văn', 'P2', 'mục 2 checklist'],
    ]),
    B('BVA', 'Độ dài Tiêu đề (maxlength 256)', [
      ['Tiêu đề đúng 256 ký tự → lưu, lưới và form Sửa hiện đủ 256', 'P1', 'MPLYK_16 · [Observed KS 2026-10-08: maxlength=256]'],
      ['Gõ ký tự thứ 257 → ô không nhận thêm, giữ 256', 'P2', 'MPLYK_37 · [PENDING Q-HKG-168]'],
      ['Dán 300 ký tự (có khoảng trắng giữa từ) → ghi nhận cắt đúng 256 hay lùi về «từ gần ký tự 256 nhất» (MPLYK_16 ≠ MPLYK_37)', 'P2', 'MPLYK_16 (#3318) · [PENDING Q-HKG-168]'],
    ]),
    B('EG', 'Mô tả', [
      ['Mô tả để trống → Lưu được (không bắt buộc)', 'P2', 'MPLYK_25'],
      ['Mô tả 5.000 ký tự có xuống dòng → ghi nhận giới hạn / cắt, không lỗi 5xx (5.000 là mẫu — ⚠0)', 'P3', '[PENDING Q-HKG-170]'],
    ]),
  ]),

  U('Nội dung phiếu — vấn đề, loại biểu quyết, phương án', [
    B('DT', 'Loại biểu quyết × phương án (MPLYK_19–21)', [
      ['Loại «Biểu quyết» (mặc định): 2 phương án Đồng ý / Không đồng ý bị khóa, không sửa / xóa / thêm phương án', 'P1', 'MPLYK_19 · [Observed KS 2026-10-08]'],
      ['Đổi sang «Chọn 1 phương án» → 2 ô phương án trống + nút Thêm phương án; điền 2 phương án → Lưu được', 'P1', 'MPLYK_20 · [Observed KS 2026-10-08]'],
      ['Đổi sang «Chọn nhiều phương án» → 2 ô trống + Thêm phương án; điền 3 phương án → Lưu được', 'P1', 'MPLYK_21 · [Observed KS 2026-10-08]'],
      ['Chọn 1 / Chọn nhiều để trống ô phương án → Lưu: lỗi «Nội dung phương án không được bỏ trống» ở đúng ô', 'P1', 'MPLYK_20 · MPLYK_21 · [Observed KS 2026-10-08]'],
      ['Chọn 1 đã điền 2 phương án → đổi về «Biểu quyết» → phương án thay bằng Đồng ý / Không đồng ý; đổi lại Chọn 1 → ghi nhận phương án cũ còn không', 'P2', '[Observed KS 2026-10-08: đổi Chọn 1 → Chọn nhiều]', 'EG'],
      ['Phương án chỉ khoảng trắng → chặn như ô trống', 'P2', 'MPLYK_20', 'EP'],
      ['Hai phương án trùng chữ trong cùng vấn đề → ghi nhận chặn hay cho lưu', 'P3', '[PENDING Q-HKG-170]', 'EG'],
    ]),
    B('CL', 'Phương án — thêm / xóa (MPLYK_41–42)', [
      ['Thêm phương án → ô mới ở cuối; xóa phương án giữa (3 phương án) → còn 2, giữ thứ tự', 'P2', 'MPLYK_41 · MPLYK_42'],
      ['Chọn 1: xóa dần đến 1 rồi 0 phương án → ghi nhận icon xóa còn không và Lưu báo gì', 'P2', '[PENDING Q-HKG-170]', 'BVA'],
      ['20 phương án trong một vấn đề → không vỡ bố cục, Lưu rồi mở Sửa hiện đủ (20 là mẫu, không phải ngưỡng)', 'P3', '[PENDING Q-HKG-170]', 'BVA'],
    ]),
    B('CL', 'Vấn đề — thêm / nhân bản / xóa (MPLYK_17, 22–24)', [
      ['Thêm vấn đề → «Vấn đề 2» loại mặc định Biểu quyết', 'P2', 'MPLYK_22 · [Observed KS 2026-10-08]'],
      ['Nhân bản vấn đề Chọn nhiều có 3 phương án → vấn đề mới cùng nội dung, loại, phương án, đánh số kế tiếp', 'P2', 'MPLYK_24 · [Observed KS 2026-10-08]'],
      ['Xóa vấn đề giữa (3 vấn đề) → còn 2, đánh số lại Vấn đề 1, 2', 'P2', 'MPLYK_23'],
      ['Xóa đến vấn đề cuối cùng → ghi nhận còn nút xóa không; nếu xóa được thì Lưu phải báo «Nội dung mẫu không được bỏ trống»', 'P2', 'MPLYK_17 · [PENDING Q-HKG-171]'],
      ['Vấn đề 2 để trống Nội dung biểu quyết → Lưu: lỗi ở đúng vấn đề 2, vấn đề 1 không báo', 'P2', 'MPLYK_18 · [Observed KS 2026-10-08: Lưu bị chặn vì vấn đề 2 trống]'],
      ['30 vấn đề → không vỡ, Lưu rồi mở Sửa hiện đủ 30 (30 là mẫu)', 'P3', '[PENDING Q-HKG-170]', 'BVA'],
    ]),
  ]),

  U('Lưu / Hủy thêm mới', [
    B('ST', 'Lưu (MPLYK_25–28)', [
      ['Tiêu đề + 2 vấn đề (Biểu quyết; Chọn 1 có 2 phương án), Mô tả trống → Lưu: toast «Tạo mới mẫu phiếu biểu quyết thành công.», modal đóng, dòng mới ở lưới; mở Sửa thấy đúng nội dung', 'P0', '★happy · MPLYK_25 · [Observed KS 2026-10-08]'],
      ['Đủ Tiêu đề + Mô tả + 3 vấn đề 3 loại → Lưu thành công, mở Sửa thấy Mô tả và đủ 3 vấn đề', 'P1', 'MPLYK_26'],
      ['Tạo 3 mẫu liên tiếp (mở Thêm mới ngay sau khi lưu) → cả 3 lưu được, form mới không giữ dữ liệu cũ', 'P1', 'MPLYK_25 (#3322 «thêm liên tục bị báo lỗi»)', 'EG'],
      ['Bấm Lưu 2 lần thật nhanh → chỉ 1 mẫu được tạo', 'P2', 'mục 7 checklist', 'EG'],
      ['Nhập dở → Hủy → modal đóng, không thêm mẫu', 'P2', 'MPLYK_27'],
      ['Nhập dở → X → không thêm mẫu; ghi nhận có hỏi xác nhận bỏ thay đổi không', 'P2', 'MPLYK_28 · [PENDING Q-HKG-68]'],
      ['Nhập dở → Esc / bấm ra ngoài modal → ghi nhận đóng hay giữ, có mất dữ liệu không', 'P3', '[PENDING Q-HKG-68]'],
    ]),
  ]),

  U('Sửa mẫu phiếu', [
    B('CL', 'Form Cập nhật (MPLYK_50–70)', [
      ['Bấm Sửa → modal «Cập nhật mẫu phiếu biểu quyết» điền sẵn Tiêu đề, Mô tả, đủ vấn đề / loại / phương án như lúc lưu', 'P1', 'MPLYK_53'],
      ['Sửa tiêu đề + thêm vấn đề Chọn nhiều → Lưu: toast thành công (ghi chữ thật; spec «Cập nhật mẫu phiếu thành công»), lưới đổi tiêu đề, Thời gian sửa cập nhật', 'P1', '★happy · MPLYK_68 · [PENDING Q-HKG-173]'],
      ['Không đổi gì → Lưu → thành công, dữ liệu giữ nguyên; ghi nhận Thời gian sửa có đổi', 'P2', 'MPLYK_67'],
      ['Xóa trống Tiêu đề (hoặc chỉ khoảng trắng) → Lưu bị chặn với lỗi bắt buộc', 'P2', 'MPLYK_54 · MPLYK_55'],
      ['Đổi tiêu đề trùng mẫu khác → báo tiêu đề đã tồn tại, không lưu', 'P1', 'MPLYK_56 (#3168)'],
      ['Giữ nguyên tiêu đề của chính nó, chỉ sửa Mô tả → Lưu được, không bị báo trùng với chính nó', 'P1', '[PENDING Q-HKG-169]', 'EG'],
      ['Đổi vấn đề Chọn nhiều → Biểu quyết và xóa 1 vấn đề → Lưu, mở lại đúng', 'P2', 'MPLYK_61–66'],
      ['Sửa rồi Hủy / X → lưới và nội dung mẫu như cũ', 'P2', 'MPLYK_69 · MPLYK_70'],
      ['Sửa mẫu đã dùng để tạo phiếu → phiếu tạo trước đó không đổi nội dung', 'P2', '[PENDING Q-HKG-172]', 'EG'],
    ]),
  ]),

  U('Sao chép mẫu phiếu', [
    B('CL', 'Sao chép (MPLYK_31–49)', [
      ['Bấm Sao chép → form tạo mới: Tiêu đề trống, Mô tả và nội dung giữ như bản gốc', 'P1', 'MPLYK_46 · [Observed KS 2026-10-08]'],
      ['Nhập tiêu đề mới, giữ nội dung → Lưu → mẫu mới ở lưới, bản gốc không đổi', 'P1', '★happy · MPLYK_46'],
      ['Sao chép, thêm vấn đề → Lưu → bản mới có thay đổi, bản gốc giữ nguyên', 'P2', 'MPLYK_47'],
      ['Sao chép rồi nhập lại đúng tiêu đề bản gốc → báo tiêu đề đã tồn tại', 'P2', 'MPLYK_35 (#3168)'],
      ['Sao chép → Lưu ngay khi Tiêu đề trống → báo bắt buộc', 'P2', 'MPLYK_33'],
      ['Sao chép → Hủy / X → không thêm mẫu', 'P2', 'MPLYK_48 · MPLYK_49'],
    ]),
  ]),

  U('Xóa mẫu phiếu', [
    B('CL', 'Xóa một mẫu (MPLYK_73–80)', [
      ['Icon Xóa trên dòng → popconfirm «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tên>?» (Hủy / Xóa), tên đúng dòng đã bấm', 'P2', 'MPLYK_74 · [Observed KS 2026-10-08]'],
      ['Popconfirm → Xóa → toast, dòng biến mất; tìm lại tiêu đề → 0 dòng; F5 vẫn không có', 'P1', '★happy · MPLYK_77 · toast UI «Xóa thành công» ≠ spec «Đã xóa thành công» (#3975 từng hiện tiếng Anh) · [PENDING Q-HKG-173]'],
      ['Popconfirm → Hủy → không xóa, dòng còn', 'P2', 'MPLYK_80'],
    ]),
    B('CL', 'Xóa nhiều (MPLYK_75–76, 78–79)', [
      ['Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → xác nhận → cả 2 mất, mẫu không tick còn', 'P1', 'MPLYK_76'],
      ['Tick 1 mẫu → «Xóa mẫu phiếu đã chọn» → xóa đúng mẫu đó', 'P2', 'MPLYK_75'],
      ['Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → Hủy → còn đủ', 'P2', 'MPLYK_78 · MPLYK_79'],
      ['Không tick dòng nào → «Xóa mẫu phiếu đã chọn» mờ hoặc báo — ghi nhận', 'P3', 'mục 15 checklist', 'EG'],
    ]),
    B('EG', 'Xóa khi mẫu đang được dùng / đồng thời', [
      ['Xóa mẫu đã dùng để tạo phiếu → ghi nhận chặn hay xóa được; phiếu đã tạo còn nguyên nội dung', 'P2', '[PENDING Q-HKG-172]'],
      ['Tab A xóa mẫu; tab B đang mở Sửa mẫu đó → Lưu → báo lỗi rõ ràng, không tạo lại mẫu', 'P3', '[PENDING Q-HKG-81]'],
    ]),
  ]),

  U('Mẫu phiếu ở form Phiếu (liên sheet)', [
    B('CL', 'Dropdown «Mẫu phiếu» của form phiếu', [
      ['Mẫu vừa tạo có trong dropdown «Mẫu phiếu» ở form Tạo mới phiếu; chọn → nội dung phiếu = nội dung mẫu (kiểm chi tiết ở sheet «Phiếu - Danh sách & form»)', 'P1', 'QLPLYK_51 · [Observed KS 2026-10-08: dropdown có mẫu]'],
      ['Mẫu đã xóa không còn trong dropdown «Mẫu phiếu»', 'P2', 'QLPLYK_52'],
      ['Đổi tiêu đề mẫu → dropdown hiện tiêu đề mới', 'P3', 'QLPLYK_51'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'Nội dung độc hại, API trái quyền', [
      ['Tiêu đề `<img src=x onerror=alert(1)>` → lưu, hiện dạng text ở lưới, popconfirm xóa và dropdown Mẫu phiếu; không chạy script', 'P1', 'mục 19 checklist'],
      ['Nội dung biểu quyết / phương án `<script>alert(1)</script>` → hiện dạng text khi mở Sửa và khi phiếu tạo từ mẫu được biểu quyết', 'P1', 'mục 19 checklist'],
      ['thanh_vien gọi `POST /api/voting` bằng phiên đăng nhập của mình → 401/403, không tạo mẫu', 'P0', '[security]'],
      ['thanh_vien gọi `DELETE /api/voting/<id mẫu của admin_A>` → 401/403, mẫu còn', 'P0', '[security]'],
      ['Tiêu đề có emoji «Mẫu 📊» → ghi nhận lưu / hiện', 'P3', '[PENDING Q-HKG-85]'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID)', [
    B('EG', 'TC phát sinh do QA chọn 2026-10-08', [
      ['Chưa đăng nhập mở thẳng `/admin/votings` → về `/auth/login`, không thấy lưới, không có response 200 chứa danh sách mẫu', 'P0', 'R-14 · [Jordan W5 #17]'],
      ['thanh_vien phát lại request Sửa mẫu (ID mẫu A) bằng phiên của mình → 4xx (kỳ vọng 403), mẫu A giữ tiêu đề', 'P1', '[security] · [Jordan W5 #18]'],
      ['thanh_vien phát lại request đọc danh sách / chi tiết mẫu → 4xx, không trả dữ liệu mẫu', 'P2', '[security] · [Jordan W5 #19]'],
      ['Nhân bản vấn đề loại «Biểu quyết» → vấn đề mới vẫn khóa Đồng ý / Không đồng ý, không có «Thêm phương án»', 'P2', 'MPLYK_24 · MPLYK_19 · [Jordan W5 #20]', 'DT'],
    ]),
  ]),
]);
