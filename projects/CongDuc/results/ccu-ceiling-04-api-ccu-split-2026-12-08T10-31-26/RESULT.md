# CCU ceiling — 04-api-ccu-split

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 1100 → +100 → max 2000 · rounds=1

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 1100 | 1100/1100 | 0.00% | 13792 | 14476 | `ccu-pay-04-api-ccu-split-2026-12-08T10-27-57` |
| 1200 | 1200/1200 | 0.00% | 16075 | 17647 | `ccu-pay-04-api-ccu-split-2026-12-08T10-28-17` |
| 1300 | 1300/1300 | 0.00% | 16066 | 17367 | `ccu-pay-04-api-ccu-split-2026-12-08T10-28-41` |
| 1400 | 1400/1400 | 0.00% | 15990 | 16961 | `ccu-pay-04-api-ccu-split-2026-12-08T10-29-05` |
| 1500 | 1496/1500 | 0.27% | 19026 | 20394 | `ccu-pay-04-api-ccu-split-2026-12-08T10-29-29` |
| 1600 | 1600/1600 | 0.00% | 22112 | 22985 | `ccu-pay-04-api-ccu-split-2026-12-08T10-29-56` |
| 1700 | 1684/1700 | 0.94% | 22223 | 23242 | `ccu-pay-04-api-ccu-split-2026-12-08T10-30-25` |
| 1800 | 1768/1800 | 1.78% | 22173 | 24669 | `ccu-pay-04-api-ccu-split-2026-12-08T10-30-55` |

## Kết luận
OBSERVATION — trần quan sát: VU=1700 còn <1%; gãy tại VU=1800
