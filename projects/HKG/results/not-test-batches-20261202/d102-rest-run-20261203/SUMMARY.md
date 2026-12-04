# D-102 rest run 2026-12-03

- Bắt đầu: 2026-12-03T07:25:56.846Z
- Kết thúc: 2026-12-03T08:06:47.341Z
- Tổng đếm: **PASS 1 · FAIL 14 · BLOCKED 35** (50 case)
- Evidence: `full-tl-d102-2026-12-03T07-25-57` · `…T07-38-01` · `…T07-48-45` · `…T07-55-47` · `w2-tsp-rest-2026-12-03T08-06-15`

| Lô | Exit | PASS | FAIL | BLOCKED | s | Log |
|---|---:|---:|---:|---:|---:|---|
| B01 | 0 | 0 | 7 | 5 | 725 | results/not-test-batches-20261202/d102-rest-run-20261203/B01.log |
| B02 | 0 | 0 | 4 | 8 | 643 | results/not-test-batches-20261202/d102-rest-run-20261203/B02.log |
| B03 | 0 | 0 | 2 | 10 | 422 | results/not-test-batches-20261202/d102-rest-run-20261203/B03.log |
| B04 | 0 | 0 | 1 | 12 | 628 | results/not-test-batches-20261202/d102-rest-run-20261203/B04.log |
| B07 | 0 | 1 | 0 | 0 | 32 | results/not-test-batches-20261202/d102-rest-run-20261203/B07.log |

## Ghi chú nhanh

- **PASS:** `HKG_TSP_164` — mở form Thêm mới không hiện lỗi «Tiêu đề không được để trống» sớm.
- **FAIL chủ đạo:** không thấy select Người chuẩn bị / Người duyệt (D-102 UI); TLT_118/132 ho_tro/role không thấy file; TLT_124 tìm nhóm; TLT_134 thiếu lối thư viện; TLP_148 thiếu chọn nhóm; GCN_119 mặc định đích không phải «Tài liệu chung».
- **BLOCKED chủ đạo:** tab Nội dung timeout; select option thiếu; ENV (mobile / Đang diễn ra / phiên pre-22/10); TOOL (Lưu nháp UI, thêm nhóm không còn sau Lưu).
