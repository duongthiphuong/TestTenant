# Lumina — Kho Tri Thức QC (Trợ lý AI trên tài liệu nội bộ)

> **Hiện trạng cập nhật tới 2026-11-04.** YC mới MAUVB + CNH (27/10) đã có TC Excel (siết 29/10) và suite runner.
> Lượt `full-tight` 2026-10-29: **PASS 38 · FAIL 1 · BLOCKED 44** (`results/full-tight-2026-10-29T04-07-32/`).
> Recheck Pass giả 30/10 **không đo được** — login UI fail dù API 200 (`results/ENV-LOGIN-FAILED-2026-10-30.md`).
>
> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **`docs/danh-sach-chuc-nang.xlsx`** — tài liệu **duy nhất** mô tả nghiệp
> vụ của dự án này, và nó chỉ ở mức *danh sách chức năng*, không có luồng trạng thái hay ma trận
> quyền. Phần lớn hiểu biết hiện có đến từ **quan sát hệ thống thật**, không từ đặc tả.
> Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, chênh lệch ghi thành câu hỏi.

---

## 1. Hệ thống này làm gì

Bạn đổ tài liệu nội bộ vào một kho, hệ thống đọc và hiểu chúng, rồi bạn **hỏi bằng tiếng Việt** thay
vì tự đi tìm trong hàng trăm file.

Điểm khác một chatbot thường: **AI chỉ trả lời dựa trên tài liệu bạn đưa vào**, và **mọi câu trả lời
đều kèm số trích dẫn** — bấm vào là mở đúng trang tài liệu gốc, bôi đậm đúng dòng chứa thông tin đó.
Mục tiêu là chống bịa.

Ngoài hỏi đáp còn có: sơ đồ tư duy tự sinh từ tài liệu · tìm kiếm theo đoạn · thiết kế luồng xử lý
kéo-thả · nhúng chatbot vào website khác · làm việc nhóm và chia sẻ kho.

**Nguồn:** `docs/danh-sach-chuc-nang.xlsx` (25 chức năng)

---

## 2. Vai trò

⚠ **Không có tài liệu phân quyền nào.** `danh-sach-chuc-nang.xlsx` chỉ nhắc tới *"phân quyền ai được
xem và dùng chung"* mà không liệt kê vai trò hay ma trận quyền.

Suy ra được từ danh sách chức năng — **chưa xác minh trên hệ thống**:

| Vai trò (suy đoán) | Dấu vết trong tài liệu |
|---|---|
| Người dùng thường | tạo bộ dữ liệu / trợ lý / hội thoại của riêng mình |
| Chủ nhóm | tạo nhóm, mời thành viên bằng email, phân quyền |
| Thành viên nhóm | nhận lời mời, dùng chung bộ dữ liệu / trò chuyện / tìm kiếm được chia sẻ |
| Quản trị hệ thống | ⚠ chưa rõ có tồn tại không |

⚠ CHƯA CÓ — Q-LUM-14 · cần hỏi PO/Dev: danh sách vai trò thật và ma trận quyền

**Phạm vi chia sẻ** là trục phân quyền chính thấy được: mỗi bộ dữ liệu / trợ lý / hội thoại có thể
để **riêng bạn** hoặc **chia sẻ cho nhóm**. Case phân quyền chéo (user A xem được của user B không)
là mảng chưa ai phủ.

**Tài khoản test:** `account.md` (đã `.gitignore`, nằm ở root dự án) — hiện có tài khoản
admin và user. ⚠ Chưa có bộ tài khoản đủ để kiểm chia sẻ nhóm (cần ≥2 user khác chủ sở hữu).
⚠ CHƯA CÓ — Q-LUM-15 · cần hỏi Dev

---

## 3. Module trong phạm vi

25 chức năng theo `docs/danh-sach-chuc-nang.xlsx`, gom thành nhóm:

