# Câu hỏi mở dùng chung — `Q-MTTQ-xx`

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục "Phụ lục C bổ sung") để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> Sổ này dùng chung cho mọi phân hệ. Câu hỏi riêng của một nhóm thì ghi trong `ket-qua/`
> của nhóm đó (vd `phanquyen/ket-qua/QUESTIONS-PQ08.md`).

---

## Phụ lục C bổ sung — câu hỏi mở mới (2026-08-10)

| Mã | Câu hỏi | Chặn case |
|---|---|---|
| `Q-MTTQ-33` | Mật khẩu của các tài khoản vai trò **có sẵn** (56 `MTTQ_XA_PHUONG`…)? Không có thì chỉ kiểm được cơ chế, không kiểm được cấu hình thật đang vận hành | toàn bộ `PQ-02`, `PQ-03` |
| ~~`Q-MTTQ-34`~~ | ~~"Chế độ xem" nghĩa là gì?~~ → **ĐÃ TRẢ LỜI 2026-08-10.** `Processing` = đang giữ · `Following` = đã chuyển đi. Xem §0.4b | `INT-03.2` · `PQ-06.4` |
| `Q-MTTQ-35` | Bước gán "— Không gán —" trạng thái thì trạng thái hồ sơ xử lý ra sao? | `INT-04.3` |
| ~~`Q-MTTQ-36`~~ | ~~"Đơn vị phối hợp" được làm gì và hết hiệu lực khi nào?~~ → **ĐÃ TRẢ LỜI 2026-09-22** (`D-07`): `R-02c`; hết khi **chuyển bước**; **không** bắt khóa theo hết hạn ngày | `INT-04.6` |
| `Q-MTTQ-37` | SLA mỗi bước tính theo công thức nào? "Quá hạn" đếm theo hạn bước hay hạn tổng? | `INT-04.10` |
| `Q-MTTQ-38` | Ngưỡng nghi trùng cụ thể là bao nhiêu? | `INT-05.3` |
| `Q-MTTQ-39` | Báo cáo đã sinh là ảnh chụp hay truy vấn sống? | `RPT-01.2` |
| `Q-MTTQ-40` | Thu hồi báo cáo bên nhận **đã đọc** — cho phép hay chặn? | `RPT-01.4` |
| `Q-MTTQ-41` | 3 mẫu báo cáo khác nhau ở đâu? Mẫu nào là bản gửi cấp trên chính thức? | `RPT-01.6` |
| `Q-MTTQ-42` | `ADMIN_SUPER` **không** có quyền Hủy/Công khai/Move — cố ý hay thiếu sót cấu hình? | `PQ-01.2` |
| `Q-MTTQ-43` | Ngữ nghĩa quyền 37 "Xử lý mọi hồ sơ" | `PQ-01.4` |
| ~~`Q-MTTQ-44`~~ | ~~Quyền thao tác tại một bước do 63 quyền hay do "Loại xử lý chính"?~~ → **ĐÃ TRẢ LỜI 2026-08-10, xem `R-02` §0.4b.** Do người được giao xử lý, giới hạn theo bước | `PQ-06.1…3` |
| `Q-MTTQ-45` | Vai trò cấp xã xem được cấu hình quy trình toàn hệ thống — cố ý? | `PQ-01.8` |
| `Q-MTTQ-46` | Đổi quyền vai trò có hiệu lực ngay hay chờ hết phiên? Độ trễ tối đa? | `PQ-02.2` |
| `Q-MTTQ-47` | Phạm vi dữ liệu có kế thừa theo cây đơn vị không? | `PQ-03.3` |
| `Q-MTTQ-48` | Một người vừa xử lý vừa duyệt — quy chế có cấm không? | `PQ-04.1` |
| `Q-MTTQ-49` | Vai trò `admin` (khác `ADMIN_SUPER`) là gì? 13 vs 12 vs 10 vai trò | `PQ-05.1` |
| `Q-MTTQ-50` | `/admin/Account/Register` — có chủ ý mở đăng ký trên cổng quản trị không? | `PQ-05.6` |
| ~~`Q-MTTQ-51`~~ | ~~Đơn vị đã chuyển hồ sơ đi có còn xem được không?~~ → **ĐÃ TRẢ LỜI 2026-08-10, xem `R-01` §0.4b.** Xem được suốt vòng đời, chỉ mất quyền xử lý | `PQ-06.4` |
| `Q-MTTQ-52` | Quyền 36 `Quản lý tệp đính kèm` chi phối cái gì? Sở/ngành không được cấp vẫn tải file lên được — quyền này có thừa không? | `PQ-06.3` |
| `Q-MTTQ-53` | Đường tắt `B1_B4` / `B2_B4` "Trả kết quả" bỏ qua HĐND và UBND — quy chế có cho phép không? | `PQ-06.5` |
| `Q-MTTQ-54` | Bước cuối do UBND giữ nhưng quyền công khai chỉ HĐND có — ai công khai hồ sơ? | `PQ-06.6` |

### Câu hỏi mở thêm sau lượt kiểm màn Tổng quan (2026-08-13)

| Mã | Câu hỏi | Chặn case |
|---|---|---|
| `Q-MTTQ-55` | **4 thẻ KPI của `/admin/Home` định nghĩa thế nào?** Phạm vi mỗi thẻ là hồ sơ **đang giữ** (`Processing`) hay **đã từng chạm** (`Processing ∪ Following`)? Đo được: thẻ + 2 biểu đồ dùng phạm vi hợp, bảng ngay dưới dùng `Processing` — cần chốt bên nào đúng để biết sửa bảng hay sửa thẻ | `TQ-01.1` `TQ-01.5` `TQ-01.6` |
| `Q-MTTQ-56` | "Hoàn thành tháng này" tính theo mốc nào — ngày chuyển `PUBLIC_DONE`, ngày công khai kết quả, hay ngày duyệt? Hệ thống **không** hiển thị mốc hoàn thành ở đâu nên chỉ chặn được cận dưới | `TQ-01.2` |
| `Q-MTTQ-57` | Danh mục trạng thái (`/admin/Catalog/StatusConfigs`) có **147 mục**, phần lớn là chuỗi rác của công cụ quét. Ai được thêm trạng thái, và có được xoá sạch mục rác trên UAT không? | `TQ-01.3` |
| `Q-MTTQ-58` | Biểu đồ ghi "Số hồ sơ **tiếp nhận** theo tháng" nhưng khoảng ngày lọc theo **ngày tạo bản ghi** — với hồ sơ nhập liệu lịch sử (tiếp nhận 5/2026, nhập 8/2026) thì cột nào mới đúng? | `TQ-01.9` (chưa viết) |
