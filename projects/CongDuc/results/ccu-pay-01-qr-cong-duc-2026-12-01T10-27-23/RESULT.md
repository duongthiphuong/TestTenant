# CCU CongDuc payment — 01-qr-cong-duc · Tạo QR chuyển khoản (lập lệnh thu) — product-QC

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** ramp

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-01T10:27:24.003Z
- Thời lượng tường (ms): 782273
- VU / rounds: 10,20,30,50,80 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261201102723-j47pb3
- Scenario: 01-qr-cong-duc
- Label: OBSERVATION · tạo QR · không phải đã chuyển tiền

## Host generator (máy phát tải)
- CPU peak: 100% · avg: 94.7%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Bậc VU=10 · rounds=3

- Phương sai giữa rounds: medianVar=1270460.3333333335 · errorRateVar=0.003333333333333332
- n=30 · ok(OK)=23 · errors=7 · errorRate=23.3%
- median=2439ms · p90=30354ms · p95=32067ms · max=32083ms
- byOutcome: `{"OK":23,"FAIL_SYSTEM":7,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":24,"502":6}`
- Ghi chú: POST /cong-duc-online/create; uniqueIntentCheck dup=0; sample=cd-0ff4ac57322e482481cf3f7eae9bcea5,cd-b84c30c232d24f338696649af870b2a4,cd-ba00d405fa204092b308c989686230bc
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU000-r10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU001-r10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU007-r10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU007-r10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU008-r10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU005-r10 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU007-r10 intent=cd-da2b8edf3c7f45e5937ad4b9809ff279 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=20 · rounds=3

- Phương sai giữa rounds: medianVar=14776.333333333332 · errorRateVar=0.010833333333333334
- n=60 · ok(OK)=50 · errors=10 · errorRate=16.7%
- median=770ms · p90=20566ms · p95=30219ms · max=30418ms
- byOutcome: `{"OK":50,"FAIL_SYSTEM":10,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":55,"502":5}`
- Ghi chú: POST /cong-duc-online/create; uniqueIntentCheck dup=0; sample=cd-bb8232b2fb474b6da6086eac42568501,cd-7c6f032e06c0408d99bd7f7f0cef9b88,cd-d5b813ad7c9b425ba086bce9185b0702
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU018-r20 intent=cd-4c53af3691ae49c88c9ab389fd5118fa cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU008-r20 intent=cd-a01442f8938f477c8707f8e3c17925d3 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU011-r20 intent=cd-2cae8f3fbe3f4d559d3453eb2ec7fc42 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU015-r20 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU016-r20 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU018-r20 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU000-r20 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU012-r20 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU017-r20 intent=cd-98f7052ce293444f9f94ca81b83ecb39 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU018-r20 intent=cd-5232be4321494c07a69edc52776a7cb4 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=30 · rounds=3

- Phương sai giữa rounds: medianVar=1861.3333333333333 · errorRateVar=0.01592592592592593
- n=90 · ok(OK)=67 · errors=23 · errorRate=25.6%
- median=958ms · p90=30293ms · p95=30783ms · max=30787ms
- byOutcome: `{"OK":67,"FAIL_SYSTEM":23,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":72,"502":18}`
- Ghi chú: POST /cong-duc-online/create; uniqueIntentCheck dup=0; sample=cd-c77beefa79ee4c89b0ca943ba3fd7374,cd-2d7494e31d3d49e3bcbdb872d0b7c576,cd-386ef592e33241979fe107170eac473b
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU001-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU012-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU016-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU018-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU021-r30 intent=cd-a6f96e11f46d46f9a15f8a728719988d cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU024-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU002-r30 intent=cd-6ff3ba68e7e44828a69bc9c939e908de cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU003-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU006-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU008-r30 intent=cd-c53c773d147e4805be85f007b73ee3c9 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU009-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU010-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU012-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU014-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU015-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU019-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU020-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU028-r30 intent=cd-f3312446634a4da7a31d9e533fd24e46 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU001-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU003-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU004-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU017-r30 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU022-r30 intent=cd-98ba179a477e47b6b7f4308a98d777e2 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=50 · rounds=3

