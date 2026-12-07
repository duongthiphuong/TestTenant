# Đo holder sau CreateManual cấp tỉnh — 202612071403

- URL: https://ubmattran-caobang.ddns.net
- Luật: R-11 (được tạo: MTTQ · Ban · 3 admin)

| Vai | User | Login | Tạo được | Holder sau tạo | Step | Ghi chú |
|---|---|---|---|---|---|---|
| ADMIN | admin | true | true | HĐND tỉnh Cao Bằng | B1 |  |
| ADMIN_SUPER | QA-AT-admin-super | true | true | HĐND tỉnh Cao Bằng | B1 |  |
| ADMIN_HDND | QA-AT-admin-hdnd | true | true | HĐND tỉnh Cao Bằng | B1 |  |
| ADMIN_UBND | QA-AT-admin-ubnd | true | true | Sở Nội vụ | B5 |  |
| MTTQ_TINH | QA-AT-mttq-tinh | true | true | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | B1 |  |
| BAN_TINH | QA-AUTOTEST-ban-tinh | true | true | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | B1 |  |
| MTTQ_XA | QA-AT-mttq-xa-a | true | true | Ủy ban MTTQ Việt Nam Xã Đình Phong | B1 | thử cấp tỉnh nếu form cho |
| BAN_XA | QA-AUTOTEST-ban-xa | false | false | — | — | status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login |
| HDND_TINH | QA-AT-hdnd-tinh | true | false | — | — | form bị chặn 200 https://ubmattran-caobang.ddns.net/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FPetitions%2FCreateMa |
| UBND_TINH | QA-AT-ubnd-tinh | true | false | — | — | form bị chặn 200 https://ubmattran-caobang.ddns.net/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FPetitions%2FCreateMa |
| SO | QA-AT-songanh | true | false | — | — | form bị chặn 200 https://ubmattran-caobang.ddns.net/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FPetitions%2FCreateMa |

## Cleanup
- KN-20261207-F45DD0BA: deleted=false
- KN-20261207-1FEF3D2C: deleted=false
- KN-20261207-DB4DB086: deleted=false
- KN-20261207-B8BA8CC3: deleted=false
- KN-20261207-A4A04A5A: deleted=false
- KN-20261207-93701869: deleted=false
- KN-20261207-7C9B7C6E: deleted=false
