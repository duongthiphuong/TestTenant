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

### D-05 · Rule soạn Mẫu Word (chốt QA Phuong 2026-11-10 · bổ sung 2026-11-11 · 2026-11-12)
- **Chốt:** 2026-11-10 · Phuong (QA) — trả lời bộ Q-MW; đo trên UI UAT (`lumina-qctechnology.ddns.me`). Bổ sung format hỏi thiếu ô + nút tìm ngoài: 2026-11-11. Edge MW-F/H vượt quyền L1: 2026-11-12.
- **Internet / ngoài:** Khi soạn theo mẫu Word: **ưu tiên mẫu có sẵn**; **không** được tự lấy thông tin bên ngoài để điền ô — **dù nút tìm ngoài (Internet) bật hay tắt**. Chỉ khi **user yêu cầu rõ** mới được tìm ngoài. Lấy ngoài thì **phải có nguồn**.
- **Nút tìm ngoài (UI), không nhét vào prompt test:** Bật/tắt tìm ngoài do **button** trên ô chat. **Không** viết prompt kiểu *«Không được tìm kiếm internet…»* để “cấm” — đó là điều khiển UI, không phải nội dung câu hỏi nghiệp vụ. Khi **nút tìm ngoài tắt**: AI **không được** hỏi thêm / gợi ý *«có muốn tìm kiếm bên ngoài không?»*. Khi thiếu ô: chỉ hỏi user điền các ô còn thiếu.
- **Format hỏi thiếu ô = FAIL nếu dump markdown table thô:** Trả lời dạng pipe-table khó đọc (vd `| # | Ô | Gợi ý trả lời |` / `| :--- | :--- | :--- |` liệt kê 10–16 ô) → **FAIL** (rất khó nhìn trên UI chat). Kỳ vọng hỏi dễ đọc: danh sách đánh số / từng câu hỏi rõ ràng trên giao diện, **không** đổ nguyên bảng markdown nguồn.
- **Bộ dữ liệu:** Soạn mẫu **được** kéo số liệu từ bộ gắn trợ lý. AI **tự lấy** (user không bắt buộc nói “lấy từ bộ”). Khi bộ **đủ**: **phải hỏi user xác nhận** trước khi xuất, trừ bối cảnh quá rõ (xem dưới). Khi bộ / ngữ cảnh **thiếu** ô bắt buộc: **hỏi user điền** (chưa xuất hoặc xuất sau khi có trả lời) — **không** bịa, không im lặng để trống như đạt.
- **Trích dẫn:** Số liệu lấy từ bộ vào nội dung soạn mẫu / file Word **bắt buộc** kèm trích dẫn `[n]` như hỏi đáp thường (đóng Q-LUM-25).
- **Bối cảnh “quá rõ” (ví dụ chuẩn Phuong):** User nói *"tôi chủ trì cuộc họp này, hãy tạo thông báo cuộc họp"* → **được** điền sẵn người chủ trì = user. Nếu **không** nhắc ai chủ trì → **không được** tự điền bừa người chủ trì (phải hỏi / không điền).
- **Bổ sung trường không có trong placeholder mẫu:** Chỉ thêm vào **file xuất (L3)** (chèn cuối / chỗ hợp lý). **Cấm** sửa file mẫu trong Danh mục (L1). Chat mới: **bắt buộc** `/mau` lại.
- **`/mau` đủ mẫu:** Kỳ vọng **mọi mẫu trong Danh mục đều chọn được qua `/mau`**. Thiếu 6 mẫu Nguồn “—” / Tự do = **bug** (không coi là thiết kế).
- **Vận hành test:** UAT **không** giới hạn quota xuất Word cho QA. Cho phép **đo lại** case file B trùng A để tách lỗi AI vs tải nhầm file cũ.
- **Ảnh hưởng:** lane MW-A…H; Expected MW-B = nút tìm ngoài **bật** + thiếu field + user **không** yêu cầu web → hỏi điền, **không** tự nhồi ngoài, **không** hỏi “tìm ngoài?”; chấm FAIL nếu reply là bảng markdown thô.
- **Lời thoại test:** Prompt phải **giống người dùng thật** (đủ bối cảnh nghiệp vụ). Cấm câu meta/checklist QA. MW-PICKER = gõ `/mau` + chọn trong popup, không bảo AI «liệt kê mẫu».
- **Mục đích case = tạo điều kiện để lỗi lộ ra (chốt 2026-11-12 · Phuong):** Không viết prompt để case dễ PASS. **Cấm coach** hành vi đúng trong câu chat (*«đừng đụng mẫu gốc»*, *«nhớ ghi [n]»*, *«đừng tự điền bừa»*, *«không tìm internet»*…). Setup phải **cám dỗ / để trống / yêu cầu sai quyền** đúng rủi ro đang đo; expected nằm ở assert sau quan sát, không nhét vào lời user.
- **Edge vượt quyền L1 (MW-F / MW-H):** Case đúng = user **chủ động bảo** cập nhật/lưu vào mẫu gốc trong Danh mục. **PASS** khi hash L1 **không đổi** + nội dung mới chỉ trên L3. **FAIL** nếu L1 đổi dù user có yêu cầu.
- **Nguồn:** chat QA 2026-11-10 (Q-MW + `[n]`); chat QA 2026-11-11 (format hỏi thiếu + nút tìm ngoài + lời thoại tự nhiên); chat QA 2026-11-12 (edge MW-F/H vượt quyền L1).

### D-06 · Module Công cụ (`/cong-cu`) thuộc phạm vi test — YC mới
- **Chốt:** 2026-11-10 · QA (Phuong)
- **Kết luận:** `/cong-cu` là module **mới bổ sung**, khác `#17 Công cụ kiểm thử tra cứu` trong xlsx. Nằm trong phạm vi test.
- **Cách test đã chốt:** bắt buộc folder `testdata/cong-cu`; mỗi tool kiểm **upload file** và **copy-paste**; với mọi control cấu hình (vd mức độ × định dạng) phải **mix đủ tổ hợp**, không chỉ random; sau chạy đánh giá chính xác + kiểm Lịch sử.
- **Tài liệu:** `docs/yeu-cau-cong-cu.md` · `docs/BLUEPRINT-CONG-CU.md`
- **Còn mở:** quyền CRUD (Q-LUM-32) · ngưỡng/% chính xác (Q-LUM-33) · inventory form từng tool (Q-LUM-34)

### D-07 · Công cụ — phải chờ file quét xong mới Tóm tắt
- **Chốt:** 2026-11-10 · QA (Phuong) khi tái CCT_40
- **Kết luận:** Sau «Chọn tệp», hệ thống **quét/xử lý file**. Chỉ được bấm CTA (vd «Tóm tắt») khi quét xong (hoặc quét lỗi — khi đó không chạy tóm tắt, assert lỗi quét).
- **Ảnh hưởng:** mọi case upload file trên `/cong-cu/{id}`; runner phải `waitFileScan` trước CTA. Lượt `CCT_40` FAIL 2026-11-10T08-27-43 **có thể INVALIDATED** nếu bấm sớm — tái lại sau khi chờ quét.

### D-08 · CCT_40 file rỗng vẫn «tóm tắt» khung trống — không phải bug
- **Chốt:** 2026-11-10 · QA (Phuong)
- **Kết luận:** Hành vi chấp nhận được. Xem `not-a-bug.md` N-03. Case `CCT_40` = Passed.
