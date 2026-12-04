# CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** ramp

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-04T04:20:49.166Z
- Thời lượng tường (ms): 434647
- VU / rounds: 10,20,30,50,80 · rounds=2
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261204042049-bjdv0z
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→Pay (ceiling; bỏ chứng minh tiền vào)

## Host generator (máy phát tải)
- CPU peak: 99.6% · avg: 45.3%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Giới hạn 10/80 browser context (maxBrowserContexts=10) — độ trễ có thể gồm overhead UI + hàng đợi worker.

## Bậc VU=10 · rounds=2

- Phương sai giữa rounds: medianVar=23112.5 · errorRateVar=0.02000000000000001
- n=20 · ok(OK)=4 · errors=16 · errorRate=80.0%
- median=591ms · p90=5546ms · p95=5562ms · max=5733ms
- byOutcome: `{"OK":4,"FAIL_SYSTEM":16,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":16,"302":4}`
- Ghi chú: entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=9; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p10 intent=cd-24a6a4a6045545c299fde31b5bf12408 cust=9PNA002CGL040001970 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p10 intent=cd-5148260e216f4d8f90f83b14adf00815 cust=9PNA002CGL040001970 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p10 intent=cd-23b6045c428044be900b05946fa6a329 cust=9PNA002CGL040001982 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p10 intent=cd-c67cf6140a70495bae2c1f720897c5e4 cust=9PNA002CGL040001982 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p10 intent=cd-330d487351434b5abe8b95eb38a5d314 cust=9PNA002CGL040001982 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p10 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=20 · rounds=2

- Phương sai giữa rounds: medianVar=85284.5 · errorRateVar=0.0049999999999999975
- n=40 · ok(OK)=2 · errors=38 · errorRate=95.0%
- median=850ms · p90=6616ms · p95=6866ms · max=8889ms
- byOutcome: `{"OK":2,"FAIL_SYSTEM":31,"FAIL_ENV":0,"FAIL_TOOL":7,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":7,"200":31,"302":2}`
- Ghi chú: entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=10; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p20 intent=cd-8c5445e638834f34bc75a409f954b61f cust=9PNA002CGL040002002 · Pay không về Transactions với custCode
  - [FAIL_TOOL] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p20 intent=cd-d14fa8660d894503ad0e8709ed709c9c cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p20 intent=cd-717071c9df80435e883fdb70e6450f84 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p20 intent=cd-203ddf46558241e7b75a2fb12a357d9a cust=9PNA002CGL040002002 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p20 intent=cd-b2802bf5218b4cf3a69797eb573bfa73 cust=9PNA002CGL040002002 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU018-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p20 intent=cd-955299125c07420fa8d04d5771e4dfeb cust=9PNA002CGL040002015 · không thấy nút Thanh toán
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p20 intent=cd-1233ad7e0d68432cb4fd92d2809d5ff1 cust=9PNA002CGL040002015 · không thấy nút Thanh toán
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p20 intent=cd-b27d07dbb020421cad6eb38d4301f52b cust=9PNA002CGL040002015 · không thấy nút Thanh toán
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p20 intent=cd-cf73626d796f4019b88627649731965d cust=9PNA002CGL040002015 · không thấy nút Thanh toán
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p20 intent=cd-86ebb1f4960e4ef6a4aeba1fac351900 cust=9PNA002CGL040002015 · không thấy nút Thanh toán
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU018-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p20 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=30 · rounds=2

- Phương sai giữa rounds: medianVar=40898 · errorRateVar=0.0022222222222222214
- n=60 · ok(OK)=6 · errors=54 · errorRate=90.0%
- median=702ms · p90=5635ms · p95=5903ms · max=7988ms
- byOutcome: `{"OK":6,"FAIL_SYSTEM":50,"FAIL_ENV":0,"FAIL_TOOL":4,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":4,"200":50,"302":6}`
- Ghi chú: entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=8; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: Navigation to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70" is interrupted by another navigation to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p30 intent=cd-fe32b07aebb24746970045d855befdba cust=9PNA002CGL040002051 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p30 intent=cd-1b0fbdd80b4241a1aaf6d6e9c1a7bfc2 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p30 intent=cd-e471467a389f4c758d601f87e368932e cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU020-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU021-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU022-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU023-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU024-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU026-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU027-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU028-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU029-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU018-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU020-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU021-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU022-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU023-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU024-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU026-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU027-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU028-p30 intent=cd-dd892e6eec824a988db67f19457bfc9c cust=9PNA002CGL040002082 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU029-p30 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=50 · rounds=2

