# Lỗi còn tồn tại — DiGo

Môi trường: `https://digital-gov.ddns.net/` — **có dữ liệu thật** (`D-03`); tenant kiểm gần nhất
**Thất Khê** (upload spam); L-01 còn tái hiện trên Hữu Lễ + Thất Khê.
ADO: **GovServices-Platform** / GovServices-Platform Team (`D-06`) — chưa log ADO (thiếu
`AZURE_DEVOPS_PAT`/`AZURE_DEVOPS_ORG`).
Kiểm lần cuối: **2026-09-09** · Nguồn: `results/digo/20260909-repro-no-title/`
(+ L-05: `20260907-repro-view-thon/`; spam L-02…L-04; L-01: `20260903-wave1-thatkhe/`)

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> Ghi file này **trước**, log tracker sau. Trạng thái hai bên lệch nhau thì file này đúng.

---

### L-01 · Màn "Lịch trực" crash trắng hoàn toàn khi mở — **CAO**

**Tái hiện:** Đăng nhập `admin_A` (vai xã) → menu **Sự cố → Lịch trực** (hoặc dán thẳng URL
`/admin/commune/incidents/duty`). Tái hiện **3/3 lần** ngày 2026-08-27 (tenant Hữu Lễ).

> **Recheck 2026-09-03** (`results/digo/20260903-wave1-thatkhe/`): **VẪN LỖI** — tái hiện 2/2 trên
> tenant **Thất Khê** (tenant khác, mới seed), **cùng signature** `object is not iterable` tại
> `DocumentWorkspace.module-mg6X2s9T.js` `useMemo`. Bundle đổi tên (`index-DPnL2lmY.js`) nhưng lỗi y
> nguyên. Sau ~1 tuần **chưa fix**. Bằng chứng: `evidence/W1_L01__lichtruc_crash_still.png`.

**Mong đợi:** Màn mở được, hiển thị nội dung (tiêu chuẩn tối thiểu áp dụng cho mọi màn trong hệ
thống: không trắng, không lỗi hệ thống).

**Thực tế:** Màn **trắng hoàn toàn**, DOM rỗng. Console ném lỗi runtime của chính sản phẩm:
```
TypeError: object is not iterable (cannot read property Symbol(Symbol.iterator))
    at .../assets/index-CpAnUHv6.js:330:64421
    at Object.Es [as useMemo] (.../DocumentWorkspace.module-mg6X2s9T.js:8:56374)
```
Lỗi xảy ra trong component `DocumentWorkspace` (React `useMemo`) — thuộc bundle JS của sản phẩm,
không phải do thao tác/script kiểm thử.

**Case:** phát hiện qua quét exploratory ngoài phạm vi 76 TC chính thức (không gắn `DIGO_W1_xx`)
· **Chạy lại:** mở URL `/admin/commune/incidents/duty` bằng tài khoản vai xã bất kỳ.

**Bằng chứng:** `results/digo/20260827-131509/evidence/DIGO_probe_lichtruc_jserror.png` (màn
trắng) + console log (không commit — evidence gitignore).

**ADO:** chưa log — thiếu credential lúc phát hiện. Cần tạo work item `GovServices-Platform` /
`GovServices-Platform Team` khi có `AZURE_DEVOPS_PAT`.

> Link ADO khi tạo xong: dạng `/_sprints/taskboard/GovServices-Platform%20Team/<iteration>?workitem=<id>`
> — không dùng `/_workitems/edit`.

---

### L-02 · Upload chỉ đạo nhận file >15MB (kể cả 50MB) và cho phát hành — **CAO**

**Luật:** `D-14` — file **>15MB** phải bị chặn (UI hoặc server).

**Tái hiện:** Đăng nhập `nguyenvanhung` (Thất Khê) → **Phát hành chỉ đạo** → bước đính kèm → chọn
PDF >15MB (`spam` OVER15 hoặc `boundary_pdf_50MB_vuot_moi_nguong.pdf`) → tiếp tục / phát hành.

**Mong đợi:** Từ chối upload hoặc không cho lưu/phát hành; không toast «Đã tải lên».

