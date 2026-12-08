# CCU CongDuc payment — 04-api-ccu-split · CCU split API: tạo HĐ/QR (bắt buộc ảnh) + vấn tin + báo có + verify Paid (Penny)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** spike (1-shot đồng thời) — **không** gọi là CCU giữ tải.

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Sandbox clientId: 7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-08T10:29:29.339Z
- Thời lượng tường (ms): 26060
- VU / rounds: 1500 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208102929-6wrvfz
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API · bắt buộc qrImageBase64

## Host generator (máy phát tải)
- CPU peak: 93.6% · avg: 79.4%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
API-only — không mở browser / sandbox UI.

## Spike VU=1500 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1500 · ok(OK)=1496 · errors=4 · errorRate=0.3%
- median=19026ms · p90=20255ms · p95=20394ms · max=20749ms
- byOutcome: `{"OK":1496,"FAIL_SYSTEM":0,"FAIL_ENV":4,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":4,"200":1496}`
- Tầng: L1=1496/1500 · L2=1496/1500 · L3=1496/1500
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169
- Lượt không-OK:
  - [FAIL_ENV] vu=1453 tx=QA-AUTOTEST-PAY-CCU-R20261208102929-6wrvfz-VU1453-api1500 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1493 tx=QA-AUTOTEST-PAY-CCU-R20261208102929-6wrvfz-VU1493-api1500 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1497 tx=QA-AUTOTEST-PAY-CCU-R20261208102929-6wrvfz-VU1497-api1500 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1498 tx=QA-AUTOTEST-PAY-CCU-R20261208102929-6wrvfz-VU1498-api1500 intent=- cust=- · createInvoice network: fetch failed

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
