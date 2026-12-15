# DiGo — Nền tảng số tương tác Xã – Thôn («Thôn bản số»)

> **Hiện trạng cập nhật tới 2026-11-04.** Nền tảng số tương tác Xã – Thôn («Thôn bản số»), tài liệu đề xuất chủ trương Sở KHCN; chờ hoàn thiện môi trường chạy thử. **Không có đợt chạy mới sau 28/10.**
>
> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **một tài liệu duy nhất**, và tài liệu đó là **báo cáo đề xuất chủ
> trương gửi UBND tỉnh** — **không phải đặc tả phần mềm**. Xem §0 trước khi dùng bất cứ dòng nào
> bên dưới làm căn cứ viết test.

---

## 0. ⚠ Tài liệu này là gì, và KHÔNG phải gì

| | |
|---|---|
| Tài liệu có | (1) `docs/Bao_cao_Nen_tang_Thon_ban_so_So_KHCN_Lang_Son_1.docx` — tờ trình xin chủ trương · (2) `docs/Tóm_tắt_chức_năng.md` — tóm tắt chức năng xã/thôn · (3) `docs/figma/ggov/` — Figma **GGOV** (mobile công khai) |
| Vai trò tài liệu | **Hướng phát triển / base cho dev** (`D-09`) — trong quá trình làm sẽ bổ sung; **chưa** phải bản chi tiết, đầy đủ, chính xác nhất. GGOV: tóm tắt design — map với Thôn bản số còn hỏi BA |
| Truy cập hệ thống | URL đã có; **chưa sẵn sàng chạy** theo QA 2026-08-22 — Q-DIGO-02 |

**Nó trả lời được:** hệ thống *hướng tới* làm gì · nhóm người dùng · nhóm chức năng · luồng chính ·
phạm vi triển khai.

**Nó KHÔNG đủ để:** chốt tên field / validation / trạng thái UI / thông báo lỗi / ma trận quyền đầy
đủ. Gen TC **dần** theo base + chỗ hở; khi UI/demo lệch → **hệ thật là căn cứ**, cập nhật gia tăng
(`K-06`). Không bịa chi tiết thiếu (`K-01`).

**Bẫy nguy hiểm nhất:** con số mục tiêu chính sách trong tờ trình ("dưới 05 phút", "trên 90%"…) —
**chỉ báo số đo, không chấm đạt/không đạt** (`D-13`).

**Nguồn gốc sản phẩm:** do **bên mình xây**, đề xuất khách; hướng ký HĐ và nhân bản nhiều xã
(`D-08`). Không tự nối MyMeeting hay vendor ngoài.

---

## 1. Hệ thống này làm gì

Nối **UBND xã** với **thôn, tổ dân phố** bằng một trục số duy nhất, thay cho cách làm hiện nay là
văn bản giấy + điện thoại + nhóm Zalo tự phát.

Bối cảnh: từ 01/7/2025 chính quyền địa phương chạy **2 cấp** (bỏ cấp huyện); Lạng Sơn sắp xếp còn
**65 xã, phường** (từ 194). Mỗi xã trực tiếp điều hành **hàng chục thôn, tổ dân phố** trên địa bàn
rộng gấp nhiều lần trước — nhiều thôn vùng cao, biên giới, cách trung tâm xã hàng chục ki-lô-mét.

Tư tưởng thiết kế tài liệu nêu: **«01 trục kết nối – 02 chiều tương tác – 03 nhóm người dùng»**

```
   CHIỀU XUỐNG                                          CHIỀU LÊN
   chỉ đạo · giao việc                        báo cáo · phản ánh hiện trường
   thông báo · cảnh báo khẩn                  kiến nghị của thôn
        │                                              ▲
        ▼                                              │
   UBND tỉnh ──► UBND xã ──► thôn, tổ dân phố ──► người dân
```

**Nguồn:** `Bao_cao_Nen_tang_Thon_ban_so...docx` §Tóm tắt, §I, §III.

