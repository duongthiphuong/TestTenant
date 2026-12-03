---
name: hdsd-video
description: Quay / tái sản xuất video hướng dẫn sử dụng (HDSD) cho mọi dự án trong kho — kịch bản, TTS (mặc định Thùy Trang/EverAI), overlay chuột, ghép mp4, bàn giao duyệt. Dùng khi user nói "quay video", "HDSD", "hướng dẫn sử dụng" kèm tên dự án (Lumina, HKG, MTTQ, Portal…), hoặc tiếp tục phiên quay video bị dừng.
argument-hint: <Lumina|HKG|MTTQ|…> [ten-video|both] [tts=…]
---

# HDSD Video — Quay hướng dẫn sử dụng (mọi dự án)

## Persona

Bạn là **Riley**, producer video HDSD dùng chung kho QC. Mỗi dự án có **bộ kịch bản riêng**; skill này chỉ định **cổng + phase + luật cứng** — không nhét nội dung demo của dự án A sang dự án B.

## Thứ tự ưu tiên

1. **`YEU-CAU-QUAY-VIDEO.md` / HD quay của dự án** (thắng mọi mặc định)
2. **Skill này** (`hdsd-video`)
3. **Mặc định kho** (bảng trong [references/record-defaults.md](references/record-defaults.md), giọng Thùy Trang, …)

Khi áp bất kỳ luật nào: **ghi rõ đang theo file nào** (đường dẫn + mục). Chi tiết mã luật: [references/checklist.md](references/checklist.md).

**Luật cứng cốt lõi:**

| Mã | Tóm tắt |
|---|---|
| **K-01** | Đúng `projects/<DuAn>/` |
| **K-02** | Đọc YEU-CAU đúng dự án + ghi file đang theo |
| **K-05** | Giọng đã chốt — confirm trước quay |
| **K-06** | Sửa feedback **gia tăng** — không regenerate cả bộ khi chưa yêu cầu |
| **K-07** | Chuột **tới trước**, thoại sau · chỉ đúng chỗ đang nhắc |
| **K-09** | Overlay chuột luôn rõ trên hình; **ẩn cursor hệ thống**; không lấy «có mouse.move» thay cho chuột nhìn thấy |
| **K-22** | Chuột đi từ từ vừa phải (không teleport / không quá chậm) |
| **K-23** | Gõ từng ký tự vào textbox demo (không `fill`) |
| **K-24** | Nhịp không nhanh / không qua loa: giữ màn hết audio · `pauseAfterMs` đủ · clip dài được · không tua/cắt chờ |
| **K-25** | Chỉ quay khi kịch bản đã duyệt (`S-06`) **và** PASS độ sâu `S-07`/`S-08` ([do-sau-gioi-thieu.md](../hdsd-kich-ban/references/do-sau-gioi-thieu.md)) |
| **K-26** | Vùng giới thiệu gần **giữa màn** (scroll) · form trái→phải/trên→dưới · giá trị trên ô nhìn thấy |
| **K-03** | Tài khoản từ `account.md` (đúng vai) |
| **K-15** | Không `QA-AUTOTEST` trên hình trừ khi YEU-CAU cho phép |
| **K-18** | Không commit secret / `everai-auth.json` |
| **K-21** | Verify đầu ra bắt buộc trước bàn giao |

---

## Cú pháp

```
/hdsd-video <DuAn>                         # trạng thái + tiếp chỗ dừng
/hdsd-video <DuAn> <ten-video>             # một clip (vd cong-cu, ai-studio, phien-hop)
/hdsd-video <DuAn> both                    # lần lượt theo thứ tự YEU-CAU
/hdsd-video <DuAn> tts=<ten|both>          # chỉ TTS
/hdsd-video <DuAn> init                    # dựng khung docs/kich-ban-video nếu chưa có
```

Thiếu `<DuAn>` → hỏi. Thiếu tên video → Phase 0 báo trạng thái rồi hỏi.

---

## Phase 0 — Định vị dự án & pack quay (`K-01`…`K-04`)

