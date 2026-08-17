# hoso/ — Hồ sơ kiến nghị (`INT`)

Màn nội bộ xử lý hồ sơ: danh sách `/admin/Petitions`, chi tiết + hành động theo bước, tạo hồ sơ thủ
công và import Excel.

## Bố cục

```
hoso/
├── testcase/
│   └── testcase.md      ★ NGUỒN CHUẨN — INT-03 · INT-04 · INT-05
└── ket-qua/
    └── RESULT.md        runner sinh, ghi đè mỗi lượt — chỉ phần INT
```

## Chạy

```bash
cd MTTQ/qa/engine
export MTTQ_ADMIN_PASS='...'      # xem ../../phanquyen/tai-khoan/mat-khau.md
export MTTQ_QA_PASS='...'

node run-cases.js                 # ĐỦ BỘ (TQ + INT + RPT) — lệnh dùng để verify
node run-cases.js --id=INT        # chỉ nhóm INT, soi nhanh lúc đang sửa
```

PowerShell dùng `$env:MTTQ_ADMIN_PASS='...'`.

## Hai bẫy đã trả giá

1. **`/admin/Petitions` render bằng JS.** HTML server trả về `<tbody id="cvPetitionListBody">` rỗng
   và các ô đếm là placeholder `—`. Đọc HTML server sẽ luôn ra "0 hồ sơ" với **mọi** tài khoản, và
   từng dẫn tới chẩn đoán sai "UAT sập ngày 12/8". Phải gọi `/api/app/petition`.
2. **Trong API đó, `petitionId` là mã `KN-`, GUID nằm ở `id`.** Truyền nhầm `petitionId` vào
   `DELETE /api/app/petition/{id}` sẽ nhận `400`.

## Đọc trước

| File | Vì sao |
|---|---|
| `../chung/tai-lieu/luong-nghiep-vu.md` | **bắt buộc** — nhóm này phụ thuộc nặng vào `QT_TINH`/`QT_XA` và 8 mã trạng thái |
| `../chung/tai-lieu/fixture.md` | hồ sơ test phải ở đúng bước mới chạy được case hành động |
| `../phanquyen/tai-lieu/nghiep-vu.md` | bảng luật `R-01`…`R-16` — căn cứ chấm đúng/sai |
