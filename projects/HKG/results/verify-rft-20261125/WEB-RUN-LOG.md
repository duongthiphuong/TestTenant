# Verify RFT web — 2026-11-25T16:04:56.3536832+07:00


## #8350 HKG_GME_77
```
CMD: node --use-system-ca projects/HKG/run-wave6-gme-p2.js HKG_GME_77
✓ measurement-integrity selftest: 29 đạt, 0 hỏng
self-test: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)
[BLOCKED] HKG_GME_77 — Ngoại lệ khi chạy: FEATURE: form Cập nhật phiên họp không còn nút «Tải lên giấy mời» (tabs: Thông tin phiên họp · Nội dung phiên họp · Tài liệu · Phiếu lấy ý ki
Báo cáo: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w6-gme-p2-2026-11-25T09-04-58
```
exit=0 elapsed_s=33

## #8449 HKG_DSP_35
```
CMD: node --use-system-ca projects/HKG/run-w2-dsp-rest.js HKG_DSP_35
selftest 2/2 · lọc mẫu 4/4
env ĐẠT — mở /admin/meetings, có bearer https://imeeting.ddns.net/admin/meetings
HKG_DSP_35 BLOCKED | lỗi dụng cụ/UI: locator.fill: Timeout 30000ms exceeded.
HKG_DSP_51 NOT-RUN | XSS (thẻ HTML) — NOT-RUN, không chạy (chưa gọi --security)
sót TOKEN này: 0 C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w2-dsp-rest-2026-11-25T09-05-30
```
exit=0 elapsed_s=421

## #8362 HKG_PH_95
```
CMD: node --use-system-ca projects/HKG/run-w1-p2-ph.js
node:internal/process/promises:394
    triggerUncaughtException(err, true /* fromPromise */);
    ^
System.Management.Automation.RemoteException
page.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('input[name="LoginInput.UserNameOrEmailAddress"]')
    - locator resolved to <input readonly value="" type="text" data-val="true" maxlength="256" autocomplete="off" spellcheck="false" class="form-control" autocapitalize="none" data-val-length-max="256" placeholder="Tên đăng nhập hoặc email" id="LoginInput_UserNameOrEmailAddress" name="LoginInput.UserNameOrEmailAddress" onfocus="this.removeAttribute('readonly')" data-val-required="Trường Tên đăng nhập hoặc email là bắt buộc." data-val-length="Trường Tên đăng nhập hoặc email phải là một chuỗi với độ dài tối đa là 256."/>
    - fill("admin")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    58 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms
System.Management.Automation.RemoteException
    at ctx.login (C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\run-w1-lib.js:100:13)
    at async C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\run-w1-p2-ph.js:30:68 {
  log: [
    `  - waiting for locator('input[name="LoginInput.UserNameOrEmailAddress"]')`,
    `    - locator resolved to <input readonly value="" type="text" data-val="true" maxlength="256" autocomplete="off" spellcheck="false" class="form-control" autocapitalize="none" data-val-length-max="256" placeholder="Tên đăng nhập hoặc email" id="LoginInput_UserNameOrEmailAddress" name="LoginInput.UserNameOrEmailAddress" onfocus="this.removeAttribute('readonly')" data-val-required="Trường Tên đăng nhập hoặc email là bắt buộc." data-val-length="Trường Tên đăng nhập hoặc email phải là một chuỗi với độ dài tối đa là 256."/>`,
    '    - fill("admin")',
    '  - attempting fill action',
    '    2 × waiting for element to be visible, enabled and editable',
    '      - element is not editable',
    '    - retrying fill action',
    '    - waiting 20ms',
    '    2 × waiting for element to be visible, enabled and editable',
    '      - element is not editable',
    '    - retrying fill action',
    '      - waiting 100ms',
    '    58 × waiting for element to be visible, enabled and editable',
    '       - element is not editable',
    '     - retrying fill action',
    '       - waiting 500ms'
  ],
  name: 'TimeoutError'
}
System.Management.Automation.RemoteException
Node.js v24.22.1
```
exit=1 elapsed_s=42