| Nhóm | Chức năng | Trạng thái test |
|---|---|---|
| **Bộ dữ liệu** | tạo/đổi tên/xoá · tải tài liệu (PDF, Word, Excel, PPT, ảnh scan) · theo dõi tiến trình · chia sẻ | đang chạy — OCR |
| **Bóc tách tài liệu** | giữ nguyên cấu trúc gốc: bảng biểu, biểu đồ, tiêu đề, đoạn nhiều cột | đang chạy — chấm CER/WER |
| **Trợ lý AI & hỏi đáp** | tạo trợ lý, gắn bộ dữ liệu, hỏi đáp bám tài liệu | **đã có kết quả A/B** |
| **Kiểm chứng nguồn** | số trích dẫn `[n]` → mở tài liệu gốc, bôi đậm đúng vị trí | ⚠ chưa test |
| **Tìm kiếm trong bộ dữ liệu** | gõ từ khoá → liệt kê đoạn liên quan + tóm tắt AI | ⚠ chưa test |
| **Công cụ kiểm thử tra cứu** | trả về chunk + điểm tương đồng — **để phân biệt lỗi tìm đoạn với lỗi sinh văn bản** | ⚠ chưa test |
| **Sơ đồ tư duy** | tự trích ý chính → vẽ mindmap | ⚠ chưa test |
| **Luồng làm việc tự động** | giao diện kéo-thả, quy trình đa bước | ⚠ chưa test |
| **Xuất báo cáo** | tải kết quả về dạng `.docx` / Markdown | ⚠ chưa test |
| **Cào dữ liệu từ website** | dán URL/Sitemap → crawl thành văn bản | ⚠ chưa test |
| **Nhúng & tích hợp** | Web Widget, mã nhúng HTML, API key theo kho | ⚠ chưa test |
| **Hỏi đáp ảnh (Vision)** | đưa ảnh phức tạp vào và đặt câu hỏi | ⚠ chưa test |
| **Nhóm & chia sẻ** | tạo nhóm, mời bằng email, đồng ý/từ chối, phân quyền | ⚠ chưa test |
| **Phụ trợ** | trang chủ · theme sáng/tối · đa ngôn ngữ · thông tin cá nhân · thông báo · tin nhắn · sổ ghi chú · quản lý công việc | ⚠ chưa test |
| **Cá nhân hóa hồ sơ (YC mới)** | bổ sung chức vụ · lĩnh vực công tác · chuyên môn khi tạo TK; dùng để tối ưu diễn đạt câu trả lời | đã có TC · full-tight 29/10 nhiều CNH **PASS** (API có) · còn BLOCKED case UI/BVA (Q-LUM-26..) · recheck 30/10 kẹt login |
| **Mẫu văn bản (YC mới)** | tải lên / thiết lập mẫu VB hành chính → chọn mẫu + nội dung → sinh theo bố cục mẫu → tải file; **được** kéo số từ bộ gắn trợ lý + **bắt buộc `[n]`** (D-05); web chỉ khi user yêu cầu | đã có TC + file TPL · UAT Mẫu Word 06/11 · rule QA D-05 · còn Q-LUM-22..24,30,31 |
| **Công cụ portal (YC mới)** | `/cong-cu` — thư viện tool AI hành chính (48 tool UAT); upload/paste → cấu hình → chạy → lịch sử; **không** phải #17 kiểm thử tra cứu | blueprint chờ duyệt · data: `testdata/cong-cu/` · Q-LUM-32..34 |

