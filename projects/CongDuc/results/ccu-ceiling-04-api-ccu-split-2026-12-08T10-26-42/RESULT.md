# CCU ceiling — 04-api-ccu-split

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 650 → +50 → max 1000 · rounds=1

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 650 | 650/650 | 0.00% | 8344 | 8473 | `ccu-pay-04-api-ccu-split-2026-12-08T10-24-11` |
| 700 | 700/700 | 0.00% | 6937 | 7980 | `ccu-pay-04-api-ccu-split-2026-12-08T10-24-26` |
| 750 | 750/750 | 0.00% | 11611 | 12168 | `ccu-pay-04-api-ccu-split-2026-12-08T10-24-40` |
| 800 | 800/800 | 0.00% | 12243 | 13200 | `ccu-pay-04-api-ccu-split-2026-12-08T10-24-59` |
| 850 | 850/850 | 0.00% | 12041 | 12990 | `ccu-pay-04-api-ccu-split-2026-12-08T10-25-19` |
| 900 | 900/900 | 0.00% | 13662 | 14262 | `ccu-pay-04-api-ccu-split-2026-12-08T10-25-40` |
| 950 | 950/950 | 0.00% | 12682 | 13414 | `ccu-pay-04-api-ccu-split-2026-12-08T10-26-01` |
| 1000 | 1000/1000 | 0.00% | 13970 | 15063 | `ccu-pay-04-api-ccu-split-2026-12-08T10-26-21` |

## Kết luận
OBSERVATION — tới VU=1000 vẫn <1% (chưa gãy trong max=1000)
