# Kịch bản quay — Hồ sơ kiến nghị · v8 (Thêm thủ công viết lại độ sâu)

- **Dự án:** MTTQ — Lắng nghe dân nói (Cao Bằng)
- **Route:** `/admin/Petitions` · `CreateManual` · chi tiết
- **File xuất:** `Huong-dan-ho-so-kien-nghi-phan-1.mp4` · `Huong-dan-ho-so-kien-nghi-phan-2.mp4` · ghép `Huong-dan-ho-so-kien-nghi.mp4`
- **Alias:** `admin`
- **YEU-CAU:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md`
- **Skill luật:** `.claude/skills/hdsd-kich-ban/references/learnings.md` (mục 1–12) + `SKILL.md` / `do-sau-gioi-thieu.md`
- **Giữ nguyên v7:** `archive/01-kich-ban-ho-so-kien-nghi-v7.md` · `archive/segments-ho-so-kien-nghi-v7.json`
- **Trạng thái:** `qa: phần 1` — **chia 2 clip** (QA 2026-12-03 tối); đang làm trọn phần 1
- **File phần 1:** `Huong-dan-ho-so-kien-nghi-phan-1.mp4` (cảnh 01–29)
- **File phần 2:** `Huong-dan-ho-so-kien-nghi-phan-2.mp4` (sau khi P1 đạt)
- **Thời lượng:** phần 1 ưu tiên ổn A/V + giá trị nhìn thấy; không nhồi luồng chuyển vào cùng take

---

## 1. Luật QA đã chốt (2026-12-03) — bắt buộc trước mỗi lần quay

| # | Luật | Đạt khi |
|---|---|---|
| L1 | Dropdown / multi-select: nêu giá trị + **chip/ô nhìn thấy** giữa khung | Cấp xử lý / Địa bàn / Đối tượng đọc được nhãn |
| L2 | Ô gõ bàn phím: chỉ «Đang nhập…» **một lần** — **cấm** đọc lại chuỗi | Không «Giá trị trên ô là…» |
| L3 | *Mới tiếp nhận*: **không** giới thiệu ô Kết quả / đính kèm kết quả lúc tạo | Cảnh 25 chỉ nói kết quả nhập sau |
| L4 | **Cấm** «Đang để trống… / để trống lúc tạo mới» | 14–15–27 không nhắc trống |
| L5 | **Cấm** hiện modal trùng / xóa trên hình — dọn API; ForceCreate ẩn | Không thấy popup trùng |
| L6 | Thoại **cho khách**: cấm meta «chỉ giới thiệu nút», «không xác nhận», «hướng dẫn này…», «mở rồi hủy» | 30–31 chỉ nói chức năng |
| L7 | **Không im > 3 giây** không thoại; pauseAfter ≤ 1500; hold trong phần còn của thoại | Không đứng đơ / pad silence dài |
| L8 | **Công khai**: công tắc `#VisibilityPublicToggle` / `#PetitionResultIsPublicToggle` giữa khung, rê ≥ 0,6 s, thoại «Đang bật công tắc…» | Thấy rõ công tắc + bật 41–42 |
| L9 | TTS chỉ Thùy Trang/EverAI; reuse theo textHash; 422 → dừng | Không Google TTS |
| L10 | Clip được > 5 phút; đọc đủ tên đơn vị (không MTTQ/HĐND/UBND) | — |
| L11 | Lĩnh vực: chỉ đọc tên («Chưa phân loại») — **cấm** đọc mã LV00 | — |
| L12 | Cấp xử lý = **Tỉnh** only; **không** chọn xã trên hình | — |
| L13 | Đơn vị xử lý chính: **mở list** xem giá trị | — |
| L14 | Đối tượng: mở → chọn → hiện nhãn (như Tình trạng) | — |
| L15 | Nội dung không kèm số trong ngoặc; ghi chú ngắn; đính kèm ảnh/VB rồi Lưu | — |

Nguồn chi tiết: `.claude/skills/hdsd-kich-ban/references/learnings.md`. **Sửa learnings + bảng cảnh này trước khi TTS/quay** — không vá lẻ từng take.

---

## 2. Bảng kiểm kê form thật (`CreateManual`, probe 2026-12-03)

Nguồn: form CreateManual đã khóa vào bảng dưới · doc `docs/phanquyen/luong-tiep-nhan-ho-so.md` §1.2.

