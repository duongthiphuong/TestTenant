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
- Thời điểm: 2026-12-08T10:30:25.505Z
- Thời lượng tường (ms): 28986
- VU / rounds: 1700 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208103025-2c6ybh
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API · bắt buộc qrImageBase64

## Host generator (máy phát tải)
- CPU peak: 97% · avg: 82%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
API-only — không mở browser / sandbox UI.

## Spike VU=1700 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1700 · ok(OK)=1684 · errors=16 · errorRate=0.9%
- median=22223ms · p90=23064ms · p95=23242ms · max=23612ms
- byOutcome: `{"OK":1684,"FAIL_SYSTEM":0,"FAIL_ENV":16,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":16,"200":1684}`
- Tầng: L1=1684/1700 · L2=1684/1700 · L3=1684/1700
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169
- Lượt không-OK:
  - [FAIL_ENV] vu=1354 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1354-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1430 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1430-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1441 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1441-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1475 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1475-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1574 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1574-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1627 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1627-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1633 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1633-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1635 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1635-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1641 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1641-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1642 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1642-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1646 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1646-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1654 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1654-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1656 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1656-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1672 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1672-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1680 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1680-api1700 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1681 tx=QA-AUTOTEST-PAY-CCU-R20261208103025-2c6ybh-VU1681-api1700 intent=- cust=- · createInvoice network: fetch failed

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
