/**
 * Cây blueprint wave 5 — sheet 19b «Phiếu - Biểu quyết & kết quả» (phiếu độc lập: Chạy · Phiếu của tôi · biểu quyết · kết quả · Kết thúc · Công bố).
 * Nguồn sự thật cho ID (R-53). CHƯA DUYỆT (cổng 2).
 * Ref: QLPLYK_x (sheet Quản lý), PLYKCT_x (sheet Phiếu biểu quyết của tôi), MPLYK_x (loại biểu quyết), «#n» = lỗi khách trong report.
 * Dữ liệu (R-38): phiếu `QA-AUTOTEST <MÃ> <RUN_ID>` do admin_A tạo trong case, người điều hành chu_tri, người biểu quyết thanh_vien
 * (+ thu_ky khi case cần 2 người); dọn: Kết thúc (nếu đang chạy) → Xóa → tìm lại 0 dòng.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_PLB_', 'Phiếu - Biểu quyết & kết quả', [
  U('Chạy phiếu', [
    B('ST', 'Khởi chạy (QLPLYK_229–238, PLYKCT_50–51)', [
      ['admin_A bấm Chạy phiếu trên phiếu Hoạt động độc lập → không có hộp xác nhận, toast «Chạy phiếu thành công», trạng thái «Đang biểu quyết», nút dòng đổi sang Xem kết quả; `PUT /api/survey/run/:id` 200', 'P0', '★happy · QLPLYK_237 · [Observed KS 2026-10-08]'],
      ['Sau khi chạy: thanh_vien (người biểu quyết) thấy phiếu ở «Phiếu của tôi» với nút «Tham gia biểu quyết»', 'P0', 'QLPLYK_237 · [Observed KS 2026-10-08]'],
      ['chu_tri (người điều hành) bấm «Chạy phiếu» ở «Phiếu của tôi» → Đang biểu quyết', 'P1', 'PLYKCT_51 · [Observed KS 2026-10-08: có nút Chạy phiếu]'],
      ['Người không điều hành phiếu không có Chạy phiếu (thanh_vien ở «Phiếu của tôi» chỉ có «Xem phiếu»)', 'P1', 'QLPLYK_229 (#3342) · [Observed KS 2026-10-08]', 'AUTHZ'],
      ['Phiếu Bản nháp không có Chạy phiếu', 'P2', 'QLPLYK_232'],
      ['Phiếu Hoạt động đặt Thời điểm kết thúc = hiện tại +2 phút, chờ quá giờ rồi bấm Chạy → phiếu chuyển thẳng «Kết thúc»', 'P2', 'QLPLYK_233 (#3351)'],
      ['Tick 2 phiếu Hoạt động → ghi nhận có chạy hàng loạt không', 'P3', 'QLPLYK_238 · Spec UI cũ'],
      ['Thời gian bắt đầu ở modal kết quả = lúc bấm Chạy (không phải lúc Hoàn thành)', 'P2', '[PENDING Q-HKG-176]'],
      ['Bấm Chạy 2 lần thật nhanh → chuyển 1 lần, không lỗi', 'P3', 'mục 7 checklist', 'EG'],
    ]),
  ]),

  U('Phiếu của tôi — danh sách', [
    B('CL', 'Lưới, tìm, lọc (PLYKCT_1–46)', [
      ['thanh_vien mở «Phiếu của tôi» `/admin/my-surveys` → cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Vai trò · Trạng thái · Hành động; chỉ phiếu mình được gán', 'P1', 'PLYKCT_1 · PLYKCT_4 · [Observed KS 2026-10-08]'],
      ['Cùng một phiếu: Vai trò «Tham dự biểu quyết» ở thanh_vien, «Điều hành» ở chu_tri', 'P1', '[Observed KS 2026-10-08]'],
      ['Phiếu không gán cho mình không hiện ở «Phiếu của tôi»', 'P0', 'PLYKCT_1', 'AUTHZ'],
      ['Tìm theo tiêu đề đầy đủ / chuỗi con / không tồn tại → đúng phiếu / trống', 'P2', 'PLYKCT_7–9'],
      ['Lọc Trạng thái «Đang biểu quyết» → đúng phiếu', 'P2', 'PLYKCT_22'],
      ['Tìm kiếm nâng cao Vai trò = Điều hành → chỉ phiếu mình điều hành; ghi nhận có trường Vai trò không', 'P2', 'PLYKCT_26'],
      ['Tìm kiếm nâng cao Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ', 'P3', 'PLYKCT_17–42'],
      ['F5 → giữ bộ lọc và từ khóa', 'P3', 'PLYKCT_44 · PLYKCT_45 · [PENDING Q-HKG-55]'],
    ]),
    B('DT', 'Nút theo vai trò × trạng thái (PLYKCT_5–6)', [
      ['Người biểu quyết: Hoạt động → «Xem phiếu»; Đang biểu quyết chưa gửi → «Tham gia biểu quyết»; đã gửi → «Xem / sửa phiếu đã gửi»; Kết thúc → ghi nhận; Đã công bố → «Xem kết quả», «Xem phiếu đã gửi»', 'P1', 'PLYKCT_6 · [Observed KS 2026-10-08]'],
      ['Người điều hành: Hoạt động → «Chạy phiếu», «Xem phiếu»; Đang biểu quyết → «Xem kết quả», «Xem phiếu»; Kết thúc / Đã công bố → «Xem kết quả»', 'P1', 'PLYKCT_5 · [Observed KS 2026-10-08]'],
      ['«Xem phiếu» → chỉ đọc, đủ thông tin, không sửa được', 'P2', 'PLYKCT_46'],
      ['Người biểu quyết ở phiếu Kết thúc chưa công bố không thấy kết quả', 'P1', 'PLYKCT_71', 'AUTHZ'],
    ]),
  ]),

  U('Tham gia biểu quyết', [
    B('CL', 'Modal biểu quyết (PLYKCT_52–53)', [
      ['Mở «Tham gia biểu quyết» → modal có tiêu đề phiếu, trạng thái, Thời gian bắt đầu, Thời gian biểu quyết, «Thời gian còn lại» đếm ngược, gợi ý «Chọn phương án cho từng vấn đề, rồi bấm Gửi phiếu.», nút Gửi phiếu · Hủy', 'P2', 'PLYKCT_53 · [Observed KS 2026-10-08] · Spec mismatch: spec nút «Gửi»'],
      ['«Thời gian còn lại» giảm theo thời gian thực, khớp Thời gian bắt đầu + thời lượng', 'P2', 'PLYKCT_53 · [Jordan W5 #56: BVA → CL, không có biên]', 'CL'],
    ]),
    B('DT', 'Chọn phương án theo loại biểu quyết (PLYKCT_54, MPLYK_19–21)', [
      ['Loại Biểu quyết: chọn «Đồng ý» → Gửi phiếu → `POST /api/survey-response` 200, nút đổi «Xem / sửa phiếu đã gửi»; ghi chữ toast', 'P0', '★happy · PLYKCT_54 · [Observed KS 2026-10-08: chưa ghi được toast]'],
      ['Loại Biểu quyết: chỉ chọn được 1 trong Đồng ý / Không đồng ý', 'P1', 'MPLYK_19 · PLYKCT_54'],
      ['Loại Chọn 1 phương án: chỉ chọn được đúng 1', 'P1', 'MPLYK_20'],
      ['Loại Chọn nhiều phương án: chọn 2 trong 3 → Gửi → kết quả ghi đủ 2 lựa chọn', 'P1', 'MPLYK_21'],
      ['Chọn nhiều: không chọn phương án nào ở vấn đề đó → ghi nhận chặn hay cho gửi', 'P2', '[PENDING Q-HKG-170]'],
      ['Phiếu 3 vấn đề, bỏ trống vấn đề 2 → Gửi → ghi nhận chặn hay cho gửi thiếu', 'P1', '[PENDING Q-HKG-170]', 'EG'],
      ['Đã chọn rồi bấm Hủy → không gửi, kết quả không đổi', 'P2', 'PLYKCT_53'],
    ]),
    B('ST', 'Thời điểm gửi', [
      ['Phiếu Hoạt động (chưa chạy): thanh_vien mở thẳng URL `command=Take` → không gửi được, Đã biểu quyết 0/1', 'P1', 'PLYKCT_6 · [Jordan W5 #65: tách khỏi PLB_04]'],
      ['Phiếu hết giờ khi modal đang mở → bấm Gửi phiếu → báo hết hạn, không ghi nhận', 'P1', 'QLPLYK_247', 'EG'],
      ['admin_A Kết thúc phiếu khi thanh_vien đang mở modal → thanh_vien bấm Gửi → bị từ chối, kết quả không đổi', 'P1', 'QLPLYK_245', 'EG'],
      ['Người không có trong danh sách biểu quyết gọi `POST /api/survey-response` cho phiếu → 4xx, kết quả không đổi', 'P0', '[security]', 'EG'],
    ]),
  ]),

  U('Sửa phiếu đã gửi', [
    B('ST', 'Gửi lại (PLYKCT_60)', [
      ['Đã gửi «Đồng ý» → «Xem / sửa phiếu đã gửi» → đổi «Không đồng ý» → Gửi → kết quả chỉ tính lần cuối (Không đồng ý 1, Đồng ý 0), Đã biểu quyết vẫn 1', 'P1', '★happy · PLYKCT_60'],
      ['Gửi lại không đổi gì → kết quả không nhân đôi', 'P2', 'PLYKCT_60', 'EG'],
      ['Phiếu Kết thúc → «Xem phiếu đã gửi» chỉ đọc, không sửa được', 'P1', 'PLYKCT_60'],
      ['Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối', 'P2', '[Observed KS 2026-10-08: có nút]'],
    ]),
  ]),

  U('Xem kết quả & chi tiết', [
    B('CL', 'Modal Kết quả (QLPLYK_234, 242, 252)', [
      ['Đang biểu quyết: modal «Kết quả phiếu biểu quyết» có Tổng thành phần, Đã / Chưa biểu quyết kèm %, Tiêu đề, Thời gian bắt đầu, Thời gian biểu quyết, Người tạo, Người điều hành, «Cá nhân / Đơn vị / Nhóm lấy ý kiến», kết quả từng vấn đề (x/y — %), biểu đồ Cột / Tròn, nút Xem chi tiết · Kết thúc · Đóng', 'P1', 'QLPLYK_234 · [Observed KS 2026-10-08]'],
      ['1 người biểu quyết Đồng ý trên 1 thành phần → «1/1 — 100%», Đã biểu quyết 1 (100%)', 'P0', '★happy · QLPLYK_234 · [Observed KS 2026-10-08]'],
      ['3 thành phần, 2 người gửi (Đồng ý, Không đồng ý) → ghi nhận % tính trên tổng thành phần hay trên số đã gửi, và cách làm tròn (33,33 / 33,3 / 33)', 'P1', '[PENDING Q-HKG-186]', 'BVA'],
      ['Kết thúc: modal có nút Công bố thay cho Kết thúc', 'P1', 'QLPLYK_242 · [Observed KS 2026-10-08]'],
      ['Đã công bố: chỉ còn Xem chi tiết · Đóng', 'P1', 'QLPLYK_252 · QLPLYK_250'],
      ['Biểu đồ Cột ↔ Tròn → cùng số liệu', 'P3', '[Observed KS 2026-10-08]'],
      ['Chọn nhiều: tổng % các phương án có thể vượt 100% — mỗi phương án hiện đúng số người chọn', 'P2', 'MPLYK_21', 'EG'],
    ]),
    B('CL', 'Xem chi tiết (QLPLYK_235–236)', [
      ['Xem chi tiết → modal «Xem chi tiết cá nhân/đơn vị/nhóm biểu quyết»: Tổng, Đã / Chưa biểu quyết, «Lọc theo trạng thái», cột STT · Người biểu quyết · Trạng thái · Hành động (Xem)', 'P2', 'QLPLYK_235 · [Observed KS 2026-10-08] · Spec mismatch: spec «Danh sách cá nhân/đơn vị/nhóm biểu quyết», có ô tìm'],
      ['Lọc «Đã biểu quyết» / «Chưa biểu quyết» → đúng người', 'P2', 'QLPLYK_235'],
      ['Xem một người đã gửi → tiêu đề phiếu, người biểu quyết (Tên — Chức vụ — Đơn vị), thời gian gửi, nội dung có đánh dấu phương án đã chọn', 'P1', 'QLPLYK_236'],
      ['Xem người chưa biểu quyết → ghi nhận hiện gì', 'P3', 'QLPLYK_236'],
    ]),
  ]),

  U('Kết thúc phiếu', [
    B('ST', 'Kết thúc thủ công và tự động (QLPLYK_239–248)', [
      ['admin_A mở Xem kết quả → Kết thúc → không có hộp xác nhận, toast «Đóng phiếu biểu quyết thành công», trạng thái «Kết thúc»; thanh_vien không còn «Tham gia biểu quyết»', 'P0', '★happy · QLPLYK_245 · [Observed KS 2026-10-08]'],
      ['chu_tri (người điều hành) Kết thúc từ «Phiếu của tôi»', 'P1', 'QLPLYK_246 · PLYKCT_68'],
      ['Người biểu quyết không có Xem kết quả / Kết thúc khi phiếu Đang biểu quyết', 'P1', 'QLPLYK_239 · PLYKCT_61', 'AUTHZ'],
      ['Tự kết thúc khi hết «Thời gian biểu quyết» (đặt ngắn nhất cho phép, chờ quá giờ) → «Kết thúc» không cần thao tác; F5 vẫn Kết thúc', 'P1', 'QLPLYK_247 (#3351) · [PENDING Q-HKG-175] (thời lượng ngắn nhất)'],
      ['Tự kết thúc khi tới «Thời điểm kết thúc» (hiện tại +3 phút)', 'P1', 'QLPLYK_248'],
      ['«Thời gian còn lại» ở modal biểu quyết về 0 cùng lúc phiếu chuyển Kết thúc', 'P2', 'PLYKCT_69', 'EG'],
      ['Phiếu Kết thúc không chạy lại được (không có Chạy phiếu)', 'P2', 'QLPLYK_231 · [PENDING Q-HKG-185]'],
      ['Kết thúc khi chưa ai gửi → kết quả 0/… — 0%, không lỗi chia cho 0', 'P2', 'QLPLYK_242', 'BVA'],
    ]),
  ]),

  U('Công bố kết quả', [
    B('ST', 'Công bố (QLPLYK_249–256)', [
      ['Phiếu Kết thúc → Xem kết quả → Công bố → trạng thái «Đã công bố»; toast phải đúng chính tả (UI đang hiện «Công bố kết của của phiếu biểu quyết thành công»)', 'P0', '★happy · QLPLYK_255 · QLPLYK_4 (chính tả, D-29) · [Observed KS 2026-10-08] · D-12 · D-28'],
      ['Sau công bố: thanh_vien thấy «Xem kết quả», số liệu khớp với admin_A', 'P1', 'PLYKCT_6 · [Observed KS 2026-10-08]'],
      ['chu_tri (người điều hành) Công bố từ «Phiếu của tôi»', 'P1', 'QLPLYK_256 · PLYKCT_78'],
      ['Phiếu Đang biểu quyết không có nút Công bố trong modal kết quả', 'P1', 'QLPLYK_250'],
      ['Người biểu quyết không có Công bố', 'P1', 'QLPLYK_249 · PLYKCT_71', 'AUTHZ'],
      ['Công bố không có hộp xác nhận và không hoàn tác được — ghi nhận', 'P3', '[PENDING Q-HKG-185]'],
    ]),
  ]),

  U('Cho phép xem thông tin biểu quyết — hiệu lực', [
    B('DT', 'Công tắc × vai trò (QLPLYK_49–50, 107–108, PBQCHPH_16–17)', [
      ['Bật: chu_tri (người điều hành) mở Xem chi tiết → Xem từng người thấy phương án đã chọn', 'P1', 'QLPLYK_49 · PBQCHPH_16'],
      ['Tắt: chu_tri Xem chi tiết → chỉ thấy đã / chưa biểu quyết, không thấy ai chọn gì', 'P1', 'QLPLYK_50'],
      ['Tắt: admin_A (người tạo, quyền điều hành tất cả) → ghi nhận thấy hay không (QLPLYK_108 «không được xem» ≠ PBQCHPH_16 «Người tạo được xem»)', 'P1', 'QLPLYK_108 · PBQCHPH_16 · [PENDING Q-HKG-186]'],
      ['Tắt: thanh_vien sau Công bố thấy kết quả tổng, không thấy lựa chọn của người khác', 'P1', 'QLPLYK_50', 'AUTHZ'],
    ]),
  ]),

  U('Biểu quyết theo đơn vị / nhóm', [
    B('EP', 'Đại diện đơn vị, nhóm (PLYKCT_55–59)', [
      ['Gán đơn vị «Phòng Công nghệ thông tin»: trưởng / đại diện đơn vị biểu quyết 1 lần cho đơn vị; Tổng thành phần đếm đơn vị là 1', 'P2', 'PLYKCT_56 · [PENDING Q-HKG-181] · [PENDING Q-HKG-110]'],
      ['Một người là trưởng của 2 đơn vị được gán → biểu quyết 1 lần, ghi nhận cho cả 2 đơn vị', 'P3', 'PLYKCT_59 · [PENDING Q-HKG-181]'],
      ['Đổi trưởng đơn vị sau khi đã biểu quyết → người cũ không thấy phiếu, người mới thấy phiếu kèm lựa chọn đã gửi', 'P3', 'PLYKCT_58 · [PENDING Q-HKG-181]'],
      ['Thành viên của Nhóm được gán biểu quyết → biểu quyết được', 'P3', 'PLYKCT_55 · [PENDING Q-HKG-181]'],
    ]),
  ]),

  U('An toàn thông tin & đồng thời', [
    B('EG', 'API trái quyền, gửi song song', [
      ['thanh_vien gọi `PUT /api/survey/close/<id>` → 4xx, phiếu vẫn Đang biểu quyết', 'P0', '[security]'],
      ['thanh_vien gọi `PUT /api/survey/publish/<id>` phiếu Kết thúc → 4xx, vẫn Kết thúc', 'P0', '[security]'],
      ['thanh_vien gọi API đọc kết quả chi tiết phiếu chưa công bố → 4xx, không lộ lựa chọn của người khác', 'P1', '[security]'],
      ['Gửi `POST /api/survey-response` 2 lần song song cùng người → chỉ 1 bản ghi, Đã biểu quyết vẫn 1', 'P2', 'PLYKCT_60'],
      ['Hai tab admin_A cùng mở kết quả; tab A Kết thúc, tab B bấm Kết thúc → báo hợp lý, không lỗi 5xx', 'P3', '[PENDING Q-HKG-81]'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID)', [
    B('EP', 'TC phát sinh do QA chọn 2026-10-08', [
      ['Xem chi tiết: ô «Tìm theo tên người biểu quyết» — tên đúng → chỉ dòng đó; chuỗi không tồn tại → trống, không lỗi', 'P3', 'QLPLYK_235 · [Observed KS 2026-10-08 §1.6] · [Jordan W5 #70]'],
      ['Chọn 1 phương án: thanh_vien chọn phương án 2 → Gửi phiếu → kết quả phương án 1 0/1, phương án 2 1/1', 'P2', 'PLYKCT_54 · MPLYK_20 · QLPLYK_242 · [Jordan W5 #71]'],
      ['Đã gửi «Đồng ý» → «Xem / sửa phiếu đã gửi» → chọn «Không đồng ý» → «Hủy» → kết quả vẫn Đồng ý 1/1', 'P2', 'PLYKCT_60 · [Jordan W5 #72]', 'EG'],
    ]),
  ]),
]);
