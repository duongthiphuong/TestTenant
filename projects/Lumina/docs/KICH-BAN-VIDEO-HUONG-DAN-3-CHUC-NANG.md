# Kịch bản video hướng dẫn — 3 chức năng Lumina

> **Phạm vi:** chỉ Tạo nhóm · Tạo bộ dữ liệu · Tạo Trợ lý AI hỏi đáp theo bộ dữ liệu.  
> **Không thuộc phạm vi:** AI Studio, Công cụ, và các chức năng khác.  
> **Căn cứ:** khảo sát UI thật trên `https://lumina-qctechnology.ddns.me` ngày 2026-11-12 (tài khoản alias `admin`).  
> **Bằng chứng:** `projects/Lumina/results/hd-survey-2026-11-12T07-12-59/` và `projects/Lumina/results/hd-flows-2026-11-12T07-17-16/`.

---

## Ghi chú khảo sát (đọc trước khi quay)

### Menu truy cập đã xác minh

| Chức năng | Vị trí menu sidebar | Route |
|---|---|---|
| Tạo nhóm | Mục **QUẢN TRỊ** → **Nhóm** | `/nhom` |
| Tạo bộ dữ liệu | Mục **Bộ dữ liệu** | `/thu-muc` |
| Tạo AI hỏi đáp | Mục **Trợ lý AI** | `/tro-chuyen` → chat `/tro-chuyen/{id}` |

Trên giao diện hiện tại, hệ thống gọi chức năng tạo AI là **«Tạo trợ lý AI»** (không dùng chữ «Tạo AI» trên nút).

### Đã xác minh bằng thao tác thật

- Tạo nhóm: modal **Tạo nhóm**, trường **Tên** (`#new-team-name`), nút **Tạo** → toast **«Đã tạo nhóm»**, nhóm xuất hiện trong danh sách với nhãn **Của tôi** / **Nhóm cộng tác**.
- Tạo bộ dữ liệu: modal **Tạo bộ dữ liệu mới** → sau khi tạo, vào trang chi tiết; toast **«Đã tạo thành công»**; tên hiển thị kèm tiền tố **`[Dữ liệu]`**.
- Tải tài liệu: vùng kéo-thả; file hiện trạng thái **Đang phân tích**; bộ lọc trạng thái gồm Chờ xử lý / Đang phân tích / Sẵn sàng / Lỗi / Đã hủy.
- Tạo trợ lý AI: modal **Tạo trợ lý AI mới**, chọn bộ dữ liệu bằng checkbox → sau khi **Tạo**, hệ thống mở màn hình hội thoại của trợ lý vừa tạo.

### Chưa xác minh đầy đủ (không suy diễn)

- **Nội dung câu trả lời cuối cùng của AI** khi tài liệu đã **Sẵn sàng**: lượt khảo sát hỏi khi file còn **Đang phân tích**, AI hiển thị **«Đang phân tích ...»** — chưa bắt được câu trả lời hoàn chỉnh kèm dữ kiện trong tài liệu.
- Thông báo toast riêng khi tạo trợ lý AI: chưa ghi rõ chuỗi toast (đã xác minh kết quả là điều hướng vào hội thoại).
- Luồng **Mời thành viên / Nhập Excel**: đã thấy nút trên UI; video chỉ **chỉ nhanh** (mở/chỉ nút), không đi hết gửi lời mời hay import file thật trừ khi đã seed và xác minh thêm.

### Điều kiện chuẩn bị chung khi quay

1. Đã đăng nhập hệ thống Lumina.
2. **Video 1 — tài khoản quay sạch** `Admin Video` (`admin.video.hd@lumina.local`, trong `account.md`) + seed prefix `QA-HD-VIDEO` (`automation/seed-video1-nhom.js`). Không quay bằng TK vận hành có lịch sử rác.
3. Chuẩn bị sẵn một file tài liệu demo nhỏ (ví dụ `.txt` / `.pdf` / `.docx`) có nội dung rõ ràng để hỏi đáp ở Video 3.
4. Nên quay Video 2 trước Video 3 (để có bộ dữ liệu gắn vào trợ lý).
5. Khi quay hỏi đáp: **chờ tài liệu về trạng thái «Sẵn sàng»** rồi mới đặt câu hỏi.
6. Không mở menu **AI Studio** hoặc **Công cụ** trong các video này.
7. Khi quay: UI đã load xong trước khi bắt đầu lời thoại; thao tác mượt, hạn chế hiện chữ **QC Technology**.