## #8353 HKG_TLC_18
```
CMD: node --use-system-ca projects/HKG/run-wave4-s1.js TLC_18
  ↻ HKG_TLC_18: «không thấy nút Thêm chủ đề/nhóm trên tab Tài liệu» — thử lại 1 lần
[BLOCKED] HKG_TLC_18 — lỗi: không thấy nút Thêm chủ đề/nhóm trên tab Tài liệu
TỔNG {"BLOCKED":1} C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w4-s1-2026-11-25T09-13-13
```
exit=0 elapsed_s=36

## #8373 HKG_PLB_39,42
```
CMD: node --use-system-ca projects/HKG/run-w5-plb.js HKG_PLB_39,HKG_PLB_42
self-test: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5
FATAL Error: SAI HỆ: đang bắn vào "https://imeeting.ddns.net" nhưng dự kiến "https://hopkhonggiay.ddns.net".
  Chạy nhầm hệ KHÔNG làm script chết — nó cho ra một báo cáo hợp lý và sai.
  Sửa biến môi trường base URL, hoặc sửa target dự kiến nếu đổi hệ là có chủ đích.
    at xacNhanDungHe (C:\Users\PCTEST\Downloads\TestTenant\shared\measurement-integrity\dau-van-tay.js:92:11)
    at C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\run-w5-plb.js:136:3
    at Object.<anonymous> (C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\run-w5-plb.js:283:3)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)
    at Object..js (node:internal/modules/cjs/loader:2060:10)
    at Module.load (node:internal/modules/cjs/loader:1651:32)
    at Module._load (node:internal/modules/cjs/loader:1443:12)
    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47
```
exit=1 elapsed_s=1

## #8423 HKG_MP_18,MP_32
```
CMD: node --use-system-ca projects/HKG/run-wave5.js P1,P2 HKG_MP_18,HKG_MP_32
▶ MP_32 P1
  → PASS 
── xong mức P1: {"PASS":1}
▶ MP_18 P2
  → PASS 
── xong mức P2: {"PASS":1}
Báo cáo: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\w5-P1P2-2026-11-25T09-13-49\BATCH-REPORT.md
```
exit=0 elapsed_s=84

## #8423 probe-mp-early
```
CMD: node --use-system-ca projects/HKG/probe-mp-early-validation.cjs
{
  "out": "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\HKG\\results\\probe-mp-early-val-2026-11-25T09-15-13",
  "summary": {
    "anyEarlyError": true,
    "maxRed": 2,
    "byStep": [
      {
        "id": "mo-form",
        "red": 0,
        "msgs": [],
        "redLabels": [],
        "hints": [
          {
            "cls": "qc-text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "*"
          },
          {
            "cls": "text-danger",
            "text": "*"
          }
        ]
      },
      {
        "id": "nhap-tieu-de",
        "red": 1,
        "msgs": [
          "Nội dung biểu quyết không được để trống"
        ],
        "redLabels": [],
        "hints": [
          {
            "cls": "qc-text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "*"
          },
          {
            "cls": "text-danger",
            "text": "*"
          },
          {
            "cls": "form-group radius-input error-input",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "Nội dung biểu quyết không được để trống"
          }
        ]
      },
      {
        "id": "nhap-mo-ta",
        "red": 1,
        "msgs": [
          "Nội dung biểu quyết không được để trống"
        ],
        "redLabels": [],
        "hints": [
          {
            "cls": "qc-text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "*"
          },
          {
            "cls": "text-danger",
            "text": "*"
          },
          {
            "cls": "form-group radius-input error-input",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "Nội dung biểu quyết không được để trống"
          }
        ]
      },
      {
        "id": "nhap-noi-dung",
        "red": 0,
        "msgs": [],
        "redLabels": [],
        "hints": [
          {
            "cls": "qc-text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "*"
          },
          {
            "cls": "text-danger",
            "text": "*"
          }
        ]
      },
      {
        "id": "doi-loai",
        "red": 2,
        "msgs": [
          "Nội dung phương án không được bỏ trống"
        ],
        "redLabels": [
          "answer_7fe814b5-90dd-4226-26b1-cf394c79a85f",
          "answer_72bfc4c8-e13b-53e9-b08f-f87b2cbca9ac"
        ],
        "hints": [
          {
            "cls": "qc-text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "*"
          },
          {
            "cls": "text-danger",
            "text": "*"
          },
          {
            "cls": "ant-input css-1y106cm ant-input-outlined ant-input-status-error css-var-r15 ant-input-css-var ant-in",
            "text": ""
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "Nội dung phương án không được bỏ trống"
          },
          {
            "cls": "ant-input css-1y106cm ant-input-outlined ant-input-status-error css-var-r15 ant-input-css-var ant-in",
            "text": ""
          }
        ]
      },
      {
        "id": "nhap-phuong-an",
        "red": 1,
        "msgs": [
          "Nội dung phương án không được bỏ trống"
        ],
        "redLabels": [
          "answer_72bfc4c8-e13b-53e9-b08f-f87b2cbca9ac"
        ],
        "hints": [
          {
            "cls": "qc-text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "*"
          },
          {
            "cls": "text-danger",
            "text": "*"
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-input css-1y106cm ant-input-outlined ant-input-status-error css-var-r15 ant-input-css-var ant-in",
            "text": ""
          },
          {
            "cls": "ant-btn css-1y106cm css-var-r15 ant-btn-primary ant-btn-dangerous ant-btn-color-dangerous ant-btn-va",
            "text": ""
          },
          {
            "cls": "ant-typography ant-typography-danger css-1y106cm css-var-r15",
            "text": "Nội dung phương án không được bỏ trống"
          }
        ]
      }
    ]
  }
}
```
exit=0 elapsed_s=21