> **Phần lớn chức năng chưa được test.** Hai đợt đã chạy tập trung vào **bóc tách tài liệu** và
> **tính tái lập của hỏi đáp**. Đó là chủ đích (chúng là lõi giá trị), nhưng cần biết là phạm vi
> hiện tại rất hẹp so với 25 chức năng.
>
> **YC bổ sung 2026-10-27:** chưa có trong xlsx 25 chức năng. Khác #13 (xuất từ phân tích) và mở
> rộng #21 (hồ sơ hiện chỉ tên/ảnh/múi giờ/MK). Plan: `docs/PLAN-CNH-MAUVB.md` · Blueprint (cổng
> duyệt): `docs/BLUEPRINT-CNH-MAUVB.md` · YC gốc: `docs/yeu-cau-bo-sung-mau-vb-va-ca-nhan-hoa.md`.
>
> **YC Công cụ 2026-11-10:** `docs/yeu-cau-cong-cu.md` · Blueprint: `docs/BLUEPRINT-CONG-CU.md` ·
> cách test chốt ở `decisions.md` D-06. ⚠ CRUD → Q-LUM-32 · ⚠ ngưỡng chính xác → Q-LUM-33 ·
> ⚠ form từng tool → Q-LUM-34.

**Nguồn:** `docs/danh-sach-chuc-nang.xlsx` · `docs/bo-test-case-v2.xlsx` · `docs/yeu-cau-bo-sung-mau-vb-va-ca-nhan-hoa.md` · `docs/yeu-cau-cong-cu.md`

---

## 4. Luồng nghiệp vụ chính

### 4.1 Vòng đời tài liệu trong bộ dữ liệu

```
  [Tải lên] ──► [Chờ xử lý] ──► [Đang xử lý] ──► [Sẵn sàng] ──► hỏi đáp được
                                     │
                                     └──► [Lỗi] ──► ⚠ CHƯA CÓ — Q-LUM-16
                                                    tài liệu lỗi hiển thị thế nào,
                                                    có xử lý lại được không?
```

**Chỉ tài liệu ở trạng thái `Sẵn sàng` mới tham gia trả lời.** Hỏi khi tài liệu còn `Đang xử lý` thì
trợ lý trả lời thiếu — đây là nguồn kết quả sai dễ bị đổ oan cho AI.

### 4.2 Hỏi đáp và kiểm chứng nguồn

```
  Người dùng gõ câu hỏi
        │
        ▼
  [Tầng tìm đoạn]  chọn các chunk liên quan nhất từ bộ dữ liệu
        │
        ▼
  [Tầng sinh]      AI viết câu trả lời BÁM VÀO chunk đã chọn
        │
        ▼
  Câu trả lời + số trích dẫn [1] [2] ──bấm vào──► mở tài liệu gốc, bôi đậm đúng dòng
```

**Soạn Mẫu Word từ bộ dữ liệu (D-05, đóng Q-LUM-25):** AI tự lấy số liệu từ bộ gắn trợ lý; nội dung/file xuất lấy từ kho **phải kèm `[n]`**. Không tự lấy web trừ khi user yêu cầu rõ (+ nguồn). Chi tiết rule khác: `decisions.md` D-05.

**Ba tầng này tách nhau, và biết lỗi ở tầng nào là thông tin quý nhất cho dev:**

| Triệu chứng | Tầng hỏng |
|---|---|
| Chunk bóc ra đã sai/thiếu | **bóc tách** |
| Chunk đúng nhưng AI chọn nhầm đoạn | **tìm đoạn** |
| Chunk đúng, chọn đúng, nhưng câu trả lời sai | **sinh văn bản** |

Hệ thống có sẵn **Công cụ kiểm thử tra cứu** (trả chunk + điểm tương đồng) đúng để phân biệt hai
tầng sau — chưa ai dùng nó trong test.

### 4.3 Chia sẻ và nhóm

```
  [Riêng tôi] ──chia sẻ──► [Cá nhân khác]  hoặc  [Cả nhóm]

  Nhóm:  tạo nhóm ──mời bằng email──► [Lời mời chờ] ──┬──đồng ý──► thành viên
                                                       └──từ chối──► ⚠ Q-LUM-17
```

⚠ CHƯA CÓ — Q-LUM-17 · cần hỏi PO: từ chối lời mời rồi mời lại được không? Xoá thành viên khỏi nhóm
thì dữ liệu đã chia sẻ với họ ra sao?

