# CCU HKG — 07-ghi-chu · N người ghi chú cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:32:48.701Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 07-ghi-chu
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=0 · errors=1 · errorRate=100.0%
- p50=177ms · p95=177ms · max=177ms · min=177ms
- byStatus: `{"404":1}`
- Ghi chú: Có thể BLOCKED endpoint ghi chú — không khớp contract API trên product-qc; xem byStatus

## Ramp VU=5

- n=5 · ok=0 · errors=5 · errorRate=100.0%
- p50=194ms · p95=202ms · max=202ms · min=178ms
- byStatus: `{"404":5}`
- Ghi chú: Có thể BLOCKED endpoint ghi chú — không khớp contract API trên product-qc; xem byStatus

## Ramp VU=10

- n=10 · ok=0 · errors=10 · errorRate=100.0%
- p50=184ms · p95=233ms · max=233ms · min=172ms
- byStatus: `{"404":10}`
- Ghi chú: Có thể BLOCKED endpoint ghi chú — không khớp contract API trên product-qc; xem byStatus

## Cleanup
```json
{
  "deleteStatus": 403
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
