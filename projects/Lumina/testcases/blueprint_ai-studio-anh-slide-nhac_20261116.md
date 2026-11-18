# Blueprint — AI Studio · Tạo ảnh · Tạo slide · Tạo nhạc

> Mode: **manual** · Ngày: 2026-11-16  
> Nguồn: `docs/kich-ban-video/02-kich-ban-ai-studio.md` · quan sát UAT · `results/ai-studio-broad-2026-11-13*` · BUG L-05 / L-10 (slide) · L-09 ảnh đã đóng  
> Môi trường: `https://lumina-qctechnology.ddns.me`  
> **Kế thừa D-09 (video)** khi cùng pattern — hỏi ở mục «Câu hỏi chung» bên dưới.  
> Smoke cũ `AIST_*` giữ nguyên; bộ này là phủ chức năng mới.

**Trạng thái:** ✅ Đã xuất + **D-10** chốt Qa/Qs/Qm (2026-11-16) · UI review dump `results/d10-ui-review-2026-11-16T08-19-29`  
**Qg1–Qg6** = D-09 · **Qg7** = không Danh mục · **Qa/Qs/Qm** = D-10 (Q-LUM-53…72 đóng)  
**Excel:**  
- `ai-studio-tao-anh/testcase_ai-studio-tao-anh_20261116.xlsx` (**56** = 48 + Q-LUM-73)  
- `ai-studio-tao-slide/testcase_ai-studio-tao-slide_20261116.xlsx` (**43** = 40 + Q-LUM-73)  
- `ai-studio-tao-nhac/testcase_ai-studio-tao-nhac_20261116.xlsx` (**46** = 42 + Q-LUM-73)  
**Q-LUM-73 đã bổ sung:** AISA_49–56 · AISS_41–43 · AISM_43–46  
**Chưa thêm:** emoji tách (#26) — nice-to-have  
**Charter:** `ai-studio-shared/charters_*.md` (#27)

**Prefix đề xuất:** `AISA` (ảnh) · `AISS` (slide) · `AISM` (nhạc)  
**Sheet Excel:** `AI Studio Tao anh` · `AI Studio Tao slide` · `AI Studio Tao nhac`  
**Dự kiến:** ~60 + ~50 + ~48 TC ≈ **158 TC** + 6 charter (2/feature)

---

## Câu hỏi chung (3 feature) — trả lời 1 lần

| Qg | Câu hỏi | Gợi ý từ D-09 video |
|---|---|---|
| Qg1 | Prompt trống → nút Gửi **disabled** giống video? | Video: có |
| Qg2 | Trừ lượt chỉ khi **thành công**? | Video: có |
| Qg3 | F5 / rời trang khi đang tạo → job **tiếp tục**? | Video: có |
| Qg4 | Tên lịch sử / phiên = **prompt cắt ngắn**? | Video: có |
| Qg5 | Đối chiếu quota: **UI + API/admin**? | Video: có |
| Qg6 | Bổ sung hạn mức UAT: **Not test**? | Video: có |
| Qg7 | Phạm vi đợt này: chỉ màn tạo chính, **hay cả** Danh mục (Phong cách / Mẫu ảnh / Mẫu nhạc)? | Đề xuất: **chỉ màn tạo** + hub; Danh mục để đợt sau |

Trả lời `Qg: giống video` nếu áp hết Qg1–Qg6 như D-09.

---

## FEATURE A — Tạo ảnh (`/ai-studio/tao-anh`) · prefix AISA · ~60 TC

```
FEATURE: AI Studio — Tạo ảnh     prefix AISA     ~60 TC + 2 ET
│
├─ UC-A01  Chế độ công cụ (Ảnh / Biểu đồ / Infographic) .......... 8
│  ├─ [CL] Mặc định khi mở = Tạo ảnh ...................... AISA_01  P1 · D-10
│  ├─ [EP] Chọn Tạo ảnh / Biểu đồ / Infographic (active) .. 02–04  P1
│  ├─ [CL] Chuyển đổi liên tục 3 chế độ ................... 05     P1
│  └─ [EG] Happy path mỗi chế độ (prompt hợp lệ → có output) 06–08 P0
│      (Biểu đồ/Infographic: prompt số liệu / quy trình hành chính)
│
├─ UC-A02  Tỉ lệ khung hình ..................................... 7
│  ├─ [CL] Mặc định Tự động ............................... 09     P1
│  ├─ [EP] Từng tỉ lệ có trên UI (liệt kê khi gen) ........ 10–12  P1 · D-10
│  ├─ [CL] Chỉ một active ................................. 13     P1
│  └─ [EG] Output khớp tỉ lệ đã chọn (đo w/h) ............. 14–15  P0
│
├─ UC-A03  Phong cách ........................................... 5
│  ├─ [CL] Mặc định Tự động ............................... 16     P1
│  ├─ [EP] Chọn 1 phong cách khác Tự động ................. 17     P1 · D-10
│  ├─ [CL] Đổi phong cách liên tục ........................ 18     P2
│  └─ [EG] Tạo ảnh với phong cách đã chọn ................. 19     P1
│
├─ UC-A04  Thư viện câu lệnh mẫu + chỗ bôi vàng ................. 8
│  ├─ [CL] Mở thư viện / chọn mẫu Sự kiện ................. 20     P0
│  ├─ [CL] Nạp prompt có đoạn bôi vàng .................... 21     P0
│  ├─ [CL] Click sửa từng chỗ bôi vàng .................... 22     P0
│  ├─ [EG] Gửi sau khi sửa bôi vàng → có ảnh .............. 23     P0
│  ├─ [EP] Chọn mẫu khác (Quảng cáo / Chân dung…) ......... 24     P2 · D-10
│  ├─ [EG] Không sửa bôi vàng rồi Gửi — ghi nhận .......... 25     P2 · D-10
│  └─ [CL] Đổi mẫu khi đã sửa — prompt bị thay? ........... 26     P1 · D-10
│
├─ UC-A05  Prompt / validation / chống trùng .................... 8
│  ├─ [EP] Prompt VI / EN / ký tự đặc biệt ................ 27–29  P0/P1
│  ├─ [EP] Trống / chỉ space → Send disable (Qg1) ......... 30–31  P0
│  ├─ [EG] Prompt dài không MAX (nếu giống video) ......... 32     P2
│  ├─ [EG] Double-click Gửi / disable lúc loading ......... 33     P0
│  └─ [CL] Đổi tỉ lệ/phong cách sau prompt — prompt giữ ... 34     P1
│
├─ UC-A06  Generate + kết quả + tải ............................. 8
│  ├─ [EG] Loading + thành công có ảnh thật (không SVG giả) 35    P0
│  ├─ [EG] Fail hệ thống / Thử lại (nếu còn) .............. 36–37  P1
│  ├─ [ST] F5 khi đang tạo (Qg3) .......................... 38     P1
│  ├─ [CL] Tải ảnh về (format?) ........................... 39     P1 · D-10
│  └─ [EG] Sao chép (nếu có nút) .......................... 40     P3 · D-10
│
├─ UC-A07  Lịch sử / hub / quota ................................ 8
│  ├─ [EG] Xuất hiện lịch sử + Đã tạo gần đây ............. 41–42  P0
│  ├─ [CL] Tên = prompt cắt ngắn (Qg4) .................... 43     P1
│  ├─ [CL] Mở lại / F5 còn ................................ 44–45  P1
│  └─ [EG] Quota trừ khi thành công; fail không trừ ....... 46–48  P0
│
└─ ✅ Qa1–Qa8 = D-10 · UI: tỉ lệ/phong cách = dropdown; list tỉ lệ đầy đủ ghi trong AISA_10
   └─ ✅ Q-LUM-73: AISA_49–52 tỉ lệ biên · AISA_53 output 21:9 · AISA_54–56 đính kèm composer

BẢNG HAPPY PATH ẢNH
  Tạo ảnh + mẫu Sự kiện + sửa bôi vàng     AISA_23
  Tạo biểu đồ prompt số liệu               AISA_07
  Tạo infographic quy trình                AISA_08
  Tỉ lệ khác Tự động → đo khung            AISA_14/15
  Quota sau thành công                     AISA_46
```

---

## FEATURE B — Tạo slide (`/ai-studio/tao-slide`) · prefix AISS · ~50 TC

```
FEATURE: AI Studio — Tạo slide     prefix AISS     ~50 TC + 2 ET
│
├─ UC-B01  Vào màn / route ...................................... 3
│  ├─ [EG] Card hub → mở form (không 404) ................. 01     P0  · L-05
│  ├─ [EG] URL trực tiếp /ai-studio/tao-slide ............. 02     P0  · L-05
│  └─ [CL] Tiêu đề / control chính hiện đủ ................ 03     P1
│
├─ UC-B02  Thư viện mẫu slide ................................... 6
│  ├─ [CL] Nhóm Họp & báo cáo / Giới thiệu / Đào tạo ...... 04     P1 · D-10
│  ├─ [EP] Chọn «Báo cáo kết quả» ......................... 05     P0
│  ├─ [EP] Chọn mẫu khác (≥1) ............................. 06     P2
│  ├─ [CL] Active đúng một mẫu ............................ 07     P1
│  └─ [EG] Happy path mẫu Báo cáo kết quả → có PPTX ....... 08     P0  · L-10
│
├─ UC-B03  Số trang slide (1–40) ................................ 7
│  ├─ [CL] Mặc định (quan sát thường 8) ................... 09     P1 · D-10
│  ├─ [BVA] min 1 / max 40 ................................ 10–11  P1
│  ├─ [EP] Mức trung gian 8 / 20 .......................... 12–13  P2
│  ├─ [EG] Tạo với 1 trang và 40 trang (quota!) ........... 14–15  P1 · D-10
│  └─ [CL] Đổi số trang sau prompt — prompt giữ ........... 16     P1
│
├─ UC-B04  Prompt + tài liệu nguồn (nếu có) ..................... 8
│  ├─ [EP] Prompt VI hợp lệ / trống→disable (Qg1) ......... 17–18  P0
│  ├─ [CL] Thư viện câu lệnh mẫu (nếu có trên màn) ........ 19     P2 · D-10
│  ├─ [CL] Đính kèm tài liệu nguồn — mở/chọn file ......... 20     P1 · D-10
│  ├─ [EP] File hợp lệ / sai định dạng .................... 21–22  P1 · D-10
│  └─ [EG] Tạo có kèm tài liệu nguồn ...................... 23     P1 · D-10
│
├─ UC-B05  Generate + PPTX + chống trùng ........................ 9
│  ├─ [EG] Gửi → loading / đóng gói ....................... 24     P0
│  ├─ [EG] Thành công có Tải PPTX + file mở được .......... 25     P0  · L-10
│  ├─ [EG] Fail «Không tạo được…» + Thử lại ............... 26–27  P0  · L-10
│  ├─ [EG] Double Gửi / disable lúc xử lý ................. 28     P0
│  ├─ [ST] F5 khi đang tạo (Qg3) .......................... 29     P1
│  └─ [EG] Recheck flaky L-10 ×3 (ghi PASS/FAIL từng lần) . 30     P0
│
├─ UC-B06  Lịch sử / hub / quota ................................ 7
│  ├─ [EG] Có trong lịch sử + Đã tạo gần đây .............. 31–32  P0
│  ├─ [CL] Tên prompt cắt ngắn; mở lại; F5 còn ............ 33–35  P1
│  └─ [EG] Quota trừ thành công; fail không trừ ........... 36–37  P0
│
└─ ✅ Qs1–Qs5 = D-10 · UI: mặc định 8 · max 40 · có đính kèm (≤10 file · ≤50 MB · ảnh ≤20 MB)
   └─ ✅ Q-LUM-73: AISS_41–43 BVA 11 file / >50 MB / ảnh >20 MB

BẢNG HAPPY PATH SLIDE
  Card hub + route trực tiếp               AISS_01/02
  Báo cáo kết quả + 8 trang + PPTX         AISS_08/25
  L-10 flaky ×3                            AISS_30
```

---

## FEATURE C — Tạo nhạc (`/ai-studio/tao-nhac`) · prefix AISM · ~48 TC

```
FEATURE: AI Studio — Tạo nhạc     prefix AISM     ~48 TC + 2 ET
│
├─ UC-C01  Control Lời hát / Độ dài ............................. 8
│  ├─ [CL] Mặc định Lời hát (quan sát: thường Không lời) .. 01     P1 · D-10
│  ├─ [EP] Có lời / Không lời ............................. 02–03  P1
│  ├─ [CL] Mặc định Độ dài ................................ 04     P1 · D-10
│  ├─ [EP] Ngắn / Chuẩn ................................... 05–06  P1
│  └─ [CL] Mutual exclusive từng nhóm radio ............... 07–08  P1
│
├─ UC-C02  Thể loại / Tâm trạng ................................. 8
│  ├─ [CL] Mặc định Thể loại / Tâm trạng .................. 09–10  P1 · D-10
│  ├─ [EP] Chọn Pop, Ballad, EDM, Lofi (≥ đại diện) ....... 11–14  P1
│  ├─ [EP] Tâm trạng Tự động / Vui / Êm dịu ............... 15     P1
│  └─ [CL] Đổi liên tục — một active/nhóm ................. 16     P2
│
├─ UC-C03  Thư viện mẫu + Prompt ................................ 9
│  ├─ [CL] Thư viện câu lệnh mẫu (nếu có) ................. 17     P1 · D-10
│  ├─ [EP] Prompt VI / EN / đặc biệt ...................... 18–20  P0/P1
│  ├─ [EP] Trống → Send disable (Qg1) ..................... 21     P0
│  ├─ [EG] Prompt dài (nếu không MAX) ..................... 22     P2
│  └─ [CL] Đổi Lời hát/Thể loại sau prompt — prompt giữ ... 23     P1
│
├─ UC-C04  Generate + nghe / tải ................................ 10
│  ├─ [EG] Happy path Không lời + Lofi → có audio ......... 24     P0
│  ├─ [EG] Happy path Có lời → có audio (hoặc lyric) ...... 25     P0 · D-10
│  ├─ [EG] Ngắn vs Chuẩn — độ dài khác (quan sát) ......... 26–27  P1 · D-10
│  ├─ [EG] Loading; double Gửi; fail+Thử lại .............. 28–30  P0/P1
│  ├─ [ST] F5 khi đang tạo ................................ 31     P1
│  └─ [CL] Play/pause; tải file (format?) ................. 32–33  P1 · D-10
│
├─ UC-C05  Lịch sử / hub / quota ................................ 7
│  ├─ [EG] Lịch sử + hub .................................. 34–35  P0
│  ├─ [CL] Tên / mở lại / F5 .............................. 36–38  P1
│  └─ [EG] Quota trừ thành công; fail không trừ ........... 39–40  P0
│
└─ ✅ Qm1–Qm7 = D-10 · UI: Không lời + Chuẩn + Thể loại Tự động; tải mp3; giây = đo khi chạy
   └─ ✅ Q-LUM-73: AISM_43–46 đính kèm nhạc tham chiếu + tạo kèm mp3

BẢNG HAPPY PATH NHẠC
  Không lời + prompt hợp lệ → audio        AISM_24
  Có lời → audio                           AISM_25
  Quota sau thành công                     AISM_39
```

---

## MA TRẬN PHỦ (tóm tắt)

| Feature | EP | BVA | DT | ST | EG | CL | ET |
|---|---|---|---|---|---|---|---|
| AISA Ảnh | ✓ | – | – | ✓ | ✓ | ✓ | 2 |
| AISS Slide | ✓ | ✓ (1–40) | – | ✓ | ✓ | ✓ | 2 |
| AISM Nhạc | ✓ | đo giây (Qm6 chưa ngưỡng) | – | ✓ | ✓ | ✓ | 2 |

## CHARTER ET

| ID | Mục tiêu | Timebox |
|---|---|---|
| ET-AISA-01 | Free test form ảnh (mode/tỉ lệ/phong cách/mẫu) | 25p |
| ET-AISA-02 | Free test sau gen (tải, hub, quota) | 20p |
| ET-AISS-01 | Free test mẫu + số trang + đính kèm | 25p |
| ET-AISS-02 | Free test PPTX / L-10 flaky / route | 25p |
| ET-AISM-01 | Free test radio lời/độ dài/thể loại/mood | 20p |
| ET-AISM-02 | Free test audio play/tải/quota | 20p |

## Ngoài phạm vi (trừ khi QA bảo thêm)

- Tạo video (đã có AISV)  
- Danh mục admin Phong cách/Mẫu (Qg7)  
- Lane security/perf  
- AIST smoke cũ — không xóa

## Ghi chú kỹ thuật khi gen

- Case tạo media: `QA-AUTOTEST AISA|AISS|AISM_xx <RUN_ID>`  
- L-04 kiểu fail: Blocked trên case đo output phụ; Failed chỉ case happy path chính  
- L-10: case riêng ×3 ghi flaky, không đóng bug (`H-02`)  
- BVA số trang 1/40 lấy từ kịch bản — **được** dùng  
- Độ dài nhạc giây: D-10 Qm6 = đo/ghi, không Failed theo ngưỡng  
 
- Workbook `testcase_Lumina.xlsx` hiện hỏng ZIP → xuất file riêng như AISV  
