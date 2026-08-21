# Review Figma — Mobile vs Desktop (chuẩn bị gen TC HKG)

> **Mục đích:** so sánh 3 snapshot đã kéo về repo, chỉ ra chỗ trùng / lệch / thiếu để chuẩn bị dữ liệu gen
> test case — **không** phải blueprint gen TC (`K-05` vẫn cần QA duyệt phạm vi riêng).
>
> **Căn cứ:** chỉ các file `.md` dưới đây (`K-01` — không suy từ trí nhớ hay MCP chat).
> Design nói *trông thế nào*; ngưỡng, quyền, thông báo lỗi vẫn lấy từ spec/test report/decisions.

---

## 1. Ba nguồn đã chụp

| | A · Mobile (chính) | B · Cuộc họp nhiều nội dung | C · Meeting |
|---|---|---|---|
| **File Figma** | [Họp không giấy](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW/Hop-khong-giay?node-id=4-931) | [Cuộc họp nhiều nội dung](https://www.figma.com/design/sj0hC3og66I9uLN7fThxgK/?node-id=483-4220) | [Meeting](https://www.figma.com/design/vwzdcoTKWnoD00ivYwg7dK/Meeting) |
| **File key** | `WtuE9ORJoVtuDoteTgj8pW` | `sj0hC3og66I9uLN7fThxgK` | `vwzdcoTKWnoD00ivYwg7dK` |
| **Snapshot trong repo** | `hop-khong-giay-mobile.md` | `cuoc-hop-nhieu-noi-dung.md` | `meeting.md` |
| **Sửa lần cuối trên Figma** | **2026-08-20** | 2025-02-14 | 2025-02-13 |
| **Số trang / màn / chuỗi chữ** | 2 / 43 / 854 | 3 / 120 / 2713 | 3 / 105 / 2868 |
| **Nền tảng** | **Ứng dụng mobile** (+ design system) | Web admin / cấu hình | Web màn chờ + quản trị phiên |
| **Tuổi thiết kế** | Mới nhất (~1 ngày trước lúc kéo) | ~1,5 năm | ~1,5 năm |

Lệnh kéo lại (đã ghim `--ten=` để diff không gãy khi đổi tên trên Figma):

```bash
node shared/figma/keo-design.js --file=WtuE9ORJoVtuDoteTgj8pW --out=projects/HKG/docs/figma --ten=hop-khong-giay-mobile
node shared/figma/keo-design.js --file=sj0hC3og66I9uLN7fThxgK --out=projects/HKG/docs/figma --ten=cuoc-hop-nhieu-noi-dung
node shared/figma/keo-design.js --file=vwzdcoTKWnoD00ivYwg7dK --out=projects/HKG/docs/figma --ten=meeting
```

⚠ JSON thô: ~10 + 53 + 57 MB. **Chỉ dùng `.md` để đọc và `git diff`.** Cân nhắc không commit `.json` (hoặc LFS) — xem §7.

---

## 2. Kết luận ngắn (đọc trước khi gen)

1. **Ba file không cùng một lớp sản phẩm.** A = app mobile đang họp; B = quản lý phiên/phiếu/khách mời (desktop); C = màn hình chờ + quản trị trong phiên (desktop). Gen TC phải **tách lane mobile / web**, không gộp một bộ assert chữ.
2. **Mobile là bản mới nhất** — nếu lệch chữ với B/C, **ưu tiên hỏi BA** trước khi mặc định desktop cũ đúng (`K-01`). Đừng tự lấy mobile đè lên README trạng thái cũ.
3. **Thuật ngữ phiếu đang lệch 3 hướng** — bắt buộc chốt trước khi assert:
   - Mobile: **Phiếu biểu quyết** · trạng thái list kiểu `Đang biểu quyết - Chưa tham gia` · hành động **Công khai kết quả**
   - B: **Phiếu lấy ý kiến** (tên trang/list) nhưng form ghi **Tạo mới phiếu biểu quyết** · trạng thái: `Bản nháp · Đang biểu quyết · Kết thúc · Công bố · Hoạt động`
   - C: trộn **Phiếu lấy ý kiến** / **Phiếu biểu quyết** / frame tên **Phiếu bầu** · component trạng thái: `Bản nháp · Đang biểu quyết · Đã kết thúc · Công bố · Hoạt động`
4. **Mobile không vẽ** (trong snapshot): ủy quyền, báo vắng, màn hình chờ đa vai trò, tạo/sửa phiếu, mẫu phiếu, CRUD phiên họp, khách mời, sơ đồ chỗ ngồi, kết luận, chat. Những phần đó **chỉ có trên B/C** (hoặc chưa design mobile).
5. **UX biểu quyết mobile khác desktop:** vote theo **từng vấn đề** (`Vấn đề 1/3` + `Câu trước` / `Câu tiếp` / `Gửi`), không phải một form dài như màn tạo phiếu desktop.

---

## 3. Phạm vi màn theo từng file

### A · Mobile — `hop-khong-giay-mobile.md`

| Nhóm | Màn / frame có tên | Ghi chú cho TC |
|---|---|---|
| Design system | Html (bảng màu, Be Vietnam Pro, token status…) | Không gen TC nghiệp vụ; dùng khi assert màu/font nếu có lane UI visual |
| Auth | Đăng nhập · Quên mật khẩu · Nhập mã xác thực (×2) | ⚠ Copy lệch: màn quên MK nói **4 chữ số**, màn OTP nói **6 chữ số** |
| Lịch / trang chủ | Trang chủ · xem tháng/tuần/ngày · tìm kiếm | Tab/filter: Cá nhân · Đơn vị · Phiên họp · Thông báo |
| Trong phiên | Điểm danh (tab) · Diễn biến (người tham gia) · Diễn biến (chủ trì/thư ký) | Feed live: phát biểu, duyệt/từ chối, bắt đầu biểu quyết |
| Tài liệu | Tài liệu (×2) | Tab Phiên họp / Cá nhân; upload + danh sách định dạng |
| Phiếu | Phiếu biểu quyết (người tham gia) · (chủ trì-thư ký) · Thực hiện biểu quyết (×2) · Kết quả (×2) | List trạng thái + wizard vote + kết quả % |
| Popup / menu | Kết thúc biểu quyết? · Công khai · Huỷ công khai · Từ chối phát biểu · menu Xem kết quả/Kết thúc/Xoá… | Assert confirm + CTA |

**Không thấy frame** mang chữ: ủy quyền, báo vắng, kết luận, chat, sơ đồ chỗ ngồi, tạo phiếu, mẫu phiếu.

### B · Cuộc họp nhiều nội dung — `cuoc-hop-nhieu-noi-dung.md`

| Trang | Nội dung chính |
|---|---|
| Cuộc họp nhiều nội dung | Danh sách phiên họp · tạo/duyệt/từ chối · thành phần · tài liệu · ủy quyền · thông báo vắng/hủy · trạng thái phiên họp |
| Phiếu biểu quyết | Tạo phiếu/mẫu · list phiếu lấy ý kiến · trả lời (cá nhân/đại diện ĐV) · xem kết quả · phiếu trong phiên họp · filter nâng cao |
| Quản lý khách mời | CRUD / trạng thái khách mời |

### C · Meeting — `meeting.md`

| Trang | Nội dung chính |
|---|---|
| Màn hình chờ | Chi tiết phiên theo **nhiều tổ hợp ủy quyền** · xác nhận tham gia · tài liệu · phiếu lấy ý kiến · nội dung phiên · báo vắng |
| Quản trị | Phiếu (gọi «Phiếu bầu» trên frame) · thành phần · tài liệu theo vai trò · sơ đồ chỗ ngồi · xem kết quả |
| Meeting | *Trống* trong snapshot (không frame gốc) |

---

## 4. Bảng so sánh theo chủ đề (phục vụ gen TC)

### 4.1 Đăng nhập / tài khoản

| Hạng mục | Mobile (A) | Desktop (B/C) | Hệ quả TC |
|---|---|---|---|
| Đăng nhập email + MK | Có | Không nằm trong 2 file tham chiếu này | Lane **mobile-only** |
| Quên MK + OTP | Có | — | Case OTP: **BLOCKED** tới khi chốt 4 hay 6 số |
| «Chưa có tài khoản? Đăng ký ngay» | Có trên quên MK / OTP | — | Hỏi: mobile có self-register không? Spec web chưa nói |

### 4.2 Lịch & vào phiên

| Hạng mục | Mobile (A) | Desktop (B/C) | Hệ quả TC |
|---|---|---|---|
| Lịch tháng/tuần/ngày | Có (Trang chủ) | B: danh sách phiên họp dạng bảng | Hai UI khác nhau — TC lịch mobile ≠ TC danh sách web |
| Phân loại Cá nhân / Đơn vị trên card | Có | C: ma trận vai trò trên màn chờ | Mobile đơn giản hơn; case ủy quyền **không có UI mobile trong snapshot** |
| Màn hình chờ trước họp | Không thấy | C: rất dày (ủy quyền × tổ hợp) | Gen TC ủy quyền/xác nhận tham dự → **web (C)** trước |

### 4.3 Điều hành trong phiên (diễn biến)

| Hạng mục | Mobile (A) | Desktop (B/C) | Hệ quả TC |
|---|---|---|---|
| Feed diễn biến + giờ | Có | Không cùng kiểu feed trong B; C nghiêng màn chờ/quản trị | Mobile là nguồn UI tốt nhất cho «đang họp» |
| Đăng ký phát biểu / Huỷ | Người tham gia | — | Case mobile |
| Duyệt / Từ chối (+ lý do) | Chủ trì/thư ký | — | Popup «Từ chối Nguyễn Văn C» |
| Điểm danh | Tab trên header phiên | Spec/test report có; Figma C ít nhấn | Đối chiếu thêm test report Meeting |
| Bắt đầu biểu quyết trên feed | «Bắt đầu biểu quyết: Biểu quyết 1» + CTA Tham gia / Xem kết quả / Kết thúc | C: quản trị list + Play | Mobile gắn biểu quyết vào **timeline diễn biến** |

### 4.4 Phiếu biểu quyết / lấy ý kiến

| Hạng mục | Mobile (A) | B · Nhiều nội dung | C · Meeting | Chốt trước gen |
|---|---|---|---|---|
| Tên gọi trên UI | Phiếu biểu quyết | Phiếu lấy ý kiến (list) / phiếu biểu quyết (form) | Phiếu lấy ý kiến · Phiếu biểu quyết · **Phiếu bầu** | Một thuật ngữ chuẩn cho assert |
| Tạo / sửa / mẫu phiếu | Không | Có đủ | Quản trị gắn phiên | TC CRUD phiếu → **B** (web) |
| List trạng thái (người tham gia) | `Đang biểu quyết - Chưa tham gia` · `… - Đã tham gia` · `Đã kết thúc - Công khai kết quả` · `… - Không công khai` · `Chưa bắt đầu` | Component: Bản nháp · Đang biểu quyết · Kết thúc · Công bố · Hoạt động | Bản nháp · Đang biểu quyết · Đã kết thúc · Công bố · Hoạt động | Mobile **gộp trạng thái phiếu + trạng thái cá nhân đã vote**; desktop tách |
| Công bố kết quả | Nút/popup **Công khai kết quả** · **Huỷ công khai** · **Công khai** | **Công bố** | **Công bố** | Cùng hành động? Khác chuỗi? → hỏi BA (nối `Q-HKG-05`) |
| Cách trả lời | Wizard: Vấn đề **n/m** · Câu trước · Câu tiếp · Gửi | Form / màn «Trả lời câu hỏi» (cá nhân & đại diện ĐV) | Xem kết quả trong/sau thời gian | TC mobile phải cover **điều hướng câu** |
| Kết quả | % theo phương án; chủ trì có CTA Công khai | Tổng / đã / chưa vote + biểu đồ + Xem chi tiết | Tương tự B | Assert số liệu: không tự chọn ngưỡng — chỉ assert đúng chuỗi/layout đã vẽ |
| Gắn phiên / nội dung | List trong ngữ cảnh phiên đang mở | Nơi sử dụng: Phiên họp · Độc lập · trong nội dung | PHIÊN HỌP / NỘI DUNG 1 / NỘI DUNG 2 trên list | Khớp note cũ: gắn phiên vs nội dung vs độc lập |
| Khởi chạy nhiều phiếu | Không thấy UI batch | Có ở test report; Figma list có nhiều dòng | List nhiều phiếu | Không suy từ Figma mobile là cấm song song |

### 4.5 Tài liệu

| Hạng mục | Mobile (A) | B/C | Hệ quả TC |
|---|---|---|---|
| Tab Phiên họp / Cá nhân | Có | C: Tài liệu phiên họp · Tài liệu của tôi | Tương đồng ý tưởng |
| Upload + định dạng | Có list dài (txt…pptx) | Có upload/sửa/nhóm | So khớp whitelist với test report (đã từng lệch định dạng giữa module) |
| Duyệt / thu hồi / chủ đề | Không thấy trên mobile | B/C dày | Case duyệt tài liệu → web |

### 4.6 Trạng thái phiên họp (desktop B — hữu ích cho `Q-HKG-03`)

Component **Trạng thái phiên họp** trên B:

`Bản nháp · Công bố · Chờ duyệt · Đã hủy · Bị từ chối · Đã diễn ra · Đang diễn ra`

C cũng dùng badge `Đang diễn ra` / `Công bố` trên header phiên.

→ Đây là **ứng viên chuỗi assert** tốt hơn cụm «đang diễn ra» trong văn xuôi README — vẫn phải **xác minh trên UI thật** trước khi chốt `Q-HKG-03`.

---

## 5. Lệch / rủi ro khi viết TC (ưu tiên cao)

| # | Phát hiện | Vì sao nguy hiểm | Việc cần làm trước gen |
|---|---|---|---|
| R1 | **Công khai kết quả** (mobile) vs **Công bố** (desktop/component) | Assert sai một chữ → FAIL oan (`E-05` Testcase Issue) | Hỏi BA / soi UI: cùng nghĩa hay hai hành động? |
| R2 | **Phiếu lấy ý kiến** / **biểu quyết** / **Phiếu bầu** | Case và báo cáo gọi loạn → không truy vết được | Chốt glossary trong `decisions.md` |
| R3 | OTP **4** vs **6** chữ số trên cùng file mobile | TC auth viết theo số nào cũng có thể sai | Hỏi Dev/design — ghi `pending/` |
| R4 | Mobile **không** có ủy quyền / báo vắng / màn chờ | Gen TC mobile mà copy ma trận ủy quyền từ C → case không chạy được | Scope: ủy quyền = web; mobile ghi «ngoài phạm vi snapshot» hoặc BLOCKED |
| R5 | Desktop B/C **cũ hơn mobile ~18 tháng** | Có thể đã đổi nghiệp vụ trên mobile chưa sync web Figma | Diff nghiệp vụ: ưu tiên mobile + test report; Figma web chỉ tham chiếu |
| R6 | Không có prototype flow trong snapshot | Không biết bấm A ra B | Luồng vẫn lấy từ README §4 + test report; Figma chỉ assert UI |
| R7 | Frame vô danh (`Frame 70`, `Background+Border+Shadow`…) | Dễ bỏ sót popup | Khi gen mobile: liệt kê hết popup có chữ «Xác nhận/Huỷ/Công khai» |
| R8 | Tích hợp phiếu vào Meeting (`D-04`) chưa xong | Case khởi chạy từ phiên = `BLOCKED` | Không viết kỳ vọng PASS cho luồng đó đến khi dev xong |

---

## 6. Đề xuất cách dùng khi gen TC

### 6.1 Nguồn sự thật theo lane

| Lane TC | Snapshot chính | Snapshot phụ |
|---|---|---|
| Mobile — auth, lịch, diễn biến, phiếu (tham gia/điều hành), tài liệu trong phiên | **A** | Test report Meeting / Phiếu |
| Web — CRUD phiên họp, duyệt, khách mời | **B** | README §4.1 |
| Web — màn chờ, ủy quyền, xác nhận tham dự | **C** | `Thao tác cho từng thành phần…xlsx` |
| Web — CRUD phiếu / mẫu / kết quả chi tiết | **B** (+ sheet Phiếu trong test report) | C (gắn phiên) |

### 6.2 Gói dữ liệu nên chuẩn bị trước blueprint

1. **Glossary UI** (1 trang): tên module + chuỗi trạng thái phiếu/phiên/tài liệu theo từng platform.
2. **Ma trận màn × vai trò** chỉ cho màn **có trên Figma tương ứng** (mobile: tham gia / chủ trì-thư ký; web C: đủ tổ hợp ủy quyền).
3. **Dữ liệu thăm dò** (K-02): chuỗi dài tiêu đề phiếu, file biên dung lượng, OTP sai — không bịa số liệu nghiệp vụ phiên họp.
4. **Câu hỏi treo** phải đóng (hoặc chấp nhận BLOCKED) trước khi chấm PASS các case phụ thuộc chuỗi chữ.

### 6.3 Không làm

- Không regenerate toàn bộ TC khi chỉ mobile đổi (`K-06`).
- Không assert màu token design system trừ khi có lane visual riêng.
- Không suy «mobile không vẽ = hệ thống không có» — chỉ suy «chưa có căn cứ design mobile để viết UI TC».

---

## 7. Artifact trong repo

| File | Giữ? | Ghi chú |
|---|---|---|
| `hop-khong-giay-mobile.md` | **Có** — nguồn đọc | Commit được |
| `cuoc-hop-nhieu-noi-dung.md` | **Có** | Commit được |
| `meeting.md` | **Có** | Commit được |
| `*.json` (~120 MB) | Bằng chứng API | Nặng git — nên `.gitignore` hoặc Git LFS; kéo lại bằng lệnh §1 khi cần |
| File này `REVIEW-mobile-vs-desktop.md` | **Có** | Review tay — **không** bị `keo-design.js` ghi đè |

---

## 8. Câu hỏi cần chốt trước / trong lúc gen

Đã đưa vào `projects/HKG/pending/README.md` (2026-08-20):

| Mã | Nội dung |
|---|---|
| `Q-HKG-03` (bổ sung) | Ứng viên badge phiên họp từ Figma B — chưa xác minh UI |
| `Q-HKG-05` (bổ sung) | Lệch tên trạng thái phiếu mobile vs desktop |
| `Q-HKG-11` | «Công khai kết quả» (mobile) = «Công bố» (desktop)? |
| `Q-HKG-12` | OTP quên mật khẩu: 4 hay 6 số? |
| `Q-HKG-13` | Phạm vi app mobile đợt này | **Đóng → `decisions.md` D-07** (2026-08-20) |
| `Q-HKG-14` | «Phiếu bầu» trên Meeting — nhầm tên hay thuật ngữ? |
| `Q-HKG-15` | File mobile `WtuE9…` đã duyệt / vào xlsx chưa? |
| `Q-HKG-10` (cập nhật) | Vẫn thiếu link xlsx; đã có snapshot B/C |
| *(đã đóng)* `Q-HKG-09` | → `decisions.md` **D-05** (đọc Figma bằng PAT, không phụ thuộc MCP) |

README §8 đã cập nhật bảng Figma + đường dẫn snapshot.

---

## 9. Việc tiếp theo gợi ý

1. QA/BA trả lời các mã `Q-HKG-11`…`15` (và bổ sung trên `03`/`05`) — ưu tiên R1–R3 + phạm vi mobile.
2. Lấp glossary vào `decisions.md` khi chốt.
3. Gọi `/gen-tc-manual` với blueprint **tách mobile / web**, căn UI theo đúng `.md` lane.

---

*Snapshot kéo: 2026-08-20 · token Figma PAT · script `shared/figma/keo-design.js`.*
