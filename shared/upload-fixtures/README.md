# Bộ test data dùng chung — chức năng Upload file

Dùng cho **cả ba dự án** (`Portal/`, `Lumina/`, `MTTQ/`). Data không commit — sinh lại bằng script.

```bash
cd shared/upload-fixtures
node gen-upload-testdata.js        # sinh vào data/ (117 file · 273 MB) + ghi TEST_DATA_MANIFEST.csv
node verify-upload-testdata.js     # tự kiểm 10 nhóm, exit 1 nếu có FAIL
```

| Cờ | Tác dụng |
|---|---|
| `--nhe` | Bỏ 2 file thang 50MB/100MB → **115 file · 123 MB**. Bộ biên `MAX±1B` vẫn giữ nguyên |
| `--mb-base=1000000` | Sinh lại mốc biên theo MB thập phân (xem `Q-UPLOAD-02`) |
| `--out=<thư mục>` | (gen) Đổi thư mục đích. Manifest được ghi cạnh thư mục đó, không ghi đè bộ chính |
| `--chi-tiet` | (verify) In cả dòng PASS |
| `--out=<thư mục>` | (verify) Kiểm bộ nằm ở thư mục khác — đọc manifest cạnh thư mục đó |

---

## 1. Rule upload — tìm được gì, chưa biết gì

Mọi mốc `MAX` nằm trong **`limits.json`**, kèm nguồn trích dẫn. Script đọc từ đó, không hardcode.
**Chốt được câu hỏi nào thì sửa `limits.json` rồi chạy lại gen** — data biên tự dịch theo.

### Đã có nguồn

| Rule | Giá trị | Nguồn |
|---|---|---|
| Tổng dung lượng / lần gửi (MTTQ công khai) | **20 MB** = 20.971.520 B | chữ trên form UAT `/gui-phan-anh`, trích ở `MTTQ/testcase/CASE-LIST-pub-int-rpt.md:501` |
| Dung lượng / file ảnh (MTTQ nội bộ) | **5 MB** = 5.242.880 B, JPG/PNG | `MTTQ/docs/TEST_CHECKLIST_V4.md:53` |
| Backend có whitelist loại file | có | `MTTQ/docs/_converted/HS-07_API.txt` — `POST /files/upload` "kiểm quyền và whitelist" |
| `.jpg`, `.pdf` được nhận | **kỳ vọng thiết kế, chưa phải quan sát** | `PUB-04.1`, `PUB-04.6` — nhóm PUB-04 **chưa từng chạy**, không có file kết quả nào trong kho nhắc tới nó |
| `.txt` bị từ chối (luồng RPT) | quan sát thật | `MTTQ/phanquyen/ket-qua/RESULT-RPT.md:12` |
| `.exe` phải bị chặn | yêu cầu bảo mật | `PUB-04.2` |
| Phải kiểm theo magic bytes, không theo đuôi/Content-Type | yêu cầu bảo mật | `PUB-04.3` |
| Tên file phải được làm sạch, không thoát thư mục | yêu cầu bảo mật | `PUB-04.10` |

### UNKNOWN — chưa chốt, tuyệt đối không tự chọn ngưỡng

`Q-UPLOAD-01` whitelist đuôi/MIME thật · `Q-UPLOAD-02` "20MB" là 1024-base hay 1000-base ·
`Q-UPLOAD-03` giới hạn từng file của form công khai · `Q-UPLOAD-04` số file tối đa mỗi lần ·
`Q-UPLOAD-05` "JPG/PNG ≤5MB" là whitelist đủ hay chỉ ví dụ · `Q-UPLOAD-06` giới hạn Lumina ingest
(Q2 cũ — **50MB chỉ là giả định, `PROMPT-full-suite.md:749` ghi rõ chưa chốt**) ·
`Q-UPLOAD-07` `.txt` bị chặn ở đâu · `Q-UPLOAD-08` độ dài tên file tối đa · `Q-UPLOAD-09` xử lý file
trùng · `Q-UPLOAD-10` escape công thức khi xuất Excel · `Q-UPLOAD-11` tắt external entity (XXE).

Nội dung đầy đủ ở `limits.json > cauHoiMo`. Case chạm vào các mục này → ghi **BLOCKED** + đưa câu hỏi
vào sổ, **không** kết luận PASS/FAIL. Trong manifest, 32/117 dòng đang mang `Expected_Result = UNKNOWN`
đúng vì lý do này.

> **`Q-UPLOAD-02` ảnh hưởng trực tiếp tới mốc biên.** Bộ hiện tại dựng theo 1 MB = 1.048.576 B.
> Nếu server tính 1 MB = 1.000.000 B thì `boundary_pdf_TOTAL20MB_MAX.pdf` đã vượt ngưỡng thật —
> sinh lại bằng `--mb-base=1000000`.

---

