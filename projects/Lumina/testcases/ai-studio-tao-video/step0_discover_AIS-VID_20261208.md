# Bước 0 — Discover AIS-VID (Tạo video) · 2026-12-08

**Môi trường:** UAT `https://lumina-qctechnology.ddns.me` · tài khoản `user_A`  
**Route:** `/ai-studio/tao-video`  
**Artifact:** `projects/Lumina/results/_discover-tao-video-2026-12-08T11-16-46/`  
**Đối chiếu:** `decisions.md` D-09 · `locale-vi.js` (bundle) · `ai-studio-service.js` · BUG-LIST L-04  
**Không Gửi gen** trong lượt discover (tránh trừ giây).

---

## 1. Control / option

| # | Mục | Giá trị / mặc định | Nguồn | Nhãn |
|---|---|---|---|---|
| C1 | Chế độ | **Dùng ảnh tham chiếu** (mặc định, đang chọn) · **Dùng ảnh đầu – cuối** | UI dump + screenshot `02-tao-video.png`; D-09 #1 | [XÁC NHẬN] |
| C2 | Đổi sang «Đầu – cuối» | Hiện 2 slot **Ảnh đầu** / **Ảnh cuối** + copy «Ảnh đầu và ảnh cuối, nối bằng mũi tên.» | `probe2.json` modeAfterEnd | [XÁC NHẬN] |
| C3 | Tỉ lệ khung hình | **Tự động** (mặc định, `aria-pressed=true`) · **16:9** · **9:16** | UI + `probe2.ratios` | [XÁC NHẬN] |
| C4 | Thời lượng | `input[type=range]` min=**3** max=**10** value mặc định=**10**; nhãn «10 giây», «3s–10s» | `dump.json` inputs + `probe2.durationUi`; D-09 #4 | [XÁC NHẬN] |
| C5 | Ô mô tả | `textarea` placeholder UI: «Mô tả cảnh, chuyển động và bối cảnh của video...» · `maxLength=10000` | `dump.json` / `probe2` | [XÁC NHẬN] |
| C6 | Placeholder locale (khác UI?) | locale `descriptionPlaceholder`: «Mô tả cảnh, nhân vật, hành động và bối cảnh…» | `locale-video-hits` | [MÂU THUẪN] UI vs locale (2 câu khác nhau) |
| C7 | Nút Gửi | `button[aria-label=Gửi]` — disabled khi prompt rỗng/space; enable từ 1 ký tự | `probe2.validation` | [XÁC NHẬN] |
| C8 | Tối ưu câu lệnh | `aria-label=Tối ưu câu lệnh` — disabled khi trống | dump buttons; D-09 #10 | [XÁC NHẬN] |
| C9 | Mic | `aria-label=Nhập bằng giọng nói` | dump buttons | [XÁC NHẬN] |
| C10 | Đính kèm (ghim) | `aria-label=Đính kèm` · `input[type=file]` accept=`image/jpeg,image/png,video/mp4,.jpg,.jpeg,.png,.mp4` · `multiple=true` | dump + probe2 | [XÁC NHẬN] |
| C11 | Hint chế độ tham chiếu | «Đính kèm ảnh (jpg, png) hoặc video mp4 làm tham chiếu bằng nút ghim.» | UI textSample | [XÁC NHẬN] |
| C12 | Thư viện mẫu | Có khối «Thư viện mẫu» + tip chữ trên video | UI | [XÁC NHẬN] |
| C13 | Tip chữ | «Nếu chữ hiện chưa đúng trên video, hãy thêm “Không hiển thị text trong video” hoặc dùng ảnh tham chiếu…» | UI + locale `textTip` | [XÁC NHẬN] |
| C14 | Tip chuỗi cảnh | «Tạo video đầu tiên và nhấn "Tạo cảnh tiếp theo" để kéo dài video lên đến 5 phút.» | UI; locale `starterLead` / `chainTooLong` | [XÁC NHẬN] |
| C15 | Nút «Tạo cảnh tiếp theo» | Có trong locale (`createScene`); **không** thấy nút trên màn khi chưa có video | dump `nextScene=[]` vs tip; D-09 #18 | [SUY LUẬN] hiện sau khi có cảnh |
| C16 | Header | Quay lại · Tạo phiên mới · Lịch sử phiên AI Studio | dump aria | [XÁC NHẬN] |

---

## 2. Validation

