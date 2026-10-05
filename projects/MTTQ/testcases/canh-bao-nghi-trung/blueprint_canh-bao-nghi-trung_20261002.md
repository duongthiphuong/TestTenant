# Blueprint đã duyệt — Cảnh báo nghi trùng (INT-06)

Duyệt nguyên trạng: user gõ `ok` ngày 2026-10-02.

Nguồn spec: dòng INT-06 trong `Danh sách chức năng.xlsx`.
Actor: Cán bộ nhập hồ sơ. Mô tả: So sánh nội dung, người gửi, thời gian.
Prefix: `INT06`. Dự kiến 5 TC + 1 charter.

Checklist control mục 1–19 không áp: spec không nêu control.

```
FEATURE: Cảnh báo nghi trùng     prefix INT06     dự kiến 5 TC + 1 charter
│
├─ UC-01  So sánh hồ sơ đang nhập với hồ sơ đã có ............... 5 TC
│  ├─ [EP]  Happy path — đủ 3 yếu tố catalog giống hồ sơ đã có .. 1
│  │   └─ INT06_01  P0   kết quả [PENDING Q1]
│  ├─ [EP]  Không có hồ sơ mang 3 yếu tố đó ..................... 1
│  │   └─ INT06_02  P1   kết quả [PENDING Q2]
│  ├─ [EP]  Vòng đời: vào màn → so sánh → rời → vào lại ......... 1
│  │   └─ INT06_03  P1   đường dẫn [PENDING Q5]
│  ├─ [DT]  Tổ hợp nội dung × người gửi × thời gian ............ ⚠0  Q3
│  ├─ [BVA] Khoảng thời gian so khớp ........................... ⚠0  Q4
│  ├─ [ST]  —
│  ├─ [EG]  Đoán lỗi ............................................ 2
│  │   ├─ INT06_04  P2  bấm lưu hai lần
│  │   └─ INT06_05  P2  hai phiên cùng lúc
│  ├─ [CL]  —
│  └─ [ET]  Charter ET-01
│
└─ Q1…Q7 như bản trình lúc duyệt
```

Nhánh `⚠0` không được sinh test case.

QA ngày 2026-10-02 chọn sửa **tất cả** 14 mục Jordan. Nội dung case nằm ở `.draft_canh-bao-nghi-trung.json`. Câu hỏi: Q1=`Q-MTTQ-102`, Q2=`Q-MTTQ-103`, Q3=`Q-MTTQ-104`, Q4=`Q-MTTQ-38`, Q5=`Q-MTTQ-105`, Q6=`Q-MTTQ-106`, Q7=`Q-MTTQ-107`.
