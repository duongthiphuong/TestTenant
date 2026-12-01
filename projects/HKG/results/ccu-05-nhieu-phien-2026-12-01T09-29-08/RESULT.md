# CCU HKG — 05-nhieu-phien · Nhiều phiên họp cùng lúc khác địa điểm

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:29:08.914Z
- Tài khoản admin (alias): quantri
- Unique identities: 150
- Scenario: 05-nhieu-phien
- Label CCU: CCU thật (150 danh tính)

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=1716ms · p95=1815ms · max=1839ms · min=1492ms
- byStatus: `{"200":80}`
- Ghi chú: meetings=5 · locs=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=100

- n=100 · ok=100 · errors=0 · errorRate=0.0%
- p50=1456ms · p95=1576ms · max=1587ms · min=1043ms
- byStatus: `{"200":100}`
- Ghi chú: meetings=5 · locs=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=120

- n=120 · ok=120 · errors=0 · errorRate=0.0%
- p50=1441ms · p95=1559ms · max=1645ms · min=1178ms
- byStatus: `{"200":120}`
- Ghi chú: meetings=5 · locs=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=150

- n=150 · ok=150 · errors=0 · errorRate=0.0%
- p50=1454ms · p95=1849ms · max=1862ms · min=781ms
- byStatus: `{"200":150}`
- Ghi chú: meetings=5 · locs=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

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
