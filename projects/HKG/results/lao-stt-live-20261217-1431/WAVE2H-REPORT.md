# WAVE 2h — Start meeting (fake mic)

| Case | Verdict | Note |
|---|---|---|
| LAO_LV_START_BTN | PASS | Thấy nút ເລີ່ມການປະຊຸມ |
| LAO_LV_STARTED | OBSERVED | timerMoved=false stillStartBtn=true hasStop=false · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫດການທີ່ຈະສະແດງ. ການອຳນວຍຄວາມສະດວກ Boc bang 3 04:04 - 05:30 ໃ |
| LAO_LV_STT_UI | PASS | Live STT pane · sample=Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫດການທີ່ຈະສະແດງ. ຖອດຂໍ້ຄວາມສົດ ອະນຸມັດ ອັ |
| LAO_LV_WS | OBSERVED | wsEvents=2 api=27 · wss://hopkhonggiay.ddns.net/SentVotingSignalRHub?id=7VXp8yMoWSQl2rp15QoN8A&access_token=NSL3ukKnHPweGRQqVmY6AhLWlRAyFj51oy42HDkDyEo ; wss://hopkhonggiay.ddns.net/SentMeetingSignalRHub?id=wLRYdI10mE_LbentDMq8Hg&access_token=NSL3ukKnHPweGRQqVmY6AhLWlRAyFj51oy42HDkDyEo |
| LAO_LV_01 | BLOCKED | Fake mic không thay corpus Lào — CER ≤3% chưa đo. Cần audio Lào thật + phiên đang chạy + so reference. |