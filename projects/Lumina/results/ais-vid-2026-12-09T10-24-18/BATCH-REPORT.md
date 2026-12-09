# Báo cáo kiểm thử — Lumina AIS-VID (Tạo video)

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Target dự kiến (AIS-VID): https://lumina-qctechnology.ddns.me
- Commit / checklist: 1ca01f8545b0
- Tài khoản: user_A
- Thời điểm: ais-vid-2026-12-09T10-24-18
- Run ID: ais-vid-2026-12-09T10-24-18 | Môi trường: uat
- Tiến độ: 2  ·  PASS 0 · FAIL 0 · BLOCKED 0 · WAITING_HUMAN 2 · INVALIDATED 0
- Gen đã dùng: 1/18
- Cổng dụng cụ đo: ĐẠT (login+quota video+textarea) · Lane: ui · T2 Playwright

## Giới hạn của phép đo này
- Không chấm nội dung video (HYBRID → người trên sheet Manual).
- Không mô phỏng hết giây / tắt feature / mất mạng / Edge·Firefox — các case đó BLOCKED.
- SLA PERF không có số trong spec → chỉ báo số đo, không chấm đạt/không.
- Assert quota ưu tiên **giây** UI/API remaining_units; lượt remaining_day ghi nhận [MÂU THUẪN].

## FAIL

## BLOCKED

## WAITING_HUMAN (đã để data trên UAT)
- AIS-VID-STATE-002: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
- AIS-VID-UI-008: Tab qua control — người xác nhận focus ring

## PASS
(chưa)

## Dọn dẹp
- SKIP_CLEANUP: false
- Đã dọn AUTO: 0
- Giữ HYBRID/leave: 3
  - AIS-VID-STATE-002: prompt=QA-AUTOTEST AIS-VID-STATE-002 · vids=1 · Δsec=5
  - AIS-VID-STATE-002: Có video/job · sawBusy=true · Δsec=5 · để người chấm nội dung
  - AIS-VID-UI-008: Tab qua control — người xác nhận focus ring

## Bài học UI / TC đề xuất

## Sổ câu hỏi