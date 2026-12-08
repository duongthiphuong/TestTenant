# CCU ceiling — 04-api-ccu-split

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 310 → +30 → max 600 · rounds=1

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 310 | 310/310 | 0.00% | 5292 | 5364 | `ccu-pay-04-api-ccu-split-2026-12-08T10-19-34` |
| 340 | 340/340 | 0.00% | 4377 | 4638 | `ccu-pay-04-api-ccu-split-2026-12-08T10-19-46` |
| 370 | 370/370 | 0.00% | 7349 | 7506 | `ccu-pay-04-api-ccu-split-2026-12-08T10-19-57` |
| 400 | 400/400 | 0.00% | 11894 | 12013 | `ccu-pay-04-api-ccu-split-2026-12-08T10-20-13` |
| 430 | 430/430 | 0.00% | 8062 | 8306 | `ccu-pay-04-api-ccu-split-2026-12-08T10-20-33` |
| 460 | 460/460 | 0.00% | 8461 | 8656 | `ccu-pay-04-api-ccu-split-2026-12-08T10-20-49` |
| 490 | 490/490 | 0.00% | 9257 | 9514 | `ccu-pay-04-api-ccu-split-2026-12-08T10-21-05` |
| 520 | 520/520 | 0.00% | 11020 | 11147 | `ccu-pay-04-api-ccu-split-2026-12-08T10-21-21` |
| 550 | 550/550 | 0.00% | 7826 | 8497 | `ccu-pay-04-api-ccu-split-2026-12-08T10-21-38` |
| 580 | 580/580 | 0.00% | 7611 | 7728 | `ccu-pay-04-api-ccu-split-2026-12-08T10-21-53` |

## Kết luận
OBSERVATION — tới VU=580 vẫn <1% (chưa gãy trong max=600)
