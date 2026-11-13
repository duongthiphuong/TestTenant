# Kịch bản quay video — AI Studio

> Nguồn UI: UAT `https://lumina-qctechnology.ddns.me` · cập nhật 2026-11-13 (bản duyệt)  
> Menu: **AI Studio HOT** → `/ai-studio` *(khác hẳn **Công cụ** `/cong-cu` — xem file 01)*  
> Demo chính: **Tạo ảnh** (chọn mẫu → **click chỗ bôi vàng** sửa tên/nội dung gợi ý → tạo → giới thiệu ảnh)  
> Demo phụ: **Tạo slide** (phù hợp domain hành chính; UAT có thể flaky — xem quy trình quay bên dưới)  
> HDSD (không demo kết quả): **Tạo video** · **Tạo nhạc** — vào trang, chỉ rõ control, không bấm sinh kết quả  
> Thời lượng gợi ý: 5–7 phút

---

## Quy trình quay (đã chốt hướng — chờ duyệt kịch bản)

1. **Duyệt kịch bản này trước** — chưa TTS / chưa quay.
2. Sau duyệt: **quay hình trước** (có thể nhiều take).
3. Chỉ giữ take nào **Tạo slide PASS** (có kết quả / Tải PPTX).
4. Sau đó mới **TTS Thùy Trang** + **ghép audio** khớp hành động trên take đã chọn.
5. Chờ AI (ảnh / slide): chèn silence đúng chỗ chờ — không dồn silence cuối file.

---

## Chuẩn bị trước khi quay

| Hạng mục | Gợi ý |
|---|---|
| Tài khoản | Đã đăng nhập **Admin** sẵn |
| Prompt / mẫu ảnh | Mẫu **Sự kiện** (hoặc tương đương) — **sửa chỗ bôi vàng** theo gợi ý (tên sự kiện, đơn vị…) |
| Slide demo | Mẫu **Báo cáo kết quả** · ngữ cảnh UBND xã Minh Phú · số trang mặc định (vd 8) |
| Ảnh tham chiếu | Không bắt buộc (video/nhạc chỉ HDSD, không sinh kết quả) |
| Nhấn mạnh | Click đúng **AI Studio HOT**, không click **Công cụ** |

---

## Phần A — Mở AI Studio

### Cảnh A1 · Mở đầu (8–10 giây)

**Hình:** Giao diện đã login, pan nhẹ menu trái.

**Lời thoại:**

> Sau đây là video hướng dẫn người dùng sử dụng **AI Studio** trên hệ thống Lumina.

---

### Cảnh A2 · Vào menu AI Studio (10–15 giây)

**Hình:** Menu trái → dừng rõ tại **AI Studio** (nhãn **HOT**) → click.  
*(Không click **Công cụ** ngay phía trên.)*

**Lời thoại:**

> Đầu tiên, trên giao diện hệ thống, tại **menu bên trái**, người dùng nhấn vào mục **AI Studio**.

**Sau click:** URL `/ai-studio`, dòng chào **Chào mừng đến với AI Studio**, mô tả: *“Không gian sáng tạo hình ảnh, video, âm thanh và nội dung với AI.”*

**Lời thoại tiếp:**

> Sau đó, màn hình trang chủ AI Studio hiện ra là không gian sáng tạo nội dung bằng AI với bốn nhóm chức năng chính: **Tạo ảnh**, **Tạo video**, **Tạo nhạc** và **Tạo slide**. Phía dưới là khu vực **Đã tạo gần đây** để xem lại nội dung đã sinh.

---

### Cảnh A3 · Giới thiệu 4 cổng vào (15–20 giây)

**Hình:** Lần lượt rê chuột (chưa click hết) qua 4 thẻ:

| Thẻ | Mô tả trên UI |
|---|---|
| **Tạo ảnh** | Hiện thực hoá hình ảnh sáng tạo của bạn bằng AI |
| **Tạo video** | Biến ý tưởng thành video sống động. |
| **Tạo nhạc** | Sáng tác nhạc theo chủ đề, thể loại và cảm xúc. |
| **Tạo slide** | Biến ý tưởng và tài liệu thành bài thuyết trình. |

