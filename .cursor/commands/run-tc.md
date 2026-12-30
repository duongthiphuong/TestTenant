Chạy test case trên hệ thống thật.

**Đọc `.claude/skills/run-tc/SKILL.md` và làm theo đúng từng phase.**
Schema kết quả và định dạng script replay: `.claude/skills/run-tc/references/schemas.md`.

Tên dự án là phần người dùng gõ sau tên lệnh (`Portal`, `Lumina`, `MTTQ`), kèm cờ tuỳ chọn:
`tc=ID1,ID2` · `tester=A` · `--recheck` · `--discover` · `--lane ui,api,security,perf,et`.

Bốn chỗ không được bỏ qua:

- **Phase 0 — cổng đầu vào.** Thiếu `testproject.yml`, `targets`, `source`, hoặc `accounts_file`
  → DỪNG và hỏi. Đặc biệt: có case cần đăng nhập mà chưa có `account.md` → dừng ngay, không chạy
  case nào. Không dò đoán tài khoản, không dùng tài khoản thấy trong tài liệu đặc tả.
- **Chọn tester.** Manifest có `chia_lo` → hỏi «Tester này là ai?» trước khi chạy và chỉ chạy lô đó.
- **Phase 0.5 — cổng môi trường.** Chạy canary nghiệp vụ trước. Không đạt → không chạy batch chính.
- **Phân tầng chi phí.** T1 `fetch` → T2 `node` + Playwright → T3 agent. Luôn hạ tầng thấp nhất
  có thể. Check chỉ hỏi "trang này có tồn tại không" thì không được mở browser.
- **PASS phải có bằng chứng.** Không artifact → `BLOCKED`, không phải PASS.
- **Phase 6.9 — dọn data test.** Batch đã tạo `QA-AUTOTEST` → phải chạy sweeper/cleanup trước khi
  báo xong (trừ SKIP_CLEANUP). UI có cờ đã xóa/thu hồi → tick + Lọc rồi mới kết luận sạch.
- **UI > step giấy + bài học.** Thấy nút/modal liên quan luồng thì click/điền theo màn; sau batch
  ghi TC đề xuất từ control mới nhìn thấy.

Lane `security` chỉ chạy khi đủ **cả ba**: `security.allowed: true` · `env` không phải `prod` ·
người dùng gọi tên lane này trong **chính lượt yêu cầu hiện tại**. Thiếu một là không chạy.
Load test thật cũng có gate riêng — xem Phase 5.5.
