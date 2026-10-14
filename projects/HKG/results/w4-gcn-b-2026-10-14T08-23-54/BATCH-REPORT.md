# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_61–118)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-14T08:23:56.109Z → 2026-10-14T08:29:44.377Z
- Run ID: 202610141523 | Môi trường: stag
- Tiến độ: 58 case · PASS 0 · FAIL 0 · BLOCKED 50 · NOT-RUN 8 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 + tự kiểm vệ sinh/fixture/alias/guard · Vệ sinh dữ liệu: SẠCH
- Cổng môi trường: KHÔNG ĐẠT — không thêm được chủ đề
- Phân tầng: T2 (Playwright). Lane: ui. security không chạy.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60 và không xóa dữ liệu agent khác.
- Case ghi «thanh_vien trong phòng / Đang diễn ra» không vào được khi phiên còn Công bố. Panel Ghi chú đo trên `chu_tri` đã «Tham gia phiên họp» (Công bố). Kết quả đó không kết luận quyền của thanh_vien.
- HKG_GCN_116 chỉ ghi nhận (Q-HKG-26 chưa chốt ngưỡng) — không chấm Pass/Fail.
- FAIL là Potential Failure. Không tạo bug ticket.

## BLOCKED
### HKG_GCN_61 — Trong phòng: xóa CN1 Bị từ chối → CN1 mất khỏi Tài liệu cá nhân
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_61: dừng batch — không thêm được chủ đề

### HKG_GCN_62 — Trong phòng: xóa nhóm tài liệu cá nhân có 2 file chưa gửi → nhóm và cả 2 file mất
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_62: dừng batch — không thêm được chủ đề

### HKG_GCN_63 — Trong phòng: popup xác nhận xóa tài liệu cá nhân → Hủy → tài liệu còn nguyên
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_63: dừng batch — không thêm được chủ đề

### HKG_GCN_64 — Trong phòng: popup xác nhận xóa tài liệu cá nhân → X → tài liệu còn nguyên
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_64: dừng batch — không thêm được chủ đề

### HKG_GCN_65 — Trong phòng: popup xác nhận xóa tài liệu cá nhân → Esc / bấm ra ngoài — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_65: dừng batch — không thêm được chủ đề

### HKG_GCN_66 — Trong phòng: nội dung popup xóa nêu đúng tên tài liệu đang xóa; ghi nhận chính tả «chắc chắc»
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_66: dừng batch — không thêm được chủ đề

### HKG_GCN_67 — thanh_vien trong phòng mở panel «Ghi chú»: chép nguyên văn ô tìm, Tiêu đề, Nội dung, nút gửi và hành động Xem · Chỉnh sửa · Xóa của ghi chú
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_67: dừng batch — không thêm được chủ đề

### HKG_GCN_68 — Trong phòng: thêm ghi chú «… ghi chú 1» bằng nút Gửi → hiện ở danh sách; F5 vẫn còn
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_68: dừng batch — không thêm được chủ đề

### HKG_GCN_69 — Trong phòng: nhập nội dung ghi chú rồi nhấn Enter → thêm như bấm Gửi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_69: dừng batch — không thêm được chủ đề

### HKG_GCN_70 — chu_tri, thu_ky, ho_tro mỗi người thêm 1 ghi chú → mỗi người chỉ thấy ghi chú của mình
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_70: dừng batch — không thêm được chủ đề

### HKG_GCN_71 — Trong phòng: ghi chú 1.000 ký tự → danh sách rút gọn kèm «Xem thêm», bấm hiện đủ
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_71: dừng batch — không thêm được chủ đề

### HKG_GCN_72 — Ghi chú còn khi rời phòng rồi vào lại; mở phòng phiên khác không thấy ghi chú phiên này — ghi nhận phạm vi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_72: dừng batch — không thêm được chủ đề

### HKG_GCN_73 — Trong phòng: để trống nội dung ghi chú → ghi nhận GC_14 «không bắt buộc» ↔ GC_26 «Gửi mờ + Nội dung ghi chú không được để trống»
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_73: dừng batch — không thêm được chủ đề

### HKG_GCN_74 — Trong phòng: nội dung ghi chú toàn khoảng trắng → xử lý như để trống — ghi nhận
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_74: dừng batch — không thêm được chủ đề

### HKG_GCN_75 — Trong phòng: nội dung «  … ghi chú trim  » → lưu đã cắt khoảng trắng đầu/cuối
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_75: dừng batch — không thêm được chủ đề