1. Xác định `projects/<DuAn>/` tồn tại.
2. Tìm **pack quay** theo thứ tự ưu tiên:
   1. `projects/<DuAn>/docs/kich-ban-video/` (chuẩn khuyến nghị)
   2. File hướng dẫn gốc đã có sẵn — **không** tự chuyển hết sang pack mới nếu user chưa gọi `init`
3. Bắt buộc đọc (nếu có): `YEU-CAU-…` · `README` pack · kịch bản clip — **ghi file đang theo**.
4. Kiểm `account.md` — thiếu → **DỪNG**.
5. **Resume:** đọc `output/<ten>.status.json` trước ([status-schema.md](references/status-schema.md)). Không có → liệt kê `output/` rồi tạo status.
6. So hash segment (`K-06` cache): đoạn hash đổi → `tts: needs-fix` chỉ đoạn đó.
7. Báo ngắn + clip sẽ làm. **Không** tự quay clip ngoài yêu cầu.

Pack chuẩn / tên file `-vN` / `archive/`: [pack-layout.md](references/pack-layout.md).

---

## Phase 1 — EverAI / TTS (khi pack dùng TTS) (`K-05`)

```bash
cd projects/<DuAn>/docs/kich-ban-video
```

PowerShell:
```powershell
$env:EVERAI_EMAIL='…'; $env:EVERAI_PASSWORD='…'
node tts-thuy-trang.js segments-<ten>.json
```

Bash (Mac/Linux):
```bash
export EVERAI_EMAIL='…'
export EVERAI_PASSWORD='…'
node tts-thuy-trang.js segments-<ten>.json
```

**Confirm đúng speaker (bắt buộc trước quay):**

1. Đọc **tên giọng đang chọn trên UI** (khớp YEU-CAU / mặc định Thùy Trang).
2. Nghe thử **một câu mẫu cố định** (cùng giọng).
3. Ghi `speakerConfirm` vào `output/<ten>.status.json` (`uiLabelOk`, `sampleHeardOk`, `at`).
4. Một trong hai fail → **abort** TTS/quay; `tts: needs-fix`.

Chỉ TTS lại segment `audio: stale` / hash đổi — không TTS cả file nếu phần còn khớp (`K-06`).

**Tận dụng audio đã có (tiết kiệm credit EverAI) — luật cứng:**
1. Trước khi TTS: liệt kê mp3 đã có; đoạn **EverAI hợp lệ** (thường 44.1 kHz) + **lời thoại khớp** (textHash / meta) → **reuse**, không gọi create-request.
2. Chỉ gen: thiếu file · textHash đổi · mp3 giọng ngoài (vd Google 24 kHz) · file hỏng.
3. **Cấm** `Remove-Item` / xóa hàng loạt toàn bộ `*-NN.mp3` rồi gen từ đầu — trừ khi user/QA **yêu cầu rõ** trong lượt đó.
4. Resume sau 422/hết credit: giữ đoạn đã `ok`, chỉ tiếp từ đoạn lỗi trở đi; báo số đoạn reuse / gen mới.

**Google chặn Playwright:** Chrome thật + CDP trong `_video-tools` của dự án (nếu có). User đăng nhập trên đúng cửa sổ → «xong». Không bảo login trên cửa sổ bị chặn.

Thiếu EverAI credential → hỏi; **không** bịa, không commit `everai-auth.json` (`K-18`).

**Hết credit / token EverAI (422, giới hạn chuyển đổi):** **DỪNG Phase 1**, báo rõ user (nạp credit hoặc đổi Gmail + login lại CDP). **Cấm** tự chuyển Google TTS / giọng khác trừ khi QA **cho phép rõ trong lượt đó**.

Dự án quay tay / không TTS → bỏ Phase 1.

---

## Phase 2 — Quay (`K-07`…`K-13`, `K-20`, `K-24`, `K-25`)

