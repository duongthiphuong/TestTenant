# Bộ dữ liệu kiểm thử bóc tách văn bản — Lumina

100 văn bản test (5 dạng × 20) kèm **ground truth chính xác tuyệt đối**, dùng để trả lời câu hỏi:
*hệ thống đọc tài liệu lên có đúng với văn bản ban đầu không, và sai ở đâu?*

## Chạy batch OCR theo nhóm (giữ lại để check manual)

Xem prompt: `../../prompts/full-suite/PROMPT-ocr-cao-anh.md`

```bash
node run-ocr-batch-compare.js --per-group=5
node run-ocr-batch-compare.js --only=anh,bang
```

- Mỗi nhóm = **1** dataset `QA-AUTOTEST-OCR-KEEP-<slug>` + **1** trợ lý `QA-AUTOTEST-OCR-auto-<slug>`
- Evidence = screenshot UI màn **Kết quả khối** (`evidence-ocr-ui/`), **scroll hết panel** (không chỉ phần trên). **Cấm** HTML compare / `file://`
- **Không xóa** KEEP/auto sau khi chạy (QA/dev check tay)
- Case test thường khác: dọn bằng `DELETE /api/v1/datasets` body `{ids:[...]}` — xem prompt
- Script dọn QA thường: `node cleanup-qa-testdata.js` (tự bỏ qua KEEP/auto và AB)

## Bước A/B — cùng dữ liệu, hai bộ khác tên, hỏi y hệt nhau

Xem prompt: `../../prompts/full-suite/PROMPT-ab-doi-chieu.md`

```bash
node ab-selftest.js                      # BẮT BUỘC chạy trước — kiểm chứng công cụ chấm
node run-ab-consistency.js --dry-run     # xem trước ngân hàng câu hỏi, KHÔNG đụng hệ thống
node run-ab-consistency.js               # chạy thật
```

Nạp **cùng 15 tài liệu** vào hai bộ độc lập (`QA-AUTOTEST-AB-A` / `-B`), tạo hai trợ lý cấu hình
giống hệt nhau, hỏi **cùng một bộ câu hỏi sinh từ ground truth**, rồi đo hai thứ:

- **độ chính xác** từng trợ lý so với đáp án gốc,
- **tỉ lệ khớp dữ kiện giữa A và B** — cùng nguồn dữ liệu thì không thể ra hai đáp án.

Phần trên của README chấm **hệ thống đọc tài liệu có đúng không**; bước A/B chấm **trợ lý trả lời
có đúng và có tái lập được không**. Khác câu hỏi, khác công cụ chấm, không thay thế nhau.

## Vì sao phải sinh bằng code thay vì đi thu thập tài liệu thật

Muốn chấm được "đúng hay sai" thì phải có **đáp án gốc**. Nếu lấy tài liệu thật rồi gõ tay lại
nội dung để đối chiếu, chính bản gõ tay đó đã có sai sót — ta không còn biết lỗi thuộc về hệ thống
hay thuộc về người gõ.

Ở đây nội dung được sinh ra **trước** dưới dạng dữ liệu có cấu trúc, sau đó mới render thành
ảnh/PDF. Ground truth vì vậy đúng theo cách xây dựng, không phụ thuộc vào ai cả. Nhờ đó chấm
CER/WER tự động được cho cả 100 văn bản thay vì đọc thủ công.

## Cài đặt

```bash
cd Lumina/qa/ocr-testdata
npm install                  # chỉ cần playwright-core, không tải browser
node generate.js             # sinh toàn bộ 100 văn bản vào out/
```

Bộ sinh dùng Chrome đã cài sẵn trên máy. Nếu Chrome ở đường dẫn khác:

```bash
CHROME_PATH="D:/path/to/chrome.exe" node generate.js
```

Sinh lại chỉ một nhóm: `node generate.js --only=04`

Kết quả cố định theo seed — chạy lại luôn cho ra đúng bộ văn bản đó.

## 5 dạng văn bản

| Thư mục | Mã | Số VB | Định dạng | Nội dung |
|---|---|---|---|---|
| `out/01-anh/` | IMG | 20 | JPG | Ảnh chụp/scan, **không có lớp text** — buộc chạy OCR |
| `out/02-bang/` | TBL | 20 | 5 PDF + 15 PNG | Bảng biểu: lưới thường, kẻ sọc, không viền, header 2 tầng có ô gộp |
| `out/03-in/` | PRT | 20 | PDF | PDF sạch **có lớp text thật** — chuẩn đối chiếu |
| `out/04-mo/` | BLR | 20 | JPG | Nhoè, tương phản thấp, nhiễu hạt, chữ hằn mặt sau, nghiêng |
| `out/05-viettay/` | HWR | 20 | PNG | Chữ viết tay trên giấy kẻ ngang, 13 phông chữ viết |

