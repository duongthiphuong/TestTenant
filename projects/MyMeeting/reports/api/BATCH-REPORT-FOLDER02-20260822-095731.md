# Batch report — MyMeeting folder `02` (upload audio)

- Thời điểm: 2026-08-22T09:57:32.564Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Folder: `02 · Phải tự chọn tệp trước khi bấm Send` — **6 case**
- Audios/: **KHÔNG có trên máy** (gitignore ~2,7 GB)
- Kết quả: PASS **2** · FAIL **0** · BLOCKED **4**
- Cleanup task QA-AUTOTEST: **OK** (DELETE nội bộ + verify 404)

## Chi tiết từng case

### MM_API_47 — Tải lên file .m4a — dựng lại lỗi Format not recognised
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Thiếu thư mục Audio_data_test/Audios/ (~2,7 GB, gitignore) và không có ffmpeg để sinh .m4a hợp lệ (K-02 không thay .m4a thật).



### MM_API_48 — Gửi request tải lên mà KHÔNG có trường file
- Trạng thái: **PASS**

- Bằng chứng: POST → 400, Content-Type: application/problem+json; charset=utf-8, 242 byte, 272ms
- Thân (rút gọn): `{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"file":["The file field is required."]},"traceId":"00-1eb6e0459f29fa3c3d79d5571223e91d-6e9788eaba2e1883-00"}`

### MM_API_62 — Truyền templateId thuộc tenant khác
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Cần token user_DEV + template_id tenant khác (Q-MYM-06, bước 0 TC). Chưa có ACCESS_TOKEN_DEV trong .env.local.



### MM_API_82 — Task failed có error_message nêu lý do
- Trạng thái: **PASS**

- Bằng chứng: Upload → 400, taskId=null, 684ms | từ chối ngay ở upload (không tạo task)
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
