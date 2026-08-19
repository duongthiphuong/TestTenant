# Lumina — Trợ lý AI / Kho tri thức

## Môi trường

| | |
|---|---|
| **Mặc định** | `https://lumina.qctechnology.vn` |
| **Hệ khác** | `https://ai.quanglam.gov.vn` — **khác dữ liệu và khác route**, xem `decisions.md` D-01/D-02 |
| Đổi hệ | đặt `LUMINA_BASE_URL` trong `.env` gốc kho hoặc kèm lệnh — không sửa file |
| Tài khoản | `automation/ocr-testdata/account.md` (đã `.gitignore`) |

> ⚠ Chạy nhầm hệ **không** làm script chết — nó cho ra báo cáo hợp lý và sai. Trước khi tin số liệu,
> đối chiếu dòng `[môi trường] …` ở đầu log (`E-02`).

Route: `/tro-chuyen` (chat AI) · `/cong-viec` · `/huong-dan-su-dung`. **Không** có tiền tố `/portal`.
`/tin-nhan` là tin nhắn giữa người dùng, **không phải** chat AI.

## Phạm vi test

| Mảng | Nơi để | Trạng thái |
|---|---|---|
| OCR / bóc tách tài liệu | `automation/ocr-testdata/` — 100 văn bản + ground truth chấm CER/WER | đang chạy — **ngưỡng chấm PASS/FAIL** ⚠ CHƯA CÓ — Q-LUM-11 · cần hỏi PO/BA |
| Bóc tách biểu đồ | ⚠ CHƯA CÓ — Q-LUM-12 · cần hỏi Dev/PO — chỉ caption hay cả Vision? | chưa rõ có trong phạm vi |
| Tái lập A/B (cùng dữ liệu, hai bộ) | `automation/ocr-testdata/run-ab-consistency.js` | đã có kết quả |
| Full-suite UI | `automation/playwright-tests/` · `testcases/full-suite/` | một phần |

## Fixture giữ lâu (`D-01`)

Không bị dọn theo mặc định. Dọn phải gọi cờ riêng, có chủ đích.

| Fixture | Giữ vì | Chịu trách nhiệm | Cờ dọn |
|---|---|---|---|
| `QA-AUTOTEST-AB-A` / `-B` + 2 trợ lý | nạp 60 tài liệu + chờ bóc tách >30 phút; QA mở xem tay cùng dev | QA Lumina | `node cleanup-qa-testdata.js --ab` |
| `QA-AUTOTEST-OCR-KEEP-*` + trợ lý | giữ để đối chiếu OCR bằng tay | QA Lumina | `node cleanup-qa-testdata.js --ocr` |

Mọi thứ khác mang tiền tố `QA-AUTOTEST` phải được dọn ngay sau case (`D-01`).

## Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ/kỹ thuật đã chốt — **đọc trước khi làm** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt |
| `reports/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |

## Defect — nguồn sự thật (`H-04`)

**`reports/BUG-LIST.md` là sổ gốc.** Azure DevOps (project `Lumina`, team `Lumina Team`) là nơi dev
nhận việc. Ghi file trước, log ADO sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

## Chạy

```bash
node shared/measurement-integrity/selftest.js                    # E-01a — dụng cụ đo chung
node projects/Lumina/automation/ocr-testdata/ab-selftest.js     # E-01a — bộ chấm A/B
cd projects/Lumina/automation/ocr-testdata
node run-ab-consistency.js --dry-run                    # xem trước, không đụng hệ thống
node run-ab-consistency.js --probe                      # dò lại selector khi UI đổi
node run-ab-consistency.js --per-group=999 --do-kho-tu=4 --headless
```

Chặn chạy nhầm hệ: `LUMINA_TARGET_DU_KIEN=https://lumina.qctechnology.vn` — lệch là script dừng.
