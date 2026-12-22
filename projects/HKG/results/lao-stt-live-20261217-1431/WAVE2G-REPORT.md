# WAVE 2g — Join / Diễn biến 3 chiều

| Case | Verdict | Note |
|---|---|---|
| LAO_DB_ENV | PASS | url=https://imeeting.ddns.net/admin/meetings/e48c253a-7170-08bb-7911-15b1ffb02591/join status=200 · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫດການທີ່ຈະສະແດງ. ການອ |
| LAO_DB_01_LIVE | PASS | Opened ຖອດຂໍ້ຄວາມສົດ · time=true speaker=true content=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫ |
| LAO_DB_02_TL | PASS | Opened ເສັ້ນເວລາ · time=true speaker=true content=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫ |
| LAO_DB_03_SUM | PASS | Opened ສະຫຼຸບ · time=true speaker=true content=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ສະຫຼຸບ ເລືອກແບບສະຫຼຸບ ເນື້ອຫາ: Boc bang 3 ຖອດຂໍ້ຄວາ |
| LAO_DB_03_CONTENT | PASS | Có chiều nội dung/bóc (UI live STT) |
| LAO_DB_03_TIME | PASS | Có chiều thời gian (timer/timeline/date) |
| LAO_DB_03_SPEAKER | OBSERVED | Có chiều người nói (hoặc placeholder chưa gọi tên) — phiên chưa live nên chưa có SPEAKER thật |
| LAO_LV_ENV | OBSERVED | Có nút ເລີ່ມການປະຊຸມ · timerZero=true · chưa bấm start (headless không mic) — live CER BLOCKED |
| LAO_LV_LANG_UI | OBSERVED | langUI={"hasLo":false,"hasVi":false,"selects":["ເລືອກແບບສະຫຼຸບ","Boc bang 3"]} |
| LAO_DB_JOIN_CTA | PASS | CTA ເຂົ້າຮ່ວມ → https://imeeting.ddns.net/admin/meetings/e48c253a-7170-08bb-7911-15b1ffb02591/join |
| LAO_DB_NET | OBSERVED | apiHits=43 ws=13 · sample=/admin/meetings/e48c253a-7170-08bb-7911-15b1ffb02591/join ; https://hopkhonggiay.ddns.net/api/auth-server/spa-auth-config?clientUri=https:%2F%2Fimeeting.ddns.net ; https://hopkhonggiay.ddns.net/api/abp/application-configuration?includeLocalizationResources=true&culture=lo&ui-culture=lo ; https://hopkhonggiay.ddns.net/api/abp/application-localization?cultureName=lo&culture=lo&ui-culture=lo ; https://hopkhonggiay.ddns.net/odata/ObjectAssigns?%24top=500&%24skip=0&culture=lo&ui-culture=lo |
| LAO_LV_01 | BLOCKED | Live mic CER ≤3%: cần phiên Đang diễn ra + mic thật + 2 client. Headless join UI OK nhưng chưa đo CER. L-LAO-01 (#9329) vẫn chặn batch lo. |