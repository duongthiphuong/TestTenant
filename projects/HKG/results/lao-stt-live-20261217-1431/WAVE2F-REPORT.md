# WAVE 2f — Meeting routes

| Case | Verdict | Note |
|---|---|---|
| LAO_API_JSON | OBSERVED | /api/app/meetings?MaxResultCount=20→200/text/html ; /api/app/meeting?MaxResultCount=20→200/text/html ; /api/meetings?MaxResultCount=20→200/text/html ; /api/abp/application-configuration→200/text/html · tokenKey=oidc.user:https://hopkhonggiay.ddns.net:imeeting |
| LAO_OPEN | PASS | /information · tabs=(none) · Boc bang 3 16/12/2026 04:04 - 05:30 ເຜີຍແຜ່ແລ້ວ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກະສານການປະຊຸມ ແບບສຳຫຼວດ ຜູ້ເຂົ້າຮ່ວມ ເອກະສານສ່ວນຕົ |
| LAO_OPEN | PASS | /join · tabs=ຖອດຂໍ້ຄວາມສົດ · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công |
| LAO_OPEN | PASS | /copy · tabs=(none) · ການປະຊຸມ ສ້າງ ສ້າງການປະຊຸມ AD ສ້າງໂດຍ admin ຮ່າງ ຂໍ້ມູນການປະຊຸມ ລຳດັບວິທະການປະຊຸມ ເອກະສານ ແບບສຳຫຼວດ ແຜນທີ່ນັ່ງ ເບິ່ງຕົວຢ |
| LAO_ROUTE_MAP | PASS | Routes OK: information, join, copy |
| LAO_INFO_OTHER | PASS | 254c253a… status=200 · QA-AUTOTEST 202612031033-P6816 DSP_60 CB 24/12/2026 09:00 - 11:00 ຖືກຍົກເລີກ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກ |
| LAO_INFO_OTHER | PASS | 2a4c253a… status=200 · QA-AUTOTEST 202612031033-P6816 DSP_60 DH 26/12/2026 09:00 - 11:00 ຖືກຍົກເລີກ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກ |
| LAO_INFO_OTHER | PASS | 2c4c253a… status=200 · QA-AUTOTEST 202612031033-P6816 DSP_81 27/12/2026 09:00 - 11:00 ຖືກຍົກເລີກ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກະສາ |
| LAO_ACTION_TIPS | PASS | [{"i":0,"tip":["ການບໍລິຫານ","ການບໍລິຫານ"],"aria":"ການບໍລິຫານ","title":null},{"i":1,"tip":["ການບໍລິຫານ","ການບໍລິຫານ"],"aria":"setting","title":null},{"i":2,"tip":["ການບໍລິຫານ","Copy","Copy"],"aria":"Copy","title":null},{"i":3,"tip":["ການບໍລິຫານ","Copy","Copy"],"aria":"copy","title":null},{"i":4,"tip" |
| LAO_DB_JOIN | OBSERVED | Fallback click #2 → https://imeeting.ddns.net/admin/meetings/e48c253a-7170-08bb-7911-15b1ffb02591/copy |