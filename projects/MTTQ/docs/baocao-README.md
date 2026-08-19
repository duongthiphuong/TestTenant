# baocao/ — Báo cáo (`RPT`)

Lập / gửi / thu hồi / nhận báo cáo giữa các đơn vị, và tải Word/Excel.

> ⚠ **Nhóm này MUTATE.** Nó tạo báo cáo nháp, gửi đi, thu hồi. Khác `tongquan/` (chỉ đọc) —
> chạy xong **bắt buộc** dọn, xem mục Dọn dẹp bên dưới.

## Bố cục

```
baocao/
├── testcase/
│   └── testcase.md      ★ NGUỒN CHUẨN — nhóm RPT
└── ket-qua/
    ├── RESULT.md        kết quả tổng hợp (chuyển từ phanquyen/ket-qua/RESULT-RPT.md, 17/8)
    └── LESSONS.md       bài học UI từ các phiên headed → TC đề xuất
```

## Chạy

```bash
cd MTTQ/qa/engine
export MTTQ_ADMIN_PASS='...'
export MTTQ_QA_PASS='...'

node run-rpt.js                   # chạy nhóm RPT
node cleanup-rpt.js --confirm     # DỌN — bắt buộc sau mỗi batch
```

## Dọn dẹp — cổng cứng, không bỏ qua được

Theo `AGENTS.md` luật 8, batch có tạo dữ liệu mà chưa dọn thì **chưa được coi là xong**.

`run-rpt.js` gọi cleanup **sau mỗi case** (kể cả case FAIL/BLOCKED) qua `rpt-api-cleanup.js`:
hard-delete bản nháp · recall rồi soft-delete bản chưa đọc · soft-delete bản `RECALLED`.

Ba điều dễ sai:

1. **Báo cáo đã đọc/hoàn thành thì API trả `403`** — không xoá được. Ghi `stuck`, **không** giả vờ
   đã sạch. Và đừng đánh dấu đã đọc nếu case không bắt buộc kiểm nhánh đó, vì làm vậy là tự tạo ra
   rác không dọn được.
2. **Màn có cờ «hiển thị đã xóa/thu hồi»** — phải tick cờ **và** bấm Lọc rồi mới đếm. Quên tick là
   báo "đã sạch" oan.
3. Chỉ bỏ qua dọn khi user nói rõ `MTTQ_SKIP_CLEANUP=1` **trong chính lượt đó**.

## Đọc trước

| File | Vì sao |
|---|---|
| `../chung/tai-lieu/quy-uoc.md` | ký hiệu và luật chấm |
| `../chung/tai-lieu/fixture.md` | báo cáo cần đơn vị gửi/nhận dựng sẵn |
| `ket-qua/LESSONS.md` | các control đã thấy trên UI mà bộ case chưa phủ — đọc trước khi soạn thêm case |
