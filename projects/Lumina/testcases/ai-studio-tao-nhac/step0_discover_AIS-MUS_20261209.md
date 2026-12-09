# Bước 0 — Discover AIS-MUS (Tạo nhạc) · 2026-12-09

**Môi trường:** UAT `https://lumina-qctechnology.ddns.me` · tài khoản `user_A`  
**Route:** `/ai-studio/tao-nhac`  
**Artifact:** `projects/Lumina/results/_discover-tao-nhac-2026-12-09T10-26-14/`  
**Đối chiếu:** `decisions.md` D-10 (Qm1–Qm7) · `locale-vi.js` block `music` · `ai-studio-service.js` fn `W` · TC cũ `AISM_*` (git HEAD, đã xóa working tree) · hub/HDSD  
**Không Gửi gen** trong lượt discover (tránh trừ giây).

---

## 1. Control / option

| # | Mục | Giá trị / mặc định | Nguồn | Nhãn |
|---|---|---|---|---|
| C1 | Lời hát | **Không lời** (mặc định, `aria-checked=true`) · **Có lời** | UI dump `radios` + screenshot `02-tao-nhac.png`; D-10 Qm1 | [XÁC NHẬN] |
| C2 | Độ dài | **Chuẩn** (mặc định) · **Ngắn** | dump radios; D-10 Qm2; locale `lengths` | [XÁC NHẬN] |
| C3 | Hint độ dài | «Gemini chỉ có hai mức: ngắn hoặc chuẩn.» | UI text + locale `lengthHint` | [XÁC NHẬN] |
| C4 | Thể loại | Mặc định **Tự động**. List UI = locale: Tự động, Pop, Ballad, EDM, Lofi, Rock, Jazz, Hip-hop, Nhạc phim, Ambient, Dân gian, V-Pop, Truyền thống, Thiếu nhi, Acoustic | dump radios + locale `genres`; D-10 Qm3 | [XÁC NHẬN] |
| C5 | Tâm trạng | Mặc định **Tự động**. List: Tự động, Vui, Êm dịu, Sôi động, Buồn, Lãng mạn, Hùng tráng | dump + locale `moods`; D-10 Qm3 | [XÁC NHẬN] |
| C6 | Ô mô tả | `textarea` placeholder UI: «Mô tả giai điệu, nhạc cụ, cảm xúc hoặc chủ đề của bài hát...» · `maxLength=10000` | `validation.json` / dump | [XÁC NHẬN] |
| C7 | Nút Gửi | `button[aria-label=Gửi]` — disabled khi prompt rỗng/space; enable từ 1 ký tự | validation | [XÁC NHẬN] |
| C8 | Tối ưu câu lệnh | `aria-label=Tối ưu câu lệnh` — disabled khi prompt trống | dump buttons + `composer.json` | [XÁC NHẬN] |
| C9 | Mic | `aria-label=Nhập bằng giọng nói` | composer | [XÁC NHẬN] |
| C10 | Đính kèm (ghim) | `aria-label=Đính kèm` · `input[type=file]` accept=`audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/aac,.mp3,.wav,.m4a,.ogg,.aac` · `multiple=false` | dump file-inputs; locale `referenceHint` / `audioInvalid` | [XÁC NHẬN] |
| C11 | Hint tham chiếu | «Có thể đính kèm một file nhạc làm tham chiếu bằng nút ghim.» | UI + locale `referenceHint` | [XÁC NHẬN] |
| C12 | Thư viện câu lệnh mẫu | Có khối «Thư viện câu lệnh mẫu» + thẻ mẫu (Pop/Lofi/Ballad…); API `GET /music-samples` 200 | UI + `api-detail`; D-10 Qm4 | [XÁC NHẬN] |
| C13 | Click mẫu | VD «Ballad nỗi nhớ» → điền prompt = `description` mẫu; set **Có lời** + **Ballad** | `probe-lyrics.json` afterSample | [XÁC NHẬN] |
| C14 | Ô «Lời bài hát» riêng | locale có `lyricsLabel` / `lyricsPlaceholder` / `lyricsHint` / `lyricsTooLong`; **không** thấy trên UI khi chọn Có lời (1 textarea duy nhất = prompt); API create **không** có field lyrics | locale vs probe-lyrics vs service `W` | [MÂU THUẪN] locale có field; UI+POST không có |
| C15 | Header | Quay lại · Tạo phiên mới · Lịch sử phiên AI Studio | dump aria | [XÁC NHẬN] |
| C16 | Hub card | «Tạo nhạc» · «Sáng tác nhạc theo chủ đề, thể loại và cảm xúc.» | hub screenshot + locale `aiStudio.tools.music` | [XÁC NHẬN] |

