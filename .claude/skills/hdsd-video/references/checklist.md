# Checklist luật cứng — HDSD video (mọi dự án)

**Thứ tự ưu tiên:** `YEU-CAU` / HD quay của dự án **>** skill này **>** mặc định kho.  
Khi áp luật: **ghi rõ đang theo file nào** (đường dẫn `YEU-CAU-…` hoặc mục skill). Luật dự án thắng mặc định kho nếu lệch.

## Định vị

| Mã | Luật |
|---|---|
| **K-01** | Đúng `projects/<DuAn>/` — không áp pack dự án khác |
| **K-02** | Đã đọc YEU-CAU / HD quay của **đúng dự án** và ghi rõ file đang theo |
| **K-03** | `account.md` có · đúng vai quay đã chốt |
| **K-04** | Biết clip nào đã có / còn thiếu — ưu tiên `output/<ten>.status.json`, fallback liệt kê `output/` |

## Giọng · thoại · chuột

| Mã | Luật |
|---|---|
| **K-05** | Giọng đúng chốt (mặc định kho: Thùy Trang / EverAI) — đã confirm trước quay; fail → abort. **Hết credit/token → DỪNG + báo user**; cấm tự fallback Google/giọng khác trừ khi QA cho phép rõ trong lượt |
| **K-06** | Sửa theo feedback: **gia tăng** (đúng clip / đúng segment hash đổi) — không regenerate cả bộ khi chưa yêu cầu. TTS: **reuse** mp3 EverAI còn khớp lời; chỉ gen thiếu/stale; **cấm** xóa hàng loạt audio để gen lại từ đầu (tiết kiệm credit) |
| **K-07** | **Chuột tới trước, thoại sau:** trước khi giới thiệu control A, chuột đã **đi tới A**; giữ màn hết audio; không nói A khi chuột còn ở B. Click/gõ A chỉ sau khi thoại đã bắt đầu nhắc A (không click A rồi mới nói) |
| **K-08** | Không đọc nguyên khối nội dung đang dán / đang gõ — được nhắc **nhãn + ý giá trị** ngắn |
| **K-09** | Overlay chuột **luôn rõ** trên hình (icon đủ lớn + viền đậm + ripple click); **ẩn cursor hệ thống** khi record — bắt buộc khi quay automation. «Có `mouse.move`» ≠ đã hiện chuột |
| **K-10** | Silence chờ đúng chỗ (không dồn cuối) khi có chờ AI/upload |
| **K-22** | Chuột đi tới đích **từ từ, nhìn theo được** (~450–700 ms/chặng) — không teleport, không kéo lê quá chậm (>1 s/chặng trừ YEU-CAU) |
| **K-23** | Textbox đang demo: **gõ từng ký tự** nhìn thấy trên hình — cấm `fill()` / dán cả khối cho ô đó |
| **K-24** | Nhịp clip **không bị nhanh / không giới thiệu qua loa**: giữ màn hết audio; tôn trọng `pauseAfterMs`; không tăng tốc / cắt chờ chỉ để rút phút — **clip dài được chấp nhận** |
| **K-25** | Chỉ quay khi kịch bản đã `approved-script` (`S-06`) **và** PASS checklist độ sâu `S-07`/`S-08` (`hdsd-kich-ban/references/do-sau-gioi-thieu.md`) |
| **K-26** | Vùng đang giới thiệu phải **gần giữa khung hình** (scrollIntoView / scroll trước khi nói); form điền **trên→dưới**, cùng hàng **trái→phải**; sau chọn/gõ phải để giá trị **nhìn thấy** trên ô trước khi sang cảnh sau |

## Sản phẩm · phiên bản

| Mã | Luật |
|---|---|
| **K-11** | Mỗi mục trong YEU-CAU = file mp4 đúng tên / phiên bản đã chốt |
| **K-12** | Không gộp clip khi YEU-CAU yêu cầu tách |
| **K-13** | Thứ tự quay đúng YEU-CAU khi làm nhiều clip |
| **K-14** | Đặt tên xuất `Huong-dan-<ten>-vN.mp4`; tăng `v` khi UI hệ thống đổi; bản cũ vào `output/archive/` |

## Data · bảo mật

| Mã | Luật |
|---|---|
| **K-15** | Không `QA-AUTOTEST` trên hình trừ khi YEU-CAU cho phép |
| **K-16** | Không hiện credential / PII thật không được phép |
| **K-17** | Data demo nằm pack `data/` hoặc fixture đã đăng ký dự án |
| **K-18** | Không commit `account.md`, `everai-auth.json`, cookie, mật khẩu |
| **K-19** | Báo cáo / README / status chỉ dùng alias |

## Sau kết quả · bàn giao

| Mã | Luật |
|---|---|
| **K-20** | Khi YEU-CAU cấm tải thật: chỉ rê chuột tới nút Sao chép / tải — không tải / không mở file ngoài trong clip |
| **K-21** | Trước bàn giao: chạy verify đầu ra bắt buộc (ffprobe · lệch duration · khung chữ cấm · thấy overlay chuột) — fail → không báo xong |

### Checklist tick nhanh

- [ ] K-01…K-04 định vị
- [ ] K-05…K-10 · K-22…K-26 thoại/chuột/gõ/nhịp/giữa màn/cổng độ sâu
- [ ] K-11…K-14 sản phẩm
- [ ] K-15…K-19 data/bảo mật
- [ ] K-20…K-21 sau kết quả / verify
