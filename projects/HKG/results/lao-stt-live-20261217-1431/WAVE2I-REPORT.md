# WAVE 2i — Live STT 3 chiều

| Case | Verdict | Note |
|---|---|---|
| LAO_DB_01 | PASS | Nội dung bóc (Lào script) trên live STT · segs=1 |
| LAO_DB_02 | PASS | Timestamp trên segment · sample=03:29:44 PM |
| LAO_DB_03 | PASS | 3 chiều cùng lúc · speaker=true content=true time=true · [{"n":"1","speaker":"ຜູ້ເວົ້າ","time":"03:29:44 PM","text":"ອາລໍ ອາລໍ ອາລໍ"}] |
| LAO_LOC_MIX | FAIL | UI Lào nhưng còn nhãn Việt: Người nói / Tất cả / Thủ công / Hệ thống (live STT + timeline filters) |
| LAO_DB_TS_GLITCH | FAIL | Timestamp phụ dạng 29956829:xx — nghi bug format offset |
| LAO_LV_STT_START | OBSERVED | Click ເລີ່ມ STT · recordingCue=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫດການທີ່ຈະສະແດງ. ຖອດຂ |
| LAO_LV_01 | BLOCKED | CER≤3% live: có segment Lào sẵn (post-session) nhưng chưa đo CER có reference. Batch lo vẫn #9329. |