- Phương sai giữa rounds: medianVar=75660.5 · errorRateVar=0.00020000000000000036
- n=100 · ok(OK)=5 · errors=95 · errorRate=95.0%
- median=711ms · p90=7738ms · p95=8604ms · max=9435ms
- byOutcome: `{"OK":5,"FAIL_SYSTEM":76,"FAIL_ENV":0,"FAIL_TOOL":19,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":19,"200":76,"302":5}`
- Ghi chú: entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=7; autopay=false
- Lượt không-OK:
  - [FAIL_TOOL] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p50 intent=cd-f56d868d75a4426b96d47140b4954630 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p50 intent=cd-656d8f0fe00c49579b2cb80a8ab71b4d cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_TOOL] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p50 intent=cd-1b9fc69615984f5ea3e1e6a086762d6d cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_TOOL] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p50 intent=cd-a8b341d71f1d4e9097346e85e8e756d2 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: Navigation to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70" is interrupted by another navigation to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU020-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU021-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU022-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU023-p50 intent=cd-cc8c71027e3744bf9c3b1050edd4ab45 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p50 intent=cd-519d2499998c45d2aef2be5d4e29df49 cust=9PNA002CGL040002132 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU026-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU027-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU029-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: Execution context was destroyed, most likely because of a navigation
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU032-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU033-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU034-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU035-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU036-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU037-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU038-p50 intent=cd-0ff00791dfd541c0b5de879f1795717c cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU039-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU040-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU041-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU043-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU044-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU045-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU046-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU047-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU048-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU049-p50 intent=cd-afff26e2a9564f45a89518f614c885b4 cust=9PNA002CGL040002132 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p50 intent=cd-d2a7af92594e4aa196e5ce4e7575f436 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p50 intent=cd-aeb56c87f7f14af5b81a398d5b468ae8 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p50 intent=cd-5f14a4685c02418a87840b7fde94de0f cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU018-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU020-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU021-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: TypeError: Cannot read properties of null (reading 'innerText')
    at eval (eval at evaluate (:311:30), <anonymous>:2:32)
    at UtilityScript.evaluate (<anonymous>:313:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU024-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU026-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU027-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU028-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU029-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU030-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU031-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU032-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU033-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU034-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU035-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU036-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU037-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU039-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU040-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU041-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU042-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU043-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU044-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU045-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU046-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU047-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU048-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU049-p50 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=80 · rounds=2

- Phương sai giữa rounds: medianVar=85284.5 · errorRateVar=0.00007812500000000083
- n=160 · ok(OK)=3 · errors=157 · errorRate=98.1%
- median=781ms · p90=3605ms · p95=7363ms · max=35493ms
- byOutcome: `{"OK":3,"FAIL_SYSTEM":133,"FAIL_ENV":0,"FAIL_TOOL":24,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":24,"200":133,"302":3}`
- Ghi chú: entry=/tiep-nhan-cong-duc confirm-transfer; correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=7; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p80 intent=cd-ab0c0ba32d2a4beb8efb9e25fe809524 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p80 intent=cd-6439ec6645f04a579ca463219d6a5ac1 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p80 intent=cd-4abdc2e5b8a849cca3ecbfac7860f34d cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU013-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p80 intent=cd-aa83ee602073459ba9a860d3a2de177d cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU018-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: Execution context was destroyed, most likely because of a navigation
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU021-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU022-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU023-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: Execution context was destroyed, most likely because of a navigation
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU027-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU028-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU029-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU030-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: Execution context was destroyed, most likely because of a navigation
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU032-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU033-p80 intent=cd-c1f34c363fd241cfb3356950de3c23a0 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU035-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU036-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU037-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU038-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU039-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU041-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU042-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU043-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU044-p80 intent=cd-e242a4bb0748404785ae5ff6bf543808 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU045-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU046-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU047-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU048-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU049-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU050-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU051-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU052-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU053-p80 intent=cd-4a6c3b79fa1b4dd2ac096f1d0772c94a cust=9PNA002CGL040002262 · không thấy nút Thanh toán
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU054-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU055-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU056-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU057-p80 intent=cd-50834db203114331a161c17ee06e4bf0 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: Execution context was destroyed, most likely because of a navigation
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU059-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU060-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU061-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU062-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU063-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU064-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU065-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU066-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU067-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU068-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU070-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.evaluate: Execution context was destroyed, most likely because of a navigation
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU072-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU073-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU075-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU076-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU077-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU078-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU079-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU003-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU010-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU012-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#cust-code')

  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU018-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU019-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU021-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU022-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU023-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU024-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU026-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU027-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU028-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU029-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70
Call log:
  - navigating to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70", wa
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU031-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU032-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU033-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU034-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU035-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU036-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU037-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU039-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU040-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU041-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU042-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU043-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU044-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU045-p80 intent=cd-be059c206427429d9aa41c923bccf8dd cust=9PNA002CGL040002324 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU046-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU047-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU048-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU049-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU050-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU051-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU052-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU053-p80 intent=cd-b4f8f2290474467093ec9aacf5b31b6b cust=9PNA002CGL040002324 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU054-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU055-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU056-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU057-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU058-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU059-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU060-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU061-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU062-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU063-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU064-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU065-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU066-p80 intent=cd-6b9a0172e1944219b8d0380a1840299d cust=9PNA002CGL040002324 · Pay không về Transactions với custCode
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU067-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU068-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU069-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU070-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU071-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU072-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: Navigation to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70" is interrupted by another navigation to "https://vietinbank-simulator.qchub.vn/Pay?clientId=7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU074-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU075-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU076-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU077-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU078-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU079-p80 intent=- cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Quan sát knee (không phải SLA)
Quan sát: từ VU=10 → VU=20, median 591→850ms, errorRate 80.0%→95.0% (không gán PASS/FAIL).

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 41,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p10",
      "intentId": "cd-24a6a4a6045545c299fde31b5bf12408",
      "custCode": "9PNA002CGL040001970",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p10",
      "intentId": "cd-0d433e8c94d94d76adb8572f8ec00d72",
      "custCode": "9PNA002CGL040001970",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p10",
      "intentId": "cd-17ef48e3bca4469b9a9eed1e3fa9953b",
      "custCode": "9PNA002CGL040001970",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU005-p10",
      "intentId": "cd-5148260e216f4d8f90f83b14adf00815",
      "custCode": "9PNA002CGL040001970",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p10",
      "intentId": "cd-d10636fbce924c8990193d989a929679",
      "custCode": "9PNA002CGL040001970",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU006-p10",
      "intentId": "cd-330d487351434b5abe8b95eb38a5d314",
      "custCode": "9PNA002CGL040001982",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU004-p10",
      "intentId": "cd-c67cf6140a70495bae2c1f720897c5e4",
      "custCode": "9PNA002CGL040001982",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p10",
      "intentId": "cd-23b6045c428044be900b05946fa6a329",
      "custCode": "9PNA002CGL040001982",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p10",
      "intentId": "cd-65fd0b1b3495444dacdaccfd677955bf",
      "custCode": "9PNA002CGL040001982",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU015-p20",
      "intentId": "cd-b2802bf5218b4cf3a69797eb573bfa73",
      "custCode": "9PNA002CGL040002002",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p20",
      "intentId": "cd-203ddf46558241e7b75a2fb12a357d9a",
      "custCode": "9PNA002CGL040002002",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p20",
      "intentId": "cd-8c5445e638834f34bc75a409f954b61f",
      "custCode": "9PNA002CGL040002002",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p20",
      "intentId": "cd-c6e771211b244bcfa97221c3227113ef",
      "custCode": "9PNA002CGL040002002",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p20",
      "intentId": "cd-86bdebf5ceeb43388d1b8e14848aa61b",
      "custCode": "9PNA002CGL040002002",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p20",
      "intentId": "cd-cf73626d796f4019b88627649731965d",
      "custCode": "9PNA002CGL040002015",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU007-p20",
      "intentId": "cd-1233ad7e0d68432cb4fd92d2809d5ff1",
      "custCode": "9PNA002CGL040002015",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU016-p20",
      "intentId": "cd-86ebb1f4960e4ef6a4aeba1fac351900",
      "custCode": "9PNA002CGL040002015",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p20",
      "intentId": "cd-b27d07dbb020421cad6eb38d4301f52b",
      "custCode": "9PNA002CGL040002015",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU000-p20",
      "intentId": "cd-955299125c07420fa8d04d5771e4dfeb",
      "custCode": "9PNA002CGL040002015",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU008-p30",
      "intentId": "cd-e667fb607d76482ab92e3f64a529891c",
      "custCode": "9PNA002CGL040002051",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p30",
      "intentId": "cd-fe32b07aebb24746970045d855befdba",
      "custCode": "9PNA002CGL040002051",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU001-p30",
      "intentId": "cd-99886eac8fa74952a2a9c7f7aa8a6f40",
      "custCode": "9PNA002CGL040002051",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU002-p30",
      "intentId": "cd-5b716c68ea58450d9162f8311aec1649",
      "custCode": "9PNA002CGL040002082",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p30",
      "intentId": "cd-af1e6048124244d3a4675c3a1ca65162",
      "custCode": "9PNA002CGL040002082",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU028-p30",
      "intentId": "cd-dd892e6eec824a988db67f19457bfc9c",
      "custCode": "9PNA002CGL040002082",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU009-p30",
      "intentId": "cd-e445e6adbfa6451a8ab3834c09562a08",
      "custCode": "9PNA002CGL040002082",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU014-p30",
      "intentId": "cd-0783a6cd94a641af9c8130bee3ba0c41",
      "custCode": "9PNA002CGL040002082",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU049-p50",
      "intentId": "cd-afff26e2a9564f45a89518f614c885b4",
      "custCode": "9PNA002CGL040002132",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU017-p50",
      "intentId": "cd-9f6ae3f1eb9b41be885f20a3f3c76ccb",
      "custCode": "9PNA002CGL040002132",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU025-p50",
      "intentId": "cd-519d2499998c45d2aef2be5d4e29df49",
      "custCode": "9PNA002CGL040002132",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU042-p50",
      "intentId": "cd-fe933713ea324323939ca4227c5c11cd",
      "custCode": "9PNA002CGL040002132",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU038-p50",
      "intentId": "cd-1a6f9689324d45d8b4857ea3f6242d74",
      "custCode": "9PNA002CGL040002174",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU022-p50",
      "intentId": "cd-d5f4ae58c3ca49be9a45ae941a30ade6",
      "custCode": "9PNA002CGL040002174",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU011-p50",
      "intentId": "cd-34e3c74dafc44588b84432d4c131837b",
      "custCode": "9PNA002CGL040002174",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU069-p80",
      "intentId": "cd-3e69f97172524b36a1ee598154130e98",
      "custCode": "9PNA002CGL040002262",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU053-p80",
      "intentId": "cd-4a6c3b79fa1b4dd2ac096f1d0772c94a",
      "custCode": "9PNA002CGL040002262",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU040-p80",
      "intentId": "cd-ad42e08b9a9449d1bcbe5d627301a3a1",
      "custCode": "9PNA002CGL040002262",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU066-p80",
      "intentId": "cd-6b9a0172e1944219b8d0380a1840299d",
      "custCode": "9PNA002CGL040002324",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU045-p80",
      "intentId": "cd-be059c206427429d9aa41c923bccf8dd",
      "custCode": "9PNA002CGL040002324",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU053-p80",
      "intentId": "cd-b4f8f2290474467093ec9aacf5b31b6b",
      "custCode": "9PNA002CGL040002324",
      "phase": "pay"
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261204042049-bjdv0z-VU038-p80",
      "intentId": "cd-dd28fb3d2fb7403b8ecb6491987bca0d",
      "custCode": "9PNA002CGL040002324",
      "outcome": "OK",
      "settleSkipped": true
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client mặc định.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
