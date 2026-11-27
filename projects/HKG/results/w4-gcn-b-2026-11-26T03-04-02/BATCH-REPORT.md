# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_61–118)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-Dl3n1zuz.js
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-11-26T03:04:02.189Z → 2026-11-26T03:07:23.683Z
- Run ID: 202611261004 | Môi trường: stag
- Tiến độ: 39 case · PASS 0 · FAIL 0 · BLOCKED 39 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 + tự kiểm vệ sinh/fixture/alias/guard · Vệ sinh dữ liệu: SẠCH
- Cổng môi trường: ĐẠT — ONLY ghi chú: bỏ canary Tài liệu cá nhân / CĐ-TV
- Phân tầng: T2 (Playwright). Lane: ui. security không chạy.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60 và không xóa dữ liệu agent khác.
- Case ghi «thanh_vien trong phòng / Đang diễn ra» không vào được khi phiên còn Công bố. Panel Ghi chú đo trên `chu_tri` đã «Tham gia phiên họp» (Công bố). Kết quả đó không kết luận quyền của thanh_vien.
- HKG_GCN_116 chỉ ghi nhận (Q-HKG-26 chưa chốt ngưỡng) — không chấm Pass/Fail.
- FAIL là Potential Failure. Không tạo bug ticket.

## BLOCKED
### HKG_GCN_61 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_61: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/fc27253a-b1a7-cb9c-c5d4-51bff9d10f16/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_62 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_62: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/fc27253a-b1a7-cb9c-c5d4-51bff9d10f16/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_63 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_63: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/fc27253a-b1a7-cb9c-c5d4-51bff9d10f16/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_64 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_64: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/fc27253a-b1a7-cb9c-c5d4-51bff9d10f16/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_65 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_65: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/fc27253a-b1a7-cb9c-c5d4-51bff9d10f16/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_66 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_66: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/fc27253a-b1a7-cb9c-c5d4-51bff9d10f16/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_68 — Trong phòng: thêm ghi chú «… ghi chú 1» bằng nút Gửi → hiện ở danh sách; F5 vẫn còn
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_68: dừng batch — L.toastPoll is not a function

### HKG_GCN_69 — Trong phòng: nhập nội dung ghi chú rồi nhấn Enter → thêm như bấm Gửi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_69: dừng batch — L.toastPoll is not a function

### HKG_GCN_70 — chu_tri, thu_ky, ho_tro mỗi người thêm 1 ghi chú → mỗi người chỉ thấy ghi chú của mình
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_70: dừng batch — L.toastPoll is not a function

### HKG_GCN_71 — Trong phòng: ghi chú 1.000 ký tự → danh sách rút gọn kèm «Xem thêm», bấm hiện đủ
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_71: dừng batch — L.toastPoll is not a function

### HKG_GCN_72 — Ghi chú còn khi rời phòng rồi vào lại; mở phòng phiên khác không thấy ghi chú phiên này — ghi nhận phạm vi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_72: dừng batch — L.toastPoll is not a function

### HKG_GCN_73 — Trong phòng: để trống nội dung ghi chú → ghi nhận GC_14 «không bắt buộc» ↔ GC_26 «Gửi mờ + Nội dung ghi chú không được để trống»
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_73: dừng batch — L.toastPoll is not a function

### HKG_GCN_74 — Trong phòng: nội dung ghi chú toàn khoảng trắng → xử lý như để trống — ghi nhận
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_74: dừng batch — L.toastPoll is not a function

### HKG_GCN_75 — Trong phòng: nội dung «  … ghi chú trim  » → lưu đã cắt khoảng trắng đầu/cuối
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_75: dừng batch — L.toastPoll is not a function

### HKG_GCN_76 — Trong phòng: ghi chú có dấu, số và `!@#$%^&*()` → lưu và hiển thị đúng
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_76: dừng batch — L.toastPoll is not a function

### HKG_GCN_77 — Trong phòng: ghi chú chứa `</table><b>x</b>` → hiện dạng chữ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_77: dừng batch — L.toastPoll is not a function

### HKG_GCN_78 — Trong phòng: Shift+Enter trong ô nội dung ghi chú (Enter = Gửi) → ghi nhận nhập nhiều dòng được không
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_78: dừng batch — L.toastPoll is not a function

### HKG_GCN_79 — Trong phòng: ghi chú 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (5.000 là mẫu thăm dò, không phải ngưỡng)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_79: dừng batch — L.toastPoll is not a function

### HKG_GCN_80 — Trong phòng: hai ghi chú trùng nội dung → cho phép
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_80: dừng batch — L.toastPoll is not a function

