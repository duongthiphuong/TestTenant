# Verify #9068 — REOPEN

**Cases:** `HKG_MC_93`, `HKG_UQ_77` (stock runner ghi RECORDED; chấm theo expect BUG-LIST D-96)

| Case | Actual | Expect | Verdict |
|------|--------|--------|---------|
| MC_93 | toast tab 2 «không»; tab 2 Xác nhận được sau Báo vắng tab 1 | phải báo / yêu cầu tải lại | **FAIL** |
| UQ_77 | tab 2 vẫn Xác nhận/Chỉnh sửa người thay mặt; không toast reload | phải báo reload | **FAIL** |

**Evidence:** `wave3-mc-low-rerun-2026-12-18T10-31-36` · `wave3-uq-rerun-2026-12-18T10-32-21`  
So BUG-LIST 03/12: **GIỐNG**.
