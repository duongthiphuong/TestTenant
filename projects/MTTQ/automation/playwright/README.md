# MTTQ — Playwright POM suite

Sinh bởi skill `gen-test-script`. Kế hoạch wave: [WAVES.md](./WAVES.md).

```bash
cd projects/MTTQ/automation/playwright
npm install
npx playwright install chromium
npm run test:w0
# W2–W3 (tạo hồ sơ trên UAT):
$env:MTTQ_ALLOW_CREATE='1'; npm run test:w2w3
```

Credential: `projects/MTTQ/account.md` hoặc env `MTTQ_ADMIN_PASS` / `MTTQ_QA_PASS`.  
Không commit `.auth/`, report, mật khẩu.

| Wave | Script | Ghi chú |
|---|---|---|
| W0 | `npm run test:w0` | Đăng nhập + `.auth/*` |
| W1 | `npm run test:w1` | Cổng dân; `A_GUI_02` skip nếu CAPTCHA (hoặc `MTTQ_CAPTCHA_MODE=interactive`) |
| W2 | `npm run test:w2` | List / tạo / 1 chuyển bước Ban / Home — cần `MTTQ_ALLOW_CREATE=1` |
| W3 | `npm run test:w3` | WorkflowConfig chỉ đọc |
| W4 | `npm run test:w4` | Cổng quyền 5 role |
| W1+W4 | `npm run test:w1w4` | |
| W5 | `npm run test:w5` | Hủy + nghi trùng cần `MTTQ_ALLOW_CREATE=1` |
| W6–W9 | `npm run test:w6w9` | Smoke admin |
| W5–W9 | `npm run test:w5w9` | |

Cleanup queue: `projects/MTTQ/results/playwright-suite/cleanup-queue.json`
