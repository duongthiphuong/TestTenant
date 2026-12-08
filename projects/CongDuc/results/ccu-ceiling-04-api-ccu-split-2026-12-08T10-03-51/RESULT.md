# CCU ceiling — 04-api-ccu-split

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 10 → +10 → max 100 · rounds=1

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 10 | 10/10 | 0.00% | 1065 |  | `ccu-pay-04-api-ccu-split-2026-12-08T10-02-37` |
| 20 | 20/20 | 0.00% | 640 | 690 | `ccu-pay-04-api-ccu-split-2026-12-08T10-02-45` |
| 30 | 30/30 | 0.00% | 648 | 742 | `ccu-pay-04-api-ccu-split-2026-12-08T10-02-51` |
| 40 | 40/40 | 0.00% | 740 | 828 | `ccu-pay-04-api-ccu-split-2026-12-08T10-02-58` |
| 50 | 50/50 | 0.00% | 819 | 1008 | `ccu-pay-04-api-ccu-split-2026-12-08T10-03-05` |
| 60 | 60/60 | 0.00% | 1782 | 1847 | `ccu-pay-04-api-ccu-split-2026-12-08T10-03-12` |
| 70 | 70/70 | 0.00% | 2456 | 2488 | `ccu-pay-04-api-ccu-split-2026-12-08T10-03-20` |
| 80 | 80/80 | 0.00% | 1356 | 1465 | `ccu-pay-04-api-ccu-split-2026-12-08T10-03-29` |
| 90 | 90/90 | 0.00% | 1216 | 1276 | `ccu-pay-04-api-ccu-split-2026-12-08T10-03-37` |
| 100 | 100/100 | 0.00% | 1303 | 1457 | `ccu-pay-04-api-ccu-split-2026-12-08T10-03-44` |

## Kết luận
OBSERVATION — tới VU=100 vẫn <1% (chưa gãy trong max=100)
