# CCU HKG — 05-nhieu-phien · Nhiều phiên họp cùng lúc khác địa điểm

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:50:47.585Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 05-nhieu-phien
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=1820ms · p95=1876ms · max=1894ms · min=1386ms
- byStatus: `{"200":80}`
- Ghi chú: meetings=10 · locs=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02

## Cleanup
```json
{
  "deleted": 10,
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
