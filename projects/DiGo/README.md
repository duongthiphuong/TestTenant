# DiGo — Nền tảng số tương tác Xã – Thôn («Thôn bản số»)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **một tài liệu duy nhất**, và tài liệu đó là **báo cáo đề xuất chủ
> trương gửi UBND tỉnh** — **không phải đặc tả phần mềm**. Xem §0 trước khi dùng bất cứ dòng nào
> bên dưới làm căn cứ viết test.

---

## 0. ⚠ Tài liệu này là gì, và KHÔNG phải gì

| | |
|---|---|
| Tài liệu có | `docs/Bao_cao_Nen_tang_Thon_ban_so_So_KHCN_Lang_Son_1 (1).docx` — **1 file duy nhất** |
| Loại | Báo cáo của **Sở KH&CN Lạng Sơn** trình **UBND tỉnh Lạng Sơn**, tháng 8/2026, xin chủ trương triển khai |
| Truy cập hệ thống | **vẫn không vào được** — server tắt (kiểm 2026-08-19), chưa kiểm lại |

**Nó trả lời được:** hệ thống *dự kiến* làm gì · có những nhóm người dùng nào · các luồng nghiệp vụ
chính đi qua những bước nào · phạm vi triển khai và lộ trình.

**Nó KHÔNG có:** màn hình · tên trường · quy tắc kiểm tra dữ liệu · tên trạng thái · thông báo lỗi ·
phân quyền chi tiết · bất kỳ ràng buộc kỹ thuật nào. Tức là **chưa viết được test case chi tiết**
từ tài liệu này (`K-01`, `K-05`).

**Bẫy nguy hiểm nhất của tài liệu này:** nó đầy **con số mục tiêu chính sách** — "dưới 05 phút",
"trong khoảng 01 phút", "trên 90%", "100% thôn". Đây là **cam kết chính trị trong tờ trình**, không
phải tiêu chí nghiệm thu phần mềm. **Không được** biến chúng thành assert (Q-DIGO-13).

**Một chi tiết đáng lưu ý về nguồn gốc sản phẩm:** báo cáo ghi rõ các phân hệ *"đều đã có sản phẩm
hoàn chỉnh của doanh nghiệp công nghệ số trong nước, đang vận hành ổn định"*, và việc triển khai
*"chủ yếu là cài đặt, tùy biến"*. Nghĩa là thứ ở `digital-gov.ddns.net` **nhiều khả năng là sản phẩm
sẵn có của một nhà cung cấp**, không phải hệ viết mới theo báo cáo này — nên **hệ thật có thể khác
tài liệu khá nhiều**. Q-DIGO-08.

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
| **Lãnh đạo, công chức xã/phường** | người điều hành cấp xã | **web điều hành + app di động** | giao nhiệm vụ, phát cảnh báo, duyệt báo cáo, xem bảng điều hành + bản đồ | ⚠ CHƯA CÓ — Q-DIGO-04 |
| **Cán bộ thôn, tổ dân phố** | trưởng thôn · bí thư chi bộ · ban công tác Mặt trận · công an viên · y tế thôn bản | **chỉ app di động**, "05 nút chức năng lớn, chữ to", **có chế độ offline** | nhận việc, xác nhận, báo cáo hiện trường, điền biểu mẫu, gửi kiến nghị | ⚠ CHƯA CÓ — Q-DIGO-04 |
| **Người dân** | dân trong thôn | app hoặc **Zalo OA** | nhận thông báo, gửi phản ánh, theo dõi kết quả | ⚠ CHƯA CÓ — Q-DIGO-04 |

> **Năm chức danh cán bộ thôn** nêu ở trên là **năm vai trò khác nhau trong cùng một nhóm**. Tài liệu
> không nói họ có quyền khác nhau hay không — đây là câu hỏi phân quyền quan trọng nhất của dự án.
> ⚠ CHƯA CÓ — Q-DIGO-04

Tài khoản `admin` hiện có nằm ở đâu trong ba nhóm này: **chưa rõ**.

**Nguồn:** báo cáo §III.2.

---

## 3. Module trong phạm vi

Tài liệu chia **7 nhóm chức năng mức cơ bản** (áp dụng thống nhất 65/65 xã) + **1 nhóm nâng cao tuỳ chọn**:

