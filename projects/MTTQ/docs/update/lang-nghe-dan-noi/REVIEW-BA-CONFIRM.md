# Checklist confirm BA — Lắng nghe dân nói (MTTQ)

> **UPDATE MTTQ:** `projects/MTTQ/docs/update/lang-nghe-dan-noi/`.  
> **Đã chốt:** `decisions.md` **D-06**. Báo Dev: [`DEV-HANDOFF.md`](./DEV-HANDOFF.md).  
> Không tự chọn phần còn treo (`K-01`).

---

## A. ĐÃ CHỐT (2026-08-26 · BA + QA làm rõ)

| # | Vấn đề | Chốt |
|---|---|---|
| **C-08** | Ban vs MTTQ đầu luồng | **2 vai trò trên hệ** (2 queue) |
| **C-10** | OTP ngoài lúc ĐK | Đổi SĐT → **bắt OTP**. Thiết bị lạ → **không**. Gửi KN không OTP |
| **M-01** | Quên MK / khóa TK | Có **reset OTP**. Khóa sau **5 lần sai MK** (+ cảnh báo) |
| **M-02** | Đổi SĐT/email vs hồ sơ cũ | **Giữ lại hồ sơ** (snapshot cũ) |
| **M-05** (câu 5) | Sửa/rút/bổ sung KN đã gửi | **Không** (hết — không gắn Dev) |
| **M-06** (câu 6) | Không đồng ý kết quả | **Mở hồ sơ mới** (không phản hồi trên HS cũ) |
| *(TB)* | Không có email | Báo **trong tài khoản** trên hệ Lắng nghe |
| *(ĐK)* | CCCD / eKYC / dưới 18 | **Chưa** bắt độ tuổi và CCCD/eKYC |
| **A-02** | Chọn nhánh sau Ban | **Cán bộ chọn tay** |
| **M-19** | Đơn vị hỗ trợ vs chủ trì | **Xử lý chính** đóng HS + tên trên công khai |
| **M-20** | Loop Không đạt | **Trả lại**; xử lý chính xử lý lại; **không giới hạn** lần |
| **M-21** | Chuyển sai địa bàn | **Bắt buộc lý do**; nhận **không từ chối**, có thể **chuyển lại** |
| **M-22** (câu 13) | Biên soạn của Ban | Sửa **nội dung KN + tệp**. Dân **có xem được** — *QA suy luận* |
| **M-17** (câu 14) | Từ chối / trả lại | Cần luồng dân sửa+gửi lại → **Dev** (`DEV-HANDOFF.md`) |
| *(audit)* (câu 15) | Ai xem / lưu bao lâu | Đơn vị liên quan đã tiếp nhận xem được; lưu **vĩnh viễn** — *QA suy luận* |
| **A-04** | HĐND xã tự xử lý | **Như hệ cũ** |
| **A-05** | UBND tỉnh / Xử lý ngay | Tự xử lý **hoặc** giao Sở; mọi bước **xử lý ngay** được |
| **A-06** | Chuyển tỉnh → xã | **Giữ mã hồ sơ** |
| **A-07** | Trạng thái lúc chuyển | Lên tỉnh: **Đã chuyển cho … tỉnh**. Ngang xã: TT kiểu MTTQ xã tiếp nhận + tên xã |
| **M-16** | SLA | Từ lúc **đơn vị nhận HS**; số ngày = cấu hình test |

---

## B. CÒN TREO

| # | Vấn đề | Cần chốt |
|---|---|---|
| **Q-MTTQ-62** | Hồ sơ bị trả lại → dân sửa + gửi lại | **Dev a Hoàng** — chi tiết `DEV-HANDOFF.md` |
| **A-01** / **M-08** | Entry chọn cấp xã/tỉnh | Dân chọn / hệ định tuyến? |
| **A-03** | Khi nào bắt buộc đánh giá cấp trên | Sau khi đã cho phép xử lý ngay mọi bước |
| **A-08** | Nhãn Figma “HĐND tỉnh tỉnh”… | Lỗi nhãn hay entity? |
| **C-04** | Công khai sau Đạt | Bắt buộc hay chọn tay? |
| **M-03** | Tra cứu guest | Còn cho phép? |
| **M-04** | Biên nhận / mã HS sau gửi | Có mã? SMS/email? |
| **M-09** | Lĩnh vực kiến nghị | Bắt buộc 16 lĩnh vực? |
| **M-10** | TB khi chuyển đơn vị | Dân nhận mỗi lần? |
| **M-11** | Timeline lịch sử cho dân | Chỉ KQ cuối hay đủ mốc? |
| **M-18** | Queue / quyền theo đơn vị | Khớp R-01/R-02? |
| **M-23** | Công khai — ẩn danh / PII | Che thế nào? |
| **N-01…N-03** | Note `316-992` | Cảnh báo · đơn vị đang xử lý · tiến độ vs RPT |

---

*QA · BA confirm + làm rõ Dev 2026-08-26*
