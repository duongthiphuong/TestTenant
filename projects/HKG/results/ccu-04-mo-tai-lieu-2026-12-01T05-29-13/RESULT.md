# CCU HKG — 04-mo-tai-lieu · N người mở/tải cùng 1 tài liệu

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:29:13.973Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 04-mo-tai-lieu
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=0 · errors=1 · errorRate=100.0%
- p50=0ms · p95=0ms · max=0ms · min=0ms
- byStatus: `{"0":1}`
- Ghi chú: BLOCKED attach doc: {"ok":false,"status":404,"fileUrl":"MeetingDocumentTopic/6ae72f04-6385-4e70-9f0c-f1bab9ed3b9b.txt","fileId":"6ae72f04-6385-4e70-9f0c-f1bab9ed3b9b","displayName":"QA-AUTOTEST-CCU-doc.txt"}

## Ramp VU=5

- n=1 · ok=0 · errors=1 · errorRate=100.0%
- p50=0ms · p95=0ms · max=0ms · min=0ms
- byStatus: `{"0":1}`
- Ghi chú: BLOCKED attach doc: {"ok":false,"status":404,"fileUrl":"MeetingDocumentTopic/6ae72f04-6385-4e70-9f0c-f1bab9ed3b9b.txt","fileId":"6ae72f04-6385-4e70-9f0c-f1bab9ed3b9b","displayName":"QA-AUTOTEST-CCU-doc.txt"}

## Ramp VU=10

- n=1 · ok=0 · errors=1 · errorRate=100.0%
- p50=0ms · p95=0ms · max=0ms · min=0ms
- byStatus: `{"0":1}`
- Ghi chú: BLOCKED attach doc: {"ok":false,"status":404,"fileUrl":"MeetingDocumentTopic/6ae72f04-6385-4e70-9f0c-f1bab9ed3b9b.txt","fileId":"6ae72f04-6385-4e70-9f0c-f1bab9ed3b9b","displayName":"QA-AUTOTEST-CCU-doc.txt"}

## Cleanup
```json
{
  "deleteStatus": 403
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
