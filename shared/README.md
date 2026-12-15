# `shared/` — dùng chung cho mọi dự án

Thứ ở đây **dùng được cho nhiều dự án**, nên nó nằm một chỗ duy nhất và **không được copy vào từng
dự án** (`D-03`). Bản sao sẽ trôi khỏi nhau, rồi hai dự án chạy trên hai phiên bản khác nhau mà
tưởng là giống — kiểu lệch không lộ ra ở log.

| Thư mục | Chứa gì | Ai dùng |
|---|---|---|
| [`measurement-integrity/`](measurement-integrity/) | Kiểm **toàn vẹn phép đo** — `E-01`, `E-02` | mọi runner |
| [`upload-fixtures/`](upload-fixtures/) | Bộ file test **upload** — hợp lệ, hỏng, biên, độc hại | test upload của mọi dự án |
| [`seed-documents/`](seed-documents/) | Tài liệu **seed nghiệp vụ hành chính** (giấy mời, tờ trình, kết luận…) — không stub | seed / demo / tạo biểu mẫu |
| [`figma/`](figma/) | **Kéo design về repo** thành snapshot đối chiếu được — `K-06`, `X-01` | dự án nào có design Figma |

---

## `measurement-integrity/` — dụng cụ đo có còn đúng không

Trả lời một câu: *"dữ liệu tôi vừa đọc về có phải thứ tôi tưởng không?"*

| File | Luật | Việc |
|---|---|---|
| `ve-sinh.js` | `E-01b` | 3 phép kiểm trên **dữ liệu thu được**: trùng liền kề từng byte · trùng chuỗi mẫu đã biết · ngắn bất thường so với trung vị batch |
| `dau-van-tay.js` | `E-02` | Dấu vân tay môi trường (URL thực tế · commit · thời điểm · tài khoản đã che) + `xacNhanDungHe()` chặn chạy nhầm hệ |
| `selftest.js` | `E-01a` | 29 assertion cho chính hai file trên |

```bash
node shared/measurement-integrity/selftest.js     # chạy TRƯỚC mỗi batch
```

**Vì sao cần.** Có một dạng hỏng mà mọi cổng khác không bắt được: script chạy trơn tru, không ném
lỗi, xuất báo cáo đầy đủ kèm ảnh chụp — và toàn bộ số liệu là rác. Nó không phải FAIL (không có gì
"sai"), không phải BLOCKED (có đủ dữ liệu), và nó qua sạch luật *"PASS phải có bằng chứng"* — vì
bằng chứng chính là ảnh chụp cái dụng cụ đang đọc nhầm chỗ.

Ca thật: Lumina A/B run `20260817-175514` báo *"FAIL — 16 câu lệch, khớp dữ kiện 64,58%"*. 27/96
lượt đọc trúng **lời chào mở đầu** của trợ lý thay vì câu trả lời. Con số thật sau khi sửa dụng cụ:
**5 câu lệch, 77,50%**. Suýt log thành bug sản phẩm.

> Danh sách chuỗi mẫu trong `ve-sinh.js` là **tài sản tích luỹ**. Mỗi lần một chuỗi mới lọt lưới đo,
> thêm vào kèm lý do và lượt chạy phát hiện. Danh sách càng dày thì lưới càng kín.

**Không phải runner nào cũng áp được cả 3 phép kiểm** — chúng kiểm dữ liệu *đọc về từ sản phẩm*.
Nơi trường được ghi lại là chuỗi do chính script soạn, "trùng liền kề" sẽ báo động giả liên tục,
rồi bị tắt, rồi mất luôn tác dụng ở nơi thật sự cần. Bảng phủ sóng theo từng runner: xem Phụ lục B
của `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md`.

---

## `upload-fixtures/` — bộ file test upload

117 file chia 11 nhóm, dùng cho mọi màn có chức năng tải file lên.

