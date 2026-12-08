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
- Thời điểm: 2026-12-08T10:30:55.181Z
- Thời lượng tường (ms): 30716
- VU / rounds: 1800 · rounds=1
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261208103055-tw1kxb
- Scenario: 04-api-ccu-split
- Label: OBSERVATION · Penny API · bắt buộc qrImageBase64

## Host generator (máy phát tải)
- CPU peak: 95.4% · avg: 80.5%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
API-only — không mở browser / sandbox UI.

## Spike VU=1800 · rounds=1

- Phương sai giữa rounds: medianVar=null · errorRateVar=null
- n=1800 · ok(OK)=1768 · errors=32 · errorRate=1.8%
- median=22173ms · p90=24423ms · p95=24669ms · max=25174ms
- byOutcome: `{"OK":1768,"FAIL_SYSTEM":0,"FAIL_ENV":32,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":32,"200":1768}`
- Tầng: L1=1768/1800 · L2=1768/1800 · L3=1768/1800
- Ghi chú: Penny API · client=congduc · tenant=congduc_qc · provider=9169
- Lượt không-OK:
  - [FAIL_ENV] vu=1095 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1095-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1141 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1141-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1167 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1167-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1168 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1168-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1170 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1170-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1172 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1172-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1178 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1178-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1180 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1180-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1186 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1186-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1197 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1197-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1198 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1198-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1213 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1213-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1233 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1233-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1302 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1302-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1338 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1338-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1359 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1359-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1388 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1388-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1402 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1402-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1409 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1409-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1433 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1433-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1464 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1464-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1491 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1491-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1494 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1494-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1500 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1500-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1501 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1501-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1505 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1505-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1506 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1506-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1509 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1509-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1516 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1516-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1518 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1518-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1524 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1524-api1800 intent=- cust=- · createInvoice network: fetch failed
  - [FAIL_ENV] vu=1531 tx=QA-AUTOTEST-PAY-CCU-R20261208103055-tw1kxb-VU1531-api1800 intent=- cust=- · createInvoice network: fetch failed

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