Nội dung là văn bản hành chính/giáo dục tiếng Việt thật sự: thông báo, quyết định, biên bản họp,
công văn, đơn xin phép, phiếu thu, báo cáo, danh sách học sinh, bảng điểm, thời khoá biểu.

### Độ khó tăng dần trong từng nhóm

STT 01 dễ nhất → STT 20 khó nhất. Đây là **kỹ thuật phân tích giá trị biên áp dụng vào chất
lượng ảnh**: thay vì chỉ biết "OCR đúng hay sai", ta tìm được **ngưỡng gãy** — đến văn bản thứ mấy
thì độ chính xác tụt xuống dưới mức dùng được.

Ví dụ nhóm mờ: độ nhoè từ 0,2px → 3,6px; tương phản 100% → 34%; độ phân giải 2,6× → 1,0×.
Kết luận có giá trị hơn hẳn: *"OCR ổn định đến BLR-11, từ BLR-13 trở đi CER vượt 30%"*.

Vì mục đích là tìm ngưỡng nên **vài văn bản cuối mỗi nhóm được thiết kế để hệ thống trượt**.
Đó là chủ ý, không phải lỗi dữ liệu — không có mẫu vượt ngưỡng thì không xác định được trần năng lực.

## Ground truth đi kèm

Mỗi văn bản có một file `.json` cùng tên:

```jsonc
{
  "id": "IMG-01",
  "docType": "THONGBAO",
  "difficulty": 1,
  "render": { "deviceScaleFactor": 3, "jpegQuality": 95, "degrade": { "rotate": 0 } },
  "groundTruth": {
    "plainText": "…toàn văn theo đúng thứ tự đọc…",
    "lines": ["…"],
    "table": { "headers": [...], "rows": [[...]], "cellCount": 112 },
    "keyFacts": [ { "label": "Số hiệu văn bản", "value": "124/TB-NT" } ]
  }
}
```

`out/manifest.json` là chỉ mục của cả 100 văn bản.

## Quy trình kiểm thử

1. Tải các file trong `out/` lên Lumina, chờ trạng thái **Sẵn sàng**.
2. Lấy văn bản hệ thống bóc tách được (qua Công cụ kiểm thử tra cứu hoặc API), lưu thành
   `extracted/<ID>.txt` — ví dụ `extracted/IMG-01.txt`.
3. Chấm điểm:

```bash
node verify.js                        # in báo cáo ra màn hình
node verify.js --md=bao-cao.md        # xuất thêm báo cáo Markdown
node verify.js --only=HWR             # chỉ chấm một nhóm
```

Chấm được bao nhiêu file thì báo cáo bấy nhiêu — không cần đủ 100 file mới chạy được.

## Các chỉ số và cách đọc

| Chỉ số | Ý nghĩa |
|---|---|
| **CER** | Tỉ lệ lỗi ký tự (Levenshtein ÷ độ dài gốc). Thấp là tốt. |
| **WER** | Tỉ lệ lỗi từ. |
| **CER không dấu** | CER sau khi bỏ dấu tiếng Việt ở **cả hai** phía. |
| **Mất dấu** | `CER − CER không dấu`. Số này lớn nghĩa là máy đọc **đúng chữ cái nhưng đánh rơi dấu**. |
| **Sự kiện then chốt** | Tỉ lệ chuỗi bắt buộc (số hiệu, số tiền, ngày, tên người ký) xuất hiện nguyên vẹn. |
| **Ô bảng** | Tỉ lệ giá trị ô của bảng tìm thấy được trong kết quả. |

**Chỉ số "mất dấu" là phần đáng giá nhất với sản phẩm tiếng Việt.** Một hệ thống có CER 19% nghe
như hỏng nặng, nhưng nếu CER không dấu bằng 0 thì thực chất nó đọc đúng toàn bộ chữ cái và chỉ
rơi dấu — nguyên nhân khác hẳn, cách sửa khác hẳn, và phải log thành bug riêng.

### Ngưỡng đánh giá

| | Xuất sắc | Đạt | Tạm được | Không đạt |
|---|---|---|---|---|
| Các nhóm khác | CER ≤ 1% | ≤ 5% | ≤ 15% | > 15% |
| Viết tay (HWR) | CER ≤ 5% | ≤ 15% | ≤ 30% | > 30% |