### HKG_GCN_81 — Trong phòng: ghi chú có emoji «Ghi chú 📝» — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_81: dừng batch — L.toastPoll is not a function

### HKG_GCN_82 — Ô «Tiêu đề ghi chú» có trên UI không; nhập «… TĐ» → hiện ở danh sách — ghi nhận
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_82: dừng batch — L.toastPoll is not a function

### HKG_GCN_83 — Ô «Tiêu đề ghi chú»: để trống và nhập 300 ký tự — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_83: dừng batch — L.toastPoll is not a function

### HKG_GCN_84 — Trong phòng: Chỉnh sửa ghi chú → V (lần 2: Enter) → hiện nội dung mới, F5 còn
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_84: dừng batch — L.toastPoll is not a function

### HKG_GCN_85 — Trong phòng: Chỉnh sửa ghi chú → X → giữ nội dung cũ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_85: dừng batch — L.toastPoll is not a function

### HKG_GCN_86 — Trong phòng: xóa hết nội dung khi sửa ghi chú → không lưu rỗng — ghi nhận chữ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_86: dừng batch — L.toastPoll is not a function

### HKG_GCN_87 — Trong phòng: Xóa ghi chú → popup «Bạn có chắc chắn muốn xóa <tên ghi chú>?» → Xóa → mất, F5 không còn
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_87: dừng batch — L.toastPoll is not a function

### HKG_GCN_88 — Trong phòng: popup xóa ghi chú → Hủy → ghi chú còn (kỳ vọng GC_41 viết ngược — ghi nhận)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_88: dừng batch — L.toastPoll is not a function

### HKG_GCN_89 — Trong phòng: 3 ghi chú «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ ra Beta
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_89: dừng batch — L.toastPoll is not a function

### HKG_GCN_90 — Trong phòng: tìm ghi chú «khongco123» → «Không có giá trị hợp lệ»
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_90: dừng batch — L.toastPoll is not a function

### HKG_GCN_91 — Trong phòng: tìm ghi chú «beta» chữ thường → ra Beta (không phân biệt HOA/thường)
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_91: dừng batch — L.toastPoll is not a function

### HKG_GCN_92 — Trong phòng: tìm ghi chú «Kết luận» có dấu → ra đúng ghi chú
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_92: dừng batch — L.toastPoll is not a function

### HKG_GCN_93 — Trong phòng: tìm ghi chú `%^&*()` rồi `</table>` → không lỗi, không thực thi
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_93: dừng batch — L.toastPoll is not a function

### HKG_GCN_94 — Trong phòng: tìm ghi chú «  Beta  » có khoảng trắng đầu/cuối → như «Beta»
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_94: dừng batch — L.toastPoll is not a function

### HKG_GCN_95 — Trong phòng: tìm ghi chú theo tiêu đề — ghi nhận
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_95: dừng batch — L.toastPoll is not a function

### HKG_GCN_107 — thanh_vien gọi API đọc / sửa / xóa ghi chú của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_107: dừng batch — L.toastPoll is not a function

### HKG_GCN_111 — Nội dung ghi chú chứa payload XSS → title không đổi khi hiện ở danh sách và khi «Xem thêm»
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_111: dừng batch — L.toastPoll is not a function

### HKG_GCN_113 — Chưa đăng nhập gọi API danh sách ghi chú → 401 / chuyển đăng nhập, không lộ dữ liệu
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_113: dừng batch — L.toastPoll is not a function

### HKG_GCN_114 — chu_tri trong phòng phiên Công bố: thêm, sửa, xóa ghi chú cá nhân — happy path không vướng L-02
- Ưu tiên: P0 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_114: dừng batch — L.toastPoll is not a function

### HKG_GCN_118 — Hai tab cùng phòng (chu_tri, phiên Công bố) cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_118: dừng batch — L.toastPoll is not a function

## Dọn dẹp
- ghi chú GCN_61–118 trong phòng GCNB: phiên còn 0 · file/ghi chú còn 0
- QA-AUTOTEST GCNB <RUN_ID>: phiên còn 0 · file/ghi chú còn ? · deletes:403; cancel:200; deletes:204
- Sweeper: đọc lại 1 phiên GCNB/GCNB2 của RUN 202611261004: còn 0. Dòng tài liệu cá nhân GCN_61–118 trên màn thanh_vien: 0.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Panel Ghi chú placeholder: Nhập ghi chú... | đối chiếu GC_3 nếu thiếu ô Tiêu đề | chưa |

## Sổ câu hỏi
- Không phát sinh câu mới ngoài Q đã ghi trong case.