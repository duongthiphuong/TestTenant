# CCU HKG — 06-phat-bieu · N người phát biểu cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:39:57.606Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 06-phat-bieu
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=171ms · p95=171ms · max=171ms · min=171ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=8142253a-bbdd-1676-9b0d-e639dfb79ab9

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=356ms · p95=376ms · max=376ms · min=335ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=8142253a-bbdd-1676-9b0d-e639dfb79ab9

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=167ms · p95=201ms · max=214ms · min=91ms
- byStatus: `{"200":25}`
- Ghi chú: meetingId=8142253a-bbdd-1676-9b0d-e639dfb79ab9

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=176ms · p95=230ms · max=233ms · min=89ms
- byStatus: `{"200":50}`
- Ghi chú: meetingId=8142253a-bbdd-1676-9b0d-e639dfb79ab9

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
