# CCU CongDuc payment — 01-qr-cong-duc · N người tạo QR công đức (product → sandbox client Công Đức QC)

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:07:43.350Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 20
- Scenario: 01-qr-cong-duc
- Label CCU: CCU thật · API public create QR

## Ramp VU=20

- n=20 · ok=20 · errors=0 · errorRate=0.0%
- p50=2261ms · p95=2530ms · max=2551ms · min=1859ms
- byStatus: `{"200":20}`
- Ghi chú: POST /cong-duc-online/create; sample intentId=cd-921c698dda204bad911812d50250174d,cd-1f85d50dde814165a1e937c3188c6e0f,cd-a99279c805fe47e8a9a97bcfa62ab08b,cd-f6fedb106f6b49669df4d7b6596e2d9b,cd-5a83e705a5d04e9b932ede1b624441a1; sandboxClient=Công Đức QC

## Cleanup
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa intent/bill công đức online trên product-qc (quan sát probe). QR hết hạn theo UI (~15 phút).",
  "intentIds": [
    "cd-591f60abeda64df8bead2aeb0ba540ee",
    "cd-bbec0af4127e4cd5bef977af0f64473a",
    "cd-4341cbbbf3d14f3781cb48109a1b7516",
    "cd-7cae8ca4e30e4275aaeaf069e469e775",
    "cd-7c2dee72be604bb08c098946ed1953da",
    "cd-1f85d50dde814165a1e937c3188c6e0f",
    "cd-52f7e810675e4f8f80d6e373cc2766b7",
    "cd-f7adbf7931b84e8c9f6c75c227320427",
    "cd-f0ed3237a82e4b58aa965536793561f8",
    "cd-8511f10d6ec44cc9890c7b4b8914f5ab",
    "cd-f6fedb106f6b49669df4d7b6596e2d9b",
    "cd-afda96e564e74578aa802f97bbd881a2",
    "cd-98880af1e3d8443dbf5849eec718ba7f",
    "cd-c3925a06c57444298e0eeb483333cdeb",
    "cd-6e9a31d392614fafbe78d4921d2f6b0a",
    "cd-921c698dda204bad911812d50250174d",
    "cd-d8fa0c23cc1a4c968e3ad89f5023851e",
    "cd-756df4e824a04d28bb8c24b363259057",
    "cd-5a83e705a5d04e9b932ede1b624441a1",
    "cd-a99279c805fe47e8a9a97bcfa62ab08b"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
