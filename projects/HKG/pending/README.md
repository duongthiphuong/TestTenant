# Câu hỏi chưa ai chốt — HKG (Họp không giấy)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-10-13 → D-36 (đối chiếu spec gốc + test report cũ + thực hành phổ biến; quy chuẩn R-26…R-40):** Q-HKG-22 … 40 (gộp Blueprint Full: 22 · 25 · 26 · 37 · 39 · 40) · 45 · 49 · 52 · 53 · 54 · 67 · 80 · 88 · 89 · 93 · 95 · 96 · 97 · 99 · 101 · 102 · 109 · 110 · 111 · 112 · 115 · 116 · 118 · 120 · 121 · 122 · 123 · 127 · 136 · 141 · 143 · 146 · 147 · 150 · 151 · 158 · 160 · 161 · 162 · 164 · 167 · 176 · 178 · 179 · 180 · 181 · 186 · 187 · 202 · 203 · 206 · 207 · 208 · 210 · 211 · 218 · 224 · 225 · 226 · 241 · 244 · 245 · 247 · 250 · 252 · 253 · 255 · 257 · 265 · 268 · 269 · 270 (tra mã → bảng R-xx trong `decisions.md` D-36). Mã không dùng lại.

**Đã đóng 2026-10-12 → D-33 (câu kỹ thuật / chi tiết, tra OWASP + ABP):** Q-HKG-16 · 20 · 46 · 47 · 48 · 59 · 65 · 71 · 78 · 82 · 84 · 86 · 90 · 91 · 113 · 114 · 119 · 124 · 125 · 126 · 128 · 129 · 132 · 133 · 134 · 137 · 138 · 139 · 140 · 144 · 145 · 149 · 153 · 154 · 155 · 156 · 157 · 159 · 163 · 165 · 166 · 169 · 170 · 171 · 172 · 175 · 183 · 188 · 189 · 191 · 192 · 193 · 194 · 195 · 197 · 198 · 199 · 200 · 201 · 204 · 205 · 209 · 212 · 214 · 215 · 216 · 217 · 219 · 220 · 221 · 222 · 223 · 227 · 229 · 234 · 237 · 239 · 240 · 258 · 259 · 260 · 264.

**Đã đóng 2026-10-12 → D-31 (quy chuẩn chung R-1…R-16) và D-32 (Q-HKG-42 · 94 · 98 · 106):** Q-HKG-17 · 18 · 19 · 21 · 44 · 50 · 51 · 55 · 56 · 57 · 58 · 60 · 61 · 62 · 63 · 64 ·
68 · 69 · 70 · 72 · 73 · 74 · 75 · 76 · 77 · 79 · 81 · 83 · 85 · 87 · 92 · 103 · 104 · 107 · 117 · 130 · 131 · 135 · 142 · 148 · 152 · 168 · 173 ·
177 · 184 · 185 · 196 · 213 · 228 · 230 · 231 · 232 · 233 · 235 · 236 · 238 · 242 · 243 · 246 · 248 · 249 · 251 · 254 · 256 · 261 · 262 · 263 ·
266 · 267 (tra mã → bảng R-xx trong `decisions.md` D-31).

**Đã đóng 2026-10-08:** Q-HKG-174→D-28 (đóng ngay khi QA duyệt blueprint wave 5, không vào đây).

**Đã đóng 2026-10-07:** Q-HKG-105→D-24 · 100→D-25.

**Đã đóng 2026-10-06:** Q-HKG-41→D-22 · 43→D-21 (mã đặt trong `testcases/IMPACT-iMeeting-20261006.md`, QA trả lời ngay cùng lượt).

**Đã đóng 2026-08-21:** Q-HKG-02→D-17 · 03→D-08 · 04→D-09 · 05→D-10 · 06→D-11 · 07→`ado-sprints.yml` eCabinet ·
08→D-15 · 11→D-12 · 12→D-13 · 14→D-14 · 15→D-16 (Q-HKG-09→D-05 · 13→D-07 trước đó).