---

## 2. Vai trò

Tài liệu chia **3 nhóm người dùng**, mỗi nhóm một loại thiết bị khác nhau — đây là điểm quyết định
cách test:

| Nhóm | Là ai ngoài đời | Dùng gì | Làm được gì | Tài khoản test |
|---|---|---|---|---|
| **Lãnh đạo, công chức xã/phường** | người điều hành cấp xã | **web điều hành + app di động** | giao nhiệm vụ, phát cảnh báo, duyệt báo cáo, xem bảng điều hành + bản đồ | ⚠ CHƯA CÓ — Q-DIGO-04 (gen TC trước, chạy sau) |
| **Cán bộ thôn, tổ dân phố** | trưởng thôn · bí thư chi bộ · ban công tác Mặt trận · công an viên · y tế thôn bản | **chỉ app di động**, "05 nút chức năng lớn, chữ to", **có chế độ offline** (`D-12`) | nhận việc, xác nhận, báo cáo hiện trường, điền biểu mẫu, gửi kiến nghị | ⚠ CHƯA CÓ — Q-DIGO-04 |
| **Người dân** | dân trong thôn | app hoặc **Zalo OA** (`D-11`) | nhận thông báo, gửi phản ánh, theo dõi kết quả | ⚠ CHƯA CÓ — Q-DIGO-04 |

> **Năm chức danh cán bộ thôn** là năm vai trò trong cùng nhóm — quyền khác nhau hay chỉ khác nhãn:
> chưa có account để kiểm (Q-DIGO-04). Phase hiện tại: phân tích + gen dần (`D-05`).

Tài khoản `admin` hiện có nằm ở đâu trong ba nhóm: **chưa rõ** (Q-DIGO-04).

**Nguồn:** báo cáo §III.2.

---

## 3. Module trong phạm vi

Tài liệu chia **7 nhóm chức năng mức cơ bản** (áp dụng thống nhất 65/65 xã) + **1 nhóm nâng cao tuỳ chọn**:

| # | Nhóm chức năng | Nội dung chính | Trong phạm vi test |
|---|---|---|---|
| 1 | **Chỉ đạo, điều hành xã → thôn** | gửi văn bản/thông báo tới 1 thôn / nhóm thôn / toàn bộ; theo dõi **đã nhận – đã đọc – đã thực hiện**; giao nhiệm vụ có hạn + nhắc việc; **cảnh báo khẩn** qua app + SMS; lịch họp, giấy mời điện tử | ✓ tất cả (`D-10`) |
| 2 | **Báo cáo, phản ánh thôn → xã** | báo cáo nhanh hiện trường (ảnh/video + **tự gắn định vị và thời gian** — bản đồ số `D-11`); **biểu mẫu điện tử**; **offline** (`D-12`) | ✓ |
| 3 | **Phục vụ trực tiếp thôn** *(tài liệu ghi là trọng tâm)* | **sổ tay điện tử địa bàn**; kiến nghị thôn; thông báo dân qua app/Zalo OA/loa; sổ đóng góp; ghi nhận khối lượng việc không chuyên trách | ✓ |
| 4 | **Giao ban trực tuyến xã – thôn** | họp trực tuyến, tài liệu điện tử, điểm danh, **kết luận → nhiệm vụ** | ✓ |
| 5 | **Bảng điều hành + bản đồ địa bàn** | tiến độ thôn realtime; bản đồ ranh giới/điểm trường/trạm y tế/vụ việc; xếp hạng thôn; trích xuất IOC tỉnh | ✓ |
| 6 | **Tương tác với người dân** | thông báo chính thống, phản ánh, **Zalo OA theo dõi** (`D-11`), truyền thanh thôn | ✓ |
| 7 | **Quản trị + an toàn thông tin** | phân quyền, nhật ký thao tác, đăng nhập nhiều lớp, sẵn sàng VNeID | ✓ |
| 8 | **Nâng cao — AI / TTS** | trợ lý AI biên bản · phát hiện số liệu bất thường · hỏi–đáp · TTS loa truyền thanh | ✓ (có trên build thì test; thiếu → Blocked) |

