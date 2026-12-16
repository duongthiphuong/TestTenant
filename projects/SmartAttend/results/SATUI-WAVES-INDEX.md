# SmartAttend SATUI — tổng hợp waves
> Nguồn: run `all` `satui-waves-2026-12-15T17-32-45`

| Wave | Run | N | PASS | FAIL | BLOCKED | NOT_TEST |
|---|---|---:|---:|---:|---:|---:|
| W1 | `satui-waves-2026-12-15T17-32-45` | 20 | 12 | 4 | 3 | 1 |
| W2 | `satui-waves-2026-12-15T17-32-45` | 72 | 53 | 9 | 10 | 0 |
| W3 | `satui-waves-2026-12-15T17-32-45` | 44 | 33 | 5 | 5 | 1 |
| W4 | `satui-waves-2026-12-15T17-32-45` | 15 | 7 | 3 | 5 | 0 |
| W5 | `satui-waves-2026-12-15T17-32-45` | 53 | 47 | 1 | 5 | 0 |
| W6 | `satui-waves-2026-12-15T17-32-45` | 35 | 34 | 1 | 0 | 0 |
| W7 | `satui-waves-2026-12-15T17-32-45` | 24 | 18 | 2 | 4 | 0 |

## Tổng
- Case: **263/263**
- PASS **204** · FAIL **25** · BLOCKED **32** · NOT_TEST **2**

## FAIL
### W1
- SATUI_001: landing has login=false
- SATUI_002: url=https://i-attendance.ddns.net/sgddtlangson/dashboard; ssoForm=false
- SATUI_004: Exception: locator.fill: Timeout 30000ms exceeded. Call log:   - waiting for locator('#LoginInput_UserNameOrEmailAddress') 
- SATUI_008: presence=false

### W2
- SATUI_130: không thấy QA-AUTOTEST-NH-1797356358120 sau Lưu
- SATUI_132: pre QA-AUTOTEST-NH-1797356376402 không có trên lưới
- SATUI_140: không thấy QA-AUTOTEST-NH-1797356458472 sau Lưu
- SATUI_141: không thấy QA-AUTOTEST-NH-1797356471854 sau Lưu
- SATUI_145: không thấy QA-AUTOTEST-CA-1797356520362 sau Lưu
- SATUI_147: pre QA-AUTOTEST-CA-1797356538716 không có trên lưới
- SATUI_156: không thấy QA-AUTOTEST-LH-1797356590846 sau Lưu
- SATUI_158: pre QA-AUTOTEST-LH-1797356609101 không có trên lưới
- SATUI_165: pre QA-AUTOTEST-LH-1797356629230 không có trên lưới

### W3
- SATUI_064: pre QA-AUTOTEST-HS-1797356652667 không có trên lưới
- SATUI_077: h1=; ok=false; sample=
- SATUI_080: Exception: locator.fill: Timeout 30000ms exceeded. Call log:   - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):
- SATUI_082: Exception: locator.fill: Timeout 30000ms exceeded. Call log:   - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):
- SATUI_083: Exception: locator.fill: Timeout 30000ms exceeded. Call log:   - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):

### W4
- SATUI_167: Exception: page.waitForURL: Timeout 30000ms exceeded. =========================== logs =========================== waiting for navigation until "load" =========
- SATUI_173: pre QA-AUTOTEST-NV-1797356955716 không có trên lưới
- SATUI_181: h1=; ok=false; sample=

### W5
- SATUI_039: pre QA-AUTOTEST-TB-1797356988847 không có trên lưới

### W6
- SATUI_106: Exception: page.waitForURL: Timeout 30000ms exceeded. =========================== logs =========================== waiting for navigation until "load" =========

### W7
- SATUI_195: Exception: page.waitForURL: Timeout 30000ms exceeded. =========================== logs =========================== waiting for navigation until "load" =========
- SATUI_185: validation errs=[]

## BLOCKED gom nguyên nhân
- 14× DATA · Thiếu file mẫu Nhập Excel đã chốt cho môi trường
- 10× DATA · ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
- 3× ENV · Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
============
- 2× DATA · Form không điền được (thiếu danh mục?)
- 1× FEATURE · Không Thêm mới
- 1× TOOL · không có screens-meta M21
- 1× DATA · Không điền field tên