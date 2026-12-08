# CCU CongDuc payment — 04-api-ccu-split · CCU split API: tạo HĐ/QR + vấn tin + báo có + verify Paid (Penny)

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
- Thời điểm: 2026-12-08T10:03:29.220Z
- Thời lượng tường (ms): 6867
- VU / rounds: 80 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208100329-tkh9xr
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API (không simulator UI)

## Host generator (máy phát tải)
- CPU peak: 94.4% · avg: 86.9%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
API-only — không mở browser / sandbox UI.

## Spike VU=80 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=80 · ok(OK)=80 · errors=0 · errorRate=0.0%
- median=1356ms · p90=1386ms · p95=1465ms · max=1475ms
- byOutcome: `{"OK":80,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":80}`
- Tầng: L1=80/80 · L2=80/80 · L3=80/80
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