> **Cách gen TC Web+App** (`D-04`): chức năng chung → một case `[Both]`; riêng nền tảng → `[Web]` /
> `[App]`; tránh duplicate step.

**Nguồn:** báo cáo §IV · `docs/Tóm_tắt_chức_năng.md` · `D-10`.

---

## 4. Luồng nghiệp vụ chính

Tài liệu mô tả **5 luồng theo từng bước** (§V). Đây là phần dùng được nhất — nhưng vẫn là **luồng
dự kiến trong tờ trình**, chưa đối chiếu hệ thật.

### 4.1 Giao nhiệm vụ, chỉ đạo xã → thôn

```
 [Công chức xã soạn nội dung, đính kèm văn bản, chọn thôn nhận]
        │  (1 thôn · nhóm thôn · toàn bộ)
        ▼
 [Hệ thống gửi tức thời tới app cán bộ thôn]  ──► nội dung quan trọng gửi kèm SMS
        │
        ▼
 [Cán bộ thôn bấm "Đã nhận"]  ──► xã thấy danh sách thôn ĐÃ NHẬN / CHƯA NHẬN
        │
        ▼
 [Thôn thực hiện, cập nhật kết quả + ảnh minh chứng]
        │
        ▼
 [Công chức xã kiểm tra, xác nhận hoàn thành]  ──► tự thống kê phục vụ đánh giá tháng/quý
```

**Đã chốt (`D-19`, BA 2026-08-27):** thôn **được** từ chối nhiệm vụ; xã **sửa được** nhiệm vụ đã
giao rồi gửi lại; **"Quá hạn" không phải trạng thái riêng** — chỉ là note/cảnh báo gắn trên nhiệm vụ
đang *chưa tiếp nhận*/*đã nhận*/*đang thực hiện*; công chức xã xác nhận hoàn thành thì đóng luồng.

⚠ Nhãn chữ **chính xác** hiển thị trên UI cho các trạng thái/nút trên vẫn **CHƯA CÓ** — BA mới xác
nhận hành vi, chưa xác nhận chuỗi text. Lấy khi có UI probe, không bịa (`K-01`).

### 4.2 Báo cáo định kỳ thôn → xã

```
 [Xã phát hành biểu mẫu điện tử + thời hạn]
        ▼
 [Trưởng thôn điền trên điện thoại]  ──► MẤT SÓNG vẫn soạn được, tự gửi khi có kết nối
        ▼
 [Hệ thống tự cộng dồn số liệu tất cả các thôn thành bảng chung của xã]
        ▼
 [Công chức xã rà soát, yêu cầu chỉnh sửa (nếu cần)]  ──► trình lãnh đạo duyệt
        ▼
 [Số liệu đã duyệt lưu vào CSDL xã, trích xuất báo cáo cấp trên]
```

> Bước **"hệ thống tự cộng dồn"** là chỗ đáng test nhất của luồng này: cộng sai thì cả báo cáo của
> xã sai, mà không ai kiểm tay lại được.

**Đã chốt (`D-20`, BA 2026-08-27):** nộp muộn **không bị chặn**; báo cáo đã nộp **thu hồi sửa được**;
bảng tổng hợp xã **chỉ cộng số liệu của báo cáo xã đã nhấn "hoàn thành"** — báo cáo thôn nộp nhưng xã
còn đang yêu cầu sửa thì **chưa** nằm trong số liệu tổng hợp.

### 4.3 Báo cáo nhanh sự cố hiện trường

