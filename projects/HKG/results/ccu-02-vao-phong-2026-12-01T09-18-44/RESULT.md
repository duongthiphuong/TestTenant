# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:18:44.125Z
- Tài khoản admin (alias): quantri
- Unique identities: 150
- Scenario: 02-vao-phong
- Label CCU: CCU thật (150 danh tính)

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=3081ms · p95=3291ms · max=3331ms · min=2992ms
- byStatus: `{"200":80}`
- Ghi chú: meetingId=1343253a-c655-4800-e09d-97bf2619d877; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=100

- n=100 · ok=100 · errors=0 · errorRate=0.0%
- p50=1510ms · p95=1596ms · max=1605ms · min=1414ms
- byStatus: `{"200":100}`
- Ghi chú: meetingId=1343253a-c655-4800-e09d-97bf2619d877; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=120

- n=120 · ok=120 · errors=0 · errorRate=0.0%
- p50=2046ms · p95=2171ms · max=2175ms · min=1762ms
- byStatus: `{"200":120}`
- Ghi chú: meetingId=1343253a-c655-4800-e09d-97bf2619d877; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=150

- n=150 · ok=150 · errors=0 · errorRate=0.0%
- p50=2146ms · p95=2394ms · max=2424ms · min=1852ms
- byStatus: `{"200":150}`
- Ghi chú: meetingId=1343253a-c655-4800-e09d-97bf2619d877; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