| # | Rule | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| V1 | Prompt bắt buộc | Rỗng → Gửi disabled; chỉ space → disabled; 1 ký tự → enable | probe2; D-09 #5 | [XÁC NHẬN] |
| V2 | Độ dài prompt DOM | `maxLength=10000` trên textarea | dump | [XÁC NHẬN] |
| V3 | Độ dài vs D-09 | D-09 #6: «Prompt **không** giới hạn ký tự» | decisions.md D-09 | [MÂU THUẪN] D-09 vs DOM 10000 |
| V4 | Setter React vượt max | Gán 20000 ký tự qua native setter → `len=20000`, Gửi vẫn enable | probe2.huge20k | [XÁC NHẬN] (hành vi); cần TC API có cắt không |
| V5 | Copy locale bắt buộc | `promptRequired` = «Nhập mô tả video trước khi tạo.» | locale | [XÁC NHẬN] (chưa thấy toast khi disabled) |
| V6 | Ảnh tham chiếu | JPG/JPEG/PNG · tối đa **1 ảnh** · **10MB**/ảnh · tổng 10MB | locale `referenceImageInfo` | [XÁC NHẬN] |
| V7 | Video tham chiếu | MP4 · tối đa **1** · **50MB** · cắt còn **10 giây đầu** nếu dài hơn | locale `referenceVideoInfo` / `referenceVideoTrim` / `videoInvalid` | [XÁC NHẬN] |
| V8 | D-09 upload | D-09 #7 JPG PNG; #8 dung lượng «hiện chưa giới hạn»; #9 px chưa giới hạn | decisions.md | [MÂU THUẪN] D-09 #8 vs locale 10MB/50MB; D-09 #7 thiếu MP4 mà UI/accept có |
| V9 | `multiple=true` trên file input | DOM cho multiple; locale nói max 1 | dump/probe2 vs locale | [MÂU THUẪN] |
| V10 | Ảnh bắt buộc? | D-09 #3: chế độ tham chiếu **không bắt buộc** ảnh | D-09 | [XÁC NHẬN] (chưa probe gen) |
| V11 | Đổi chế độ sau upload | D-09 #2: ảnh xóa/đổi theo chế độ; prompt giữ | D-09 | [XÁC NHẬN] (rule đã chốt; cần TC) |
| V12 | Kéo-thả | D-09 #11: **Có** | D-09 | [SUY LUẬN] chưa bắt event DnD trên live |

---

## 3. Quota

| # | Rule | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| Q1 | Đơn vị UI | «Còn **280 giây** hôm nay · **1.750 giây** tháng này» | UI dump | [XÁC NHẬN] |
| Q2 | API `media_type=video` | `remaining_units_day=280`, `remaining_units_month=1750`, `units_per_day=300`, `units_per_month=1800`, `used_units_day=20` | `api-detail.json` | [XÁC NHẬN] |
| Q3 | API còn có «lượt» | `per_day=40`, `remaining_day=38`, `used_day=2` (song song với giây) | cùng API | [XÁC NHẬN] |
| Q4 | Admin copy | «Ảnh tính theo lượt. Video và nhạc tính thêm theo giây.» | locale `aiStudioUnlimited` | [XÁC NHẬN] |
| Q5 | Locale template giây | `quotaTime` = «Còn {{day}} giây hôm nay · {{month}} giây tháng này» | locale | [XÁC NHẬN] (khớp UI) |
| Q6 | Locale template lượt | `quota` = «Còn lại hôm nay {{day}} · tháng này {{month}}» (không chữ giây) | locale | [SUY LUẬN] có thể dùng cho admin/lượt |
| Q7 | Trừ khi nào | D-09 #16: trừ khi **thành công**; fail không trừ | D-09 | [XÁC NHẬN] (rule chốt; chưa đo lại 2026-12-08) |
| Q8 | Hết ngày/tháng | `quotaDay` / `quotaMonth` / `quotaBlocked` (nguyên văn locale video) | locale | [XÁC NHẬN] |
| Q9 | Reset / timezone | — | — | [KHÔNG TÌM THẤY] |
| Q10 | Hoàn khi hủy/đóng tab | D-09 #12: F5/rời trang → job **tiếp tục** (không nói hoàn) | D-09 | [SUY LUẬN] trừ theo kết quả cuối job |
| Q11 | Phạm vi | Theo đơn vị/tenant (copy «Đơn vị đã dùng hết…») | locale | [XÁC NHẬN] |
| Q12 | UI chỉ hiện giây | Không thấy số «38/40 lượt» trên màn tạo | UI vs API `remaining_day` | [MÂU THUẪN] / cần hỏi: assert theo giây hay cả lượt? |

---

## 4. Luồng job / trạng thái

