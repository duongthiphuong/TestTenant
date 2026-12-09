# Báo cáo kiểm thử — Lumina AIS-VID (Tạo video)

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Target dự kiến (AIS-VID): https://lumina-qctechnology.ddns.me
- Commit / checklist: 32af615a9bf4
- Tài khoản: user_A
- Thời điểm: ais-vid-2026-12-09T10-53-43
- Run ID: ais-vid-2026-12-09T10-53-43 | Môi trường: uat
- Tiến độ: 6  ·  PASS 4 · FAIL 0 · BLOCKED 0 · WAITING_HUMAN 2 · INVALIDATED 0
- Gen đã dùng: 5/18
- Cổng dụng cụ đo: ĐẠT (login+quota video+textarea) · Lane: ui · T2 Playwright

## Giới hạn của phép đo này
- Không chấm nội dung video (HYBRID → người trên sheet Manual).
- Không mô phỏng hết giây / tắt feature / mất mạng / Edge·Firefox — các case đó BLOCKED.
- SLA PERF không có số trong spec → chỉ báo số đo, không chấm đạt/không.
- Assert quota ưu tiên **giây** UI/API remaining_units; lượt remaining_day ghi nhận [MÂU THUẪN].

## FAIL

## BLOCKED

## WAITING_HUMAN (đã để data trên UAT)
- AIS-VID-VI-006: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
- AIS-VID-XMOD-002: Bấm khu vực thông báo — vẫn trên Tạo video

## PASS
AIS-VID-PERF-001, AIS-VID-QUOTA-003, AIS-VID-STATE-001, AIS-VID-VAL-011

## Dọn dẹp
- SKIP_CLEANUP: false
- Đã dọn AUTO: 0
- Giữ HYBRID/leave: 4
  - AIS-VID-VI-006: prompt=QA-AUTOTEST AIS-VID-VI-006 tracking shot along a Vietnamese village road, ánh nắ · vids=1 · Δsec=5
  - AIS-VID-VI-006: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
  - AIS-VID-XMOD-002: Bấm khu vực thông báo — vẫn trên Tạo video
  - AIS-VID-STATE-001: busy-check only · may still be generating

## Bài học UI / TC đề xuất
| L1 | UI quota video tính giây (remaining_units); API còn song song remaining_day lượt | QUOTA-001/002 |
| L2 | Chế độ đầu–cuối hiện 2 slot; tham chiếu dùng ghim jpg/png/mp4 | FUNC-002/003 |

## Sổ câu hỏi