# Seed batch — 2026-09-16T04-48-20

- URL: `https://hopkhonggiay.ddns.net`
- Prefix: `QA-AUTOTEST-SEED-2026091604`
- KEEP source: `QA-AUTOTEST-SEED-KEEP-SOURCE` (fixture giữ lâu — dọn bằng cờ riêng)
- OK: **false**
- Blockers: DOC_LIB_PERSONAL_EMPTY — upload thư viện cá nhân thất bại

## Thư viện tài liệu
```json
{
  "personal": [],
  "shared": [
    {
      "name": "QA-AUTOTEST-SEED-2026091604-shared-1.pdf",
      "ok": true,
      "blocked": false
    }
  ],
  "errors": [
    "personal: locator.click: Element is not visible\nCall log:\n  - waiting for locator('text=Tài liệu của tôi').first()\n    - locator resolved to <span class=\"e-list-text\">Tài"
  ]
}
```

## Phiên họp
```json
{
  "keepSourceTitle": "QA-AUTOTEST-SEED-KEEP-SOURCE",
  "draftTitle": "QA-AUTOTEST-SEED-2026091604-draft",
  "pendingTitle": "QA-AUTOTEST-SEED-2026091604-pending",
  "pubTitle": "QA-AUTOTEST-SEED-2026091604-published",
  "meetings": {
    "keepSource": {
      "found": true,
      "text": " QA-AUTOTEST-SEED-KEEP-SOURCE Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Bản nháp ",
      "badge": "Bản nháp",
      "created": true
    },
    "draft": {
      "found": true,
      "text": " QA-AUTOTEST-SEED-2026091604-draft Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Bản nháp ",
      "badge": "Bản nháp"
    },
    "pending": {
      "found": true,
      "text": " QA-AUTOTEST-SEED-2026091604-pending Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Chờ duyệt ",
      "badge": "Chờ duyệt"
    },
    "published": {
      "clicked": "Công bố",
      "found": true,
      "text": " QA-AUTOTEST-SEED-2026091604-published Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Công bố ",
      "badge": "Công bố"
    }
  }
}
```