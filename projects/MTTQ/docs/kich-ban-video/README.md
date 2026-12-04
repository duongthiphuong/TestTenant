# Kịch bản quay video hướng dẫn — MTTQ

UAT: `https://ubmattran-caobang.ddns.net` (đối chiếu `account.md` / testproject nếu đổi).

## Skill

- Viết / sửa kịch bản: `.claude/skills/hdsd-kich-ban/SKILL.md`
- Quay: `.claude/skills/hdsd-video/SKILL.md` — chỉ sau QA duyệt (`S-06`)

## Clip (đã chốt 2026-12-02 · chia HS 2 phần 2026-12-03)

| # | Kịch bản | File xuất | Trạng thái |
|---|---|---|---|
| 1a | [01-kich-ban-ho-so-kien-nghi.md](./01-kich-ban-ho-so-kien-nghi.md) (P1) | `Huong-dan-ho-so-kien-nghi-phan-1.mp4` | `qa: pending` |
| 1b | [01b-kich-ban-ho-so-kien-nghi-phan-2.md](./01b-kich-ban-ho-so-kien-nghi-phan-2.md) | `Huong-dan-ho-so-kien-nghi-phan-2.mp4` | `qa: pending` (đã cắt im + outro) |
| 1 | Ghép P1+P2 | `Huong-dan-ho-so-kien-nghi.mp4` | chờ QA |
| 2 | [HDSD/KICH-BAN-QUAY-BAO-CAO.md](../../HDSD/KICH-BAN-QUAY-BAO-CAO.md) | `Huong-dan-bao-cao-v1.mp4` | `record: done` · take chỉnh chu 46 nhịp + lọc thật · chờ QA duyệt |
| 3 | [03-kich-ban-tai-khoan.md](./03-kich-ban-tai-khoan.md) | `Huong-dan-tai-khoan-v1.mp4` | `record: done` · đã sửa feedback chuột/vai/user/outro/silence · chờ QA duyệt |

YEU-CAU: [YEU-CAU-QUAY-VIDEO.md](./YEU-CAU-QUAY-VIDEO.md)

## Chạy sau khi duyệt

```bash
cd projects/MTTQ/docs/kich-ban-video
# TTS + record theo hdsd-video — chưa chạy khi qa chưa approved-script
```
