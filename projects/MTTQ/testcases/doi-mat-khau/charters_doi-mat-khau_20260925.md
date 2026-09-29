# Charter exploratory — Đổi mật khẩu (2026-09-25)

SBTM · ngoài bộ TC `DMK_01…29`. Không thay TC có ID.

---

## ET-01 · Web dân — modal Đổi MK · UX

| | |
|---|---|
| **Khám phá** | Modal Đổi mật khẩu trên cổng dân (menu tài khoản) |
| **Bằng** | Chrome/Edge · viewport desktop + mobile Web (D-RFT-84, không App native) |
| **Để phát hiện** | Đóng/mở modal · reload giữa chừng · nút Back · mất mạng lúc bấm Đổi · thông báo/toast khó đọc · trim/ô bị kẹt |
| **Timebox** | 45 phút |
| **Không đụng** | Đổi MK thành công trên `dan_A` / fixture chia sẻ · lane security · quên MK OTP |

### Session sheet (điền khi chạy)

- Ngày / tester:
- Phiên bản UI / URL:
- Ghi chú / bug tiềm năng:
- Charter dừng vì:

---

## ET-02 · App MuMu — Hồ sơ › Đổi mật khẩu

| | |
|---|---|
| **Khám phá** | Màn Đổi mật khẩu trên App `caobang.langnghedannoi` |
| **Bằng** | MuMu `127.0.0.1:16384` (hoặc host đang dùng) · xoay dọc + ngang |
| **Để phát hiện** | App chạy nền rồi quay lại sau đổi MK · mất mạng lúc submit · bàn phím che nút · lệch nhãn so với Web · phiên còn sống sau đổi chiều kia |
| **Timebox** | 45 phút |
| **Không đụng** | TK `dan_A` dùng chung · dữ liệu công dân thật · không chụp PII chưa che |

### Session sheet (điền khi chạy)

- Ngày / tester / versionName·versionCode:
- Ghi chú / bug tiềm năng:
- Charter dừng vì:
