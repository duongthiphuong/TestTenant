# WAVE 3c — Diễn biến HKG + roles (phần còn dở)

| Case | Verdict | Note |
|---|---|---|
| LAO_DB_04_AGENDA_PRESENT | FAIL | 2 mục agenda trên information · m1=false m2=false · ຂໍ້ມູນການປະຊຸມ ຮ່າງ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກະສານການປະຊຸມ ແບບສຳຫຼວດ ຜູ້ເຂົ້າຮ່ວມ ເອກະສານສ່ວນຕົວ ຂໍ້ມູນການປະຊຸມ ປະທານ ເລຂາທ |
| LAO_DB_04 | BLOCKED | Không đủ dữ liệu · agendaItems=false agendaOnJoin=false |
| LAO_LV_03_ROLE_START | OBSERVED | chu_tri hasStart=false(vis=false) · thanh_vien hasStart=false(vis=false) · gợi ý C nếu chỉ chu_tri |
| LAO_LV_03_CONTEST | OBSERVED | Sau click: chu_tri stillStart=true · thanh_vien stillStart=false · chờ chốt expected (08-cho-chot) |
| LAO_DB_07 | OBSERVED | thu_ky có tín hiệu sửa trên /join · {"hasSuaLabel":false,"editCount":3,"editable":1,"hasTimeline":true,"hasStt":true} — cần chốt Q-LAO-07 + thao tác sửa thật |
| LAO_DB_08 | FAIL | thanh_vien vẫn thấy control sửa · {"hasSuaLabel":false,"editCount":3,"editable":1,"hasTimeline":true,"hasStt":true} (kỳ vọng chỉ xem nếu chốt Q-LAO-07) |

Evidence: `evidence/W3c-*.png`

Chờ chốt: `docs/test-plan/08-cho-chot-LV03-LV06.md` + Q-LAO-07 (ai được sửa).