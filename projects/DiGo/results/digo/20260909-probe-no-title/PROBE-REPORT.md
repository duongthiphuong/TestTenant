# Probe — chỉ đạo không tiêu đề

- **URL:** https://digital-gov.ddns.net
- **Tài khoản:** `nguyenvanhung` (alias xã)
- **Target:** `3a238caf-0065-d076-4b1d-b292c35a93ba`
- **Stamp:** 20260909040307

## API target
```json
{
  "status": 200,
  "id": "3a238caf-0065-d076-4b1d-b292c35a93ba",
  "code": null,
  "title": "",
  "titleType": "string",
  "titleLen": 0,
  "titleIsBlank": true,
  "lifecycleStatus": 0,
  "kind": 1,
  "wizardStep": 1,
  "contentPreview": "QA body",
  "creatorId": "3a23783b-2f62-003b-7c14-24eacf21ad48",
  "audiences": 1,
  "publicationInfo": {
    "documentNo": null,
    "documentDate": null,
    "issuerName": null,
    "relatedMeetingId": null
  }
}
```

## Form edit
```json
{
  "titleInput": "",
  "heading": null,
  "breadcrumb": "",
  "emptyHints": [],
  "url": "https://digital-gov.ddns.net/admin/directives/3a238caf-0065-d076-4b1d-b292c35a93ba?mode=edit"
}
```

## Repro attempts
```json
[
  {
    "titleVal": "",
    "ok": false,
    "titleSet": {
      "found": true,
      "value": ""
    },
    "validation": {
      "errs": [],
      "url": "https://digital-gov.ddns.net/admin/directives/publications"
    }
  },
  {
    "titleVal": "   ",
    "ok": false,
    "titleSet": {
      "found": false
    },
    "validation": {
      "errs": [],
      "url": "https://digital-gov.ddns.net/admin/directives/publications"
    }
  },
  {
    "titleVal": null,
    "ok": false,
    "titleSet": {
      "found": false
    },
    "validation": {
      "errs": [],
      "url": "https://digital-gov.ddns.net/admin/directives/publications"
    }
  }
]
```
