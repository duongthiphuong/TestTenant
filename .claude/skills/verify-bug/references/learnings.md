# Bài học — verify-bug

| Ngày | Tình huống | Sai / đúng | Lần sau |
|---|---|---|---|
| 2026-11-13 | L-09/L-10 AI Studio verify | L-09 PASS 3/3 → đóng. L-10 timeout 180s trông như BLOCKED nhưng poll sau ra **FAIL message gốc** (2/3) + 1 PASS → **FLAKY** | Slide AI: hết giờ chờ chưa đủ — phải poll lại phiên; một PASS không được đóng khi còn FAIL cùng message gốc |
| 2026-11-13 | Detector busy AI Studio | Khớp giờ sidebar `11:11` / nút «Sao chép» → false PASS/FAIL chứng nhân | Busy chỉ bắt «Đang tạo … của bạn» / đóng gói; success ảnh cần ảnh lớn hoặc Tải PPTX; không chấm FAIL khi chỉ timeout |
| 2026-09-24 | L-19 / #8100 «mất Hạn sau chuyển» | FAIL/REOPEN trên HS **đã «—» sẵn** → **oan** cho dev. Đo lại trên HS quá hạn có ngày (`DEAD5437`) → hạn **còn** sau chuyển | Chỉ chấm «mất X» khi **trước** đã có X. Prefill/seed không sinh hạn ≠ chứng minh mất hạn |
| 2026-10-22 | L-68 recheck: hồ sơ tạo bằng MTTQ tỉnh không còn đứng ở đơn vị Ban dân chủ | Self-test đòi đúng tên đơn vị Ban thì dừng oan — bước vẫn B1, chưa qua HĐND/UBND, đúng điều kiện «chưa từng qua khối». Đưa hồ sơ từ HĐND sang UBND cần phiên của chính HĐND tỉnh, không chỉ phiên MTTQ | Chấm theo điều kiện của case (chưa qua khối), ghi lệch tên đơn vị giữ. Muốn đối chứng «đang ở UBND» thì đăng nhập đơn vị đang giữ để bấm bước tiến |
| 2026-12-14 | L-80 / TC_IMP_094 file 209715201 byte | Runner import xoá file ≥ 50 MB ngay sau case, nên recheck không lấy lại được file gốc trên đĩa. Phải sinh lại đúng `writePadded` 209715201 byte. Ảnh phải nhìn popup: chữ «Vâng» bị bộ đọc banner dính vào alert, không phải nội dung thông báo | Recheck case file lớn: sinh lại đúng số byte của lượt gốc, mở ảnh chụp popup, không chấm theo chuỗi alert đã ghép nút |
