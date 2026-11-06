# Báo cáo — MTTQ App MuMu negative

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net` (đối chiếu `https://ubmattran-caobang.ddns.net`)
- App: `caobang.mttq.langnghedannoi` · 1.0.4/9096 · 2026-11-05 10:25:34
- Máy: MuMu `127.0.0.1:16384` · alias seed `dan_A` (không dùng MK sai trên TK thật)
- Run: `2026-11-05-neg-mumu-1793850645355` · 2026-11-05T03:50:45.355Z → 2026-11-05T03:54:06.232Z
- Phạm vi: dân · lane ui negative/toast

## Tiến độ
- PASS 5 · FAIL 0 · BLOCKED 5 · tổng 10

## Theo wave
- **MN1**: P0/F0/B4 — MN1_01=BLOCKED, MN1_02=BLOCKED, MN1_03=BLOCKED, MN1_04=BLOCKED
- **MN2**: P2/F0/B1 — MN2_01=BLOCKED, MN2_02=PASS, MN2_03=PASS
- **MN3**: P3/F0/B0 — MN3_01=PASS, MN3_02=PASS, MN3_03=PASS

## Chi tiết
| ID | Wave | KQ | Ghi chú | Evidence |
|---|---|---|---|---|
| MN1_01 | MN1 | **BLOCKED** | Không về được guest (mode=logout-ui) | evidence/mn1_00_guest.png |
| MN1_02 | MN1 | **BLOCKED** | Không về được guest (mode=logout-ui) | evidence/mn1_00_guest.png |
| MN1_03 | MN1 | **BLOCKED** | Không về được guest (mode=logout-ui) | evidence/mn1_00_guest.png |
| MN1_04 | MN1 | **BLOCKED** | Không về được guest (mode=logout-ui) | evidence/mn1_00_guest.png |
| MN2_01 | MN2 | **BLOCKED** | Không có ô mã | evidence/mn2_00_home.png |
| MN2_02 | MN2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Tra cứu Gửi kiến nghị Kiến nghị của tôi Tin tức Hồ sơ cá nhân Tin nổi bật Xem tất cả 01 Phó Chủ tịch Thường trực Ủy ban MTTQ tỉnh Vũ Khắc Quang dự Đại hội đại biểu  | evidence/mn2_02_empty.png |
| MN2_03 | MN2 | **PASS** | Lắng nghe dân nói Lắng nghe dân nói Quay lại Tra cứu hồ sơ Nhập mã tra cứu được cấp khi gửi phản ánh, kiến nghị để xem tiến trình và kết quả công khai. @@@INVALID@@@ Tra cứu Trang chủ Tab 1 trong tổng | evidence/mn2_03_junk.png |
| MN3_01 | MN3 | **PASS** | Gửi phản ánh, kiến nghị 1 2 3 Lưu ý khi gửi phản ánh, kiến nghị: • Nội dung phản ánh phải trung thực, chính xác, có căn cứ rõ ràng. • Ghi rõ địa điểm, thời gian xảy ra sự việc. • Không sử dụng ngôn từ | evidence/mn3_01_after.png |
| MN3_02 | MN3 | **PASS** | Gửi phản ánh, kiến nghị 1 2 3 Nội dung Chọn tệp minh chứng (0/5) Quay lại Tiếp tục Vui lòng nhập nội dung kiến nghị. Trang chủ Tab 1 trong tổng số 4 Thông báo Tab 2 trong tổng số 4 Gửi kiến nghị Tab 3 | evidence/mn3_02_after.png |
| MN3_03 | MN3 | **PASS** | Gửi phản ánh, kiến nghị 1 2 3 Xác nhận thông tin Kiểm tra lại thông tin trước khi gửi. Sau khi gửi bạn sẽ nhận mã tra cứu hồ sơ. Hình thức Công khai tên người gửi Họ và tên QA Autofill DanA Số điện th | evidence/mn3_03_after.png |

## Bài học
| # | Quan sát | Đề xuất |
|---|---|---|
| N1 | Negative đăng nhập chỉ dùng user giả — không brute TK thật | Giữ luật lockout account.md |
| N2 | Form gửi bước 1 bắt đối tượng — message «Vui lòng chọn đối tượng.» | Case A_GUI_* app |