```
 [Cán bộ thôn chụp ảnh/quay video]  ──► hệ thống TỰ GẮN vị trí + thời gian (bản đồ số — D-11)
        ▼
 [Chọn loại vụ việc theo danh mục, gửi]
        ▼
 [Hệ thống TỰ CHUYỂN đến đúng công chức phụ trách lĩnh vực]
        │         └─► vụ việc nghiêm trọng: đồng thời báo lãnh đạo xã
        ▼
 [Xã phân công xử lý, cập nhật tiến độ]
        ▼
 [Thôn nhận phản hồi; toàn bộ hồ sơ lưu vết]
        └─► QUÁ HẠN: hệ thống tự nhắc và báo lãnh đạo xã
```

**Đã chốt (`D-21`, BA 2026-08-27):** danh mục vụ việc do **xã tự cấu hình**; "tự chuyển" dựa vào
**phòng ban** cán bộ (mỗi phòng ban được gán phụ trách loại vụ việc nào); "nghiêm trọng" **không có
ngưỡng số** — cán bộ thôn tự đánh giá, tick chọn thủ công; thời hạn lấy từ **cấu hình SLA chung**
nhưng cán bộ xã **sửa được ngay trên từng hồ sơ**. Không assert ngưỡng số cứng cho "nghiêm trọng".

### 4.4 Người dân phản ánh, kiến nghị

```
 [Người dân gửi qua app hoặc Zalo OA]
        └─ người chưa dùng điện thoại thông minh → phản ánh trực tiếp, TRƯỞNG THÔN NHẬP THAY
        ▼
 [Trưởng thôn xác minh sơ bộ tại chỗ, bổ sung thông tin/ảnh]
        ▼
 [Xã tiếp nhận, phân công xử lý theo thời hạn quy định]
        ▼
 [Kết quả phản hồi tới người dân và công khai theo quy định]
```

**Đã chốt (`D-22`, BA 2026-08-27):** trưởng thôn nhập thay vẫn dùng đúng form người gửi — ghi **tên
người dân thực sự phản ánh**, không phải tên trưởng thôn. Phản ánh trùng lặp: hệ **cảnh báo, không
chặn** — xác nhận tiếp thì vẫn tạo được.

### 4.5 Cảnh báo khẩn cấp

```
 [Lãnh đạo xã — hoặc chỉ đạo từ tỉnh — phát lệnh cảnh báo]
        ▼
 [Đến ĐỒNG THỜI 4 kênh: app cán bộ thôn (100%) · SMS · loa truyền thanh · app người dân]
        ▼
 [Cán bộ thôn xác nhận đã triển khai, báo nhanh tình hình + ảnh]
        ▼
 [Xã tổng hợp tự động theo thời gian thực, sẵn sàng báo cáo tỉnh]
```

> Luồng này chạm nhiều kênh. **Đã chốt trong phạm vi:** Zalo OA (dân theo dõi) · bản đồ/định vị khi
> sự cố (`D-11`). SMS / loa / VNeID / IOC: chưa nêu trong lượt chốt — không tự assert đã nối.