| # | Nhãn UI | Loại | Bắt buộc | Điều kiện | Lựa chọn / mặc định | Giá trị quay | Ảnh hưởng bước sau |
|---|---|---|---|---|---|---|---|
| A | Tình trạng hồ sơ | dropdown | Có | luôn | mặc định thường *Mới tiếp nhận* | **Mới tiếp nhận** | Điểm xuất phát luồng chuyển |
| B | Lĩnh vực | dropdown | Có | luôn | LV00… | **LV00 – Chưa phân loại** | Phân loại / thống kê sau |
| C | Nguồn hồ sơ | dropdown | Có | luôn | TXCT… | **Tiếp xúc cử tri** | Ghi kênh tiếp nhận |
| D | Ngày tiếp nhận | date | Có | luôn | hôm nay | **Ngày hôm nay** (đọc đủ) | Mốc thời gian trên list/báo cáo |
| E | Cấp xử lý | dropdown | Có | luôn | **Tỉnh** · **Xã / phường** | **Tỉnh** | Chọn quy trình QT tỉnh phía sau |
| F | Địa bàn (xã/phường) | dropdown | Có | luôn | danh sách địa bàn | **Phường Thục Phán** | Gán đơn vị theo địa bàn |
| G | Đơn vị xử lý chính | dropdown | Có (*) / ghi chú: *Mới tiếp nhận* có thể trống | theo tình trạng | đơn vị | **Để trống** | Hệ thống gán sau lưu; bắt buộc với một số tình trạng khác |
| H | Đơn vị phối hợp | multi | Không | luôn | nhiều ĐV | Mở xem · **để trống** | Phối hợp khi xử lý |
| I | Ẩn danh trên kênh công khai… | checkbox | Không | luôn | bật/tắt | **Bật rồi tắt** (demo đủ 2 trạng thái) | Bật → Người kiến nghị hết bắt buộc trên kênh công khai |
| J | Người kiến nghị | text | Có nếu **không** ẩn danh | phụ thuộc I | — | **Nguyễn Văn Thành** | Hiện trên chi tiết / công khai |
| K | Điện thoại | tel | Không | luôn | — | SĐT demo `09…` | Liên hệ |
| L | Email | email | Không | luôn | — | `thanh.cvt@example.com` | Thông báo |
| M | Địa chỉ | text | Không | luôn | — | **Tổ ba, Phường Thục Phán, thành phố Cao Bằng** | Liên hệ |
| N | Bạn thuộc đối tượng | multi | Có | luôn | danh mục đối tượng | **Nông dân** | Phân nhóm người gửi |
| O | Nội dung phản ánh/kiến nghị | textarea | Có | luôn | — | Ý ngắn: đường gần chợ bị ngập (không đọc hết đoạn) | Nội dung xử lý / công khai |
| P | Đề xuất | textarea | Không | luôn | — | Ý: khảo sát sớm | Tham khảo khi xử lý |
| Q | Nội dung kết quả / trả lời | textarea | Có (*) trên UI | luôn hiện | — | **Bỏ qua lúc tạo** (*Mới tiếp nhận*) | Nhập ở bước 39 |
| R | Đính kèm kết quả trả lời | file | Không | luôn | — | **Bỏ qua lúc tạo** | Đính kèm khi có trả lời |
| S | Ghi chú nguồn | textarea | Không | luôn | — | **Để trống** | Nội bộ |
| T | Ghi chú nội bộ | textarea | Không | luôn | — | **Để trống** | Nội bộ |
| U | Lưu / Hủy / Danh sách | nút | — | header | — | Click **Lưu** | Tạo HS → sang chi tiết |

---

## Bảng cảnh 01–05 (không đổi)

| Cảnh | THOẠI | THAO TÁC | Chờ | Data |
|---|---|---|---|---|
| 01 | Hồ sơ kiến nghị giúp tiếp nhận ý kiến người dân, chuyển đúng cơ quan xử lý, đến khi có kết quả và công khai. | Warmup giữa màn | 600 | — |
| 02 | Mở menu Hồ sơ kiến nghị. Đây là danh sách hồ sơ đang theo dõi. | Scroll menu → chuột tới → thoại → click | 600 | — |
| 03 | Ô Từ khóa tìm theo mã hồ sơ, điện thoại hoặc người gửi. Đang tìm đúng mã trên danh sách. | Chuột tới ô → thoại → gõ mã KN đầy đủ → Lọc | 700 | mã lưới |
| 04 | Xóa từ khóa và bấm Lọc để trở về danh sách ban đầu. | Clear → Lọc | 700 | — |
| 05 | Có thể lọc theo trạng thái, lĩnh vực, địa bàn, đơn vị xử lý và ngày tiếp nhận. | Rê vùng lọc, không mở dropdown | 700 | — |