---

# VIDEO 1 — Hướng dẫn tạo nhóm

## Thông tin video

| Mục | Nội dung |
|---|---|
| **Tên video** | Hướng dẫn tạo nhóm trên hệ thống Lumina |
| **Mục đích** | Giúp người dùng tạo nhóm, lọc danh sách, và biết chỗ mời thành viên / nhập Excel |
| **Điều kiện chuẩn bị** | Đăng nhập TK `Admin Video`; sidebar **QUẢN TRỊ → Nhóm**; đã seed `QA-HD-VIDEO` |
| **Kết quả đạt được** | Tạo nhóm thành công (toast **«Đã tạo nhóm»**); chỉ nhanh lọc **Tất cả / Nhóm cá nhân / Nhóm tham gia / Lọc theo chủ sở hữu**; chỉ nhanh **Mời thành viên**, **Nhập Excel**, **Tải mẫu** |

## Kịch bản

| STT | Thao tác trên giao diện | Lời thoại hướng dẫn | Hình ảnh/màn hình cần quay |
|---|---|---|---|
| 1 | Hiển thị thanh menu bên trái sau khi đăng nhập (UI đã load sẵn). | Xin chào. Trong video này, mình sẽ hướng dẫn bạn tạo một nhóm mới trên hệ thống Lumina. Nhóm dùng để làm việc chung: khi tạo bộ dữ liệu hoặc trợ lý AI, bạn có thể chọn chia sẻ theo nhóm để mọi người trong nhóm cùng xem và sử dụng. | Toàn cảnh app đã load, menu trái rõ. |
| 2 | Nhấn mục **Nhóm** trong phần **QUẢN TRỊ**. | Trên thanh menu bên trái, kéo xuống phần Quản trị. Tại đây, bạn nhấn vào mục Nhóm. | Mục **Nhóm** đang chọn. |
| 3 | Quay trang danh sách + chỉ ô tìm kiếm. | Sau khi mở mục Nhóm, bên trái là danh sách nhóm, bên phải là thông tin chi tiết. Nếu cần tìm nhanh, dùng ô Tìm kiếm nhóm ở phía trên. | Cột trái + phải + ô tìm kiếm. |
| 4 | Chỉ lần lượt **Tất cả**, **Nhóm cá nhân**, **Nhóm tham gia**. | Phía trên danh sách có bộ lọc nhanh: Tất cả, Nhóm cá nhân, và Nhóm tham gia. Nhóm cá nhân là nhóm bạn tạo. Nhóm tham gia là nhóm người khác mời bạn vào. | Close-up 3 nút lọc; danh sách đổi theo từng lọc (dùng data seed). |
| 5 | Chỉ **Lọc theo chủ sở hữu**. | Ngoài ra còn Lọc theo chủ sở hữu — giúp bạn xem nhóm theo người tạo, rất tiện khi danh sách dài. | Nút/dropdown **Lọc theo chủ sở hữu**. |
| 6 | Chỉ nút đỏ **+ Tạo nhóm** rồi nhấn. | Bây giờ mình tạo nhóm mới. Nhìn góc trên bên phải, nhấn nút màu đỏ Tạo nhóm. | Nút **+ Tạo nhóm** → modal mở. |
| 7 | Chỉ ô **Tên**, nhập tên demo. | Trong cửa sổ, điền Tên nhóm — bắt buộc. Ví dụ: Nhóm hướng dẫn Lumina. | Ô **Tên** đang nhập. |
| 8 | Nhấn **Tạo** (chỉ qua **Hủy**). | Nhấn Tạo màu đỏ để hoàn tất. Nếu đổi ý thì nhấn Hủy. | Click **Tạo**. |
| 9 | Chờ toast **Đã tạo nhóm**. | Phía trên hiện thông báo Đã tạo nhóm — tạo thành công. | Toast xanh. |
| 10 | Chỉ nhóm mới + nút **+ Mời thành viên** (mở qua rồi đóng). | Nhóm mới nằm bên trái; bên phải là chi tiết. Muốn thêm người, nhấn Mời thành viên — có thể mời từng người. Phần gửi lời mời chi tiết mình chỉ điểm qua. | Panel chi tiết + modal/khu mời (đóng lại). |
| 11 | Chỉ **Tải mẫu** rồi **Nhập Excel** (không upload file thật nếu chưa cần). | Nếu mời nhiều người cùng lúc: nhấn Tải mẫu để lấy file Excel, điền danh sách, rồi dùng Nhập Excel để đưa vào hệ thống. | Nút **Tải mẫu** + **Nhập Excel**. |
| 12 | Kết thúc toàn cảnh trang Nhóm. | Vậy là bạn đã tạo nhóm, biết cách lọc danh sách và chỗ mời thành viên trên Lumina. Cảm ơn bạn đã xem. | Toàn cảnh trang Nhóm. |