| Nhóm | Dùng để kiểm |
|---|---|
| `valid/` | luồng thuận — các định dạng được phép |
| `invalid/` | định dạng không được phép (`.exe`, `.js`, file text đội lốt ảnh) |
| `boundary/` | sát ngưỡng dung lượng — dưới, đúng bằng, trên |
| `corrupted/` | file đúng đuôi nhưng nội dung hỏng |
| `empty/` | file 0 byte |
| `mime-mismatch/` | đuôi và MIME thật không khớp |
| `filename-edge/` | tên dài, ký tự đặc biệt, tiếng Việt có dấu, khoảng trắng |
| `duplicate/` | tải lại cùng một file |
| `multiple-upload/` | nhiều file một lượt |
| `archive/` | file nén, kể cả nén lồng nhau |
| `security/` | tên file dạng path traversal, nội dung có payload |

```bash
node shared/upload-fixtures/gen-upload-testdata.js            # sinh đủ bộ (~270MB)
node shared/upload-fixtures/gen-upload-testdata.js --nhe      # bỏ file >20MB (~50MB, cho CI)
node shared/upload-fixtures/verify-upload-testdata.js         # kiểm bộ đã sinh
```

`data/` **không commit** (đã `.gitignore`) — 274MB và sinh lại được bất cứ lúc nào. Script,
`TEST_DATA_MANIFEST.csv` và `limits.json` thì **vẫn commit**.

> Đây là **dữ liệu thăm dò tổng hợp** theo `K-02` — bắt buộc phải sinh ra, vì chính nó là nội dung
> của case biên. Khác hẳn **dữ liệu nghiệp vụ** (tài khoản, hồ sơ, số liệu thật) — thiếu thì
> `BLOCKED`, tuyệt đối không bịa.

---

## `seed-documents/` — tài liệu seed hành chính

File PDF/DOCX/XLSX/ảnh dùng khi **seed phiên, demo, tạo biểu mẫu** — nội dung phải đọc được như
văn bản hành chính (`D-106`). **Không** dùng `valid_pdf_1KB.pdf` hay chữ «QA-AUTOTEST» trong nội dung tệp.

```bash
node shared/seed-documents/gen-bieu-mau-files.cjs   # Giấy mời / Kết luận → hanh-chinh/bieu-mau/
```

Chi tiết: [`seed-documents/README.md`](seed-documents/README.md).

---

## `figma/` — kéo design về repo

Chụp design thành file nằm trong repo, thay vì chỉ đọc bằng mắt qua MCP.

```bash
node shared/figma/selftest.js                       # kiểm dụng cụ đo — offline, không cần token
node shared/figma/keo-design.js --kiem              # kiểm token
node shared/figma/keo-design.js \
  --url="https://www.figma.com/design/<key>/<ten>" \
  --out=projects/<DuAn>/docs/figma
```

Sinh ra hai file: `.json` là **bằng chứng** (bản thô), `.md` là bản **đọc và `git diff`** được —
trang → màn → chuỗi văn bản. Diff trên JSON thô vô nghĩa vì toạ độ và id đổi liên tục; diff trên
`.md` chỉ ra đúng màn nào và câu chữ nào đã đổi.

**Vì sao không đọc thẳng qua MCP.** MCP tiện lúc đang làm, nhưng câu trả lời chỉ nằm trong khung
chat: design đổi thì không ai biết, và hỏi *"TC này căn cứ vào đâu"* thì không chỉ ra được gì
(`X-01`). Snapshot đã commit là nguồn sự thật để viết TC; MCP để xem cho dễ hiểu.

Lượt sau kéo lại rồi `git diff` — thấy đổi chỗ nào thì **chỉ sửa TC bị ảnh hưởng** (`K-06`), không
sinh lại toàn bộ. Đổi mà chưa rõ có chủ đích không thì ghi `pending/` rồi hỏi, đừng đoán (`K-01`).

Token để ở `.env` (`FIGMA_TOKEN`, xem `.env.example`) — `D-04`.

---

## Thêm thứ mới vào đây khi nào

Khi nó thoả **cả hai**:

1. **Từ 2 dự án trở lên dùng được** — một dự án dùng thì để trong `projects/<X>/automation/`
2. **Không chứa gì riêng của một dự án** — không URL, không tài khoản, không selector của một hệ

Chưa đủ hai điều đó mà đã đưa lên đây thì `shared/` biến thành thùng chứa tạp, và người sau không
dám sửa vì không biết ai đang dùng.