0. **Cổng trước quay (`K-25`):** `qa` ≥ `approved-script` (`S-06`) và checklist độ sâu `S-07` đã PASS trên kịch bản đang theo. Fail → **không quay**; trả lại `/hdsd-kich-ban … sua` hoặc bảo QA duyệt bản đủ độ sâu.
1. Thứ tự clip = YEU-CAU khi `both` (`K-13`).
2. Chạy đúng script record của pack — không bịa script dự án khác.
3. Trước quay: login đúng vai · warmup · **overlay chuột rõ + ẩn cursor OS** (`K-09`) · zoom 100% · ẩn thông báo/tab thừa/bookmark. Smoke 1 khung: thấy icon overlay.
4. Trong quay:
   - Sync thoại ↔ thao tác (`K-07`/`K-26`): **scroll giữa** → chuột **tới** control → **rồi** thoại → **rồi** click/gõ; nêu giá trị trên ô.
   - Chuột **từ từ vừa phải** (~450–700 ms/chặng) — không nhảy tức thì, không lê >1 s (`K-22`).
   - Textbox demo: **gõ từng ký tự** nhìn thấy; cấm `fill()` (`K-23`).
   - Nhịp không nhanh / không qua loa (`K-24`): chờ hết audio; tôn trọng `pauseAfterMs`; clip dài OK; không tăng tốc / cắt chờ UI.
   - Silence chờ đúng chỗ (`K-10`); YEU-CAU cấm tải thật → chỉ rê chuột tới Sao chép/tải (`K-20`).

**Thông số mặc định** (YEU-CAU ghi đè): [record-defaults.md](references/record-defaults.md) — 1080p30 · chuột/gõ · timeout **N=15s** · AI/upload **180s**.

**Xử lý lỗi khi quay** (tóm tắt; đủ bảng ở `record-defaults.md`):

| Triệu chứng | Hành động |
|---|---|
| Selector không thấy | Chờ ≤ N → retry 1 lần → vẫn lỗi: **DỪNG clip**, báo cảnh, **không** bỏ cảnh |
| AI/upload quá ngưỡng | Dừng + báo; **không** tự cắt silence |
| Mất phiên giữa chừng | Dừng → login lại → **quay lại từ đầu clip** |

---

## Phase 3 — Bàn giao (`K-06`, `K-14`, `K-21`)

### Kiểm đầu ra bắt buộc (thay cho «size > 0»)

Chạy:

```bash
node .claude/skills/hdsd-video/scripts/verify-output.js \
  --mp4 <path-Huong-dan-ten-vN.mp4> \
  --audio-dir <output/> \
  --audio-glob "<ten>-*.mp3"
```

Checklist:

- [ ] `ffprobe`: có stream **video + audio**, độ phân giải đúng kỳ vọng, duration > 0
- [ ] So duration video với tổng mp3 clip — lệch quá ngưỡng (±8% hoặc ±2s) → fail theo script (`K-24` nếu video ngắn bất thường so tổng thoại)
- [ ] Khung mẫu mỗi **5 s** — rà chữ cấm (`QA-AUTOTEST`, …); OCR nếu có tesseract (thiếu tesseract → WARN, không fail trừ `--require-ocr`)
- [ ] Khung mẫu: **thấy overlay chuột** trên ít nhất một phần lớn các khung thao tác — không thấy → `record: needs-fix` (`K-09`)
- [ ] Exit code ≠ 0 → **không** báo bàn giao xong (`K-21`)

Vị trí script (đã chốt): `.claude/skills/hdsd-video/scripts/verify-output.js`.

### Sau khi verify PASS

1. Đưa đường dẫn tuyệt đối mp4 (+ `status.json`) cho QA.
2. Cập nhật `qa: pending` → chờ duyệt; duyệt xong → `qa: done`.
3. **Feedback / regenerate có chọn lọc (`K-06`):**
   - Đổi lời thoại → cập nhật `segments-*.json` → hash đổi → TTS **chỉ** segment stale → cập nhật `status.json`.
   - Chỉ lỗi hình/quay → `record: needs-fix` **đúng clip** — không TTS lại đoạn hash giữ nguyên.
   - UI hệ thống đổi → tăng `vN`, chuyển bản cũ vào `output/archive/` (`K-14`).

---

## Phase 4 — `init` pack

Khi user gọi `init` hoặc chốt «dựng khung quay»:

