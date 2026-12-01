# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:34:26.450Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 02-vao-phong
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=450ms · p95=450ms · max=450ms · min=450ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=b342253a-e5bd-9428-5743-907369e81b9d; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=577ms · p95=663ms · max=663ms · min=530ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=b342253a-e5bd-9428-5743-907369e81b9d; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=722ms · p95=781ms · max=787ms · min=678ms
- byStatus: `{"200":25}`
- Ghi chú: meetingId=b342253a-e5bd-9428-5743-907369e81b9d; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=630ms · p95=681ms · max=690ms · min=568ms
- byStatus: `{"200":50}`
- Ghi chú: meetingId=b342253a-e5bd-9428-5743-907369e81b9d; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=1232ms · p95=1329ms · max=1374ms · min=1130ms
- byStatus: `{"200":80}`
- Ghi chú: meetingId=b342253a-e5bd-9428-5743-907369e81b9d; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