## 2. Cấu trúc

```
shared/upload-fixtures/
├── limits.json                  ← registry rule + câu hỏi mở (nguồn duy nhất của mọi mốc MAX)
├── gen-upload-testdata.js       ← sinh data (chỉ dùng module sẵn của Node, không cài thêm gì)
├── verify-upload-testdata.js    ← tự kiểm 10 nhóm
├── TEST_DATA_MANIFEST.csv       ← 117 dòng, UTF-8 BOM (mở trực tiếp bằng Excel)
└── data/                        ← KHÔNG commit, sinh lại bằng script
    └── _LIMITS-DA-DUNG.json  ← mốc THỰC TẾ đã dùng lúc sinh; verify đọc file này, không đọc limits.json
```

| Thư mục | File | Dung lượng | Nội dung |
|---|---:|---:|---|
| `valid/` | 17 | 17.859 MB | PDF thang 1KB→10MB · PDF 2 trang có chữ (UP-VAL-17) · JPG/JPEG/PNG · DOCX/XLSX/PPTX · DOC/XLS/PPT · TXT · CSV |
| `invalid/` | 8 | 0.025 MB | EXE · DLL · BAT · CMD · PS1 · HTML · JS · PHP |
| `boundary/` | 9 | 230.000 MB | **MAX−1B / MAX / MAX+1B** cho cả hai ngưỡng thật, + 50MB/100MB vượt mọi ngưỡng |
| `empty/` | 6 | 0 B | 0 byte với 6 đuôi khác nhau |
| `corrupted/` | 8 | 0.021 MB | 1B · chỉ header · cắt 50% · toàn NULL · JPEG mất EOI · PNG sai CRC · DOCX mất central directory · XLSX byte ngẫu nhiên |
| `mime-mismatch/` | 7 | 0.024 MB | nội dung ≠ đuôi, và nội dung ≠ Content-Type client khai |
| `filename-edge/` | 16 + 2 JSON | 0.762 MB | Việt · Trung · Nhật · Hàn · emoji · khoảng trắng · ký tự đặc biệt · nhiều dấu chấm · HOA/thường · dài 100/200/255 + 2 file JSON tên bơm vào request |
| `duplicate/` | 5 | 0.156 MB | cùng tên+cùng nội dung · cùng tên+khác nội dung · khác tên+cùng nội dung |
| `multiple-upload/` | 26 | 24.172 MB | lô trộn hợp lệ/không · 3×8MB vượt tổng 20MB · 20 file dò giới hạn số lượng |
| `security/` | 8 | 0.028 MB | đuôi kép 2 chiều · SVG/HTML có script · polyglot JPEG · CSV formula injection · XXE DOCX · PDF OpenAction JS |
| `archive/` | 8 | 0.006 MB | zip sạch · zip chứa exe · zip chứa đuôi kép · zip-slip · zip lồng 2 cấp · zip rỗng · RAR/7z giả |
| **Tổng** | **118** | **273.0 MB** | 27 đuôi phân biệt hoa/thường (24 nếu gộp `.PDF`≡`.pdf`) |

Thang dung lượng phủ đủ 10 mức yêu cầu: `0B · 1B · 1KB · 100KB · 1MB · 5MB · 10MB · 20MB · 50MB · 100MB`
(1B nằm ở `corrupted/corrupt_pdf_1B.pdf` — 1 byte không thể là file hợp lệ của bất kỳ định dạng nào;
0B nằm ở `empty/`).

---

## 3. Manifest

`TEST_DATA_MANIFEST.csv` — 13 cột, gồm đủ 8 cột yêu cầu (`Test_ID`, `File_Name`, `Extension`,
`MIME_Type`, `Actual_Size_Bytes`, `Expected_Result`, `Test_Category`, `Test_Purpose`) và 5 cột thêm:

| Cột thêm | Ý nghĩa |
|---|---|
| `Profile` | Ngưỡng của luồng nào áp cho dòng này (`mttq-public` / `mttq-internal-image` / mọi profile) |
| `Relative_Path` | Đường dẫn trong `data/` — dùng trực tiếp trong script |
| `MIME_Khai_Bao_De_Nghi` | Content-Type **nên khai lúc gửi request**. Khác `MIME_Type` = case cố ý lệch |
| `Muc_Hop_Le` | `mo-duoc` (đã xác minh giải mã được) · `container-ok` (container hợp lệ, app có thể vẫn từ chối) · `magic-only` (chỉ đúng magic bytes) · `co-y-lam-hong` |
| `Rule_Source` | Nguồn của kỳ vọng, hoặc `UNKNOWN (Q-UPLOAD-xx)` |

`Actual_Size_Bytes` là **dung lượng đọc lại từ đĩa sau khi ghi**, không phải số dự kiến.

### Từ vựng `Expected_Result`