**Lời thoại:**

> Người dùng chọn đúng nhu cầu: tạo hình ảnh, tạo video, sáng tác nhạc, hoặc tạo bài thuyết trình. Trong video này, chúng ta sẽ đi sâu vào **Tạo ảnh** và **Tạo slide** — hai phần thường dùng trong công việc hành chính. Với **Tạo video** và **Tạo nhạc**, chúng ta sẽ vào từng trang để hướng dẫn các bước sử dụng.

---

## Phần B — Demo chính: Tạo ảnh

### Cảnh B1 · Mở Tạo ảnh (8–10 giây)

**Hình:** Click thẻ **Tạo ảnh**.

**Lời thoại:**

> Người dùng nhấn **Tạo ảnh** để vào màn hình tạo hình ảnh với Lumina AI Studio.

**Sau click:** URL `/ai-studio/tao-anh`, tiêu đề **Tạo ảnh với Lumina AI Studio**.

---

### Cảnh B2 · Làm quen giao diện (15–20 giây)

**Hình:** Pan các vùng chính trên UI:

- Nhóm công cụ: **Tạo ảnh** · **Tạo biểu đồ** · **Tạo infographic** (có nhãn **MỚI**)
- **Tỉ lệ khung hình** (mặc định **Tự động**)
- **Phong cách** (mặc định **Tự động**)
- **Thư viện câu lệnh mẫu** (các mẫu sẵn: Sự kiện, Quảng cáo, Quy trình, Truyền thông, Chân dung…)
- Các gợi ý thể loại/phong cách sẵn: Quảng cáo, Ứng dụng, Chân dung, Quy trình, Biểu mẫu…
- Dòng hạn mức: *Còn lại hôm nay … · tháng này …*

**Lời thoại:**

> Trên màn hình **Tạo ảnh**, người dùng thấy các chế độ **Tạo ảnh**, **Tạo biểu đồ** và **Tạo infographic**. Có thể chỉnh **Tỉ lệ khung hình** và **Phong cách**. Đặc biệt, bên dưới có **Thư viện câu lệnh mẫu** — đây là nơi chọn sẵn các mẫu gợi ý theo chủ đề như sự kiện, quảng cáo, chân dung, truyền thông… để không phải tự nghĩ câu lệnh từ đầu.

---

### Cảnh B3 · Chọn mẫu + sửa chỗ bôi vàng (25–35 giây) — QUAN TRỌNG

**Hình (đúng thứ tự):**

1. Click một mẫu trong **Thư viện câu lệnh mẫu** (ưu tiên **Sự kiện**).
2. Hệ thống nạp câu lệnh mẫu vào ô mô tả — trong câu lệnh có **đoạn bôi vàng** (placeholder cần sửa: tên sự kiện, tên đơn vị, nội dung gợi ý…).
3. **Click chuột vào từng chỗ bôi vàng** → xóa placeholder → gõ nội dung thật theo đúng gợi ý trên mẫu  
   *(ví dụ: tên sự kiện «Ngày hội Đại đoàn kết toàn dân tộc», đơn vị «UBND xã Minh Phú» — khớp ngữ cảnh hành chính, không dùng tiền tố test).*
4. Camera zoom rõ vào ô đang sửa để người xem thấy thao tác.
5. (Tuỳ chọn) Chỉnh thêm **Tỉ lệ khung hình** / **Phong cách** nếu cần; không chắc thì giữ **Tự động**.

**Lời thoại:**

> Để bắt đầu nhanh, người dùng chọn một mẫu trong **Thư viện câu lệnh mẫu**, ví dụ **Sự kiện**. Trong câu lệnh mẫu, hệ thống đã đánh dấu sẵn các chỗ cần điền bằng màu vàng. Người dùng **nhấp vào từng chỗ bôi vàng** và sửa đúng theo gợi ý — ví dụ điền tên sự kiện, tên đơn vị — để ảnh tạo ra khớp với nội dung thực tế.

