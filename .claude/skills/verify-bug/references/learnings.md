# Bài học — verify-bug

| Ngày | Tình huống | Sai / đúng | Lần sau |
|---|---|---|---|
| 2026-09-24 | L-19 / #8100 «mất Hạn sau chuyển» | FAIL/REOPEN trên HS **đã «—» sẵn** → **oan** cho dev. Đo lại trên HS quá hạn có ngày (`DEAD5437`) → hạn **còn** sau chuyển | Chỉ chấm «mất X» khi **trước** đã có X. Prefill/seed không sinh hạn ≠ chứng minh mất hạn |
| 2026-10-22 | L-68 recheck: hồ sơ tạo bằng MTTQ tỉnh không còn đứng ở đơn vị Ban dân chủ | Self-test đòi đúng tên đơn vị Ban thì dừng oan — bước vẫn B1, chưa qua HĐND/UBND, đúng điều kiện «chưa từng qua khối». Đưa hồ sơ từ HĐND sang UBND cần phiên của chính HĐND tỉnh, không chỉ phiên MTTQ | Chấm theo điều kiện của case (chưa qua khối), ghi lệch tên đơn vị giữ. Muốn đối chứng «đang ở UBND» thì đăng nhập đơn vị đang giữ để bấm bước tiến |
