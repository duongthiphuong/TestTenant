# CongDuc CCU payment — product-QC (v2)

Target: `https://congduc-qc.qchub.vn` (`env: product-qc`, **không** prod).  
Sandbox: `https://vietinbank-simulator.ddns.me` — Client **Công Đức QC** (preflight bắt buộc).

**Nhãn:** mọi kết quả **OBSERVATION** — không SLA / không PASS-FAIL tải.  
Prefix: `QA-AUTOTEST-PAY-CCU`. Credential chỉ trong `account.md` (gitignore).

## Kịch bản

| ID | Nghiệp vụ |
|---|---|
| `01-qr-cong-duc` | Tạo QR (lập lệnh thu) |
| `02-ck-truc-tiep` | CK thẳng STK — tầng L1/L2/L3 |
| `02b-ck-unmatched` | CK thẳng cố ý không khớp → Unmatched |
| `03-qr-roi-thanh-toan` | QR rồi Pay đúng bill (`custCode`/`intentId`, **không** khớp amount) |
| `03b-double-pay` | Pay 2 lần cùng bill (VU thấp, tách ramp) |

## Profiles (`--profile`)

| Profile | Ý nghĩa |
|---|---|
| `smoke` | VU nhỏ (mặc định 3), hold ngắn |
| `ramp` | Bậc 10/20/30/50/80, hold mặc định 180s |
| `spike` | 1-shot đồng thời — **ghi rõ spike**, không gọi là CCU giữ tải |
| `soak` | Giữ VU + thời lượng (`--soak-minutes`), có think-time |

Tham số: `--rounds` (mặc định 3) · `--vus` · `--hold-seconds` · `--settle-timeout` · `--poll-interval` · `--autopay` (03) · `--think-time` · `--soak-minutes`.

## Outcome

`OK` · `FAIL_SYSTEM` · `FAIL_ENV` · `FAIL_TOOL` · `TIMEOUT` · `UNVERIFIED` · `PAY_OK_UNSETTLED`  
Thống kê: n, ok, error rate, median, p90, p95 (**chỉ khi n≥20**), max, throughput. CPU máy phát tải cảnh báo nếu peak >80%.

## Lệnh

```powershell
cd projects/CongDuc/automation/ccu-payment
node selftest.cjs
node selftest.cjs --live
node run.cjs --scenario 01-qr-cong-duc --run --profile smoke --vus 3 --rounds 3
node run.cjs --scenario 02-ck-truc-tiep --run --profile smoke --vus 3 --rounds 3
node run.cjs --scenario 02b-ck-unmatched --run --profile smoke --vus 3 --rounds 3
node run.cjs --scenario 03-qr-roi-thanh-toan --run --profile smoke --vus 3 --rounds 3
```

Kết quả: `projects/CongDuc/results/ccu-pay-<scenario>-<stamp>/RESULT.md`.  
Template: `projects/CongDuc/results/REPORT-TEMPLATE-CCU-PAY.md`.