| Giá trị | Nghĩa | Số dòng |
|---|---|---:|
| `ACCEPT` | Phải nhận | 35 |
| `REJECT` | Phải chặn | 28 |
| `NO-5XX` | Chặn hay nhận đều được, nhưng **không 5xx, không lộ stacktrace** (2 nhánh hợp lệ như `PUB-04.8`) | 20 |
| `SANITIZE` | Nhận nhưng phải làm sạch (tên file, công thức CSV) | 1 |
| `NO-SNIFF` | Nhận, nhưng phải phục vụ kèm `X-Content-Type-Options: nosniff` | 1 |
| `UNKNOWN` | Chưa có rule → **BLOCKED** + ghi câu hỏi | 32 |

---

## 4. Tên file không thể ghi ra đĩa

Hai nhóm tên **cố tình không tạo thành file thật**:

| File | Vì sao |
|---|---|
| `filename-edge/TEN-PATH-TRAVERSAL.json` | Tạo file tên `../test.pdf` sẽ ghi ra **ngoài** thư mục dataset. 10 tên: `../`, `..\`, `....//`, `%2e%2e%2f`, encode 2 lần, đường dẫn tuyệt đối Windows/Unix, null byte, CRLF injection |
| `filename-edge/TEN-QUA-DAI.json` | NTFS giới hạn 255 ký tự / thành phần đường dẫn → 256/300/512/1024 ký tự không tạo được |

Cách dùng: lấy nội dung `filenameedge_payload_cho_ten_bom_vao.pdf` rồi **đặt tên lúc dựng multipart**,
đúng như `rawSubmit()` đang làm ở `MTTQ/qa/playwright-pub/tests/helpers.ts:483` và `PUB-04.10`.

---

## 5. An toàn — trong bộ có gì, cố tình KHÔNG có gì

**Không có malware.** Cụ thể:

- `.exe` / `.dll`: chỉ có header `MZ` + `PE\0\0` rồi tới chuỗi ghi rõ *"KHONG phai file thuc thi that"*.
  Không code máy, không import table, **không chạy được**. Verifier chặn mọi file `MZ` lớn hơn 64KB
  hoặc thiếu chuỗi cảnh báo.
- `.bat` / `.cmd` / `.ps1` / `.js` / `.php`: chỉ in một dòng chữ.
- `.html` / `.svg`: đặt `window.__QA_AUTOTEST_XSS__=1` — cùng payload vô hại đã dùng ở `PUB-04.4`.
- `.csv` formula injection: chuỗi hình dạng DDE là **văn bản tĩnh**, CSV không tự chạy được.
- XXE: entity trỏ `http://127.0.0.1:1` (cổng chết) → **không có callout ra ngoài**.
- `.doc/.xls/.ppt/.rar/.7z`: chỉ magic bytes.

**Cố tình không tạo:** EICAR · zip bomb / nén lồng nhiều cấp (DoS) · reverse shell · PE chạy được ·
payload gọi ra host ngoài · dữ liệu cá nhân thật.

Verifier kiểm điều này ở nhóm `10-an-toan`: quét chữ ký EICAR, 19 mẫu lệnh nguy hiểm
(`Invoke-Expression`, `system(`, `certutil -urlcache`, `vssadmin`…), mọi URL phải thuộc allowlist
(`127.0.0.1`, `localhost`, namespace XML), tỉ lệ nén zip < 500× (zip hợp lệ cao nhất đo được: 64×; zip bomb thật ở mức hàng nghìn lần trở lên), độ sâu archive ≤ 1 cấp lồng.

---

## 6. Verifier kiểm những gì

| Nhóm | Nội dung |
|---|---|
| `1-ton-tai` | 117 file tồn tại, dung lượng trên đĩa **khớp từng byte** với manifest |
| `2-magic` | Magic bytes đúng loại nội dung. Ảnh khai `mo-duoc` phải có **SOF0+SOS** (JPEG) / **IHDR+IDAT+IEND** (PNG) — không chỉ 2 byte đầu |
| `3-hong-that` | 8 file `corrupted/` phải hỏng **đúng ý đồ** (CRC IHDR tính lại phải sai, zip phải mất central directory, JPEG phải mất EOI…) và 6 file `empty/` phải đúng 0 byte |
| `4-lech-mime` | Case lệch MIME phải lệch thật (nội dung ≠ đuôi, hoặc lời khai ≠ nội dung). Riêng đuôi OOXML còn phải **thiếu `[Content_Types].xml`** — vì zip thường cũng có magic `PK`, chỉ soi 2 byte đầu thì check PASS vì lý do sai |
| `5-bien` | 7 mốc biên đúng chính xác `MAX−1`/`MAX`/`MAX+1` theo `data/_LIMITS-DA-DUNG.json` (mốc đã dùng lúc sinh), nên bộ sinh bằng `--mb-base` khác vẫn verify đúng |
| `6-thang-dung-luong` | Đủ 10 mức dung lượng — ở chế độ `--nhe` thì bỏ 2 mức trên cùng có chủ ý |
| `7-ten-file` | Tên dài đúng 100/200/255 ký tự · có dấu tiếng Việt và ở dạng **NFC** · có Trung/Nhật/Hàn · 2 file JSON tên bơm |
| `8-duplicate` | Đối chiếu SHA-256: cặp phải trùng thì trùng, cặp phải khác thì khác |
| `9-manifest` | Đủ cột · `Test_ID` không trùng · `Expected_Result` trong từ vựng · mọi dòng có `Test_Purpose`+`Rule_Source` · **dòng nào `Rule_Source` là UNKNOWN thì không được kết luận ACCEPT/REJECT** · số file trên đĩa = số dòng manifest |
| `10-an-toan` | Như mục 5 |