## #8517 HKG_DBP_61
```
CMD: node --use-system-ca projects/HKG/run-wave3-db.js
Đơn vị cấu hình 00003.00001.00003 không còn; seed dùng 00001
  [DB_B] chờ 235s tới giờ bắt đầu
[RECORDED] HKG_DBP_61 — Lý do từ chối phát biểu 5.000 ký tự (ghi nhận): đã từ chối
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\wave3-db-rerun-2026-11-25T09-15-35
┌─────────┬──────────────┬────────────┬───────┐
│ (index) │ id           │ status     │ cause │
├─────────┼──────────────┼────────────┼───────┤
│ 0       │ 'HKG_DBP_61' │ 'RECORDED' │ ''    │
└─────────┴──────────────┴────────────┴───────┘
[{"title":"QA-AUTOTEST DB_B <RUN_ID>","steps":["deletes:403","cancel:200","deletes:204"],"left":0,"verdict":"sạch"},{"sweepSauCung":0}]
```
exit=0 elapsed_s=397

## #8348 HKG_PLQ_86
```
CMD: node --use-system-ca projects/HKG/_run-w5-ids.js HKG_PLQ_86
C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\w5-handlers-plb.js:8
  const { goList, search, rowInfo, clickRow, toasts, confirmShown, clickBtn, respOf, norm, ROUTE } = H0._h;
          ^
System.Management.Automation.RemoteException
TypeError: Cannot destructure property 'goList' of 'H0._h' as it is undefined.
    at module.exports (C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\w5-handlers-plb.js:8:11)
    at Object.<anonymous> (C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\_run-w5-ids.js:15:33)
    at Module._compile (node:internal/modules/cjs/loader:1929:14)
    at Object..js (node:internal/modules/cjs/loader:2060:10)
    at Module.load (node:internal/modules/cjs/loader:1651:32)
    at Module._load (node:internal/modules/cjs/loader:1443:12)
    at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47
System.Management.Automation.RemoteException
Node.js v24.22.1
```
exit=1 elapsed_s=1

## #8422+#8424 early-probes
```
CMD: node --use-system-ca projects/HKG/probe-early-val-plq-email.cjs
locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Thêm mới/ }).first()
System.Management.Automation.RemoteException
    at C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\probe-early-val-plq-email.cjs:69:64 {
  log: [
    "  - waiting for getByRole('button', { name: /Thêm mới/ }).first()"
  ],
  name: 'TimeoutError'
}
```
exit=1 elapsed_s=49
