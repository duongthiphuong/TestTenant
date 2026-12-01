# CCU CongDuc payment — 01-qr-cong-duc · Tạo QR chuyển khoản (lập lệnh thu) — product-QC

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T10:08:25.391Z
- Thời lượng tường (ms): 29361
- VU / rounds: 3 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201100825-4ag3yw
- Scenario: 01-qr-cong-duc
- Label: OBSERVATION · tạo QR · không phải đã chuyển tiền

## Host generator (máy phát tải)
- CPU peak: 95.8% · avg: 72.6%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Bậc VU=3 · rounds=3

- Phương sai giữa rounds: medianVar=41476.333333333336 · errorRateVar=0
- n=9 · ok(OK)=9 · errors=0 · errorRate=0.0%
- median=363ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=10400ms
- byOutcome: `{"OK":9,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":9}`
- Ghi chú: POST /cong-duc-online/create; uniqueIntentCheck dup=0; sample=cd-a898605e2be445e0a9b51625d93814d0,cd-00f4e693d17d49eab66baf1ae33ecfcf,cd-faa7e1a027984c0ea8a152828cb37d54

## Cleanup / inventory
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa bill/QR — để hết hạn UI (~15 phút).",
  "createdCount": 9,
  "uniqueIntentIds": 9,
  "duplicateIntentIds": 0,
  "intentIds": [
    "cd-00f4e693d17d49eab66baf1ae33ecfcf",
    "cd-a898605e2be445e0a9b51625d93814d0",
    "cd-faa7e1a027984c0ea8a152828cb37d54",
    "cd-2319627ed6bf4fbda65227cfae6836f4",
    "cd-97f01e3b06044625a2eb13855a743d43",
    "cd-d6636fd967fc46658a230b98c59d89be",
    "cd-6f15e657ec904e41852c855a975aeab1",
    "cd-a423e20e78a2456dbb95a982a1e71306",
    "cd-86fd03c83acb4e9d9e27ece7066ac829"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
