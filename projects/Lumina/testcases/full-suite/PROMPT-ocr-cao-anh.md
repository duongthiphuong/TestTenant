# Prompt — OCR cào ảnh / đối chiếu ground truth (Lumina)

Dùng khi chạy batch bóc tách từ `projects/Lumina/automation/ocr-testdata/out/`.
Runner 2 vòng: `projects/Lumina/automation/ocr-testdata/run-ocr-reload-rounds.js`.

**Tenant qctech (đã xác nhận 2026-08-18):** `https://lumina.qctechnology.vn`  
Sau login URL là `/` — **không có path `/portal`**. Gõ `/portal` hoặc `/portal/thu-muc` → `/404`.

---

## Phạm vi nhóm

Trong `out/` có **11 nhóm**. Đợt này chạy **9 nhóm** (01–05 đã xong; nối 06, 07, 09, 11). Không chạy 08 và 10.

| Chạy | Thư mục | Tên bộ dữ liệu / trợ lý (giữ lại) |
|---|---|---|
| ✅ | `01-anh` | `QA-AUTOTEST-OCR-KEEP-anh` / `QA-AUTOTEST-OCR-auto-anh` |
| ✅ | `02-bang` | `QA-AUTOTEST-OCR-KEEP-bang` / `QA-AUTOTEST-OCR-auto-bang` |
| ✅ | `03-in` | `QA-AUTOTEST-OCR-KEEP-in` / `QA-AUTOTEST-OCR-auto-in` |
| ✅ | `04-mo` | `QA-AUTOTEST-OCR-KEEP-mo` / `QA-AUTOTEST-OCR-auto-mo` |
| ✅ | `05-viettay` | `QA-AUTOTEST-OCR-KEEP-viettay` / `QA-AUTOTEST-OCR-auto-viettay` |
| ✅ | `06-docx-heading` | `QA-AUTOTEST-OCR-KEEP-docx` / `QA-AUTOTEST-OCR-auto-docx` |
| ✅ | `07-excel-sheet` | `QA-AUTOTEST-OCR-KEEP-excel` / `QA-AUTOTEST-OCR-auto-excel` |
| ❌ | `08-nghintrang` | **KHÔNG chạy** — nặng, rủi ro sập |
| ✅ | `09-acroform` | `QA-AUTOTEST-OCR-KEEP-acroform` / `QA-AUTOTEST-OCR-auto-acroform` |
| ❌ | `10-macro-js` | **KHÔNG chạy** — UI toast từ chối `.docm` |
| ✅ | `11-dangongu` | `QA-AUTOTEST-OCR-KEEP-dangongu` / `QA-AUTOTEST-OCR-auto-dangongu` |

Mỗi nhóm: **đúng 20 file** (`IMG-01`…`20`, `TBL-01`…`20`, …) trên server **và** trong `out/`. Không upload `21+`. Không upload trùng tên.

---

## Luồng từng file (đã ổn — bắt buộc làm đúng thứ tự)

1 Chrome, 1 nhóm một lúc. **Mỗi file làm xong 2 vòng rồi mới sang file kế.** Không chạy hết 20 file vòng 1 rồi mới reload.

```
Mở bộ QA-AUTOTEST-OCR-KEEP-<slug> (20 file, không upload trùng)
  với từng file 1 → 20:
    L1  mở màn chunks UI thật
        URL: https://lumina.qctechnology.vn/thu-muc/{datasetId}/tai-lieu/{docId}/chunks
        (không /portal, không F5 /portal/thu-muc)
        chờ panel có nội dung → scroll hết → chụp r1-ui-chunks.png → chấm khớp/CER
    Reload  về danh sách bộ /thu-muc/{datasetId}
        click «Xử lý lại tài liệu» trên ĐÚNG file đó (không xóa, không upload lại)
        XÁC NHẬN modal nếu có
        ĐỨNG Ở DANH SÁCH — chờ badge file đó hiện «Sẵn sàng» trên UI
        CẤM mở chunks khi API DONE sớm mà UI chưa «Sẵn sàng»
    L2  chỉ khi UI đã «Sẵn sàng»: mở lại URL chunks như L1
        chụp r2-ui-chunks.png → chấm khớp/CER → so Δ với L1
  xong 20 file → sang nhóm kế (06-docx → 07-excel → 09-acroform → 11-dangongu; không chạy 08/10)
```

**PASS L1/L2:** có ảnh UI màn chunks + text bóc được. Không PASS bằng API khi UI `/404` hoặc rỗng.

Kết quả gom **1 folder / 1 nhóm**:

```
reports/full-suite/ocr-reload/<runId>/
  README.md
  01-anh/
    BAO-CAO.md
    01-IMG-01/  r1-ui-chunks.png  r2-ui-chunks.png  r1-chunks.txt  r2-chunks.txt  SO-SANH.md
    02-IMG-02/  …
  02-bang/
```

