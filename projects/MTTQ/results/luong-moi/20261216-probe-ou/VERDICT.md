# Tài khoản FLOW26 — tình trạng (16/12/2026)

## Đã ổn

- Mật khẩu chung: giá trị `MTTQ_QA_PASS` trong `.env` / `account.md` (đã đồng bộ)
- Ba tài khoản phường Thục Phán đã gắn đúng đơn vị:
  - MTTQ → Ủy ban MTTQ Phường Thục Phán
  - HĐND → HĐND Phường Thục Phán
  - UBND → UBND Phường Thục Phán
- Thử tạo hồ sơ rồi chuyển sang HĐND: HĐND **đọc được** hồ sơ

## Còn 2 việc chưa xong (không liên quan gán đơn vị)

1. **Luồng tỉnh lệch quy định** — đã tái hiện 16/12: tạo HS cấp tỉnh → giữ ở **Ban dân chủ MTTQ tỉnh** (bước B1), trong khi D-39 kỳ vọng MTTQ xã trước. Chi tiết: `../20261216-tai-hien-q188/REPORT.md`.
2. **Bug L-97** — droplist «Đơn vị xử lý chính» thiếu đơn vị (đã log).
3. **Bug L-98** — cấp tỉnh vào Ban trước thay vì MTTQ xã (đã log #9285).

## Chưa làm

- Chưa chạy lại cả bộ test FLOW26 sau khi sửa tài khoản.
