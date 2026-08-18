# Kết quả kiểm phân quyền màn `/admin/Cms/BlogPosts` — MTTQ Cao Bằng

Ngày: **2026-08-14 10:35–10:51** · Môi trường: `https://ubmattran-caobang.ddns.net`
Yêu cầu (QA nêu trong lượt chạy): *chỉ super admin được hiển thị trên UI và truy cập được link;
các quyền khác không được hiển thị và không truy cập được.*

Phạm vi chạy: **CHỈ ĐỌC** — chỉ `GET` + `POST /api/account/login`. Không tạo/sửa/xoá dữ liệu nào,
không sinh dữ liệu `QA-AUTOTEST` → **không có gì phải dọn**.

Bằng chứng: `evidence-cms-20260814/`

---

## Kết luận: **PASS** — đúng kỳ vọng, trên cả ba tầng

Kiểm **20 tài khoản / 13 vai trò** (19 fixture `QA-AT-*` + tài khoản gốc của khách), mỗi tài khoản
ba phép đo độc lập:

| Tầng | Cách đo | Super admin (2 TK) | 18 tài khoản còn lại |
|---|---|---|---|
| **1. Menu trên UI** | `GET /admin/Home`, tìm `id="MenuItem_Cms_BlogPosts"` | **có** mục *Tin bài → Đăng bài* | **không** có (kể cả nhóm cha `MenuItem_Cms`) |
| **2. Truy cập link trực tiếp** | `GET /admin/Cms/BlogPosts` | mở được, render màn *Đăng bài* | **bị chặn** → `/admin/Account/AccessDenied` |
| **3. API dữ liệu đứng sau màn** | `GET /api/cms-kit-admin/blogs/blog-posts` | `200` JSON, `totalCount = 258` | **`403`** khi gọi kiểu XHR |

**Không có vai trò nào vượt rào.** Ẩn menu ở đây là ẩn thật, không phải chỉ giấu giao diện:
tầng 2 và tầng 3 đều chặn độc lập.

### Chi tiết 20 tài khoản

| Tài khoản | Vai trò | Menu | Link trực tiếp | API |
|---|---|---|---|---|
| `admin` | `ADMIN_SUPER` | ✅ thấy | ✅ mở được | `200` (258 bài) |
| `QA-AT-admin-super` | `ADMIN_SUPER` | ✅ thấy | ✅ mở được | `200` |
| `QA-AT-mttq-xa-a` · `QA-AT-mttq-xa-b` · `QA-AT-mttq-phuong-thuc-phan` | `MTTQ_XA_PHUONG` | ✖ | AccessDenied | `403` |
| `QA-AT-mttq-tinh` | `MTTQ_TINH` | ✖ | AccessDenied | `403` |
| `QA-AT-hdnd-xa-a` · `QA-AT-hdnd-phuong-thuc-phan` | `HDND_XA_PHUONG` | ✖ | AccessDenied | `403` |
| `QA-AT-hdnd-tinh` | `HDND_TINH` | ✖ | AccessDenied | `403` |
| `QA-AT-ubnd-xa-a` · `QA-AT-ubnd-phuong-thuc-phan` | `UBND_XA_PHUONG` | ✖ | AccessDenied | `403` |
| `QA-AT-ubnd-tinh` | `UBND_TINH` | ✖ | AccessDenied | `403` |
| `QA-AT-songanh` · `QA-AT-so-congthuong` · `QA-AT-so-giaoduc` | `SO_NGANH_UBND_TINH` | ✖ | AccessDenied | `403` |
| `QA-AT-viewer-tinh` | `VIEWER_TINH` | ✖ | AccessDenied | `403` |
| `QA-AT-viewer-dv` | `VIEWER_DON_VI` | ✖ | AccessDenied | `403` |
| `QA-AT-multirole` | `MTTQ_XA_PHUONG` + `HDND_XA_PHUONG` | ✖ | AccessDenied | `403` |
| `QA-AT-norole` · `QA-AT-selfreg` | *(không vai trò)* | ✖ | AccessDenied | `403` |

Thêm: **chưa đăng nhập** gọi `/admin/Cms/BlogPosts` → chuyển hướng
`/admin/Account/Login?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts`, không lộ nội dung.
(Route có thật và có gác: `/admin/Cms` trơn trả 404, còn `/admin/Cms/BlogPosts` mới đòi đăng nhập.)

---

## Hai phát hiện ngoài phạm vi yêu cầu, cần xử lý

### 🔴 L-CMS-01 · `/admin/Account/Login` trả **HTTP 500** — không ai đăng nhập mới được

- Đo 8 lần rải trong 15 phút (10:35 → 10:51), **500 cả 8 lần**. Thân trang là trang lỗi của chính
  hệ thống: *"500 — Hệ thống gặp sự cố khi xử lý yêu cầu của bạn."*
- Không phải lỗi client: thử bằng `fetch` thuần, bằng header trình duyệt đầy đủ, và bằng
  Chromium thật — đều 500.
