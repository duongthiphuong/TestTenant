# Bộ audio test — MyMeeting

Manifest của `Audios/`. **Thư mục `Audios/` không nằm trong git** — 2,7 GB, 6 file vượt trần
100 MB của GitHub (`../decisions.md` D-04). File vẫn nằm trên máy; đây là chỗ duy nhất trong repo
biết bộ đó gồm những gì.

> ⚠ **Chưa phải fixture hợp lệ theo `D-01`** — thiếu tiền tố nhận diện, thiếu người chịu trách
> nhiệm, thiếu cờ dọn, và **chưa rõ có được phép dùng ghi âm họp thật làm dữ liệu test hay không**.
> Xem `../pending/README.md` Q-MYM-16.

---

## Có gì

| File | Dung lượng | Bitrate | Sample rate | Thời lượng (ước tính) |
|---|---|---|---|---|
| `full.mp3` | 204,9 MB | 64 kbps | 44 100 Hz | **~7 giờ 27** |
| `hoptiendo_20260723.mp3` | 103,5 MB | 80 kbps | 44 100 Hz | ~3 giờ 01 |
| `Họp tiến độ 14072026.mp3` | 64,5 MB | 48 kbps | 32 000 Hz | ~3 giờ 08 |
| `hoptiendo_12062026.mp3` | 127,1 MB | 128 kbps | 48 000 Hz | ~2 giờ 19 |
| `team phát triển - họp tiến độ 2026-06-06.mp3` | 104,7 MB | 128 kbps | 44 100 Hz | ~1 giờ 54 |
| `hoptiendo_20260730_conv.mp3` | 68,8 MB | 128 kbps | 44 100 Hz | ~1 giờ 15 |
| `họp tiến độ 29.05.2026.mp3` | 64,3 MB | 128 kbps | 44 100 Hz | ~1 giờ 10 |

**Cách đo:** đọc bitrate từ frame MPEG đầu tiên rồi lấy `dung lượng × 8 ÷ bitrate` — **giả định CBR**,
sai số vài phút với file VBR. Máy này **không có `ffprobe`/`ffmpeg`**; có rồi thì đo lại cho chuẩn.

---

## Hai file đã từng chạy thật trên prod — dùng làm mốc đối chứng (`E-04`)

Đối chiếu với `docs/.../Dữ liệu phân tích/20260710_Results.csv`, hai file trùng **đúng dung lượng**:

| File | Thời lượng prod ghi nhận | Thời gian xử lý prod | Realtime factor |
|---|---|---|---|
| `hoptiendo_12062026.mp3` (127,09 MB) | 2 giờ 28 | 44m27s · 44m12s · 43m04s (3 lượt) | ~0,30 |
| `team phát triển - họp tiến độ 2026-06-06.mp3` (104,71 MB) | 1 giờ 54 | 23m51s | ~0,21 |

Nghĩa là hai file này **có kết quả cũ để so**. Chạy lại mà lệch mạnh so với bảng trên thì đó là tín
hiệu dừng, không phải một phát hiện — hỏi "phía mình đổi gì" trước (`E-04`, và `pending/` Q-MYM-10:
prod đã từng lệch ~3 lần trên cùng một file).

---

## Bộ này CHƯA phủ những gì

Toàn bộ 7 file đều là **ghi âm họp tiếng Việt, dài 1–7 giờ, định dạng mp3**. Thiếu:

| Chiều | Thiếu mức nào | Vì sao cần |
|---|---|---|
| Thời lượng | **file ngắn** (10 giây, 1 phút, 5 phút) | chạy một vòng test mất 20–90 phút thì không ai chạy lại; cần file ngắn để lặp nhanh |
| Định dạng | `.wav`, `.m4a`, `.flac`, `.ogg` | tài liệu mâu thuẫn nhau về định dạng hỗ trợ — Q-MYM-07 |
| Biên | file 0 byte · audio im lặng hoàn toàn · chỉ tiếng ồn · file hỏng · đuôi sai MIME | `K-02`: đây là **dữ liệu thăm dò tổng hợp**, bắt buộc tự sinh, không phải chờ ai gửi |
| Nội dung | tiếng Anh xen tiếng Việt · số văn bản · chức danh | phần quan trọng nhất của biên bản lại là phần ASR hay sai nhất |
| Kênh | mono vs stereo · sample rate thấp (8 kHz) | hợp đồng định dạng |

Bộ file biên dùng chung đã có sẵn ở [`shared/upload-fixtures/`](../../../shared/upload-fixtures/) —
dùng lại, **không copy vào đây** (`D-03`). Riêng phần audio thì cần bổ sung nhóm mới.

---

## Còn hai chỗ nữa cũng chứa audio

Ngoài thư mục này, `docs/MM_docs/9. Meeting Note/Video quay màn hình meeting/` còn ~2 GB:
- `hopgoccv.aup3` — dự án Audacity, 1,9 GB
- `Cuộc họp 15.4 Hoài ghi âm.2026 hd Điện biên` — 131 MB, **không có phần mở rộng**

Cả hai là ghi âm họp thật, cùng thuộc phạm vi Q-MYM-16.
