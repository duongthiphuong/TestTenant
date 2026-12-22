# WAVE 3 — Live đa client

| Case | Verdict | Note |
|---|---|---|
| LAO_LV_02_JOIN | PASS | A+B cùng vào /join · A=true B=true · wsA=2 wsB=2 |
| LAO_LV_02 | OBSERVED | B thấy panel STT=true · A có ເລີ່ມການປະຊຸມ=false · B có start=false · (cùng account admin — viewer-only role chưa tách; stream mic thật BLOCKED) |
| LAO_LV_03 | OBSERVED | Tranh start: hasStartA=true hasStartB=true · A stillStart=false B stillStart=false · A timer=00:00:00 B timer=00:00:00 · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 1 |
| LAO_LV_06_OFF | OBSERVED | A setOffline=true |
| LAO_LV_06 | OBSERVED | A offline~30s rồi online lại · A còn /join=true · B trong offline: Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ · sau: A=Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງ B=Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງ |
| LAO_LV_07 | PASS | Đóng tab A · B còn join=true url=https://imeeting.ddns.net/admin/meetings/e48c253a-7170-08bb-7911-15b1ffb02591/join · Boc bang 3 16/12/2026 04:04 - 05:30 00:00:00 ເຜີຍແຜ່ແລ້ວ ຍັງບໍ່ໄດ້ເອີ້ນຊື່ ຖອດຂໍ້ຄວາມສົດ ເສັ້ນເວລາ 17/12 Tất cả Thủ công |
| LAO_DB_07 | BLOCKED | Không thấy nút sửa transcript (thư ký) trên UI hiện tại |
| LAO_DB_08 | BLOCKED | Chưa có user member riêng (cùng admin) — không tách quyền member không sửa. Cần alias userB. |
| LAO_DB_04 | BLOCKED | Gắn transcript ↔ mục agenda chưa đo được trong live (chưa start phiên + chưa đổi mục). Tab agenda sample=Boc bang 3 16/12/2026 04:04 - 05:30 ເຜີຍແຜ່ແລ້ວ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກະສານການປະຊຸມ ແບບສຳຫຼວດ ຜູ້ເຂົ້າຮ່ວມ ເອກະສານສ່ວນຕົວ ບໍ່ມີຫຍັງຈະສະແດງ · hasCue=false |