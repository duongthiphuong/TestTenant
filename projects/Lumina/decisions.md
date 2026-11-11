# Quyết định đã chốt — Lumina

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-01 · Domain mặc định là `lumina.qctechnology.vn`
- **Chốt:** 2026-08-18 · QA
- **Bối cảnh:** có ít nhất hai hệ Lumina cùng sống — `lumina.qctechnology.vn` và
  `ai.quanglam.gov.vn`. Cùng mã nguồn, **khác dữ liệu và khác cả sơ đồ route**.
- **Kết luận:** hai hệ riêng biệt. Mặc định dùng `lumina.qctechnology.vn`; đổi hệ thì đặt
  `LUMINA_BASE_URL` (env hoặc `.env`), không sửa file.
- **Ảnh hưởng:** mọi script trong `automation/ocr-testdata/` đều lấy qua `base-url.js`.
- **Cảnh báo vận hành:** chạy nhầm hệ **không** làm script chết — nó cho ra báo cáo hợp lý và sai.
  Trước khi tin số, đối chiếu dòng `[môi trường] …` ở đầu log (`E-02`).

### D-02 · Route đã bỏ tiền tố `/portal`
- **Chốt:** 2026-08-17 · dò trên UI thật, run `20260817-174841`
- **Kết luận:** trên `lumina.qctechnology.vn`, route là `/tro-chuyen`, `/cong-viec`,
  `/huong-dan-su-dung`. Mọi đường có `/portal` trả 404.
- **Bẫy:** `/tin-nhan` vẫn trả 200 nhưng đó là màn **Tin nhắn giữa người dùng**, không phải chat AI.
  Bám vào đó là dò selector trên trang sai.
- **Lưu ý:** `ai.quanglam.gov.vn` **vẫn dùng** `/portal/thu-muc` — đây là khác biệt giữa hai hệ,
  không phải phiên bản cũ/mới của một hệ.

### D-03 · Bộ dữ liệu A/B là fixture giữ lâu, không dọn theo mặc định
- **Chốt:** 2026-08-18 · QA (theo `D-01` của v1.1)
- **Fixture:** `QA-AUTOTEST-AB-A` · `QA-AUTOTEST-AB-B` và hai trợ lý tương ứng
- **Giữ vì:** nạp 60 tài liệu + chờ bóc tách mất hơn 30 phút; QA cần mở trợ lý xem tay cùng dev;
  lượt sau tái sử dụng (0 upload).
- **Chịu trách nhiệm:** QA Lumina
- **Cờ dọn:** `node cleanup-qa-testdata.js --ab` · bộ OCR dùng `--ocr`


### D-04 · Phạm vi k6 truy cập với một token chung
- **Chốt:** 2026-10-15 · QA qua yêu cầu dùng token, không cần account riêng, rồi thu hẹp sang kiểm tra truy cập trước.
- **Kết luận:** bài truy cập HTTP được chạy với 6 VUs dùng một token; đó là sáu luồng của cùng danh tính. Login lấy token trước tải; không đo sáu danh tính hoặc sáu lần login đồng thời.
- **Phạm vi:** GET trang chủ/hướng dẫn/danh sách trợ lý và API thông tin tài khoản/dataset/trợ lý. Không upload, ingest hoặc gọi AI trong bài truy cập này.
- **Truy vết:** `automation/k6/access-test.js`, run `access-20261015-124708-c19510`, báo cáo trong README §12. Không dùng kết quả truy cập để xác nhận pipeline AI.

### D-05 · Rule soạn Mẫu Word (chốt QA Phuong 2026-11-10)
- **Chốt:** 2026-11-10 · Phuong (QA) — trả lời bộ Q-MW; đo trên UI UAT (`lumina-qctechnology.ddns.me`).
- **Internet / ngoài:** Khi soạn theo mẫu Word: **ưu tiên mẫu có sẵn**; **không** được tự lấy thông tin bên ngoài để điền ô — **dù Internet bật hay tắt**. Chỉ khi **user yêu cầu rõ** mới được tìm ngoài. Lấy ngoài thì **phải có nguồn**.
- **Bộ dữ liệu:** Soạn mẫu **được** kéo số liệu từ bộ gắn trợ lý. AI **tự lấy** (user không bắt buộc nói “lấy từ bộ”). Khi bộ **đủ**: **phải hỏi user xác nhận** trước khi xuất, trừ bối cảnh quá rõ (xem dưới). Khi bộ / ngữ cảnh **thiếu** ô bắt buộc: **hỏi user điền** (chưa xuất hoặc xuất sau khi có trả lời) — **không** bịa, không im lặng để trống như đạt.
- **Trích dẫn:** Số liệu lấy từ bộ vào nội dung soạn mẫu / file Word **bắt buộc** kèm trích dẫn `[n]` như hỏi đáp thường (đóng Q-LUM-25).
- **Bối cảnh “quá rõ” (ví dụ chuẩn Phuong):** User nói *"tôi chủ trì cuộc họp này, hãy tạo thông báo cuộc họp"* → **được** điền sẵn người chủ trì = user. Nếu **không** nhắc ai chủ trì → **không được** tự điền bừa người chủ trì (phải hỏi / không điền).
- **Bổ sung trường không có trong placeholder mẫu:** Chỉ thêm vào **file xuất (L3)** (chèn cuối / chỗ hợp lý). **Cấm** sửa file mẫu trong Danh mục (L1). Chat mới: **bắt buộc** `/mau` lại.
- **`/mau` đủ mẫu:** Kỳ vọng **mọi mẫu trong Danh mục đều chọn được qua `/mau`**. Thiếu 6 mẫu Nguồn “—” / Tự do = **bug** (không coi là thiết kế).
- **Vận hành test:** UAT **không** giới hạn quota xuất Word cho QA. Cho phép **đo lại** case file B trùng A để tách lỗi AI vs tải nhầm file cũ.
- **Ảnh hưởng:** lane MW-A…H trong `docs/PHAN-TICH-SCOPE-AI-FLOW-2026-11-10.md` §11; Expected cứng Internet/kho/`[n]`/thiếu field/L1–L3/`/mau`.
- **Nguồn:** chat QA 2026-11-10 (ba lượt trả lời Q-MW + `[n]`).