**Nguồn:** `docs/danh-sach-chuc-nang.xlsx` · quan sát hệ thống thật (run A/B 2026-08-17)

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa trong hệ thống này | Hay bị nhầm với |
|---|---|---|
| **Bộ dữ liệu** | kho tài liệu; đơn vị để chia sẻ và gắn vào trợ lý | *thư mục* — trên UI gọi là "Thư mục" ở một số màn |
| **Trợ lý AI** | bot hỏi đáp, gắn với một hoặc nhiều bộ dữ liệu | *hội thoại* — một trợ lý có nhiều hội thoại |
| **Hội thoại** | một cuộc trò chuyện với trợ lý; mỗi hội thoại có lịch sử riêng | *Tin nhắn* — chat giữa **người với người**, không phải AI |
| **Chunk / đoạn** | mẩu văn bản hệ thống cắt ra từ tài liệu để tìm kiếm | *trang tài liệu* |
| **Bóc tách** | đọc file và chuyển thành chunk | *OCR* — OCR chỉ là một phần (ảnh scan) |
| **Trích dẫn `[n]`** | số chỉ tới chunk mà câu trả lời dựa vào | *chú thích* |
| **Sẵn sàng** | tài liệu đã bóc tách xong, tham gia trả lời được | *đã tải lên* — tải xong chưa dùng được ngay |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL mặc định** | `https://lumina.qctechnology.vn` |
| **Hệ khác cùng tồn tại** | `https://ai.quanglam.gov.vn` — **khác dữ liệu VÀ khác route** |
| Đổi hệ | đặt `LUMINA_BASE_URL` trong `.env` gốc kho hoặc kèm lệnh — **không sửa file** |
| Tài khoản | `account.md` (đã `.gitignore`, root dự án) |
| **Được mutate dữ liệu** | CÓ |
| **Có dữ liệu thật của người dùng** | ⚠ CHƯA CÓ — Q-LUM-18 · chưa ai xác nhận |

> ⚠ **Hai hệ cùng chạy, khác cả sơ đồ route** — `ai.quanglam.gov.vn` dùng `/portal/thu-muc`,
> `lumina.qctechnology.vn` đã bỏ tiền tố `/portal`. Chạy nhầm hệ **không** làm script chết; nó cho
> ra báo cáo hợp lý và sai. Trước khi tin số liệu, đối chiếu dòng `[môi trường] …` ở đầu log (`E-02`).
>
> Chặn cứng: đặt `LUMINA_TARGET_DU_KIEN=https://lumina.qctechnology.vn` — lệch là script dừng.

**Route** (trên `lumina.qctechnology.vn`): `/tro-chuyen` (danh sách trợ lý — chat AI ở
`/tro-chuyen/{id}`) · `/cong-viec` · `/huong-dan-su-dung`. **Không** có tiền tố `/portal`.

> `/tin-nhan` trả 200 nhưng đó là **tin nhắn giữa người dùng**, không phải chat AI. Bám vào đó là
> dò selector trên trang sai. Xem `decisions.md` D-02.

---

## 7. Fixture giữ lâu (`D-01`)

Không bị dọn theo mặc định. Dọn phải gọi cờ riêng, có chủ đích.

| Fixture | Giữ vì | Ai chịu trách nhiệm | Cờ dọn |
|---|---|---|---|
| ~~`QA-AUTOTEST-AB-A` / `-B` + 2 trợ lý~~ | ~~nạp 60 tài liệu + chờ bóc tách >30 phút~~ | QA Lumina | `node cleanup-qa-testdata.js --ab` |
| ~~`QA-AUTOTEST-OCR-KEEP-*` + trợ lý~~ | ~~giữ để đối chiếu OCR bằng tay~~ | QA Lumina | `node cleanup-qa-testdata.js --ocr` |

> **2026-11-02:** Đã dọn hết (kể cả AB + OCR-KEEP + rác K6/probe) theo yêu cầu QA — môi trường hết fixture đăng ký. Tạo lại khi cần A/B hoặc đối chiếu OCR.

