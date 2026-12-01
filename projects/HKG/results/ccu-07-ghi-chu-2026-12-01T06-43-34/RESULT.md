# CCU HKG — 07-ghi-chu · N người ghi chú cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:43:34.555Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 07-ghi-chu
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=331ms · p95=331ms · max=331ms · min=331ms
- byStatus: `{"200":1}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=268ms · p95=334ms · max=334ms · min=244ms
- byStatus: `{"200":10}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=411ms · p95=474ms · max=498ms · min=198ms
- byStatus: `{"200":25}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=588ms · p95=773ms · max=776ms · min=396ms
- byStatus: `{"200":50}`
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
