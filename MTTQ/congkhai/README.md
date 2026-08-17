# congkhai/ — Phân hệ công khai (`PUB`)

Phần người dân nhìn thấy mà **không cần đăng nhập**: trang chủ, form gửi kiến nghị, CAPTCHA, upload
tệp, cấp mã tra cứu, tra cứu theo mã.

> ⚠ **Đây là cổng công khai THẬT.** Hồ sơ gửi qua form ở đây hiện lên trang công khai của MTTQ
> Cao Bằng. Mọi dữ liệu tạo ra phải mang tiền tố `QA-AUTOTEST` và phải dọn.

## Bố cục

```
congkhai/
├── testcase/
│   └── testcase.md      ★ NGUỒN CHUẨN — 54 case PUB-01.1 … PUB-06.8
└── ket-qua/             (chưa có lượt chạy nào được trích chốt)
```

## Chạy

```bash
cd MTTQ/qa/playwright-pub
npx playwright test
```

54 case chạy ra **73 test** vì một số case có nhiều biến thể dữ liệu.

## Điều phải biết trước khi tin kết quả

**54 case dưới đây soạn theo snapshot 2026-08-06 và CHƯA được rà lại** theo thay đổi quy trình
ngày 2026-08-10 — xem §0.7 chép ở cuối `testcase/testcase.md`. Các nhóm `PQ`, `TQ`, `INT`, `RPT`
đều đã được cập nhật sau mốc đó; riêng `PUB` thì chưa.

Nghĩa là: `PUB` fail thì **chưa chắc sản phẩm sai** — có thể case đã cũ. Đối chiếu
`../chung/tai-lieu/luong-nghiep-vu.md` trước khi log lỗi.

## Đọc trước

| File | Vì sao |
|---|---|
| `../chung/tai-lieu/quy-uoc.md` | ký hiệu và luật chấm |
| `../chung/tai-lieu/moi-truong.md` | URL, số liệu snapshot — chỗ cập nhật duy nhất |
| `../chung/tai-lieu/fixture.md` | dữ liệu phải dựng trước |
| `../chung/ket-qua/QUESTIONS.md` | câu hỏi mở đang chặn |
