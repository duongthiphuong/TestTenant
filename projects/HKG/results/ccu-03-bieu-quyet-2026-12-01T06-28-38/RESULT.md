# CCU HKG — 03-bieu-quyet · N người biểu quyết cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:28:38.252Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 03-bieu-quyet
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=212ms · p95=212ms · max=212ms · min=212ms
- byStatus: `{"200":1}`
- Ghi chú: surveyId=2a325748-d578-40e0-9180-ca0dfbb3a201

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=184ms · p95=198ms · max=198ms · min=171ms
- byStatus: `{"200":10}`
- Ghi chú: surveyId=2a325748-d578-40e0-9180-ca0dfbb3a201

## Ramp VU=25

- n=25 · ok=10 · errors=15 · errorRate=60.0%
- p50=241ms · p95=290ms · max=306ms · min=105ms
- byStatus: `{"200":10,"403":15}`
- Ghi chú: surveyId=2a325748-d578-40e0-9180-ca0dfbb3a201

## Ramp VU=50

- n=50 · ok=10 · errors=40 · errorRate=80.0%
- p50=274ms · p95=324ms · max=334ms · min=128ms
- byStatus: `{"200":10,"403":40}`
- Ghi chú: surveyId=2a325748-d578-40e0-9180-ca0dfbb3a201

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