**Thực tế:** Toast «Đã tải lên»; bản `QA-AUTOTEST-SPAM-OVER15-20260907044121` **pub=true** và hiện
trên danh sách; file 50MB cũng nhận.

**Case:** exploratory spam upload · **Chạy lại:** `results/digo/20260907-spam-upload/` (stamp
`20260907044121`).

**Bằng chứng:** `spam.json` (`A-over15 finish pub=true`, `50MB upload`) · evidence `H-50mb*` /
`A-over15*`.

**ADO:** chưa log — thiếu PAT/ORG. QA đã xác nhận bug 2026-09-07.

---

### L-03 · Upload chỉ tin đuôi file — đổi `.exe` thành `.pdf` vẫn nhận — **CAO**

**Luật:** `D-14` — sai định dạng phải bị chặn; đối chiếu: đuôi `.exe` thật → API 403.

**Tái hiện:** Cùng luồng upload chỉ đạo → chọn file nội dung exe đã đổi tên thành `*.pdf`
(`spam_exe_as_pdf_20260907044121.pdf`).

**Mong đợi:** Chặn như file `.exe` (403 / không «Đã tải lên»), không chỉ dựa đuôi mở rộng.

**Thực tế:** Toast «Đã tải lên: spam_exe_as_pdf_….pdf» và file gắn vào bản ghi; trong khi
`invalid_exe_10KB.exe` bị 403 đúng.

**Case:** exploratory spam · **Chạy lại:** stamp `20260907044121` / finding `exe đổi đuôi .pdf`.

**Bằng chứng:** `spam.json` · evidence `F-exe-as-pdf.png`.

**ADO:** chưa log — thiếu PAT/ORG. QA đã xác nhận bug 2026-09-07.

---

### L-04 · Upload nhận PDF 0 byte — **Trung bình**

**Luật:** `D-14` (định dạng hợp lệ / file hợp lệ tối thiểu) — QA xác nhận là bug 2026-09-07.

**Tái hiện:** Upload `empty_pdf_0B.pdf` (0 byte) ở bước đính kèm Phát hành chỉ đạo.

**Mong đợi:** Từ chối file rỗng / không hợp lệ.

**Thực tế:** Toast «Đã tải lên: empty_pdf_0B.pdf» và lưu được trên bản ghi.

**Case:** exploratory spam · **Chạy lại:** stamp `20260907044121` / finding `PDF 0 byte được nhận`.

**Bằng chứng:** `spam.json` · evidence toast empty PDF.

**ADO:** chưa log — thiếu PAT/ORG. QA đã xác nhận bug 2026-09-07.

---

### L-05 · Chỉ đạo đã giao thôn nhưng «Xem / Đã xem» mãi `0/0`, thôn không nhận việc — **CAO**

**QA xác nhận bug 2026-09-07** (sau recheck web thôn).

**Các bước thực hiện (Thất Khê · xã `nguyenvanhung` → thôn `dangthinhung.pohang`):**
1. Đăng nhập xã → **Phát hành chỉ đạo** gửi tới **1 thôn** (Pò Háng).
2. Mở danh sách / chi tiết chỉ đạo vừa phát hành (phía xã).
3. Đăng nhập web cán bộ thôn (Pò Háng) → mở **Công việc của tôi**.
4. Mở thẳng URL chi tiết chỉ đạo (phía thôn) rồi quay lại xem lại bộ đếm phía xã.

**Kết quả mong muốn:**
- Sau khi giao thôn: cột **«Xem / Đã xem»** phải hiện số người nhận hợp lệ (ví dụ `0/1` hoặc tương đương), **không** còn `0/0`.
- Thôn thấy chỉ đạo trong **Công việc của tôi** (hoặc luồng nhận việc theo thiết kế).
- Khi thôn mở / xác nhận đã xem → tử số / số lượt xem tăng.

**Kết quả thực tế:**
- Xã thấy đã chọn đúng 1 thôn (Pò Háng, chưa nhận) nhưng **«Xem / Đã xem» = `0/0 người`**, `0` lượt xem.
- Web thôn: **Công việc của tôi** trống — không có chỉ đạo vừa giao.
- Thôn mở được trang chi tiết (thấy nội dung) nhưng **không có** nút «Đã nhận» / «Đã xem»; bộ đếm phía xã **vẫn `0/0`**, không tăng.
- API cùng trạng thái: tổng người nhận / đã xem / lượt xem đều `0` dù đã gán đúng đơn vị thôn.