### HKG_GCN_76 — Trong phòng: ghi chú có dấu, số và `!@#$%^&*()` → lưu và hiển thị đúng
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_76: dừng batch — không thêm được chủ đề

### HKG_GCN_77 — Trong phòng: ghi chú chứa `</table><b>x</b>` → hiện dạng chữ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_77: dừng batch — không thêm được chủ đề

### HKG_GCN_78 — Trong phòng: Shift+Enter trong ô nội dung ghi chú (Enter = Gửi) → ghi nhận nhập nhiều dòng được không
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_78: dừng batch — không thêm được chủ đề

### HKG_GCN_79 — Trong phòng: ghi chú 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (5.000 là mẫu thăm dò, không phải ngưỡng)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_79: dừng batch — không thêm được chủ đề

### HKG_GCN_80 — Trong phòng: hai ghi chú trùng nội dung → cho phép
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_80: dừng batch — không thêm được chủ đề

### HKG_GCN_81 — Trong phòng: ghi chú có emoji «Ghi chú 📝» — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_81: dừng batch — không thêm được chủ đề

### HKG_GCN_82 — Ô «Tiêu đề ghi chú» có trên UI không; nhập «… TĐ» → hiện ở danh sách — ghi nhận
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_82: dừng batch — không thêm được chủ đề

### HKG_GCN_83 — Ô «Tiêu đề ghi chú»: để trống và nhập 300 ký tự — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_83: dừng batch — không thêm được chủ đề

### HKG_GCN_84 — Trong phòng: Chỉnh sửa ghi chú → V (lần 2: Enter) → hiện nội dung mới, F5 còn
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_84: dừng batch — không thêm được chủ đề

### HKG_GCN_85 — Trong phòng: Chỉnh sửa ghi chú → X → giữ nội dung cũ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_85: dừng batch — không thêm được chủ đề

### HKG_GCN_86 — Trong phòng: xóa hết nội dung khi sửa ghi chú → không lưu rỗng — ghi nhận chữ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_86: dừng batch — không thêm được chủ đề

### HKG_GCN_87 — Trong phòng: Xóa ghi chú → popup «Bạn có chắc chắn muốn xóa <tên ghi chú>?» → Xóa → mất, F5 không còn
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_87: dừng batch — không thêm được chủ đề

### HKG_GCN_88 — Trong phòng: popup xóa ghi chú → Hủy → ghi chú còn (kỳ vọng GC_41 viết ngược — ghi nhận)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_88: dừng batch — không thêm được chủ đề

### HKG_GCN_89 — Trong phòng: 3 ghi chú «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ ra Beta
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_89: dừng batch — không thêm được chủ đề

### HKG_GCN_90 — Trong phòng: tìm ghi chú «khongco123» → «Không có giá trị hợp lệ»
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_90: dừng batch — không thêm được chủ đề

### HKG_GCN_91 — Trong phòng: tìm ghi chú «beta» chữ thường → ra Beta (không phân biệt HOA/thường)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_91: dừng batch — không thêm được chủ đề

### HKG_GCN_92 — Trong phòng: tìm ghi chú «Kết luận» có dấu → ra đúng ghi chú
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_92: dừng batch — không thêm được chủ đề

### HKG_GCN_93 — Trong phòng: tìm ghi chú `%^&*()` rồi `</table>` → không lỗi, không thực thi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_93: dừng batch — không thêm được chủ đề

### HKG_GCN_94 — Trong phòng: tìm ghi chú «  Beta  » có khoảng trắng đầu/cuối → như «Beta»
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_94: dừng batch — không thêm được chủ đề

### HKG_GCN_95 — Trong phòng: tìm ghi chú theo tiêu đề — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_95: dừng batch — không thêm được chủ đề

### HKG_GCN_96 — Mở «… TL1.pdf» Đã duyệt → thêm chú thích trang 2 → «Lưu và Đồng bộ» → panel Ghi chú có mục tên file, trang 2, nội dung, Xem · Sửa · Xóa
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_96: dừng batch — không thêm được chủ đề

### HKG_GCN_97 — Chú thích PDF chỉ bấm «Lưu» → không sinh ghi chú
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_97: dừng batch — không thêm được chủ đề

### HKG_GCN_98 — Sửa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú cập nhật theo
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_98: dừng batch — không thêm được chủ đề

### HKG_GCN_99 — Xóa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú mất
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_99: dừng batch — không thêm được chủ đề

