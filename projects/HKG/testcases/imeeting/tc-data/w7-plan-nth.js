/**
 * Cây blueprint wave 7 — sheet 22 «Nhắn tin & Hỗ trợ» (icon Nhắn tin · Hỗ trợ trên thanh công cụ đáy phòng họp). Nguồn sự thật cho ID (R-53).
 * Cổng 2 — QA ủy quyền (D-30). Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec, ★happy, [PENDING Q-…],
 * [Observed KS 2026-10-08], [security], «Spec mismatch».
 * Ref «TGPH dòng n» = sheet «Tham gia phiên họp» của `Module Họp Không Giấy.xlsx`: spec CHỈ có tên UC (Hỗ trợ dòng 78–85, Chat dòng 116–140),
 * không có quy tắc trường, không có ngưỡng; ma trận «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ (dòng 1–79 dừng ở Kết luận).
 * Observed: icon (aria-label «message», «customer-service» trên thanh công cụ đáy — KS wave 4 §1.6, wave 6 §6).
 * Observed KS 2026-10-09 (BAO-CAO-KHAO-SAT §5, K-06): Nhắn tin CHƯA PHÁT TRIỂN (bấm icon → toast «Tính năng đang phát triển», không panel; lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận) → các lá cần panel Nhắn tin thêm nhãn [Blocked CHAT_CHUA_DEV];
 * panel Hỗ trợ có tiêu đề «Hỗ trợ», 4 tab, rỗng «Chưa có yêu cầu hỗ trợ», chu_tri KHÔNG có nút tạo → lá tạo yêu cầu thêm [Blocked HT_KHONG_TAO]; ho_tro không vào được phòng Công bố → [Blocked HT_KHONG_VAO]. ID và thứ tự giữ nguyên; thêm HKG_NTH_63.
 * Dữ liệu (R-38, R-54): phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` Công bố hôm nay · tin `QA-AUTOTEST <MÃ> <RUN_ID> TN…` · yêu cầu `QA-AUTOTEST <MÃ> <RUN_ID> HT…`.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

const PLAN = S('HKG_NTH_', 'Nhắn tin & Hỗ trợ', [
  U('Lối vào panel Nhắn tin / Hỗ trợ', [
    B('CL', 'Icon thanh công cụ đáy và panel (icon Observed, panel chưa quan sát)', [
      ['chu_tri vào phòng phiên Công bố → icon «message» → panel Nhắn tin mở; chép tiêu đề, danh sách hội thoại, ô nhập, nút', 'P1', '★happy · TGPH dòng 116 · 118 · [Observed KS 2026-10-08: icon «message»] · panel chưa quan sát'],
      ['chu_tri vào phòng → icon «customer-service» → panel Hỗ trợ mở; chép tiêu đề, danh sách yêu cầu, nút tạo yêu cầu', 'P1', '★happy · TGPH dòng 78 · 80 · [Observed KS 2026-10-08: icon «customer-service»] · panel chưa quan sát'],
      ['Tổng thể hai panel: căn lề, font, chính tả mọi nhãn / placeholder; đóng panel; chuyển qua icon khác; zoom 80% / 200% không vỡ', 'P3', 'checklist 1 · D-29 · icon không tooltip đã phủ ở HKG_DHP_09'],
    ]),
    B('AUTHZ', 'Vai trò × Nhắn tin / Hỗ trợ (ma trận không có dòng — chưa chốt)', [
      ['thu_ky vào phòng: ghi nhận có icon Nhắn tin, Hỗ trợ; nếu có thì mở được hai panel', 'P2', '[PENDING Q-HKG-247] · không vào được phòng khi Công bố → L-02'],
      ['thanh_vien trong phòng Đang diễn ra: ghi nhận có icon Nhắn tin; nếu có thì gửi được 1 tin, chu_tri thấy tin', 'P1', '[PENDING Q-HKG-247] · L-02'],
      ['ho_tro trong phòng Đang diễn ra → panel Hỗ trợ có danh sách yêu cầu của phiên và nút xử lý; panel Nhắn tin mở được', 'P1', 'TGPH dòng 80 · 83 · [PENDING Q-HKG-247] · L-02'],
    ]),
  ]),

  U('Gửi tin nhắn', [
    B('CL', 'Gửi tin — happy path (TGPH dòng 121, 118)', [
      ['chu_tri gửi TN1 → tin hiện cuối khung hội thoại kèm tên người gửi và giờ gửi; ô nhập trống lại; F5 vẫn còn', 'P0', '★happy · TGPH dòng 121 · 118 · case gốc gửi tin'],
      ['Cách gửi: nút gửi, Enter, Shift+Enter → ghi nhận phím nào gửi, phím nào xuống dòng', 'P2', 'checklist 2.10 · [PENDING Q-HKG-249]', 'EG'],
    ]),
    B('EP', 'Ô nhập tin nhắn (checklist 2.1 · 2.10)', [
      ['Để trống → gửi: ghi nhận chặn hay tạo tin rỗng (đề xuất: không thêm tin, không có request gửi 2xx)', 'P1', 'checklist 2.10 · [PENDING Q-HKG-249] · [PENDING Q-HKG-107] chữ lỗi'],
      ['Chỉ khoảng trắng → ghi nhận chặn như để trống hay gửi tin trắng', 'P1', 'checklist 2.1 · [PENDING Q-HKG-249]'],
      ['Chữ có dấu, số, ký tự đặc biệt; dán bằng Ctrl+V → hiện đúng nguyên văn', 'P2', 'checklist 2.1'],
      ['Thẻ HTML «<b>đậm</b>» → hiện nguyên văn dạng chữ (không in đậm), F5 vẫn vậy', 'P1', 'checklist 2.1 · mục 20 #1'],
      ['Khoảng trắng đầu / cuối → ghi nhận cắt hay giữ', 'P3', 'checklist 2.1 · [PENDING Q-HKG-249]'],
      ['3 dòng có 1 dòng trống ở giữa → hiển thị giữ đúng xuống dòng', 'P2', 'checklist 2.10 · [PENDING Q-HKG-249]'],
      ['Emoji gõ / dán trong nội dung; nút biểu tượng cảm xúc (nếu có) → ghi nhận', 'P3', 'TGPH dòng 122 «chưa ưu tiên» · D-19 (có control thì test) · [PENDING Q-HKG-85]', 'EG'],
    ]),
    B('EG', 'Độ dài và tần suất (spec không có ngưỡng — ⊘0)', [
      ['2.000 ký tự → ghi nhận gửi đủ / cắt / chặn, không 5xx (2.000 là mẫu thăm dò, ⊘0)', 'P2', '[PENDING Q-HKG-249]'],
      ['Dán 20.000 ký tự → ghi nhận, không treo, không 5xx (⊘0)', 'P3', '[PENDING Q-HKG-249]'],
      ['Bấm gửi 2 lần thật nhanh → chỉ 1 tin', 'P2', 'checklist 13.1'],
      ['Gửi 10 tin liên tiếp → đủ 10 tin đúng thứ tự; ghi nhận có chặn gửi dồn không (⊘0)', 'P3', '[PENDING Q-HKG-249] chống spam'],
    ]),
  ]),

  U('Hội thoại, tìm kiếm, phạm vi', [
    B('CL', 'Danh sách hội thoại và tìm kiếm (TGPH dòng 116, 117, 120, 131)', [
      ['Danh sách hội thoại: ghi nhận có hội thoại chung của phiên / riêng từng người / nhóm; thứ tự sắp xếp', 'P1', 'TGPH dòng 116 · [PENDING Q-HKG-248] · [PENDING Q-HKG-72]'],
      ['Tìm kiếm đoạn hội thoại theo tên → ra đúng hội thoại; không có → trạng thái rỗng (chép chữ)', 'P2', 'TGPH dòng 117 · checklist 2.6'],
      ['Tìm kiếm tin nhắn đã gửi theo từ khóa → ra đúng tin; HOA / thường; không dấu', 'P2', 'TGPH dòng 120 · checklist 2.6 · [PENDING Q-HKG-76]'],
      ['Xem thông tin chi tiết hội thoại → chép các trường (tên, thành viên…)', 'P3', 'TGPH dòng 131'],
    ]),
    B('AUTHZ', 'Phạm vi và riêng tư', [
      ['Phạm vi hội thoại theo phiên: tin ở phòng phiên A không hiện ở phòng phiên B (chu_tri vào cả hai)', 'P1', '[PENDING Q-HKG-248] · quyết định cách dọn (R-74)'],
      ['Nhắn riêng chu_tri → thu_ky (nút nhắn tin từng người ở panel Thành phần): thu_ky thấy, thanh_vien không thấy', 'P0', 'TGPH dòng 118 · [IMPACT 2026-10-06 §5.1: nút nhắn tin từng người] · [PENDING Q-HKG-248] · L-02'],
    ]),
  ]),

  U('Thời gian thực và thông báo', [
    B('ST', 'Hai cửa sổ (L-02)', [
      ['chu_tri gửi → thu_ky (cửa sổ 2, panel mở) thấy không cần F5; thu_ky trả lời → chu_tri thấy', 'P1', '★happy · KẾ-HOẠCH sheet 22 «realtime 2 phiên» · TGPH dòng 121 · L-02'],
      ['Panel Nhắn tin đóng ở cửa sổ 2 khi có tin mới → ghi nhận dấu báo (badge / chấm / toast) ở icon «message»; mở panel thấy tin', 'P2', '[PENDING Q-HKG-251] · L-02'],
      ['Bật / tắt thông báo hội thoại → tắt thì không báo tin mới; bật lại thì báo', 'P2', 'TGPH dòng 132 · [PENDING Q-HKG-251] · L-02'],
    ]),
    B('ST', 'Lưu giữ lịch sử', [
      ['Rời phòng (thao tác HKG_DHP_10) rồi vào lại → lịch sử tin còn đủ, đúng thứ tự', 'P2', 'TGPH dòng 118 · rời / vào phòng đã phủ ở HKG_DHP_10'],
      ['Phiên kết thúc → ghi nhận còn xem / còn gửi tin không', 'P3', '[PENDING Q-HKG-248] · L-02'],
    ]),
  ]),

  U('Thao tác trên tin nhắn', [
    B('CL', 'Thu hồi, sửa, ghim, trả lời (TGPH dòng 123–126)', [
      ['Thu hồi tin đã gửi → tin mất hoặc thành «đã thu hồi»; F5 vẫn vậy', 'P1', 'TGPH dòng 124 · case gốc dọn tin · [PENDING Q-HKG-251]'],
      ['Sửa tin đã gửi → hiện nội dung mới; ghi nhận dấu «đã chỉnh sửa»; F5 giữ bản sửa', 'P2', 'TGPH dòng 123 · [PENDING Q-HKG-251]'],
      ['Ghim / bỏ ghim tin → tin ghim hiện ở vùng ghim; bỏ ghim thì mất khỏi vùng', 'P3', 'TGPH dòng 125'],
      ['Trả lời / chuyển tiếp / sao chép tin → trả lời trích tin gốc; sao chép dán vào ô nhập đúng nội dung', 'P3', 'TGPH dòng 126'],
    ]),
    B('AUTHZ', 'Tin của người khác', [
      ['thu_ky không có «Chỉnh sửa» trên tin của chu_tri; chu_tri thu hồi thì cửa sổ thu_ky không còn đọc được nội dung tin', 'P1', 'TGPH dòng 123 · 124 · [PENDING Q-HKG-251] thu hồi tin người khác · L-02'],
    ]),
  ]),

  U('Tệp đính kèm trong tin nhắn', [
    B('CL', 'Đính kèm, xem, đưa vào thư viện (TGPH dòng 127–129)', [
      ['Đính kèm tệp PDF từ máy → tin có tệp; bấm xem / tải được, nội dung khớp', 'P2', 'TGPH dòng 127 · [PENDING Q-HKG-249] định dạng, dung lượng'],
      ['Gửi tệp từ Thư viện tài liệu → tin có tệp đã chọn', 'P3', 'TGPH dòng 129'],
      ['Thêm tệp đính kèm của tin vào Thư viện cá nhân → tệp hiện ở Thư viện cá nhân', 'P3', 'TGPH dòng 128 · dọn thư viện R-74'],
    ]),
  ]),

  U('Nhóm trò chuyện', [
    B('CL', 'Tạo, sửa, quản trị, rời, xóa nhóm (TGPH dòng 119, 130, 133–140)', [
      ['Tạo nhóm mới tên QA, tìm và thêm thu_ky, thanh_vien → nhóm hiện ở danh sách hội thoại', 'P2', 'TGPH dòng 133 · 134'],
      ['Sửa nhóm: đổi tên; thêm ho_tro; xóa thanh_vien → danh sách thành viên đổi đúng', 'P3', 'TGPH dòng 135 · 136 · 137'],
      ['Chỉ định thu_ky làm quản trị viên nhóm, rồi gỡ vai trò → nhãn vai trò đổi đúng', 'P3', 'TGPH dòng 138 · 139'],
      ['Xóa nhóm → nhóm mất khỏi danh sách, F5 không còn; xóa hội thoại → ghi nhận chỉ ẩn ở mình hay xóa hẳn', 'P2', 'TGPH dòng 130 · 140 · case gốc dọn nhóm · [PENDING Q-HKG-248]'],
    ]),
    B('AUTHZ', 'Thành viên nhóm', [
      ['thanh_vien tự rời nhóm / bị xóa khỏi nhóm → không còn thấy tin mới của nhóm, không gửi được vào nhóm', 'P2', 'TGPH dòng 119 · 137 · L-02'],
    ]),
  ]),

  U('Yêu cầu hỗ trợ', [
    B('CL', 'Gửi và xem yêu cầu (TGPH dòng 78, 80)', [
      ['chu_tri gửi HT1 → yêu cầu hiện ở danh sách kèm trạng thái ban đầu, người gửi, giờ; F5 vẫn còn', 'P0', '★happy · TGPH dòng 78 · 80 · case gốc tạo yêu cầu · [PENDING Q-HKG-250] tên trạng thái'],
      ['ho_tro (cửa sổ 2) thấy HT1 trong danh sách yêu cầu (không cần F5 / sau F5)', 'P1', '★happy · TGPH dòng 80 · L-02'],
    ]),
    B('EP', 'Ô nội dung yêu cầu (checklist 2.10)', [
      ['Để trống / chỉ khoảng trắng → ghi nhận chặn hay tạo yêu cầu rỗng (đề xuất: không thêm yêu cầu)', 'P1', 'checklist 2.10 · [PENDING Q-HKG-249] · [PENDING Q-HKG-107] chữ lỗi'],
      ['2.000 ký tự / 3 dòng / emoji → ghi nhận lưu, hiện (⊘0)', 'P3', '[PENDING Q-HKG-249] · [PENDING Q-HKG-85]'],
      ['Bấm gửi yêu cầu 2 lần thật nhanh → chỉ 1 yêu cầu', 'P2', 'checklist 13.1', 'EG'],
    ]),
    B('ST', 'Trạng thái yêu cầu (TGPH dòng 83)', [
      ['ho_tro đổi trạng thái HT1 → chu_tri thấy trạng thái mới', 'P1', 'TGPH dòng 83 · [PENDING Q-HKG-250] · L-02'],
      ['Đổi ngược trạng thái / đổi yêu cầu đã xử lý xong → ghi nhận cho phép hay chặn', 'P3', '[PENDING Q-HKG-250] · L-02'],
    ]),
    B('CL', 'Ghi chú hỗ trợ (TGPH dòng 81, 82, 84, 85)', [
      ['ho_tro thêm, sửa, xóa ghi chú trên HT1; chu_tri xem được ghi chú', 'P2', 'TGPH dòng 81 · 82 · 84 · 85 · [PENDING Q-HKG-250] ai xem ghi chú · L-02'],
    ]),
    B('AUTHZ', 'Xóa yêu cầu, ai thấy, ai xử lý', [
      ['chu_tri xóa yêu cầu của mình → mất khỏi danh sách; F5 không còn', 'P2', 'TGPH dòng 79 · case gốc dọn yêu cầu · [PENDING Q-HKG-250]', 'CL'],
      ['thanh_vien không có nút đổi trạng thái / ghi chú trên yêu cầu của chu_tri; ghi nhận có thấy yêu cầu không', 'P0', '[PENDING Q-HKG-247] phần «thấy» · L-02'],
    ]),
  ]),

  U('An toàn thông tin', [
    B('EG', 'XSS, API trái quyền', [
      ['Tin nhắn `<img src=x onerror=…>` → hiện dạng chữ ở người gửi và sau F5; không chạy script', 'P1', '[security] · checklist 19'],
      ['Yêu cầu hỗ trợ `<img src=x onerror=…>` → hiện dạng chữ ở danh sách và sau F5; không chạy script', 'P1', '[security] · checklist 19'],
      ['thanh_vien phát lại request đọc tin của hội thoại riêng chu_tri ↔ thu_ky bằng token của mình → 4xx, không lộ nội dung', 'P0', '[security] · IDOR · [PENDING Q-HKG-248]'],
      ['nguoi_uy_quyen (không thuộc phiên) phát lại request gửi tin vào hội thoại của phiên → 4xx, không thêm tin', 'P0', '[security] · checklist 19'],
      ['thanh_vien phát lại request đổi trạng thái yêu cầu hỗ trợ của chu_tri → 4xx, trạng thái giữ nguyên', 'P1', '[security] · [PENDING Q-HKG-247]'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W7', [
    B('EG', 'XSS lưu trữ ở người xem khác, mất kết nối, chuỗi liên kết', [
      ['Stored XSS hiện ở người xem khác: chu_tri gửi tin / yêu cầu có <img onerror> → thu_ky (cửa sổ 2) mở panel Nhắn tin, ho_tro mở panel Hỗ trợ → hiện dạng chữ, không chạy script', 'P1', '[security] · checklist 19 · bổ sung Jordan #23 · L-02'],
      ['Mất kết nối khi gửi tin (Network Offline) → ghi nhận thông báo gửi lỗi, nội dung ô nhập, gửi lại không trùng / không mất (⊘0)', 'P2', 'checklist 13 · bổ sung Jordan #24'],
      ['thanh_vien tạo yêu cầu hỗ trợ và thấy yêu cầu của mình → ghi nhận theo PA1 của Q-HKG-247', 'P2', '[PENDING Q-HKG-247] · bổ sung Jordan #25 · L-02'],
      ['Chuỗi liên kết trong tin / yêu cầu: javascript:alert(1) và https://example.com → không chạy script; ghi nhận có tự thành liên kết không', 'P3', '[security] · checklist 19 · bổ sung Jordan #26'],
    ]),
  ]),

  U('Ghi nhận sau khảo sát UI 2026-10-09', [
    B('EG', 'Icon «Trò chuyện» (message) — hành vi khi bấm', [
      ['Bấm icon «Trò chuyện» (message): ghi nhận toast, URL trước / sau, có panel không, không 5xx; ghi nhận icon có / không trên thanh công cụ chu_tri, thu_ky', 'P2', '[Observed KS 2026-10-09: toast «Tính năng đang phát triển», không panel (lượt 1); lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận] · [PENDING Q-HKG-267] · bổ sung K-06'],
    ]),
  ]),
]);

// Gắn nhãn Blocked sau KS 2026-10-09 vào ghi chú của lá (ID tính theo thứ tự cây, R-53). Lá 02 (Observed), 03, 04 (chỉ vế Nhắn tin) có nhãn riêng.
const BLK = {};
const gan = (ids, tag) => ids.forEach((n) => { BLK[n] = (BLK[n] ? BLK[n] + ' ' : '') + tag; });
const T_NT = '[Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]';
const T_TAO = '[Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]';
const T_VAO = '[Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]';
gan([1, 5, ...Array.from({ length: 37 }, (_, i) => i + 7), 54, 56, 57, 60, 6, 59, 62], T_NT);
gan([44, 46, 47, 48, 52, 53, 55, 6, 59, 62, 45, 49, 50, 51, 58], T_TAO);
gan([6, 59, 45, 49, 50, 51, 58, 61], T_VAO);
gan([2], '[Observed KS 2026-10-09: panel Hỗ trợ «Hỗ trợ», 4 tab, «Chưa có yêu cầu hỗ trợ», chu_tri không có nút tạo]');
gan([3, 4], '[Observed KS 2026-10-09: Hỗ trợ có panel; vế Nhắn tin Blocked — chưa phát triển]');
let i = 0;
PLAN.ucs.forEach((u) => u.branches.forEach((b) => b.items.forEach((it) => {
  i++;
  if (BLK[i]) it[2] = (it[2] || '') + ' · ' + BLK[i];
})));

module.exports = PLAN;