**Ghi chú phạm vi:** Spec/README ghi cán bộ thôn nhận việc chủ yếu qua **App**. Lượt 2026-09-07:
đo App trên MuMu — `admin` login OK / **Trực tuyến**; seed `dangthinhung.pohang` →
«Tên đăng nhập hoặc mật khẩu không đúng» (**Q-DIGO-25** còn). Phần mẫu số `0/0` và không tăng
sau xem **web** đã đủ căn cứ ghi bug; App thôn còn chặn bởi login seed.

Ví dụ bản ghi repro: `CD_07092026_348361` / `QA-AUTOTEST-VIEW-POHANG-20260907102519`.

**Case / chạy lại:** `results/digo/20260907-repro-view-thon/` (`REPRO-REPORT.md`, `view-flow.json`,
`thon-api.json`, evidence).

**ADO:** chưa log — thiếu PAT/ORG.

---

### L-06 · «Lưu nháp» chỉ đạo khi thiếu Tiêu đề vẫn tạo được bản ghi — **CAO**

**QA xác nhận bug 2026-09-09.**

**Các bước thực hiện (Thất Khê · `nguyenvanhung`):**
1. Vào **Phát hành chỉ đạo** → **Tạo mới**.
2. Điền **Nội dung**, **để trống Tiêu đề** (ô có dấu `*` bắt buộc).
3. Bấm **Lưu nháp**.
4. Mở lại bản nháp vừa tạo (danh sách hoặc URL edit).

**Kết quả mong muốn:**
- Không lưu được khi thiếu Tiêu đề — báo lỗi / validation trên form (hoặc API từ chối).
- Không sinh bản ghi tiêu đề rỗng.

**Kết quả thực tế:**
- API `POST /api/directive/directives/save` trả **200**, tạo bản nháp `title=""` (chuỗi rỗng), `lifecycleStatus=0`.
- Mở edit vẫn thấy ô Tiêu đề trống dù label có `*`.
- Ví dụ còn trên hệ: `3a238caf-0065-d076-4b1d-b292c35a93ba` (`content=QA body`, không mã CD).

**Case / chạy lại:** `results/digo/20260909-repro-no-title/` (`REPRO-REPORT.md`, `repro.json`, evidence).
Repro 2026-09-09 tạo thêm bản `3a23968e-…` rồi đã **DELETE** (cleanup).

**ADO:** chưa log — thiếu PAT/ORG.

---

### L-06 · «Lưu nháp» chỉ đạo khi thiếu Tiêu đề vẫn tạo được bản ghi — **CAO**

**QA xác nhận bug 2026-09-09.**

**Các bước thực hiện (Thất Khê · `nguyenvanhung`):**
1. Vào **Phát hành chỉ đạo** → **Tạo mới**.
2. Điền **Nội dung**, **để trống Tiêu đề** (ô có dấu `*` bắt buộc).
3. Bấm **Lưu nháp**.
4. Mở lại bản nháp vừa tạo (danh sách hoặc URL edit).

**Kết quả mong muốn:**
- Không lưu được khi thiếu Tiêu đề — báo lỗi / validation trên form (hoặc API từ chối).
- Không sinh bản ghi tiêu đề rỗng.

**Kết quả thực tế:**
- API `POST /api/directive/directives/save` trả **200**, tạo bản nháp `title=""` (chuỗi rỗng), `lifecycleStatus=0`.
- Mở edit vẫn thấy ô Tiêu đề trống dù label có `*`.
- Ví dụ còn trên hệ: `3a238caf-0065-d076-4b1d-b292c35a93ba` (`content=QA body`, không mã CD).

**Case / chạy lại:** `results/digo/20260909-repro-no-title/` (`REPRO-REPORT.md`, `repro.json`, evidence).
Repro 2026-09-09 tạo thêm bản `3a23968e-…` rồi đã **DELETE** (cleanup).

**ADO:** chưa log — thiếu PAT/ORG.

---