**Nguồn:** báo cáo §V.

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa | Hay bị nhầm với |
|---|---|---|
| **Thôn, tổ dân phố** | đơn vị dưới xã, **không phải cấp chính quyền** — là "cánh tay nối dài" của xã | đơn vị hành chính; thôn không có tư cách như xã |
| **Chính quyền 2 cấp** | tỉnh → xã, **bỏ cấp huyện** (từ 01/7/2025) | mô hình 3 cấp cũ |
| **Người hoạt động không chuyên trách ở thôn** | cán bộ thôn kiêm nhiệm, hưởng phụ cấp chứ không phải lương | công chức xã — khác hẳn về chế độ |
| **Nguyên tắc "6 rõ"** | rõ người · rõ việc · rõ trách nhiệm · rõ thẩm quyền · rõ thời gian · rõ kết quả | — |
| **Zalo OA** | tài khoản chính thức của xã trên Zalo, một kênh gửi thông báo | nhóm Zalo tự phát — chính là thứ nền tảng này thay thế |
| **Loa truyền thanh** | hệ thống loa của thôn, nền tảng **kết nối vào** để phát bản tin | thông báo trong app |
| **IOC tỉnh** | Trung tâm điều hành thông minh của tỉnh, nơi nền tảng trích xuất số liệu lên | bảng điều hành của xã |
| **Mức cơ bản / mức nâng cao** | 7 nhóm chức năng dùng chung / phân hệ AI tuỳ chọn | bản miễn phí – bản trả phí |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL** | `https://digital-gov.ddns.net/` — **bật theo yêu cầu**, không thường trực (`D-23`). **Báo Dev bật trước mỗi đợt test.** |
| **Cấp môi trường** | Có **dữ liệu thật** trên tenant `Hữu Lễ`/`Chi Lăng` — `D-03`. Tenant test sạch: **`Thất Khê`** (README §7). |
| **Multi-tenant** | ABP SaaS. Login chọn Organization: `System administration (Host)` / `Chi Lăng` / `Hữu Lễ` / `Thất Khê`. **Thôn KHÔNG phải tenant** — là đơn vị con trong tenant xã. Gói: 3 edition (Basic/Pro/Ultra); Pro+Ultra bật feature "Allow AI LLM", Basic tắt. |
| **Ứng dụng di động** | `com.digitalgov.mobile` **v1.0.1** (vc2, 2026-08-28) — login-first, bản đồ OSM, FCM. `admin` login OK; **tài khoản seed chưa login được app** — Dev đang fix (`Q-DIGO-25`). |
| **Hệ khác cùng tồn tại** | ⚠ có thể chung MTTQ (cùng ddns) — **chưa rõ**, không mượn — Q-DIGO-05 |
| **Mô hình dữ liệu** | Mỗi xã = 1 tenant tách biệt (xác nhận 2026-09-03). Cách ly chéo 2 xã chưa kiểm (thiếu account xã thứ 2) — Q-DIGO-14 |
| **Dashboard / cổng công khai** | ⚠ **dữ liệu demo hardcode frontend**, KHÔNG phản ánh dữ liệu tenant (`Q-DIGO-23` — Dev chưa hẹn ngày nối API thật). Nguồn tên thôn thật = màn "Quản lý đơn vị" / wizard, KHÔNG phải dashboard. |
| Tài khoản | `account.md` (gitignore) — alias `admin_A`; thiếu bộ theo vai trò — Q-DIGO-04 |
| **Được mutate dữ liệu** | Chỉ dữ liệu test tự tạo; **sau case phải xoá bằng API** (`D-03`) |
| **Có dữ liệu thật của người dùng** | **CÓ** — cấm lane `security`, cấm tải nặng, không đụng PII nhạy cảm (`D-03`) |

> ⛔ **Có dữ liệu thật:** không security · không tải nặng · không xuất PII · cleanup API bắt buộc.

**Lịch:** join test ~**2026-08-24** · demo khách ~**25–26/8** (`D-07`).

**Trùng hợp MTTQ:** cùng kiểu `*.ddns.net` — **có thể chung**, QA chưa rõ (Q-DIGO-05). Không mượn
selector/case đến khi chốt.

## 7. Fixture giữ lâu (`D-01`)

