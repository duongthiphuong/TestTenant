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
- Thời điểm: 2026-12-08T10:24:11.985Z
- Thời lượng tường (ms): 13878
- VU / rounds: 650 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208102411-nzklsm
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API · bắt buộc qrImageBase64

## Host generator (máy phát tải)
- CPU peak: 88.2% · avg: 73.3%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
API-only — không mở browser / sandbox UI.

## Spike VU=650 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=650 · ok(OK)=650 · errors=0 · errorRate=0.0%
- median=8344ms · p90=8445ms · p95=8473ms · max=8594ms
- byOutcome: `{"OK":650,"FAIL_SYSTEM":0,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":650}`
- Tầng: L1=650/650 · L2=650/650 · L3=650/650
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
