# CCU CongDuc payment — 02-ck-truc-tiep · N luồng CK trực tiếp sandbox Balance → product (client Công Đức QC)

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:28:56.336Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 80
- Scenario: 02-ck-truc-tiep
- Label CCU: CCU thật · sandbox Balance multi-session

## Ramp VU=80

- n=80 · ok=77 · errors=3 · errorRate=3.8%
- p50=11020ms · p95=12582ms · max=28262ms · min=3967ms
- byStatus: `{"0":3,"302":77}`
- Ghi chú: Balance POST clientId=3a25426d-e67e-1aa2-296e-72b6591bd8af recvAcct=116002680669; client=Công Đức QC

## Cleanup
```json
{
  "mode": "sandbox-ledger",
  "reason": "Giao dịch simulator không xóa qua API QA — kiểm Transactions theo remark prefix.",
  "posted": 77,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
