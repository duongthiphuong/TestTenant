# Blueprint — Bổ sung role Ban DC vào suite Phân quyền (PQ)

> Ngày: 2026-09-18 · Nguồn: `decisions.md` C-08 · `LUONG-HE-THONG.md` §4.2–4.3 · probe UAT `results/phanquyen/2026-09-18-ban-probe/probe.json`
> **Chưa gen TC** — chờ QA duyệt cây này (`ok` / sửa nhánh).

```
FEATURE: Phân quyền — Ban DC GS&PBXH     prefix PQ-09 (+ cập nhật PQ-05.1)     dự kiến 7 TC + 1 chỗ hở
│
├─ UC-01  Vai trò tồn tại + ma trận quyền ................................. 2 TC
│  ├─ [EP]  Identity có 2 role Ban
│  │   └─ Có BAN_DAN_CHU_XA_PHUONG + BAN_DAN_CHU_TINH trên /Roles   PQ-09.1  P0
│  └─ [EP]  Ma trận Ban ≡ MTTQ cùng cấp (baseline như R-10)
│      └─ granted CitizenVoice trùng từng quyền                     PQ-09.2  P0
│         (đo UAT 2026-09-18: xa 20≡20 · tỉnh 21≡21 · onlyA/onlyB = ∅)
│
├─ UC-02  Ai tạo được hồ sơ thủ công (R-11 mở rộng?) ...................... ⚠0
│  └─ [EP]  Ban CreateManual — chưa chốt kỳ vọng
│      └─ ⚠0  Ban có perm Create/CreateManual giống MTTQ            —      —
│         → Q1 dưới; không sinh TC đoán «được» hay «không được»
│
├─ UC-03  Queue 2 vai trò (C-08) — phạm vi xử lý theo bước ............... 3 TC
│  ├─ [ST]  HS cấp xã mới
│  │   Ban xã thấy + mở được ──► MTTQ xã detail 404 (còn Ban)       PQ-09.3  P0
│  ├─ [ST]  HS cấp tỉnh mới
│  │   Ban tỉnh thấy + mở được ──► MTTQ tỉnh detail 404             PQ-09.4  P0
│  └─ [ST]  Sau Ban «Gửi MTTQ phân loại»
│      Ban mất nút xử lý chính / MTTQ mở được + có nút phân loại    PQ-09.5  P0
│
├─ UC-04  Phạm vi theo đơn vị Ban ......................................... 1 TC
│  └─ [EP]  Ban xã Đình Phong ✗ thấy HS đang giữ ở Ban xã khác      PQ-09.6  P1
│
├─ UC-05  Menu / màn nghiệp vụ (R-12) ..................................... 1 TC
│  └─ [EP]  Ban xã cùng bộ màn với MTTQ xã (sidebar + URL vào được) PQ-09.7  P1
│      (màn CreateManual CỐ Ý loại trừ cho đến khi Q1 chốt — giống PQ-05.11)
│
├─ Cập nhật case cũ (không đổi ID, chỉ mở rộng kỳ vọng đếm role)
│  └─ PQ-05.1  «13 vai trò» → ghi nhận **16** (hoặc danh sách có Ban) — sửa text
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen nhánh Create
   ├─ Q1  R-11: Ban DC có được «Thêm thủ công» / CreateManual không?
   │      → ảnh hưởng 1 TC (PQ-09.x Create) + có thể sửa kỳ vọng PQ-01.6
   │      Probe: Ban đã được tick Create + CreateManual giống MTTQ.
   └─ ○   Không sinh case «biên soạn nội dung KN» ở suite PQ — đã phủ ở lang-nghe (LN_240…)

MA TRẬN PHỦ                EP   BVA   DT   ST   EG   CL   ET
  UC-01 Vai trò + ma trận   2    –     –    –    –    –    –
  UC-02 CreateManual       ⚠0    –     –    –    –    –    –
  UC-03 Queue C-08          –    –     –    3    –    –    –
  UC-04 Phạm vi ĐV          1    –     –    –    –    –    –
  UC-05 Menu R-12           1    –     –    –    –    –    –

Tài khoản dùng (đã có trên UAT, chưa trong tai-khoan.json PQ):
  · QA-AUTOTEST-ban-xa   · BAN_DAN_CHU_XA_PHUONG · Ban dân chủ MTTQ Xã Đình Phong
  · QA-AUTOTEST-ban-tinh · BAN_DAN_CHU_TINH      · Ban dân chủ MTTQ tỉnh Cao Bằng
  · Đối chứng: QA-AT-mttq-xa-a · QA-AT-mttq-tinh
```

## Phạm vi chạy sau khi gen

Chỉ **chạy các case PQ-09.\*** mới (+ self-test nếu có) — **không** re-run cả bộ PQ cũ, không log bug PQ cũ trong lượt này.
