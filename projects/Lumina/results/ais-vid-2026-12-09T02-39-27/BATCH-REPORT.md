# Báo cáo kiểm thử — Lumina AIS-VID (Tạo video)

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Target dự kiến (AIS-VID): https://lumina-qctechnology.ddns.me
- Commit / checklist: 1ca01f8545b0
- Tài khoản: user_A
- Thời điểm: ais-vid-2026-12-09T02-39-27
- Run ID: ais-vid-2026-12-09T02-39-27 | Môi trường: uat
- Tiến độ: 3  ·  PASS 3 · FAIL 0 · BLOCKED 0 · WAITING_HUMAN 0 · INVALIDATED 0
- Gen đã dùng: 0/18
- Cổng dụng cụ đo: ĐẠT (login+quota video+textarea) · Lane: ui · T2 Playwright

## Giới hạn của phép đo này
- Không chấm nội dung video (HYBRID → người trên sheet Manual).
- Không mô phỏng hết giây / tắt feature / mất mạng / Edge·Firefox — các case đó BLOCKED.
- SLA PERF không có số trong spec → chỉ báo số đo, không chấm đạt/không.
- Assert quota ưu tiên **giây** UI/API remaining_units; lượt remaining_day ghi nhận [MÂU THUẪN].

## FAIL

## BLOCKED

## WAITING_HUMAN (đã để data trên UAT)

## PASS
AIS-VID-FUNC-002, AIS-VID-FUNC-005, AIS-VID-FUNC-006

## Dọn dẹp
- SKIP_CLEANUP: false
- Đã dọn AUTO: 5
- Giữ HYBRID/leave: 0

## Bài học UI / TC đề xuất
| L1 | UI quota video tính giây (remaining_units); API còn song song remaining_day lượt | QUOTA-001/002 |
| L2 | Chế độ đầu–cuối hiện 2 slot; tham chiếu dùng ghim jpg/png/mp4 | FUNC-002/003 |

## Sổ câu hỏi