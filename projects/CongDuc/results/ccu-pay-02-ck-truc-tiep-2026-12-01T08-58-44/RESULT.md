# CCU CongDuc payment — 02-ck-truc-tiep · N luồng CK trực tiếp sandbox Balance → product (client Công Đức QC)

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T08:58:44.665Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 10
- Scenario: 02-ck-truc-tiep
- Label CCU: CCU thật · sandbox Balance multi-session

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=429ms · p95=429ms · max=429ms · min=429ms
- byStatus: `{"302":1}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=601ms · p95=617ms · max=617ms · min=576ms
- byStatus: `{"302":5}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Ramp VU=10

- n=10 · ok=9 · errors=1 · errorRate=10.0%
- p50=775ms · p95=871ms · max=871ms · min=431ms
- byStatus: `{"0":1,"302":9}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Cleanup
```json
{
  "mode": "sandbox-ledger",
  "reason": "Giao dịch simulator không xóa qua API QA — kiểm Transactions theo remark prefix.",
  "posted": 15,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