---

## Phần Thêm thủ công v8 (cảnh 06–28) — viết lại độ sâu

| Cảnh | THOẠI | THAO TÁC | Chờ | Data |
|---|---|---|---|---|
| 06 | Hồ sơ vào hệ thống bằng ba cách: thêm thủ công, import Excel, hoặc người dân gửi từ trang chủ. Chuột đang ở Thêm thủ công. Bấm Thêm thủ công để mở form nhập tay. | Scroll nút Thêm thủ công giữa khung → chuột tới → giữ 600 ms → thoại → click → chờ form | 1000 | — |
| 07 | Form Thêm hồ sơ thủ công gồm các khối phân loại và tiếp nhận, đơn vị xử lý, người nêu ý kiến, rồi nội dung. Góc trên có nút Danh sách, Hủy và Lưu. Bắt đầu từ khối phân loại và tiếp nhận. | Scroll đầu form giữa khung → rê hàng nút → rê tiêu đề khối Phân loại → thoại | 1500 | — |
| 08 | Tiếp theo là ô Tình trạng hồ sơ. Ô này cho biết hồ sơ đang ở bước nào trên quy trình và là trường bắt buộc; bỏ trống thì hệ thống không cho lưu. Đang chọn Mới tiếp nhận, nghĩa là hồ sơ vừa vào danh sách, chưa đơn vị nào nhận xử lý. Giá trị trên ô là Mới tiếp nhận — các bước chuyển đơn vị phía sau sẽ xuất phát từ trạng thái này. | Point SituationStatus → giữ 600 ms → thoại phần 1 → mở list → click Mới tiếp nhận → thoại đọc giá trị → giữ ô giữa khung ≥ 1,5 s | 1600 | Mới tiếp nhận |
| 09 | Tiếp theo là ô Lĩnh vực. Ô này gắn nhóm nội dung kiến nghị để thống kê và phân loại sau này, là trường bắt buộc. Đang chọn Chưa phân loại — có thể đổi lĩnh vực khi phân loại ở bước sau. | Point CategoryId → chọn **Chưa phân loại** (không đọc mã LV00) → giữ giữa khung | 1500 | Chưa phân loại |
| 10 | Tiếp theo là ô Nguồn hồ sơ. Ô này ghi kênh tiếp nhận ý kiến và là trường bắt buộc. Đang chọn Tiếp xúc cử tri. Giá trị trên ô là Tiếp xúc cử tri — nguồn này đi theo hồ sơ khi xem chi tiết và báo cáo. | Point ReceptionSource → giữ → thoại → chọn TXCT → đọc giá trị → giữ | 1600 | TXCT |
| 11 | Tiếp theo là ô Ngày tiếp nhận. Ô này là ngày hồ sơ được ghi nhận vào hệ thống và là trường bắt buộc. Ô đang hiển thị ngày hôm nay; ta giữ nguyên để mốc thời gian trên danh sách khớp ngày tạo. | Point ngày → giữ → thoại → xác nhận hôm nay → đọc ngày trên ô (đầy đủ) → giữ | 1600 | ngày hôm nay |
| 12 | Tiếp theo là ô Cấp xử lý bên trái, trường bắt buộc. Đang mở danh sách, rê cấp xã phường rồi chọn Tỉnh. Ô Cấp xử lý đang hiển thị Tỉnh. | Point **chỉ** HandlingLevel → thoại → mở · rê Xã/phường · click Tỉnh → rê nhẹ trên ô Cấp (không đơ) suốt phần thoại còn lại | 1200 | Tỉnh |
| 13 | Ô bên phải cùng hàng là Địa bàn xã phường — khác ô Cấp xử lý. Đang chọn Phường Thục Phán. Ô Địa bàn đang hiển thị Phường Thục Phán. | Point **chỉ** AreaWardId giữa khung trước thoại → chọn → rê nhẹ trên ô Địa bàn (không đơ) | 1200 | Phường Thục Phán |
| 14 | Tiếp theo là ô Đơn vị xử lý chính. Đây là đơn vị giữ trách nhiệm chính với hồ sơ. Với tình trạng Mới tiếp nhận, có thể để trống; hệ thống sẽ gán theo cấp và địa bàn sau khi lưu. Các tình trạng khác có thể bắt buộc chọn trước khi lưu. Đang để trống ô đơn vị xử lý chính. | Point PrimaryOrganizationUnitId → giữ → thoại → không chọn → giữ ô trống giữa khung | 1600 | trống |
| 15 | Tiếp theo là ô Đơn vị phối hợp. Ô này không bắt buộc, cho phép chọn nhiều đơn vị cùng hỗ trợ xử lý. Đang mở danh sách và rê vài dòng để nhận diện. Hướng dẫn này để trống lúc tạo mới; có thể giao phối hợp sau trên trang chi tiết. | Point Coordinating… → giữ → thoại → mở multi → rê 2–3 dòng → đóng → giữ ô trống | 1700 | trống |
| 16 | Tiếp theo là ô Ẩn danh trên kênh công khai. Khi bật, thông tin liên hệ vẫn lưu nội bộ nhưng không hiện trên kênh công khai, và ô Người kiến nghị không còn bắt buộc. Đang bật Ẩn danh để thấy sự khác biệt. | Point checkbox → giữ → thoại → **tick bật** → giữ ≥ 1,5 s nhìn trạng thái bật | 1600 | ẩn danh BẬT |
| 17 | Đang tắt Ẩn danh. Hướng dẫn này nhập đủ họ tên người gửi, nên ô Người kiến nghị trở lại bắt buộc. Ô Ẩn danh đang không được tích. | Point checkbox → thoại → **bỏ tick** → giữ trạng thái tắt | 1600 | ẩn danh TẮT |
| 18 | Tiếp theo là ô Người kiến nghị. Ô này ghi họ tên người gửi và đang bắt buộc vì không ẩn danh; bỏ trống thì hệ thống báo thiếu. Đang nhập Nguyễn Văn Thành. Giá trị trên ô là Nguyễn Văn Thành — tên này hiện trên chi tiết hồ sơ và khi công khai nếu không ẩn danh. | Point SenderFullName → giữ → thoại → gõ từng ký tự chậm → đọc giá trị → giữ giữa khung | 1700 | Nguyễn Văn Thành |
| 19 | Tiếp theo là ô Điện thoại. Ô này không bắt buộc, dùng để đơn vị liên hệ lại khi cần. Đang nhập số điện thoại demo. Giá trị trên ô là số vừa nhập. | Point SenderPhone → giữ → thoại → gõ chậm → đọc lại số → giữ | 1600 | SĐT demo |
| 20 | Tiếp theo là ô Email. Ô này không bắt buộc, dùng khi người gửi muốn nhận thông báo. Đang nhập email demo. Giá trị trên ô là thanh chấm cvt a còng example chấm com. | Point SenderEmail → giữ → thoại → gõ chậm → đọc email dạng TTS → giữ | 1600 | thanh.cvt@example.com |
| 21 | Tiếp theo là ô Địa chỉ. Ô này ghi nơi liên hệ của người gửi. Đang nhập Tổ ba, Phường Thục Phán, thành phố Cao Bằng. Giá trị trên ô là Tổ ba, Phường Thục Phán, thành phố Cao Bằng. | Point SenderAddress → giữ → thoại → gõ chậm → đọc địa chỉ → giữ | 1700 | địa chỉ demo |
| 22 | Tiếp theo là ô Bạn thuộc đối tượng. Ô này gắn nhóm người gửi kiến nghị và là trường bắt buộc; bỏ trống thì không lưu được. Đang chọn Nông dân. Ô đang hiển thị Nông dân — nhóm này đi theo hồ sơ khi thống kê đối tượng. | Point → thoại → mở → click Nông dân → **giữ chip Nông dân giữa khung** (đọc được nhãn) | 1800 | Nông dân |
| 23 | Tiếp theo là ô Nội dung phản ánh kiến nghị. Ô này mô tả sự việc cần xử lý và là trường bắt buộc. Đang nhập nội dung demo về đường gần chợ bị ngập. Nội dung trên khung đã hiện — phần chữ này sẽ là căn cứ xử lý và công khai sau này. | Point Content → giữ → thoại → gõ chậm (không đọc nguyên khối) → giữ textarea giữa khung | 1700 | ý: ngập đường |
| 24 | Tiếp theo là ô Đề xuất. Ô này không bắt buộc, ghi mong muốn hướng xử lý của người gửi. Đang nhập đề xuất khảo sát sớm. Giá trị trên ô là đề xuất khảo sát sớm. | Point Proposal → giữ → thoại → gõ chậm → đọc ý giá trị → giữ | 1600 | khảo sát sớm |
| 25 | Với tình trạng Mới tiếp nhận chưa có kết quả trả lời — phần kết quả sẽ nhập sau khi xử lý xong, không điền lúc tạo mới. Đang kéo xuống khối ghi chú. | **Không** trỏ ResultContent — scroll/point tới ghi chú | 1200 | bỏ qua |
| 26 | Phía dưới form là Ghi chú nguồn và Ghi chú nội bộ. | Point SourceNote / InternalNote | 900 | — |
| 27 | Ghi chú nguồn và Ghi chú nội bộ là ghi chú tùy chọn cho cán bộ, không hiện thay nội dung kiến nghị. | Point SourceNote → rê InternalNote | 1500 | — |
| 28 | Đã điền đủ thông tin cần thiết. Bấm Lưu ở góc trên để tạo hồ sơ và sang trang chi tiết. | Lưu → chi tiết; **không** hiện modal trùng (API cleanup; ForceCreate ẩn) | 1500 | — |

