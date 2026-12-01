# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T10:49:12.421Z
- Tài khoản admin (alias): quantri
- Unique identities: 300
- Scenario: 02-vao-phong
- Label CCU: CCU thật (300 danh tính)

## Ramp VU=180

- n=180 · ok=180 · errors=0 · errorRate=0.0%
- p50=8695ms · p95=8990ms · max=9066ms · min=6705ms
- byStatus: `{"200":180}`
- Ghi chú: meetingId=6643253a-df0f-54f8-66c8-39cf429d8398; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=210

- n=210 · ok=205 · errors=5 · errorRate=2.4%
- p50=27969ms · p95=28685ms · max=28780ms · min=26053ms
- byStatus: `{"200":205,"404":5}`
- Ghi chú: meetingId=6643253a-df0f-54f8-66c8-39cf429d8398; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=240

- n=240 · ok=239 · errors=1 · errorRate=0.4%
- p50=24799ms · p95=25201ms · max=25238ms · min=22476ms
- byStatus: `{"200":239,"404":1}`
- Ghi chú: meetingId=6643253a-df0f-54f8-66c8-39cf429d8398; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=270

- n=270 · ok=270 · errors=0 · errorRate=0.0%
- p50=4948ms · p95=5606ms · max=5635ms · min=2669ms
- byStatus: `{"200":270}`
- Ghi chú: meetingId=6643253a-df0f-54f8-66c8-39cf429d8398; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=300

- n=300 · ok=250 · errors=50 · errorRate=16.7%
- p50=29320ms · p95=30314ms · max=30346ms · min=27395ms
- byStatus: `{"200":250,"404":5,"500":45}`
- Ghi chú: meetingId=6643253a-df0f-54f8-66c8-39cf429d8398; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
