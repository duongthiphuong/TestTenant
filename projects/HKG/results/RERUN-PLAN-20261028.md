# Kế hoạch chạy lại HKG — 2026-10-28

## Phạm vi (QA)

| Giữ lại / không chạy | Lý do |
|---|---|
| Nhắn tin (62 ID) | Phase sau (D-88) → đã `EXCLUDED` |
| Case đợt bỏ chủ đề / mô hình nhóm mới (~57) | Chưa run theo chỉ đạo; chờ case/runner mới (D-78) |

| Chạy | Số (ước) |
|---|---:|
| SECURITY_NOT_EXECUTED | 21 |
| INVALIDATED / CONFIRMED_NEEDS_MEASUREMENT | ~65 |
| BLOCKED còn lại (không chat, không phụ thuộc chủ đề) | ~345 |

Chi tiết ID: `results/rerun-queue-20261028.json`.

## Lane

- `testproject.yml` → `lanes.security: true` (lượt này QA gọi tên).
- Runner: thêm `--security` hoặc `HKG_LANE_SECURITY=1`.

## Lệnh mẫu

```bat
node --use-system-ca projects/HKG/run-w2-dsp-rest.js HKG_DSP_51 --security
node --use-system-ca projects/HKG/run-w5-plp.js HKG_PLP_59,HKG_PLP_60,HKG_PLP_62,HKG_PLP_63 --security
node --use-system-ca projects/HKG/run-w5-plb.js HKG_PLB_34,HKG_PLB_72,HKG_PLB_73 --security
node --use-system-ca projects/HKG/run-w6-sdc-rest.js HKG_SDC_118,HKG_SDC_119 --security
```

Blocked/remeasure: truyền `ONLY=` theo prefix trong queue (UQ, DBP, DHP, KL, …).

## Lưu ý

- Nhiều case [security] mới chỉ **mở cổng** — chưa có thân handler → sẽ BLOCKED/TOOL hoặc cần bổ sung script.
- Sau mỗi wave: dọn `QA-AUTOTEST`, rồi `node projects/HKG/sync-run-status.js` **chỉ khi** không sợ ghi đè chốt D-99; nếu có PASS QA trên FAIL thô thì regen từ cases như đã làm.
