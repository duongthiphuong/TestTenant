# Prompt — OCR cào ảnh / đối chiếu ground truth (Lumina)

Dùng khi chạy batch bóc tách từ `Lumina/qa/ocr-testdata/out/`.
Runner: `Lumina/qa/ocr-testdata/run-ocr-batch-compare.js`.

---

## Phạm vi nhóm

Trong `out/` có **11 nhóm**. Chạy **9 nhóm** (bỏ nặng + macro):

| Chạy | Thư mục | Tên bộ dữ liệu / trợ lý (giữ lại) |
|---|---|---|
| ✅ | `01-anh` | `QA-AUTOTEST-OCR-KEEP-anh` / `QA-AUTOTEST-OCR-auto-anh` |
| ✅ | `02-bang` | `QA-AUTOTEST-OCR-KEEP-bang` / `QA-AUTOTEST-OCR-auto-bang` |
| ✅ | `03-in` | `QA-AUTOTEST-OCR-KEEP-in` / `QA-AUTOTEST-OCR-auto-in` |
| ✅ | `04-mo` | `QA-AUTOTEST-OCR-KEEP-mo` / `QA-AUTOTEST-OCR-auto-mo` |
| ✅ | `05-viettay` | `QA-AUTOTEST-OCR-KEEP-viettay` / `QA-AUTOTEST-OCR-auto-viettay` |
| ✅ | `06-docx-heading` | `QA-AUTOTEST-OCR-KEEP-docx` / `QA-AUTOTEST-OCR-auto-docx` |
| ✅ | `07-excel-sheet` | `QA-AUTOTEST-OCR-KEEP-excel` / `QA-AUTOTEST-OCR-auto-excel` |
| ❌ | `08-nghintrang` | **KHÔNG chạy** — nặng, rủi ro sập (cùng tinh thần `HEAVY-CASES-DEFERRED.md`) |
| ✅ | `09-acroform` | `QA-AUTOTEST-OCR-KEEP-acroform` / `QA-AUTOTEST-OCR-auto-acroform` |
| ❌ | `10-macro-js` | **KHÔNG chạy** — UI toast từ chối `.docm` đúng kỳ vọng (đã xác nhận manual) |
| ✅ | `11-dangongu` | `QA-AUTOTEST-OCR-KEEP-dangongu` / `QA-AUTOTEST-OCR-auto-dangongu` |

Mỗi nhóm: lấy **5 file nhẹ nhất** (có JSON ground truth nếu thuộc 5 nhóm OCR gốc; nhóm cấu trúc 06/07/09/11 lấy 5 file nhẹ nhất có sẵn).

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

1. **Mỗi nhóm = đúng 1 bộ dữ liệu + đúng 1 trợ lý AI.**  
   Không tạo 1 dataset/1 trợ lý cho từng file.
2. Upload toàn bộ (tối đa 5) file của nhóm vào **cùng** bộ dữ liệu đó → `POST .../documents/ingest` với `doc_ids` → chờ từng file `run=DONE`.
3. Với mỗi file có ground truth JSON: lấy chunk text → chấm CER/WER/`verify.js` → evidence **chỉ** ở bước đối chiếu khớp (HTML/PNG so GT vs extracted). **Không** chụp màn “upload thành công”.
4. **KHÔNG xóa** bộ dữ liệu `QA-AUTOTEST-OCR-KEEP-*` và trợ lý `QA-AUTOTEST-OCR-auto-*` sau case/batch. Giữ nguyên trên hệ thống để QA check tay và dev cùng xem.
5. Nếu bộ `KEEP`/`auto` cùng tên nhóm đã tồn tại từ lần trước: **tái sử dụng** (không tạo trùng), chỉ bổ sung file còn thiếu nếu cần; ghi rõ vào báo cáo.

---

## Luồng chạy 1 nhóm (ví dụ ảnh)

```
1. Login → lấy Authorization từ localStorage
2. Tìm hoặc tạo dataset  QA-AUTOTEST-OCR-KEEP-anh
3. Tìm hoặc tạo chat/trợ lý QA-AUTOTEST-OCR-auto-anh  gắn dataset trên
4. Upload 5 file nhẹ nhất của 01-anh vào dataset đó
5. Ingest (documents/ingest { doc_ids, run:1 })
6. Poll đến DONE từng file
7. Lấy chunks → đối chiếu JSON → ghi result + evidence compare
8. DỪNG — không DELETE dataset/trợ lý nhóm này
9. Sang nhóm kế (bảng, in, …) — lặp 2–8 với tên KEEP/auto tương ứng
```

---

## Evidence

- Chỉ lưu evidence lúc **đối chiếu khớp** (CER/%, GT bên trái, extracted bên phải).
- Đường dẫn gợi ý: `results/full-suite/evidence-ocr-compare/`.
- Result JSON từng file + báo cáo tổng theo nhóm.

---

## Liên quan

- Hard Rule cleanup chung của full suite: `PROMPT-full-suite.md` Hard Rule 6 (đã bổ sung ngoại lệ OCR-KEEP).
- Case nặng tải khác: `HEAVY-CASES-DEFERRED.md`.
- Script dọn QA thường: `qa/ocr-testdata/cleanup-qa-testdata.js` (phải **bỏ qua** `OCR-KEEP` / `OCR-auto` / `AB`).
- **Bước A/B**: `PROMPT-ab-doi-chieu.md` — cùng nguồn dữ liệu nạp vào **hai** bộ khác tên rồi hỏi y
  hệt nhau, đo độ chính xác và độ trùng khớp giữa hai trợ lý. Batch ở đây chấm **bóc tách**
  (CER/WER trên chunk); bước A/B chấm **câu trả lời của trợ lý** — hai việc khác nhau, không thay
  thế nhau.