### HKG_GCN_100 — Xóa chú thích trong PDF + chỉ «Lưu» → ghi chú còn
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_100: dừng batch — không thêm được chủ đề

### HKG_GCN_101 — Chú thích trên PDF của Tài liệu cá nhân: «Lưu» không sinh ghi chú, «Lưu và đồng bộ» sinh ghi chú
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_101: dừng batch — không thêm được chủ đề

### HKG_GCN_102 — Sửa ghi chú gốc PDF trong panel Ghi chú → mở PDF thấy chú thích đã đổi
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_102: dừng batch — không thêm được chủ đề

### HKG_GCN_103 — Xóa ghi chú gốc PDF trong panel → chú thích trong PDF mất
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_103: dừng batch — không thêm được chủ đề

### HKG_GCN_104 — Xem ghi chú gốc PDF → mở «… TL1.pdf» đúng trang 2
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_104: dừng batch — không thêm được chủ đề

### HKG_GCN_105 — chu_tri xóa TL1 khỏi phiên → ghi chú của thanh_vien còn, hiện «<tên> (Đã bị xóa)», chỉ còn Sửa · Xóa
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_105: dừng batch — không thêm được chủ đề

### HKG_GCN_106 — ho_tro mở cùng TL1.pdf → không thấy chú thích của thanh_vien
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_106: dừng batch — không thêm được chủ đề

### HKG_GCN_114 — chu_tri trong phòng phiên Công bố: thêm, sửa, xóa ghi chú cá nhân — happy path không vướng L-02
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_114: dừng batch — không thêm được chủ đề

### HKG_GCN_115 — chu_tri trong phòng phiên Công bố: tab «Cá nhân» thêm tài liệu → chưa gửi; lọc «Đã duyệt» → «Không có tài liệu»; tab «Phiên họp» không có
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_115: dừng batch — không thêm được chủ đề

### HKG_GCN_116 — Màn chờ: tài liệu cá nhân đúng 52.428.800 B — chỉ ghi nhận nhận / chặn, chữ thông báo, mã HTTP (ngưỡng chờ Q-HKG-26)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_116: dừng batch — không thêm được chủ đề

### HKG_GCN_118 — Hai tab cùng phòng (chu_tri, phiên Công bố) cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_118: dừng batch — không thêm được chủ đề

## NOT-RUN
### HKG_GCN_107 — thanh_vien gọi API đọc / sửa / xóa ghi chú của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_107: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_108 — thanh_vien gọi API tải tài liệu cá nhân chưa gửi của ho_tro → 4xx, KHÔNG 2xx
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_108: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_109 — thanh_vien gọi API Thu hồi / Xóa tài liệu cá nhân Chờ duyệt của ho_tro → 4xx; lỡ 2xx thì Failed
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_109: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_110 — thanh_vien gọi API Gửi duyệt tài liệu cá nhân vào phiên mình không là thành phần → 4xx
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_110: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_111 — Nội dung ghi chú chứa payload XSS → title không đổi khi hiện ở danh sách và khi «Xem thêm»
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_111: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_112 — Tên tài liệu cá nhân chứa payload XSS → không thực thi ở màn chờ, trong phòng và ở panel phiên của chu_tri sau khi gửi duyệt
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_112: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_113 — Chưa đăng nhập gọi API danh sách ghi chú → 401 / chuyển đăng nhập, không lộ dữ liệu
- Ưu tiên: P1 · nguyên nhân: GATE
- Thực tế: HKG_GCN_113: lane security / XSS — lượt này không gọi tên lane security.

### HKG_GCN_117 — thanh_vien gọi API đổi tên tài liệu cá nhân của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx; tên của ho_tro giữ nguyên
- Ưu tiên: P0 · nguyên nhân: GATE
- Thực tế: HKG_GCN_117: lane security / XSS — lượt này không gọi tên lane security.

## Dọn dẹp
- ghi chú GCN_61–118 trong phòng GCNB: phiên còn 0 · file/ghi chú còn 0
- QA-AUTOTEST GCNB <RUN_ID>: phiên còn 0 · file/ghi chú còn ? · deletes:403; cancel:200; deletes:204
- Sweeper: đọc lại 1 phiên GCNB/GCNB2 của RUN 202610141523: còn 0. Dòng tài liệu cá nhân GCN_61–118 trên màn thanh_vien: 0.

## Bài học UI / TC đề xuất
- Không thấy control mới ngoài bước đã có trong case.

## Sổ câu hỏi
- Không phát sinh câu mới ngoài Q đã ghi trong case.