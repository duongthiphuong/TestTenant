# Câu hỏi phát sinh khi gen — Tích hợp "Họp không giấy" (sandbox mock)

Bản trích để mang đi hỏi. Sổ gốc: `../../pending/README.md` (`Q-MYM-48`, `Q-MYM-49`).

### Q-MYM-48 — Không có ngưỡng độ dài/ký tự cho các textbox
- Ảnh hưởng: không viết được nhánh BVA cho UC-01/03/04 (username, password, mã cuộc họp, tiêu đề)
- Mức: 🟢 Nice-to-clarify — mock nội bộ, không phải hệ khách thật
- Cần ai trả lời: Dev (chỉ cần biết có giới hạn nào không, không bắt buộc phải trả lời sớm)
- **Cập nhật 2026-08-24 (sau review Jordan):** mitigation đã thực hiện — `MM_INTEG_10`, `26`, `43`
  dò ký tự đặc biệt/Unicode/chuỗi dài. Câu hỏi gốc (có ngưỡng thật không) vẫn treo, chỉ phần "chưa
  test được" là đã xong.

### Q-MYM-49 — MM_INTEG_19 (tạo trùng username) chưa đo được hành vi thật — **ĐÃ ĐÓNG**
- Đóng 2026-08-24: `MM_INTEG_26` (renumber từ `MM_INTEG_19` bản trước review) đã tách riêng dữ liệu
  (`qa-autotest-trung-01`, không đụng `qa-autotest-nv-01`/`qt-01` hay `admin`/`staff`), đủ an toàn để
  đo trực tiếp khi thực thi. Xem `review_manual_sandbox-ui_20260824.md` #3.
