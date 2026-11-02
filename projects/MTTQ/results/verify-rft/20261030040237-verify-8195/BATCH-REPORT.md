# Verify ADO #8195 — danh sách sau khi tạo hồ sơ thủ công

## Dấu vân tay môi trường
- URL: https://ubmattran-caobang.ddns.net
- Case dựng theo step ADO #8195 (log tay QA Phuong)
- Tài khoản (alias): QA-AT-mttq-xa-a tạo · admin_A dọn
- Thời điểm: 2026-10-30T04:03:42.575Z · Run: 20261030040237
- Self-test: 3/3 · Lặp: 3
- Kết luận: **VERIFIED** · PASS 3 · FAIL 0 · BLOCKED 0

## Cách chấm (sau probe)
- CreateManual từ MTTQ xã → HS vào Ban DC tỉnh (B1), người tạo **không còn giữ**.
- «Đang xử lý» (Processing) = 0 với người tạo là **đúng** quyền giữ.
- **Đạt** khi «Theo dõi» (Following) UI + API thấy đúng mã HS vừa tạo.
- Nếu expect của ticket là «phải thấy ở Đang xử lý mặc định» → cần QA chốt lại (có thể không phải bug).

## Kết quả từng lần
### Lần 1 — Passed
- Tạo KN-20261030-BCA6515D (Ban DC tỉnh). Processing UI/API=false/0 (kỳ vọng 0 vì không còn giữ). Following UI/API=true/1 — thấy hồ sơ vừa tạo.
- Evidence: `projects/MTTQ/results/verify-rft/20261030040237-verify-8195/evidence/L1__following.png`
### Lần 2 — Passed
- Tạo KN-20261030-9F21162A (Ban DC tỉnh). Processing UI/API=false/0 (kỳ vọng 0 vì không còn giữ). Following UI/API=true/1 — thấy hồ sơ vừa tạo.
- Evidence: `projects/MTTQ/results/verify-rft/20261030040237-verify-8195/evidence/L2__following.png`
### Lần 3 — Passed
- Tạo KN-20261030-F64002A8 (Ban DC tỉnh). Processing UI/API=false/0 (kỳ vọng 0 vì không còn giữ). Following UI/API=true/1 — thấy hồ sơ vừa tạo.
- Evidence: `projects/MTTQ/results/verify-rft/20261030040237-verify-8195/evidence/L3__following.png`

## Dọn dẹp
- soft-delete: 204, 204, 204
- Còn sót active theo mark: 0