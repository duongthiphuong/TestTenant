# Verify #8703 — BLOCKED (TOOL / App)

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8703)  
**Title:** [HKG][App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB) — QA 17/11  
**State khi lấy query:** Ready For Test · Priority 2 · Assigned Phuong  
**Ngày:** 2026-12-03

## Kết luận lượt này

**BLOCKED TOOL** — không verify được trong lane web automation.

- Scope ticket: **App Android** trên MuMu (`com.qc.vpso.ecabinet`), đối chiếu mockup Revamp mobile.
- Không gộp với web #8702.
- Môi trường verify hiện tại của session: Playwright web `imeeting.ddns.net` — không có emulator MuMu / APK attach trong lượt này.

## Việc cần QA làm tay

1. Mở App trên MuMu (cùng build đã deploy fix).
2. Đối chiếu bottom nav 4 tab: Phiên họp · Tài liệu · Thông báo · Cá nhân.
3. Header «Lịch phiên họp», filter ô vuông, card tag loại, chip danh sách, FAB +.
4. Chụp evidence → comment ADO / đóng Done nếu khớp.

## Regression đề xuất (khi App PASS)

- Vòng 1: màn lịch Tháng/Tuần/Ngày + danh sách phiên + chi tiết.
- Không thay bằng verify web #8702.