Viết tay được nới ngưỡng vì bài toán khó hơn hẳn về bản chất.

## Đọc kết quả theo nhóm

- **PRT (in) phải đạt gần 100%.** Đây là PDF có lớp text thật, hệ thống chỉ cần đọc ra chứ không
  phải nhận dạng. Nếu nhóm này đã sai thì lỗi nằm ở **bộ bóc tách**, không phải OCR — sửa chỗ này
  trước, vì nó ảnh hưởng tới mọi nhóm còn lại.
- **TBL kém trong khi PRT tốt** → vấn đề ở bóc tách cấu trúc bảng, không phải nhận dạng chữ.
  Xem cụ thể các ô nào bị thiếu trong phần "Ô bảng không tìm thấy".
- **IMG kém trong khi PRT tốt** → vấn đề ở tầng OCR.
- **HWR** tham khảo là chính, xem mục Giới hạn bên dưới.

Xác minh PDF nhóm PRT thật sự có lớp text (nên chạy sau mỗi lần sinh lại):

```bash
node check-pdf-textlayer.js
```

## Giới hạn cần nói rõ

**Chữ viết tay là chữ dựng từ phông, không phải chữ tay người thật.** Đã dùng 13 phông chữ viết
kèm rung lệch từng dòng, nhưng chữ dựng từ phông vẫn đều hơn chữ tay thật rất nhiều: nét không
biến đổi theo lực tay, không dính chữ, không tẩy xoá, không viết chồng dòng. **Kết quả ở nhóm HWR
sẽ lạc quan hơn thực tế.**

Nếu cần kết luận chắc chắn về năng lực đọc chữ viết tay, phải bổ sung mẫu thật:

1. Nhờ 5–10 người viết tay lại nội dung của `HWR-01` … `HWR-20` (nội dung có sẵn trong file
   `.json` tương ứng), chụp hoặc scan lại.
2. Đặt ảnh thật vào `out/05-viettay-that/` và **giữ nguyên file `.json` ground truth** — nội dung
   đã khớp sẵn, không cần gõ lại gì.
3. Chấm bình thường bằng `verify.js`.

Cách này tận dụng luôn ground truth có sẵn, người viết chỉ việc chép lại.

Ngoài ra, các phông **Ink Free, Rage Italic, Harlow Solid Italic** đã bị loại khỏi danh sách vì
thiếu glyph tiếng Việt — dùng chúng thì các ký tự có dấu sẽ tự rơi về Times New Roman, tạo ra ảnh
"viết tay" lẫn chữ in và làm hỏng dữ liệu test. Nếu bổ sung phông mới, phải kiểm tra glyph trước.

## 6 nhóm dữ liệu bổ sung (kiểm thử cấu trúc định dạng, không phải OCR)

Ngoài 100 văn bản OCR ảnh/PDF ở trên, `generate-extra.js` sinh thêm **60 file** (10 file × 6 nhóm)
để kiểm thử khả năng đọc **cấu trúc định dạng file** — DOCX/XLSX/PDF thật, không qua ảnh, không
chấm CER/WER. Ground truth của nhóm này mô tả đúng cấu trúc đã sinh (heading outline, số sheet,
danh sách field, số trang...) để đối chiếu thủ công với những gì hệ thống bóc tách được.

```bash
node generate-extra.js             # sinh toàn bộ 6 nhóm (60 file)
node generate-extra.js --only=10   # chỉ sinh 1 nhóm (mã thư mục 06-11)
```

| Thư mục | Mã | Định dạng | Nội dung |
|---|---|---|---|
| `out/06-docx-heading/` | DOCX | .docx | Heading phân cấp H1-H4, 1 file có Mục lục (TOC field) |
| `out/07-excel-sheet/` | XLS | .xlsx | 2-8 sheet/file: bảng dữ liệu, công thức SUM/tham chiếu chéo sheet, ô gộp, sheet 32 cột, sheet gần trống, freeze pane + cột ẩn, dữ liệu tiếng Việt có dấu |
| `out/08-nghintrang/` | BIG | 7 PDF + 2 DOCX + 1 XLSX | File 1000 trang: PDF 1000 trang (3 mức nội dung/trang), DOCX 999 lần ngắt trang cứng, XLSX 1000 dòng với ngắt trang in cứng |
| `out/09-acroform/` | FRM | .pdf | AcroForm thật: text field (rỗng/đã điền/nhiều dòng), checkbox, radio group, dropdown, list box nhiều chọn, nút bấm, form 2 trang, nhãn tiếng Việt có dấu |
| `out/10-macro-js/` | MAL | .docm/.xlsm/.xlsx/.pdf | Kiểm thử **phát hiện** macro/script — xem giới hạn quan trọng ngay dưới |
| `out/11-dangongu/` | LNG | .pdf | PDF có lớp text Unicode thật, 9 ngôn ngữ/script (Việt, Anh, Trung, Nhật, Hàn, Pháp, Nga, Ả Rập RTL, Thái) + 1 file trộn cả 9 |

