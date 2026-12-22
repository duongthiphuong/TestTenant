# WAVE 3b — Agenda seed + chu_tri/thanh_vien

| Case | Verdict | Note |
|---|---|---|
| LAO_AGENDA_FIND | OBSERVED | Boc bang 3 contents=0 · cfgStatus=200 |
| LAO_AGENDA_SEED | PASS | PUT meeting-config seed 2 mục → HTTP 200 · {"id":"e48c253a-7170-08bb-7911-15b1ffb02591"} |
| LAO_AGENDA_VERIFY | PASS | Sau seed contents=2 |
| LAO_AGENDA_UI | PASS | UI agenda · hasItems=true · Boc bang 3 16/12/2026 04:04 - 05:30 ເຜີຍແຜ່ແລ້ວ ຂໍ້ມູນ ລຳດັບວິທະການ ເອກະສານການປະຊຸມ ແບບສຳຫຼວດ ຜູ້ເຂົ້າຮ່ວມ ເອກະສານສ່ວນຕົວ ຂໍ້ມູນການປະຊຸມ ປະທ |
| LAO_LV_02_ROLES | FAIL | chu_tri join=false · thanh_vien url=https://imeeting.ddns.net/admin/meetings/e48c253a-7170-08bb-7911-15b1ffb02591/join denied=false · A hasStart=false B hasStart=false |
| LAO_LV_03_ROLE_HINT | OBSERVED | chu_tri startBtn=false · thanh_vien startBtn=false · (chờ chốt LV_03 = C nếu chỉ chu_tri có nút) |
| LAO_LV_02_VIEW | BLOCKED | thanh_vien thấy STT pane=false · ທ່ານບໍ່ມີສິດເຂົ້າເຖິງການປະຊຸມນີ້ ທ່ານບໍ່ມີສິດເຂົ້າເຖິງການປະຊຸມນີ້ ທ່ານບໍ່ມີສິດເຂົ້າເຖິງການປະຊຸມນີ້ ທ່ານບໍ່ມີສິດເຂົ້າເຖິງ |

Chờ chốt: `docs/test-plan/08-cho-chot-LV03-LV06.md`

## Follow-up invite (cùng ngày)

Sau `run-invite-as-participants.mjs` (PUT attendees type 1/5, không thêm Chair thứ 2):

- `chu_tri` → `/join` **OK** (thấy Live transcription / Timeline)
- `thanh_vien` → `/join` **OK**

LV_02_ROLES FAIL ở bảng trên = **trước** khi mời; đã hết blocker quyền. Còn chờ chốt LV_03/LV_06 + mic thật để chấm PASS/FAIL.