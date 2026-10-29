# Báo cáo kiểm thử — Lumina CNH/MAUVB (headed UI)

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Commit / phiên bản: (local working tree)
- Tài khoản: admin (alias)
- Thời điểm: 2026-10-28T10-14-44
- Run ID: headed-cnh-mauvb-2026-10-28T10-14-44
- SKIP_CLEANUP: true

## Tiến độ: PASS 7 · FAIL 1 · BLOCKED 2 · SKIP 1

## Kết quả chi tiết
### GATE_ENV — Cổng môi trường HTTP + đúng host
- Status: **PASS**
- URL: https://lumina-qctechnology.ddns.me/login-next
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\00_login.png
### GATE_LOGIN — Đăng nhập admin
- Status: **PASS**
- Có token
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\01_after_login.png
### CNH_UI_OPEN — Mở modal Hồ sơ cá nhân hóa
- Status: **FAIL**
- Không thấy modal
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\02_profile_modal.png
### CNH_40 — AI dùng thông tin cá nhân hóa (UI)
- Status: **PASS**
- Có phản hồi và có dấu hiệu nhắc hồ sơ/nghề — cần mắt người xác nhận
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\07_cnh_chat_reply.png
### MAUVB_01 — Liệt kê danh mục mẫu Word
- Status: **PASS**
- Trang kho mẫu có nội dung liên quan
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\08_mau_word_list.png
### MAUVB_03 — Tải lên mẫu .docx hợp lệ
- Status: **BLOCKED**
- Không thấy control upload trên trang
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\08_mau_word_list.png
### MAUVB_17 — Gõ "/" mở menu lệnh nhanh mẫu Word
- Status: **PASS**
- Menu/gợi ý liên quan mẫu hiện trên UI
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\10_slash_menu.png
### MAUVB_21 — Chọn mẫu → Chip/Tag trong ô chat
- Status: **PASS**
- Đã click item mẫu — kiểm chip trên màn
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\11_chip.png
### MAUVB_24 — Xuất VB từ mẫu khi đủ thông tin
- Status: **PASS**
- UI có dấu hiệu file/tải — mắt người xác nhận NĐ30
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\12_mau_generate.png
### MAUVB_27 — Tải file Word xuất ra
- Status: **BLOCKED**
- Cần click tải tay trên màn hình headed để mở file
- Evidence: C:\Users\qctec\Downloads\QC\projects\Lumina\results\headed-cnh-mauvb-2026-10-28T10-14-44\evidence\12_mau_generate.png
### CLEANUP — Dọn dữ liệu QA-AUTOTEST
- Status: **SKIP**
- User yêu cầu SKIP_CLEANUP trong lượt này — không dọn
- Evidence: —

## Giới hạn phép đo
- Chỉ chạy subset P0 UI headed, không phải đủ 75 case.
- Case AI (CNH_40, MAUVB_24) cần mắt người — automation chỉ hỗ trợ quan sát.
- Cột Passed 100% trong Excel không được dùng làm căn cứ cho lượt này.

## Dọn dẹp
- Đã bỏ qua theo SKIP_CLEANUP (yêu cầu user).