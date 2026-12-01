# CCU CongDuc payment — 01-qr-cong-duc · N người tạo QR công đức (product → sandbox client Công Đức QC)

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T08:56:52.866Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 10
- Scenario: 01-qr-cong-duc
- Label CCU: CCU thật · API public create QR

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=367ms · p95=367ms · max=367ms · min=367ms
- byStatus: `{"200":1}`
- Ghi chú: POST /cong-duc-online/create; sample intentId=cd-9dd03cbc11f941f8b7d6e8b3d8d3fb8d; sandboxClient=Công Đức QC

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=465ms · p95=591ms · max=591ms · min=279ms
- byStatus: `{"200":5}`
- Ghi chú: POST /cong-duc-online/create; sample intentId=cd-63ead58d009b414699e8bfc855050526,cd-0a5b15e707834ec18868e4452c868397,cd-50e57806a096476f8fdb3a27ee9c0e0e,cd-ba4df0e3f3244c4fafce3d2e39dde569,cd-07f560f26c154aa7b595d9b8840e72c7; sandboxClient=Công Đức QC

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=472ms · p95=604ms · max=604ms · min=244ms
- byStatus: `{"200":10}`
- Ghi chú: POST /cong-duc-online/create; sample intentId=cd-db1ae376e812446887eb776a5425fcb1,cd-4839c4e2f3e34fafbbf32e6b9befd154,cd-883cb94bebf7464e82bb58555f8b2a8b,cd-a536f8d598d244fb95d2e9df5bf81f14,cd-79f3b181b38c4f4ca801ded6a9abeacb; sandboxClient=Công Đức QC

## Cleanup
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa intent/bill công đức online trên product-qc (quan sát probe). QR hết hạn theo UI (~15 phút).",
  "intentIds": [
    "cd-9dd03cbc11f941f8b7d6e8b3d8d3fb8d",
    "cd-0a5b15e707834ec18868e4452c868397",
    "cd-07f560f26c154aa7b595d9b8840e72c7",
    "cd-50e57806a096476f8fdb3a27ee9c0e0e",
    "cd-ba4df0e3f3244c4fafce3d2e39dde569",
    "cd-63ead58d009b414699e8bfc855050526",
    "cd-883cb94bebf7464e82bb58555f8b2a8b",
    "cd-b2a252dac89144c9ac62913dfc9e393c",
    "cd-cb266d0fbcc64c4eb4c7de23a379d221",
    "cd-4839c4e2f3e34fafbbf32e6b9befd154",
    "cd-79f3b181b38c4f4ca801ded6a9abeacb",
    "cd-e3db364598e64a749b07306732b22e41",
    "cd-a536f8d598d244fb95d2e9df5bf81f14",
    "cd-0f352dc8f2ec4abbbc885896a820dca6",
    "cd-9d23a087d716407c9ada5700d7aa0dfc",
    "cd-db1ae376e812446887eb776a5425fcb1"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
