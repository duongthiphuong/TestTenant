# LESSONS — probe D-RFT-93 (2026-09-18)

- Địa chỉ dân **không** nằm ở identity user — nằm `GET/PUT /api/app/public-account/my-profile` (+ prefill `…/my-public-prefill`). PUT bắt buộc có `citizenAudienceIds` nếu không → 403 `CitizenAudienceRequired`.
- Form `/gui-phan-anh` sau login autofill đủ họ tên/SĐT/email/địa chỉ khi profile có data.
- `#cvPhone` **không** `readOnly`/`disabled` — lệch D-RFT-93 (FAIL còn lại).
- Đề xuất TC: case «SĐT trên form gửi không sửa được» cạnh `LN_217`.