---

### Cảnh B4 · Tạo ảnh (10–15 giây + chờ AI)

**Hình:** Nhấn nút tạo/sinh ảnh trên form *(đúng nhãn CTA đang hiện — thường **Gửi**)* → chờ xử lý (silence pad nếu thoại ngắn hơn thời gian chờ).

**Lời thoại:**

> Khi đã sửa xong các chỗ bôi vàng cho đúng yêu cầu, người dùng nhấn gửi để tạo ảnh. Hệ thống sẽ xử lý trong giây lát.

---

### Cảnh B5 · Giới thiệu ảnh đã gen xong (15–25 giây) — BẮT BUỘC

**Hình:**

1. Ảnh kết quả hiện ra → **zoom / pan rõ ảnh** vừa tạo (không cắt cảnh ngay).
2. Rê chuột chỉ vùng kết quả + nút **tải / lưu** nếu có trên UI *(chỉ chỉ, không tải thật)*.
3. Nhắc nhẹ dòng hạn mức *Còn lại hôm nay / tháng này* nếu còn trên màn.

**Lời thoại:**

> Đây là ảnh mà hệ thống vừa tạo xong theo đúng nội dung đã chỉnh trong mẫu. Người dùng xem lại kết quả trên màn hình; nếu ưng ý có thể tải về máy, hoặc chỉnh lại câu lệnh rồi tạo lại. 

---

### Cảnh B6 · Nhắc Tạo biểu đồ / Infographic (10 giây, tuỳ chọn)

**Hình:** Click nhanh **Tạo biểu đồ** hoặc **Tạo infographic**, pan form, rồi quay lại **Tạo ảnh** *(hoặc về hub)*.

**Lời thoại:**

> Trong cùng khu vực tạo ảnh, người dùng còn có thể chuyển sang **Tạo biểu đồ** hoặc **Tạo infographic** khi cần minh họa số liệu hoặc thông tin dạng đồ họa.

---

## Phần C — Demo phụ: Tạo slide

### Cảnh C1 · Về hub rồi mở Tạo slide (10 giây)

**Hình:** Click lại **AI Studio** trên menu (hoặc breadcrumb/quay lại) → click thẻ **Tạo slide**.

**Lời thoại:**

> Tiếp theo, chúng ta xem chức năng **Tạo slide** — biến ý tưởng và tài liệu thành bài thuyết trình. Đây là phần thường dùng trong công việc hành chính.

**Sau click:** `/ai-studio/tao-slide`, tiêu đề **Tạo bài thuyết trình với Lumina AI Studio**.

---

### Cảnh C2 · Làm quen form slide (15–20 giây)

**Hình:** Pan các vùng chính:

- Thư viện mẫu (UI hiện tại): nhóm **Họp & báo cáo** · **Giới thiệu** · **Đào tạo**… — chọn card aria **Báo cáo kết quả** (không click phiên sidebar)
- **Số trang slide** (từ 1 đến 40; mặc định thường 8)
- Ghi chú đính kèm tài liệu nguồn (nếu hiện trên UI)
- **Thư viện câu lệnh mẫu**
- Hạn mức *Còn lại hôm nay … · tháng này …*

**Lời thoại:**

> Trên màn hình tạo slide, người dùng thấy các mẫu sẵn như **Báo cáo kết quả**, **Giới thiệu doanh nghiệp**, **Bài giảng**, cùng phần chọn **số trang slide** và thư viện câu lệnh mẫu.

---

### Cảnh C3 · Chọn mẫu + hoàn thiện mô tả (20–25 giây)

**Hình:**

1. Click mẫu **Báo cáo kết quả** (ưu tiên domain hành chính).
2. Nếu có chỗ bôi vàng / placeholder trong câu lệnh → click sửa tương tự phần ảnh.
3. Ô mô tả: nội dung báo cáo kết quả công tác (vd quý IV năm 2026, UBND xã Minh Phú) — **không đọc dài** nội dung đang gõ; lời thoại chỉ nói đang nhập yêu cầu.
4. Giữ số trang mặc định (vd 8) trừ khi cần đổi.

