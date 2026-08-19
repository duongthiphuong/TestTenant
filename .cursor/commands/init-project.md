Đọc tài liệu dự án mới rồi viết README giúp tester hiểu nghiệp vụ.

**Đọc `.claude/skills/init-project/SKILL.md` và làm theo đúng từng phase.**

Luồng: user tạo `projects/<TenDuAn>/` và đẩy doc vào → agent đọc → viết README → dựng nốt cây.

Năm chỗ không được bỏ qua:

- **Phase 0 đọc HẾT tài liệu trước, chưa hỏi gì.** Hỏi trước khi đọc thì hỏi trúng thứ tài liệu đã
  trả lời. Hai bẫy kiểm ngay: file trùng tên gần giống nhau (đã dính: `CHINH-THUC` 30 chức năng vs
  `THAM-KHAO-V4` 44 — **hỏi bản nào chuẩn**, đừng tự chọn bản mới hơn), và tài liệu mâu thuẫn nhau.

- **Luồng nghiệp vụ là phần quan trọng nhất.** Vẽ sơ đồ ASCII trạng thái + bước chuyển + vai trò,
  không viết văn xuôi. Đủ: bắt đầu từ đâu · tên chính xác từng trạng thái · mỗi bước do vai trò nào
  · nhánh rẽ (từ chối/trả lại/thu hồi/hết hạn) đi về đâu · điểm không quay lui được.

- **Không bịa nghiệp vụ.** Mỗi khối phải trích được nguồn (tên file + mục). Không trích được thì đó
  là **câu hỏi**, không phải kiến thức. Chỗ tài liệu không nói rõ thì ghi thẳng `⚠` vào sơ đồ —
  **đừng làm mượt bằng phỏng đoán**. Lỗ hổng nhìn thấy được thì có người đi hỏi; lỗ hổng đã lấp thì
  không ai biết mà hỏi.

- **README là "theo tài liệu", chưa phải "theo hệ thống thật".** Hai thứ đã từng lệch nhau (MTTQ).
  Ghi rõ điều đó trong file.

- **Phase 2 chỉ hỏi thứ tài liệu không trả lời được**, gom một lần. Nhóm CHẶN: BASE_URL, có được
  mutate không, có dữ liệu thật không. Nhóm không chặn → `pending/`.

Hai câu hỏi thêm, mỗi câu đã cứu một đợt test: *"sản phẩm có mấy hệ đang chạy?"* và *"có bộ dữ liệu
nào phải giữ giữa các lượt chạy không?"*

Phép thử cuối: đọc lại như người chưa biết gì — trả lời được cả 3 câu (hệ thống phục vụ ai · một hồ
sơ đi qua những tay nào · tôi được đụng cái gì) thì mới xong.
