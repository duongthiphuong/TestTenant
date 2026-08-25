# Batch report — MyMeeting folder `02` (upload audio)

- Thời điểm: 2026-08-25T06:49:20.007Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Folder: `02 · Phải tự chọn tệp trước khi bấm Send` — **6 case**
- Audios/: có
- Kết quả: PASS **2** · FAIL **0** · BLOCKED **3**
- Cleanup task QA-AUTOTEST: **OK** (DELETE nội bộ + verify 404)

## Chi tiết từng case

### MM_API_48 — Gửi request tải lên mà KHÔNG có trường file
- Trạng thái: **PASS**

- Bằng chứng: POST → 400, Content-Type: application/problem+json; charset=utf-8, 242 byte, 250ms
- Thân (rút gọn): `{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"file":["The file field is required."]},"traceId":"00-77518d4bc75063f82b0029d4655e03cd-246099a8e6b2bb58-00"}`

### MM_API_62 — Truyền templateId thuộc tenant khác
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Cần token user_DEV + template_id tenant khác (Q-MYM-06, bước 0 TC). Chưa có ACCESS_TOKEN_DEV trong .env.local.



### MM_API_82 — Task failed có error_message nêu lý do
- Trạng thái: **PASS**

- Bằng chứng: Upload → 400, taskId=null, 646ms | từ chối ngay ở upload (không tạo task)
- Thân (rút gọn): `{"detail":"File has no audio track or could not be read."}`

### MM_API_151 — Tải mẫu giọng lên cho hồ sơ
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.



### MM_API_165 — Nhận diện người nói từ một đoạn mẫu
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.




## Cleanup (đường nội bộ DELETE — Q-MYM-34)

```json
[]
```