**Lời thoại:**

> Người dùng chọn mẫu **Báo cáo kết quả**, rồi chỉnh mô tả cho đúng nội dung cần trình bày — ví dụ báo cáo kết quả công tác của đơn vị. Có thể giữ số trang mặc định hoặc điều chỉnh theo nhu cầu.

---

### Cảnh C4 · Tạo slide và giới thiệu kết quả (30–60 giây + chờ AI)

**Hình:**

1. Nhấn **Gửi** / CTA tạo → chờ xử lý (có thể dài; silence pad).
2. Khi có kết quả: pan / zoom bài thuyết trình hoặc danh sách slide vừa tạo.
3. Chỉ rõ nút **Tải PPTX** / tải về *(chỉ chỉ, không tải thật trong clip)*.
4. **Take chỉ được dùng khi bước này PASS** — nếu fail («Không tạo được…») thì quay lại take khác.

**Lời thoại:**

> Khi đã sẵn sàng, người dùng nhấn gửi. Hệ thống sẽ tạo bài thuyết trình. Sau khi hoàn tất, người dùng xem lại các slide trên màn hình và có thể tải file PowerPoint về máy khi cần.

---

## Phần D — HDSD Tạo video (không demo kết quả)

### Cảnh D1 · Mở Tạo video (8–10 giây)

**Hình:** Về `/ai-studio` → click thẻ **Tạo video** → vào `/ai-studio/tao-video`.

**Lời thoại:**

> Tiếp theo là chức năng **Tạo video**. Trong phần này chúng ta hướng dẫn các bước sử dụng trên giao diện.

---

### Cảnh D2 · Chỉ rõ control / cách dùng (20–30 giây)

**Hình:** Pan chậm từng nhóm control (chỉ chỉ, **không** nhấn CTA tạo):

- Tiêu đề **Tạo video với Lumina AI Studio**
- Ô mô tả ý tưởng video
- Gợi ý trên UI (nếu có): nếu chữ trên video lỗi, thêm *“Không hiển thị text trong video”* hoặc dùng ảnh tham chiếu
- **Chế độ:** Dùng ảnh tham chiếu · Dùng ảnh đầu – cuối
- **Tỉ lệ khung hình:** Tự động · 16:9 · 9:16
- **Thời lượng:** 3s / 10s…
- **Tạo cảnh tiếp theo** (kéo dài tới ~5 phút) — chỉ rê chuột giới thiệu
- Hạn mức ngày / tháng

**Lời thoại:**

> Trên màn hình tạo video, người dùng nhập mô tả ý tưởng, chọn **chế độ** (ảnh tham chiếu hoặc ảnh đầu–cuối), **tỉ lệ khung hình** và **thời lượng**. Nếu muốn kéo dài video, dùng **Tạo cảnh tiếp theo**. Sau khi cấu hình xong, người dùng nhấn gửi để hệ thống tạo video — phần sinh kết quả các bạn có thể tự thử trên hệ thống.

---

## Phần E — HDSD Tạo nhạc (không demo kết quả)

### Cảnh E1 · Mở Tạo nhạc (8–10 giây)

**Hình:** Về `/ai-studio` → click thẻ **Tạo nhạc** → `/ai-studio/tao-nhac`.

**Lời thoại:**

> Cuối cùng trong phần hướng dẫn nhanh là chức năng **Tạo nhạc** — sáng tác nhạc theo chủ đề, thể loại và cảm xúc.

---

### Cảnh E2 · Chỉ rõ control / cách dùng (20–30 giây)

**Hình:** Pan control (chỉ chỉ / chọn minh họa nhẹ nếu cần nhìn thấy trạng thái; **không** nhấn gửi tạo nhạc):

