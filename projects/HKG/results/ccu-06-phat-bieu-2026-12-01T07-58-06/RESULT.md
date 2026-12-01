# CCU HKG — 06-phat-bieu · N người phát biểu cùng lúc

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:58:06.831Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 06-phat-bieu
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=188ms · p95=188ms · max=188ms · min=188ms
- byStatus: `{"200":1}`
- Ghi chú: meetingId=c942253a-0c6b-8a56-9894-1f33113aade9

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=254ms · p95=264ms · max=264ms · min=234ms
- byStatus: `{"200":10}`
- Ghi chú: meetingId=c942253a-0c6b-8a56-9894-1f33113aade9

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=169ms · p95=196ms · max=224ms · min=98ms
- byStatus: `{"200":25}`
- Ghi chú: meetingId=c942253a-0c6b-8a56-9894-1f33113aade9

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=204ms · p95=317ms · max=341ms · min=165ms
- byStatus: `{"200":50}`
- Ghi chú: meetingId=c942253a-0c6b-8a56-9894-1f33113aade9

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=217ms · p95=230ms · max=244ms · min=206ms
- byStatus: `{"200":80}`
- Ghi chú: meetingId=c942253a-0c6b-8a56-9894-1f33113aade9

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
