# CCU HKG — 05-nhieu-phien · Nhiều phiên họp cùng lúc khác địa điểm

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T07:51:16.600Z
- Tài khoản admin (alias): quantri
- Unique identities: 80
- Scenario: 05-nhieu-phien
- Label CCU: CCU thật (80 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=396ms · p95=396ms · max=396ms · min=396ms
- byStatus: `{"200":1}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=429ms · p95=475ms · max=475ms · min=398ms
- byStatus: `{"200":10}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=593ms · p95=630ms · max=630ms · min=553ms
- byStatus: `{"200":25}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=626ms · p95=734ms · max=755ms · min=551ms
- byStatus: `{"200":50}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=80

- n=80 · ok=80 · errors=0 · errorRate=0.0%
- p50=983ms · p95=1083ms · max=1093ms · min=693ms
- byStatus: `{"200":80}`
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
