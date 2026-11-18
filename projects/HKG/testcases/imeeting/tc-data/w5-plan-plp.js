/**
 * Cây blueprint wave 5 — sheet 19c «Phiếu trong phiên» (tab Phiếu lấy ý kiến ở form phiên · panel Quản trị tab Phiếu biểu quyết ·
 * màn chờ / phòng họp · vòng đời phiên × phiếu). Nguồn sự thật cho ID (R-53). CHƯA DUYỆT (cổng 2).
 * Ref: PBQCHPH_x (sheet «(Cấu hình phiên họp) PBQ»), TDHPBQ_x (sheet «(Tham dự họp) PBQ»), QLPLYK_x, D-04 (luật xác nhận tham gia).
 * D-04 hiện ghi case chạy phiếu trong phiên = BLOCKED tới khi build có chức năng; KS 2026-10-08 thấy build đã có → QA quyết ở §13.
 * Dữ liệu (R-38): phiên `QA-AUTOTEST <MÃ> <RUN_ID>` dựng Công bố (`DUNG_CB` wave 2), phiếu `… P1`, `… P2`; dọn: Kết thúc phiếu đang chạy →
 * xóa phiên (deletes 403 → cancel-request-publish → deletes 204) → xóa phiếu còn lại ở `/admin/votings/surveys` → tìm lại 0 dòng.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_PLP_', 'Phiếu trong phiên', [
  U('Tab Phiếu lấy ý kiến ở form phiên', [
    B('CL', 'Giao diện tab, tìm (PBQCHPH_1–5, 108–112)', [
      ['Form «Cập nhật phiên họp» (phiên Công bố) → tab «Phiếu lấy ý kiến»: ô Tìm kiếm, «Tạo phiếu mới», «Chọn từ danh sách phiếu», lưới Tiêu đề · Người tạo · Thời gian tạo · Trạng thái · Hành động (Sao chép · Chỉnh sửa · Xóa), nút «Thêm phiếu lấy ý kiến»', 'P2', 'PBQCHPH_2 · [Observed KS 2026-10-08]'],
      ['Tổng thể tab: bố cục, chính tả', 'P3', 'PBQCHPH_1'],
      ['Tìm tiêu đề đầy đủ / chuỗi con / không tồn tại → đúng phiếu / trống, không lỗi', 'P2', 'PBQCHPH_3–5'],
      ['Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không', 'P2', 'PBQCHPH_2', 'EG'],
      ['Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên', 'P2', 'PBQCHPH_108–112 · [Observed KS 2026-10-08: lưới /admin/votings/surveys «Phiên họp / Nội dung»]'],
    ]),
  ]),

  U('Chọn từ danh sách phiếu', [
    B('CL', 'Ngăn kéo «Chọn từ danh sách phiếu» (PBQCHPH_6–13, 113–120)', [
      ['Mở → ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm, thẻ có ô tick (Tiêu đề, «Thời gian chỉnh sửa – Người tạo»), nút Xác nhận · Hủy', 'P2', 'PBQCHPH_7 · [Observed KS 2026-10-08] · Spec mismatch: spec nút «Đóng»'],
      ['Danh sách chỉ gồm phiếu Hoạt động / Bản nháp chưa có nơi sử dụng; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác', 'P1', 'PBQCHPH_11 · [Observed KS 2026-10-08: phiếu độc lập Hoạt động có trong danh sách] · [PENDING Q-HKG-183]'],
      ['Tick phiếu độc lập → Xác nhận → phiếu hiện ở lưới tab; Lưu phiên → `/admin/votings/surveys` cột Nơi sử dụng «Phiên họp: <tên>»', 'P0', '★happy · PBQCHPH_11'],
      ['Bấm vào tiêu đề thẻ → ô tick được chọn', 'P3', 'PBQCHPH_7'],
      ['Tick 2 phiếu → Xác nhận → cả 2 vào lưới', 'P2', 'PBQCHPH_11 · [PENDING Q-HKG-183]'],
      ['Tìm trong ngăn kéo theo tiêu đề / chuỗi con / không có', 'P2', 'PBQCHPH_8–10'],
      ['Tick → Hủy / X → không thêm phiếu nào', 'P2', 'PBQCHPH_12 · PBQCHPH_13'],
      ['Xác nhận phiếu nhưng Đóng form phiên không Lưu → phiếu vẫn «Độc lập»', 'P1', 'PBQCHPH_11', 'EG'],
      ['Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng «Phiên họp / Nội dung: ND1 …»', 'P1', 'PBQCHPH_118'],
    ]),
  ]),

  U('Tạo phiếu mới trong phiên', [
    B('DT', 'Form tạo phiếu + «Tự động đồng bộ từ Phiên họp» (PBQCHPH_14–57, 121–164)', [
      ['«Tạo phiếu mới» và «Thêm phiếu lấy ý kiến» mở cùng form tạo phiếu; công tắc đổi tên «Tự động đồng bộ từ Phiên họp»', 'P2', 'PBQCHPH_15 · [Observed KS 2026-10-08]'],
      ['Bật «Tự động đồng bộ từ Phiên họp» → Người điều hành = Chủ trì + Thư ký, người biểu quyết = Thành viên + Hỗ trợ; Hoàn thành → «Tạo phiếu biểu quyết thành công»; Lưu phiên → «Cập nhật phiên họp thành công»; lưới tab có phiếu Hoạt động', 'P0', '★happy · PBQCHPH_39 · PBQCHPH_54 · [Observed KS 2026-10-08] · Spec mismatch: QLPLYK_74 ghi Chủ trì, Thư ký vào «Người theo dõi»'],
      ['Thành phần đồng bộ không xóa được (thẻ không có X)', 'P1', 'PBQCHPH_39'],
      ['Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận', 'P2', '[Observed KS 2026-10-08] · [PENDING Q-HKG-178]'],
      ['Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết', 'P1', 'QLPLYK_74 «tự động» · [PENDING Q-HKG-178]'],
      ['Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết', 'P2', 'QLPLYK_74 · [PENDING Q-HKG-178] · [Jordan W5 #92]'],
      ['Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được', 'P2', 'PBQCHPH_39'],
      ['Lưu nháp phiếu trong phiên với thành phần trống, Tắt đồng bộ, tệp từ thư viện → «Bản nháp»', 'P2', 'PBQCHPH_55 · [PENDING Q-HKG-178]'],
      ['Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên', 'P2', 'PBQCHPH_146 · [PENDING Q-HKG-154]'],
      ['Hủy form tạo phiếu → không thêm phiếu', 'P2', 'PBQCHPH_56 · PBQCHPH_57'],
      ['Hoàn thành khi trống → báo bắt buộc (trường của form kiểm đủ ở sheet «Phiếu - Danh sách & form», R-13)', 'P2', 'PBQCHPH_20 · PBQCHPH_47'],
    ]),
  ]),

  U('Sửa / Sao chép / Xóa phiếu khỏi phiên', [
    B('ST', 'Thao tác trên lưới tab (PBQCHPH_98–107, 205–214)', [
      ['Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi', 'P1', 'PBQCHPH_98 · PBQCHPH_99'],
      ['Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập (chỉ Lưu / Hủy)', 'P2', 'PBQCHPH_101 · QLPLYK_215'],
      ['Phiếu Kết thúc / Đã công bố → không có Chỉnh sửa', 'P2', 'PBQCHPH_102 · PBQCHPH_103'],
      ['Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên', 'P2', 'PBQCHPH_2 · [Observed KS 2026-10-08: có nút Sao chép]'],
      ['Xóa phiếu khỏi phiên → xác nhận → mất khỏi tab; ở `/admin/votings/surveys` phiếu còn, Nơi sử dụng «Độc lập»', 'P1', '★happy · PBQCHPH_107'],
      ['Xóa phiếu Đang biểu quyết khỏi phiên → ghi nhận chặn hay cho gỡ', 'P2', 'QLPLYK_228', 'EG'],
      ['Xóa phiếu khỏi ND1 → «Độc lập»', 'P2', 'PBQCHPH_214'],
      ['Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab', 'P2', 'PBQCHPH_106 · [PENDING Q-HKG-167]', 'AUTHZ'],
    ]),
  ]),

  U('Panel Quản trị — tab Phiếu biểu quyết', [
    B('CL', 'Giao diện tab', [
      ['chu_tri mở panel Quản trị → tab «Phiếu biểu quyết»: một bảng cho phiên, một bảng cho từng nội dung (ND1); phiếu ở trạng thái Hoạt động', 'P1', '[Observed KS 2026-10-08] · thay chỗ giữ HKG_QTP_92'],
    ]),
    B('DT', 'Điều kiện xác nhận tham gia (D-04)', [
      ['chu_tri chưa xác nhận tham gia → không chạy được phiếu; ghi nhận cách chặn (Observed: dòng phiếu không có nút nào)', 'P0', 'D-04 mục 3 «khởi chạy phiếu» (report phiếu chỉ ghi luật này cho Biểu quyết / Xem kết quả — QLPLYK_240, TDHPBQ_7, TDHPBQ_10) · [Observed KS 2026-10-08] · [PENDING Q-HKG-184]'],
      ['chu_tri xác nhận tham gia → «Chạy phiếu» → Đang biểu quyết; dòng có «Đóng phiếu» · «Xem kết quả»', 'P0', '★happy · D-04 · TDHPBQ_4 · [Observed KS 2026-10-08] · [Jordan W5 #75]'],
      ['Chạy phiếu khi phiên còn Công bố (chưa Bắt đầu) → ghi nhận được phép (Observed chạy được)', 'P1', '[Observed KS 2026-10-08] · [PENDING Q-HKG-182]'],
      ['thu_ky (người điều hành qua đồng bộ) xác nhận tham gia → Chạy phiếu được', 'P1', 'D-04 · PBQCHPH_39'],
      ['chu_tri ủy quyền cho người khác / người nhận ủy quyền đã đồng ý → ghi nhận ai chạy được phiếu', 'P2', 'D-04 «đồng ý ủy quyền» · [PENDING Q-HKG-112]'],
      ['thanh_vien không có Chạy phiếu / Đóng phiếu / Công bố', 'P1', 'TDHPBQ_9', 'AUTHZ'],
    ]),
    B('ST', 'Đóng / Công bố trong panel (TDHPBQ_1–24)', [
      ['«Đóng phiếu» → Kết thúc; «Công bố» → Đã công bố; «Xem kết quả» mở modal kết quả như ở `/admin/votings/surveys`', 'P1', 'TDHPBQ_15 · TDHPBQ_24 · TDHPBQ_1'],
      ['Nút «Công bố» hiện ngay khi Đang biểu quyết (Observed, cùng «Đóng phiếu») → ghi nhận; spec chỉ cho Công bố sau Kết thúc', 'P1', 'TDHPBQ_19 · QLPLYK_250 · [Observed KS 2026-10-08] · Spec mismatch'],
      ['Chạy phiếu của ND1 khi ND1 chưa bắt đầu → ghi nhận', 'P2', '[PENDING Q-HKG-182]'],
      ['Phiếu gắn phiên không có Chạy phiếu ở `/admin/votings/surveys` (chỉ chạy qua panel)', 'P1', 'QLPLYK_230'],
    ]),
  ]),

  U('Biểu quyết ở màn chờ & phòng họp', [
    B('DT', 'Xác nhận tham gia × biểu quyết (D-04, TDHPBQ_5–10)', [
      ['Màn chờ thanh_vien: mục «Phiếu lấy ý kiến» có 2 bảng (phiên, nội dung)', 'P2', '[Observed KS 2026-10-08]'],
      ['thanh_vien chưa xác nhận tham gia, phiếu Đang biểu quyết → dòng phiếu không có nút (spec: có cảnh báo)', 'P0', 'D-04 · PLYKCT_57 · [Observed KS 2026-10-08] · [PENDING Q-HKG-184]'],
      ['thanh_vien xác nhận tham gia → mở phiếu → chọn Đồng ý → Gửi phiếu → panel của chu_tri hiện Đã biểu quyết 1', 'P0', '★happy · D-04 · TDHPBQ_7'],
      ['Phiếu của phiên cũng hiện ở «Phiếu của tôi» của thanh_vien → khi chưa xác nhận tham gia, thử «Tham gia biểu quyết» từ đó → phải bị chặn như ở màn chờ', 'P0', 'D-04', 'EG'],
      ['thanh_vien báo vắng → không biểu quyết được phiếu của phiên', 'P1', 'D-04', 'EG'],
      ['Người nhận ủy quyền (đã đồng ý) biểu quyết thay → ghi nhận kết quả ghi cho ai (người ủy quyền hay người nhận)', 'P1', 'D-04 · case gốc HKG_UQ_75 · [PENDING Q-HKG-184]'],
      ['Trong phòng họp (phiên Đang diễn ra) icon Biểu quyết → danh sách phiếu → biểu quyết được (BLOCKED nếu L-02 «Bắt đầu phiên không sinh request» còn)', 'P1', 'TDHPBQ_7 · L-02 · [PENDING Q-HKG-42]'],
      ['Sửa phiếu đã gửi trong phiên → kết quả tính lần cuối', 'P2', 'TDHPBQ_8'],
      ['thanh_vien chưa xác nhận tham gia không mở được Xem kết quả phiếu của phiên (kể cả sau Công bố)', 'P1', 'D-04 · TDHPBQ_10'],
      ['Sau Công bố, thanh_vien đã xác nhận xem kết quả ở màn chờ → khớp panel chu_tri', 'P2', 'TDHPBQ_21'],
    ]),
  ]),

  U('Vòng đời phiên × phiếu', [
    B('ST', 'Xóa / hủy / kết thúc phiên (PBQCHPH_215)', [
      ['Xóa phiên có phiếu Hoạt động → phiếu còn ở `/admin/votings/surveys`, Nơi sử dụng «Độc lập»', 'P1', 'PBQCHPH_215 · [Observed KS 2026-10-08, lượt dọn: sau khi xóa phiên, dòng phiếu vẫn bắt đầu «Ph…» ở cột Nơi sử dụng — chưa xác nhận]'],
      ['Xóa phiên có phiếu Đang biểu quyết → ghi nhận trạng thái và Nơi sử dụng của phiếu', 'P2', 'PBQCHPH_215 · [PENDING Q-HKG-182]'],
      ['Hủy phiên khi phiếu đang chạy → hiện cảnh báo, chọn «Bỏ qua» thì phiên hủy và phiếu vẫn tiếp tục chạy', 'P2', 'D-39 · đóng Q-HKG-182'],
      ['Kết thúc phiên khi phiếu Đang biểu quyết → phiên Hoàn thành, phiếu vẫn tiếp tục chạy độc lập', 'P2', 'D-39 · L-02 · đóng Q-HKG-182'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'API trái quyền', [
      ['thanh_vien gọi `PUT /api/survey/run/<id phiếu của phiên>` → 4xx, phiếu vẫn Hoạt động', 'P0', '[security] · D-04'],
      ['Người không thuộc phiên gọi `POST /api/survey-response` cho phiếu của phiên → 4xx', 'P0', '[security]'],
      ['Người không thuộc phiên mở «Phiếu của tôi» không thấy phiếu của phiên', 'P1', 'PLYKCT_1', 'AUTHZ'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID)', [
    B('EG', 'TC phát sinh do QA chọn 2026-10-08', [
      ['chu_tri chưa xác nhận tham gia gọi `PUT /api/survey/run/<id>` bằng Bearer của mình → 4xx; phiếu vẫn Hoạt động (server có chặn theo D-04 không)', 'P0', '[security] · D-04 mục 3 · [Jordan W5 #93]'],
      ['thanh_vien chưa xác nhận tham gia phát lại `POST /api/survey-response` → 4xx; Đã biểu quyết không tăng', 'P0', '[security] · D-04 mục 3 · [Jordan W5 #94]'],
      ['Luồng chính phiếu của nội dung ND1: chạy ở bảng ND1 → thanh_vien gửi → Đã biểu quyết 1, Đồng ý 1', 'P1', 'PBQCHPH_118 · TDHPBQ_7 · [PENDING Q-HKG-182] · [Jordan W5 #95]', 'ST'],
      ['thanh_vien đã gửi phiếu rồi Báo vắng → ghi nhận phiếu đã gửi còn được tính không', 'P2', 'D-04 · [PENDING Q-HKG-187] · [Jordan W5 #96]', 'ST'],
    ]),
  ]),

  U('Miss demo 29/10 — CASE-LIST 20261029', [
    B('ST', 'Tạo thêm biểu quyết trong phiên Đang diễn ra', [
      ['Phiên Đang diễn ra: chu_tri tạo thêm mới một biểu quyết (điền đủ) → thành công, không báo «xem lại nội dung»', 'P0', 'L-128/#8540 · HKG_PLP_66 · CASE-LIST 20261029'],
    ]),
  ]),
]);
