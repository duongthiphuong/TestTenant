# CCU HKG — 07-ghi-chu · N người ghi chú cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:39:50.323Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 07-ghi-chu
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=435ms · p95=435ms · max=435ms · min=435ms
- byStatus: `{"200":1}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=274ms · p95=334ms · max=334ms · min=273ms
- byStatus: `{"200":5}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=495ms · p95=578ms · max=578ms · min=452ms
- byStatus: `{"200":10}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
