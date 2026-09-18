# Probe D-RFT-93 — Autofill + SĐT chỉ đọc

- **Thời điểm:** 2026-09-18T03:55:07.503Z
- **URL:** https://ubmattran-caobang.ddns.net
- **Tài khoản:** alias `dan_A` (`QA-AUTOTEST-dan-A`)
- **Rule:** D-RFT-93

## Kết quả

| Kiểm | Kết quả | Ghi chú |
|---|---|---|
| autofill-name | **PASS** | Họ tên điền sẵn khớp prefill |
| autofill-phone | **PASS** | SĐT điền sẵn khớp prefill |
| autofill-email | **PASS** | Email điền sẵn khớp prefill |
| autofill-address | **PASS** | Địa chỉ autofill khớp prefill (len=66) |
| phone-readonly | **FAIL** | SĐT vẫn sửa được trên form gửi (readOnly=false disabled=false jsChanged=true pwChanged=true after="0900333444") — lệch D-RFT-93 |
| other-fields-editable | **INFO** | nameEditable=true addrEditable=true emailEditable=true |

## Profile seed
```json
{
  "id": "3a23b5e3-d20a-7ff4-b56e-483197e53529",
  "userName": "QA-AUTOTEST-dan-A",
  "name": "QA Autofill DanA",
  "surname": null,
  "email": "QA-AUTOTEST-dan-A@example.com",
  "phoneNumber": "0900777666",
  "seeded": false,
  "publicAddress": "QA-AUTOTEST dia chi Dan A - so 12 to 3, phuong Hop Giang, Cao Bang",
  "addressSeeded": false
}
```

## Form sau login (rút gọn)
```json
{
  "fullName": {
    "found": true,
    "value": "QA Autofill DanA",
    "type": "text",
    "readOnly": false,
    "disabled": false,
    "ariaReadonly": null,
    "ariaDisabled": null,
    "className": "cv-input"
  },
  "phone": {
    "found": true,
    "value": "0900777666",
    "type": "tel",
    "readOnly": false,
    "disabled": false,
    "ariaReadonly": null,
    "ariaDisabled": null,
    "className": "cv-input"
  },
  "email": {
    "found": true,
    "value": "QA-AUTOTEST-dan-A@example.com",
    "type": "email",
    "readOnly": false,
    "disabled": false,
    "ariaReadonly": null,
    "ariaDisabled": null,
    "className": "cv-input"
  },
  "address": {
    "found": true,
    "value": "QA-AUTOTEST dia chi Dan A - so 12 to 3, phuong Hop Giang, Cao Bang",
    "type": "text",
    "readOnly": false,
    "disabled": false,
    "ariaReadonly": null,
    "ariaDisabled": null,
    "className": "cv-input"
  },
  "anonymous": {
    "found": true,
    "checked": false,
    "disabled": false
  }
}
```

## Prefill API
```json
{
  "fullName": "QA Autofill DanA",
  "phone": "0900777666",
  "email": "QA-AUTOTEST-dan-A@example.com",
  "address": "QA-AUTOTEST dia chi Dan A - so 12 to 3, phuong Hop Giang, Cao Bang",
  "citizenAudienceIds": [
    "3a23b197-d831-0838-546f-b6c91c41ed38"
  ]
}
```

## Evidence
- `evidence/01-guest-form.png`
- `evidence/03-loggedin-form-autofill.png` — trước khi thử sửa (đủ 4 field autofill)
- `evidence/04-after-edit-attempt.png` — sau khi thử sửa SĐT/họ tên/email/địa chỉ

## Phân loại tạm (E-05) — chờ cổng QA (H-02)

| Mục | Nhãn đề xuất | Căn cứ |
|---|---|---|
| SĐT sửa được trên `/gui-phan-anh` sau login | **Application Bug** (Potential) | D-RFT-93: SĐT chỉ đọc; `readOnly=false` + Playwright đổi được giá trị |
| Autofill họ tên / SĐT / email / địa chỉ | Đúng thiết kế | Khớp `/api/app/user-citizen-audience/my-public-prefill` sau khi seed địa chỉ |

**Đã seed:** `PUT /api/app/public-account/my-profile` (bắt buộc kèm `citizenAudienceIds`) — địa chỉ + đối tượng «Cử tri».

**Chưa log ADO / chưa ghi BUG-LIST** — chờ Phuong xác nhận.