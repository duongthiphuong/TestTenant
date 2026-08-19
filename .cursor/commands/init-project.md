Dựng dự án mới theo đúng format QA Workflow v1.1.

**Đọc `.claude/skills/init-project/SKILL.md` và làm theo đúng từng phase.**

Tên dự án là phần người dùng gõ sau tên lệnh.

Bốn chỗ không được bỏ qua:

- **Phase 0 — cổng đầu vào.** Thiếu tên dự án / BASE_URL / "có được mutate không" → **DỪNG**, chưa
  tạo gì. Dựng dự án mà không biết bắn vào đâu là dựng một cái vỏ. Ba mục còn lại (tài liệu nguồn,
  ADO, số vai trò) thiếu thì ghi `pending/` rồi chạy tiếp.
- **Hai câu hỏi thêm.** *"Sản phẩm có mấy hệ đang chạy?"* — từ 2 hệ trở lên phải ghi cả danh sách
  kèm cảnh báo, vì chạy nhầm hệ không làm script chết mà chỉ làm báo cáo sai. *"Có bộ dữ liệu nào
  phải giữ giữa các lượt chạy không?"* — có thì đăng ký đủ 4 cột theo `D-01`.
- **Không bịa.** Chưa biết thì ghi `⚠ CHƯA CÓ — cần hỏi <ai>`. README điền đầy bằng giá trị nghe
  hợp lý còn tệ hơn README bỏ trống, vì nó ngăn người ta đi hỏi.
- **Không tạo thư mục rỗng cho đủ 5 tầng.** Chỉ 4 file tri thức (README, decisions.md, not-a-bug.md,
  pending/) và `defects/` tạo ngay; các tầng khác tạo khi có nội dung.

Bố cục bên trong tầng là **tự do**: chia theo mảng nghiệp vụ thì mảng làm tầng con
(`testcases/<mảng>/`); automation gắn chặt với từng bộ case thì để `testcases/<bộ>/scripts/`.

Đăng ký `bug-routing.yml` (dùng `FILL_ME` khi chưa có ADO — nó khiến log-bug dừng lại và hỏi thay vì
đoán nhầm). Sprint path phải **lấy từ API `classificationnodes`**, không tự đặt tên.