---

# VIDEO 2 — Hướng dẫn tạo bộ dữ liệu

## Thông tin video

| Mục | Nội dung |
|---|---|
| **Tên video** | Hướng dẫn tạo bộ dữ liệu trên hệ thống Lumina |
| **Mục đích** | Giúp người dùng tạo bộ dữ liệu, tải tài liệu lên và theo dõi trạng thái xử lý để dùng cho hỏi đáp AI |
| **Điều kiện chuẩn bị** | Đăng nhập TK `Admin Video`; seed tên tự nhiên (`seed-video2-bo-du-lieu.js`); 2 file demo; EverAI Thùy Trang |
| **Kết quả đạt được** | Bộ mới được tạo; toast **«Đã tạo thành công»**; tải nhiều file; thấy trạng thái + bộ lọc trạng thái |
| **Seed danh sách** | `Quy chế nội bộ công ty` · `Hồ sơ nhân sự năm 2026` · `Tài liệu đào tạo nhân viên` · `Biên bản họp tháng mười` · `Kho tài liệu pháp chế chung` (Nhóm). Từ khóa tìm kiếm demo: **pháp chế** |

## Kịch bản

| STT | Thao tác trên giao diện | Lời thoại hướng dẫn | Hình ảnh/màn hình cần quay |
|---|---|---|---|
| 1 | Mở **Trang chủ** (UI đã load). | Xin chào. Video này hướng dẫn bạn tạo bộ dữ liệu trên hệ thống Lumina. Bộ dữ liệu giống như một hộp đựng tài liệu: bạn bỏ file vào đây để sau đó nhờ trợ lý AI đọc và trả lời câu hỏi. | Toàn cảnh **Trang chủ**. |
| 2 | Chỉ sidebar → nhấn **Bộ dữ liệu**. | Đây là trang chủ. Trên thanh menu bên trái có các chức năng chính. Mình nhấn vào mục Bộ dữ liệu để mở danh sách. | Cursor sidebar → `/thu-muc`. |
| 3 | Chỉ lọc **Tất cả / Cá nhân / Nhóm** (click lần lượt). | Trang Bộ dữ liệu hiện các bộ đã có. Phía trên có lọc nhanh Tất cả, Cá nhân và Nhóm. | Danh sách đổi theo từng lọc (data seed). |
| 4 | Mở **Lọc theo chủ sở hữu**. | Bên cạnh còn Lọc theo chủ sở hữu — khi danh sách dài, bạn lọc theo người tạo bộ dữ liệu cho dễ tìm. | Dropdown chủ sở hữu mở. |
| 5 | Ô tìm kiếm: gõ **pháp chế** → thấy thu hẹp → xóa từ khóa. | Ô tìm kiếm phía trên cũng rất tiện. Ví dụ mình gõ pháp chế — danh sách thu hẹp đúng bộ có chữ đó. Xóa từ khóa là hiện lại toàn bộ. | Trước/sau tìm kiếm khác rõ. |
| 6 | Nhấn **+ Tạo bộ dữ liệu**. | Để tạo bộ mới, nhìn góc trên bên phải và nhấn nút màu đỏ Tạo bộ dữ liệu. | Modal mở. |
| 7 | Chỉ **Ảnh đại diện**. | Cửa sổ Tạo bộ dữ liệu mới hiện ra. Phía trên là Ảnh đại diện — có thể chọn biểu tượng hoặc giữ mặc định. | Hàng icon / Tải lên. |
| 8 | Nhập **Tên bộ dữ liệu\***. | Tiếp theo là ô Tên bộ dữ liệu, thông tin bắt buộc. Ví dụ: Tài liệu hướng dẫn nội bộ. | Đang gõ tên. |
| 9 | **Phạm vi**: click **Nhóm** (thấy Chọn nhóm) → quay **Cá nhân**. | Phạm vi: Cá nhân chỉ mình dùng. Chọn Nhóm thì hiện Chọn nhóm — thành viên nhóm dùng chung. Demo chọn Nhóm rồi quay lại Cá nhân. | Mục Chọn nhóm hiện rõ rồi về Cá nhân. |
| 10 | **Mô tả** + chỉ **Loại thực thể**. | Ô Mô tả không bắt buộc. Loại thực thể gồm Tổ chức, Người, Địa điểm, Sự kiện, Danh mục — lần đầu giữ mặc định. | Cursor qua các thẻ loại. |
| 11 | Chỉ checkbox **Tự động tạo Trợ lý AI** (mặc định đã tích) → **bỏ chọn**. | Ô này hệ thống thường đã tích sẵn: giữ nguyên thì tạo luôn trợ lý gắn kèm. Video sau tạo trợ lý riêng nên mình bỏ chọn. | Checkbox từ checked → unchecked. |
| 12 | Nhấn **Tạo**. | Khi đã điền xong, nhấn nút Tạo màu đỏ để hoàn tất. | Click **Tạo**. |
| 13 | Toast + tiêu đề **[Dữ liệu] …** (chuột đúng chỗ đang nói). | Đã tạo thành công. Trang chi tiết; tên có chữ Dữ liệu trong ngoặc vuông. | Toast + title được focus. |
| 14 | Chỉ khung tải tài liệu. | Khung tải ở giữa: kéo thả hoặc nhấn chọn. **Có thể tải lên cùng lúc nhiều file.** Hỗ trợ PDF, Word, Excel, văn bản, ảnh. | Vùng kéo-thả. |
| 15 | Chọn **2 file** demo cùng lúc. | Mình tải lên hai tài liệu mẫu cùng lúc. | 2 file xuất hiện. |
| 16 | Chỉ trạng thái **Đang phân tích**. | Từng file hiện Đang phân tích — chờ Sẵn sàng rồi hỏi đáp mới tốt. | Badge trạng thái. |
| 17 | **Click mở** bộ lọc trạng thái. | Mở bộ lọc trạng thái để xem riêng đang xử lý / sẵn sàng / lỗi. | Dropdown trạng thái đang mở. |
| 18 | Quay lại danh sách + kết. | Vậy là bạn đã tạo bộ dữ liệu và tải tài liệu lên Lumina. Video tiếp theo sẽ tạo trợ lý AI và hỏi đáp. Cảm ơn bạn đã xem. | Thẻ bộ mới trong danh sách. |

