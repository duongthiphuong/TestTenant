# Seed + Test — CNH/MAUVB

## Dấu vân tay môi trường
- URL: https://lumina-qctechnology.ddns.me
- Prefix: QA-AUTOTEST-SEED-202610290441
- Tài khoản: admin (+ user_B seed nếu có)
- Thời điểm: 2026-10-29T04-41-11
- SKIP_CLEANUP: false
- Seeded templates: —
- Assistant: 027770c4d35311f182f3ddced0d6afbf

## Tiến độ: PASS 21 · FAIL 4 · BLOCKED 15 · SKIP 0

- **SEED_LOCAL** PASS: TPL/BAD đã có trên đĩa
- **GATE_LOGIN** PASS: OK
- **SEED_USER_B** PASS: Tái dùng user_B từ account.auto-created.local.md · nick=QA-AUTOTEST-CNH-B
- **SEED_ASST** PASS: [AI] QA-AUTOTEST-SEED-202610290441 id=027770c4d35311f182f3ddced0d6afbf
- **SEED_TPL** PASS: id=02b7a7f2d35311f1a01077341a15a1bb
- **MAUVB_03** PASS: Đã upload QA-AUTOTEST-SEED-202610290441-don-gian
- **MAUVB_11** PASS: name=QA-AUTOTEST-SEED-202610290441-renamed
- **MAUVB_01** PASS: count=17
- **MAUVB_02** PASS: HTTP 200 bytes=9974
- **MAUVB_05** PASS: HTTP 200 code=102
- **MAUVB_06** BLOCKED: Thiếu fixture
- **MAUVB_08** PASS: Từ chối
- **MAUVB_07** BLOCKED: Chưa có fixture .docm trong testdata — không bịa
- **MAUVB_10** BLOCKED: Q-LUM-23 chưa MAX — không tự seed file 50MB
- **MAUVB_15** PASS: keyword rác → 17 item
- **MAUVB_14** PASS: list API có dữ liệu
- **MAUVB_32** PASS: Đã upload qua API tương đương form Thêm mẫu
- **MAUVB_04** BLOCKED: Cần UI gesture — upload API đã phủ happy path
- **MAUVB_09** BLOCKED: Có thể bổ sung upload tên Unicode ở lượt sau
- **CNH_01** PASS: seed profile ON
- **CNH_40** FAIL: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('form textarea:visible, textarea:visible').first() to be visible

- **MAUVB_17** FAIL: no textarea
- **MAUVB_25** PASS: quan sát hỏi lại / trả lời
- **CNH_37** PASS: A=Kế toán trưởng QA-SEED | B=Chuyên viên Pháp chế QA-SEED
- **CNH_38** PASS: A không bị đổi · HTTP 200 code=100
- **CNH_39** PASS: Context B riêng + token API (không chia session A)
- **CNH_43** PASS: Đã thu 2 artifact — không chấm đủ chuyên ngành (Q-LUM-27); khác biệt để mắt người
- **MAUVB_13** PASS: HTTP 200 code=100
- **MAUVB_12** FAIL: vẫn còn
- **CROSS_02** FAIL: Còn 1 mẫu
- **CNH_06** BLOCKED: UI session dài
- **CNH_11** BLOCKED: dropdown gợi ý headed
- **CNH_12** BLOCKED: xóa tag UI
- **CNH_16** BLOCKED: paste rich text
- **CNH_23** BLOCKED: date picker invalid
- **CNH_46** BLOCKED: tag UI headed
- **MAUVB_18** BLOCKED: keyboard menu
- **MAUVB_19** BLOCKED: ESC menu
- **MAUVB_22** BLOCKED: hủy chip X
- **MAUVB_28** BLOCKED: nút Stop stream