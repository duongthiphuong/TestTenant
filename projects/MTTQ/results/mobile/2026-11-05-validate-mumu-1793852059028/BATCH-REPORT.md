# Báo cáo — MTTQ App MuMu · validate field

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net` · App `caobang.mttq.langnghedannoi` **1.0.4**/9096
- MuMu `127.0.0.1:16384` · alias `dan_A` · Run `2026-11-05-validate-mumu-1793852059028`
- 2026-11-05T04:14:19Z → 2026-11-05T04:20:30Z · recheck VAL_02 cùng ngày

## Tiến độ
- **PASS 8 · FAIL 0 · BLOCKED 0** (VAL_02 lượt đầu miss toast → recheck PASS)

## Bảng message validation (nguyên văn UI)

| Case | Kết quả | Message / hành vi |
|---|---|---|
| VAL_01 SĐT | PASS | Chỉ đọc (D-RFT-93) — gõ không đổi |
| VAL_02 thiếu đối tượng | PASS | «Vui lòng chọn đối tượng.» (`val02fix_after`) |
| VAL_03 họ tên trống | PASS | **Không chặn** — vẫn sang bước 2 |
| VAL_04 email sai format | PASS | **Không chặn** — `not-an-email` vẫn Tiếp tục |
| VAL_05 nội dung trống | PASS | «Vui lòng nhập nội dung kiến nghị.» |
| VAL_06 nội dung khoảng trắng | PASS | «Vui lòng nhập nội dung kiến nghị.» |
| VAL_07 captcha trống | PASS | Ở lại màn xác minh · không sinh mã KN |
| VAL_08 cấp giải quyết | PASS | Radio Cấp tỉnh / Cấp xã — không mô phỏng «bỏ chọn» |

## Ghi nhận (không phải bug trừ khi spec bắt buộc)
- Họ tên + email format: app **không** validate chặt trên bước 1.
- Nội dung rỗng / trắng + đối tượng + captcha: **có** chặn.

## Evidence
`projects/MTTQ/results/mobile/2026-11-05-validate-mumu-1793852059028/evidence/`

## Runner
```bash
node projects/MTTQ/testcases/_run-mobile-validate.mjs
```
