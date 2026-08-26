# Checklist confirm BA — Portal Khánh Hòa

> **Phạm vi:** trang Figma **Portal Khánh Hòa** · `projects/Portal/docs/figma/portal-khanh-hoa/`.  
> **Không hỏi ở đây:** MTTQ (*Lắng nghe dân nói*) · GGOV (DiGo).  
> BA trả lời cột **Chốt**. Không tự chọn (`K-01`).  
> **Nguồn:** [`LUONG-HE-THONG.md`](./LUONG-HE-THONG.md)

---

## A. Cần chốt trước khi gen TC

| # | Vấn đề | Cần BA chốt |
|---|---|---|
| **P-01** | Form gửi KN guest vs có login | Bắt buộc tài khoản trên Portal KH không? |
| **P-02** | Field họ tên/SĐT sửa được trên form | Readonly sau login? Guest thì sao? |
| **P-03** | Gửi kết quả qua Zalo | Bắt buộc / tùy chọn / chỉ nội bộ? Fail Zalo → vẫn Lưu được? |
| **P-04** | Trạng thái: Mới tiếp nhận / Đang xử lý / Từ chối / Đã trả lời / Đã giải quyết | Map backend? “Đã trả lời” ≠ “Đã giải quyết”? |
| **P-05** | Cột **cán bộ** vs **đơn vị đang xử lý** | Chuẩn cột/filter trên list? |
| **P-06** | Cảnh báo quy định trên form gửi | Có bắt buộc? Checkbox đã đọc? (note có thể thuộc trang MTTQ — xác nhận có áp Portal không) |
| **P-07** | Ba loại hồ sơ: KN · tiếp công dân · hỏi ĐB | Wave 1 scope? Chuyển loại chéo? |
| **P-08** | CMS vs xử lý hồ sơ | Role admin nội dung có đụng hồ sơ kiến nghị không? |
| **P-09** | Quan hệ với cổng ETP Lạng Sơn trong cùng `projects/Portal` | Cùng nền tảng / sản phẩm khác / chỉ dùng chung folder QA? |

---

## B. Miss điển hình (design chưa nói)

| # | Miss | Câu hỏi |
|---|---|---|
| **M-01** | Quên MK / đặt lại | Có OTP reset? |
| **M-02** | Biên nhận / mã hồ sơ sau gửi | Có mã? In/PDF/SMS? |
| **M-03** | Sửa / rút / gửi lại hồ sơ | Trạng thái nào được? |
| **M-04** | Tra cứu không login | Xem được field nào (che PII)? |
| **M-05** | SLA / thời hạn xử lý | Ai cấu hình? |
| **M-06** | Từ chối — lý do bắt buộc? | Dân nhận gì? Gửi lại được không? |
| **M-07** | Đính kèm: whitelist đuôi / số file / lỗi quá 20MB | — |
| **M-08** | Audit log | Ai xem, lưu bao lâu? |

---

## C. Template trả lời

```
P-01 → P-09: 
M-01 → M-08 (chỉ mục wave): 
```

---

*Review QA · Portal Khánh Hòa · snapshot Figma 2026-08-26*
