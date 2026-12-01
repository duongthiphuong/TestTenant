# CCU HKG — 05-nhieu-phien · Nhiều phiên họp cùng lúc khác địa điểm

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- URL: https://imeeting-qc.qchub.vn
- API origin: https://imeeting.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T05:29:27.637Z
- Tài khoản admin (alias): quantri
- Unique identities: 10
- Scenario: 05-nhieu-phien
- Label CCU: CCU thật (10 danh tính)

## Ramp VU=1

- n=1 · ok=1 · errors=0 · errorRate=0.0%
- p50=311ms · p95=311ms · max=311ms · min=311ms
- byStatus: `{"200":1}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=5

- n=5 · ok=5 · errors=0 · errorRate=0.0%
- p50=443ms · p95=448ms · max=448ms · min=435ms
- byStatus: `{"200":5}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Ramp VU=10

- n=10 · ok=10 · errors=0 · errorRate=0.0%
- p50=558ms · p95=594ms · max=594ms · min=540ms
- byStatus: `{"200":10}`
- Ghi chú: meetings=[TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa | [TEST QC] Phòng 02 | [TEST QC] Phòng 01 sửa

## Cleanup
```json
{
  "deleteStatus": 403,
  "deleted": 5,
  "left": 5
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
