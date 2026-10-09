/**
 * Cây blueprint wave 6 — sheet 17 «Kết luận» (panel Điều hành › tab «Kết luận» trong phòng họp). Nguồn sự thật cho ID (R-53).
 * Cổng 2 — QA ủy quyền (D-30). Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec (KL_x của report
 * «(Tham dự) Kết luận»; ma trận «Thao tác cho màn hình tham gia» dòng 75–79), ★happy, [PENDING Q-…], [Observed KS 2026-10-08],
 * [security], «Spec mismatch». Spec = report khách viết cho UI cũ → lệch UI iMeeting ghi «Spec mismatch».
 * Rich text KL_48–152 gộp theo nhóm công cụ (D-30 mục 4); dòng «Thư viện ko hỗ trợ» gộp một lá ghi nhận.
 * Dữ liệu (R-38): phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` Công bố hôm nay + kết luận `QA-AUTOTEST <MÃ> <RUN_ID> <hậu tố>` — dọn sau case.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_KL_', 'Kết luận', [
  U('Quyền & lối vào tab Kết luận', [
    B('AUTHZ', 'Vai trò × Kết luận (KL_1–2 · ma trận «Thao tác cho màn hình tham gia» dòng 75–79)', [
      ['chu_tri vào phòng phiên Công bố → panel Điều hành → tab «Kết luận» có Lọc kết luận · Tạo văn bản kết luận · Tạo kết luận, select «Chọn biểu mẫu văn bản kết luận», «Nội dung: <phiên>», ô «Tìm kiếm kết luận», ô «Nhập kết luận...»', 'P1', '★happy · KL_1 · KL_4 · ma trận dòng 76–79 · [Observed KS 2026-10-08]'],
      ['thu_ky vào phòng phiên Công bố → tab «Kết luận» có Tạo kết luận · Tạo văn bản kết luận; tạo được 1 kết luận', 'P1', 'KL_1 · ma trận dòng 77 · không vào được phòng → L-02'],
      ['thanh_vien (Cá nhân tham gia) trong phòng Đang diễn ra: thấy kết luận chu_tri vừa tạo, có ô tìm; không có Tạo kết luận · Tạo văn bản kết luận · nút sửa / xóa', 'P0', 'KL_2 · ma trận dòng 75, 77–79 · L-02'],
      ['ho_tro trong phòng Đang diễn ra: ghi nhận có xem được kết luận không; không có nút Tạo / sửa / xóa', 'P1', 'KL_2 ≠ ma trận dòng 75 · [PENDING Q-HKG-208] · L-02'],
      ['Khách mời trong phòng: xem được kết luận, không có nút Tạo / sửa / xóa', 'P2', 'KL_2 · ma trận dòng 75 · [PENDING Q-HKG-01] chưa có tài khoản khách mời · L-02'],
    ]),
  ]),

  U('Giao diện tab Kết luận', [
    B('CL', 'Giao diện, mặc định (KL_3–5)', [
      ['Tổng thể tab «Kết luận»: căn lề, font, chính tả mọi nhãn / placeholder; zoom 80% / 200% không vỡ', 'P3', 'KL_3 · D-29'],
      ['Mặc định: ô «Tìm kiếm kết luận» trống, select «Nội dung: <phiên>», ô «Nhập kết luận...» trống; spec «Lọc theo: Không có» → ghi lệch', 'P2', 'KL_4 · KL_6 · KL_14 · [Observed KS 2026-10-08] · Spec mismatch'],
      ['Danh sách kết luận: chữ căn trái, rê chuột đổi màu nền dòng; ghi nhận thứ tự (cũ trước / mới trước)', 'P3', 'KL_5 · [PENDING Q-HKG-72]'],
      ['Mở tab «Kết luận»: có / không toast «Không thể tải danh sách biểu mẫu»; select «Chọn biểu mẫu văn bản kết luận» liệt kê gì', 'P1', '[Observed KS 2026-10-08] · FAIL tiềm năng khảo sát §7.1 · [PENDING Q-HKG-207]'],
      ['Phiên chưa có kết luận: trạng thái rỗng của danh sách — chép chữ', 'P3', '[PENDING Q-HKG-107]', 'EG'],
    ]),
  ]),

  U('Thêm kết luận', [
    B('CL', 'Thêm kết luận — happy path (KL_18, KL_37)', [
      ['chu_tri nhập nội dung → lưu → kết luận hiện ở danh sách; F5 vẫn còn (phiên còn Công bố)', 'P0', '★happy · KL_37 · KL_18 · [PENDING Q-HKG-206] tạo khi phiên còn Công bố'],
      ['Chọn «Nội dung» = ND1 rồi tạo kết luận → kết luận thuộc ND1; chọn lại phiên → ghi nhận kết luận ND1 còn hiện không', 'P1', 'KL_37 «phiên họp/nội dung» · KL_16'],
    ]),
    B('EP', 'Ô «Nhập kết luận...» (KL_19–27)', [
      ['Để trống → lưu: bị chặn, báo lỗi (spec «nội dung kết luận không được để trống»), không thêm dòng', 'P1', 'KL_19 · [PENDING Q-HKG-107] chữ lỗi'],
      ['Chỉ khoảng trắng → bị chặn như để trống', 'P1', 'KL_19 · KL_25'],
      ['Chữ có dấu và không dấu «Kết luận phiên họp — ket luan» → lưu, hiện đúng nguyên văn', 'P2', 'KL_20'],
      ['Chỉ số «1234567890» → lưu, hiện đúng', 'P2', 'KL_21'],
      ['Ký tự đặc biệt «@ # $ % ^ & * ( ) [ ] { } / \\ ; : ? ! _ -» → lưu, hiện đúng', 'P2', 'KL_22'],
      ['Thẻ HTML «<b>đậm</b> <i>nghiêng</i>» → hiện nguyên văn dạng chữ (không in đậm), F5 vẫn vậy', 'P1', 'KL_24'],
      ['Khoảng trắng đầu / cuối → lưu đã cắt khoảng trắng', 'P2', 'KL_25'],
      ['Dán (Ctrl+V) nội dung từ clipboard → lưu đúng nội dung đã dán', 'P2', 'KL_26'],
      ['Nội dung trùng kết luận đã có → vẫn tạo được, danh sách có 2 dòng', 'P2', 'KL_27'],
      ['Nhiều dòng: ghi nhận Enter gửi hay xuống dòng; nội dung 3 dòng lưu giữ đúng xuống dòng', 'P2', 'checklist 2.10', 'EG'],
      ['Emoji «Kết luận 📌» → ghi nhận lưu / hiện', 'P3', '[PENDING Q-HKG-85]', 'EG'],
    ]),
    B('EG', 'Độ dài thăm dò (KL_23 «không giới hạn», ⊘0)', [
      ['5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi, không 5xx (5.000 là mẫu, ⊘0)', 'P2', 'KL_23 · [PENDING Q-HKG-117] · [Jordan W6 KL: BVA → EG, không có biên spec]'],
      ['Dán 20.000 ký tự → ghi nhận, không treo, không 5xx (⊘0)', 'P3', 'KL_23 · [PENDING Q-HKG-117] · [Jordan W6 KL: BVA → EG, không có biên spec]'],
    ]),
    B('EG', 'Thao tác lặp', [
      ['Bấm lưu 2 lần thật nhanh → chỉ 1 kết luận', 'P2', 'checklist 13.1'],
      ['Tạo 3 kết luận liên tiếp → đủ 3 dòng, ô nhập trống lại sau mỗi lần', 'P2', 'KL_37'],
    ]),
  ]),

  U('Sửa kết luận', [
    B('CL', 'Sửa (KL_39)', [
      ['chu_tri sửa nội dung kết luận → lưu → hiện nội dung mới; F5 vẫn còn', 'P1', '★happy · KL_39 · nút sửa chưa quan sát'],
      ['Sửa xóa trống nội dung → lưu bị chặn, giữ nội dung cũ', 'P1', 'KL_19 · KL_39', 'EP'],
      ['Sửa rồi Hủy / Esc → giữ nội dung cũ; ghi nhận có hỏi bỏ thay đổi không', 'P2', '[PENDING Q-HKG-68]'],
      ['thu_ky sửa kết luận do chu_tri tạo → ghi nhận được hay bị chặn', 'P2', 'KL_1 · [PENDING Q-HKG-208]', 'AUTHZ'],
      ['chu_tri và thu_ky cùng mở sửa một kết luận, lần lượt lưu → ghi nhận ghi đè hay báo xung đột', 'P3', '[PENDING Q-HKG-81]', 'EG'],
    ]),
  ]),

  U('Xóa kết luận', [
    B('CL', 'Xóa (KL_38)', [
      ['chu_tri xóa kết luận → dòng mất; F5 không còn', 'P1', '★happy · KL_38 · nút xóa chưa quan sát'],
      ['Xóa → hộp xác nhận (nếu có) → Hủy → kết luận còn; ghi nhận có hộp xác nhận không', 'P2', 'checklist 14 · 18'],
      ['Sau khi chu_tri xóa, thanh_vien trong phòng không còn thấy kết luận đó', 'P1', 'KL_38 · L-02'],
      ['thu_ky xóa kết luận do chu_tri tạo → ghi nhận được hay bị chặn', 'P2', 'KL_1 · [PENDING Q-HKG-208]', 'AUTHZ'],
    ]),
  ]),

  U('Tìm kiếm kết luận', [
    B('EP', 'Ô «Tìm kiếm kết luận» (KL_6–13, KL_28–31)', [
      ['Ô trống, Enter → hiện đủ kết luận (không bắt buộc nhập)', 'P2', 'KL_6 · KL_7'],
      ['Từ khóa có trong nội dung → chỉ kết luận chứa từ khóa', 'P1', '★happy · KL_28 · KL_8'],
      ['Từ khóa khác HOA / thường («KẾT LUẬN» ↔ «kết luận») → cùng kết quả', 'P1', 'KL_9'],
      ['Từ khóa không dấu với nội dung có dấu → ghi nhận', 'P3', '[PENDING Q-HKG-76]'],
      ['Từ khóa «%», «Alp_a», «</td>», «@#$» → không lỗi, không trả toàn bộ danh sách, chữ hiện dạng text', 'P2', 'KL_10'],
      ['Từ khóa có khoảng trắng đầu / cuối → vẫn ra kết luận (đã cắt khoảng trắng)', 'P2', 'KL_11'],
      ['Từ khóa tiếng Việt có dấu gõ bằng bộ gõ → ra đúng, không lỗi font', 'P2', 'KL_12'],
      ['Dán từ khóa (Ctrl+V) → ra đúng', 'P3', 'KL_13'],
      ['Không có kết quả → danh sách trống kèm chữ (spec «Không có giá trị hợp lệ»)', 'P2', 'KL_29 · [PENDING Q-HKG-107]'],
      ['Tìm theo tên nội dung «ND1 QA» / tên phiên → ghi nhận có trả kết luận không', 'P3', 'KL_28 (ghi chú khách «Không tìm được tên nội dung, tên phiên họp»)', 'EG'],
      ['Xóa từ khóa → Enter → về danh sách mặc định', 'P2', 'KL_31'],
      ['F5 sau khi tìm → ghi nhận giữ hay mất từ khóa', 'P3', '[PENDING Q-HKG-55]'],
    ]),
  ]),

  U('Lọc theo nội dung', [
    B('CL', 'Select «Nội dung» / nút «Lọc kết luận» (KL_14–17, KL_32–34)', [
      ['Mở select «Nội dung»: liệt kê phiên + ND1, ND2; bấm «Lọc kết luận» → ghi nhận mở gì', 'P2', 'KL_15 · [Observed KS 2026-10-08]'],
      ['Chọn ND1 → chỉ kết luận của ND1', 'P1', '★happy · KL_32 · KL_16'],
      ['Chọn cùng lúc ND1 và ND2 → ghi nhận chọn nhiều được không', 'P2', 'KL_17 · Spec mismatch nếu chỉ chọn được một'],
      ['Chọn ND2 chưa có kết luận → danh sách trống kèm chữ (spec «Không có giá trị hợp lệ»)', 'P2', 'KL_32 · [PENDING Q-HKG-107]'],
      ['Chọn ND1 + từ khóa → chỉ kết luận ND1 chứa từ khóa', 'P1', 'KL_33 · KL_30', 'DT'],
      ['Bỏ lọc (chọn lại phiên) → về danh sách mặc định', 'P2', 'KL_34'],
      ['F5 khi đang lọc → ghi nhận giữ hay mất giá trị lọc', 'P3', 'KL_34 (ghi chú khách «F5 bị mất giá trị lọc») · [PENDING Q-HKG-55]'],
    ]),
  ]),

  U('Văn bản kết luận', [
    B('CL', 'Tạo văn bản kết luận (KL_40–43)', [
      ['Bấm «Tạo văn bản kết luận» → popup mẫu văn bản có Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết (nếu có) đúng của phiên', 'P1', '★happy · KL_40 · popup chưa quan sát'],
      ['Lưu văn bản kết luận → hiện ở danh sách văn bản tab «Kết luận»', 'P1', '★happy · KL_40'],
      ['Chọn biểu mẫu ở «Chọn biểu mẫu văn bản kết luận» rồi tạo văn bản → nội dung theo biểu mẫu', 'P2', '[PENDING Q-HKG-207]'],
      ['Phiên có phiếu biểu quyết gắn phiên → văn bản có mục Biểu quyết', 'P2', 'KL_40 «Biểu quyết (nếu có)» · [PENDING Q-HKG-224]', 'DT'],
      ['Phiên không có phiếu → văn bản không có mục Biểu quyết (hoặc mục trống)', 'P2', 'KL_41–43 · [PENDING Q-HKG-224]', 'DT'],
      ['Thời gian phiên trên văn bản đầy đủ ngày, giờ bắt đầu và giờ kết thúc', 'P2', 'KL_40 (ghi chú khách «Thời gian phiên họp kết thúc hiển thị ko đầy đủ»)', 'EG'],
      ['Mở popup rồi Hủy / X → không thêm văn bản', 'P2', 'KL_40'],
      ['Lưu văn bản khi tên để trống → ghi nhận chặn / tên mặc định', 'P2', '[PENDING Q-HKG-224]', 'EP'],
      ['Sửa văn bản đã lưu → mở lại, đổi nội dung, lưu → nội dung mới', 'P2', 'KL_1 «Thêm/sửa/xóa văn bản kết luận»'],
    ]),
    B('CL', 'Xóa văn bản kết luận (KL_44–47)', [
      ['Xóa văn bản → popup «Xác nhận xóa <tên văn bản>?» → xác nhận → văn bản mất', 'P1', '★happy · KL_44'],
      ['Xóa văn bản → popup → Hủy → văn bản còn', 'P2', 'KL_45'],
      ['Xóa văn bản → popup → X / Esc / bấm ra ngoài → văn bản còn', 'P2', 'KL_46 · KL_47 · [PENDING Q-HKG-68]'],
    ]),
    B('CL', 'Tải xuống · Xuất PDF · người xem', [
      ['Tải xuống văn bản → file tải về mở được, nội dung khớp văn bản', 'P2', 'mục «Tải xuống văn bản kết luận» (report không có dòng kiểm) · [PENDING Q-HKG-224]'],
      ['Xuất PDF → file .pdf mở được, nội dung khớp văn bản', 'P2', 'mục «Xuất định dạng PDF» (report không có dòng kiểm)'],
      ['thanh_vien trong phòng xem được văn bản kết luận, không có nút xóa / sửa', 'P1', 'KL_2 · L-02', 'AUTHZ'],
    ]),
  ]),

  U('Trình soạn văn bản kết luận (rich text)', [
    B('CL', 'Công cụ soạn thảo (KL_48–152 gộp theo nhóm công cụ — D-30 mục 4)', [
      ['Nhập, sửa văn bản; Hoàn tác (Ctrl+Z) / Làm lại (Ctrl+Y)', 'P2', 'KL_48 · KL_100–102'],
      ['Kiểu văn bản: Văn bản thường · Tiêu đề · Phụ đề · Tiêu đề 1–4 cho dòng mới và cho đoạn bôi đen', 'P3', 'KL_49–50'],
      ['Phông chữ: mặc định (ghi số đo) + chọn phông khác cho dòng mới và đoạn bôi đen, chỉ chọn được một phông', 'P2', 'KL_51–53 · [PENDING Q-HKG-209] phông mặc định'],
      ['Cỡ chữ: mặc định (ghi số đo) + chọn cỡ khác, chỉ chọn được một cỡ', 'P2', 'KL_54–56 · [PENDING Q-HKG-209] cỡ mặc định'],
      ['In đậm / in nghiêng / gạch chân: bật rồi tắt bằng nút và phím tắt, cho dòng mới và đoạn bôi đen', 'P2', 'KL_57–74'],
      ['Căn trái (mặc định) / phải / giữa / hai bên; tăng / giảm thụt lề', 'P2', 'KL_75–88 · KL_90 · KL_93–94 · KL_96 · KL_99'],
      ['Đánh dấu đầu dòng / đánh số: bật cho dòng mới, cho đoạn bôi đen, rồi bỏ', 'P2', 'KL_104–105 · KL_108 · KL_110–111 · KL_114'],
      ['Chèn hình ảnh: hộp chọn file chỉ lọc ảnh; ảnh hiện, không che chữ', 'P2', 'KL_116'],
      ['Chèn bảng: lưới chọn (spec tối đa 10 cột × 10 dòng), nhập chữ trong ô, kéo độ rộng cột', 'P2', 'KL_118–120'],
      ['Gắn liên kết cho đoạn bôi đen: chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ', 'P2', 'KL_123–125'],
      ['Màu chữ (mặc định đen) / màu đánh dấu (mặc định Không) cho dòng mới và đoạn bôi đen', 'P3', 'KL_126–131'],
      ['Cắt / di chuyển / sao chép / dán (giữ định dạng và dán bỏ định dạng)', 'P2', 'KL_132–134 · KL_137–142'],
      ['Xóa tất cả định dạng của đoạn bôi đen → về định dạng mặc định (ghi số đo)', 'P3', 'KL_135–136 · [PENDING Q-HKG-209] (spec cỡ 12 ≠ mặc định 13 ở KL_54)'],
      ['Tìm và thay thế; tìm kiếm trong văn bản (toàn văn bản / trong đoạn bôi đen)', 'P3', 'KL_143–147 · KL_149–150'],
      ['In: hộp in xem trước văn bản', 'P3', 'KL_148'],
      ['Mã HTML: chuyển chế độ xem HTML, sửa thẻ HTML → về chế độ soạn thảo hiện đúng định dạng', 'P2', 'KL_151–152'],
      ['Các dòng report ghi «[Untest] Thư viện ko hỗ trợ» → ghi nhận công cụ nào có trên build', 'P3', 'KL_89 · 91 · 92 · 95 · 97 · 98 · 103 · 106 · 107 · 109 · 112 · 113 · 115 · 117 · 121 · 122 — gộp ghi nhận (D-30)', 'EG'],
    ]),
  ]),

  U('Kết luận × trạng thái phiên', [
    B('ST', 'Phiên Đang diễn ra / đã kết thúc', [
      ['Phiên Đang diễn ra: chu_tri tạo kết luận → thanh_vien trong phòng thấy kết luận (sau khi tải lại nếu cần)', 'P1', 'KL_37 · KL_2 · L-02'],
      ['Phiên đã kết thúc: ghi nhận chu_tri còn thêm / sửa / xóa kết luận không, thanh_vien còn xem không', 'P2', '[PENDING Q-HKG-206] · L-02'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'XSS, API trái quyền (KL_153–154)', [
      ['Nội dung kết luận `<img src=x onerror=…>` → hiện dạng chữ ở danh sách, sau F5; không chạy script', 'P1', '[security] · KL_153'],
      ['Ô «Tìm kiếm kết luận» `<script>…</script>` → không chạy, không lỗi', 'P2', '[security] · KL_10 · KL_153'],
      ['Văn bản kết luận: chèn `<img onerror>` qua chế độ Mã HTML → lưu, mở lại không chạy script', 'P1', '[security] · KL_154 ([Untest] ở report khách)'],
      ['thanh_vien phát lại request Tạo kết luận (mẫu của chu_tri) bằng token của mình → 4xx, không thêm kết luận', 'P0', '[security] · ma trận dòng 77'],
      ['thanh_vien phát lại request Sửa kết luận của chu_tri → 4xx, nội dung giữ nguyên', 'P1', '[security] · ma trận dòng 78'],
      ['thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx, kết luận còn', 'P0', '[security] · ma trận dòng 79'],
      ['ho_tro phát lại request Tạo kết luận → 4xx, không thêm kết luận', 'P1', '[security] · KL_1 · ma trận dòng 77'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W6', [
    B('AUTHZ', 'Phạm vi dữ liệu & quyền thu_ky trên kết luận của mình', [
      ['Kết luận cô lập theo phiên: kết luận tạo ở phiên A không hiện ở phiên B (tìm cũng không ra); phiên A vẫn còn', 'P1', '[Jordan W6 KL #24] · lỗi phạm vi dữ liệu theo id phiên', 'AUTHZ'],
      ['thu_ky sửa và xóa kết luận của chính mình → F5 giữ bản sửa, dòng đã xóa mất, dòng đối chứng còn', 'P1', '[Jordan W6 KL #25] · KL_1 · ma trận dòng 78–79'],
    ]),
    B('ST', 'Chuyển trạng thái không hợp lệ của kết luận', [
      ['Cửa sổ 2 chưa F5 sửa kết luận đã bị xóa ở cửa sổ chính → báo lỗi / dòng biến mất, không tạo lại, không 5xx', 'P2', '[Jordan W6 KL #26a] · learnings 2026-08-24 (≥3 chuyển ✗)'],
      ['Cửa sổ 2 chưa F5 xóa lại kết luận đã bị xóa → không lỗi trắng trang, không mất dòng khác', 'P2', '[Jordan W6 KL #26b] · learnings 2026-08-24'],
      ['«Hủy phiên họp» khi chu_tri đang mở tab «Kết luận», rồi tạo kết luận → ghi nhận chặn hay không, không 5xx', 'P2', '[Jordan W6 KL #26c] · [PENDING Q-HKG-206]'],
    ]),
    B('EG', 'Văn bản kết luận — API trái quyền và nội dung', [
      ['thanh_vien phát lại request lưu / xóa văn bản kết luận bằng token của mình → 4xx, văn bản không đổi', 'P1', '[security] · [Jordan W6 KL #27] · KL_1 · KL_2'],
      ['Văn bản kết luận có chứa các kết luận đã tạo không → ghi nhận', 'P2', '[Jordan W6 KL #28] · KL_40 · [PENDING Q-HKG-225]'],
    ]),
  ]),
]);
