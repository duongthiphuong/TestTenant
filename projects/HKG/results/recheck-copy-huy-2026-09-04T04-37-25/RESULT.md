# Recheck Sao chép + Hủy — 2026-09-04T04-37-25

Fingerprint: https://hopkhonggiay.ddns.net · nguồn QA-AUTOTEST-REG-F01-life-20260828 · admin_A
PASS 5 · FAIL 1 · BLOCKED 0

- **HKG_REG_010** PASS — emptyTitle=true; title=QA-AUTOTEST-copy-huy-202609040437; onList=1; badge=Bản nháp
- **HKG_SM_85** PASS — emptyTitle=true; title=QA-AUTOTEST-copy-huy-202609040437; onList=1; badge=Bản nháp
- **HKG_REG_007** PASS — deleted=QA-AUTOTEST-copy-huy-202609040437; gone=true
- **HKG_REG_013** PASS — Hủy/Xóa + confirm OK trên UI (assert mail/push = Q-HKG-22 — không Fail oan)
- **HKG_REG_008** FAIL → **INVALIDATED / Automation Issue** — step 6: sau «xóa» ảnh `06-ql-delete.png` vẫn thấy nháp; hàng **không có** nút Xóa dòng (chỉ sửa + bánh răng), có Xóa toolbar — script có thể đã click Xóa toolbar chưa tick dòng → assert `gone=false` oan. QA tay: xóa đúng → search không còn. **Không log bug.**
- **CLEANUP** PASS — Đã dọn QA-AUTOTEST-copy-huy*; giữ nguồn F01