- **Tenant `Thất Khê`** (gói Pro) — tạo 2026-09-03 bởi user để test multi-tenancy; QA đã seed
  (`/admin/dev-tools/seeding`): 5 đơn vị (UBND xã + thôn Nà Cài/Pò Háng/Bản Chắt/Bản Díu) + 11 user
  (admin + QUAN_TRI/CAN_BO_XA/TRUC_XA + 8×CAN_BO_THON, mật khẩu convention). **Người chịu trách nhiệm:
  QA.** Giữ để: có tenant sạch tách khỏi `Hữu Lễ`/`Chi Lăng` (dữ liệu thật) mà chạy case `[Web]` an
  toàn. ⚠ Chưa có cờ dọn riêng / lịch quét (thiếu điều kiện `D-01` #3, #4) — nếu Dev không giữ thì
  đây là tenant dùng-rồi-xoá, không phải fixture chuẩn. Chi tiết: `results/digo/20260903-multitenancy/BATCH-REPORT.md` §S-01.
- Dữ liệu tạo trong lúc chạy case (nhiệm vụ, chỉ đạo, báo cáo…) vẫn phải dọn ngay sau case, tiền tố `QA-AUTOTEST`.

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/README.md` | câu hỏi còn treo — **Q-DIGO-02** (server) · **04** (account) · **05** (MTTQ) · **14** · **15** |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/` | tờ trình + `Tóm_tắt_chức_năng.md` (base — `D-09`) |
| `docs/figma/ggov/` | Figma **GGOV** — `LUONG-HE-THONG.md` · `REVIEW-BA-CONFIRM.md` · snapshot trích |

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** Azure DevOps: org `bpn25106`, project
**`GovServices-Platform`**, team **`GovServices-Platform Team`** (`D-06` · `cau-hinh-ado/bug-routing.yml`).

Ghi file trước, log ADO sau. Lệch nhau thì file đúng. Sprint path lấy từ `cau-hinh-ado/ado-sprints.yml` (không
đoán tên iteration).

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch

# kiểm server:
curl -sk -o /dev/null -m 15 -w "%{http_code}\n" https://digital-gov.ddns.net/
```

**Wave 1 (2026-08-22, cập nhật 2026-08-27):** `testcases/wave1-core/` — blueprint + `testcase_digo-wave1_20260822.xlsx`
(**76 TC** Web+App, tên file giữ nguyên ngày gốc — xem ghi chú trong `gen_testcase_digo_wave1.js`) ·
charter/questions cùng thư mục · `UI-PROBE_20260827.md` (nhãn UI thật, xã Hữu Lễ) ·
`review_manual_digo-wave1-delta_20260827.md` (Jordan review 6 case mới/sửa 27/8, đã áp dụng hết).
**Chạy 2026-08-27** (`results/digo/20260827-131509/BATCH-REPORT.md`): **31/76 TC** — 25 PASS · 2 FAIL
(chưa phân loại, chờ QA) · 49 BLOCKED (đa số Q-DIGO-04 phần App — di động tạm hoãn theo QA).

Chưa có automation. Bổ sung doc/UI sau → cập nhật gia tăng (`K-06`), không regenerate toàn bộ.

## 11. Ràng buộc riêng

- **Tài liệu = base / hướng phát triển**, chưa đủ chi tiết (`D-09`). Gen dần; thiếu → chỗ hở /
  Blocked khi chạy — không bịa.
- **Con số tờ trình:** chỉ báo số đo, **không** chấm đạt/không đạt (`D-13`).
- **Sản phẩm bên mình xây**, hướng nhân bản nhiều xã (`D-08`). Hệ thật lệch doc → hệ thật là căn cứ.
- **Gen Web + App**, case chung `[Both]`, tránh duplicate (`D-04`).
- **Offline** (`D-12`): thao tác được khi mất sóng, chưa báo thành công; có mạng thì **tự đồng bộ**
  (không bấm Gửi lại) — không trùng, không mất (`W1_65`). Timestamp nhận = lúc gửi thật; timestamp
  gửi = lúc đồng bộ (`D-18` · `W1_68`–`69`).
- **Upload App** (`D-14`): chặn sai định dạng + file **>15MB** (`W1_61`–`62`).
- **Push App** (`D-16`): background/tắt → notification → màn chi tiết (`W1_60`).
- **Dữ liệu thật** (`D-03`): cấm security / tải nặng / PII; cleanup **bằng API** sau case.
- **Lịch:** join ~24/8 · demo khách ~25–26/8 (`D-07`).
- **Không mượn MTTQ** đến khi chốt Q-DIGO-05.