---

## 2. Validation

| # | Rule | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| V1 | Prompt bắt buộc | Rỗng → Gửi disabled; chỉ space → disabled; 1 ký tự → enable | validation.json | [XÁC NHẬN] |
| V2 | Độ dài prompt DOM | `maxLength=10000` | dump | [XÁC NHẬN] |
| V3 | Copy locale quá dài | `promptTooLong` = «Mô tả cần ngắn hơn 10.000 ký tự.» | locale music | [XÁC NHẬN] (chưa kích hoạt toast khi disabled by maxLength) |
| V4 | Setter React vượt max | Gán 12000 ký tự → `len=12000`, Gửi vẫn enable | validation.len12k | [XÁC NHẬN] (hành vi); cần TC API có cắt/reject không |
| V5 | File tham chiếu | mp3/wav/m4a/ogg/aac · **≤15 MB** · `multiple=false` | locale `audioInvalid` / `sampleAudioHint`; DOM accept | [XÁC NHẬN] |
| V6 | Lời hát max 4000 | locale `lyricsTooLong` = «Lời hát cần ngắn hơn 4.000 ký tự.» | locale | [SUY LUẬN] không có ô UI để đo — có thể dead string |
| V7 | promptRequired music | Không thấy key riêng trong block `music`; các module khác có | locale | [KHÔNG TÌM THẤY] copy khi cố gửi rỗng (UI đang disable) |
| V8 | Placeholder mẫu `[..]` | — | — | [KHÔNG TÌM THẤY] (chưa thấy mẫu có placeholder dạng `[..]`) |

---

## 3. Quota

| # | Rule | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| Q1 | Đơn vị UI | «Còn **1.800 giây** hôm nay · **10.260 giây** tháng này» | UI dump | [XÁC NHẬN] |
| Q2 | Network quota page gọi | `GET /api/v1/ai-studio/quota?media_type=**audio**` (không phải `music`) | `probe-lyrics.json` quotaHits | [XÁC NHẬN] |
| Q3 | API `media_type=audio` | `remaining_units_day=1800`, `remaining_units_month=10260`, `units_per_day=1800`, `units_per_month=10800`, `used_units_month=540`; kèm `per_day=20` / `remaining_day=20` (lượt) | api-detail | [XÁC NHẬN] |
| Q4 | API `media_type=music` | Có `per_day=30` / `remaining_day=29` nhưng `remaining_units_*=null` — **không khớp UI giây** | api-detail | [MÂU THUẪN] music vs audio vs UI |
| Q5 | Admin copy | «Ảnh tính theo lượt. Video và nhạc tính thêm theo giây.» | locale `aiStudioUnlimited` | [XÁC NHẬN] |
| Q6 | Locale template giây | `quotaTime` = «Còn {{day}} giây hôm nay · {{month}} giây tháng này» | locale | [XÁC NHẬN] (khớp UI) |
| Q7 | Trừ khi nào | D-09/Qg kế thừa (sharedRules AISM cũ): trừ khi **thành công**; fail không trừ | decisions D-09 #16 · AISM sharedRules | [SUY LUẬN] chưa đo lại trên nhạc 2026-12-09 |
| Q8 | Hết ngày/tháng / tắt | locale: `quotaDay` «Đơn vị đã dùng hết suất nhạc trong ngày.» · `quotaMonth` · `quotaBlocked` «Đơn vị đang tắt tạo nhạc.» | locale music | [XÁC NHẬN] |
| Q9 | Reset / timezone | — | — | [KHÔNG TÌM THẤY] |
| Q10 | Hoàn khi hủy/đóng tab | Qg: F5/rời trang → job **tiếp tục** | sharedRules / D-09 #12 | [SUY LUẬN] trừ theo kết quả cuối job |
| Q11 | Phạm vi | Theo đơn vị/tenant (copy «Đơn vị…») | locale | [XÁC NHẬN] |
| Q12 | Asset lưu media_type | Kết quả nhạc trong assets: `media_type=audio`, `mime=audio/mpeg` | assetsAudio sample | [XÁC NHẬN] |
| Q13 | Ngắn/Chuẩn = bao nhiêu giây | D-10 Qm6: **chưa biết** — đo và ghi; **không** Failed theo ngưỡng giây | decisions D-10 | [KHÔNG TÌM THẤY] số giây từng mức (chưa gen) |

