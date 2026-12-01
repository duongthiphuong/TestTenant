# CCU HKG — 01-login-lich · Đăng nhập + mở lịch/phiên

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:41:13.783Z
- Tài khoản admin (alias): quantri
- Unique identities: 150
- Scenario: 01-login-lich
- Label CCU: CCU thật (150 danh tính)

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=722ms · p95=790ms · max=798ms · min=634ms
- byStatus: `{"200":80}`
- Ghi chú: loginOk=80/80; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=100

- n=100 · ok=100 · errors=0 · errorRate=0.0%
- p50=423ms · p95=458ms · max=464ms · min=342ms
- byStatus: `{"200":100}`
- Ghi chú: loginOk=100/100; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=120

- n=120 · ok=120 · errors=0 · errorRate=0.0%
- p50=455ms · p95=516ms · max=543ms · min=324ms
- byStatus: `{"200":120}`
- Ghi chú: loginOk=120/120; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=150

- n=150 · ok=150 · errors=0 · errorRate=0.0%
- p50=716ms · p95=771ms · max=777ms · min=535ms
- byStatus: `{"200":150}`
- Ghi chú: loginOk=150/150; đo GET Meetings (+ meeting-config fallback)

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
