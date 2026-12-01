# CCU HKG — 03-bieu-quyet · N người biểu quyết cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:27:36.414Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 03-bieu-quyet
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=0 · errors=1 · errorRate=100.0%
- p50=126ms · p95=126ms · max=126ms · min=126ms
- byStatus: `{"400":1}`
- Ghi chú: surveyId=57cf5099-3b4c-482e-8830-0d5373e9c280

## Ramp VU=5

- n=5 · ok=0 · errors=5 · errorRate=100.0%
- p50=110ms · p95=133ms · max=133ms · min=67ms
- byStatus: `{"400":5}`
- Ghi chú: surveyId=57cf5099-3b4c-482e-8830-0d5373e9c280

## Ramp VU=10

- n=10 · ok=0 · errors=10 · errorRate=100.0%
- p50=60ms · p95=131ms · max=131ms · min=55ms
- byStatus: `{"400":10}`
- Ghi chú: surveyId=57cf5099-3b4c-482e-8830-0d5373e9c280

## Cleanup
```json
{
  "deleteStatus": 403
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