Mọi thứ khác mang tiền tố `QA-AUTOTEST` phải được dọn ngay sau case.
Script `cleanup-qa-testdata.js` đã khớp cả tên có prefix UI `[Dữ liệu]` / `[AI]`.

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ/kỹ thuật đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) |
| `docs/` | tài liệu khách gửi + YC/plan bổ sung (xem dưới) |
| `testcases/testcase_Lumina.xlsx` | workbook TC chung — nguồn chính duy nhất (đã gộp bản siết CNH/MAUVB 2026-10-29; xem `docs/REVIEW-TIGHTEN-CNH-MAUVB-2026-10-29.md`) |

> ⚠ **Dự án này gần như không có đặc tả.** Tài liệu nghiệp vụ gốc: `danh-sach-chuc-nang.xlsx`
> (25 chức năng) và `bo-test-case-v2.xlsx`. **Không có** luồng trạng thái, ma trận quyền, ngưỡng,
> hay đặc tả màn hình. Phần lớn hiểu biết trong README này đến từ **quan sát hệ thống thật**, và
> vì thế nó **có thể sai** ở chỗ chưa ai kiểm.
>
> Bổ sung 2026-10-27: `docs/yeu-cau-bo-sung-mau-vb-va-ca-nhan-hoa.md`, `PLAN-CNH-MAUVB.md`,
> `BLUEPRINT-CNH-MAUVB.md`, `DATA-INVENTORY-CNH-MAUVB.md`.

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO: org `bpn25106`, project `Lumina`, team `Lumina Team`.

Ghi file trước, log ADO sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js              # E-01a — bắt buộc trước mỗi batch
node projects/Lumina/automation/ocr-testdata/ab-selftest.js  # E-01a — bộ chấm A/B

cd projects/Lumina/automation/ocr-testdata
node run-ab-consistency.js --dry-run                       # xem trước, không đụng hệ thống
node run-ab-consistency.js --probe                         # dò lại selector khi UI đổi
node run-ab-consistency.js --per-group=999 --do-kho-tu=4 --headless
```

Chặn chạy nhầm hệ: `LUMINA_TARGET_DU_KIEN=https://lumina.qctechnology.vn`

---

## 11. Ràng buộc riêng

- **Hai hệ cùng chạy** — xem §6. Đây là rủi ro âm thầm lớn nhất của dự án này.
- **Không tự chọn ngưỡng CER.** Spec không có SLA; thang trong `README` bộ testdata là thang của
  **bộ sinh dữ liệu**, không phải ngưỡng sản phẩm (`K-01`, Q-LUM-11).
- **Chỉ tài liệu `Sẵn sàng` mới tham gia trả lời.** Hỏi lúc còn `Đang xử lý` → trả lời thiếu, dễ
  đổ oan cho AI.
- **Lỗi ở tầng nào là thông tin quý nhất** — chunk sai (bóc tách) vs chọn nhầm đoạn (tìm đoạn) vs
  chọn đúng mà trả lời sai (sinh). Đối chiếu chunk trước khi kết luận.
- **Bằng chứng không chứng minh đã đọc đúng chỗ.** Dự án này đã có một báo cáo sai hoàn toàn vì bộ
  đọc bắt trúng lời chào của trợ lý — xem `not-a-bug.md` N-01. Luôn chạy `E-01` trước khi tin số.
- **Phạm vi test hiện rất hẹp** — 2/14 nhóm chức năng đã chạy. Đừng đọc "PASS" thành "sản phẩm ổn".


## 12. Hiệu năng — cập nhật 2026-10-15

Đã đo truy cập HTTP với 6 VUs, một token dùng chung, lịch 30 giây → giữ 5 phút → giảm 30 giây. Run `access-20261015-124708-c19510`: 1.968 request HTTP 200, 0 lỗi/timeout; P95 1.963,10 ms. Đây là phản hồi HTML SPA và API đọc, chưa chứng minh render trình duyệt hoặc nghiệp vụ AI dưới tải.