---

## 4. Luồng job / trạng thái

| # | Mục | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| J1 | API tạo | `POST /api/v1/ai-studio/music` FormData: `prompt`, `vocals`, `genre`, `mood`, `length`, `template_id?`, `reference?`, `session_id?` | service fn `W` | [XÁC NHẬN] |
| J2 | List GET `/music` | HTTP 200 nhưng body `code=100` «An unexpected error occurred…» | api-detail / probe | [MÂU THUẪN] / nghi lỗi API list |
| J3 | Job poll / recover | `GET /jobs/{id}` · `POST /jobs/{id}/recover` (dùng chung studio) | service | [XÁC NHẬN] (chung; chưa bắt job nhạc live) |
| J4 | Async + stages | locale `stages`: Đang soạn giai điệu → Đang dựng nhịp và nhạc cụ → Đang hòa âm → Đang hoàn thiện bản nhạc; `creatingYours` «Đang tạo bản nhạc của bạn»; `exporting` | locale | [XÁC NHẬN] |
| J5 | Fail / timeout / unreachable / missing | `failed` «Tạo nhạc không thành công.» · `providerTimeout` · `providerUnreachable` · `providerMissing` · `noAudio` | locale | [XÁC NHẬN] |
| J6 | Timeout số giây / SLA | — | — | [KHÔNG TÌM THẤY] |
| J7 | Song song / hàng đợi | — | — | [KHÔNG TÌM THẤY] |
| J8 | Player sau tạo | locale: Phát / Tạm dừng / Tua / Lùi 10s / Tới 10s / Tải nhạc | locale; D-10 Qm7 tải mp3 | [SUY LUẬN] UI player chưa thấy trên màn trống |

---

## 5. Provider / kiểm duyệt

| # | Mục | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| M1 | Provider UI | Hint độ dài nêu **Gemini** | locale `lengthHint` / UI | [XÁC NHẬN] (hint) |
| M2 | Provider trên asset đã tạo | `provider: "toys"` (asset audio mẫu) | assetsAudio | [MÂU THUẪN] UI Gemini vs asset `toys` |
| M3 | System prompt / moderation copy | — | — | [KHÔNG TÌM THẤY] |
| M4 | Lyric text trên kết quả | D-10 Qm5: **Không** bắt buộc hiện lyric text trên UI | decisions | [XÁC NHẬN] (rule chốt) |

---

## 6. Copy lỗi (nguyên văn — locale `music`)

| Key | Text |
|---|---|
| failed | Tạo nhạc không thành công. |
| noAudio | Hệ thống không trả về file nhạc. Hãy thử lại. |
| promptTooLong | Mô tả cần ngắn hơn 10.000 ký tự. |
| lyricsTooLong | Lời hát cần ngắn hơn 4.000 ký tự. |
| audioInvalid | Hãy chọn file mp3, wav, m4a, ogg hoặc aac nhỏ hơn 15 MB. |
| quotaDay | Đơn vị đã dùng hết suất nhạc trong ngày. |
| quotaMonth | Đơn vị đã dùng hết suất nhạc trong tháng. |
| quotaBlocked | Đơn vị đang tắt tạo nhạc. |
| providerMissing | Đơn vị chưa cấu hình hệ thống tạo nhạc. |
| providerTimeout | Hệ thống tạo nhạc phản hồi quá lâu. Hãy thử lại. |
| providerUnreachable | Không kết nối được hệ thống tạo nhạc. |
| creatingYours | Đang tạo bản nhạc của bạn |
| download | Tải nhạc |
| lengthHint | Gemini chỉ có hai mức: ngắn hoặc chuẩn. |
| referenceHint | Có thể đính kèm một file nhạc làm tham chiếu bằng nút ghim. |