---

# VIDEO 3 — Hướng dẫn tạo trợ lý AI và hỏi đáp theo bộ dữ liệu

## Thông tin video

| Mục | Nội dung |
|---|---|
| **Tên video** | Hướng dẫn tạo trợ lý AI và hỏi đáp thông tin trong bộ dữ liệu trên hệ thống Lumina |
| **Mục đích** | Giúp người dùng tạo trợ lý AI, gắn bộ dữ liệu đã có, rồi đặt câu hỏi để AI trả lời dựa trên tài liệu |
| **Điều kiện chuẩn bị** | TK `Admin Video`; seed `seed-video3-tro-ly-ai.js` (bộ sẵn sàng + nhóm `Nhóm hướng dẫn Lumina` / `Nhóm phối hợp nội bộ`); EverAI Thùy Trang |
| **Kết quả đạt được** | Trợ lý AI tạo theo **phạm vi Nhóm** (đã chọn nhóm); hỏi đáp theo bộ; đi hết **Chia sẻ hội thoại** (công khai → tạo liên kết → sao chép) |
| **Câu hỏi demo** | `Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?` → gợi ý đúng: Phòng Hành chính |
| **Nhóm demo Chọn nhóm** | Chọn **`Nhóm phối hợp nội bộ`** (list còn `Nhóm hướng dẫn Lumina`) |

## Kịch bản

