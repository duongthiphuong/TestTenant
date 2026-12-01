# CCU HKG — 04-mo-tai-lieu · N người mở/tải cùng 1 tài liệu

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:38:12.300Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 04-mo-tai-lieu
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=203ms · p95=203ms · max=203ms · min=203ms
- byStatus: `{"200":1}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=213ms · p95=218ms · max=218ms · min=199ms
- byStatus: `{"200":5}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=226ms · p95=237ms · max=237ms · min=202ms
- byStatus: `{"200":10}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Cleanup
```json
{
  "deleteStatus": 403,
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
