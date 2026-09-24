# Blueprint — Yêu cầu xóa tài khoản

```
FEATURE: Yêu cầu xóa tài khoản     prefix ADR     dự kiến ~22 TC + 2 charter
Nguồn: docs/account-deletion-ui-observe-2026-09-24.md (đo UI 24/09) — chưa có BA spec
│
├─ UC-01  Dân gửi yêu cầu (/xoa-tai-khoan) ......................... 6 TC
│  ├─ [ST]  Wizard 3 bước ......................................... 2
│  │   ├─ Bước 1 xem thông tin xóa/giữ + CTA đăng nhập     ADR_01  P0
│  │   └─ Đăng nhập xong vào bước 2 / gửi được YC           ADR_02  P0
│  ├─ [EP]  Lý do (khi có form bước 2) ............................ 2
│  │   ├─ Lý do hợp lệ (chuỗi ngắn có nghĩa)                ADR_03  P0
│  │   └─ Bỏ trống / chỉ khoảng trắng (nếu bắt buộc)        ADR_04  P1
│  ├─ [EG]  Đoán lỗi .............................................. 1
│  │   └─ Chưa login mở thẳng bước 2 / API tạo YC           ADR_05  P0
│  └─ [ET]  Charter ET-ADR-01 · Mobile viewport wizard · 20'
│
├─ UC-02  Admin danh sách + lọc (/AccountDeletionRequests) ........ 7 TC
│  ├─ [EP]  Tìm kiếm .............................................. 3
│  │   ├─ Theo email phần khớp                                  ADR_06  P0
│  │   ├─ Theo SĐT                                              ADR_07  P1
│  │   └─ Theo lý do                                            ADR_08  P2
│  ├─ [ST]  Lọc trạng thái ........................................ 2
│  │   ├─ Lọc «Từ chối» chỉ ra đúng badge                       ADR_09  P0
│  │   └─ Lọc «Chờ xử lý» khi chưa có data → trống              ADR_10  P1
│  ├─ [CL]  Presence nút / cột .................................... 1
│  │   └─ Cột + Xem + Xóa YC + Làm mới                          ADR_11  P1
│  └─ [EG]  Anon / sai role ....................................... 1
│      └─ Chưa login → Login; MTTQ/UBND không vào được          ADR_12  P0
│
├─ UC-03  Admin xử lý YC (modal Xem) .............................. 7 TC
│  ├─ [ST]  Chuyển trạng thái (đo thực tế — Q1) ................... 4
│  │   ├─ Chờ xử lý → Từ chối (+ ghi chú?)                      ADR_13  P0
│  │   ├─ Chờ xử lý → Đã khóa (Khóa tài khoản)                  ADR_14  P0
│  │   ├─ Đã khóa → Mở khóa                                     ADR_15  P0
│  │   └─ ✗ Chuyển không hợp lệ (nếu UI cho) → chặn/ghi nhận    ADR_16  P1
│  ├─ [EP]  Ghi chú admin ......................................... 1
│  │   └─ Lưu ghi chú + đổi trạng thái                          ADR_17  P1
│  ├─ [EG]  Xóa YC ................................................ 1
│  │   └─ Xóa bản ghi yêu cầu — tài khoản còn/không (Q2)        ADR_18  P0
│  └─ [ET]  Charter ET-ADR-02 · Luồng khóa→xóa E2E · 25'
│
├─ UC-04  Phân quyền menu ......................................... 2 TC
│  └─ [DT]  Vai trò × vào được màn ................................ 2
│      ├─ admin / ADMIN_SUPER → vào được                        ADR_19  P0
│      └─ MTTQ xã / UBND xã → bị chặn                           ADR_20  P0
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen (hoặc gen phần chắc + BLOCKED chỗ hở)
   ├─ Q1  Ma trận chuyển trạng thái + ghi chú bắt buộc khi nào?
   │      → ảnh hưởng ADR_13…16 (~4 TC ST); thiếu → chỉ đo «thực tế» + pending
   ├─ Q2  «Xóa YC» xóa yêu cầu hay xóa tài khoản? Có confirm?
   │      → ADR_18
   ├─ Q3  Form bước 2: field lý do maxlength / bắt buộc?
   │      → ADR_03/04 · BVA ⚠0 nếu không có số
   ├─ Q4  Tài khoản dân test (OTP/đăng ký) để chạy ADR_02/03?
   │      → thiếu → BLOCKED khi run
   ├─ Q5  7–14 ngày chỉ text hay có job tự động?
   │      → không sinh TC assert thời gian nếu chỉ text
   └─ ○   BA spec chính thức chưa có — blueprint dựa trên UI observe

MA TRẬN PHỦ                 EP   BVA   DT   ST   EG   CL   ET
  UC-01 Dân gửi YC           2    ⚠0    –    2    1    –    1
  UC-02 Admin list           3     –    –    2    1    ✓    –
  UC-03 Admin xử lý          1     –    –    4    1    –    1
  UC-04 Phân quyền           –     –    2    –    –    –    –
```

## Đề xuất khi duyệt

- **A)** Duyệt gen phần chắc (ADR_01,05–12,19–20 + charter); chỗ Q1–Q4 ghi pending/`BLOCKED` lúc run  
- **B)** Chờ BA trả Q1–Q4 rồi gen đủ ~22 TC  
- **C)** Sửa scope (bỏ/thêm UC)

Trả lời: `duyệt A` / `duyệt B` / `duyệt C + …` hoặc chọn từng Q.
