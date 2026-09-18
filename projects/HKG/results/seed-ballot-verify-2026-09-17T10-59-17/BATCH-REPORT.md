# Verify picker phiếu

## Vì sao trắng
Picker chỉ lấy phiếu khả dụng. «Phiếu của tôi» toàn phiếu đã gắn UBND. Đã seed được phiếu Độc lập qua POST /api/Survey.

## Phiếu Độc lập trên /surveys
- trước: ["QA-AUTOTEST-BP-2026091709-api admin 17/09/2026 16:38 Độc lập Bản nháp"]
- sau create: {"independent":["QA-AUTOTEST-BP-2026091709-api admin 17/09/2026 16:38 Độc lập Bản nháp"],"qa":["QA-AUTOTEST-BP-2026091709-api admin 17/09/2026 16:38 Độc lập Bản nháp"]}
- create API: 500 id=undefined

## Picker
- found=false empty=undefined hasQA=**undefined**
- items: []
- text: 
- net: []

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-ballot-verify-2026-09-17T10-59-17