**Verifier đã được thử ngược (control).** Cố tình phá 4 chỗ trên một bản sao — cắt 1 byte của file biên, thay JPG hợp lệ bằng vỏ JPG không có SOF0/SOS, xoá một file, nhét chữ ký EICAR — verifier bắt đủ cả 4 và trả exit code 1. Bản sạch cùng lúc đó PASS và trả exit 0. Không có check nào luôn-đúng.

Kiểm chéo đã làm ngoài verifier (độc lập với Node): `System.IO.Compression` mở được DOCX/XLSX/PPTX/ZIP;
`System.Drawing` giải mã 16/20 file ảnh ra ảnh thật — 4 file không giải mã được đúng là 4 file cố ý
(2 file 0 byte, 2 file lệch MIME).

---

## 7. Hạn chế phải biết trước khi dùng

1. **`.doc` / `.xls` / `.ppt` chỉ có magic bytes OLE2** (`D0CF11E0A1B11AE1`), Office **không mở được**.
   Đủ để test whitelist theo đuôi/MIME; **không** dùng cho case "mở file xem nội dung".
   Cần file Office thật → xuất tay từ Word/Excel rồi để cạnh, ghi thêm dòng vào manifest.
2. **DOCX/XLSX/PPTX là container OOXML hợp lệ** (đã mở được bằng `System.IO.Compression`) nhưng
   **chưa xác minh bằng Microsoft Office** trên máy này → gắn `container-ok`, không phải `mo-duoc`.
3. **PDF là PDF tối giản, không có bảng xref**. Trình đọc dễ tính mở được; bộ validate PDF nghiêm có
   thể từ chối. Cần PDF nhiều trang, có text layer thật → dùng bộ có sẵn ở
   `Lumina/qa/ocr-testdata/` (bộ đó dựng bằng `pdf-lib`).
4. **JPEG là ảnh 8×8 grayscale**, PNG là 1×1 — hợp lệ và giải mã được, nhưng không có nội dung ảnh
   thật. Case cần OCR/đọc chữ trong ảnh → dùng corpus của `Lumina/qa/ocr-testdata/`.
5. `boundary/` chiếm 230/273 MB, trong đó riêng 2 file 50MB+100MB là 157 MB. Cần bộ gọn thì chạy
   `--nhe` (123 MB, vẫn đủ mốc biên). `TEST_DATA_MANIFEST.csv` được ghi cạnh thư mục `--out`, nên
   chạy `--out` sang chỗ khác không ghi đè manifest của bộ chính.
6. Mốc biên **chỉ có cho 2 ngưỡng đã chốt**. Lumina chưa có `MAX` nào vì `Q-UPLOAD-06` còn treo —
   không sinh file `MAX` giả cho Lumina. Chốt xong thì điền vào `limits.json` rồi chạy lại.

---

## 8. Lỗi đã phát hiện khi dựng bộ này

`buildJpeg()` ở `MTTQ/qa/playwright-pub/tests/gen-files.js:21` sinh file chỉ gồm
`SOI + APP0 + COM + EOI` — **không có SOF0/DHT/SOS nên không phải ảnh giải mã được**, dù comment ở
dòng 20 ghi *"JPEG tối giản thật … mở được bằng trình xem ảnh"*. Đã xác minh:
`System.Drawing` từ chối file do generator đó sinh ra.

Ảnh hưởng: các case `PUB-04.1 / 04.6 / 04.7 / 04.5` đang upload thứ **không phải ảnh**. Nếu server
kiểm ảnh sâu hơn magic bytes (decode, đọc kích thước, tạo thumbnail) thì `PUB-04.1` sẽ FAIL vì lý do
sai — data hỏng, không phải hệ thống lỗi. `buildJpeg()` trong bộ này dựng JPEG baseline đầy đủ nên
dùng được thay thế.

Chưa sửa `gen-files.js` — nằm ngoài phạm vi việc này, cần QA quyết (luật #6 của `AGENTS.md`).
