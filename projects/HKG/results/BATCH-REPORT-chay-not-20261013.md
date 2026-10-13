# Báo cáo lượt chạy nốt — HKG wave 4–7 · 2026-10-13

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net (khớp `testproject.yml`) · commit repo `c933c09` (+ thay đổi chưa commit) · bundle `app-DGInWKRp.js`
- Thời điểm: 2026-10-13 14:47 → 17:40 (giờ máy, GMT+7)
- Tài khoản (alias): `admin_A` · `chu_tri` · `thu_ky` · `ho_tro` · `thanh_vien` · `quan_ly` · `nguoi_duyet_tl` · `nguoi_uy_quyen`
- Cổng dụng cụ đo: ĐẠT (selftest 29/29) · Cổng môi trường: ĐẠT (`results/env-gate-2026-10-13T07-45-10`, 6 vai trò đăng nhập; `chu_tri/ho_tro/thu_ky/thanh_vien` bị chặn khỏi «Loại phiên họp» như đã biết)
- Log chuỗi chạy: `results/_logs/chain1*.log`, `chain2-w4-s4.log`

## Giới hạn của phép đo này
- **Lane security KHÔNG chạy** (chưa được gọi tên trong lượt này).
- **NOT-RUN không phải PASS**: wave 5 còn 297 case chưa có kịch bản tự động; wave 6/7 còn nhiều case tương tự (chưa gộp số chính xác). Chưa đo được gì về các case này.
- Số PASS/FAIL/BLOCKED dưới đây đếm từ log từng script; số trong `BATCH-REPORT.md` của từng lượt là bản chính thức nếu lệch.
- Wave 2, wave 3 và wave 1 P3 **không chạy lại** trong lượt này (các script hiện có đã chạy hết phần tự động được ở lượt trước).

## Kết quả theo script
| Script | PASS | FAIL | BLOCKED | Ghi chú |
|---|---|---|---|---|
| W5 Phiếu P1–P3 | 22 | 5 | 1 | 297 NOT-RUN (chưa có kịch bản) + 8 security |
| W6 Giấy mời (GME) | 9 | 9 | 3 | |
| W6 Kết luận (KL) | 11 | 5 | 0 | 10 NOT-RUN |
| W6 Sơ đồ chỗ ngồi (SDC) | 5 | 5 | 11 | 9 BLOCKED là `locator.click Timeout` = lỗi dụng cụ đo |
| W6 Thư viện tài liệu (TVT) | 11 | 3 | 1 | 17 NOT-RUN |
| W7 Đăng nhập (DN) | 17 | 0 | 3 | 5 NOT-RUN |
| W7 Lịch họp (LH) | 17 | 1 | 4 | |
| W7 Nhắn tin & Hỗ trợ (NTH) | 1 | 0 | 18 | icon nhắn tin / nút tạo yêu cầu hỗ trợ không có trên UI |
| W7 Phân quyền (PQ) | 7 | 3 | 9 | 29 NOT-RUN |
| W7 Trang chủ (TCH) | 10 | 3 | 0 | |
| W4 Trong phiên - Tài liệu (TLP) chạy lại | 1 | 10 | 6 | 7 OBSERVED — xem mục dưới |

## Đọc đúng các con số
1. **W4 TLP: 10 FAIL là MỘT nguyên nhân, không phải 10 lỗi.** Tải file trong phòng họp trả `statusCode 415` ngay cả khi site ổn định (kết quả lần trước ghi lúc site sắp sập — nay tái hiện lại, loại trừ giả thuyết «do sập»). Theo `w4-s4-CIRCUIT-BREAK.md` thì trước đó toast là «Chức năng đang phát triển». Nhãn tạm: `Unknown` — Dev/BA xác nhận có phải tính năng chưa hoàn thiện hay lỗi; cùng thao tác ở form «Cập nhật phiên họp» chạy bình thường. Chưa loại trừ hẳn do `setInputFiles` của Playwright → QA nên thử tay một lần. **Không log bug (H-02).**
2. **W6 SDC / TLP: BLOCKED do `locator.click Timeout` = TOOL**, không phải lỗi sản phẩm; cần dò lại selector rồi chạy lại.
3. **TLP_81, 82: BLOCKED TOOL** — Playwright không nhận buffer >50MB; cần ghi file ra đĩa rồi truyền đường dẫn.
4. **Menu «Khách mời» lộ cho `chu_tri` / `thu_ky`** (PQ_01, PQ_02, PQ_07, TCH_10): cùng họ lỗi phân quyền menu, ứng viên bug — chờ QA xác nhận (H-02).
5. **NTH 18 BLOCKED** ghi «tính năng chưa phát triển» — cần BA xác nhận có đúng không (`blockedCause = FEATURE`).

## Dọn dẹp (D-01 / D-02)
- Đầu lượt: dọn 6 phiên sót từ các lượt bị bỏ giữa chừng (`NTH_ALL`, `KLP1`, `KLP1 B`, `P2_B2` ×3), đọc lại còn 0.
- Cuối lượt: phiên `QA-AUTOTEST*` còn lại chỉ gồm 3 fixture đã đăng ký (`FIX-QC`, `FIX-QC2`, `SEED-KEEP-SOURCE`) và 2 phiên `VDP_37`, `VDP_43` ở trạng thái Hoàn thành **không xóa được** (Q-HKG-106).
- **Chưa quét lại:** thư viện tài liệu cá nhân, mẫu/phiếu biểu quyết, người dùng. Chỉ phiên họp được kiểm bằng OData sau lượt.

## Việc còn lại sau lượt này
- Viết kịch bản cho các case NOT-RUN (wave 5: 297, wave 6/7: nhiều case) — cần QA quyết định có đầu tư không.
- Dò lại selector SDC / TLP rồi chạy lại các BLOCKED TOOL.
- Lane security: chờ QA gọi tên.
- Chốt vụ 3 phòng họp thật bị xóa nhầm (lượt 2026-10-12).
- Các BLOCKED chờ dev/BA: D-26 `availableUsers` 500, 302 của `chu_tri`/`thu_ky`, thiếu API dựng phiên Chờ duyệt/Đã hủy, ngưỡng MAX_*.
- Cập nhật README (wave 4–7 đã sinh TC) và `decisions.md`/`pending/` theo K-03 — chưa làm trong lượt này.
