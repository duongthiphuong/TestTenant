# CCU HKG — 01-login-lich · Đăng nhập + mở lịch/phiên

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:24:13.486Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 01-login-lich
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=649ms · p95=649ms · max=649ms · min=649ms
- byStatus: `{"200":1}`
- Ghi chú: loginOk=1/1; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=490ms · p95=504ms · max=504ms · min=345ms
- byStatus: `{"200":5}`
- Ghi chú: loginOk=5/5; đo GET Meetings (+ meeting-config fallback)

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=384ms · p95=470ms · max=470ms · min=367ms
- byStatus: `{"200":10}`
- Ghi chú: loginOk=10/10; đo GET Meetings (+ meeting-config fallback)

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
