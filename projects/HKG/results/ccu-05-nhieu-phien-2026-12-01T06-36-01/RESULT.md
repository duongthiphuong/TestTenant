# CCU HKG — 05-nhieu-phien · Nhiều phiên họp cùng lúc khác địa điểm

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:36:01.264Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 05-nhieu-phien
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=354ms · p95=354ms · max=354ms · min=354ms
- byStatus: `{"200":1}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=427ms · p95=460ms · max=460ms · min=368ms
- byStatus: `{"200":10}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=25

- n=25 · ok=10 · errors=15 · errorRate=60.0%
- p50=835ms · p95=880ms · max=897ms · min=708ms
- byStatus: `{"200":10,"403":15}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=50

- n=50 · ok=10 · errors=40 · errorRate=80.0%
- p50=1374ms · p95=1512ms · max=1519ms · min=1058ms
- byStatus: `{"200":10,"403":40}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Cleanup
```json
{
  "deleted": 5,
  "results": [
    {
      "deleteStatus": 403,
      "verifiedGone": false
    },
    {
      "deleteStatus": 403,
      "verifiedGone": false
    },
    {
      "deleteStatus": 403,
      "verifiedGone": false
    },
    {
      "deleteStatus": 403,
      "verifiedGone": false
    },
    {
      "deleteStatus": 403,
      "verifiedGone": false
    }
  ]
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
