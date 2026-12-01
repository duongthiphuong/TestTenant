# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:25:51.455Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 02-vao-phong
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=606ms · p95=606ms · max=606ms · min=606ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=3e42253a-bf08-2302-91f1-9203e616cb60

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=468ms · p95=516ms · max=516ms · min=453ms
- byStatus: `{"200":5}`
- Ghi chú: meetingId=3e42253a-bf08-2302-91f1-9203e616cb60

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=649ms · p95=706ms · max=706ms · min=612ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=3e42253a-bf08-2302-91f1-9203e616cb60

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
