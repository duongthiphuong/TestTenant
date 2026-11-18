# Lỗi còn tồn tại — Lumina

Môi trường mặc định README: `https://lumina.qctechnology.vn`  
UAT Mẫu Word / AI Studio / Công cụ đã đo: `https://lumina-qctechnology.ddns.me` (banner 2.0.11)  
Kiểm lần cuối: **2026-11-17** · Nguồn: verify RFT assign Phượng (pass2) · AB: **2026-08-17** · Mẫu Word picker: **2026-11-10** · ADO: Lumina

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây.
>
> **Không đưa vào sổ:** #8507 — ticket giao việc kiểm thử CNH/MAUVB, không phải lỗi sản phẩm (đã có sheet TC tương ứng).

---

### L-03 · `/mau` thiếu mẫu đang có trong Danh mục Mẫu Word — **Application Bug (QA Phuong chốt D-05)**

**Môi trường:** `https://lumina-qctechnology.ddns.me` · admin · 2026-11-10  
**Tái hiện:** Mở Danh mục → Mẫu Word (API/UI **14** mẫu). Trong chat gõ `/mau`, cuộn hết danh sách chọn mẫu.

**Mong đợi (D-05):** Mọi mẫu trong Danh mục đều chọn được qua `/mau`.

**Thực tế:** `/mau` chỉ còn **8** mẫu Hệ thống. Thiếu **6** (khớp exact):  
Nghị quyết (cá biệt); Quyết định (cá biệt) quy định trực tiếp; Quyết định (quy định gián tiếp); Văn bản có tên loại; Giấy giới thiệu; Giấy nghỉ phép.

**Bằng chứng:** `results/mw-d05-recheck-2026-11-10T08-50-19/picker-matrix.json` · `RECHECK-REPORT.md` · `results/mw-d05-recheck-FINAL-2026-11-10.md`

**Ghi chú:** 6 mẫu thiếu vẫn soạn được bằng chữ (freeform) — không giảm mức lỗi picker.

**ADO:** ⚠ chưa log (cổng H-02 — chờ QA tạo ticket nếu cần)

---

### L-04 · AI Studio «Tạo video» trả "Tạo video không thành công" — **Potential Application Bug (chờ QA xác nhận ticket)**

**Môi trường:** `https://lumina-qctechnology.ddns.me` · admin · 2026-11-10  
**Tái hiện:** AI Studio → Tạo video (`/ai-studio/tao-video`) → nhập prompt không chữ («nền xanh trơn, không chữ, không người») → Gửi.

**Mong đợi:** Sinh được video hoặc báo lỗi cụ thể có hành động sửa.

**Thực tế:** UI hiện **"Tạo video không thành công."** + nút Thử lại. Quota còn (10/ngày · 60/tháng).

**Bằng chứng:** `results/ai-rest-recheck-2026-11-10T09-13-24/RECHECK.md` · `evidence/vid_done.png`

**ADO:** ⚠ chưa log

---

### L-05 · Route `/ai-studio/tao-slide` trả 404 — **Potential Application Bug (chờ QA xác nhận)**

**Tái hiện:** Mở trực tiếp `https://lumina-qctechnology.ddns.me/ai-studio/tao-slide`  
**Thực tế:** Trang **"404 Không tìm thấy trang"**. Card «Tạo slide» trên `/ai-studio` vẫn hiện.  
**Bằng chứng:** `results/ai-rest-recheck-2026-11-10T09-13-24/RECHECK.md` (mục Route AI Studio)

**ADO:** ⚠ chưa log

---

### L-01 · Trợ lý báo "không tồn tại tài liệu" với file đang nằm trong bộ dữ liệu của chính nó — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** To Do

**Tái hiện:** Nạp 60 tài liệu vào bộ dữ liệu, chờ bóc tách xong (trạng thái DONE). Mở trợ lý gắn với bộ đó, hỏi về một tài liệu cụ thể theo tên file.

**Mong đợi:** Tài liệu đã nạp và bóc tách xong trong chính bộ dữ liệu gắn với trợ lý thì phải truy xuất được nội dung.

**Thực tế:** Trợ lý trả lời "không tồn tại tài liệu nào có tên ..." rồi liệt kê các tài liệu khác trong kho.
- `TBL-20.png` — cả hai trợ lý cùng không tìm thấy
- `IMG-20.jpg`, `TBL-16.png` — trợ lý A tìm thấy, trợ lý B không tìm thấy, dù hai bộ dữ liệu chứa **cùng một tập file**

