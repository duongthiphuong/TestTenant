# CCU HKG — 07-ghi-chu · N người ghi chú cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T08:04:28.676Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 07-ghi-chu
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=354ms · p95=354ms · max=354ms · min=354ms
- byStatus: `{"200":1}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=287ms · p95=321ms · max=321ms · min=267ms
- byStatus: `{"200":10}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=347ms · p95=372ms · max=383ms · min=243ms
- byStatus: `{"200":25}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=267ms · p95=326ms · max=335ms · min=249ms
- byStatus: `{"200":50}`
- Ghi chú: POST MeetingPersonalNotes không mở trên product-qc (405/404). Đo CCU ghi qua MeetingEvent type=1; GET MeetingPersonalNotes chỉ đối chiếu.

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=435ms · p95=449ms · max=461ms · min=273ms
- byStatus: `{"200":80}`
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
