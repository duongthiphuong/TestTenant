# CCU HKG — 04-mo-tai-lieu · N người mở/tải cùng 1 tài liệu

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:32:15.634Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 04-mo-tai-lieu
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=219ms · p95=219ms · max=219ms · min=219ms
- byStatus: `{"200":1}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=199ms · p95=269ms · max=269ms · min=135ms
- byStatus: `{"200":10}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=192ms · p95=227ms · max=238ms · min=151ms
- byStatus: `{"200":25}`
- Ghi chú: file=QA-AUTOTEST-CCU-doc.txt; đo get-document-topics

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=215ms · p95=256ms · max=262ms · min=188ms
- byStatus: `{"200":50}`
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
