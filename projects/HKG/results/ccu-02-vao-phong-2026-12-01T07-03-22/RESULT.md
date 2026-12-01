# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:03:22.951Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 02-vao-phong
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=400ms · p95=400ms · max=400ms · min=400ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=9742253a-264e-a548-7986-7d60eb64be28; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=405ms · p95=425ms · max=425ms · min=371ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=9742253a-264e-a548-7986-7d60eb64be28; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=465ms · p95=506ms · max=517ms · min=400ms
- byStatus: `{"200":25}`
- Ghi chú: meetingId=9742253a-264e-a548-7986-7d60eb64be28; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=801ms · p95=848ms · max=862ms · min=684ms
- byStatus: `{"200":50}`
- Ghi chú: meetingId=9742253a-264e-a548-7986-7d60eb64be28; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
