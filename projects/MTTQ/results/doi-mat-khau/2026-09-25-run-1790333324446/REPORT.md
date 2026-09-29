# REPORT — Đổi mật khẩu (DMK)

| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-25T10:49:51.817Z |
| TK fixture | `QA-AUTOTEST-dan-dmk-1790333324446` · `QA-AUTOTEST-dmk-canbo-1790333324446` |
| Tóm tắt | PASS 5 · FAIL 0 · BLOCKED 10 |

## Kết quả theo case

| ID | Status | Ghi chú |
|---|---|---|
| DMK_15 | **PASS** | L1:blocked · L2:blocked · L3:blocked |
| DMK_16 | **PASS** | đo độ mạnh: a→Yếu · abcdef→Yếu · QaAtSt→Mạnh |
| DMK_18 | **PASS** | nhập 129 → ô giữ 128 ký tự |
| DMK_17 | **PASS** | len127=127 len128=128 submit=CHAN login128=null |
| DMK_12 | **PASS** | submitOK=false url=https://ubmattran-caobang.ddns.net/admin/Home / 
        
            
        
        
             |
| DMK_20 | **BLOCKED** | INT-01 chưa buộc đổi sau ĐN / flag=true url=https://ubmattran-caobang.ddns.net/admin/Home |
| DMK_21 | **BLOCKED** | DMK_20 chưa PASS |
| DMK_22 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_23 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_24 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_25 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_26 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_27 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_28 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |
| DMK_29 | **BLOCKED** | MuMu/adb không sẵn sàng (serial 127.0.0.1:16384) |

## Cleanup
```json
{
  "skipped": false,
  "results": [
    {
      "alias": "dan",
      "user": "QA-AUTOTEST-dan-dmk-1790333324446",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "canbo",
      "user": "QA-AUTOTEST-dmk-canbo-1790333324446",
      "ok": true,
      "status": 204,
      "still": false
    },
    {
      "alias": "force",
      "user": "QA-AUTOTEST-dmk-force-1790333324446",
      "ok": false,
      "reason": "not-found"
    }
  ]
}
```

> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.