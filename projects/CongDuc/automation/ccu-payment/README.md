# CongDuc CCU payment — product-QC (v3 · bàn tiếp nhận)

Target: `https://congduc-qc.qchub.vn` (`env: product-qc`, **không** prod).  
Entry: **`/tiep-nhan-cong-duc`** → `POST /tiep-nhan-cong-duc/confirm-transfer` (QR Transfer).  
Sandbox: `https://vietinbank-simulator.qchub.vn` — **client mặc định** (preflight discover + assert).  
Penny API (scenario 04): `https://penny.qchub.vn` — OAuth + RSA, **không** phụ thuộc simulator UI. Flow: `Docs/kiosk_simulator/FLOW-CCU-SPLIT.md`.

**Nhãn:** mọi kết quả **OBSERVATION** — không SLA / không PASS-FAIL tải.  
Prefix: `QA-AUTOTEST-PAY-CCU`. Credential chỉ trong `account.md` / `.local/penny-api/` (gitignore).

## Kịch bản

| ID | Nghiệp vụ |
|---|---|
| `01-qr-cong-duc` | Tạo QR qua bàn tiếp nhận (`confirm-transfer`) |
| `02-ck-truc-tiep` | CK thẳng STK — tầng L1/L2/L3 |
| `02b-ck-unmatched` | CK thẳng cố ý không khớp → Unmatched |
| `03-qr-roi-thanh-toan` | QR rồi thanh toán — **mặc định auto-pay BẬT**; Pay tay chỉ với `--no-autopay` |
| `03b-double-pay` | Pay 2 lần cùng bill (VU thấp); assert Transactions đúng 1 dòng/`custCode` |
| `04-api-ccu-split` | CCU qua Penny API: OAuth → tạo HĐ → vấn tin RSA → báo có → Paid |
| `smoke-functional-tiep-nhan` | Smoke chức năng A1–A4 (auto-pay bật/tắt + restore) |

## Profiles (`--profile`)

| Profile | Ý nghĩa |
|---|---|
| `smoke` | VU nhỏ (mặc định 3), hold ngắn |
| `ramp` | Bậc 10/20/30/50/80, hold mặc định 180s |
| `spike` | 1-shot đồng thời — **ghi rõ spike**, không gọi là CCU giữ tải |
| `soak` | Giữ VU + thời lượng (`--soak-minutes`), có think-time |

Tham số: `--rounds` · `--vus` · `--hold-seconds` · `--settle-timeout` · `--poll-interval` · `--no-autopay` (03, tắt auto) · `--think-time` · `--soak-minutes` · `--skip-window-gate`.

## Outcome

`OK` · `FAIL_SYSTEM` · `FAIL_ENV` · `FAIL_TOOL` · `TIMEOUT` · `UNVERIFIED` · `PAY_OK_UNSETTLED`  
Thống kê: n, ok, error rate, median, p90, p95 (**chỉ khi n≥20**), max, throughput. CPU máy phát tải cảnh báo nếu peak >80%.

## Lệnh

```powershell
cd projects/CongDuc/automation/ccu-payment
node selftest.cjs
node selftest.cjs --live --skip-window-gate
node scenarios/smoke-functional-tiep-nhan.js
node run.cjs --scenario 01-qr-cong-duc --run --profile smoke --vus 3 --rounds 3
node run.cjs --scenario 01-qr-cong-duc --run --profile ramp
node run.cjs --scenario 03-qr-roi-thanh-toan --run --profile smoke --vus 3 --rounds 3
node run.cjs --scenario 04-api-ccu-split --run --profile smoke --vus 1 --rounds 1
```

Kết quả: `projects/CongDuc/results/ccu-pay-<scenario>-<stamp>/RESULT.md`.  
Template: `projects/CongDuc/results/REPORT-TEMPLATE-CCU-PAY.md`.

**Auto-pay:** snapshot trước / restore sau (D-05). Pay thủ công → tắt; happy auto → bật có chủ đích.

**04 API:** copy `penny-api.secrets.example.json` → `../../.local/penny-api/secrets.json`, đặt `keys/*.pem`, điền `providerId`/`merchantId`/`productId` (Q-CONGDUC-25). Scenario này bỏ preflight sandbox UI.