---

## 7. Lịch sử / hub / tải / quyền

| # | Mục | Chi tiết | Nguồn | Nhãn |
|---|---|---|---|---|
| H1 | Hub | 4 thẻ gồm Tạo nhạc; «Đã tạo gần đây»; «Xem tất cả» | hub.png | [XÁC NHẬN] |
| H2 | Session kind | `GET /sessions?kind=music` → có item; title = prompt cắt ngắn | probe sessionsMusic; D-09/Qg tên=prompt cắt ngắn | [XÁC NHẬN] |
| H3 | Assets | `media_type=audio` mới ra nhạc (`mime=audio/mpeg`); `media_type=music` trả về cả video (lọc sai/không lọc?) | probe assets* | [MÂU THUẪN] filter `music` vs thực tế `audio` |
| H4 | Tải về | D-10 Qm7: format **mp3**; locale `download` «Tải nhạc»; asset mime `audio/mpeg` | D-10 + assets | [XÁC NHẬN] (rule + mime; chưa bấm tải live) |
| H5 | Soft/hard delete | — | — | [KHÔNG TÌM THẤY] |
| H6 | IDOR | — | — | [KHÔNG TÌM THẤY] (cần user_B) |
| H7 | historyEmpty music riêng | Không thấy key trong block music | locale | [KHÔNG TÌM THẤY] |

---

## 8. Selector / endpoint automation

| Loại | Giá trị | Nhãn |
|---|---|---|
| Route | `/ai-studio/tao-nhac` | [XÁC NHẬN] |
| Login | `getByTestId('auth-email'\|'auth-password'\|'auth-submit')` | [XÁC NHẬN] |
| Prompt | `textarea` (placeholder chứa «Mô tả giai điệu») | [XÁC NHẬN] |
| Gửi / Tối ưu / Mic / Đính kèm | `button[aria-label=…]` | [XÁC NHẬN] |
| Lời hát / Độ dài / Thể loại / Tâm trạng | `getByRole('radio', { name })` | [XÁC NHẬN] |
| File | `input[type=file][accept*=audio]` · `multiple=false` | [XÁC NHẬN] |
| Quota API (UI dùng) | `GET /api/v1/ai-studio/quota?media_type=audio` | [XÁC NHẬN] |
| Create | `POST /api/v1/ai-studio/music` | [XÁC NHẬN] |
| Samples | `GET /api/v1/ai-studio/music-samples` | [XÁC NHẬN] |
| Sessions | `GET /api/v1/ai-studio/sessions?kind=music` | [XÁC NHẬN] |
| Assets kết quả | `GET /api/v1/ai-studio/assets?media_type=audio` | [XÁC NHẬN] |
| Job | `GET/POST /api/v1/ai-studio/jobs/{id}` (+ recover) | [XÁC NHẬN] |
| data-testid riêng nhạc | `[]` trên dump | [KHÔNG TÌM THẤY] |

**Payload create (service):** `vocals`, `genre`, `mood`, `length` — giá trị mã hóa exact (vd `instrumental`/`lyrics`, `short`/`standard`, key genre/mood) **chưa bắt network thật** vì không Gửi gen → [SUY LUẬN] map UI→API theo locale keys.

---

## 9. Code path / UI / flag / rủi ro

