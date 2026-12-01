# CCU HKG — 03-bieu-quyet · N người biểu quyết cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:36:40.560Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 03-bieu-quyet
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=194ms · p95=194ms · max=194ms · min=194ms
- byStatus: `{"200":1}`
- Ghi chú: surveyId=770e6c46-62bf-4ab0-b83b-14d042f248c9

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=271ms · p95=421ms · max=421ms · min=185ms
- byStatus: `{"200":5}`
- Ghi chú: surveyId=770e6c46-62bf-4ab0-b83b-14d042f248c9

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=208ms · p95=265ms · max=265ms · min=183ms
- byStatus: `{"200":10}`
- Ghi chú: surveyId=770e6c46-62bf-4ab0-b83b-14d042f248c9

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