---

## Phần sau form (29–43) — đã lọc meta + Công khai nhìn rõ

| Cảnh | THOẠI | THAO TÁC | Chờ | Data |
|---|---|---|---|---|
| 29 | Hồ sơ đã có mã. Trang chi tiết gồm thông tin, nội dung, đính kèm và các thao tác xử lý. | Rê thông tin · nội dung | 800 | mã |
| 30 | Chỉnh sửa hồ sơ dùng để sửa thông tin đã lưu. | Mở Sửa → Hủy **im lặng** (không nói hủy) | 800 | — |
| 31 | Hủy tiếp nhận dùng khi cần dừng tiếp nhận hồ sơ. | Hover nút (không xác nhận — im) | 700 | — |
| 32 | Giao đơn vị phối hợp để thêm đơn vị hỗ trợ trên hồ sơ đang xử lý. | Mở · đóng modal | 800 | — |
| 33 | Bắt đầu chuyển xử lý. Bấm gửi Mặt trận Tổ quốc phân loại để hồ sơ sang bước phân loại của Mặt trận Tổ quốc. | Click · xác nhận | 1000 | — |
| 34 | Hồ sơ đã chuyển. Đơn vị hoặc trạng thái trên trang chi tiết đã đổi. | Chỉ trạng thái/đơn vị | 700 | — |
| 35 | Tiếp tục chuyển sang Hội đồng nhân dân tỉnh. | Click · xác nhận | 1000 | — |
| 36 | Chuyển tiếp sang Ủy ban nhân dân tỉnh để giao việc xử lý. | Click · xác nhận | 1000 | — |
| 37 | Ủy ban nhân dân giao sở ngành hoặc đơn vị chuyên môn xử lý. | Click giao | 1000 | — |
| 38 | Tại đơn vị xử lý: tiếp nhận hồ sơ, rồi gửi đánh giá kết quả về cấp trên. | Tiếp nhận · Gửi đánh giá | 1000 | — |
| 39 | Nhập kết quả giải quyết rồi lưu. | Mở · gõ · Lưu | 1000 | kết quả |
| 40 | Phân loại hồ sơ để gắn đúng nhóm trước khi công khai. | Click Phân loại (giữa khung) | 1000 | — |
| 41 | Công khai hồ sơ trên kênh công khai để người dân xem được. Đang bật công tắc Công khai hồ sơ trên trang chi tiết. | Scroll `#VisibilityPublicToggle` giữa khung → rê ≥0,6s → bật | 1200 | — |
| 42 | Công khai kết quả sau khi đã có kết quả giải quyết. Đang bật công tắc Công khai kết quả. | Scroll `#PetitionResultIsPublicToggle` → rê ≥0,6s → bật (sau CK hồ sơ) | 1200 | — |
| 43 | Đã đi từ tiếp nhận, chuyển qua Mặt trận Tổ quốc, Hội đồng nhân dân, Ủy ban nhân dân, đến kết quả và công khai. Xin cảm ơn quý vị đã theo dõi. | Pan lịch sử | 1000 | — |

