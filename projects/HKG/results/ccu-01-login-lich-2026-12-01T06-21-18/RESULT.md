# CCU HKG — 01-login-lich · Đăng nhập + mở lịch/phiên

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:21:18.544Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 01-login-lich
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=484ms · p95=484ms · max=484ms · min=484ms
- byStatus: `{"200":1}`
- Ghi chú: loginOk=1/1; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=301ms · p95=340ms · max=340ms · min=256ms
- byStatus: `{"200":10}`
- Ghi chú: loginOk=10/10; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=530ms · p95=549ms · max=549ms · min=422ms
- byStatus: `{"200":25}`
- Ghi chú: loginOk=25/25; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=441ms · p95=518ms · max=614ms · min=259ms
- byStatus: `{"200":50}`
- Ghi chú: loginOk=50/50; đo GET Meetings (+ meeting-config fallback)

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
