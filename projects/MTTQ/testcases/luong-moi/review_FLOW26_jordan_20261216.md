# Jordan review — FLOW26 (2026-12-16)

Điểm: **6.5/10** · 🔴 2 Critical · 🟡 5 Major · 🟢 3 Minor

Nguồn: blueprint đã duyệt · `.draft_FLOW26.jsonl` (72 TC) · discover `discover-qt-20261216.json` · D-39 · learnings.md (MTTQ PQ-09, R-38, PENDING → không Pass).

**Không sửa TC** — chờ QA chọn mục.

---

## Bảng phát hiện

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Morgan đề xuất sửa thành |
|---|-----|-------|----------|--------|--------------------------|
| 1 | 🔴 | FLOW26_08…14, 37…60 (UC-02/04) | ST/AUTHZ | Discover QT_TINH draft vẫn **B1 Ban → B2 MTTQ tỉnh**, lệch D-39 (MTTQ xã → Ban). Expected theo D-39 sẽ Fail oan hoặc Pass oan nếu chạy trên cấu hình hiện tại | Thêm tiên quyết/expected: «Đối chiếu holder thực tế với discover; QT_TINH lệch D-39 → BLOCKED ENV/SPEC (Q-188), không Failed». Charter ET-FLOW-TINH ưu tiên đo HS thật |
| 2 | 🔴 | FLOW26_01, 08, 71, 72 | ST | Happy path «đơn vị giữ = MTTQ xã» chưa có bước **đối chứng bằng admin đọc holder** sau tạo (chỉ ghi nhận). Thiếu đối chứng → dễ PASS khi đọc nhầm ô | Bổ sung bước: đăng nhập admin → chi tiết HS → ghi rõ «Đơn vị đang giữ» + ảnh/artifact trước khi kết luận |
| 3 | 🟡 | FLOW26_19…36 | AUTHZ | 18 ô xã = full cartesian; một số ô (Ban-T / MTTQ-T trên HS xã) có thể 404/không thấy HS — expected chỉ nói «không nút» dễ Fail oan khi không mở được HS | Expected: «Không thấy HS trong phạm vi / 404 / không nút xử lý — cả ba đều chấp nhận là KHÔNG được xử lý; ghi nhánh nào xảy ra» |
| 4 | 🟡 | FLOW26_18, 41 | EG/AUTHZ | MTTQ_TINH: discover vẫn có bước «Phân loại tại MTTQ tỉnh» (B2) — case «không giữ bước đầu» đúng hướng D-39 nhưng chưa nói rõ B2 còn tồn tại | Expected tách: (a) cổng đầu ≠ MTTQ tỉnh theo D-39; (b) nếu HS đã ở B2 MTTQ tỉnh thì đo riêng — không gộp |
| 5 | 🟡 | FLOW26_04, 05, 13, 14 | ST | «Giải quyết / công khai» không nhắc D-35 (CK hồ sơ trước CK kết quả) trong steps dù testData có nhắc | Thêm bước tường minh D-35 khi đi tới công khai kết quả |
| 6 | 🟡 | FLOW26_65 | ST | Case đo R-15 vs tuần tự nhưng tag ST + coverage Business rule; dễ bị chạy như assertion cứng | Đổi coverage thành `Observation` / mở đầu expected «⚠ Không Pass…» (đã có) + priority giữ P0 đo — thêm Not test nếu Q-185 chưa trả |
| 7 | 🟡 | Toàn bộ | — | Draft Excel riêng; chưa có dòng trên sheet `Tổng quan` của `testcase_MTTQ.xlsx` — sau khi QA chốt xuất phải thêm sheet + 1 dòng Tổng quan | Phase 7: append sheet `Luong moi 12-2026` vào workbook gốc + cập nhật Tổng quan |
| 8 | 🟢 | FLOW26_12 | ST | «Chọn một sở có sẵn» không ghi tiêu chí chọn (tránh sở đang kẹt HS khác) | Test Data: ưu tiên sở ít HS / ghi tên sở vào actual |
| 9 | 🟢 | FLOW26_71, 72 | ST | Form dân có thể bắt CAPTCHA / OTP — chưa ghi BLOCKED đường vào | Tiên quyết: «CAPTCHA/OTP chặn → BLOCKED ENV, không Failed» |
| 10 | 🟢 | Group order | — | FLOW26_71/72 đứng sau UC-06 (thứ tự file) khác thứ tự blueprint (UC-01/02) | Khi xuất Excel: xếp 71 vào nhóm UC-01, 72 vào UC-02 (trước EG hoặc sau E2E) |

### Thiếu so với blueprint
| # | Nhánh đã duyệt | Trạng thái |
|---|----------------|------------|
| — | 72 TC + 2 charter | Đủ số; nhánh ST ✗ UC-05 đủ 6 |

### TC phát sinh (không có trong blueprint — chưa thêm)
| # | Ý tưởng | Vì sao đáng thêm |
|---|---------|------------------|
| 11 | 1 case CreateManual cấp tỉnh đo holder thật vs draft QT_TINH B1 | Đóng Q-188 bằng HS, không chỉ đọc cấu hình |

### Chỗ hở còn treo
| Q | Câu hỏi | Chặn | Hỏi ai |
|---|---------|------|--------|
| 185 | Tuần tự vs phân loại/R-15 | ~8 TC | BA / Phuong |
| 186 | MTTQ_TINH còn bước nào | FLOW26_18 + ô MTTQ_T | BA |
| 187 | Hủy gắn bước nào | UC-06 | BA |
| 188 | QT_TINH lệch D-39 | UC-02/04 | BA / Dev |
| 189 | Ban = BAN_DAN_CHU_TINH? | Ban steps | BA |