| STT | Thao tác trên giao diện | Lời thoại hướng dẫn | Hình ảnh/màn hình cần quay |
|---|---|---|---|
| 1 | Mở **Trang chủ** (UI đã load). | Xin chào. Video này hướng dẫn tạo trợ lý AI trên hệ thống Lumina, gắn với bộ dữ liệu đã có, rồi đặt câu hỏi để trợ lý trả lời dựa trên tài liệu. Trước khi bắt đầu, hãy chắc chắn tài liệu trong bộ dữ liệu đã ở trạng thái Sẵn sàng. | Toàn cảnh **Trang chủ**. |
| 2 | Sidebar → nhấn **Trợ lý AI**. | Đây là trang chủ. Trên thanh menu bên trái, chọn mục Trợ lý AI để mở danh sách trợ lý. | Click **Trợ lý AI**. |
| 3 | Quay danh sách + chỉ lọc. | Trang Trợ lý AI có dòng giới thiệu: Tạo trợ lý AI dựa trên bộ dữ liệu của bạn. Phía trên còn Lọc theo chủ sở hữu và các lựa chọn Tất cả, Cá nhân, Nhóm, Yêu thích. | Toàn cảnh danh sách trợ lý. |
| 4 | Nhấn nút đỏ **+ Tạo trợ lý AI**. | Để tạo trợ lý mới, nhấn nút màu đỏ Tạo trợ lý AI ở góc trên bên phải. | Close-up nút **+ Tạo trợ lý AI**. |
| 5 | Chỉ **Ảnh đại diện**. | Cửa sổ Tạo trợ lý AI mới hiện ra. Phía trên là Ảnh đại diện — chọn biểu tượng, nhấn Tải lên, hoặc giữ mặc định. | Hàng biểu tượng / **Tải lên**. |
| 6 | Nhập **Tên trợ lý\*** (`#chat-name`). | Ô Tên trợ lý là bắt buộc. Ví dụ: Hỏi đáp tài liệu hướng dẫn. Ô có gợi ý mẫu sẵn. | Ô **Tên trợ lý\*** đang nhập. |
| 7 | **Phạm vi\***: **Cá nhân** → **Nhóm** → mở **Chọn nhóm\*** → chọn **Nhóm phối hợp nội bộ** (giữ chọn). | Phạm vi: Cá nhân chỉ mình dùng. Chọn Nhóm thì bắt buộc Chọn nhóm. Mở danh sách, chọn Nhóm phối hợp nội bộ — thành viên nhóm dùng chung trợ lý. Bản demo giữ phạm vi Nhóm. | Listbox nhóm mở + nhóm đã chọn. |
| 8 | **Chọn bộ dữ liệu**: tìm + tích chọn. | Dùng ô tìm kiếm bộ dữ liệu, tích chọn bộ cần gắn. Có thể chọn nhiều bộ; dòng Đã chọn cập nhật số lượng. | Ô tìm kiếm + bộ đã tích. |
| 9 | Chỉ chú thích dưới danh sách. | Chọn bộ không bắt buộc. Nếu bỏ trống, hệ thống tự tạo bộ gắn với trợ lý. Video này chọn bộ đã có tài liệu sẵn sàng. | Dòng chú thích UI. |
| 10 | Nhấn **Tạo**. | Khi đã chọn xong, nhấn nút Tạo màu đỏ để hoàn tất. | Click **Tạo**. |
| 11 | Màn hình hội thoại mở. | Hệ thống mở trò chuyện của trợ lý vừa tạo. Phía dưới là ô nhập câu hỏi. | Hội thoại + ô nhập. |
| 12 | Nhập câu hỏi theo tài liệu. | Hỏi cụ thể theo nội dung tài liệu. Ví dụ: Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào? | Câu hỏi đã gõ. |
| 13 | Nhấn gửi / Enter. | Sau khi gõ xong, nhấn nút gửi hoặc phím Enter. | Click gửi. |
| 14 | Chờ xử lý + câu trả lời. | Có thể thấy Đang phân tích. Đợi câu trả lời hiện ra (không cắt ghép nếu chưa sẵn sàng). | Trạng thái + câu trả lời. |
| 15 | Mở **Chia sẻ liên kết hội thoại** → chỉ **Giữ riêng tư** / **Tạo liên kết công khai** → chọn công khai. | Nhấn Chia sẻ liên kết hội thoại. Cửa sổ có Giữ riêng tư (chỉ bạn) và Tạo liên kết công khai (ai có link đều xem). Chọn Tạo liên kết công khai. | Hai lựa chọn + đang chọn công khai. |
| 16 | **Tạo liên kết chia sẻ** → **Đã chia sẻ hội thoại** → **Sao chép liên kết** → (tuỳ chọn) **Giữ riêng tư**. | Nhấn Tạo liên kết chia sẻ. Hệ thống báo Đã chia sẻ và hiện URL. Sao chép liên kết để gửi đồng nghiệp. Muốn ngừng chia sẻ thì chọn lại Giữ riêng tư. | URL + nút Sao chép. |
| 17 | Quay lại danh sách **Trợ lý AI**. | Trợ lý mới đã xuất hiện trong danh sách để mở lại lần sau. | Thẻ trợ lý mới. |
| 18 | Kết thúc. | Đã tạo trợ lý theo phạm vi nhóm, hỏi đáp và đi hết luồng chia sẻ hội thoại. Cảm ơn bạn đã xem. | Toàn cảnh danh sách. |