---
### Câu còn mở (4) — cần người thật

### Q-HKG-01 · Tài khoản test cho 10 vai trò
- **Điền vào:** `README.md` §2 bảng vai trò, cột "Tài khoản test"; và §6 dòng "Tài khoản" · wave 3: HKG_MC_13, HKG_UQ_54, HKG_UQ_69, HKG_UQ_76, HKG_UQ_82, HKG_DBP_100 · wave 4: HKG_TLT_90, HKG_TLT_92, HKG_QTP_05, HKG_QTP_27, HKG_TLP_07, HKG_TLP_29, HKG_TLP_30, HKG_TLP_60, HKG_TLP_142 · wave 6: HKG_GME_05, HKG_SDC_06, HKG_KL_05, HKG_TVT_05 · wave 7: HKG_DN_51, HKG_DN_53, HKG_DN_54, HKG_PQ_22
- **Phát sinh:** `Thao tác cho từng thành phần tham gia.xlsx` liệt kê 10 vai trò, chưa có tài khoản nào
- **Vấn đề:** cần tối thiểu 10 tài khoản, mỗi vai trò một cái. Riêng case ủy quyền và case xem
  tài liệu chéo cần **ít nhất 2 tài khoản khác chủ sở hữu trong cùng một đơn vị**, và **2 đơn vị
  khác nhau** để kiểm ủy quyền cấp đơn vị.
- **Ảnh hưởng:** **chặn toàn bộ** — không có tài khoản thì không case nào chạy được
- **Cập nhật 2026-08-20:** bộ smoke đã gen + sửa Jordan (45 TC, sau gộp vào
  `testcases/_luu-tru-UI-cu/testcase_HKG_shared_20260828.xlsx`); **chưa chạy** — xem `testcases/_luu-tru-UI-cu/RUN-STATUS_20260820.md`.
  Thiếu account → không có Passed hợp lệ (`E-03`).
- **Cập nhật 2026-08-21 · QA (Phuong):** chưa có account. QA sẽ **tự tạo** file `account.md` (gitignore)
  để agent đọc sau — không chờ Dev/PO cấp trong lượt này. Vẫn **treo** đến khi file có thật.
- **Cập nhật 2026-08-26 · QA (Phuong):** đã có `account.md` + alias `admin_A` (admin hệ thống) +
  BASE_URL `https://hopkhonggiay.ddns.net/`. **Vẫn treo** phần còn lại: bộ 10 vai trò phiên họp.
