# CCU CongDuc payment — 03-qr-roi-thanh-toan · Tạo QR rồi thanh toán đúng bill (correlate custCode/intentId)

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** ramp

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T11:06:58.662Z
- Thời lượng tường (ms): 706506
- VU / rounds: 10,20,30,50,80 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201110658-z6zjri
- Scenario: 03-qr-roi-thanh-toan
- Label: OBSERVATION · QR→Pay (ceiling; bỏ chứng minh tiền vào)

## Host generator (máy phát tải)
- CPU peak: 100% · avg: 96%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Browser / API
Giới hạn 10/80 browser context (maxBrowserContexts=10) — độ trễ có thể gồm overhead UI + hàng đợi worker.

## Bậc VU=10 · rounds=3

- Phương sai giữa rounds: medianVar=2074154.3333333335 · errorRateVar=0
- n=30 · ok(OK)=15 · errors=15 · errorRate=50.0%
- median=18515ms · p90=24382ms · p95=32292ms · max=32310ms
- byOutcome: `{"OK":15,"FAIL_SYSTEM":2,"FAIL_ENV":0,"FAIL_TOOL":13,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"0":13,"302":15,"502":2}`
- Ghi chú: correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=15; autopay=false
- Lượt không-OK:
  - [FAIL_TOOL] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p10 intent=cd-585a17ad99b6418b82927a9af8b40250 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_TOOL] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p10 intent=cd-5594eb3ef09446c784e407b02ff5665b cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p10 intent=cd-83bc84663a98418392c9c0805ac839c7 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p10 intent=cd-b08203841d574ebfa760618fd8ead5a8 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p10 intent=cd-19075245a5c14a5e9f862d0b61fdbadf cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p10 intent=cd-bc437c1028474ccd863c0eef2a7ce367 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p10 intent=cd-0c784b22dbdc400681b46b97d0f14542 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p10 intent=cd-991a5673ab7746fa9894fb413c84d224 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p10 intent=cd-7e45fdc25f1e42bbb3c1bc294b08fe6a cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p10 intent=cd-15fdaf99c2d24229b91fb9fbe51630bd cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p10 intent=cd-87cc2bbab8474bfabebd44ca877b8c80 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p10 intent=cd-558522c208c04d7187f7b2f88debb5a0 cust=- · Không resolve được custCode theo donorName/txId (cấm fallback amount)
  - [FAIL_TOOL] vu=undefined tx=- intent=- cust=- · page.goto: net::ERR_ABORTED at https://vietinbank-simulator.ddns.me/Pay?clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af
Call log:
  - navigating to "https://vietinbank-simulator.ddns.me/Pay?clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af", wait

## Bậc VU=20 · rounds=3

- Phương sai giữa rounds: medianVar=11642725 · errorRateVar=0
- n=60 · ok(OK)=0 · errors=60 · errorRate=100.0%
- median=20206ms · p90=26265ms · p95=26491ms · max=26596ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":60,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":60}`
- Ghi chú: correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=0; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p20 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=30 · rounds=3

- Phương sai giữa rounds: medianVar=806668 · errorRateVar=0
- n=90 · ok(OK)=0 · errors=90 · errorRate=100.0%
- median=20457ms · p90=22081ms · p95=22321ms · max=22459ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":90,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":90}`
- Ghi chú: correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=0; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p30 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=50 · rounds=3

