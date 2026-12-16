# Tái hiện: hồ sơ cấp tỉnh — đơn vị giữ đầu

Thời điểm: 2026-12-16 · Môi trường: https://ubmattran-caobang.ddns.net

## Kỳ vọng (đã chốt D-39 + Phuong xác nhận lại)

**Luồng tỉnh:** xuống **MTTQ xã trước** → rồi Ban dân chủ → HĐND → UBND → sở.

## Vừa làm

Admin tạo hồ sơ tay, chọn cấp **Tỉnh**, để trống «Đơn vị xử lý chính».

## Thực tế trên UAT

| Mục | Giá trị |
|---|---|
| Đơn vị giữ ngay sau tạo | **Ban dân chủ MTTQ tỉnh Cao Bằng** |
| Bước | B1 |
| Đã dọn HS test | có |

## Kết luận dễ hiểu

Quy định / ảnh luồng mới: **tỉnh phải vào MTTQ xã trước**.  
Hệ đang chạy: **vào Ban dân chủ trước** → **lệch**, chưa cấu hình theo luồng mới.

Bằng chứng kỹ thuật: `evidence.json` · id `3a258f5e-7d5e-dd63-0028-42270fef16cc`.