---

## 10. Bảng tự kiểm — phần Thêm thủ công

Ước tốc độ đọc EverAI đã hiệu chỉnh: **~13,6 ký tự/giây** (từ meta TTS trước).

| Trường | Số từ thoại (ước) | Chuột tới trước thoại | Nêu mục đích | Bắt buộc/không | Đọc giá trị | Ảnh hưởng bước sau | Thoại sạch | Im > 3s |
|---|---|---|---|---|---|---|---|---|
| A Tình trạng (08) | ~70 | Có | Có | Có | Có | Có | Có | Không |
| B Lĩnh vực (09) | ~55 | Có | Có | Có | Có | Có | Có | Không |
| C Nguồn (10) | ~50 | Có | Có | Có | Có | Có | Có | Không |
| D Ngày (11) | ~45 | Có | Có | Có | Có | Có | Có | Không |
| E Cấp xử lý (12) | ~75 | Có | Có | Có | Có | Có | Có | Không |
| F Địa bàn (13) | ~50 | Có | Có | Có | Có | Có | Có | Không |
| G ĐV chính (14) | ~60 | Có | Có | Có (điều kiện) | Có (trống) | Có | Có | Không |
| H ĐV phối hợp (15) | ~55 | Có | Có | Không | Có (trống) | Có | Có | Không |
| I Ẩn danh (16–17) | ~70 | Có | Có | Không | Có (bật/tắt) | Có | Có | Không |
| J Người KN (18) | ~60 | Có | Có | Có | Có | Có | Có | Không |
| K Điện thoại (19) | ~40 | Có | Có | Không | Có | Có | Có | Không |
| L Email (20) | ~45 | Có | Có | Không | Có | Có | Có | Không |
| M Địa chỉ (21) | ~45 | Có | Có | Không | Có | Có | Có | Không |
| N Đối tượng (22) | ~55 | Có | Có | Có | Có | Có | Có | Không |
| O Nội dung (23) | ~55 | Có | Có | Có | Có (ý, không đọc hết khối) | Có | Có | Không |
| P Đề xuất (24) | ~40 | Có | Có | Không | Có | Có | Có | Không |
| Q Kết quả (25) | ~40 | Có | Có | Có (*) UI | Có (trống) | Có | Có | Không |
| R Đính kèm KQ (26) | ~30 | Có | Có | Không | Có (trống) | Có | Có | Không |
| S+T Ghi chú (27) | ~35 | Có | Có | Không | Có (trống) | Có | Có | Không |
| U Lưu (28) | ~30 | Có | Có | — | — | Có | Có | Không |