- Phương sai giữa rounds: medianVar=26544600.333333332 · errorRateVar=0.002800000000000001
- n=150 · ok(OK)=129 · errors=21 · errorRate=14.0%
- median=1505ms · p90=20437ms · p95=30263ms · max=30649ms
- byOutcome: `{"OK":129,"FAIL_SYSTEM":21,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":136,"502":14}`
- Ghi chú: POST /cong-duc-online/create; uniqueIntentCheck dup=0; sample=cd-556753e7bd1d4f2d92b8b19283b5f53d,cd-d22ae5b04f744d76b116909a2dacfe84,cd-f6f6a9fbaa8d438588945577b9d445eb
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU012-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU022-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU023-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU035-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU048-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU004-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU015-r50 intent=cd-4cbcc922e5054dfcac8a4a27d59b6b3d cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU017-r50 intent=cd-6cfa7ca15cc742a18841e151d9e26031 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU030-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU034-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU035-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU037-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU038-r50 intent=cd-7fb1953290ac4501b384beea7c8f7ac9 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU040-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU049-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU001-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU015-r50 intent=cd-1b08429ee44e42029ff2d285489b60f0 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU025-r50 intent=cd-9fb004a04cd045debc5509d8d77fb91e cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU026-r50 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU041-r50 intent=cd-ffccfe6be63e44f78ceb934ddeedd2ea cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU042-r50 intent=cd-81ab581652cf4fcfaa87f2ddcea1bac7 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Bậc VU=80 · rounds=3

- Phương sai giữa rounds: medianVar=17249936.333333332 · errorRateVar=0.01703125
- n=240 · ok(OK)=180 · errors=60 · errorRate=25.0%
- median=3852ms · p90=30455ms · p95=31965ms · max=32213ms
- byOutcome: `{"OK":180,"FAIL_SYSTEM":60,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":197,"502":43}`
- Ghi chú: POST /cong-duc-online/create; uniqueIntentCheck dup=0; sample=cd-b9d7bf00bcc147fabaf58e17342d29a9,cd-1b8d50a115094ec1997267f06bff0915,cd-25e27ed3e0934480a40e7e13b8c4c312
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU002-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU026-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU028-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU034-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU036-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU040-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU042-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU048-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU055-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU056-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU058-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU062-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU064-r80 intent=cd-6aba37c293b04467a2ea6709fb89103c cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU065-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU078-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU003-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU004-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU006-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU007-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU008-r80 intent=cd-86f65a29698744b5b1243fabc2faad84 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU010-r80 intent=cd-a0cc596aa2264c88b46eab684bb2c8b0 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU011-r80 intent=cd-6b80222972414ba9a18d89b4c4c2352e cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU015-r80 intent=cd-6f774092281e4338b631446d0db75b87 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU016-r80 intent=cd-2928aaa3d8164125b14412c426113b8f cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU017-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU018-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU021-r80 intent=cd-18cb109e3c0b482399b1793633a301a4 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU022-r80 intent=cd-57b6430b91eb4f299472d2342fbead2a cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU023-r80 intent=cd-436dd1e8dd9d4e04943b50661f9fc0ac cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU031-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU034-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU039-r80 intent=cd-4acfea4606e24a0194e7de15bd05d67d cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU041-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU045-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU046-r80 intent=cd-18d9b66de1834a3881bd3e9e129eef21 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU049-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU052-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU053-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU059-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU061-r80 intent=cd-d1cd43f4402140bb95426f7125266de4 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU064-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU068-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU069-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU072-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU074-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU077-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU078-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU000-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU007-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU026-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU033-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU041-r80 intent=cd-8b9b9dcf432f4c49b994d82f9baf09d7 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU043-r80 intent=cd-acaf969a0e1a4d388e2be9d0e180a29f cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU046-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU049-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU066-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU069-r80 intent=cd-a4bbbc10035446eb9d08f5397c1ebe9d cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU073-r80 intent=cd-b2609a55bf1b4686835d703cc483d1e0 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU078-r80 intent=- cust=- · create invalid: status=502 intent=false bill=false qr=false expire=false amountOk=false
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261201102723-j47pb3-VU079-r80 intent=cd-740f4e46efac4f89b147ff74bb602f18 cust=- · create invalid: status=200 intent=true bill=true qr=false expire=true amountOk=true

