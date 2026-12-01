# CCU CongDuc payment — 01-qr-cong-duc · N người tạo QR công đức (product → sandbox client Công Đức QC)

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).

## Dấu vân tay môi trường
- Product URL: https://congduc-qc.qchub.vn
- Sandbox URL: https://vietinbank-simulator.ddns.me
- Sandbox client: Công Đức QC
- Penny URL: https://penny.qchub.vn
- env: product-qc
- Thời điểm: 2026-12-01T09:10:58.543Z
- Alias product: host_admin_qc
- Alias sandbox: vtb_sim_admin
- Unique identities / VU max: 30
- Scenario: 01-qr-cong-duc
- Label CCU: CCU thật · API public create QR

## Ramp VU=30

- n=30 · ok=30 · errors=0 · errorRate=0.0%
- p50=1205ms · p95=1551ms · max=1784ms · min=604ms
- byStatus: `{"200":30}`
- Ghi chú: POST /cong-duc-online/create; sample intentId=cd-e68dd5bb74e74e44a3fa9f42b8881d2f,cd-2b34c9c6f03e453f9e8aa7a0e209291d,cd-82351d5ae4964596aa7dcf864cbda7f7,cd-f23684a9d504413ab11a0069f66e72b7,cd-ed43830bfb5d4a43abad4789137f5211; sandboxClient=Công Đức QC

## Cleanup
```json
{
  "mode": "list-only",
  "reason": "Không có API xóa intent/bill công đức online trên product-qc (quan sát probe). QR hết hạn theo UI (~15 phút).",
  "intentIds": [
    "cd-82d00b4b0c2d4e558eed1eeaa1cf1e89",
    "cd-f23684a9d504413ab11a0069f66e72b7",
    "cd-3bd1107c530d4832b30c1b46f4302eeb",
    "cd-82351d5ae4964596aa7dcf864cbda7f7",
    "cd-9e4241f71ee64bf7a555952479d471ec",
    "cd-74146a00eea44053abe30d94899550fc",
    "cd-ed43830bfb5d4a43abad4789137f5211",
    "cd-77f30ec8adf642079c3ae874127f158d",
    "cd-d24dd3a2bada4c02b51130b79da5bb7b",
    "cd-7aecef3cc76241019b380f1fcb66df9f",
    "cd-0c140375e63e4129946ae43677a65cfb",
    "cd-c2ed86c0135e465c9a1ee27850707517",
    "cd-fa0b0aefb26f476f97faccf989a57e2e",
    "cd-7574d677531e465b96a93e5b6c912743",
    "cd-b7e47776868a4ae28303e906aca49184",
    "cd-d604ab16744b4dc4aaf8e8e39c9c09b6",
    "cd-6859f12e5e2d4a13871b3e74101d6a96",
    "cd-e68dd5bb74e74e44a3fa9f42b8881d2f",
    "cd-2b34c9c6f03e453f9e8aa7a0e209291d",
    "cd-b2a5f2f643be4172a09aaca925842759",
    "cd-87d5b937707f469da998c89a06e6386c",
    "cd-0bc99db4aedd47e696d295cfd12ec049",
    "cd-a1110562db9a47d9bba8d520389a9f57",
    "cd-dbfef7a9291f4731a337a71ae502f4b8",
    "cd-bc5e0af3d18245a59080b66a5fe34eae",
    "cd-650f00811a25470db064d25bd21254d6",
    "cd-f1802db1088c46e0975887f2a132da7e",
    "cd-3b583581182f43789698f66fb707b28a",
    "cd-a6acc86e8cc643499ba3fef339ceaf38",
    "cd-b6a969901a5b44ea83f1f1a4a02b71f9"
  ],
  "verifiedGone": false
}
```

## Kết luận
OBSERVATION — chỉ báo số đo, không chấm SLA.
