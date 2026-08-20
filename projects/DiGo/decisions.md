# Quyết định đã chốt — DiGo

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-02 · Tài liệu duy nhất là tờ trình, không phải đặc tả
- **Chốt:** 2026-08-20 · QA sau khi đọc hết tài liệu
- **Kết luận:** `docs/Bao_cao_Nen_tang_Thon_ban_so_So_KHCN_Lang_Son_1 (1).docx` là **báo cáo của Sở
  KH&CN Lạng Sơn trình UBND tỉnh xin chủ trương**, tháng 8/2026. Sản phẩm tên **«Thôn bản số»** —
  nền tảng số tương tác Xã – Thôn.
- **Dùng được cho:** hiểu nghiệp vụ, 3 nhóm người dùng, 8 nhóm chức năng, 5 luồng chính (§V của báo
  cáo mô tả theo từng bước).
- **KHÔNG dùng được cho:** viết test case chi tiết — không có màn hình, tên trường, quy tắc kiểm tra,
  tên trạng thái, thông báo lỗi, ma trận phân quyền.
- **Hệ quả bắt buộc nhớ:** các con số trong báo cáo ("dưới 05 phút", "trên 90%", "01 phút") là **mục
  tiêu chính sách trong tờ trình**, không phải tiêu chí nghiệm thu. Không được biến thành assert
  (`K-01`) — xem `pending/` Q-DIGO-13.
- **Thêm một điều báo cáo tự khai:** các phân hệ *"đều đã có sản phẩm hoàn chỉnh của doanh nghiệp
  công nghệ số trong nước"*, triển khai *"chủ yếu là cài đặt, tùy biến"*. Nên hệ thật rất có thể lệch
  tài liệu — khi đó **hệ thật là căn cứ viết test** (Q-DIGO-08).

### D-01 · Dự án mới nhận, mới có URL và một tài khoản
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** nhận `https://digital-gov.ddns.net/` + một tài khoản `admin`. **Chưa có tài liệu
  nào**, `docs/` rỗng. **Server đang tắt** — đã kiểm, không kết nối được và DNS không phân giải.
- **Hệ quả:** chưa sinh test case, chưa chạy gì. Việc làm được ngay là **đi hỏi** — 3 câu chặn
  trong `pending/`.