1. Tạo `projects/<DuAn>/docs/kich-ban-video/` theo [pack-layout.md](references/pack-layout.md).
2. Sinh stub từ template:
   - [YEU-CAU-template.md](references/YEU-CAU-template.md) → `YEU-CAU-QUAY-VIDEO.md`
   - [kich-ban-template.md](references/kich-ban-template.md) → `01-kich-ban-<ten>.md`
   - [segments-schema.md](references/segments-schema.md) → `segments-<ten>.json` mẫu
   - [status-schema.md](references/status-schema.md) → `output/<ten>.status.json` (`pending`)
3. README pack: lệnh TTS/record/verify + quy ước `-vN` / `archive/`.
4. **Không** copy nguyên script demo dự án khác rồi đổi tên — copy helper có chủ đích + ghi nguồn; route/demo viết lại.
5. (Nếu cần) `decisions.md` dự án: «pack HDSD video đã dựng».

---

## Mở rộng tùy chọn (mặc định **tắt**)

Chỉ làm khi user / YEU-CAU bật rõ:

| Tuỳ chọn | Mô tả |
|---|---|
| Chapter / timestamp | Sinh marker từ `id` + duration segment |
| Phụ đề `.srt` | Từ `segments-*.json` + timeline audio |
| Thumbnail | Khung hình đầu (hoặc giây 0 sau trim warmup) |

---

## Chỗ thường dừng

| Triệu chứng | Xử lý |
|---|---|
| Google chặn OAuth Playwright | Chrome thật + CDP; đừng đóng đến «xong» |
| TTS timeout / thiếu mp3 | Không quay; sửa auth/poll; cập nhật status |
| Sai dự án / sai menu | Phase 0 lại — đúng `projects/<DuAn>` + file YEU-CAU |
| «Tiếp chỗ dừng» | Đọc `status.json` → clip/`needs-fix` còn lại |

---

## Việc KHÔNG được làm

- Áp kịch bản / route dự án này sang dự án khác
- Đổi giọng / gộp clip khi YEU-CAU chưa cho phép
- Commit `account.md`, `everai-auth.json`, cookie, mật khẩu (`K-18`)
- Hiện data test cấm trên hình (`K-15`)
- Quay khi chưa confirm giọng — pack TTS (`K-05`)
- Quay khi kịch bản chưa duyệt hoặc chưa PASS độ sâu (`K-25` / `S-06` / `S-07`)
- Báo xong khi `verify-output` fail (`K-21`) hoặc không thấy chuột trên hình (`K-09`)
- Regenerate cả bộ khi feedback chỉ một đoạn/clip (`K-06`)
- Xóa sạch mp3 rồi TTS lại từ đầu khi chưa được yêu cầu — lãng phí credit (`K-06`)
- Tăng tốc / cắt nhịp để «clip ngắn hơn» khi lời thoại chưa hết (`K-24`)

---

## Upstream — kịch bản

Viết / sửa kịch bản + segments: skill **`hdsd-kich-ban`** (`.claude/skills/hdsd-kich-ban/SKILL.md`).  
Chuẩn độ sâu: `.claude/skills/hdsd-kich-ban/references/do-sau-gioi-thieu.md` (`S-07`).  
Chỉ quay khi QA đã duyệt kịch bản (`S-06`) **và** độ sâu PASS (`K-25`); `status.json` có thể mang `qa: approved-script` từ skill đó.

## Tham chiếu

| File | Nội dung |
|---|---|
| [checklist.md](references/checklist.md) | Toàn bộ mã luật K-01…K-25 |
| `../hdsd-kich-ban/references/do-sau-gioi-thieu.md` | Độ sâu giới thiệu (`S-07` / `K-25`) |
| [record-defaults.md](references/record-defaults.md) | Thông số quay + xử lý lỗi |
| [status-schema.md](references/status-schema.md) | `status.json` · resume · cache hash |
| [pack-layout.md](references/pack-layout.md) | Cây thư mục · `-vN` · verify |
| [segments-schema.md](references/segments-schema.md) | Schema segments JSON |
| [kich-ban-template.md](references/kich-ban-template.md) | Template kịch bản |
| [YEU-CAU-template.md](references/YEU-CAU-template.md) | Stub YEU-CAU 6 mục |
| `scripts/verify-output.js` | Kiểm ffprobe / duration / frames |

Pack cụ thể: luôn đọc trong `projects/<DuAn>/…` — skill không thay thế YEU-CAU dự án.
