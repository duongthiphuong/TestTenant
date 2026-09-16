# Batch report — MyMeeting folder `02` (upload audio)

- Thời điểm: 2026-08-27T07:46:46.103Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn:8443 · tài khoản `user_QC (alias)`
- Folder: `02 · Phải tự chọn tệp trước khi bấm Send` — **6 case**
- Audios/: có
- Kết quả: PASS **2** · FAIL **1** · BLOCKED **3**
- Cleanup task QA-AUTOTEST: **OK** (DELETE nội bộ + verify 404)

## Chi tiết từng case

### MM_API_47 — Tải lên file .m4a — dựng lại lỗi Format not recognised
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Audios/ có .mp3 nhưng thiếu file .m4a thật để dựng lại lỗi Format not recognised; không đổi đuôi giả (K-02 / D-25).



### MM_API_48 — Gửi request tải lên mà KHÔNG có trường file
- Trạng thái: **PASS**

- Bằng chứng: POST → 400, Content-Type: application/problem+json; charset=utf-8, 242 byte, 622ms
- Thân (rút gọn): `{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"file":["The file field is required."]},"traceId":"00-86826015e5789156bf8f6c1061d0fce8-66e3d6de6d61b510-00"}`

### MM_API_62 — Truyền templateId thuộc tenant khác
- Trạng thái: **FAIL**

- Bằng chứng: templateId(DEV)=7d50e642-07d5-4690-9340-aa5fd22f1162 | file=ngan.mp3 | POST QC → 200, taskId=d3a0aa16-6f03-2fb8-e86e-3a23545c78ed, 2071ms | ⚠ hệ CHẤP NHẬN templateId tenant khác (BUG-MYM-009)
- Thân (rút gọn): `{"task_id":"d3a0aa16-6f03-2fb8-e86e-3a23545c78ed","file_id":"d3a0aa16-6f03-2fb8-e86e-3a23545c78ed_pending","status":"pending","message":"File accepted; dispatch to Python is queued (8 speaker(s) in gallery snapshot)","created_at":1787816812,"file_info":{"original_name":"ngan.mp3","stored_name":"ngan.mp3","file_size":2097152,"file_type":"mp3","mime_type":"audio/mpeg","source_media":"audio","speaker`

### MM_API_82 — Task failed có error_message nêu lý do
- Trạng thái: **PASS**

- Bằng chứng: Upload → 400, taskId=null, 189ms | từ chối ngay ở upload (không tạo task)
- Thân (rút gọn): `{"detail":"File has no audio track or could not be read."}`

### MM_API_151 — Tải mẫu giọng lên cho hồ sơ
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.



### MM_API_165 — Nhận diện người nói từ một đoạn mẫu
- Trạng thái: **BLOCKED**
- Lý do BLOCKED: Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.




## Cleanup (đường nội bộ DELETE — Q-MYM-34)

```json
[
  {
    "taskId": "d3a0aa16-6f03-2fb8-e86e-3a23545c78ed",
    "deleteStatus": 204,
    "gone": true
  }
]
```
