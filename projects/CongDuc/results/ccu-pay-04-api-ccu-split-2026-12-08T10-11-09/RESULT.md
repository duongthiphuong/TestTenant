# CCU CongDuc payment — 04-api-ccu-split · CCU split API: tạo HĐ/QR (bắt buộc ảnh) + vấn tin + báo có + verify Paid (Penny)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** smoke

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-08T10:11:09.542Z
- Thời lượng tường (ms): 6375
- VU / rounds: 3 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208101109-rdk9k9
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API · bắt buộc qrImageBase64

## Host generator (máy phát tải)
- CPU peak: 77.9% · avg: 71.7%
- CPU máy phát tải trong ngưỡng quan sát (≤80% peak).

## Browser / API
API-only — không mở browser / sandbox UI.

## Bậc VU=3 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=3 · ok(OK)=3 · errors=0 · errorRate=0.0%
- median=594ms · p90=n/a · p95=n/a (n<20 — không báo p95 (chỉ median + max)) · max=649ms
- byOutcome: `{"OK":3,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":3}`
- Tầng: L1=3/3 · L2=3/3 · L3=3/3
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