Lệnh:

```bash
node run-ocr-reload-rounds.js --headed --per-group=20 --only=docx,excel,acroform,dangongu --continue-dir=20260818-112950
```

File đầu FAIL → DỪNG nhóm (không chạy nốt 19 file).

---

## HARD RULES — cleanup (quan trọng)

### A. Case test thường (AUTH/DS/ING/CHAT/SRCH/BOT/CITE/NFR — không phải batch cào ảnh)

1. Sau mỗi case **PHẢI dọn** mọi object `QA-AUTOTEST-*` case đó tạo (trừ SHARED được ghi rõ giữ).
2. **Xóa dataset đúng API** (đã xác nhận 2026-08-11):

```http
DELETE /api/v1/datasets
Content-Type: application/json
Authorization: <localStorage.Authorization — giá trị đã ký, KHÔNG thêm Bearer bừa bãi>

{ "ids": ["<datasetId>", "..."] }
```

Phản hồi đúng: `{ "code": 0, "data": { "success_count": N } }`.

**CẤM** coi `DELETE /api/v1/datasets/{id}` trả HTTP 200 là đã xóa — endpoint này thường trả `code:100` và **data vẫn còn trên hệ thống**.

3. Xóa Trợ lý AI / chat kèm theo nếu tên match QA:

```http
DELETE /api/v1/chats/{id}
```

4. Cuối batch: sweeper quét `QA-AUTOTEST` / `QA-SCRIPT` / `QA-Test` — **nhưng KHÔNG đụng** prefix `QA-AUTOTEST-OCR-KEEP-` và `QA-AUTOTEST-OCR-auto-`.

### B. Batch cào ảnh / OCR (`out/` theo nhóm) — **GIỮ LẠI** để check manual + đưa dev

1. **Mỗi nhóm = đúng 1 bộ dữ liệu + đúng 1 trợ lý AI.** Không tạo 1 dataset/1 trợ lý cho từng file.
2. Giữ **đúng 20** file/nhóm. Thừa (`21+`, bản `(1)`, trùng tên) → xóa document qua  
   `DELETE /api/v1/datasets/{id}/documents` body `{ "ids": [...] }` — không upload lại file đã có.
3. Với mỗi file: mở URL chunks như trên, **scroll hết** panel, chụp PNG. Chấm CER trên text UI. **CẤM** HTML compare / `file://`.
4. **KHÔNG xóa** bộ `QA-AUTOTEST-OCR-KEEP-*` và trợ lý `QA-AUTOTEST-OCR-auto-*` sau batch.
5. Tái sử dụng bộ KEEP nếu đã đúng 20 file không trùng. Không xóa cả bộ rồi upload lại khi chỉ cần dọn file thừa.

---

## CẤM (gây /404 hoặc L2 sai)

- `page.goto('/portal')`, `goto('/portal/thu-muc')`, `goto('.../portal/thu-muc/.../chunks')`
- Mở chunks L2 khi UI file chưa **Sẵn sàng** (API `DONE` sớm ≠ UI sẵn sàng)
- Upload trùng tên / xóa file rồi upload lại để «reload»
- Chạy song song nhiều Chrome / nhiều batch

---

## Evidence

- **Chỉ chụp UI Lumina thật** tại  
  `/thu-muc/{datasetId}/tai-lieu/{docId}/chunks`
- Phải thấy nội dung đã render (không thẻ `<tr>` `<td>` dạng text).
- **Scroll hết** panel nội bộ rồi mới chụp (`-p2` `-p3` nếu dài).
- **CẤM:** HTML compare, `file://`, `<pre>` hai cột GT/extracted.
- Folder: `reports/full-suite/ocr-reload/<runId>/<nhóm>/`.

---

## Liên quan

- Hard Rule cleanup chung của full suite: `PROMPT-full-suite.md` Hard Rule 6 (đã bổ sung ngoại lệ OCR-KEEP).
- Case nặng tải khác: `HEAVY-CASES-DEFERRED.md`.
- Script dọn QA thường: `projects/Lumina/automation/ocr-testdata/cleanup-qa-testdata.js` (phải **bỏ qua** `OCR-KEEP` / `OCR-auto` / `AB`).
- Dọn document thừa còn 20/nhóm: `projects/Lumina/automation/ocr-testdata/prune-ocr-docs-keep-20.js`.
- **Bước A/B**: `PROMPT-ab-doi-chieu.md` — cùng nguồn dữ liệu nạp vào **hai** bộ khác tên rồi hỏi y
  hệt nhau, đo độ chính xác và độ trùng khớp giữa hai trợ lý. Batch ở đây chấm **bóc tách**
  (CER/WER trên chunk); bước A/B chấm **câu trả lời của trợ lý** — hai việc khác nhau, không thay
  thế nhau.