## Quan sát knee (không phải SLA)
Quan sát: từ VU=20 → VU=30, median 770→958ms, errorRate 16.7%→25.6% (không gán PASS/FAIL). Quan sát: từ VU=30 → VU=50, median 958→1505ms, errorRate 25.6%→14.0% (không gán PASS/FAIL). Quan sát: từ VU=50 → VU=80, median 1505→3852ms, errorRate 14.0%→25.0% (không gán PASS/FAIL).

## Cleanup / inventory
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa bill/QR — để hết hạn UI (~15 phút).",
  "createdCount": 484,
  "uniqueIntentIds": 484,
  "duplicateIntentIds": 0,
  "intentIds": [
    "cd-4b4464072d6a4fb89f504a9803aeee03",
    "cd-ba00d405fa204092b308c989686230bc",
    "cd-9957ee4631c547a991c3319864baaaa9",
    "cd-0ff4ac57322e482481cf3f7eae9bcea5",
    "cd-05bb18ffb6d748a0bea28ca20bf1a601",
    "cd-03a5331f6a114c6f87ec18854fc3e41d",
    "cd-b84c30c232d24f338696649af870b2a4",
    "cd-59a5c225a3044966a7d174693d4f00e3",
    "cd-caa0cc7a4a9841088c6597d85d23830b",
    "cd-6535814acf4047d396adb3633d76a46e",
    "cd-6ee1256fe200403bbd706caf81f7253e",
    "cd-e7bb07b4547645c082de389cbc67f31f",
    "cd-b281cc3c4d07490fb0a7995603aaab64",
    "cd-b654226c17244e819ed1985e2114af79",
    "cd-3e0b5402588a440a8aa2a9569958a151",
    "cd-a261264a98574914b8bd33f69f2264ff",
    "cd-1568e66d4683425c902495d50fd6ded5",
    "cd-59b19ce2c3a64df7a1113f15107ceb3c",
    "cd-c0469eba07ca438696cabe0e18a831e2",
    "cd-98af896fa35f404386b03b842b63bd61",
    "cd-dc528be7af1c4a4a99874e7a91862b7a",
    "cd-b8c5b0ca5dca44a892d71edb95777f65",
    "cd-61dce365fe044fdbb36bd17b1bd840b2",
    "cd-da2b8edf3c7f45e5937ad4b9809ff279",
    "cd-65127becb415478a93547d971f49deed",
    "cd-d5b813ad7c9b425ba086bce9185b0702",
    "cd-4592f6e83cf64f8b8e1c04c5a6057541",
    "cd-d4d1dc69ba4d44c894157bd4bb106640",
    "cd-f26f79298b3444d893478ea57cb7be9e",
    "cd-2ec367374f5843298f658c6d2ac4f709",
    "cd-0efa7b5dc2c444278387a98127aeb6e8",
    "cd-7c6f032e06c0408d99bd7f7f0cef9b88",
    "cd-91a31c6c8e5349eba4c9997ecf490a75",
    "cd-3775899dbd40455185757cb3ac1c746a",
    "cd-6ee3857bf1b54ebe8970d776a413306d",
    "cd-e54315507dfe4723b89a390b52bc2cd6",
    "cd-c229c10a7a4b4c20b8ea6b39de1e8352",
    "cd-40ffc3f6876742b98e6569e25796a296",
    "cd-b89041c3edcf428ba67d4f32b54f85ac",
    "cd-1497f804927d440a8b5cd6703a324137",
    "cd-bb8232b2fb474b6da6086eac42568501",
    "cd-b2d48374123c45899f2998b4d20bf5b9",
    "cd-224028c3ecec47edbf863acde191f258",
    "cd-4c53af3691ae49c88c9ab389fd5118fa",
    "cd-ed786601fbc34d689a10316ffb450ae0",
    "cd-ff673d87df4544deb97653025685ac4c",
    "cd-b8915242cb1f4c87b67fc811a9d7ef25",
    "cd-7d8b63926ac2409eaa5b4367380dcd0b",
    "cd-65114153e1424880b2de7c73aa475438",
    "cd-68e956b372da4cefb7aec57e79cd3a5e"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