| # | Nhóm chức năng | Nội dung chính | Trong phạm vi test |
|---|---|---|---|
| 1 | **Chỉ đạo, điều hành xã → thôn** | gửi văn bản/thông báo tới 1 thôn / nhóm thôn / toàn bộ; theo dõi **đã nhận – đã đọc – đã thực hiện**; giao nhiệm vụ có hạn + nhắc việc; **cảnh báo khẩn** qua app + SMS; lịch họp, giấy mời điện tử | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 2 | **Báo cáo, phản ánh thôn → xã** | báo cáo nhanh hiện trường (ảnh/video + **tự gắn định vị và thời gian**); **biểu mẫu điện tử** do xã tự thiết kế, hệ thống tự cộng dồn; **chế độ offline** | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 3 | **Phục vụ trực tiếp thôn** *(tài liệu ghi là trọng tâm)* | **sổ tay điện tử địa bàn** (dân cư, hộ nghèo, đối tượng chính sách, hạ tầng) **bàn giao nguyên vẹn khi đổi trưởng thôn**; kiến nghị của thôn có thời hạn trả lời; gửi thông báo tới dân qua app/Zalo OA/**loa truyền thanh**; **sổ công khai các khoản đóng góp**; **tự ghi nhận khối lượng công việc** của người hoạt động không chuyên trách | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 4 | **Giao ban trực tuyến xã – thôn** | họp trực tuyến trên nền tảng, tài liệu điện tử, điểm danh, **kết luận họp chuyển thành nhiệm vụ** | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 5 | **Bảng điều hành + bản đồ địa bàn** | tiến độ từng thôn theo thời gian thực; bản đồ ranh giới thôn, điểm trường, trạm y tế, vị trí vụ việc; **xếp hạng thôn theo tháng/quý**; trích xuất lên **IOC tỉnh** | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 6 | **Tương tác với người dân** | nhận thông báo chính thống, gửi phản ánh, kết nối **truyền thanh thôn** | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 7 | **Quản trị + an toàn thông tin** | phân quyền theo vai trò/vị trí công tác, **nhật ký lưu vết toàn bộ thao tác**, đăng nhập nhiều lớp, sẵn sàng **VNeID** | ⚠ CHƯA CÓ — Q-DIGO-09 |
| 8 | **Nâng cao — tuỳ chọn, không bắt buộc** | **trợ lý AI ghi biên bản: tự động bóc băng tiếng Việt, tóm tắt kết luận** · AI phát hiện số liệu bất thường · trợ lý hỏi–đáp nghiệp vụ · **chuyển văn bản thành giọng nói phát trên loa truyền thanh** | ⚠ CHƯA CÓ — Q-DIGO-09 |

> **Nhóm 8 chính là năng lực của [`projects/MyMeeting`](../MyMeeting/README.md)** — bóc băng tiếng
> Việt + tóm tắt kết luận cuộc họp. Chưa ai xác nhận hai dự án có liên quan nhau về sản phẩm hay
> nhà cung cấp; **không được tự nối** (Q-DIGO-08). Nhưng nếu đúng thì hiểu biết ở `MyMeeting`
> dùng lại được cho nhóm 8.

**Nguồn:** báo cáo §IV.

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

⚠ Tên trạng thái chính xác hiển thị trên giao diện: **CHƯA CÓ** — Q-DIGO-15.
⚠ Quá hạn thì sao, thôn từ chối nhiệm vụ được không, xã thu hồi nhiệm vụ đã giao được không:
**tài liệu không nói** — Q-DIGO-15.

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

### 4.3 Báo cáo nhanh sự cố hiện trường

```
 [Cán bộ thôn chụp ảnh/quay video]  ──► hệ thống TỰ GẮN vị trí + thời gian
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

⚠ Danh mục loại vụ việc, quy tắc "tự chuyển đến đúng công chức", ngưỡng "nghiêm trọng", thời hạn xử
lý: **tài liệu không nói** — Q-DIGO-15.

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

> Luồng này chạm **4 kênh gửi khác nhau**, trong đó SMS và loa truyền thanh là hệ bên ngoài.
> Test kiểu gì khi một kênh chết: Q-DIGO-11.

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
| **BASE_URL** | `https://digital-gov.ddns.net/` — **không truy cập được** (kiểm 2026-08-19: DNS không phân giải) — Q-DIGO-02 |
| **Cấp môi trường** | ⚠ CHƯA CÓ — Q-DIGO-03 |
| **Ứng dụng di động** | tài liệu nêu có **app Android + iOS** cho cán bộ thôn và công chức xã — **chưa có bản cài, chưa rõ có trong phạm vi test không** — Q-DIGO-10 |
| **Hệ khác cùng tồn tại** | ⚠ CHƯA CÓ — Q-DIGO-03 |
| **Mô hình dữ liệu** | tài liệu ghi **"mỗi xã một không gian dữ liệu riêng"** → nhiều tenant trên một hệ dùng chung toàn tỉnh. Cách ly giữa các xã là nhóm case bắt buộc — Q-DIGO-14 |
| Tài khoản | `account.md` (đã `.gitignore`) — alias `admin_A` trong mọi file kết quả |
| **Được mutate dữ liệu** | ⚠ CHƯA CÓ — Q-DIGO-03 |
| **Có dữ liệu thật của người dùng** | ⚠ CHƯA CÓ — Q-DIGO-03. Lưu ý: nếu đã chạy thí điểm thì dữ liệu là **dân cư, hộ nghèo, đối tượng chính sách** — dữ liệu cá nhân nhạy cảm |

> ⛔ Chưa trả lời Q-DIGO-03 thì **mặc định coi là hệ có dữ liệu thật**: không chạy lane `security`,
> không chạy case tải nặng, không xoá gì (`D-04`).

**Một điểm trùng hợp đáng hỏi, không phải kết luận:** DiGo dùng cùng khuôn tên miền (`*.ddns.net`)
và **cùng mật khẩu admin** với `projects/MTTQ`. Có thể cùng đơn vị triển khai. Chưa ai xác nhận —
Q-DIGO-05.

## 7. Fixture giữ lâu (`D-01`)

Hiện **không có**. Mọi dữ liệu tạo trong lúc test phải dọn ngay sau case.

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/README.md` | câu hỏi chưa ai chốt — **15 câu đang treo**, 4 câu chặn |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/` | 1 file — báo cáo đề xuất chủ trương (xem §0 về giới hạn của nó) |

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO project: ⚠ CHƯA CÓ — Q-DIGO-06 (`bug-routing.yml` đang để
`FILL_ME`, cố ý).

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch

# kiểm server đã bật lại chưa:
curl -sk -o /dev/null -m 15 -w "%{http_code}\n" https://digital-gov.ddns.net/
# 000 = vẫn chưa vào được
```

Chưa có automation.

## 11. Ràng buộc riêng

- **Tài liệu là tờ trình, không phải spec.** Đọc kỹ §0 trước khi lấy bất cứ dòng nào làm kỳ vọng.
- **Không biến con số chính sách thành assert** (`K-01`) — "dưới 05 phút", "trên 90%", "01 phút" là
  mục tiêu trong báo cáo gửi UBND tỉnh, chưa ai nói đó là tiêu chí nghiệm thu. Q-DIGO-13.
- **Sản phẩm nhiều khả năng là hàng có sẵn của nhà cung cấp**, chỉ tuỳ biến. Hệ thật lệch tài liệu
  là chuyện bình thường ở đây — lệch thì **hệ thật là căn cứ viết test**, còn chênh lệch thành câu
  hỏi gửi khách.
- **Trọng tâm nghiệp vụ là app di động**, không phải web. Cán bộ thôn — nhóm người dùng đông nhất và
  là "trung tâm phục vụ" theo tài liệu — **chỉ dùng app**. Test mỗi web là bỏ sót phần lớn sản phẩm.
  Q-DIGO-10.
- **Chế độ offline là chức năng nghiệp vụ, không phải chi tiết kỹ thuật.** Nó tồn tại vì thôn vùng
  cao mất sóng. Không test được offline thì không kết luận được gì về nhóm chức năng 2. Q-DIGO-12.
- **Dữ liệu chạm tới dân cư, hộ nghèo, đối tượng chính sách** — dữ liệu cá nhân nhạy cảm. Mọi file
  kết quả phải che, dùng alias (`D-04`).