- **Cập nhật 2026-08-27 · QA (Phuong):** đã bổ sung `chu_tri` · `ho_tro` · `thu_ky` · `thanh_vien` ·
  `quan_ly` vào `account.md` và README §2. Fixture phiên `QA_Qc` (Công bố) đã gán thành phần.
  **Chặn quyền `/scheduler` (2026-08-27):** đã **hết AccessDenied** sau khi QA cấp quyền — recheck
  2026-09-03 (`results/recheck-roles-2026-09-03T05-09-56/`). Case trong phiên chuyển sang chặn
  **SM_08 FAIL** (Bắt đầu phiên thất bại — L-02 / ADO #7982), không còn BLOCKED vì permission.
  **Vẫn treo** phần còn lại: quản trị cuộc họp · duyệt/chuẩn bị tài liệu · khách mời · người được ủy quyền.
- **Cập nhật 2026-10-06:** reset DB khi lên FE iMeeting làm mất mọi user test → **tạo lại 7 user** (`D-22`);
  fixture `QA_Qc` → `QA-AUTOTEST-FIX-QC` (`D-21`). Vai trò còn thiếu như cũ.
- **Cập nhật 2026-08-28:** bổ sung **47 TC** (`HKG_SM_59`…`105`) — gap · shell · Missing Jordan · admin smoke. Tổng **105 TC**. Xem `blueprint_HKG_full_20260828.md` Phụ lục B.
- **Cập nhật 2026-10-14 · QA (Phuong):** đủ 10 vai trò đăng nhập được (`quan_tri`, `nguoi_chuan_bi_tl`, `khach_moi` tạo mới; các alias còn lại đã có). `khach_moi` không gắn đơn vị. **Vẫn treo** phần đơn vị thứ hai + user thuộc đơn vị đó (ủy quyền cấp đơn vị). Chưa đóng.
- **Cần ai trả lời:** QA (còn đơn vị thứ hai)
- **Gửi kèm khi hỏi:** danh sách 10 vai trò ở `README.md` §2, và ghi rõ cần cả tài khoản có
  **quyền quản lý lịch đơn vị** (người duyệt phiên họp) — quyền này ở cấp hệ thống, không phải vai
  trò trong phiên họp, rất dễ bị bỏ sót khi cấp tài khoản.

---

### Q-HKG-108 · Danh sách «có thể ủy quyền» rỗng
- **Điền vào:** HKG_UQ_02, HKG_UQ_03, HKG_UQ_04, HKG_UQ_05, HKG_UQ_24 · HKG_MC_29, HKG_MC_53 · wave 5: HKG_PLP_39, HKG_PLP_50
- **Vấn đề:** Panel Ủy quyền thay mặt: mục «Danh sách cá nhân/đơn vị có thể ủy quyền» Observed 2026-10-07 hiện «Không có dữ liệu». Theo «Phân tích ủy quyền» R4–R7 danh sách phải có người chưa được mời, người cũng được mời và đơn vị. Danh sách lấy từ nguồn nào (cả hệ thống, cùng đơn vị, danh bạ)? Rỗng là do cấu hình/dữ liệu hay lỗi?
- **Ảnh hưởng:** 5 TC gắn trực tiếp; chặn dây chuyền UQ_24–48 (không chọn được người nhận) — blueprint wave 3
- **Cần ai:** BA / Dev

### Q-HKG-182 · Phiếu trong phiên × trạng thái phiên
- **Điền vào:** wave 5: HKG_PLP_27, HKG_PLP_28, HKG_PLP_31, HKG_PLP_36, HKG_PLP_37, HKG_PLP_38, HKG_PLP_40, HKG_PLP_41, HKG_PLP_42, HKG_PLP_43, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48, HKG_PLP_49, HKG_PLP_50, HKG_PLP_52, HKG_PLP_53, HKG_PLP_54, HKG_PLP_56, HKG_PLP_57, HKG_PLP_58, HKG_PLP_59, HKG_PLP_60, HKG_PLP_61, HKG_PLP_62, HKG_PLP_63, HKG_PLP_64, HKG_PLP_65
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08 · mở rộng theo Jordan W5 #76 (mọi case dựng bằng chạy phiếu khi phiên còn Công bố)
- **Vấn đề:** Chạy phiếu khi phiên mới Công bố / nội dung chưa bắt đầu có được không (Observed: được)? Hủy / xóa / kết thúc phiên khi phiếu đang chạy thì phiếu ra sao? Phiếu còn gắn phiên hay về «Độc lập»?
- **Ảnh hưởng:** 28 TC wave 5 — 5 TC ghi nhận (PLP_37, 43, 56, 57, 58); 23 TC còn lại dựng bằng chạy phiếu lúc phiên Công bố, build chặn → Blocked
- **Cần ai:** BA

---

### Q-HKG-10 · Link Figma trên xlsx
- **Điền vào:** `README.md` §8 bảng Figma — điền link cho các dòng đang thiếu link trong xlsx
- **Tiến triển:** đã có snapshot B/C + mobile (`D-05` · `D-16`). QA 2026-08-21: **để khi có UI lên sẽ xem** — giữ treo, không chặn chạy smoke/checklist.
- **Ảnh hưởng:** nguồn «đã duyệt» chính thức trên xlsx vẫn thiếu link; assert bám snapshot + `decisions.md`
- **Cần ai:** QA khi UI sẵn · BA/designer nếu cần bổ sung xlsx
