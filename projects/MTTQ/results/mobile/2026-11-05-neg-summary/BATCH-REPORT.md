# Báo cáo — MTTQ App MuMu · negative / toast

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net`
- App: `caobang.mttq.langnghedannoi` **1.0.4** / 9096 · MuMu `127.0.0.1:16384`
- Alias: `dan_A` (re-login sau MN1) · **không** gửi MK sai vào TK thật
- Runs: `…0645355` (MN3) · `…0894206` (MN1+MN2)
- Self-test: ĐẠT

## Tiến độ hợp nhất
**PASS 12 · FAIL 0 · BLOCKED 0**

| Wave | Case | Kết quả | Message / ghi chú chính |
|---|---|---|---|
| MN1 | MN1_00 guest | PASS | Logout UI → guest |
| MN1 | MN1_01 user giả | PASS | «Tên đăng nhập hoặc mật khẩu không đúng!» |
| MN1 | MN1_02 trống user | PASS | «Bắt buộc» · vẫn form ĐN |
| MN1 | MN1_03 trống MK | PASS | «Bắt buộc» · vẫn form ĐN |
| MN1 | MN1_04 re-login | PASS | session `dan_A` khôi phục |
| MN2 | MN2_01 mã không tồn tại | PASS | màn tra cứu · không mở HS thật (`TC-20990101-NOPE`) |
| MN2 | MN2_02 trống mã | PASS | không mở HS thật |
| MN2 | MN2_03 mã rác | PASS | `@@@INVALID@@@` · không mở HS thật |
| MN3 | MN3_01 thiếu đối tượng | PASS | «Vui lòng chọn đối tượng.» |
| MN3 | MN3_02 trống nội dung | PASS | «Vui lòng nhập nội dung kiến nghị.» |
| MN3 | MN3_03 captcha sai | PASS | vẫn màn xác minh · không sinh mã KN |

## Evidence
- Auth: `results/mobile/2026-11-05-neg-mumu-1793850894206/evidence/`
- Form: `results/mobile/2026-11-05-neg-mumu-1793850645355/evidence/`

## Dọn dẹp
- Không tạo hồ sơ thành công trong negative (MN3_03 bị chặn captcha).

## Runner
```bash
node projects/MTTQ/testcases/_run-mobile-negative-waves.mjs
node projects/MTTQ/testcases/_run-mobile-negative-waves.mjs --wave=MN1,MN2
```