| # | Mục | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| J1 | API tạo | `POST /api/v1/ai-studio/videos` FormData: `prompt`, `ratio`, `seconds`, `mode`, `sessionId?`, `referenceImage?`, `referenceVideo?`, `startImage?`, `endImage?` | `ai-studio-service.js` (fn Y) | [XÁC NHẬN] |
| J2 | Cảnh tiếp | `POST /api/v1/ai-studio/videos/{id}/scenes` | service Z | [XÁC NHẬN] |
| J3 | Trim | `POST .../videos/{id}/trim` `{start,end}` | service | [XÁC NHẬN] |
| J4 | List / get / title / delete | GET `/videos`, GET `/videos/{id}`, POST title, DELETE | service | [XÁC NHẬN] |
| J5 | Job poll / recover | GET `/jobs/{id}` · POST `/jobs/{id}/recover` | service; locale `recoverHint` | [XÁC NHẬN] |
| J6 | Async | Copy «Đang dựng video…», «có thể mất vài phút», recover «không tạo lượt mới» | locale | [XÁC NHẬN] |
| J7 | Copy trạng thái | `creating` «Đang dựng video…» · `rendering` «Đang dựng cảnh» · `renderingHint` · `creatingYours` · `finishing` · `exporting` · `loading` | locale | [XÁC NHẬN] |
| J8 | Fail | «Tạo video không thành công.» + «Thử lại» | locale `failed`/`retry`; BUG L-04 | [XÁC NHẬN] |
| J9 | Timeout | «Hệ thống tạo video phản hồi quá lâu. Video có thể vẫn đang được hoàn tất.» | locale `providerTimeout` | [XÁC NHẬN] |
| J10 | Unreachable / busy / interrupted | locale `providerUnreachable`, `busy`, `interrupted` | locale | [XÁC NHẬN] |
| J11 | Chain max | «Video đã chạm mức 5 phút.» · ffmpeg missing copy | locale `chainTooLong` / `ffmpegMissing` | [XÁC NHẬN] |
| J12 | Song song / hàng đợi | `videoBusy` «Video này đang được dựng.» | locale | [SUY LUẬN] chưa rõ multi-tab serialize |
| J13 | Timeout số giây | — | — | [KHÔNG TÌM THẤY] |

---

## 5. Provider / kiểm duyệt

| # | Mục | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| M1 | Provider name | — (không lộ trên UI user) | discover | [KHÔNG TÌM THẤY] |
| M2 | System prompt admin | Có field cấu hình `aiStudioVideoSystemPrompt` | locale admin | [XÁC NHẬN] (admin only) |
| M3 | Moderation / từ chối nội dung | — | — | [KHÔNG TÌM THẤY] |
| M4 | Watermark | `watermarkFailed` «Video đã tạo nhưng chưa xác nhận được việc xóa watermark.» | locale | [XÁC NHẬN] |

---

## 6. Copy lỗi (nguyên văn — ưu tiên locale video)

| Key | Text |
|---|---|
| failed | Tạo video không thành công. |
| promptRequired | Nhập mô tả video trước khi tạo. |
| quotaDay | Đơn vị đã dùng hết suất video trong ngày. |
| quotaMonth | Đơn vị đã dùng hết suất video trong tháng. |
| quotaBlocked | Hạn mức video đang tắt. Người quản trị cần đặt suất video lớn hơn 0 trong cấu hình AI Studio. |
| providerMissing | Đơn vị chưa cấu hình hệ thống tạo video. |
| providerTimeout | Hệ thống tạo video phản hồi quá lâu. Video có thể vẫn đang được hoàn tất. |
| providerUnreachable | Không kết nối được hệ thống tạo video. |
| recoverHint | Video có thể đã tạo xong phía hệ thống tạo video. Bấm để lấy lại mà không tạo lượt mới. |
| chainTooLong | Video đã chạm mức 5 phút. |
| videoInvalid | Chỉ nhận một video MP4, tối đa 50MB. |
| confirmDelete | Xóa video này? |
| retry | Thử lại |

---

## 7. Lịch sử / hub / tải / quyền

