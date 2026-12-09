---
name: audit-report-html
description: >-
  Tổng hợp kết quả từ 4 luồng kiểm thử (A/B/C/D) thành 1 báo cáo HTML tương tác duy nhất (index.html)
  kèm Dashboard KPI, biểu đồ phân bổ, điểm chất lượng & kết luận Go/No-Go, bảng lỗi có bộ lọc
  (mức độ/hạng mục/module/tìm kiếm), ma trận responsive, bảng hiệu năng, bảng kiểm bảo mật,
  danh sách dữ liệu test cần dọn và kiểm tra che PII/secret tự động.
  Dùng khi user yêu cầu "xuất báo cáo audit HTML" hoặc ở bước cuối của site-audit.
---

# Audit Report HTML — Tổng Hợp Báo Cáo Kiểm Thử Tương Tác

## Mục đích
Biến dữ liệu JSON thô từ các luồng A/B/C/D thành 1 file `index.html` độc lập, dễ đọc, có bộ lọc trực tiếp cho Dev/PM/QA — và tự động rà soát che dữ liệu nhạy cảm trước khi xuất.

---

## Schema đầu vào (`audit-data.json`)

```json
{
  "meta": {
    "product": "iMeeting QC",
    "url": "https://imeeting-qc.qchub.vn/",
    "backendUrl": "https://imeeting.qchub.vn",
    "date": "09/12/2026",
    "auditor": "QA Automation – 4 luồng A/B/C/D"
  },
  "warnings": ["Bản QC đang trỏ backend/SSO production..."],
  "summary": { "strengths": "...", "weaknesses": "..." },
  "findings": [
    {
      "id": "IM-001",
      "sources": ["IM-B-001"],
      "title": "API OData lộ toàn bộ danh sách phiên họp",
      "severity": "Cao",
      "category": "Phân quyền",
      "module": "Phiên họp",
      "known": false,
      "url": "https://imeeting.qchub.vn/odata/MeetingViews",
      "viewport": "API/1366x900",
      "steps": ["Đăng nhập norole", "GET /odata/MeetingViews?$count=true"],
      "expected": "403 hoặc chỉ thấy phiên được mời",
      "actual": "200, lộ 168 phiên",
      "suggestion": "Áp dụng lọc quyền ở mọi endpoint OData",
      "evidence": [{ "type": "txt", "path": "shots/B/50-odata.txt", "label": "50-odata.txt" }]
    }
  ],
  "securityChecklist": [{ "item": "OData lọc quyền", "status": "fail", "note": "Lộ dữ liệu" }],
  "notTested": ["Biểu quyết trong phòng họp..."],
  "testDataCleanup": [{ "type": "Phiên họp", "name": "[TEST QC] ...", "id": "...", "note": "Cần xóa" }]
}
```

---

## Quy tắc che dữ liệu nhạy cảm (PII / Secret Gate)
Trước khi ghi `index.html`, script tự động:
1. Che chuỗi giống Bearer JWT (`eyJ...`), mật khẩu dạng `password=...`, cookie session.
2. Cảnh báo nếu phát hiện email thật (không phải `@example.com` / `@qa-autotest.local`) hoặc SĐT 10 số chưa che trong text mô tả.

---

## Cách chạy

```bash
node .claude/skills/audit-report-html/scripts/build-audit-report.mjs \
  --input <path/to/audit-data.json> \
  --out <path/to/index.html>
```
