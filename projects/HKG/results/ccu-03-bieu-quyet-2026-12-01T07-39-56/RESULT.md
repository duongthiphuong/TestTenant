# CCU HKG — 03-bieu-quyet · N người biểu quyết cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:39:56.040Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 03-bieu-quyet
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=257ms · p95=257ms · max=257ms · min=257ms
- byStatus: `{"200":1}`
- Ghi chú: surveyId=a22fe1d6-eb7c-49a7-a349-da835f9aaa6b

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=220ms · p95=303ms · max=303ms · min=193ms
- byStatus: `{"200":10}`
- Ghi chú: surveyId=a22fe1d6-eb7c-49a7-a349-da835f9aaa6b

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=165ms · p95=208ms · max=223ms · min=115ms
- byStatus: `{"200":25}`
- Ghi chú: surveyId=a22fe1d6-eb7c-49a7-a349-da835f9aaa6b

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=243ms · p95=275ms · max=283ms · min=161ms
- byStatus: `{"200":50}`
- Ghi chú: surveyId=a22fe1d6-eb7c-49a7-a349-da835f9aaa6b

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=176ms · p95=258ms · max=266ms · min=156ms
- byStatus: `{"200":80}`
- Ghi chú: surveyId=a22fe1d6-eb7c-49a7-a349-da835f9aaa6b

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
