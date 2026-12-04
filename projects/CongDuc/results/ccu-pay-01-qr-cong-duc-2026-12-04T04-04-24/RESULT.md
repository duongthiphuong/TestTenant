# CCU CongDuc payment — 01-qr-cong-duc · Tạo QR chuyển khoản qua bàn tiếp nhận — product-QC

**Nhãn:** OBSERVATION — không chấm SLA / không PASS-FAIL tải.
**Profile:** ramp

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.qchub.vn
- Sandbox client: Client mặc định
- Penny URL: https://penny.qchub.vn
- env: product-qc (không phải prod)
- Thời điểm: 2026-12-04T04:04:24.687Z
- Thời lượng tường (ms): 924594
- VU / rounds: 10,20,30,50,80 · rounds=3
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- runId: 20261204040424-s0ze4g
- Scenario: 01-qr-cong-duc
- Label: OBSERVATION · confirm-transfer bàn tiếp nhận · chưa phải đã chuyển tiền

## Host generator (máy phát tải)
- CPU peak: 94.4% · avg: 30.6%
- CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.

## Bậc VU=10 · rounds=3

- Phương sai giữa rounds: medianVar=215084.3333333333 · errorRateVar=0.0033333333333333322
- n=30 · ok(OK)=13 · errors=17 · errorRate=56.7%
- median=403ms · p90=1270ms · p95=1273ms · max=1294ms
- byOutcome: `{"OK":13,"FAIL_SYSTEM":17,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":30}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-c8411b6f1bde4a57982d1fd804bbe3a7,cd-f53ce16203444d83901b81cf73cf395e,cd-76499fa495d548abb539cb0a70ddb8a3
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r10 intent=cd-c8411b6f1bde4a57982d1fd804bbe3a7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r10 intent=cd-76499fa495d548abb539cb0a70ddb8a3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r10 intent=cd-ca7000638bee44868a210d8654f01327 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r10 intent=cd-49aa5908bc9a496fba08351dddea9fc1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r10 intent=cd-be4f9916be1b429b8aedc529f35a5e05 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r10 intent=cd-a6b5b6becef34c5bad5e0e720218f026 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r10 intent=cd-6a727bc295224d5b863cad7307486468 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r10 intent=cd-e10c05edf4a7479f8e850de8bde8bd0b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r10 intent=cd-88b3ea2d327b479f94d9625d504aeaad cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r10 intent=cd-2933a51c7a1c48dd98add7ba8befce8d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r10 intent=cd-d71650ab25be4e7fa87e288fc2a56372 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r10 intent=cd-edb94711efe24c379959da3006c298cf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r10 intent=cd-fa9d29663ebb44ce8e0e5da2c06764b6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r10 intent=cd-7d585bc45739415e9b3f39cd74bdcbd1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r10 intent=cd-29937137b3c4477281b66ea8c6e9c657 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r10 intent=cd-6cbcbef36c8549d1b7fe71d18cc6ee1d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r10 intent=cd-92bd17e77c354e83969c2775a0da970c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=20 · rounds=3

- Phương sai giữa rounds: medianVar=60172 · errorRateVar=0.0033333333333333322
- n=60 · ok(OK)=28 · errors=32 · errorRate=53.3%
- median=578ms · p90=1038ms · p95=1108ms · max=1128ms
- byOutcome: `{"OK":28,"FAIL_SYSTEM":32,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":60}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-a7f8a89e7f3a487b9323780f1d460407,cd-ea4867007d134148ba641577b25a85a9,cd-aedc3d39bd254cf0aac16ed6ec8e058b
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r20 intent=cd-a7f8a89e7f3a487b9323780f1d460407 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r20 intent=cd-aedc3d39bd254cf0aac16ed6ec8e058b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r20 intent=cd-bf3388292957477e9e1be6c1792acec3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r20 intent=cd-5eb09e1ccc1240678096eeb7a07cae33 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r20 intent=cd-066006f5e2234b198a12d71587a065e3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r20 intent=cd-ac47bc3b58774c2389f273989f59efc5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r20 intent=cd-c52eacee65ba4336842723745be4cd3f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r20 intent=cd-79858875e98c4ea6bbf76a163f73ee8a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r20 intent=cd-cd4aac1c36b84c3290e9d5957752d218 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r20 intent=cd-0827ddaabd8f45b6b43f89190fd5118a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r20 intent=cd-1550791323dc4808a6a33d9f61bebe7a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r20 intent=cd-5846c0381f3a47a69a9fd8f14a28eaf8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r20 intent=cd-c3897fca11574df4a61dd45667480294 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r20 intent=cd-f5133392d5fa4ee194f7ed70241dc47f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r20 intent=cd-77ace14b40034747b85421391e87c9d3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r20 intent=cd-c32ffc99ee7544d8b6460add1a532608 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r20 intent=cd-ba1adf92a0624b3e8890172557e10249 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r20 intent=cd-15f1ee23cfc7436d8e52e810f637a8c5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r20 intent=cd-e9197e8c70a944e4a463ff0ccc83bddd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r20 intent=cd-8df69605dafb497f8ecec5722aa7f4c8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r20 intent=cd-4911bb50a2d74d96bce17f108e2807eb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r20 intent=cd-b2980b6c0a5f431d91c281b56438bf48 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r20 intent=cd-e179bf455d4f41f28217d8d51d96b241 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r20 intent=cd-06d01863b4934f1a807e6ac2dc558f13 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r20 intent=cd-d967fa8eeabd4be9b12c5203b062714a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r20 intent=cd-840006cb1c844efa8f6bba1b47a07fce cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r20 intent=cd-ef2f58cb7c584e20809198fd78f5dab2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r20 intent=cd-ea43d1a69c9c4a868695eabaadfc1c5d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r20 intent=cd-76a4ceea7f404b8192e23c8c274fbe68 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r20 intent=cd-dbbdc6190b7d456a854fc22a9829e653 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r20 intent=cd-9c48767b95674ee38351914cabe3174b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r20 intent=cd-189c84fda9ef41f98cb52a2cf3c68598 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=30 · rounds=3

- Phương sai giữa rounds: medianVar=38180.33333333333 · errorRateVar=0.013333333333333341
- n=90 · ok(OK)=21 · errors=69 · errorRate=76.7%
- median=548ms · p90=1026ms · p95=1069ms · max=1102ms
- byOutcome: `{"OK":21,"FAIL_SYSTEM":69,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":90}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-43bbab7cdd194e8eae7667ba1a85d979,cd-3ddd6d3bd1334ad4a141ff5bcbe629cc,cd-5ece39ed0e984a3f88204b2da6a7d511
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r30 intent=cd-43bbab7cdd194e8eae7667ba1a85d979 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r30 intent=cd-5ece39ed0e984a3f88204b2da6a7d511 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r30 intent=cd-15981ece05f54f6c8327a8766e33e4d2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r30 intent=cd-674cf344fb694c4ab7e84204dd186a41 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r30 intent=cd-83f9fda173eb444ab9dd8f8085346c75 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r30 intent=cd-6c007ff362af419f9c9f6b12f92bb0a8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r30 intent=cd-8735dc7172cc4ac3a916cc63fd484141 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r30 intent=cd-2c1a04f20dbb49858f85744b65ea5c46 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r30 intent=cd-d02a33d967d84bf1b862dea7498e2bc9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r30 intent=cd-14c07bcbfb684f54b4fa7b19251a6860 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r30 intent=cd-f4386d2a6c0242638d09f364fa02f0b5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r30 intent=cd-5de8f83e83334433b21d44e274d8eb43 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r30 intent=cd-fbbd0ea94ffb4956aad7d79ecd815d0d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r30 intent=cd-51c2f229e98c400ab46cdb5d061dc8ca cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r30 intent=cd-9a820e18c38a467eab0b14d77016d556 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r30 intent=cd-1475840a7df84f30b16e10c534b0b0f0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r30 intent=cd-0ebd7777bf6c4b5c892776b05c1d657a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r30 intent=cd-dd4abf055d154db8b02fee88fe5dbefb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r30 intent=cd-63ea1d882ac54d8c8d545649b267e8e8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r30 intent=cd-5713d98772b84e128793f6b968434bc1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r30 intent=cd-4ce31047056f490a8f1c1b5c313ef065 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r30 intent=cd-cc8ad1de6de94ce882af234bdcdaac6d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r30 intent=cd-222c16e6fe4b4383b527bcb343a3de36 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r30 intent=cd-abb93873e2694d068fe81c383cd86683 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r30 intent=cd-5cadf61c9ec84bfca6170bba7a1247de cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r30 intent=cd-02567ea624b14265b34719e5f07aa854 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r30 intent=cd-6e48208a3d6e4820b6f317fc39fe13d5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r30 intent=cd-cce471e9db5b45718873ba119bbc1a11 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r30 intent=cd-1a79b39b84ae48058c942db08229e90b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r30 intent=cd-94b5421dd2a24c81969b918c117c37b4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r30 intent=cd-0a66fd1e59a24864b528e17661812377 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r30 intent=cd-d29cd3f20bee4866b80be488a383dfe7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r30 intent=cd-9f01d24888894579b9af381d423f5597 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r30 intent=cd-57d23a9f61064b76a73085c7c9466f2c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r30 intent=cd-94a155567d174aba9b8b7231f6bed6d6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r30 intent=cd-1d1fbe4bd82242729cc890ecc245e3bb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r30 intent=cd-a701e160203242a9b6cfd952d82e8071 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r30 intent=cd-2bc84f5f49bf42ad8984036c2f9208a8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r30 intent=cd-eee3295ea8144e28810f9d948f525e29 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r30 intent=cd-c676a6db564649daaa7569125d8ed2d0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r30 intent=cd-663c4fecc05841dea4dbdfc6f47841bd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r30 intent=cd-4e3a005a0cc34ff4b848b018418dfa10 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r30 intent=cd-9cd60ff461924fd986e267c904d6ea7d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r30 intent=cd-c9b0e4c2b89e4b18a783288b79869be5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r30 intent=cd-0da14f28e684491fa7c41aabf22b304f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r30 intent=cd-2f88a859e7454906912f09d22705cce6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r30 intent=cd-c788cd838f524560bff229f4c1b298c3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r30 intent=cd-38d43171a8ff47ffa93c357ae32cb0cd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r30 intent=cd-3265faa30e5c41e0bd98b5da7d849eee cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r30 intent=cd-3292f9686bbf4f13aad31d110f6d17e7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r30 intent=cd-b2bea04f80244bd79a47a394ee89ac4f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r30 intent=cd-63feada3799c4bf0af7e580e10c78206 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r30 intent=cd-dfb207fe9fa642e09d73c8f1606551fc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r30 intent=cd-cf370e062a9442c9abc8a99c72863990 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r30 intent=cd-f6857db12ad6499e8a45a54a69d6bad0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r30 intent=cd-55d481116f494965add17720a2ddeca7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r30 intent=cd-7d639e0b9bd74b65bdca7ad8edcfac25 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r30 intent=cd-4cf44a7941a44eae8ed0153b7909cef0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r30 intent=cd-5d4a2944cad240c295042ead1153c08b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r30 intent=cd-56b3ef5e95b240048cb1e9059b4719f0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r30 intent=cd-0f1926a552b147ce8d8c3d56b634fa82 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r30 intent=cd-f81f668d29bd411ba23c0fa49078605c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r30 intent=cd-f9bd53d45645407998ae5d7cbb3fc38e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r30 intent=cd-f5f56c1a68b348849878b779a0f88889 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r30 intent=cd-547db135662b4d9e936d48513bd8b9c0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r30 intent=cd-8fd5e5bfe0e84784b7b7e9e1102ea547 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r30 intent=cd-69f8eb899480415a9e801134bdf46e85 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r30 intent=cd-c57d6a0f00e74916b19e1eab9676ef6d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r30 intent=cd-f796144f52b34bdc95a1a91fe06f598a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=50 · rounds=3

- Phương sai giữa rounds: medianVar=59180.33333333333 · errorRateVar=0.008400000000000005
- n=150 · ok(OK)=30 · errors=120 · errorRate=80.0%
- median=958ms · p90=1166ms · p95=1239ms · max=1475ms
- byOutcome: `{"OK":30,"FAIL_SYSTEM":120,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":150}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-c8b710f1b66544c88376bdd9f224dd5f,cd-b31b0824d3984696b091c4075a76005c,cd-b8c51a95ee174311841d4e25191b95b0
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r50 intent=cd-b31b0824d3984696b091c4075a76005c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r50 intent=cd-b8c51a95ee174311841d4e25191b95b0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r50 intent=cd-eb5254a943db4aec9c13128ad2b46905 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r50 intent=cd-053ae5f60b4548459c4ad7265857170f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r50 intent=cd-e8833b55f4d64fcf9e5e3950ff38dd92 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r50 intent=cd-8c2c6223c5a146ec857194153e3ff3d8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r50 intent=cd-56ca8199b40747afa18039fb53e11089 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r50 intent=cd-290869878f8a4fc4877f6f3d4f88a0e2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r50 intent=cd-24287ed3e2a842adae190d0e502f83a8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r50 intent=cd-14ae52b95fed4429bb3de233e453579c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r50 intent=cd-2062a78dedbf40729457d607467eff19 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r50 intent=cd-d9e0095cdbfd410cbf348af9fb5f0bb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r50 intent=cd-cbdc929a24d8418fb4f1e70da0400522 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r50 intent=cd-28b6e52de77440998fdacea548f7a908 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r50 intent=cd-3b0e6e056f1c4a2bb2573cf0d4587ef8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r50 intent=cd-1d1e9dbf3d9f4ac7b82fd89e005e29dd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r50 intent=cd-359ccd1b23e24350a99ea64d639d0dfe cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r50 intent=cd-55172508a78d4647988fd7006f8624ec cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r50 intent=cd-d5c409bd9150429a8d69375bf673b737 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r50 intent=cd-4c6e26353f20491f9a10db459b11676d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU032-r50 intent=cd-a1b25a5334e64de3a56353021e7da1b9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r50 intent=cd-2b422e971e444891ac19514f79261242 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r50 intent=cd-2d36aa6d5c0046f48330a89e2d0596cd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r50 intent=cd-81a9de00915a4f54aaa038903e08c9b2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r50 intent=cd-591c58e5274647f38d015bcc1fc0cbf3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r50 intent=cd-7b1835debab34a0c88d1d4827262ff56 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r50 intent=cd-a84f66b01ce44cc68c053fa9a76cfd31 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r50 intent=cd-fca550bd3cb54dcbb45b03f2f7d1f57a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r50 intent=cd-4724458f2f5847ceb210b71173f2d65e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r50 intent=cd-9d95a502d28f4d9f9bf8ebea9cc74773 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r50 intent=cd-e6b1e4df5b374a4ab23dda92dd25f299 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r50 intent=cd-1c2331d90a994dad984ef07069909f75 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r50 intent=cd-2524dd18122b424d982d4802e159a503 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r50 intent=cd-945e28df1d914a8eb39e032f759bc822 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r50 intent=cd-4eb9205608f84b609879055394085a43 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r50 intent=cd-215d44cb16334908abda8bfd61391b66 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r50 intent=cd-15e7a2da3f4e4d9a9cae5c678c70ca8d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r50 intent=cd-760a1b8fe65a49a7894d526650e87e70 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r50 intent=cd-f9293b43fa07492b9a284f1e65a28574 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r50 intent=cd-5d808e669c9842e6aeb836cf20e78908 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r50 intent=cd-e4311d1122354e8fa1769d693b9efb4e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r50 intent=cd-9b4dbc0ad3f94c3892ca6f7d945b1fbb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r50 intent=cd-d320544e7f5f4a63b49437f291e4bb53 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r50 intent=cd-82f3bf3733964e60ae324b91c20adef5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r50 intent=cd-1b2f6d2fb29e40559f11bdcede335ab7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r50 intent=cd-9555563415ba430599771e886a4d9c48 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r50 intent=cd-98685f11fa614693ac9a7c95d63e3448 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r50 intent=cd-5e3344eefc7c48ba8e0ae630bc7031b5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r50 intent=cd-2a1feb34d7a042d683b8a859ee1f95b4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r50 intent=cd-1603d9a823fb4cda8653ad7b0133ad84 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r50 intent=cd-60797ccf697b4459a04f4f155c2c9984 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r50 intent=cd-4f59e268ee9d41da87b85411987295c9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r50 intent=cd-e47292fecae14a45b4880ed8df11315f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r50 intent=cd-8455cb98b0f64118a6d680eb4f8e6498 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r50 intent=cd-fe5bf9a8658446aba15e4929c195d389 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r50 intent=cd-4eb8ae14d3814fc99e39e20e142b9085 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r50 intent=cd-f050c38e617b4d1ca9a803ced3a26b7a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r50 intent=cd-5c223326a5f44cb68d72666887ba80e7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r50 intent=cd-8aa109594ccf44df91868502773ce3a7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r50 intent=cd-d2f19b7cae874fa492aa2d346d4653f6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r50 intent=cd-0604f23eb1b54e8cb3fa0142e8cc06d7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r50 intent=cd-aaba253be7ca46179a856d791d62f1fb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r50 intent=cd-8f7cbf27d3bb44a99046bcf4641797c5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r50 intent=cd-9f0914264a63401e952a4ce69e02570b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r50 intent=cd-f2b995c92cd841ac85710240d84b4d21 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r50 intent=cd-65987c9fb4244458b9f8da921c376b2f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r50 intent=cd-5f05aba7e61840d2a1a6ec434235661b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r50 intent=cd-37b08008aac64ead9b2b6f6977539497 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r50 intent=cd-78f69fcf14f4498ea7be835e45cb90d0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r50 intent=cd-3ca5f5a2fe08412cbfb29727493b2a84 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r50 intent=cd-ec2e8498efeb4fc38cd4ab15bcb2aecd cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r50 intent=cd-4de2108c7eb14d80b58aae62dab64f82 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r50 intent=cd-f74dc604d8864b08ad67a46789275aea cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r50 intent=cd-26c7c106398d4c53abe441b3d8f5a5e8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r50 intent=cd-ee0fd0f09bef4aad9b79f15816d86365 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r50 intent=cd-00780227b7784fe1a27bfd52b3072552 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r50 intent=cd-c536c2769ec64ddd9f15e3f03cd8e808 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r50 intent=cd-1dc525c7b625425f82d164db80aca08c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r50 intent=cd-b5e8d7e998264ab4b27564eb3af343aa cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r50 intent=cd-d9a503526e1140ff87d15692fa9a9598 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r50 intent=cd-5e908d1ce88a4d77abfc84709b4f1419 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r50 intent=cd-2624d009cf4742feb8e11a4725a26ecb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r50 intent=cd-385d7de2c2f242edab1e682c0cdd3b96 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r50 intent=cd-629b08e362904607b47b11cf74c57add cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r50 intent=cd-dc01c1e00f0f444f9c870e49263da86d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=11 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU011-r50 intent=cd-fdc160521e5d4093ab0ef079e0428cd0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r50 intent=cd-c6bceef3e7504f60b08228915665e65a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r50 intent=cd-6bbca46338de4e1f83b7ad31ed47a051 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r50 intent=cd-ffa76e88d81a417d94656d5d96b66b0e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r50 intent=cd-777058eaef914cddb1cca0468f6836e1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r50 intent=cd-ab86ca040b06446eaaadb6bf93279292 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r50 intent=cd-006a79a91b9e4ba78753f18a5e507d57 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r50 intent=cd-0a1b73f22c6847b5b6fc7cf08b0cb96c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r50 intent=cd-deb44d6bf8d342b19c418d59ae5fbb1c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r50 intent=cd-10412ea0915d4ab5bda19a6cc687920f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r50 intent=cd-dbd7d60078ad4fc5b050a659ff3ef11c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r50 intent=cd-1a7fddf7b509454da0d6045bbee575dc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r50 intent=cd-db580d8cf37041469a637c43d181eddf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r50 intent=cd-7133d42fc62a4e08940ac8e16b36821f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r50 intent=cd-4e0e114e14034060be18e8f775fa347e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r50 intent=cd-e785f5a87f8c4c8abf1ad359054739ac cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r50 intent=cd-4dc4a6044e084a67954d3fdaf301d3f5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r50 intent=cd-5f21ad4c9627472493f8756885bbfeb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r50 intent=cd-23a079db6eff4991a5dfea86d3ee073b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r50 intent=cd-228c1111264e4ed98a523fadf467c7d1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r50 intent=cd-fbf943b7b7ed480cbee9b53c9d21cb88 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r50 intent=cd-86f1a6bca2af4487910b3ca9ee5cab41 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r50 intent=cd-8020ed408de447b4b1fb87146e515808 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r50 intent=cd-9f00dfce467548d1912c8582eb18efda cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r50 intent=cd-dd9afc38def24cbd94e0627c18ca365b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r50 intent=cd-2eababaeef744bd9ab2c2f5c744a797e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r50 intent=cd-296a2f1cff7a4f92a77a158523013456 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r50 intent=cd-ed3d229a445e4f919a5dae3bf00f954d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r50 intent=cd-529a25aed17345b49be7408ca5afd722 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r50 intent=cd-623c87e754b7474a8a799cf75e3b2e41 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r50 intent=cd-701349d6815440d2aa3c76a6a38b75f2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r50 intent=cd-46766451014a43698954b8c85ed2f8d5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r50 intent=cd-5465d2a853a94e8c9c350e29c16317b3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r50 intent=cd-6d139b905c49400ba09b7c0e8c1c0bda cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r50 intent=cd-021eb597c253406d87c0071fe8ac0e87 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Bậc VU=80 · rounds=3

- Phương sai giữa rounds: medianVar=102006.33333333334 · errorRateVar=0.00984375
- n=240 · ok(OK)=45 · errors=195 · errorRate=81.3%
- median=637ms · p90=1236ms · p95=1347ms · max=1429ms
- byOutcome: `{"OK":45,"FAIL_SYSTEM":195,"FAIL_ENV":0,"FAIL_TOOL":0,"TIMEOUT":0,"UNVERIFIED":0,"PAY_OK_UNSETTLED":0}`
- byStatus: `{"200":240}`
- Ghi chú: POST /tiep-nhan-cong-duc/confirm-transfer entry=/tiep-nhan-cong-duc; uniqueIntentCheck dup=0; sample=cd-5f64b825160c464fa089d037514f6d55,cd-6605baf11b1b4e0daaf14917c87e4ae8,cd-e42b13f2e30143b3aeed574c5db9a2a5
- Lượt không-OK:
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r80 intent=cd-5f64b825160c464fa089d037514f6d55 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r80 intent=cd-7452f1bd2a1c47cc81a52d7244987768 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r80 intent=cd-4472885e34024ab38b91a6e5516cce78 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r80 intent=cd-6e8b05512c6146e58310ca94c1c58110 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r80 intent=cd-899bce918d37483b97c2ba248424fb72 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r80 intent=cd-d3018f03fcfe4a068b58e66000074a29 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r80 intent=cd-a6298da08f3e4bcba2ab08dcacfd5530 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r80 intent=cd-daed297a57764704b73918bf0bdb91e6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r80 intent=cd-ae1badc6720d46d8bb6bcf2d0af3c6c3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r80 intent=cd-0da16285d00842d0a1d70c94a000d027 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r80 intent=cd-4ed7f31c8ca2412abbeed59a5913eb1a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r80 intent=cd-12fd5795114c4be8b1b4b36cace818d4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r80 intent=cd-d9d2154637a041dfa51314622c44683b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r80 intent=cd-ced03d2493014fdca374f3affa8b1082 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r80 intent=cd-1ad8e4eef2834e1780ce5806e76f721b cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r80 intent=cd-a29cdb621f8249748d57a6244dec5f9a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r80 intent=cd-23c8b1318fca4aab8a889a2b9e5d73df cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r80 intent=cd-c07b2981ad3b477190d8e6300e328a48 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r80 intent=cd-6672cf2483ce41fb929135a8f55498e6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r80 intent=cd-a019803219ea4aeba19f2dd33cec3b54 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r80 intent=cd-d3727d6c4dc74aa2852faa78fc7f4628 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r80 intent=cd-736311c80ca745989c6dc5205d2e6b73 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r80 intent=cd-022a33a5e44143d896a69493a3216555 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r80 intent=cd-da9ab24e3b29411ba09ac49d9ece59f7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r80 intent=cd-8931973ae34e44a297b7d08aaf9e47cb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r80 intent=cd-c6b83a10e7c747d2bcde2b914d0633bf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r80 intent=cd-9bf3527d04ec40389fa5abee39ffbdb7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r80 intent=cd-82ff7b962e1f49e78a0c4eb80619a3e3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r80 intent=cd-e4916c23b4f141f19d1044e6a2b252a7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r80 intent=cd-c75c125ec9c8460d8b375960868c4076 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r80 intent=cd-85f95ea123c645288bbb12fae03c89b7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU050-r80 intent=cd-370f3202c06a47378988cc5b5f740daa cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU052-r80 intent=cd-6767c2e4da09433889f10c940692b30e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU053-r80 intent=cd-961d1daa5a914fa5ba4123c22a613cb7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU054-r80 intent=cd-f851c7284a4a483481cbcb399c73d1db cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU055-r80 intent=cd-c10c6d88da43491f8714e834222987f1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU057-r80 intent=cd-a4384d14e4c749df9e78609039159a76 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU058-r80 intent=cd-6c1de0a5f5f04d79b91432b06336e647 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU059-r80 intent=cd-84504706b6c447b19fd0ccdf535ff252 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU060-r80 intent=cd-37d41afc288445d685dbecb3d2097264 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU061-r80 intent=cd-224dee0174674ce498cf6e214e1a63e2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU062-r80 intent=cd-f475165664724923b19b0b4be2eab233 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU064-r80 intent=cd-c187101f13a247d68d39249aecb29e45 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU065-r80 intent=cd-3056a455daed4b4d9d2f7e1da30994b0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU066-r80 intent=cd-99254bfca15b47a893d306a7eba087db cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU067-r80 intent=cd-37921e584c8c4c3bba8c7f0354d592c2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU068-r80 intent=cd-bd68d4ceffa6495883d1bb6f8dd71118 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU069-r80 intent=cd-f837f566103d4dd0a36b594d9ab18d14 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU071-r80 intent=cd-58aaacdde2a34af1a4c77b046cb58b85 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU073-r80 intent=cd-0a8d7fc694c1459fbb768006efbc4fba cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU074-r80 intent=cd-4d11ee940fb4457f90d0b11834772bbb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU075-r80 intent=cd-3ab565d8adcc421dac7d6b1e593c9b95 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU076-r80 intent=cd-376e3d0874014c9493acd00ee49b7fb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU077-r80 intent=cd-ce7a2cfc9fae477c8620d898e9999602 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU078-r80 intent=cd-986f93d787414528974a02356e196a33 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU079-r80 intent=cd-a5b7ed223143410c8ba16a1776bf333a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r80 intent=cd-d99067dfc68944cf80ca4d3434f7e576 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=1 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU001-r80 intent=cd-8112de2d318644148c24997f8498b3fa cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=2 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU002-r80 intent=cd-8af4960a8b43478eb457edd30f9a69cf cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r80 intent=cd-878a4f83a7f04fa08fd7c6871bb190c8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r80 intent=cd-d1e720d3aa0b44548a60dc5d85cf1e4f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r80 intent=cd-abeaf7dc25924d63841ab08c5243a285 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r80 intent=cd-f64e2f602d8d4375a8d50d614c3b1068 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r80 intent=cd-a16312e5a9d343b1b0011e9e8ccec7c5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r80 intent=cd-0549d91c1c0a4c7191abfcb6484f091f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r80 intent=cd-50db5633724a47d99a31e408b54785c7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=10 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU010-r80 intent=cd-740214fa4f424efe83b27170c5fff16e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r80 intent=cd-d70b07279f4647fe8168f4abd35891f7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r80 intent=cd-8b7f5a5965124f558ad68eef62353269 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r80 intent=cd-33dcbf5b06be4c4995a215cfa9e00817 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r80 intent=cd-b1ac2c129d324279af01cea4a4d142ab cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=18 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU018-r80 intent=cd-46b7153dfc634eb3b3250394fdc49dca cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r80 intent=cd-e475ecaa4f9a4999bead8cf05690376a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r80 intent=cd-b2e5f685d19a4dacb1e95e1ea958f2c8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r80 intent=cd-9a8b88c8d6b1403cb0786e30a250defb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=23 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU023-r80 intent=cd-6a687d0e16d24f1dbe3aefcf407fb00d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r80 intent=cd-68416d676a114963a878031d53ad8bc7 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r80 intent=cd-95139b34514f41d0a7dd6f4324c79696 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r80 intent=cd-03b9566b060c4d3e97963ca7f01b70b2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r80 intent=cd-9bbc5321f4674cc9bf4c87236450dda4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r80 intent=cd-146b0aa2854e4e8ea7a2e69fbc8f0e44 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r80 intent=cd-e463ba9379dd435dbaa023586f557a0c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r80 intent=cd-72bce0471a3f4a7e88ad412baa9a3a59 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r80 intent=cd-48e3f5b9e1994fcf8432081c840f37a5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r80 intent=cd-9d3bc318939d48638dc6c83a5b51c663 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r80 intent=cd-70541c20f5ee4773a4a6203b63facd8a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r80 intent=cd-9e03f4fce1f346728b71a65b255efde0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r80 intent=cd-13e6f560484143e2b6720510f10a7043 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r80 intent=cd-1f53dd768ab94e359124eb82f7efcddc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r80 intent=cd-8b2a1bdee7454d0ab39f88876e7ec1a4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r80 intent=cd-262fe9c8c85240a192c6ec3453fba980 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=42 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU042-r80 intent=cd-3424e39f357649c0bae72b7182eae51c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r80 intent=cd-f1f62d810b4049f1b726aa5c92bbb86f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r80 intent=cd-52fab5ad0e3c495a9298b3b997dfce25 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r80 intent=cd-3c8c1501de21408e894b05c68d188619 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r80 intent=cd-0807889099184ff7afb772f412309804 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r80 intent=cd-2971be5be66a4294b38e7dff6d00eda5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r80 intent=cd-a12cd0092c324605bc5190292de0160e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r80 intent=cd-d3f0b53e380d4debb4d5610e6066c266 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU051-r80 intent=cd-baa1499fd19446558658ea26f90af432 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU052-r80 intent=cd-78c857441ca6485d9fc83b88d22d30a3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU053-r80 intent=cd-4d71f81531be4acab8e102acb6666dcb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU054-r80 intent=cd-c8ec4592ba7f45bdb3049601e1f1d0e5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU055-r80 intent=cd-19dfe61afd8040ddada271645a7ab98c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU056-r80 intent=cd-8e0f85521b524155b38ba7b9c495cdd3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU057-r80 intent=cd-90d1e7be623749709075e3e36e784840 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU058-r80 intent=cd-508af7f44c984f989c87c804e390a617 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU059-r80 intent=cd-8e25c2ceb2244ba9a256c7a42ac5d5c6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU061-r80 intent=cd-121cd817ce674e17b1247f4dcc71d467 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU062-r80 intent=cd-3889c8a40a934cb8bf7a0acc3d2a1563 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU063-r80 intent=cd-8a98a168275c48aca8e31ffcbd7d6f5f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU064-r80 intent=cd-f549e98e4b52488883750382cd10a43e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU066-r80 intent=cd-bf5f669f03d7438f99b8fd0ea79c69db cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU067-r80 intent=cd-5f727ba4c6d5447aa8f193e65785d50e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=68 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU068-r80 intent=cd-36e41cd61c05485dbc8736af69d786d5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=69 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU069-r80 intent=cd-5670c720a0c84a069144eb44ab458964 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU071-r80 intent=cd-309e86daca31403fb5c347ae5bf79cb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU072-r80 intent=cd-2b5cb00ec61c4263a3bb79a818dddc64 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU073-r80 intent=cd-70460771604548d4999948dd23f4ce43 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU074-r80 intent=cd-fe36115147c24e119130629088450c1f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU075-r80 intent=cd-0aa1dba35a0a4d7bbb548dfb55dc17cb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU076-r80 intent=cd-0373b9d5300e417598612c90d078a0be cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU077-r80 intent=cd-626c09fa25cd40f6b67a15727f402564 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU078-r80 intent=cd-4e57f15d521b47f887874c886c0b89c2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=0 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU000-r80 intent=cd-938c846aac1d43beb6faf9bba98c5740 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=3 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU003-r80 intent=cd-b310196e45574d11ab2d6448ad2f018c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=4 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU004-r80 intent=cd-150a045c6bac4958a8e05a36f28eaead cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=5 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU005-r80 intent=cd-9486282bf7cc45f4a92b43b4cf7980b5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=6 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU006-r80 intent=cd-1efd877c9c7d40ac83776f79251cecae cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=7 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU007-r80 intent=cd-f7c1426fe7e640d7bffb2928e7beb0b0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=8 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU008-r80 intent=cd-5b48180855994704b850bfc592e71ade cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=9 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU009-r80 intent=cd-92602264ba0645c5bcb25d94473e0fb4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=12 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU012-r80 intent=cd-5bc3a341e63948a9a409ab8f46983cf1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=13 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU013-r80 intent=cd-ba3c682899234ec5b78c75b68e6d0cdc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=14 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU014-r80 intent=cd-5f7dd68ee1ee4818ae3def41faf56e79 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=15 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU015-r80 intent=cd-d83ea377036049988ef7f8fa2d1ed9d2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=16 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU016-r80 intent=cd-88bcfcd53c4b4cd28f32892c25db7d07 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=17 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU017-r80 intent=cd-b53fd41c516a439f8547358d34fd4f00 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=19 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU019-r80 intent=cd-bedfccdbe82f41e08430f74f67cb2611 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=20 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU020-r80 intent=cd-603e34360c484aa1b1afb3e596585051 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=21 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU021-r80 intent=cd-879e8b90c09144c68b82363cb4dd3c6e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=22 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU022-r80 intent=cd-735ab41a4cac4a97960ade58d74d5070 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=24 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU024-r80 intent=cd-36c054011a67441ebbd233bcf0d362ca cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=25 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU025-r80 intent=cd-29b595abf9054622a13e5f000833bb14 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=26 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU026-r80 intent=cd-4828712f798040e7ac6438cf91cf06d0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=27 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU027-r80 intent=cd-4fbb76d3a920493994a78f0ee077a48f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=28 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU028-r80 intent=cd-082a53145a784d40a6bf0b1c96861e58 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=29 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU029-r80 intent=cd-47ab8c602a624c6f922387d62af0c03f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=30 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU030-r80 intent=cd-06c78a54dc0b44928b6475e4a387f9a6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=31 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU031-r80 intent=cd-573b98e8d40e4a05bc62f29b4bf9beec cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=32 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU032-r80 intent=cd-684d5f6687c6406a89aa8c6d14340602 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=33 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU033-r80 intent=cd-9622e4166ee14dc494bb787a96cc3376 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=34 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU034-r80 intent=cd-eecd3ea244684842afdb6fe06db06a02 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=35 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU035-r80 intent=cd-d0b68a0d549b4df5a093cedc3bca553e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=36 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU036-r80 intent=cd-78bb1896d6494489918a9dce25a1143e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=37 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU037-r80 intent=cd-7753d57fc945454bb81df7fddc33aeb6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=38 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU038-r80 intent=cd-0c7ad1a650744785b78f432ef7358c9a cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=39 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU039-r80 intent=cd-9666889ce4174f28a5e772929917a223 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=40 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU040-r80 intent=cd-4b762abba03e4e85a2d3f6a938a7b1b1 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=41 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU041-r80 intent=cd-544aaaac5eb840de9f5b558611e5dd06 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=43 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU043-r80 intent=cd-c053823ec16444b3a0e8b1301832a549 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=44 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU044-r80 intent=cd-43a7dc19e7d24ddb9fbfbcb905d5a67f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=45 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU045-r80 intent=cd-0c49173b3ef24f058b4bf65ce439201c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=46 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU046-r80 intent=cd-330f1771aa1342b8b95b9c37d8243999 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=47 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU047-r80 intent=cd-a5c2a7590abb40cfa29fbe333ed7c1a3 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=48 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU048-r80 intent=cd-50d0967c97834fd4a5059d94e69e70af cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=49 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU049-r80 intent=cd-3a7d25aa44b84509b81cb208e578bcfb cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=50 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU050-r80 intent=cd-6fa7f2a1a317413995e8ad51b9f17ba9 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=51 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU051-r80 intent=cd-9d4ab774ba1f401b9d8156f2b9fd84d2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=52 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU052-r80 intent=cd-d2762a6cb73f4e1b87f908a291643678 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=53 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU053-r80 intent=cd-ac6e6d2af8af4d47b3966f0e27756254 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=54 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU054-r80 intent=cd-3e4244523bab40d1858e21361bea2377 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=55 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU055-r80 intent=cd-be615fab455f4273b8ef967dd3fa28bc cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=56 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU056-r80 intent=cd-ed9f5e386d1e4a7e8fb120e853659332 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=57 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU057-r80 intent=cd-248571a363834e4e8672e820f11ba009 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=58 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU058-r80 intent=cd-a143110721294e3d9f1eb4ff80c82dc6 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=59 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU059-r80 intent=cd-f7996506f3f541c08f01ead6cb1db775 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=60 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU060-r80 intent=cd-ba1dacc573154c858b257ac70ae0c476 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=61 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU061-r80 intent=cd-f054793088ab4921ab6f2f4287d851ac cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=62 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU062-r80 intent=cd-2d2326ec4ab14d2791b9d56c0e261cc2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=63 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU063-r80 intent=cd-155bab1b3c674576869f24179232df2c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=64 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU064-r80 intent=cd-29f270677bd842d8a1a749dafd408047 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=65 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU065-r80 intent=cd-ffe7f80560ee4854a311f5f913ee6e03 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=66 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU066-r80 intent=cd-fdbbcc129e74489ca19db7d381dd76b2 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=67 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU067-r80 intent=cd-afa732840ff84e3080461365327da03c cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=70 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU070-r80 intent=cd-8d223704de8741b59ca6fc0477de2d4d cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=71 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU071-r80 intent=cd-221b947193f24d5398a22c5e270c4ab0 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=72 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU072-r80 intent=cd-7b6f2cdd291c40519afee12720442da8 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=73 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU073-r80 intent=cd-662dae491daf42eb98679b1f0bac125e cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=74 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU074-r80 intent=cd-6912a7e434af4e1d8ae95d61ae9232e5 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=75 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU075-r80 intent=cd-42d777a2618c482f90fba9ee92c1b0ef cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=76 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU076-r80 intent=cd-6b04d557a237400b83f99ecaaa16a501 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=77 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU077-r80 intent=cd-9555fe7f44574b76a4165ac4150bb3c4 cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=78 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU078-r80 intent=cd-fd3371d24c444656ad273b2d5ee9017f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true
  - [FAIL_SYSTEM] vu=79 tx=QA-AUTOTEST-PAY-CCU-R20261204040424-s0ze4g-VU079-r80 intent=cd-72265e7769b24efa87cead7d1d10902f cust=- · confirm-transfer invalid: status=200 intent=true id=true qr=false amountOk=true

## Quan sát knee (không phải SLA)
Quan sát: từ VU=20 → VU=30, median 578→548ms, errorRate 53.3%→76.7% (không gán PASS/FAIL). Quan sát: từ VU=30 → VU=50, median 548→958ms, errorRate 76.7%→80.0% (không gán PASS/FAIL).

## Cleanup / inventory
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa bill/QR — để hết hạn UI (~15 phút). Entry: bàn tiếp nhận.",
  "createdCount": 570,
  "uniqueIntentIds": 570,
  "duplicateIntentIds": 0,
  "intentIds": [
    "cd-09b077bea9bd4a35843ea81e8f4f3239",
    "cd-9396097923124070a8c93ddd62188a47",
    "cd-b477ed1b145149838c51b7914a012782",
    "cd-f53ce16203444d83901b81cf73cf395e",
    "cd-6c600d48b4304ca791cd05df3132ea61",
    "cd-be4f9916be1b429b8aedc529f35a5e05",
    "cd-ca7000638bee44868a210d8654f01327",
    "cd-76499fa495d548abb539cb0a70ddb8a3",
    "cd-49aa5908bc9a496fba08351dddea9fc1",
    "cd-c8411b6f1bde4a57982d1fd804bbe3a7",
    "cd-e696611a4c27475f9f26cfb2cc0ed29c",
    "cd-f7d4ca29ed974782891f6adc9fc524b0",
    "cd-2933a51c7a1c48dd98add7ba8befce8d",
    "cd-885281da64c441e18a9f26f2f2e21d9b",
    "cd-6a727bc295224d5b863cad7307486468",
    "cd-f8951257732344ad81a29dfe75ef919a",
    "cd-e10c05edf4a7479f8e850de8bde8bd0b",
    "cd-88b3ea2d327b479f94d9625d504aeaad",
    "cd-a6b5b6becef34c5bad5e0e720218f026",
    "cd-d71650ab25be4e7fa87e288fc2a56372",
    "cd-8384adf858c140f4be42bf2e831c3852",
    "cd-7df388babba24a36934df0e802ef9248",
    "cd-edb94711efe24c379959da3006c298cf",
    "cd-1dbe82464e864066bb8313f8d48db88c",
    "cd-92bd17e77c354e83969c2775a0da970c",
    "cd-fa9d29663ebb44ce8e0e5da2c06764b6",
    "cd-6cbcbef36c8549d1b7fe71d18cc6ee1d",
    "cd-29937137b3c4477281b66ea8c6e9c657",
    "cd-7d585bc45739415e9b3f39cd74bdcbd1",
    "cd-7a74f36a8e20419ca175c0e891934d10",
    "cd-e2accaf2d25b409491b60ee97170b950",
    "cd-7878496795b24295abb2fc409db8ca05",
    "cd-9182bf6b176c4fe3b326c8d95319a6e2",
    "cd-e233687d2e184f9f9337438da4598963",
    "cd-bf3388292957477e9e1be6c1792acec3",
    "cd-0d6059a6e8db47858ccd635dbbb78e48",
    "cd-a7f8a89e7f3a487b9323780f1d460407",
    "cd-aedc3d39bd254cf0aac16ed6ec8e058b",
    "cd-fd8d4c95d057465a87f2a4733163dfbc",
    "cd-48ccb0a81986478da2df6db8625204b7",
    "cd-ac47bc3b58774c2389f273989f59efc5",
    "cd-ea4867007d134148ba641577b25a85a9",
    "cd-5eb09e1ccc1240678096eeb7a07cae33",
    "cd-066006f5e2234b198a12d71587a065e3",
    "cd-71a6275f82fa48d49ccb70bd065649e0",
    "cd-c52eacee65ba4336842723745be4cd3f",
    "cd-0827ddaabd8f45b6b43f89190fd5118a",
    "cd-87a23418bb3f4072b4e6ac9869033e7d",
    "cd-79858875e98c4ea6bbf76a163f73ee8a",
    "cd-cd4aac1c36b84c3290e9d5957752d218"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
