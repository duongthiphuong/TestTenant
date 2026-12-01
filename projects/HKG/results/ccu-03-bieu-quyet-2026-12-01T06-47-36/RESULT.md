# CCU HKG — 03-bieu-quyet · N người biểu quyết cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:47:36.347Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 03-bieu-quyet
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=246ms · p95=246ms · max=246ms · min=246ms
- byStatus: `{"200":1}`
- Ghi chú: surveyId=bfe6ff42-aeb5-414f-b189-ce5b5192b870

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=240ms · p95=344ms · max=344ms · min=196ms
- byStatus: `{"200":10}`
- Ghi chú: surveyId=bfe6ff42-aeb5-414f-b189-ce5b5192b870

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=240ms · p95=265ms · max=265ms · min=120ms
- byStatus: `{"200":25}`
- Ghi chú: surveyId=bfe6ff42-aeb5-414f-b189-ce5b5192b870

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=182ms · p95=256ms · max=264ms · min=133ms
- byStatus: `{"200":50}`
- Ghi chú: surveyId=bfe6ff42-aeb5-414f-b189-ce5b5192b870

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
