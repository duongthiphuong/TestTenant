# CCU HKG — 02-vao-phong · N người vào phòng họp đang diễn ra

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T11:16:16.657Z
- Tài khoản admin (alias): quantri
- Unique identities: 300
- Scenario: 02-vao-phong
- Label CCU: CCU thật (300 danh tính)

## Ramp VU=280

- n=280 · ok=280 · errors=0 · errorRate=0.0%
- p50=17694ms · p95=17943ms · max=18052ms · min=7138ms
- byStatus: `{"200":280}`
- Ghi chú: meetingId=7e43253a-76e4-5722-4086-bd225c9d41e3; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=290

- n=290 · ok=213 · errors=77 · errorRate=26.6%
- p50=37248ms · p95=37658ms · max=37679ms · min=35783ms
- byStatus: `{"200":213,"404":57,"500":20}`
- Ghi chú: meetingId=7e43253a-76e4-5722-4086-bd225c9d41e3; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Ramp VU=300

- n=300 · ok=283 · errors=17 · errorRate=5.7%
- p50=22464ms · p95=22749ms · max=22903ms · min=21126ms
- byStatus: `{"200":283,"404":17}`
- Ghi chú: meetingId=7e43253a-76e4-5722-4086-bd225c9d41e3; ok chỉ khi cả meeting-config và odata Meetings đều 2xx

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
