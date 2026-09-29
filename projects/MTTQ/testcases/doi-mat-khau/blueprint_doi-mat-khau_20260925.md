# Blueprint Đổi mật khẩu — đã duyệt 2026-09-25

**Phạm vi:** Web dân · Web cán bộ · App MuMu (`caobang.langnghedannoi`)  
**Prefix:** `DMK_` · QA duyệt: `ok` (Web + App MuMu)  
**Căn cứ:** probe UAT `results/doi-mat-khau/2026-09-25-probe/` · INT-01 · D-06 (không phủ quên MK)  
**Ngoài phạm vi:** Quên MK OTP (`LN_32…41`) · lane `security` · đổi MK `admin` thật

```
FEATURE: Đổi mật khẩu     prefix DMK     ~29 TC + 2 charter
│
├─ UC-01  Web dân — modal Đổi MK .................................. 11 TC   DMK_01…11
├─ UC-02  Web cán bộ — Account/Manage › Đổi MK .................... 8 TC    DMK_12…19
├─ UC-03  Web — buộc đổi lần đầu (MustChangePassword) ............. 2 TC    DMK_20…21
└─ UC-04  App MuMu — Hồ sơ › Đổi mật khẩu ......................... 8 TC    DMK_22…29
```

## Chỗ hở giữ nguyên

| Q | Nội dung | Ảnh hưởng |
|---|---|---|
| Q1 (=Q-MTTQ-66) | Policy MK: min length, loại ký tự, bắt khác MK cũ? | BVA min — không gen |
| Q2 (=Q-MTTQ-100) | Fixture MustChangePassword / INT-01 lần đầu | UC-03 có thể BLOCKED |
| — | Quên MK OTP | Cố ý ngoài phạm vi |

## Đã cân nhắc và bỏ qua (QA 2026-09-25)

- TC phát sinh Jordan #27–#37 — ngoài blueprint; QA chọn `tất cả` = chỉ #1–#26, không tự thêm.

## Sửa theo Jordan #1–#26

Đã áp: alias `<MK_MOI_n>` · fixture `QA-AUTOTEST-dan-dmk-*` / `QA-AUTOTEST-dmk-canbo-*` · đóng chuỗi D-01 · DT R4 · case âm không dùng FIX-14 · INT-01 BLOCKED · BVA 127/128 · charter ET-01/02 · Q-MTTQ-100.

## Ràng buộc chạy

- Happy-path đổi MK dùng TK `QA-AUTOTEST-dan-mumu-*` / `QA-AUTOTEST-dmk-*` riêng — **không** đổi MK chung `dan_A` / `QA-AT-*` đang chia sẻ.
- App MuMu: login bằng **username** (SĐT từng FAIL — không Fail oan, ghi nhận Q-MTTQ-82).
- Sau đổi MK thành công: cập nhật `account.md` local, **không** ghi MK vào file kết quả (`D-04`).
- ★ Cleanup / hoàn nguyên MK về giá trị sổ khi case kết thúc chuỗi đổi MK.
