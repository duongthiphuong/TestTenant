# Checklist confirm BA — Lắng nghe dân nói (MTTQ)

> **UPDATE MTTQ:** `projects/MTTQ/docs/update/lang-nghe-dan-noi/`.  
> **Portal Khánh Hòa** → `projects/Portal/docs/figma/portal-khanh-hoa/REVIEW-BA-CONFIRM.md`  
> **GGOV** → `projects/DiGo/docs/figma/ggov/REVIEW-BA-CONFIRM.md`  
> BA trả lời cột **Chốt** (Đúng A / Đúng B / Khác: …). Không tự chọn (`K-01`).  
> **Nguồn:** [`LUONG-HE-THONG.md`](./LUONG-HE-THONG.md) · [`UPDATE.md`](./UPDATE.md) · [`snapshot-lang-nghe-dan-noi.md`](./snapshot-lang-nghe-dan-noi.md)

---

## A. Mâu thuẫn / mơ hồ trên design MTTQ

| # | Vấn đề | Bên A | Bên B / thiếu | Cần BA chốt |
|---|---|---|---|---|
| **C-08** | Tiếp nhận 2 lớp đầu luồng | TH1/TH2: **Ban DC GS&PBXH** tiếp nhận–duyệt–biên soạn rồi **MTTQ** tiếp nhận–phân loại | Trông giống 2 lần tiếp nhận liên tiếp | Ban và MTTQ = **2 queue / 2 role**, hay 1 bước tên dài? Ai bấm duyệt trên hệ? |
| **C-10** | OTP chỉ lúc ĐK | Đăng ký: OTP SMS 1 lần | Gửi kiến nghị: không OTP | Đổi SĐT / quên MK / thiết bị lạ có OTP lại không? |
| **A-01** | Entry chọn cấp xã/tỉnh | Có TH1/TH2 | Frame dân chưa vẽ field chọn cấp | Dân chọn cấp / chọn xã / hệ tự định tuyến theo địa chỉ? |
| **A-02** | Sau Ban: nhánh MTTQ / HĐND / UBND | Có ba nhánh | Ai quyết định nhánh | Tự động theo lĩnh vực hay cán bộ chọn tay? |
| **A-03** | “Xử lý ngay” vs gửi đánh giá cấp trên | Nhiều nhánh “Xử lý ngay” | Luồng chính có đánh giá Đạt/Không đạt | Khi nào **không** cần đánh giá cấp trên? |
| **A-04** | HĐND vừa phân loại vừa xử lý | Text sơ đồ | — | HĐND có queue xử lý riêng hay chỉ điều phối? |
| **A-05** | UBND tỉnh: tự xử lý hoặc giao Sở | Có cả hai | — | Tiêu chí giao Sở vs giữ lại? |
| **A-06** | Chuyển xuống xã từ tỉnh → TH1 | Có trên sơ đồ | — | Giữ mã hồ sơ cũ hay mã mới? Lịch sử tỉnh còn không? |
| **A-07** | Chuyển xã / lên tỉnh — trạng thái lúc chuyển | Có hành động chuyển | Design không ghi nhãn trạng thái | Vẫn “Đang xử lý” hay trạng thái trung gian? |
| **A-08** | Text lỗi chính tả trên sơ đồ (“HĐND tỉnh tỉnh”…) | Nhãn Figma | — | Chỉ lỗi nhãn hay entity thứ 2? |
| **C-04** | Công khai sau Đạt | Sơ đồ: Đạt → trả KQ + công khai (như mặc định) | Baseline UAT: có cờ/hành động công khai theo bước | Trên UAT MTTQ: công khai **bắt buộc** khi Đạt, hay vẫn chọn tay? |

---

## B. Thiếu rule (design im / note `316-992`)

| # | Miss | Câu hỏi |
|---|---|---|
| **M-01** | Quên MK / khóa tài khoản | Có OTP reset? Sai MK nhiều lần? |
| **M-02** | Đổi SĐT/email sau ĐK | Hồ sơ cũ giữ snapshot hay theo profile mới? |
| **M-03** | Tra cứu không login (mã + SĐT) | Design `312-17` chỉ nói quản lý KN cá nhân — guest tra cứu còn không? |
| **M-04** | Biên nhận / mã hồ sơ sau gửi | Có mã? SMS/email xác nhận? |
| **M-05** | Sửa / rút / gửi lại KN | Trạng thái nào được? |
| **M-06** | Dân không đồng ý kết quả | Có khiếu nại / mở lại không? |
| **M-08** | Chọn cấp gửi trên UI | Xem A-01 |
| **M-09** | Lĩnh vực kiến nghị | Baseline có 16 lĩnh vực — design bắt buộc không? |
| **M-10** | TB khi chuyển đơn vị | Dân nhận mỗi lần chuyển? |
| **M-11** | Timeline lịch sử cho dân | Chỉ KQ cuối hay đủ mốc? |
| **M-16** | SLA / hạn xử lý | Baseline có SLA bước — design chỉ note tiến độ: số ngày? |
| **M-17** | Từ chối hồ sơ | UAT có `CANCELLED` — design TH1/TH2 không vẽ: từ chối ở bước nào? |
| **M-18** | Queue / quyền theo đơn vị | Khớp R-01/R-02 đã chốt hay đổi? |
| **M-19** | Đơn vị hỗ trợ vs chủ trì | Ai đóng hồ sơ / công khai ghi tên ai? |
| **M-20** | Loop Không đạt — giới hạn lần | Escalate sau N lần? |
| **M-21** | Chuyển sai địa bàn | Lý do bắt buộc? Nhận được từ chối tiếp nhận? |
| **M-22** | “Biên soạn” của Ban | Sửa nội dung dân gửi? Dân thấy bản biên soạn? |
| **M-23** | Công khai — ẩn danh | Che PII thế nào? |
| **N-01** | Note `316-992` cảnh báo quy định trên form | Nội dung ai duyệt? Checkbox đã đọc bắt buộc? |
| **N-02** | Note: Đang xử lý phải thấy **đơn vị đang xử lý** | Khớp UI MTTQ admin hiện tại thế nào? |
| **N-03** | Note: báo cáo hoàn thành / chậm tiến độ | Có phải module RPT MTTQ không? |

---

## C. Thứ tự họp đề xuất (MTTQ)

1. Luồng nội bộ: C-08, A-01→A-07, Đạt/Không đạt, Trung ương còn trên UAT không.  
2. Phía dân: C-10, M-03…M-05, N-01…N-03 — đối chiếu UAT.  
3. Còn lại theo độ ưu tiên wave test.

---

## D. Template trả lời nhanh

```
C-08: 
C-10: 
C-04: 
A-01 → A-08: 
M-… / N-… (chỉ mục trong wave): 
```

---

*Review QA · chỉ phạm vi Lắng nghe dân nói / MTTQ · snapshot Figma 2026-08-26*
