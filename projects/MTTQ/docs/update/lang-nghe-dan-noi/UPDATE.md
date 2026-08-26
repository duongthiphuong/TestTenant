# UPDATE — Figma «Lắng nghe dân nói» so với baseline MTTQ

> **Vị trí:** `projects/MTTQ/docs/update/lang-nghe-dan-noi/` — đây là **update** của MTTQ (`K-06`).  
> **Phạm vi:** trang Figma **Lắng nghe dân nói** ↔ baseline `projects/MTTQ/`.  
> **Cùng file Figma:** Portal KH → `projects/Portal/docs/figma/portal-khanh-hoa/` · GGOV → `projects/DiGo/docs/figma/ggov/`.  
> **Mục đích:** Gen lại TC mà không miss cái cũ · chung · đổi.  
> **Baseline:** `README.md` · `docs/chung/luong-nghiep-vu.md` (UAT 2026-08-10).  
> **Design mới:** [`LUONG-HE-THONG.md`](./LUONG-HE-THONG.md) · hỏi BA: [`REVIEW-BA-CONFIRM.md`](./REVIEW-BA-CONFIRM.md).

---

## Cách dùng khi gen TC

| Nhãn | Việc với TC |
|---|---|
| **CHUNG** | Giữ / adapt — không bỏ vì có frame Figma mới |
| **ĐÃ ĐỔI** | Gen hoặc sửa theo design *Lắng nghe dân nói* |
| **MỚI** | Gen thêm |
| **KHÔNG THẤY trên Figma** | Giữ backlog / probe UAT — không xóa chỉ vì Figma im |

Thứ tự đọc: file này → `LUONG-HE-THONG.md` → MTTQ README / `luong-nghiep-vu.md` → TC cũ.

---

## 0. Kết luận — có đổi full luồng không?

**Không thay cả hệ từ zero.** Khung 2 cấp + MTTQ/HĐND/UBND ± Sở + chuyển cấp/ngang + công khai vẫn **CHUNG**.

**Có delta** trên cổng đầu (Ban trước MTTQ) và vòng Đạt/Không đạt / “Xử lý ngay”; phía dân OTP–login–autofill cần đối chiếu UAT.

---

## 1. CHUNG

| # | Nội dung | Baseline UAT | Figma | Gợi ý TC |
|---|---|---|---|---|
| G-01 | Hai cấp xã / tỉnh | `QT_XA` / `QT_TINH` | TH1 / TH2 | Giữ case theo cấp |
| G-02 | MTTQ → HĐND → UBND (± Sở tỉnh) | B1–B3 (+ Sở) | Ba nhánh phân loại/xử lý | PQ / INT |
| G-03 | Chuyển lên tỉnh / xuống xã | Move QT | Điểm rẽ TH1/TH2 | Case Move — khớp nhãn UI |
| G-04 | Chuyển ngang (xã khác…) | Có | Có trên sơ đồ | Case chuyển địa bàn |
| G-05 | Đơn vị hỗ trợ | `R-02c` | “thêm đơn vị hỗ trợ” | `PQ-06.x` |
| G-06 | Trả kết quả + công khai | B4 XA / B6 TINH | Đạt → trả KQ + công khai | PUB |
| G-07 | Dân gửi → xử lý → nhận KQ | Có | `312-17` | PUB + E2E — xem Đ-05 |

---

## 2. ĐÃ ĐỔI

### Đ-01 · Cổng tiếp nhận đầu

Baseline: **MTTQ** B1 tiếp nhận & phân loại.  
Figma: **Ban DC GS&PBXH** tiếp nhận · duyệt · biên soạn → rồi mới MTTQ phân loại.

→ Viết lại sau khi BA chốt 1 hay 2 queue (C-08).

### Đ-02 · Vòng Đạt / Không đạt

Figma: gửi KQ lên cấp trên đánh giá → Đạt = công khai · Không đạt = thu hồi / xử lý lại.  
Baseline README đã chốt không mô tả máy này như vòng riêng.

→ Thêm/sửa case đánh giá + loop; không map “hết bước = PUBLIC_DONE” nếu UAT theo design mới.

### Đ-03 · “Xử lý ngay”

Nhiều nhánh tự xử lý không gửi đánh giá — cần BA (A-03).

### Đ-04 · Trung ương

Baseline: `QT_TINH` B5 · `CENTRAL_FOLLOWING`. Figma TH1/TH2: **không thấy**.

→ Không xóa case; probe UAT / hỏi BA.

### Đ-05 · Luồng người dân (`312-17`, `316-1031`, `316-1138`)

OTP ĐK 1 lần · ĐN SĐT+MK · bắt buộc tài khoản khi gửi · autofill khóa họ tên/SĐT · không OTP khi gửi · theo dõi KN cá nhân · KQ qua TB/email.

→ Delta phía dân MTTQ; đối chiếu UAT PUB hiện tại.

### Đ-06 · Số / tên bước

Baseline: XA 4 · TINH 6 (động). Figma: flowchart, không B1…Bn cố định.

→ Assert theo WorkflowConfig UAT + ý nghiệp vụ design.

---

## 3. MỚI trên design

| # | Nội dung | Frame |
|---|---|---|
| M-01 | Ban DC GS&PBXH (duyệt · biên soạn) trước phân loại | TH1/TH2 |
| M-02 | Yêu cầu mobile tối thiểu | `316-1011` |
| M-03 | Note backlog: cảnh báo form · đơn vị đang xử lý · tiến độ · hồ sơ mẫu | `316-992` |

---

## 4. KHÔNG THẤY trên Figma — giữ từ baseline

| # | Có ở MTTQ đã chốt | Việc |
|---|---|---|
| K-01 | WorkflowConfig · phiên bản QT | Probe |
| K-02 | B5 Trung ương | Probe / BA |
| K-03 | R-01 · R-02a/b/c | Giữ PQ trừ BA đổi |
| K-04 | Chế độ xem Đang xử lý / Theo dõi | Probe |
| K-05 | Module RPT | Giữ |
| K-06 | SLA bước · quá hạn | Probe |
| K-07 | Xóa mềm | Probe |
| K-08 | Cập nhật trong bước | Probe |
| K-09 | 16 lĩnh vực · 63 quyền CitizenVoice | Giữ / probe |

---

## 5. Bản đồ module gen TC MTTQ

| Module | CHUNG | ĐÃ ĐỔI | MỚI |
|---|---|---|---|
| Người dân (ĐK/ĐN/OTP/gửi/theo dõi) | G-07 | Đ-05 | M-02 |
| Xử lý nội bộ xã/tỉnh | G-01…G-06 | Đ-01…Đ-03, Đ-06 | M-01 |
| Chuyển cấp / ngang | G-03, G-04 | Đ-04 | — |
| Phối hợp | G-05 | — | — |
| Công khai / PUB | G-06 | Đ-02 | — |
| Phân quyền / WF / RPT / SLA | — | — | Giữ §4 |

---

## 6. Truy vết

| File | Vai trò |
|---|---|
| `projects/MTTQ/**` | Baseline + TC cũ |
| `LUONG-HE-THONG.md` | Design *Lắng nghe dân nói* |
| `REVIEW-BA-CONFIRM.md` | Hỏi BA (chỉ MTTQ) |
| **UPDATE.md** (file này) | Delta incremental |
| `README.md` (thư mục này) | Mục lục update |
