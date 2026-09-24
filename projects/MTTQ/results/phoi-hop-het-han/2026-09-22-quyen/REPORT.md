# Đo: hết hạn phối hợp → ĐVPH còn quyền gì? — 2026-09-22

## Dấu vân tay (E-02)

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| HS | `KN-20260922-0ED0B030` |
| ĐVPH | `QA-AT-so-congthuong` |
| Hạn | đã đặt về `2026-09-21` (hôm nay `2026-09-22`) |

## Kết quả nhanh

### Trước Tiếp nhận (hạn đã qua)

| Hạng mục | Quan sát |
|---|---|
| Còn thấy HS | có |
| Form/nút tiến độ · file | **không** |
| Nút còn hiện | Tiếp nhận · Hủy · Sửa |
| Handlers | `StartAssignment`, `ProcessingHistoryPartial`, `RoutingStepHistoryPartial` |

### Thử Tiếp nhận dù hết hạn

| | |
|---|---|
| Bấm Tiếp nhận | **thành công** (`clicked=true`) |
| Sau Tiếp nhận | hiện **Cập nhật tiến độ** · **Hoàn thành** · `input[type=file]` |
| Handlers sau nhận | `UpdateAssignmentProgress`, `CompleteAssignment`, … |

→ Hết hạn **ngày** phối hợp **không chặn** xem HS, **không chặn** Tiếp nhận, **không chặn** quyền ghi sau khi đã nhận.

## Evidence
`results/phoi-hop-het-han/2026-09-22-quyen/evidence/` · `tiep-nhan-try.json`