- **Lời hát:** Có lời / Không lời
- **Độ dài:** Ngắn / Chuẩn
- **Thể loại:** Pop, Ballad, EDM, Lofi…
- **Tâm trạng:** Tự động / Vui / Êm dịu…
- **Thư viện câu lệnh mẫu** + ô mô tả
- Hạn mức ngày / tháng

**Lời thoại:**

> Trên màn hình tạo nhạc, người dùng chọn **có lời hoặc không lời**, **độ dài**, **thể loại** và **tâm trạng**, có thể lấy gợi ý từ thư viện câu lệnh mẫu hoặc tự mô tả yêu cầu, rồi nhấn gửi để hệ thống sáng tác. Trong video này chúng ta dừng ở bước hướng dẫn cấu hình.

---

## Phần F — Kết thúc (8–10 giây)

**Hình:** Quay về `/ai-studio`, pan 4 thẻ chính + **Đã tạo gần đây**.

**Lời thoại:**

> Đó là hướng dẫn sử dụng **AI Studio** trên Lumina: vào menu **AI Studio**, tạo ảnh từ mẫu, tạo slide thuyết trình cho công việc hành chính, đồng thời nắm cách dùng **Tạo video** và **Tạo nhạc**. Xin cảm ơn quý vị đã theo dõi.

---

## Shotlist nhanh

| # | Shot | Action UI | Voice key |
|---|---|---|---|
| A1 | Intro | Home + menu | Giới thiệu AI Studio |
| A2 | Menu | Click **AI Studio HOT** | Vào `/ai-studio` |
| A3 | Hub | 4 thẻ chức năng | Ảnh + Slide sâu; Video + Nhạc HDSD |
| B1 | Open | **Tạo ảnh** | Vào tạo ảnh |
| B2 | UI | Pan form | Công cụ + cấu hình |
| B3 | Template | Chọn mẫu → **click chỗ bôi vàng** → sửa tên/nội dung | Sửa đúng gợi ý |
| B4 | Run | Gửi tạo ảnh | Chờ AI |
| B5 | Result | Zoom ảnh vừa gen + chỉ tải | **Giới thiệu ảnh đã gen** |
| C1–C4 | Slide | Mẫu Báo cáo kết quả → Gửi → xem / chỉ Tải PPTX | Demo phụ (take PASS mới dùng) |
| D1–D2 | Video | Vào trang · pan control · **không tạo** | HDSD |
| E1–E2 | Nhạc | Vào trang · pan control · **không tạo** | HDSD |
| F | Outro | Hub AI Studio | Kết thúc |

---

## Ghi chú đúng UI (tránh đọc sai khi quay)

- **AI Studio** (`/ai-studio`) và **Công cụ** (`/cong-cu`) là **hai mục menu riêng**.
- AI Studio không phải thư viện 48 tool hành chính; đó là không gian sáng tạo ảnh/video/nhạc/slide.
- Chỗ “chọn theo template” trên AI Studio thể hiện qua **Thư viện câu lệnh mẫu** (rõ ở **Tạo ảnh**, **Tạo slide**, **Tạo nhạc**).
- Trên **Tạo ảnh**: sau khi chọn mẫu, **bắt buộc** click vào **chỗ bôi vàng** trong câu lệnh để sửa tên/nội dung theo gợi ý — không bỏ qua bước này; sau khi gen xong **bắt buộc** có cảnh giới thiệu ảnh.
- **Tạo video** / **Tạo nhạc**: vào trang + HDSD control; **không** demo sinh kết quả trong clip này.
- Control **Lời hát** / **Độ dài** là `button[role=radio]` — khi quay/automation phải click đúng control.
- Hạn mức “Còn lại hôm nay / tháng này” hiện trên từng trang con — có thể nhắc nhẹ khi quay.
- **2026-11-13 (bản duyệt):** đưa demo phụ về **Tạo slide** (domain hành chính); Video + Nhạc = HDSD; ảnh = sửa bôi vàng + giới thiệu kết quả. Quy trình: duyệt KB → quay take → chỉ lấy take slide PASS → mới TTS/ghép.
