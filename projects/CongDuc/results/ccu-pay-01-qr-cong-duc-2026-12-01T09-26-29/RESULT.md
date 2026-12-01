# CCU CongDuc payment — 01-qr-cong-duc · N người tạo QR công đức (product → sandbox client Công Đức QC)

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:26:29.651Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 80
- Scenario: 01-qr-cong-duc
- Label CCU: CCU thật · API public create QR

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=1873ms · p95=2971ms · max=3025ms · min=838ms
- byStatus: `{"200":80}`
- Ghi chú: POST /cong-duc-online/create; sample intentId=cd-68da491a0cf24323bb9f16160b5b4441,cd-c121967e9cd34bbb806f6beb26a283d6,cd-b3494e64e292449390ec8c7893ea1edf,cd-6d1c991a345d409cb7849e34016a38c7,cd-f65b9fd1be354cea9cc057f932d7f689; sandboxClient=Công Đức QC

## Cleanup
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa intent/bill công đức online trên product-qc (quan sát probe). QR hết hạn theo UI (~15 phút).",
  "intentIds": [
    "cd-6d1c991a345d409cb7849e34016a38c7",
    "cd-138d4bdbb5bb41899fdc583103816823",
    "cd-9fa2de74e63f4ad7a467bf4ea826a5ce",
    "cd-14c870d2d977410997a9a3a8ffe74661",
    "cd-b7d17c071ab3439697955fcbb523a1f8",
    "cd-a8a201a4312843b4a13b2a2812c7aeb4",
    "cd-cb638d0d3975471a94aee86d4c95a819",
    "cd-c121967e9cd34bbb806f6beb26a283d6",
    "cd-b3494e64e292449390ec8c7893ea1edf",
    "cd-dbc47330d3604328a6c7966aeecaae2c",
    "cd-3186a5558ea04b6a8044a458d1712c45",
    "cd-8711539fedd5473fb9ce3d1f685fb68a",
    "cd-63110146f551404b9075d5231c90953d",
    "cd-cf6f548bcd6b470ca2d6ea352464eb9d",
    "cd-8eef1ce4411b4e51ac94c8da9d90d840",
    "cd-e5bfd2b31d654c96863cfa3be76bfb03",
    "cd-f65b9fd1be354cea9cc057f932d7f689",
    "cd-8a40145f48f14995be3ca3fe55294078",
    "cd-2b419a35829246cfa77cf470f3d832bb",
    "cd-68da491a0cf24323bb9f16160b5b4441",
    "cd-ca7d376d2b7a4821b82f47b6d559e610",
    "cd-28a653eb14fc435281a7c1e6ac803784",
    "cd-42465f53cfc04a0798630009e9b7cb42",
    "cd-d0f7fea93a3f463faa55677dcf6f11cb",
    "cd-706029f5101644c6be46319e25b90c63",
    "cd-e8cd5e8597b1440bb163b2ec8ac2812c",
    "cd-619606b8896c42438166b9eb798d8888",
    "cd-86884bf91bd0492fb41ce7049f5e34c9",
    "cd-f495e81059f0455aa1d6a0255e6e56ac",
    "cd-5c22f8d777ae4e2e8ecdf4ccd67948e5",
    "cd-84169a73f6be4558af52ff5832925385",
    "cd-29dd06b112f74761a566226abca32df9",
    "cd-e10c316a7da7401a936753406a8e4246",
    "cd-89be352e3abc43ec8098a207c0e1eb2d",
    "cd-8c879c425be9406b9c5bc1c3d8f3fdc5",
    "cd-5dd699b530e64904ba7a0c1cfd5f3138",
    "cd-8e238c7bf0c64435b5ae5941b7abbd07",
    "cd-22498bdf116d47a4b85ed21c145edb34",
    "cd-30b7f691d07742bc9780d2ce8c3d011b",
    "cd-343aa4342d5c48c2b0117b3962e5c245",
    "cd-1847693c96c3445a99fc6614ac3dde08",
    "cd-c829cd7a92f84f96b974911d7ca322b7",
    "cd-0b941516764240bab7175177a215a462",
    "cd-5960dd2f06a841f3ba4f138c2c28ca98",
    "cd-2669bfff6e964cada8687813c7726be5",
    "cd-239a2aa51b894a4c8c530b1c04f3099d",
    "cd-9ff2dfe200404c3f8e154f39a4196103",
    "cd-0ac9937a06a5472aab149eb70df7087d",
    "cd-1d54372e667b4b02874d73aafb01d38c",
    "cd-c672456f1f564500a9f8de42adf73a28",
    "cd-ace1ec0237b1422bb994e132f9f2171e",
    "cd-a9aeecf70f8d4f6bb09f617eda27eaeb",
    "cd-1a37f8a1640245db806b7526ba6a3b46",
    "cd-8541314b395042dbbb9d07891909e527",
    "cd-00ac2e5c8efe44ec86a88659103b711c",
    "cd-bd789fda2ca04423b5dc422d72fc5a78",
    "cd-65f8f81d13e34fb2b0dcc104eb33449b",
    "cd-eae6d98f08914b9584fddc588f2eff79",
    "cd-e46b2a2599084c5ab16edf0fd2b716b9",
    "cd-e872dc882b0c4766aaec449b6d31547c",
    "cd-cbaaf02804974f53afb0b359aef23bb4",
    "cd-7faecd116f6f4f93a69f9aba2511af99",
    "cd-7f01c033b84d41faa8ab311e3921add8",
    "cd-befac51c766f48b3b80f617eac555877",
    "cd-9a026e965aeb44269d1460c555d916d8",
    "cd-aa2bd9ede7cd460ba941c5c85f3c0d9c",
    "cd-473a3bf7426b428f91be2cb04e61ba97",
    "cd-c54cecacb01b43dfb8d8c41debcaa1c8",
    "cd-74c9d4c14e8a4a27b7fff257ff514d67",
    "cd-b34958cf9a7646b1a1b56e3749bb3a3f",
    "cd-257ff13185c04232ad61c6f29eba1844",
    "cd-1a16f6d1103e460ba5dc9cea54db8b02",
    "cd-7075e64695cc4e36a4ab292667918d00",
    "cd-15d17c8b5baf4e359a2390eb826d6838",
    "cd-80ae4d9d2455410c9903d091fd4ce3e1",
    "cd-9577ec2832954132a1458422bb647d63",
    "cd-f04770a2fa9346a79b23d8f0a3aea98b",
    "cd-f97c8bbb14ad4b5c966cb66a4df7a201",
    "cd-e849044fe3ef4bb094c508f9e14ef737",
    "cd-96906f9b4fdf45dea97d437cc6761a2e"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
