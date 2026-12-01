# CCU HKG — 05-nhieu-phien · Nhiều phiên họp cùng lúc khác địa điểm

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T06:51:34.005Z
- Tài khoản admin (alias): quantri
- Unique identities: 50
- Scenario: 05-nhieu-phien
- Label CCU: CCU thật (50 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=465ms · p95=465ms · max=465ms · min=465ms
- byStatus: `{"200":1}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=351ms · p95=390ms · max=390ms · min=312ms
- byStatus: `{"200":10}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=25

- n=25 · ok=25 · errors=0 · errorRate=0.0%
- p50=477ms · p95=717ms · max=720ms · min=438ms
- byStatus: `{"200":25}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=50

- n=50 · ok=50 · errors=0 · errorRate=0.0%
- p50=581ms · p95=611ms · max=621ms · min=411ms
- byStatus: `{"200":50}`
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
