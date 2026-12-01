# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:24:52.799Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 02-vao-phong
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=430ms · p95=430ms · max=430ms · min=430ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=7442253a-0d0e-fb7d-8b9f-28c1e7aca963

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=465ms · p95=473ms · max=473ms · min=457ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=7442253a-0d0e-fb7d-8b9f-28c1e7aca963

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=1267ms · p95=1380ms · max=1382ms · min=888ms
- byStatus: `{"200":10,"403":15}`
- Ghi chú: meetingId=7442253a-0d0e-fb7d-8b9f-28c1e7aca963

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=883ms · p95=970ms · max=986ms · min=701ms
- byStatus: `{"200":10,"403":40}`
- Ghi chú: meetingId=7442253a-0d0e-fb7d-8b9f-28c1e7aca963

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
