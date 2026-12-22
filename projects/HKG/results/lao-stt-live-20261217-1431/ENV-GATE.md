# ENV-GATE — Lao STT Wave 0

- RUN_ID: 20261217-1431
- Target: https://imeeting.ddns.net
- Alias: admin_A
- CER ngưỡng: ≤ 3% (D-LAO-03)
- Kết quả cổng: **DAT**

| Step | OK | Note |
|---|---|---|
| E1 | YES | login page url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%3Fclient_id%3Dimeeting%26redirect_uri%3Dhttps%253A%252F%252Fimeeting.ddns.net%252Fauth%252Fcallback%26response_type%3Dcode%26scope%3Dopenid%2520profile%2520email%2520roles%2520offline_access%2520ManageDocument%26state%3D36d149120df74f23b2eb1b0b04166f6a%26code_challenge%3DaGSQwXG9BP6JplRCbsE0cd80yUtXdSJ-dn_kQ5ak5D8%26code_challenge_method%3DS256%26culture%3Den%26ui-culture%3Den |
| E2 | YES | url=https://imeeting.ddns.net/admin |
| E3 | YES | clicked "ລາວ" after login (openerSeen=true) |
| E4 | YES | status=200 url=https://imeeting.ddns.net/admin/stt/transcriptions head=iMeeting ໜ້າຫຼັກ ການຈັດການປະຊຸມ ການລົງຄະແນນ ຫໍພິພິດເອກະສານ ຖອດຂໍ້ຄວາມ ຖອດຂໍ້ຄວາມໄຟລ໌ສຽງ ໂປຣໄຟລ໌ສຽງ ການບໍລິຫານລະບົບ ຄູ່ມືການໃຊ້ adminadmin@abp.io ຖອດຂໍ້ຄວາມ / ຖອດຂໍ້ຄວາມໄຟລ໌ສຽງ ພາສາລາວ 99+ ຖອດຂໍ້ຄວາມໄ |
| E5 | YES | status=200 url=https://imeeting.ddns.net/admin/stt/speakers head=iMeeting ໜ້າຫຼັກ ການຈັດການປະຊຸມ ການລົງຄະແນນ ຫໍພິພິດເອກະສານ ຖອດຂໍ້ຄວາມ ຖອດຂໍ້ຄວາມໄຟລ໌ສຽງ ໂປຣໄຟລ໌ສຽງ ການບໍລິຫານລະບົບ ຄູ່ມືການໃຊ້ adminadmin@abp.io ຖອດຂໍ້ຄວາມ / ໂປຣໄຟລ໌ສຽງ ພາສາລາວ 99+ ໂປຣໄຟລ໌ສຽງ ເພີ່ມໃໝ |
| E6 | YES | status=200 url=https://imeeting.ddns.net/admin/meetings |
| E-menu | YES | links=9 |

Evidence: `evidence/`