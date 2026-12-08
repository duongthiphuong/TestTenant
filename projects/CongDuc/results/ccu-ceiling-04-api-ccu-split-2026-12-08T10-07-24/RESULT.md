# CCU ceiling — 04-api-ccu-split

**Nhãn:** OBSERVATION — không chấm SLA.
**Ngưỡng dừng:** errorRate ≥ 1.0%
**Bậc:** 110 → +20 → max 300 · rounds=1

| VU | ok/n | % lỗi | median | p95 | outDir |
|---:|---:|---:|---:|---:|---|
| 110 | 110/110 | 0.00% | 1629 | 1740 | `ccu-pay-04-api-ccu-split-2026-12-08T10-05-51` |
| 130 | 130/130 | 0.00% | 1858 | 1908 | `ccu-pay-04-api-ccu-split-2026-12-08T10-05-59` |
| 150 | 150/150 | 0.00% | 3355 | 3406 | `ccu-pay-04-api-ccu-split-2026-12-08T10-06-08` |
| 170 | 170/170 | 0.00% | 2266 | 2427 | `ccu-pay-04-api-ccu-split-2026-12-08T10-06-18` |
| 190 | 190/190 | 0.00% | 2351 | 2436 | `ccu-pay-04-api-ccu-split-2026-12-08T10-06-26` |
| 210 | 210/210 | 0.00% | 2596 | 2811 | `ccu-pay-04-api-ccu-split-2026-12-08T10-06-35` |
| 230 | 230/230 | 0.00% | 2848 | 3014 | `ccu-pay-04-api-ccu-split-2026-12-08T10-06-43` |
| 250 | 250/250 | 0.00% | 3677 | 3772 | `ccu-pay-04-api-ccu-split-2026-12-08T10-06-52` |
| 270 | 270/270 | 0.00% | 3336 | 3437 | `ccu-pay-04-api-ccu-split-2026-12-08T10-07-02` |
| 290 | 290/290 | 0.00% | 6569 | 6680 | `ccu-pay-04-api-ccu-split-2026-12-08T10-07-11` |

## Kết luận
OBSERVATION — tới VU=290 vẫn <1% (chưa gãy trong max=300)
