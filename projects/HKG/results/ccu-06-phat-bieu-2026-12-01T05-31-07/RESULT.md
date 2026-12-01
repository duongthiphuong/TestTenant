# CCU HKG — 06-phat-bieu · N người phát biểu cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:31:07.549Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 06-phat-bieu
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=1687ms · p95=1687ms · max=1687ms · min=1687ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=4242253a-4fd9-0501-4024-687e0f885842

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=360ms · p95=396ms · max=396ms · min=185ms
- byStatus: `{"200":5}`
- Ghi chú: meetingId=4242253a-4fd9-0501-4024-687e0f885842

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=246ms · p95=293ms · max=293ms · min=244ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=4242253a-4fd9-0501-4024-687e0f885842

## Cleanup
```json
{
  "deleteStatus": 403
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