Chỉ mục riêng cho 6 nhóm này: `out/manifest-extra.json` (không gộp vào `manifest.json` để không ảnh
hưởng `verify.js` — công cụ đó chỉ chấm CER/WER cho 5 nhóm OCR gốc).

### Giới hạn quan trọng của nhóm MAL (macro/JS)

**Các file trong `out/10-macro-js/` KHÔNG chứa mã thực thi độc hại thật.** Mục đích duy nhất là
tạo đúng **tín hiệu cấu trúc** mà một bộ quét bảo mật/ingestion cần nhận diện trước khi nội dung
có cơ hội chạy:

- `MAL-01`, `MAL-02` (.docm), `MAL-03`, `MAL-04` (.xlsm): container khai báo `macroEnabled` đúng
  chuẩn OOXML, có phần `vbaProject.bin` — nhưng phần này là **dữ liệu giả** (không phải VBA đã
  biên dịch). Mở bằng Word/Excel thật sẽ báo lỗi hỏng macro; đó không phải mục tiêu kiểm thử.
  `MAL-04` thêm defined name `Auto_Open` — tên macro tự chạy kinh điển mà nhiều bộ quét tìm.
- `MAL-05`: công thức Excel tham chiếu tới một workbook ngoài không tồn tại (mẫu "phone-home").
- `MAL-06`: một chuỗi **văn bản tĩnh** có hình dạng công thức DDE (`=cmd|...`) nhưng được lưu như
  text thường, không phải công thức sống — Excel không thực thi, chỉ hiển thị nguyên văn.
- `MAL-07`, `MAL-08`: PDF có hành động JavaScript thật hợp lệ (`/OpenAction` và `/AA` cấp field),
  nhưng nội dung JS chỉ là `app.alert(...)` — vô hại tuyệt đối, chỉ hiện popup.
- `MAL-09`, `MAL-10`: PDF có tệp đính kèm nhúng (`/EmbeddedFile`) — nội dung đính kèm là file
  `.txt` vô hại.

Nếu cần kiểm thử với macro VBA **thực sự biên dịch được** (ví dụ để xem AV/EDR có chặn hành vi
runtime hay không), phải tạo bằng Word/Excel thật rồi lưu lại — không nên sinh bằng code vì việc
tạo `vbaProject.bin` hợp lệ đòi hỏi định dạng nhị phân MS-OVBA phức tạp, ngoài phạm vi bộ sinh này.

## Kiểm chứng chính công cụ chấm

```bash
node selftest.js
```

23 phép kiểm tra, gồm bẫy quan trọng nhất: **chuỗi tổ hợp NFD**. Tiếng Việt có thể biểu diễn "ế"
bằng 1 code point (U+1EBF) hoặc 3 code point tổ hợp (e + ◌̂ + ◌́). Hai chuỗi hiển thị giống hệt
nhau nhưng khác hoàn toàn khi so sánh byte. Nếu không chuẩn hoá NFC, hệ thống bóc tách đúng 100%
vẫn bị chấm sai gần hết. `verify.js` đã xử lý, và `selftest.js` chứng minh điều đó.

## Cấu trúc thư mục

```
Lumina/qa/ocr-testdata/
├── corpus.js               nội dung tiếng Việt + ground truth
├── render.js               template HTML + các mức suy giảm chất lượng
├── generate.js             sinh 100 văn bản (5 nhóm OCR ảnh/PDF)
├── generate-extra.js       sinh 60 file (6 nhóm kiểm thử cấu trúc: DOCX, XLSX, PDF form/macro...)
├── verify.js               chấm CER/WER/mất dấu/ô bảng (chỉ áp dụng 5 nhóm OCR gốc)
├── selftest.js             kiểm chứng công cụ chấm
├── check-pdf-textlayer.js  xác minh PDF có lớp text thật
├── out/                    100 văn bản OCR + 60 file cấu trúc + manifest.json + manifest-extra.json
└── extracted/              nơi đặt kết quả bóc tách để chấm
```