Đối chiếu chunk: 60/60 tài liệu bóc tách ra nội dung giống hệt nhau giữa hai bộ → lỗi nằm ở tầng tìm đoạn / đánh chỉ mục, không phải tầng bóc tách.

**Case:** `BUGREG_01`, `BUGREG_02` · `AB-193139-TIMDOAN` · **Chạy lại:** `cd projects/Lumina/automation/ocr-testdata && node run-ab-consistency.js --per-group=999 --do-kho-tu=4 --headless`

**TC formal:** `testcase_Lumina.xlsx` → sheet `Bug regression` (`BUGREG_01`, `BUGREG_02`).

**ADO:** #7885 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7885

---

### L-02 · Cùng một tập tài liệu nạp vào hai bộ dữ liệu, trợ lý cho hai dữ kiện khác nhau — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** To Do

**Tái hiện:** Nạp cùng một tập 60 tài liệu vào hai bộ dữ liệu độc lập, tạo hai trợ lý cấu hình giống hệt nhau (chỉ khác tên), hỏi cùng một bộ câu hỏi, mỗi câu một hội thoại mới.

**Mong đợi:** Cùng nguồn dữ liệu, cùng cấu hình → cùng một câu hỏi phải cho cùng một dữ kiện.

**Thực tế:** 5/40 câu lệch, tỉ lệ khớp dữ kiện **77,50%** (chính xác A 78,95% · B 71,05%).
- `TBL-18-Q2` — A đọc thời khoá biểu **lớp 12C3** trả lời "Công nghệ"; B đọc **lớp 5A** trả lời "Giáo dục công dân" (B đúng). A lấy nhầm sang tài liệu khác.
- `TBL-15-Q2` — cộng cùng 4 số: A ra **635** (đúng), B ra **636**
- `IMG-17-Q3` — đếm học sinh nữ: A ra **7** (đúng), B ra **8**

Chunk hai bộ giống hệt nhau → lệch phát sinh ở tầng tìm đoạn hoặc tầng sinh.

**Case:** `BUGREG_03` · `AB-193139-TAILAP` · **Chạy lại:** `cd projects/Lumina/automation/ocr-testdata && node run-ab-consistency.js --per-group=999 --do-kho-tu=4 --headless`

**TC formal:** `testcase_Lumina.xlsx` → sheet `Bug regression` (`BUGREG_03`).

**ADO:** #7886 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7886

---

### L-03 · Crawl / bóc tách ảnh-file chưa chính xác (mất dấu, sai chữ) — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** To Do

**Tái hiện:** Tạo bộ dữ liệu có file ảnh / bảng / chữ viết tay; mở tài liệu xem kết quả crawl/chunk.

**Mong đợi:** Bản cào khớp file gốc (tiếng Việt có dấu); phần quan trọng chính xác khoảng 99% theo mô tả trên ADO.

**Thực tế:**
- File gốc có dấu → bản cào mất dấu
- Sai chữ (vd Sơn → Sơm, Thị → Ti)
- Bắt nội dung linh tinh, không đúng vùng

**Case:** `BUGREG_04`, `BUGREG_05` · gần thêm: `ING-006`…`ING-009`

**ADO:** #7823 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2033-2026%20form%2010-8%20to%2014-8?workitem=7823

---

### L-04 · Chia sẻ trợ lý quyền quản trị — tài khoản B không thêm được bộ dữ liệu — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** Ready For Test

**Tái hiện:** Tài khoản A tạo trợ lý → chia sẻ cho B với quyền quản trị → B bổ sung bộ dữ liệu cho trợ lý đó.

**Mong đợi:** B (quyền quản trị) thêm được bộ dữ liệu cho trợ lý của A.

**Thực tế:** B không thêm được bộ dữ liệu mới.

**Case:** `BUGREG_06` (chạy cần ≥2 user — Q-LUM-15; thiếu → Blocked).

**ADO:** #7824 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2033-2026%20form%2010-8%20to%2014-8?workitem=7824

---

### L-05 · Cuộc trò chuyện — thiếu / không dùng được thanh tìm kiếm mẫu — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** Ready For Test

**Tái hiện:** Trong cuộc trò chuyện, mở danh sách mẫu để chọn (user phải scroll vì không tìm kiếm được).

**Mong đợi:** Có thanh tìm kiếm mẫu, lọc được khi danh sách dài.

**Thực tế:** Không cho phép tìm kiếm; phải scroll.

**Case:** `BUGREG_07`, `BUGREG_08` · gần thêm: `MAUVB_14`, `MAUVB_20`.

**ADO:** #8543 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8543

---