---

## Phụ lục — Chuỗi nút/trường đã xác minh trên UI thật

### Video 1 · Nhóm (`/nhom`)
- Nút: **+ Tạo nhóm**
- Modal: **Tạo nhóm** — «Tạo nhóm mới với danh sách thành viên riêng.»
- Trường: **Tên** (`#new-team-name`)
- Nút modal: **Hủy** · **Tạo**
- Toast thành công: **Đã tạo nhóm**
- Lọc đã thấy trên UI: **Lọc theo chủ sở hữu** · **Tất cả** · **Nhóm cá nhân** · **Nhóm tham gia**
- Sau tạo / panel chi tiết: **+ Mời thành viên**, **Nhập Excel**, **Tải mẫu**, **Xóa**
- Seed demo: prefix `QA-HD-VIDEO` · tránh hiện **QC Technology** trên khung hình khi quay

### Video 2 · Bộ dữ liệu (`/thu-muc`)
- Nút: **+ Tạo bộ dữ liệu**
- Modal: **Tạo bộ dữ liệu mới**
- Trường: **Tên bộ dữ liệu\*** (`#ds-name`) · **Phạm vi\*** (Cá nhân/Nhóm) · **Mô tả** (`#ds-desc`) · **Loại thực thể\*** · checkbox auto tạo trợ lý
- Nút modal: **Hủy** · **Tạo**
- Toast: **Đã tạo thành công**
- Chi tiết: vùng kéo-thả; định dạng nêu trên UI gồm `.doc, .docx, .xls, .xlsx, .pdf, .html, .htm, .md, .xml, .json, .txt, .jpg, .jpeg, .png, .gif, .webp, .tif, .ico`
- Trạng thái tài liệu quan sát được: **Đang phân tích**, và các lựa chọn lọc **Chờ xử lý / Sẵn sàng / Lỗi / Đã hủy**

### Video 3 · Trợ lý AI (`/tro-chuyen`)
- Nút: **+ Tạo trợ lý AI**
- Modal: **Tạo trợ lý AI mới**
- Trường: **Tên trợ lý\*** (`#chat-name`) · **Phạm vi\*** (Cá nhân/Nhóm) · **Chọn nhóm\*** (khi Nhóm) · **Chọn bộ dữ liệu** (checkbox + tìm kiếm)
- Nút modal: **Hủy** · **Tạo**
- Sau tạo: vào hội thoại; ô hỏi đáp; trạng thái xử lý quan sát được: **Đang phân tích ...**
- Chia sẻ hội thoại: nút **Chia sẻ liên kết hội thoại** → **Giữ riêng tư** / **Tạo liên kết công khai** → **Tạo liên kết chia sẻ** → **Đã chia sẻ hội thoại** + **Sao chép liên kết** (API `PUT/POST …/public-share`)
- Seed nhóm demo: **Nhóm hướng dẫn Lumina** · **Nhóm phối hợp nội bộ** (`seed-video3-tro-ly-ai.js`)

---

## Nhật ký môi trường khảo sát

| Hạng mục | Giá trị |
|---|---|
| URL | `https://lumina-qctechnology.ddns.me` |
| Thời điểm | 2026-11-12 |
| Tài khoản | alias `admin` |
| Phiên bản banner UI | Phát hành bản 2.0.1 |
| Demo data | Prefix `QA-AUTOTEST-HD-*` — đã dọn sau khảo sát |