| # | Mục | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| H1 | Hub | Card «Tạo video» · «Đã tạo gần đây» · «Xem tất cả» | hub.json / screenshot | [XÁC NHẬN] |
| H2 | Tên lịch sử | D-09 #14: prompt cắt ngắn | D-09 | [XÁC NHẬN] |
| H3 | Tải về | D-09 #13: **Có**, format **mp4** | D-09 | [XÁC NHẬN] |
| H4 | Xóa | locale `remove` / `confirmDelete` | locale | [XÁC NHẬN] |
| H5 | Soft/hard delete | — | — | [KHÔNG TÌM THẤY] |
| H6 | API list user | GET videos/assets/sessions kind=video → `items=[]` (user này chưa có video) | api-detail | [XÁC NHẬN] |
| H7 | IDOR | — | — | [KHÔNG TÌM THẤY] (cần user_B) |
| H8 | historyEmpty | «Chưa có video nào.» | locale | [XÁC NHẬN] |

---

## 8. Selector / endpoint automation

| Loại | Giá trị | Nhãn |
|---|---|---|
| Route | `/ai-studio/tao-video` | [XÁC NHẬN] |
| Login | `getByTestId('auth-email'|'auth-password'|'auth-submit')` | [XÁC NHẬN] |
| Prompt | `textarea` (placeholder chứa «Mô tả cảnh») | [XÁC NHẬN] |
| Gửi / Tối ưu / Mic / Đính kèm | `button[aria-label=…]` | [XÁC NHẬN] |
| Mode / tỉ lệ | `role=radio` text | [XÁC NHẬN] |
| Thời lượng | `input[type=range][aria-label=Thời lượng]` min3 max10 | [XÁC NHẬN] |
| File | `input[type=file][accept*=mp4]` | [XÁC NHẬN] |
| Quota API | `GET /api/v1/ai-studio/quota?media_type=video` | [XÁC NHẬN] |
| Create | `POST /api/v1/ai-studio/videos` | [XÁC NHẬN] |
| Scenes / trim / delete | xem §4 | [XÁC NHẬN] |
| data-testid riêng video | Không thấy trên dump | [KHÔNG TÌM THẤY] |

---

## 9. Code path / UI / flag / rủi ro

| Mục | Ghi chú | Nhãn |
|---|---|---|
| Trim / edit video / seek | Có locale + API; **chưa** thấy trên màn trống (cần có video) | [SUY LUẬN] |
| Recover kết quả | Có UI copy; chưa kích hoạt | [SUY LUẬN] |
| Tạo slide | Brief ghi PENDING; live `/ai-studio/tao-slide` **không 404**, có form «Tạo bài thuyết trình…» | [MÂU THUẪN] brief PENDING vs UI GA (L-05 cũ có thể đã hết) |
| BUG L-04 | Từng fail «Tạo video không thành công» dù còn quota (2026-11-10) | Rủi ro cao — cần recheck có chủ đích |
| Quota kép lượt+giây | API có cả hai; UI chỉ giây | Rủi ro assert sai |
| Race đa tab / đóng tab | Job tiếp tục (D-09) nhưng hoàn/trừ? | Rủi ro cao |
| Upload multiple vs max 1 | DOM multiple | Rủi ro validation |
| maxLength 10000 vs D-09 «không giới hạn» | | Rủi ro spec |
| Không probe Gửi gen | Chưa bắt network payload thật 2026-12-08 | Ghi chú |

---

## 10. Câu hỏi Dev/PO (xếp ảnh hưởng)

| Mức | Câu hỏi |
|---|---|
| P0 | Assert hạn mức: theo **giây** UI, theo **lượt** API, hay cả hai? Hết một trong hai thì chặn thế nào? |
| P0 | Kiểm duyệt video: rule từ chối + copy + có trừ giây/lượt không? |
| P0 | IDOR: user khác `GET /videos/{id}` hoặc asset content → status? |
| P1 | D-09 #6 «prompt không giới hạn» vs DOM `maxLength=10000` — cái nào đúng? API có cắt không? |
| P1 | D-09 #8 «chưa giới hạn dung lượng» vs locale 10MB ảnh / 50MB MP4 — cập nhật D-09? |
| P1 | `input multiple=true` nhưng locale max 1 — hành vi thật khi chọn 2 file? |
| P1 | Reset quota ngày/tháng theo timezone nào? |
| P1 | Timeout provider (giây) / SLA? |
| P2 | Soft vs hard delete video? |
| P2 | Tạo slide: còn PENDING hay đã GA? (ảnh hưởng nhóm 12) |
| P2 | Placeholder mô tả: lấy UI hay locale? |

---

## Giả định tạm (không dùng làm expected Pass)

- A1: Mỗi lần tạo trừ đúng `seconds` đã chọn khi job success.  
- A2: «Tạo cảnh tiếp theo» chỉ enable khi đã có video/cảnh.  
- A3: Format tải = mp4 (D-09).

---

**Trạng thái:** DỪNG sau Bước 0 — chưa sinh testcase.