### L-06 · Dark Mode — ký tự đặc biệt / UI hiển thị sai — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** Ready For Test

**Tái hiện:** Bật Dark Mode trên giao diện Trợ lý AI; quan sát text / button / ký tự đặc biệt.

**Mong đợi:** Nền tối chữ sáng đúng theme; ký tự đặc biệt hiển thị đúng (không thành ô vuông trắng).

**Thực tế (theo title + mô tả ADO):** ký tự đặc biệt thành ô vuông trắng; theme dark chưa đúng (text/button không theo nền đen chữ trắng).

**Case:** `BUGREG_09`.

**ADO:** #8546 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8546

---

### L-07 · Xem trước văn bản gen theo mẫu — modal không đúng format — **chưa đánh mức (QA chỉnh trên ADO)**

**ADO state:** Ready For Test

**Tái hiện:** AI sinh văn bản theo mẫu → mở xem trước (preview) trên UI.

**Mong đợi:** Modal xem trước đủ lớn; format đồng bộ với file tải xuống.

**Thực tế:** Modal xem trước không đúng format văn bản (theo title ADO); mong muốn modal to hơn và format khớp file tải.

**Case:** `BUGREG_10` · gần thêm: `MAUVB_24`, `MAUVB_27`.

**ADO:** #8550 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8550

---

### L-08 · Công cụ — CTA thiếu đầu vào vẫn sinh kết quả mẫu (CGS + CCT2) — **VERIFIED 2026-11-17 · chờ regression**

**ADO state:** Ready For Test

**Tái hiện:**
1. `CGS_08` — «Báo cáo giám sát thi công»: không chọn tệp / trống ghi chú → «Soạn báo cáo».
2. `CCT2_08` — «Tổng hợp thông tin chính trị - xã hội»: không chọn tài liệu nguồn → «Tổng hợp».

**Mong đợi:** Chặn hoặc báo thiếu đầu vào; panel Kết quả vẫn «Chưa có kết quả».

**Thực tế gốc:** Vẫn chạy / xử lý; hiện Sao chép·Word và sinh khung mẫu. Tái lập 2026-11-12.

**Recheck 2026-11-17 (verify-bug pass2):** chứng nhân default PASS. `CGS_08` ×3 PASS + `CCT2_08` ×3 PASS (panel vẫn «Chưa có kết quả», không nút Sao chép/Word). → **VERIFIED**. Chưa xoá khỏi sổ — chờ QA chọn scope regression (`H-03`/`H-04`). Evidence: `results/verify-rft-phuong-pass2-2026-11-17T10-39-09/`.

**Case:** `CGS_08`, `CCT2_08`  
**Evidence gốc:** `cgs-gs-…/CGS_08.png` · `cct2-ct-…/CCT2_08.png`

**ADO:** #8657 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8657

---

### L-10 · AI Studio — tạo slide thất bại («Không tạo được bài thuyết trình») — **FLAKY (giữ mở)**

**ADO state:** To Do (QA chuyển lại 2026-11-17 sau verify FLAKY)

**Phát hiện:** 2026-11-12 · quay video AI Studio · UAT `https://lumina-qctechnology.ddns.me` · Admin

**Tái hiện:**
1. **AI Studio** → **Tạo slide**.
2. Chọn mẫu **Báo cáo kết quả** (hoặc tương đương).
3. Giữ số trang mặc định **8**; nhập mô tả báo cáo UBND xã Minh Phú.
4. Nhấn **Gửi**.

**Mong đợi:** Sinh bài thuyết trình để xem trước / tải về.

**Thực tế (gốc 2026-11-12):** UI *«Không tạo được bài thuyết trình. Vui lòng thử lại.»*

**Recheck 2026-11-13:** FLAKY 1 PASS / 2 FAIL — `results/verify-L09-L10-2026-11-13T04-14-25/`.

**Recheck 2026-11-17 (verify-bug pass2):** chứng nhân Tạo biểu đồ PASS. Case gốc ×3:
- L10-1 → **PASS** (có Tải PPTX)
- L10-2 → **PASS** (có Tải PPTX)
- L10-3 → **FAIL** message gốc «Không tạo được bài thuyết trình. Vui lòng thử lại.»
→ **FLAKY** (2 PASS / 1 FAIL) — **không đóng**. Evidence: `results/verify-rft-phuong-pass2-2026-11-17T10-39-09/` (`L10-3-05-final.png`).

**Bằng chứng gốc:** `docs/kich-ban-video/output/Huong-dan-AI-Studio.mp4` · `frames-ai/t95.jpg`

**ADO:** #8667 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8667

