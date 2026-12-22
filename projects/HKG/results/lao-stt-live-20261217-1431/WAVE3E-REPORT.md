# WAVE 3e — Live Duyệt / Tự động (D-LAO-07)

| MID | `e48c253a-7170-08bb-7911-15b1ffb02591` (Boc bang 3) + demo `ab99253a-a238-3c83-8546-b7378e1ceab2` |

| Case | Verdict | Note |
|---|---|---|
| LAO_DB_09_BASELINE | PASS | Boc bang 3 · stt=true timelineEmpty=true · labels Duyệt=true TựĐộng=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 1 |
| LAO_DB_09_MODE_DUYET_UI | PASS | clickDuyet=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 18/12 Tất cả Thủ công |
| LAO_DB_10 | FAIL | Mode Tự động không tự đưa vào diễn biến · click=true emptyBefore=true emptyAfter=true · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 18/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫ |
| LAO_DB_10b | FAIL | Đã click duyệt nhưng tab Thủ công vẫn trống · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 18/12 Tất cả Thủ công Hệ thống ຍັງບໍ່ມີເຫດການທີ່ຈະສະແດງ. ຖອດຂ |
| LAO_DB_09_APPROVE | FAIL | Click duyệt nhưng diễn biến không đổi |
| LAO_DB_09_CHU_TRI | FAIL | chu_tri clicked=true thuCongHas=false |
| LAO_DB_09_THU_KY | FAIL | thu_ky clicked=true thuCongHas=false |
| LAO_DB_11 | PASS | thanh_vien click duyệt nhưng diễn biến không đổi (không quyền) |
| LAO_DB_NEW_SESSION_MODES | OBSERVED | Demo QA-AUTOTEST-LAO Demo 20261218045205 · Duyệt=false TựĐộng=true · stt=false empty=true |

Evidence: `evidence/W3e-*.png`