| Mục | Ghi chú | Nhãn |
|---|---|---|
| Locale lyrics* không có UI | Dead string / feature chưa wire | [MÂU THUẪN] |
| GET `/music` list code 100 | List resource hỏng trong khi create path tồn tại | Rủi ro cao |
| Quota `music` vs `audio` | Assert sai media_type → chấm quota sai | Rủi ro cao |
| Provider Gemini vs toys | Báo cáo/audit provider lệch | [MÂU THUẪN] |
| `assets?media_type=music` lẫn video | Lọc lịch sử sai | Rủi ro |
| Tạo slide | Brief PENDING; live `/tao-slide` có form (BUG L-05 404 có thể đã hết) | [MÂU THUẪN] brief vs UI |
| Không probe Gửi gen | Chưa đo giây trừ theo Ngắn/Chuẩn, chưa bắt FormData thật | Ghi chú |
| Race đa tab / đóng tab | Job tiếp tục (Qg) nhưng hoàn? | Rủi ro cao |
| Upload reference độc hại / >15MB | Có copy locale; chưa probe | Rủi ro |
| Moderation | Không có copy từ chối nội dung | Rủi ro / gap |

---

## 10. Câu hỏi Dev/PO (xếp ảnh hưởng)

| Mức | Câu hỏi |
|---|---|
| P0 | Assert hạn mức nhạc theo `media_type=audio` (giây UI) hay `music` (lượt)? Hết một trong hai thì chặn thế nào? |
| P0 | Ngắn / Chuẩn trừ bao nhiêu **giây** khi success? (Qm6) |
| P0 | Kiểm duyệt nhạc: rule từ chối + copy + có trừ giây/lượt không? |
| P0 | `GET /api/v1/ai-studio/music` trả `code=100` — bug hay cần query khác? |
| P0 | IDOR: user khác lấy `assets/{id}/content` của audio → status? |
| P1 | Ô «Lời bài hát» trong locale: bỏ / sắp ship / nhúng trong prompt? |
| P1 | Provider thật: Gemini hay `toys`? Hint UI có được giữ không? |
| P1 | `assets?media_type=music` trả video — intentional? Automation phải luôn dùng `audio`? |
| P1 | Reset quota ngày/tháng theo timezone nào? |
| P1 | Timeout provider (giây) / SLA? |
| P2 | Soft vs hard delete bản nhạc / session? |
| P2 | Tạo slide: còn PENDING hay đã GA? (ảnh hưởng nhóm 12) |
| P2 | Map exact giá trị FormData `vocals`/`length`/`genre`/`mood` khi Gửi? |

---

## Giả định tạm (không dùng làm expected Pass)

- A1: UI giây đồng bộ `quota?media_type=audio`; assert automation mặc định theo `audio`.  
- A2: Format tải = mp3 / `audio/mpeg` (Qm7 + mime asset).  
- A3: «Có lời» không mở ô lyrics riêng — lời nằm trong prompt / model tự viết.  
- A4: Mỗi lần tạo trừ đơn vị giây theo `length` khi job success (số giây = **chưa biết**).

---

## Mục tiêu / phạm vi / giả định / top 5 rủi ro (chuẩn bị Bước 1)

**Mục tiêu:** Bộ TC AIS-MUS đo được UI/validation/quota/trạng thái/lịch sử/an toàn + lane AI-ASSISTED/HUMAN cho chất lượng nhạc.  
**Phạm vi:** `/ai-studio` hub + `/ai-studio/tao-nhac` + API liên quan; không gen slide sâu (chỉ PENDING/GA).  
**Ngoài phạm vi lần này:** Gen hàng loạt tốn quota khi chưa duyệt; lane security nặng trên prod.

**Top 5 rủi ro (từ discover):**
1. Nhầm `media_type` quota (`music` vs `audio`) → PASS/FAIL quota sai.  
2. Không biết số giây Ngắn/Chuẩn → không chấm delta quota đúng.  
3. `GET /music` lỗi `code=100` → list/automation lịch sử gãy.  
4. Moderation không có spec → case an toàn dễ bịa expected.  
5. Race đóng tab / đa tab + trừ giây theo job async.

---

**Trạng thái:** DỪNG sau Bước 0 — chưa sinh testcase.
