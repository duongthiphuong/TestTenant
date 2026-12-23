# Blueprint đợt 3 — Số liệu gốc và chỉ số (tự duyệt theo lệnh QA 23/12)

Căn cứ: danh mục STT 38–41, 51–53, 105 · `decisions.md` D-03, D-17, D-18, D-21 · `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf` Điều 5.8 (trang 7–9) · `docs/_extract/TT-42-dieu5-khoan8.md` · `docs/_extract/mvp-phan-tich-nghiep-vu.md` · `docs/PHAN-TICH-SPEC-THIEU-RULE-LUONG-20261221.md` §4. Chưa chạm hệ thật.

## Ngưỡng (nguồn: TT 42 Đ5.8, trang 7)

| Chỉ số | Nhóm 1 | Nhóm 2 | Nhóm 3 |
|---|---|---|---|
| 3 · tăng lượt = (Δt − Δt−1) / dân số 15–60 năm t × 100 | ≥5% | ≥3% | ≥2% |
| 5 · tài liệu số hóa | ≥70% | ≥50% | ≥30% |
| 6 · lớp trực tuyến, kết hợp | ≥30% | ≥20% | ≥10% |

Xã đạt: ≥4/6 và chỉ số 3 bắt buộc đạt. Ngưỡng tỉnh đặt không thấp hơn Thông tư (STT 105).

## Cây STT × nhánh kỹ thuật

### CSSL · CS Số liệu gốc (22 case)
- UC-01 Số liệu gốc › [EP] Happy path: CSSL_01…05
- UC-01 Số liệu gốc › [DT] Phân quyền nhập, xác nhận, sửa: CSSL_06…14
- UC-01 Số liệu gốc › [DT] Hai vai nhập và chồng nguồn: CSSL_15…17
- UC-01 Số liệu gốc › [EG] Dữ liệu không hợp lệ: CSSL_18…22

### CSKQ · CS Kết quả 6 chỉ số (21 case)
- UC-02 Kết quả chỉ số › [CL] Happy path: CSKQ_01…03
- UC-02 Kết quả chỉ số › [BVA] Chỉ số 3 tại ngưỡng từng nhóm xã: CSKQ_04…09
- UC-02 Kết quả chỉ số › [EP] Công thức và thiếu số liệu: CSKQ_10…17
- UC-02 Kết quả chỉ số › [DT] Kết luận 4/6 và chỉ số 3: CSKQ_18…20
- UC-02 Kết quả chỉ số › [DT] Quyền xem: CSKQ_21

### CSCB · CS Cảnh báo chỉ số (12 case)
- UC-03 Cảnh báo chỉ số › [EP] Happy path: CSCB_01…02
- UC-03 Cảnh báo chỉ số › [BVA] Số lượt còn thiếu: CSCB_03…05
- UC-03 Cảnh báo chỉ số › [EP] Phần còn thiếu của các chỉ số khác: CSCB_06…12

### CSTL · CS Lớp trực tuyến, kết hợp (8 case)
- UC-04 Lớp trực tuyến, kết hợp › [EP] Happy path: CSTL_01
- UC-04 Lớp trực tuyến, kết hợp › [DT] Phân loại và tỉ lệ: CSTL_02…08

### CSCH · CS Nhóm xã và ngưỡng (16 case)
- UC-05 Cấu hình › [CL] Happy path: CSCH_01…03
- UC-05 Cấu hình › [BVA] Không thấp hơn mức Thông tư: CSCH_04…12
- UC-05 Cấu hình › [DT] Quyền và kỳ cũ: CSCH_13…16

STT 51/52/53 trùng hành vi 38/39/40: chỉ viết phần khác vai (happy path của cán bộ xã, phạm vi xã). Các case công thức, biên dùng XA_A để nhập, không nhân đôi theo vai.

## Bảng happy path

| STT | Vai trò | Case |
|---|---|---|
| 38 | Ban giám đốc | CSSL_01, CSSL_02 |
| 51 | Cán bộ UBND xã | CSSL_03 |
| 38/51 (xác nhận) | Lãnh đạo xã | CSSL_04, CSSL_05 |
| 39 / 52 | Ban giám đốc / cán bộ xã | CSKQ_01 / CSKQ_02 |
| 40 / 53 | Ban giám đốc / cán bộ xã | CSCB_01 / CSCB_02 |
| 41 | Ban giám đốc | CSTL_01 |
| 105 | Quản trị hệ thống | CSCH_01, CSCH_02 |

## Cách chạy

- Số liệu xã và ngưỡng tỉnh là dữ liệu dùng chung: chạy tuần tự, ghi giá trị gốc, trả lại ở «Sau case».
- Chỉ số 3 dựng bằng cách đọc lượt năm t đang có (L) và lượt t−1 đã có (T0), rồi nhập thêm L − D − T0 cho t−1 và dân số để ra đúng tỉ lệ; không cần tạo hàng trăm học viên.

## Chỗ hở

Còn mở: Q-EL-81, 82, 84, 85, 87, 88, 89, 93 (`questions_w3_20261223.md`); đã có: Q-EL-01 (tài khoản XA_A, LDXA_A, QTHT_A), Q-EL-37 (tài khoản Trung tâm không xem được), Q-EL-44 (năm học).

Đã chốt: D-30 (bỏ tick buổi có mặt duy nhất thì lượt bị trừ; số lớp chỉ số 6 cần thêm = k nhỏ nhất để (M+k)/(N+k) ≥ p). D-31 (ghi số làm tròn, chỉ chấm khi cách ngưỡng rõ ràng; thôn «thấp» và dự báo chỉ ghi nhận; dữ liệu không xóa được thì giữ lại với tiền tố, ghi CLEANUP_FAILED).

## Not covered

- STT 54, 55, 56, 57 và 42, 43 (hồ sơ minh chứng) — không thuộc STT được giao.
- Cấu hình đổi **kỳ tính** (STT 105): TT 42 cố định kỳ, spec không nêu giá trị khác được chọn; chỉ kiểm hiển thị.
- STT 110, 111, 131, 132 (mobile) — đợt 7.
- Cách tính tỉ lệ số hóa chi tiết (STT 33) — đợt khác; ở đây chỉ xem kết quả và cảnh báo.
- Ma trận control theo checklist: chưa xem được form thật (Q-EL-37).
- Liên xã, lớp vắt hai năm học: thuộc đợt khác (độ tuổi đã thêm ở đợt này cho chỉ số 3); Q-EL-44 còn mở.

## Tổng

| Sheet | Số case |
|---|---|
| CS Số liệu gốc | 22 |
| CS Kết quả 6 chỉ số | 21 |
| CS Cảnh báo chỉ số | 12 |
| CS Lớp trực tuyến, kết hợp | 8 |
| CS Nhóm xã và ngưỡng | 16 |
| **Tổng** | **79** |

Priority: P0 33 · P1 28 · P2 18.
Coverage: Happy path 11 · State transition 5 · Permission 13 · Cross-module 5 · Business rule 9 · Validation 5 · Output conformance 3 · Boundary 19 · Error handling 5 · Combination 3 · Positive 1.
