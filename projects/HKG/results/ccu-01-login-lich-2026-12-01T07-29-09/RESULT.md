# CCU HKG — 01-login-lich · Đăng nhập + mở lịch/phiên

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:29:09.049Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 01-login-lich
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=488ms · p95=488ms · max=488ms · min=488ms
- byStatus: `{"200":1}`
- Ghi chú: loginOk=1/1; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=360ms · p95=410ms · max=410ms · min=298ms
- byStatus: `{"200":10}`
- Ghi chú: loginOk=10/10; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=337ms · p95=374ms · max=409ms · min=307ms
- byStatus: `{"200":25}`
- Ghi chú: loginOk=25/25; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=295ms · p95=326ms · max=380ms · min=226ms
- byStatus: `{"200":50}`
- Ghi chú: loginOk=50/50; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=405ms · p95=465ms · max=472ms · min=344ms
- byStatus: `{"200":80}`
- Ghi chú: loginOk=80/80; đo GET Meetings (+ meeting-config fallback)

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
