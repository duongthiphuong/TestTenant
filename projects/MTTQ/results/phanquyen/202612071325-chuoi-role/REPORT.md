# Chạy chuỗi role INT02_391–412 — 202612071325

- URL: https://ubmattran-caobang.ddns.net
- Bắt đầu: 2026-12-07T06:25:01.062Z
- Tóm tắt: {"Passed":16,"Failed":0,"Blocked":5,"Not test":1}

| ID | Kết quả | Alias | Bằng chứng |
|---|---|---|---|
| INT02_391 | Passed | QA-AT-mttq-tinh | HS KN-20261207-F8AB5BEC holder «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» step B1. Processing=true Following=false |
| INT02_392 | Passed | QA-AT-mttq-tinh | detail HTTP 200 ok=true actions=B1_B2:Gửi MTTQ phân loại; CANCEL:Hủy tiếp nhận |
| INT02_395 | Passed | QA-AT-hdnd-tinh | P=false F=false detailOk=false http=404 Không có thực thể nào Petition với id = 3a25615a-4d92-63a1-16f1-cf40f15af77a! |
| INT02_394 | Blocked | QA-AUTOTEST-ban-tinh | Sàn OK=true (Jordan #1): P=true detailOk=true http=200 actions=B1_B2:Gửi MTTQ phân loại; CANCEL:Hủy tiếp nhận. Vế phạm vi pháp lý chờ BA. |
| INT02_396 | Passed | QA-AUTOTEST-ban-tinh | Tạo KN-20261207-FFC3199D holder «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» step B1 |
| INT02_398 | Blocked | QA-AUTOTEST-ban-xa | Login fail — ở lại /Account/Login |
| INT02_399 | Blocked | QA-AUTOTEST-ban-xa | Phụ thuộc 398 |
| INT02_400 | Blocked | QA-AUTOTEST-ban-xa | Phụ thuộc 398 |
| INT02_402 | Passed | QA-AT-hdnd-tinh | holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng detailOk=false P=false |
| INT02_412 | Passed | QA-AT-hdnd-tinh | buoc=MTTQ_TINH:B2_B3:Chuyển HĐND tỉnh holder=HĐND tỉnh Cao Bằng |
| INT02_393 | Passed | QA-AT-mttq-tinh | MTTQ P=false F=true detail=true; HĐND P=true actions=B3_B2_BACK:Quay lại phân loại MTTQ;B3_B4:Chuyển UBND tỉnh |
| INT02_409 | Passed | QA-AT-mttq-tinh | P=false F=true |
| INT02_397 | Passed | QA-AUTOTEST-ban-tinh | Ban P=false F=true detail=true noForward=true actions= |
| INT02_403 | Passed | QA-AT-songanh | holder=UBND tỉnh Cao Bằng Sở detailOk=false http=404 |
| INT02_401 | Passed | multi | tới Sở ok=true UBND_TINH:B4_B5:Giao sở/ngành | MTTQ_TINH:P=false/F=true/d=true · HDND_TINH:P=false/F=true/d=true · UBND_TINH:P=false/F=true/d=true · SO:P=true/F |
| INT02_404 | Passed | QA-AT-mttq-xa-a | alias=mttq-xa-a (fallback; xa-b login fail) vs HS tỉnh @ Sở: detailOk=false http=404 |
| INT02_406 | Passed | QA-AT-mttq-xa-a | sau tạo MTTQ detail=true; HĐND sớm=false; UBND sớm=false; sau B1→B2 holder=«Ủy ban MTTQ Việt Nam Xã Đình Phong» step=B2 HĐND=false |
| INT02_407 | Passed | QA-AT-hdnd-xa-a | HĐND P=true; MTTQ F=true; buoc=MTTQ_XA:B2_B3:Chuyển HĐND |
| INT02_408 | Blocked | QA-AT-mttq-xa-b | Login mttq-xa-b fail |
| INT02_410 | Passed | QA-AT-mttq-tinh | finalUrl=https://ubmattran-caobang.ddns.net/admin/Petitions hasProcessingHint=true |
| INT02_411 | Not test | QA-AT-mttq-tinh | Jordan #4: chỉ API khi gọi lane security (R-43). UI không nút chuyển đã phủ INT02_397 — không lặp. |
| INT02_405 | Passed | admin | dọn KN-20261207-F8AB5BEC:true, KN-20261207-14357C47:true, KN-20261207-FFC3199D:true, KN-20261207-732994C6:true, KN-20261207-1617FF59:true, KN-20261207-5A44AC1B: |

HS tạo: KN-20261207-F8AB5BEC, KN-20261207-14357C47, KN-20261207-FFC3199D, KN-20261207-732994C6, KN-20261207-1617FF59, KN-20261207-5A44AC1B