# Recheck — 6 case FAIL folder `01`

- Thời điểm: 2026-08-22T10:10:14.048Z
- Môi trường: **staging (D-09)** · https://mymeeting.vn · https://mymeeting.vn:8443 · `user_QC (alias)`
- Kết quả recheck: PASS **1** · FAIL **5** (so với lượt 22/08: 0 PASS → 1 PASS)

## Chi tiết

### MM_API_07 — 8443 finetune/settings thiếu quyền → 403
- Trạng thái recheck: **FAIL**
- Bằng chứng: 403 · CT=(rỗng) · 0b · 278ms
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 403 đúng mã, thân rỗng (Q-MYM-38)
- Phân loại (E-05): Application Bug (đề xuất)


### MM_API_08 — 8443 đường dẫn không tồn tại → 404
- Trạng thái recheck: **FAIL**
- Bằng chứng: 401 · CT=(rỗng) · 0b
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: kỳ vọng 404, thực tế 401 (Q-MYM-39)
- Phân loại (E-05): Application Bug (đề xuất)


### MM_API_09 — 443 đường dẫn không tồn tại — ghi nhận hiện trạng
- Trạng thái recheck: **FAIL**
- Bằng chứng: 401 · CT=(rỗng) · 0b · hiện trạng=401 — cấu hình đổi so mốc 19/08
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 401 — cấu hình đổi so mốc 19/08
- Phân loại (E-05): Testcase Issue + sàn 4xx rỗng


### MM_API_10 — 443 finetune thiếu quyền — ghi nhận hiện trạng
- Trạng thái recheck: **FAIL**
- Bằng chứng: 403 · CT=(rỗng) · 0b · hiện trạng=403 thân rỗng
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 403 thân rỗng
- Phân loại (E-05): Testcase Issue (hiện trạng OK) + sàn thân rỗng


### MM_API_42 — sessionId sai GUID "abc"
- Trạng thái recheck: **FAIL**
- Bằng chứng: 401 · CT=(rỗng) · 0b
- Sàn (E-01): 4xx thân rỗng
- Nghiệp vụ / hiện trạng: 401 thay 400/404 (Q-MYM-39)
- Phân loại (E-05): Application Bug (đề xuất)


### MM_API_134 — Tạo mẫu biên bản mới
- Trạng thái recheck: **PASS**
- Bằng chứng: tên cố định "QA-AUTOTEST Mẫu 1" → 500 (134b) | tên mới "QA-AUTOTEST Mẫu 1787393413892" → 200, template_id=94c36405-b81e-4ffb-83e8-67b224992118
- Sàn (E-01): 5xx trên tên đã xoá
- Nghiệp vụ / hiện trạng: 500 tái hiện khi tên trùng mẫu đã xoá — bug lifecycle
- Phân loại (E-05): Application Bug (đề xuất) — mức cao
- Cleanup: DELETE 200, verify GET 404 (đã mất)


## Kết luận nhanh

| Case | Lượt 22/08 | Recheck | Ghi chú |
|---|---|---|---|
| 07 | FAIL | FAIL | 403 đúng, thân rỗng |
| 08 | FAIL | FAIL | 401 thay 404 |
| 09 | FAIL | FAIL | hiện trạng đổi, sàn vẫn fail nếu thân rỗng |
| 10 | FAIL | FAIL | 403 thay 200 HTML |
| 42 | FAIL | FAIL | 401 thay 400/404 |
| 134 | FAIL | PASS | tên unique OK; tên cũ vẫn 500 |
