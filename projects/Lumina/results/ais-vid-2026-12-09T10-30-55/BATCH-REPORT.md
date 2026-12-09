# Báo cáo kiểm thử — Lumina AIS-VID (Tạo video)

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Target dự kiến (AIS-VID): https://lumina-qctechnology.ddns.me
- Commit / checklist: 1ca01f8545b0
- Tài khoản: user_A
- Thời điểm: ais-vid-2026-12-09T10-30-55
- Run ID: ais-vid-2026-12-09T10-30-55 | Môi trường: uat
- Tiến độ: 5  ·  PASS 0 · FAIL 0 · BLOCKED 0 · WAITING_HUMAN 5 · INVALIDATED 0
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
- AIS-VID-VI-001: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
- AIS-VID-VI-002: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
- AIS-VID-VI-003: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
- AIS-VID-VI-004: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
- AIS-VID-VI-005: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung

## PASS
(chưa)

## Dọn dẹp
- SKIP_CLEANUP: false
- Đã dọn AUTO: 10
- Giữ HYBRID/leave: 10
  - AIS-VID-VI-001: prompt=QA-AUTOTEST AIS-VID-VI-001 Đoàn khách đi trên đường làng xanh, núi đá vôi phía x · vids=1 · Δsec=5
  - AIS-VID-VI-001: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
  - AIS-VID-VI-002: prompt=QA-AUTOTEST AIS-VID-VI-002 CẢNH LÀNG QUÊ VIỆT NAM BUỔI SỚM · vids=1 · Δsec=5
  - AIS-VID-VI-002: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
  - AIS-VID-VI-003: prompt=QA-AUTOTEST AIS-VID-VI-003 cảnh làng quê việt nam buổi sớm, lúa xanh · vids=1 · Δsec=5
  - AIS-VID-VI-003: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
  - AIS-VID-VI-004: prompt=QA-AUTOTEST AIS-VID-VI-004 banner chữ «Đoàn kết — Đổi mới» rõ nét · vids=1 · Δsec=5
  - AIS-VID-VI-004: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
  - AIS-VID-VI-005: prompt=QA-AUTOTEST AIS-VID-VI-005 phong cảnh Hội An. Không hiển thị text trong video · vids=1 · Δsec=5
  - AIS-VID-VI-005: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung

## Bài học UI / TC đề xuất
| L1 | UI quota video tính giây (remaining_units); API còn song song remaining_day lượt | QUOTA-001/002 |
| L2 | Chế độ đầu–cuối hiện 2 slot; tham chiếu dùng ghim jpg/png/mp4 | FUNC-002/003 |

## Sổ câu hỏi