# CCU CongDuc payment — 02-ck-truc-tiep · N luồng CK trực tiếp sandbox Balance → product (client Công Đức QC)

> **INVALIDATED (`E-04`)** — lỗi dụng cụ đo (`page.content` lúc đang navigate / `fetch` antiforgery).  
> **Cấm trích số** sang báo cáo tổng hợp. Lượt hợp lệ: `ccu-pay-02-ck-truc-tiep-2026-12-01T08-58-44`.

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T08:57:19.961Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 10
- Scenario: 02-ck-truc-tiep
- Label CCU: CCU thật · sandbox Balance multi-session

## Ramp VU=1

- n=1 · ok=0 · errors=1 · errorRate=100.0%
- p50=335ms · p95=335ms · max=335ms · min=335ms
- byStatus: `{"0":1}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Ramp VU=5

- n=5 · ok=0 · errors=5 · errorRate=100.0%
- p50=772ms · p95=775ms · max=775ms · min=632ms
- byStatus: `{"0":5}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Ramp VU=10

- n=10 · ok=1 · errors=9 · errorRate=90.0%
- p50=1285ms · p95=1338ms · max=1338ms · min=956ms
- byStatus: `{"0":9,"302":1}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Cleanup
```json
{
  "mode": "sandbox-ledger",
  "reason": "Giao dịch simulator không xóa qua API QA — kiểm Transactions theo remark prefix.",
  "posted": 1,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
