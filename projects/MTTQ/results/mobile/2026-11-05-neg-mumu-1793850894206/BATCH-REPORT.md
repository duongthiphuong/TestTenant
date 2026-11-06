# Báo cáo — MTTQ App MuMu negative

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net` (đối chiếu `https://ubmattran-caobang.ddns.net`)
- App: `caobang.mttq.langnghedannoi` · 1.0.4/9096 · 2026-11-05 10:25:34
- Máy: MuMu `127.0.0.1:16384` · alias seed `dan_A` (không dùng MK sai trên TK thật)
- Run: `2026-11-05-neg-mumu-1793850894206` · 2026-11-05T03:54:54.206Z → 2026-11-05T03:58:40.494Z
- Phạm vi: dân · lane ui negative/toast

## Tiến độ
- PASS 8 · FAIL 0 · BLOCKED 0 · tổng 8

## Theo wave
- **MN1**: P5/F0/B0 — MN1_00=PASS, MN1_01=PASS, MN1_02=PASS, MN1_03=PASS, MN1_04=PASS
- **MN2**: P3/F0/B0 — MN2_01=PASS, MN2_02=PASS, MN2_03=PASS

## Chi tiết
| ID | Wave | KQ | Ghi chú | Evidence |
|---|---|---|---|---|
| MN1_00 | MN1 | **PASS** | Guest sẵn · mode=logout-ui | evidence/mn1_00_guest.png |
| MN1_01 | MN1 | **PASS** | user giả · stillLogin=true · Lắng nghe dân nói Lắng nghe dân nói Đăng nhập khong.ton.tai.qa.mumu •••••••••••••• Ghi nhớ đăng nhập Quên mật khẩu? Quên mật khẩu? Tên đăng nhập hoặc mật khẩu không đúng!  | evidence/mn1_01_after.png |
| MN1_02 | MN1 | **PASS** | trống user · stillLogin=true · Lắng nghe dân nói Lắng nghe dân nói Đăng nhập Bắt buộc ••••••••• Ghi nhớ đăng nhập Quên mật khẩu? Quên mật khẩu? Tên đăng nhập hoặc mật khẩu không đúng! Đăng nhập Đăng k | evidence/mn1_02_after.png |
| MN1_03 | MN1 | **PASS** | trống MK · stillLogin=true · Lắng nghe dân nói Lắng nghe dân nói Đăng nhập khong.ton.tai.qa.mumu Bắt buộc Ghi nhớ đăng nhập Quên mật khẩu? Quên mật khẩu? Tên đăng nhập hoặc mật khẩu không đúng! Đăng n | evidence/mn1_03_after.png |
| MN1_04 | MN1 | **PASS** | re-login dan_A để tiếp MN2/MN3 · ok=true | evidence/mn1_relogin_after.png |
| MN2_01 | MN2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình và kết quả công khai. TC-20990101-NOPE Tra cứu Trang chủ Tab 1 trong t | evidence/mn2_01_result.png |
| MN2_02 | MN2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Tra cứu Gửi kiến nghị Kiến nghị của tôi Tin tức Hồ sơ cá nhân Tin nổi bật Xem tất cả 01 Phó Chủ tịch Thường trực Ủy ban MTTQ tỉnh Vũ Khắc Quang dự Đại hội đại biểu  | evidence/mn2_02_empty.png |
| MN2_03 | MN2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình và kết quả công khai. @@@INVALID@@@ Tra cứu Trang chủ Tab 1 trong tổng | evidence/mn2_03_junk.png |

## Bài học
| # | Quan sát | Đề xuất |
|---|---|---|
| N1 | Negative đăng nhập chỉ dùng user giả — không brute TK thật | Giữ luật lockout account.md |
| N2 | Form gửi bước 1 bắt đối tượng — message «Vui lòng chọn đối tượng.» | Case A_GUI_* app |