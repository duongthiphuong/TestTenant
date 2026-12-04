# Quay HDSD Báo cáo — đang chặn

## Đã sẵn sàng
- Kịch bản đã duyệt: `../KICH-BAN-QUAY-BAO-CAO.md`
- Thoại từng cảnh (dán EverAI): `thoai/00-intro.txt` … `08-outro.txt`
- Full script: `thoai/FULL-SCRIPT.txt`
- Script auto TTS: `render-everai-tts.mjs` (giọng Thùy Trang, `#playButton`)

## Đang chặn

### 1) EverAI TTS
Gọi web miễn phí không đăng nhập → **429**: «Bạn đã vượt quá giới hạn chuyển đổi. Vui lòng đăng nhập để tiếp tục.»

Cần **một trong các** cách:
- Đăng nhập EverAI trên máy (cookie) rồi báo lại để agent chạy lại `render-everai-tts.mjs`
- Hoặc đưa **EverAI API key** (`EVERAI_API_KEY`) — voice_code: `vi_female_thuytrang_mb`
- Hoặc tự render trên https://www.everai.vn/text-to-speech (Thùy Trang), lưu mp3 vào `audio/` theo tên `00-intro.mp3` …

> Free UI giới hạn **500 ký tự/lần** — các file `02`, `03`, `04` đã >500, cần dán từng đoạn hoặc dùng API.

### 2) Đăng nhập MTTQ (quay màn hình)
Không có `account.md` / `MTTQ_QA_PASS` / `MTTQ_ADMIN_PASS` trong môi trường.

Cần:
- Tài khoản đơn vị lập (gợi ý: `QA-AT-mttq-tinh`) + mật khẩu  
  hoặc file `projects/MTTQ/account.md` theo fixture
- URL: `https://ubmattran-caobang.ddns.net/admin`

## Sau khi gỡ chặn
1. Render đủ mp3 → `audio/`
2. Quay Playwright `recordVideo` / quay tay theo nhịp thoại
3. Ghép audio + video → file HDSD cuối