[Báo cáo](automation/k6/reports/access-20261015-124708-c19510-REPORT.md) · [Hướng dẫn truy cập](automation/k6/ACCESS.md).

Canary workflow AI trước đó bị chặn ở xử lý tài liệu: RUNNING/progress 0 trong giới hạn chờ 300 giây; chưa chạy trọn tải từ upload mới; phần AI trên fixture DONE ghi ở §12.1. Đã xoá và xác minh 0 dataset/trợ lý còn sót theo RUN_ID.

⚠ CHƯA CÓ — Q-LUM-19 · Nguyên nhân canary ingest chưa hoàn tất; cần Dev/QA kiểm tra pipeline, chưa xác nhận bug.

⚠ CHƯA CÓ — Q-LUM-20 · SLA P95/error rate và thời gian xử lý tài liệu theo cỡ file; hiện chỉ báo số đo, không chấm PASS/FAIL hiệu năng.


### 12.1. Chạy phần AI còn lại — 2026-10-15

Đã thực thi trên fixture tổng hợp đăng ký `QA-AUTOTEST-AB-A` có 60 tài liệu DONE: canary tạo trợ lý, gắn đúng dataset, tạo session, nhận SSE đầy đủ/khớp dữ kiện và xác minh session lưu. AI canary mất 41,75 giây; đã dọn canary.

Run `lumina-chat-20261015060603861-68a548` đạt 6 VUs, tạo 6 trợ lý/session riêng, ghi nhận một stream hoàn tất trong pha tải sau 261,46 giây. API xác minh/cleanup sau đó trả HTTP 401 nên lịch tải bị ngắt; chưa có kết quả tải AI đầy đủ. Đã dùng token mới dừng/xoá cả 6 trợ lý/session, xác minh 0 tài nguyên của RUN_ID còn sót; fixture A/B vẫn 60 tài liệu DONE.

Đối chứng một workflow PDF mới `lumina-pdf-20261015061750964-2357b9`: upload 200, ingest 200, tiến độ lên 80% nhưng vẫn RUNNING/chunkCount 0 khi hết 300 giây. Dataset mới đã được xoá và đọc lại xác minh sạch. Q-LUM-19 vẫn mở; không suy từ fixture cũ DONE sang khả năng xử lý upload mới.

[Báo cáo tổng hợp phần còn lại](automation/k6/reports/remaining-20261015-REPORT.md).

⚠ CHƯA CÓ — Q-LUM-21 · Nguyên nhân token bị 401 sau request AI dài và chính sách TTL/refresh/thu hồi token. Chưa xác nhận hết hạn hay bug auth.

### 12.2. Full workflow ngày 15/10/2026, 13:52–13:58 (UTC+7)

Run `lumina-full-20261015-135248`: self-test 24/24 và 29/29; upload TXT 889,27 ms, đúng document ID mới đạt DONE/progress 1 khoảng 10,26 giây sau response ingest. Đã tạo trợ lý/session và xác minh binding, nhưng AI timeout 300 giây; bốn request cleanup tiếp theo trả 401. Canary chưa hoàn tất nên tải 6 VUs chưa bắt đầu; trạng thái cuối BLOCKED, không có số liệu P95/RPS pha tải. Đã dùng token mới dừng AI, dọn tài nguyên, xác minh độc lập còn 0 dataset/0 trợ lý đúng RUN_ID; fixture A/B vẫn 60 tài liệu DONE.

[Báo cáo đầy đủ](automation/k6/reports/lumina-full-20261015-135248-REPORT.md). Q-LUM-19 chưa đóng chỉ từ một mẫu DONE; Q-LUM-20 và Q-LUM-21 vẫn mở. Nguyên nhân timeout AI và 401 chưa xác định, chưa xác nhận bug.