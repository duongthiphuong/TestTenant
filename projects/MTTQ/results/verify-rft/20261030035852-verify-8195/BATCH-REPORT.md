# Verify ADO #8195 — danh sách sau khi tạo hồ sơ thủ công

## Dấu vân tay môi trường
- URL: https://ubmattran-caobang.ddns.net
- Case dựng theo step ADO #8195 (log tay QA Phuong)
- Tài khoản (alias): QA-AT-mttq-xa-a tạo · admin_A dọn
- Thời điểm: 2026-10-30T04:00:06.576Z · Run: 20261030035852
- Self-test: 3/3 · Lặp: 3
- Kết luận: **REOPEN** · PASS 0 · FAIL 3 · BLOCKED 0

## Step đo (map từ ADO)
1. Login acc quản trị
2. Tạo hồ sơ tại `/admin/Petitions/CreateManual` (nội dung `QA-AUTOTEST-8195-…`)
3. Mở danh sách `/admin/Petitions` (Processing + All), lọc theo mark/mã
4. Expect: UI + API đều thấy hồ sơ vừa tạo

## Kết quả từng lần
### Lần 1 — Failed
- Tạo HS id=3a249d22-f76f-682a-a990-fad84f382f76 code=KN-20261030-29650008. UI thấy=false. API thấy=true (1). Probes: [{"mode":"Processing","filter":"QA-AUTOTEST-8195-20261030035852-L1","rows":0,"bodyHas":false,"denied":false},{"mode":"Processing","filter":"KN-20261030-29650008","rows":0,"bodyHas":false,"denied":false},{"mode":"All","filter":"QA-AUTOTEST-8195-20261030035852-L1","rows":0,"bodyHas":false,"denied":false},{"mode":"All","filter":"KN-20261030-29650008","rows":0,"bodyHas":false,"denied":false}]
- Evidence: `projects/MTTQ/results/verify-rft/20261030035852-verify-8195/evidence/L1__danh-sach.png`
### Lần 2 — Failed
- Tạo HS id=3a249d23-50f8-c7b1-e018-61433c848556 code=KN-20261030-06339A2C. UI thấy=false. API thấy=true (1). Probes: [{"mode":"Processing","filter":"QA-AUTOTEST-8195-20261030035852-L2","rows":0,"bodyHas":false,"denied":false},{"mode":"Processing","filter":"KN-20261030-06339A2C","rows":0,"bodyHas":false,"denied":false},{"mode":"All","filter":"QA-AUTOTEST-8195-20261030035852-L2","rows":0,"bodyHas":false,"denied":false},{"mode":"All","filter":"KN-20261030-06339A2C","rows":0,"bodyHas":false,"denied":false}]
- Evidence: `projects/MTTQ/results/verify-rft/20261030035852-verify-8195/evidence/L2__danh-sach.png`
### Lần 3 — Failed
- Tạo HS id=3a249d23-a831-9419-8c1e-bf4a3e19fafe code=KN-20261030-385DF8FC. UI thấy=false. API thấy=true (1). Probes: [{"mode":"Processing","filter":"QA-AUTOTEST-8195-20261030035852-L3","rows":0,"bodyHas":false,"denied":false},{"mode":"Processing","filter":"KN-20261030-385DF8FC","rows":0,"bodyHas":false,"denied":false},{"mode":"All","filter":"QA-AUTOTEST-8195-20261030035852-L3","rows":0,"bodyHas":false,"denied":false},{"mode":"All","filter":"KN-20261030-385DF8FC","rows":0,"bodyHas":false,"denied":false}]
- Evidence: `projects/MTTQ/results/verify-rft/20261030035852-verify-8195/evidence/L3__danh-sach.png`

## Dọn dẹp
- soft-delete: 204, 204, 204
- Còn sót active theo mark: 0