- **Cổng công khai vẫn sống**: `/` · `/gui-phan-anh` · `/tra-cuu` đều `200`.
- **Phiên đăng nhập cũ vẫn dùng được** — đó là lý do người đang mở sẵn tab admin chưa thấy sự cố.
  Ai đăng xuất hoặc hết phiên sẽ **không vào lại được**.
- Ảnh hưởng: chặn toàn bộ test cần đăng nhập qua UI. Lượt này đi vòng được bằng
  `POST /api/account/login` (endpoint này còn hoạt động), nên vẫn chấm được kết quả ở trên.

> Đây là lỗi P0 của môi trường/sản phẩm, không phải lỗi phân quyền. Chưa ghi vào `BUG-LIST.md` —
> chờ QA xác nhận có muốn log không.

### ⬜ L-CMS-02 · Super admin bị chặn ở `/admin/Cms/Comments` — **ĐÃ LÀM RÕ, KHÔNG PHẢI LỖI**

> **Chốt 2026-08-14, sau khi kiểm feature flag.** `GET /api/abp/application-configuration` cho thấy
> CmsKit chỉ bật **3** tính năng: `CmsKit.BlogEnable=true` · `CmsKit.PageEnable=true` ·
> `CmsKit.TagEnable=true`. **`CmsKit.CommentEnable` không có trong danh sách** → tính năng Bình luận
> đang tắt, nên màn quản trị của nó bị chặn với **mọi** tài khoản, kể cả super admin.
> Đây là hành vi đúng của ABP CmsKit khi feature tắt, **không mâu thuẫn R-06** và không cần hỏi PO.
> Phần bên dưới giữ lại làm dấu vết quá trình suy luận.

Quét các màn CMS anh em bằng cùng phương pháp:

| Màn | Super admin | `MTTQ_TINH` |
|---|---|---|
| `/admin/Cms/BlogPosts` | mở được | AccessDenied |
| `/admin/Cms/Blogs` | mở được | AccessDenied |
| `/admin/Cms/Pages` | mở được | AccessDenied |
| `/admin/Cms/Tags` | mở được | AccessDenied |
| **`/admin/Cms/Comments`** | **AccessDenied** | AccessDenied |
| `/admin/Cms/Menus` | 404 (route không tồn tại) | 404 |

Thoạt nhìn mâu thuẫn **R-06** (`tai-lieu/nghiep-vu.md`: *ADMIN_SUPER thao tác được mọi hành động*)
nên ban đầu đã ghi thành câu hỏi mở cho PO. Kiểm feature flag xong thì rõ là do tính năng Bình luận
bị tắt — xem khung ở trên. **Đã đóng, không cần PO trả lời.**

**Lưu ý về menu:** trong toàn bộ menu admin, nhóm *Tin bài* **chỉ có đúng một mục là `Đăng bài`**
(`/admin/Cms/BlogPosts`). Các route `Blogs` · `Pages` · `Tags` mở được nhưng **không có link nào
trỏ tới** — chúng là route mặc định của module ABP CmsKit, tôi tìm ra bằng cách gõ thẳng URL chứ
không phải bấm từ giao diện. `Menus` thì không tồn tại (404).

---

## Cách chạy lại

```bash
# Mật khẩu script tự đọc từ MTTQ/qa/account.md, không cần export biến môi trường
node --use-system-ca evidence-cms-20260814/kiem-blogposts.js   # menu + link trực tiếp, 20 tài khoản
node --use-system-ca evidence-cms-20260814/kiem-api.js         # API đứng sau màn
```

**Bẫy đã mắc phải khi chạy lượt này — đọc trước khi tin số liệu:** bản đầu của `kiem-api.js` chấm
"18 vai trò gọi được API" vì thấy `HTTP 200`. Sai: client đi theo redirect nên `200` đó là **trang
HTML AccessDenied**, không phải dữ liệu. Phải kiểm `content-type` và thân phản hồi mới kết luận
được. Gọi kiểu XHR (`X-Requested-With: XMLHttpRequest`) thì server trả đúng `403`.

> Ghi chú phụ về API: khi bị từ chối, endpoint trả `403` nhưng thân là **HTML** chứ không phải JSON
> (`content-type: text/html`). Đúng status, sai kiểu nội dung cho một API. Mức thấp, chưa log.

---

## TC đề xuất (đẩy vào `testcase/testcase.md` lần tới)

| # | Case đề xuất | Vì sao |
|---|---|---|
| PQ-07.1 | Chỉ `ADMIN_SUPER` thấy menu *Tin bài* và mở được `/admin/Cms/BlogPosts` | chính lượt này, đã có code chạy sẵn |
| PQ-07.2 | Vai trò thường gọi thẳng `/api/cms-kit-admin/blogs/blog-posts` phải nhận `403` | ẩn menu không đủ, phải chặn ở backend |
| PQ-07.3 | Quét toàn bộ `/admin/Cms/*` đối chiếu super admin vs vai trò thường | phát hiện được L-CMS-02 |
| PQ-07.4 | Sau khi đăng xuất, mọi màn `/admin/Cms/*` phải đẩy về Login | đã đo ở lượt này, chưa thành case |
