# Smoke chức năng — bàn tiếp nhận công đức

**Nhãn:** OBSERVATION

## Dấu vân tay

- Product: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox: https://vietinbank-simulator.qchub.vn
- Client: Client mặc định (7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70)
- Alias: host_admin_qc / vtb_sim_admin
- Time: 2026-12-08T08:25:08.923Z
- runId: 20261208082508-n0b6iy

## Cases

| ID | Tên | outcome | ok | chi tiết |
|---|---|---|---|---|
| A1 | Tạo lệnh thu bàn tiếp nhận (auto-pay tắt) | OK | true | QR image empty — tiếp tục bằng intent/transferContent (product gap 2026-12-08) |
| A2 | Pay đúng bill (custCode) — auto tắt | FAIL_TOOL | false | Thiếu custCode — không được fallback theo amount |
| A3 | Happy auto-pay sau confirm-transfer | UNVERIFIED | true | QR image empty — tiếp tục bằng intent/transferContent (product gap 2026-12-08) |
| A4 | CK thẳng STK (Balance) | UNVERIFIED | true | L1 marker chưa thấy / L3 product không auto verify |
| RESTORE-AUTOPAY |  | OK | true |  |

## Kết luận

OBSERVATION smoke chức năng xong — có thể vào CCU nếu cửa sổ tải mở.
