# CCU HKG — 04-mo-tai-lieu · N người mở/tải cùng 1 tài liệu

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:45:38.295Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 04-mo-tai-lieu
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=279ms · p95=279ms · max=279ms · min=279ms
- byStatus: `{"200":1}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=252ms · p95=283ms · max=283ms · min=227ms
- byStatus: `{"200":10}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=232ms · p95=256ms · max=257ms · min=166ms
- byStatus: `{"200":25}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=213ms · p95=257ms · max=279ms · min=157ms
- byStatus: `{"200":50}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=456ms · p95=498ms · max=509ms · min=258ms
- byStatus: `{"200":80}`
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
