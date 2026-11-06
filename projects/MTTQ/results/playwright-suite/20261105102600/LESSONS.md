# LESSONS — Playwright suite 20261105102600

1. **Trước batch POM trên UAT:** reset MK các role wave về `MTTQ_QA_PASS` (`_reset-to-env-pass.mjs`). Admin login được không chứng minh QA-AT còn đúng MK.
2. **CAPTCHA** vẫn chặn `A_GUI_02`; happy tra cứu dùng CreateManual — chấp nhận cho daily, không coi là FAIL sản phẩm.
3. **Cleanup:** soft-delete API đủ; luôn soft-delete orphan nếu kill giữa `A_HS_02`.
4. **PowerShell:** không đặt tên tham số hàm là `$args` khi splat đường dẫn test.