**Kết luận tự kiểm phần form:** đạt các cột bảng trên.  
**Đã chốt (QA 2026-12-03):** lúc tạo với *Mới tiếp nhận* **không** giới thiệu ô Kết quả / đính kèm kết quả — nhập ở bước 39. 
**S-06:** chờ duyệt — chưa TTS/quay.

### Thời lượng ước tính (mục 8)

| Khối | Ước |
|---|---|
| List 01–05 | ~0:45 |
| **Thêm thủ công 06–28** | **~4:30 – 5:20** (thoại + pause ≥1,5 s + giữ giá trị; Ẩn danh 2 trạng thái) |
| Chi tiết + luồng 29–43 | ~3:40 – 5:00 (thực tế quay còn sync UI) |
| **Tổng clip v8** | **~9:00 – 11:00** (v7 đã quay ~6:54; form sâu hơn + dài hơn 5 phút **được phép**) |

Không đề xuất cắt giải thích. Nếu sau này muốn rút: có thể gộp S+T ghi chú, hoặc rút intro 07 — **chờ bạn chọn**, không tự làm.

---

## 11. Render phần đã sửa + khung hình

- Đã giữ v7 trong `archive/`.  
- Đã render bảng + `segments-ho-so-kien-nghi.json` (43 cảnh).  
- **Chưa TTS/quay** (chờ duyệt).  
- Khi quay: tại đầu thoại 08 / 16 / 22 — chuột phải đã đứng đúng ô (Tình trạng / Ẩn danh / Đối tượng); vùng giữa khung; chip Nông dân nhìn thấy.

---

## Việc cần bạn quyết

1. Duyệt lời **06–28** (sửa câu nào)?  
2. ~~ResultContent lúc tạo mới~~ — **đã chốt:** bỏ qua khi *Mới tiếp nhận*; nhập ở bước kết quả. 
3. Duyệt xong → `/hdsd-video MTTQ ho-so-kien-nghi` (EverAI only).
