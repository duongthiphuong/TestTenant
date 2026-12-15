# `shared/` — dùng chung cho mọi dự án

Thứ ở đây **dùng được cho nhiều dự án**, nên nó nằm một chỗ duy nhất và **không được copy vào từng
dự án** (`D-03`). Bản sao sẽ trôi khỏi nhau, rồi hai dự án chạy trên hai phiên bản khác nhau mà
tưởng là giống — kiểu lệch không lộ ra ở log.

| Thư mục | Chứa gì | Ai dùng |
|---|---|---|
| [`measurement-integrity/`](measurement-integrity/) | Kiểm **toàn vẹn phép đo** — `E-01`, `E-02` | mọi runner |
| [`upload-fixtures/`](upload-fixtures/) | Bộ file test **upload** — hợp lệ, hỏng, biên, độc hại | test upload của mọi dự án |
| [`seed-documents/`](seed-documents/) | Tài liệu **seed nghiệp vụ hành chính** (giấy mời, tờ trình, kết luận…) — không stub | seed / demo / tạo biểu mẫu |
| [`workbook-mau/`](workbook-mau/) | Mẫu Excel TC nội bộ + Viettel, script `ghi-sheet` / `tao-workbook-mau` | gen-testcase, runner ghi sheet |
| [`figma/`](figma/) | **Tool** kéo design (`keo-design.js`, `selftest.js`) — không chứa snapshot | dự án nào có design Figma |
| [`xuat-cau-hoi/`](xuat-cau-hoi/) | Xuất sổ câu hỏi ra DOCX | mọi dự án |

**Không để ở đây:** fixture / snapshot chỉ một dự án dùng. Ví dụ đã chuyển:

| Cũ (sai chỗ) | Nay |
|---|---|
| `shared/mttq-phoi-hop/` | `projects/MTTQ/testdata/phoi-hop/` |
| `shared/lumina-performance/` | `projects/Lumina/automation/k6/fixtures/` |
| `shared/figma/thiet-ke-cong-viec/` | `docs/figma/thiet-ke-cong-viec/` (raw đa dự án; trích trang vẫn trong từng `projects/…/docs/figma/`) |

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

## `workbook-mau/` — mẫu workbook TC

| File | Việc |
|---|---|
| `testcase_MAU.xlsx` | Mẫu format nội bộ kho — copy thành `projects/<DuAn>/testcases/testcase_<DuAn>.xlsx` |
| `tao-workbook-mau.mjs` | Sinh lại mẫu |
| `ghi-sheet.mjs` | Ghi kết quả / sửa sheet từ runner |
| `viettel/` | Format Viettel — **chỉ** khi khách yêu cầu |
| `google-apps-script/` | Script đồng bộ Sheet (khi dùng) |

```bash
node shared/workbook-mau/tao-workbook-mau.mjs
```

---

## `figma/` — tool kéo design (không chứa snapshot)

Chụp design thành file nằm trong repo. **`--out=`** phải trỏ `projects/<DuAn>/docs/figma` (một dự án)
hoặc `docs/figma/<ten>` (file Figma gộp nhiều sản phẩm). Không ghi snapshot vào `shared/figma/`.

```bash
node shared/figma/selftest.js                       # kiểm dụng cụ đo — offline, không cần token
node shared/figma/keo-design.js --kiem              # kiểm token
node shared/figma/keo-design.js \
  --url="https://www.figma.com/design/<key>/<ten>" \
  --out=projects/<DuAn>/docs/figma
```

Chi tiết: [`figma/README.md`](figma/README.md). Token: `.env` → `FIGMA_TOKEN` (`D-04`).

---

## `xuat-cau-hoi/` — xuất sổ câu hỏi

```bash
node shared/xuat-cau-hoi/xuat-docx.js   # xem --help / README cạnh script nếu có
```

---

## Thêm thứ mới vào đây khi nào

Khi nó thoả **cả hai**:

1. **Từ 2 dự án trở lên dùng được** — một dự án dùng thì để trong `projects/<X>/`
2. **Không chứa gì riêng của một dự án** — không URL, không tài khoản, không selector của một hệ

Chưa đủ hai điều đó mà đã đưa lên đây thì `shared/` biến thành thùng chứa tạp, và người sau không
dám sửa vì không biết ai đang dùng.