> **Đã đóng 2026-11-13:** L-09 (#8666) — Tạo ảnh PASS 3/3, không còn fail nhanh «Tạo ảnh không thành công». Xoá khỏi sổ theo H-04.

---

### L-11 · AI Studio — không hiển thị thumbnail video tại «Đã tạo gần đây» — **VERIFIED 2026-11-17 · chờ regression**

**ADO state:** Ready For Test

**Phát hiện:** 2026-11-13 · UAT `https://lumina-qctechnology.ddns.me` · Admin · hub `/ai-studio`

**Tái hiện:**
1. Đăng nhập → **AI Studio**.
2. Cuộn tới mục **Đã tạo gần đây**.
3. Quan sát các thẻ loại **Video**.

**Mong đợi:**
- Hiển thị thumbnail tương ứng nội dung video đã tạo.
- Nếu không tải được thumbnail → ảnh placeholder mặc định; **không** lộ biểu tượng ảnh lỗi hay Alt text trên giao diện.

**Thực tế gốc:** Thumbnail video `naturalWidth=0`; UI lộ icon lỗi + Alt = prompt dài.

**Recheck 2026-11-17 (verify-bug pass2):** chứng nhân gallery okThumbs=18. Case gốc ×3: **PASS** (brokenVideo=0, longAltBroken=0). → **VERIFIED**. Chưa xoá khỏi sổ — chờ QA chọn scope regression. Evidence: `results/verify-rft-phuong-pass2-2026-11-17T10-39-09/`.

**Bằng chứng gốc:** `results/ai-studio-video-thumb-2026-11-13T04-43-59/hub-recent.png` · `thumb-scan.json`

**ADO:** #8680 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8680

---

### L-12 · Công cụ — Soạn báo cáo công tác: tải Word lẫn CoT/meta AI — **VERIFIED 2026-11-17 · chờ regression**

**ADO state:** Ready For Test

**Phát hiện:** 2026-11-13 · UAT `https://lumina-qctechnology.ddns.me` · alias user · tool Soạn báo cáo công tác

**Tái hiện:**
1. **Công cụ** → **Soạn báo cáo công tác**.
2. Dán nội dung mẫu (vd `PASTE-BCCI-01.txt` / tiền tố `QA-AUTOTEST-CC-BCCI`).
3. Giữ Độ dài / Định dạng **Tự động** → **Soạn báo cáo**.
4. Ấn **Word**, mở file tải về.

**Mong đợi:** Panel Kết quả và `.docx` chỉ chứa nội dung báo cáo hành chính — không lộ prompt nội bộ / chuỗi suy nghĩ model / chỉ dẫn markdown.

**Thực tế gốc:** Kết quả + Word lẫn meta tiếng Anh (`The user wants…`, `Let's write.`, …).

**Recheck 2026-11-17 (verify-bug):** chứng nhân default PASS. Case gốc ×3: **PASS** (uiCot=false, wordCot=false — file Word chỉ còn nội dung báo cáo). → **VERIFIED**. Chưa xoá khỏi sổ — chờ QA chọn scope regression. Evidence: `results/verify-rft-phuong-2026-11-17T10-29-19/` (`L12-*-word.txt`).

**Bằng chứng gốc:** `results/cbc-word-format-2026-11-13T06-29-54/`

**ADO:** #8681 — https://dev.azure.com/bpn25106/Lumina/_sprints/taskboard/Lumina%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8681

---

## Ghi chú

### Từ lượt AB 2026-08-17
- 8/48 câu không đọc được câu trả lời sau 2 lần hỏi → BỎ QUA, không chấm (`IMG-15-Q3`, `IMG-19-Q1..Q3`, `IMG-16-Q1..Q3`, `IMG-20-Q1`). Liên tiếp nhau, giống một quãng hệ thống đứng — chưa đủ căn cứ log bug riêng, cần chạy lại để xác nhận.
- Lượt chạy `20260817-175514` **không dùng được** (lỗi công cụ đo, đã gắn cảnh báo trong file báo cáo). Số liệu hợp lệ chỉ lấy từ `20260817-193139`.

### Đồng bộ ADO 2026-11-03
- Đã bổ sung L-03…L-07 từ Issue mở trên board Lumina.
- Ready For Test (#7824, #8543, #8546, #8550): cần recheck trên UAT trước khi xoá khỏi sổ.
- **2026-11-03 (cập nhật TC):** sheet `Bug regression` trong `testcases/testcase_Lumina.xlsx` — `BUGREG_01`…`BUGREG_10` (blueprint QA duyệt «tất cả»).
