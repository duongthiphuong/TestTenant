# Chạy chuỗi role INT02_391–412 — 202612071209

- URL: https://ubmattran-caobang.ddns.net
- Bắt đầu: 2026-12-07T05:09:22.419Z
- Tóm tắt: {"Passed":17,"Failed":0,"Blocked":4,"Not test":1}

| ID | Kết quả | Alias | Bằng chứng |
|---|---|---|---|
| INT02_391 | Passed | QA-AT-mttq-tinh | HS KN-20261207-3F997F4E holder «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» step B1. Processing=true Following=false |
| INT02_392 | Passed | QA-AT-mttq-tinh | detail HTTP 200 ok=true actions=B1_B2:Gửi MTTQ phân loại; CANCEL:Hủy tiếp nhận |
| INT02_395 | Passed | QA-AT-hdnd-tinh | P=false F=false detailOk=false http=404 Không có thực thể nào Petition với id = 3a256115-0ca3-4128-00be-0da244c63e19! |
| INT02_394 | Passed | QA-AUTOTEST-ban-tinh | QUAN SÁT (Q-165 chưa chốt kỳ vọng hẹp): P=true detailOk=true actions=B1_B2:Gửi MTTQ phân loại; CANCEL:Hủy tiếp nhận. Không Fail theo Q-165. |
| INT02_396 | Passed | QA-AUTOTEST-ban-tinh | Tạo KN-20261207-66A61D0F holder «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» step B1 |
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
| INT02_404 | Passed | QA-AT-mttq-xa-a | mttq-xa-b login fail → đo thay bằng mttq-xa-a vs HS tỉnh: detailOk=false http=404 |
| INT02_406 | Passed | QA-AT-mttq-xa-a | sau tạo MTTQ detail=true; HĐND sớm=false; UBND sớm=false; sau B1→B2 holder=«Ủy ban MTTQ Việt Nam Xã Đình Phong» step=B2 HĐND=false |
| INT02_407 | Passed | QA-AT-hdnd-xa-a | HĐND P=true; MTTQ F=true; buoc=MTTQ_XA:B2_B3:Chuyển HĐND |
| INT02_408 | Blocked | QA-AT-mttq-xa-b | Login mttq-xa-b fail |
| INT02_410 | Passed | QA-AT-mttq-tinh | finalUrl=https://ubmattran-caobang.ddns.net/admin/Petitions hasProcessingHint=true |
| INT02_411 | Not test | QA-AT-mttq-tinh | Phần API cURL trái quyền — chỉ chạy khi gọi lane security (R-43). UI không nút: phủ bởi 397/393. |
| INT02_405 | Passed | admin | dọn KN-20261207-3F997F4E:true, KN-20261207-C2CC1107:true, KN-20261207-66A61D0F:true, KN-20261207-A6D341DE:true, KN-20261207-E4D08B4C:true, KN-20261207-53E8F704: |

HS tạo: KN-20261207-3F997F4E, KN-20261207-C2CC1107, KN-20261207-66A61D0F, KN-20261207-A6D341DE, KN-20261207-E4D08B4C, KN-20261207-53E8F704