- Phương sai giữa rounds: medianVar=273842.3333333333 · errorRateVar=0
- n=150 · ok(OK)=0 · errors=150 · errorRate=100.0%
- median=20592ms · p90=21798ms · p95=22073ms · max=22321ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":150,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":150}`
- Ghi chú: correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=0; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU030-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU031-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU032-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU033-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU034-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU035-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU036-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU037-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU038-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU039-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU040-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU041-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU042-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU043-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU044-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU045-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU046-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU047-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU048-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU049-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU030-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU031-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU032-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU033-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU034-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU035-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU036-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU037-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU038-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU039-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU040-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU041-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU042-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU043-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU044-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU045-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU046-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU047-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU048-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU049-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU030-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU031-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU032-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU033-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU034-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU035-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU036-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU037-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU038-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU039-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU040-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU041-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU042-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU043-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU044-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU045-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU046-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU047-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU048-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU049-p50 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=80 · rounds=3

- Phương sai giữa rounds: medianVar=691692.3333333334 · errorRateVar=0
- n=240 · ok(OK)=0 · errors=240 · errorRate=100.0%
- median=20430ms · p90=22422ms · p95=22846ms · max=23297ms
- byOutcome: `{"OK":0,"FAIL_SYSTEM":240,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":240}`
- Ghi chú: correlate=custCode via donorName; ceilingMode=payOnly (skip Penny/L3); payOk=0; autopay=false
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU030-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU031-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU032-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU033-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU034-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU035-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU036-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU037-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU038-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU039-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU040-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU041-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU042-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU043-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU044-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU045-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU046-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU047-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU048-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU049-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU050-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU051-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU052-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU053-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU054-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU055-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU056-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU057-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU058-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU059-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU060-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU061-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU062-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU063-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU064-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU065-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU066-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU067-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU068-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU069-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU070-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU071-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU072-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU073-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU074-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU075-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU076-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU077-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU078-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU079-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU030-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU031-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU032-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU033-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU034-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU035-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU036-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU037-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU038-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU039-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU040-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU041-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU042-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU043-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU044-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU045-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU046-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU047-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU048-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU049-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU050-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU051-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU052-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU053-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU054-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU055-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU056-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU057-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU058-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU059-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU060-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU061-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU062-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU063-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU064-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU065-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU066-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU067-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU068-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU069-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU070-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU071-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU072-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU073-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU074-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU075-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU076-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU077-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU078-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU079-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU008-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU010-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU011-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU012-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU013-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU014-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU015-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU016-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU017-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU018-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU019-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU020-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU021-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU022-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU023-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU024-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU025-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU026-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU027-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU028-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU029-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU030-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU031-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU032-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU033-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU034-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU035-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU036-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU037-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU038-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU039-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU040-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU041-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU042-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU043-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU044-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU045-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU046-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU047-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU048-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU049-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU050-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU051-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU052-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU053-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU054-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU055-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU056-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU057-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU058-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU059-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU060-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU061-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU062-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU063-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU064-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU065-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU066-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU067-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU068-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU069-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU070-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU071-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU072-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU073-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU074-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU075-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU076-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU077-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU078-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU079-p80 intent=- cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Quan sát knee (không phải SLA)
Quan sát: từ VU=10 → VU=20, median 18515→20206ms, errorRate 50.0%→100.0% (không gán PASS/FAIL).

## Cleanup / inventory
```json
{
  "mode": "sandbox-ledger+qr-expire",
  "createdCount": 15,
  "inventory": [
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p10",
      "intentId": "cd-719fa5b1ada74685929cb6ddd488d499",
      "custCode": "9PNA002CGL010000762",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p10",
      "intentId": "cd-24f8f07746c0403ea1b345980cf6f5fc",
      "custCode": "9PNA002CGL010000761",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p10",
      "intentId": "cd-f1013b8218594aeaa076dc10f421e1c8",
      "custCode": "9PNA002CGL010000759",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p10",
      "intentId": "cd-f6be0be89abc4afca51511b5ca5c13a5",
      "custCode": "9PNA002CGL010000758",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU004-p10",
      "intentId": "cd-c690d431eaaf4870aebf4c2ed72d10ad",
      "custCode": "9PNA002CGL010000756",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p10",
      "intentId": "cd-dbdf741c00624f368698052607d8d415",
      "custCode": "9PNA002CGL010000772",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU000-p10",
      "intentId": "cd-d1da1091b58b4aa39ef4796d166e5b60",
      "custCode": "9PNA002CGL010000771",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p10",
      "intentId": "cd-2ae7c1535d884116a4af5e81246d35a4",
      "custCode": "9PNA002CGL010000770",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU009-p10",
      "intentId": "cd-f0b664e8bc79492fbdddd53cf23715af",
      "custCode": "9PNA002CGL010000769",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU002-p10",
      "intentId": "cd-23af53aa1bde40159ebb052dc5966840",
      "custCode": "9PNA002CGL010000768",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU005-p10",
      "intentId": "cd-015f8794e9a541c4a71d69b3d1e898c3",
      "custCode": "9PNA002CGL010000782",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU003-p10",
      "intentId": "cd-e94da90c52df43e2b9192332162b159a",
      "custCode": "9PNA002CGL010000780",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU001-p10",
      "intentId": "cd-60246f43f77d4f70bf9119cd86fc074c",
      "custCode": "9PNA002CGL010000779",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU007-p10",
      "intentId": "cd-5d87d727a6964b59873d434457a0b364",
      "custCode": "9PNA002CGL010000781",
      "outcome": "OK",
      "settleSkipped": true
    },
    {
      "txId": "QA-AUTOTEST-PAY-CCU-R20261201110658-z6zjri-VU006-p10",
      "intentId": "cd-bafb9c1aa77b4a73a467f1024dabc0f1",
      "custCode": "9PNA002CGL010000778",
      "outcome": "OK",
      "settleSkipped": true
    }
  ],
  "howToClean": "QR hết hạn ~15 phút; Transactions giữ trên sandbox theo client Công Đức QC.",
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
