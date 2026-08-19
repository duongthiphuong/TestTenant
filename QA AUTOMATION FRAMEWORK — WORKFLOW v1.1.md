# QA AUTOMATION FRAMEWORK — WORKFLOW v1.1

Bản kế thừa `WORKFLOW FINAL v1.md`. **Triết lý không đổi**: không đoán · có bằng chứng · dọn dữ
liệu · người quyết. Thay đổi nằm ở chỗ 20 luật rời rạc được xếp vào **4 lớp kiểm soát**, và ba lỗ
hổng của v1.0 được bịt lại.

---

## Có gì khác v1.0

| | v1.0 | v1.1 |
|---|---|---|
| Cách tổ chức luật | 7 nhóm A–G theo chủ đề | **4 lớp kiểm soát**, mã luật mang tên lớp |
| Số luật | 20 | 20 (gộp 6 luật trùng, thêm 7 luật mới, **xoá 1 luật nguy hiểm**) |
| Sơ đồ | 1 sơ đồ lớn, mâu thuẫn với luật | 3 sơ đồ nhỏ, khớp luật |
| Lỗ hổng lớn nhất | không có chỗ cho *"dụng cụ đo bị hỏng"* | lớp Execution Integrity |

**Xoá `RULE 18`** (cho phép commit `.env` / `account.md` vào private Git). Lý do ở `D-04`.

**Bảy luật mới**, tất cả sinh ra từ sự cố thật đã xảy ra, không phải từ lý thuyết:

- `K-02` phân biệt dữ liệu nghiệp vụ với dữ liệu thăm dò
- `E-01` dụng cụ đo phải tự chứng minh
- `E-02` xác nhận đúng hệ + dấu vân tay môi trường
- `E-04` trạng thái `INVALIDATED` và luật đối chứng
- `D-01` cơ chế đăng ký fixture giữ lâu
- `H-04` một nguồn sự thật cho defect
- `K-03` cấp chỗ ở cho kết luận *not-a-bug*

---

## I. BỐN LỚP KIỂM SOÁT

Bốn lớp này **không phải bốn chặng nối tiếp**. Chúng là bốn thứ **vi phạm được độc lập với nhau**,
nên hãy dùng chúng như **bốn câu hỏi hỏi được với bất kỳ kết quả nào, ở bất kỳ thời điểm nào**:

```
  LỚP 1  KNOWLEDGE             Ta có hiểu đúng thứ cần test không?
         Tri thức

  LỚP 2  EXECUTION INTEGRITY   Lượt chạy có đo đúng thứ nó nói nó đo không?
         Toàn vẹn phép đo

  LỚP 3  DATA INTEGRITY        Hệ thống có được trả về như lúc nhận không?
         Toàn vẹn dữ liệu

  LỚP 4  HUMAN DECISION        Mỗi quyết định khó đảo có người đứng tên không?
         Quyết định của người
```

Một kết quả **hỏng ở lớp nào thì vô giá trị theo kiểu của lớp đó**:

| Hỏng ở | Triệu chứng | Hậu quả |
|---|---|---|
| Knowledge | Test đúng kỹ thuật, sai nghiệp vụ | PASS mà sản phẩm vẫn sai |
| Execution Integrity | Báo cáo đầy đủ, số liệu là rác | Log bug oan cho dev, hoặc bỏ sót lỗi thật |
| Data Integrity | Môi trường bẩn dần | Lượt chạy sau nhiễu, không ai biết từ đâu |
| Human Decision | AI tự quyết | Không ai chịu trách nhiệm khi sai |

> **Lưu ý về lớp 2.** Ở v1.0, lớp này chỉ có 3 luật — mỏng nhất — và nó chính là lớp đã suýt cho ra
> một báo cáo sai hoàn toàn. Đây là lớp cần đầu tư nhất, không phải lớp phụ.

---

## II. SƠ ĐỒ

### A. Chuẩn bị — từ tài liệu tới testcase sẵn sàng

```
  ĐỌC CONTEXT DỰ ÁN                              ← K-04
  README · decisions.md · pending/ · docs/ · TC cũ · automation cũ
         │
         ▼
  PHÂN TÍCH YÊU CẦU
         │
    ┌────┴────────────────────┐
  Đủ rõ                  Thiếu / mơ hồ           ← K-01
    │                         │
    │                    ghi vào pending/
    │                         │
    │                    QA · PO · BA chốt       ← CỔNG NGƯỜI 1
    │                         │
    │                    decisions.md            ← K-03
    │                         │
    └────┬────────────────────┘
         ▼
  ĐÃ CÓ TESTCASE CHƯA?
    ┌────┴────────────────────┐
  CHƯA                       RỒI
    │                         │
  Blueprint                   │                  ← K-05
    │                         │
  QA duyệt phạm vi            │                  ← CỔNG NGƯỜI 2
    │                         │
  Sinh TC                     │
    │                         │
  AI review (chỉ tìm lỗi)     │                  ← H-01
    │                         │
  QA chọn sửa gì              │
    │                         │
    └────┬────────────────────┘
         ▼
  TESTCASE SẴN SÀNG
```

### B. Chạy — hai cổng trước khi tin bất kỳ con số nào

```
  TESTCASE SẴN SÀNG
         │
         ▼
  ┌──────────────────────────────────────┐
  │ E-01a TỰ KIỂM DỤNG CỤ ĐO             │   Bộ chấm điểm, bộ đọc kết quả,
  │       self-test bộ chấm / bộ đọc     │   bộ so khớp có còn đúng không?
  └──────────────┬───────────────────────┘
                 │
  ┌──────────────┴───────────────────────┐
  │ E-02  CỔNG MÔI TRƯỜNG                │   Site · Login · Role · Data permission
  │       + XÁC NHẬN ĐÚNG HỆ             │   + target thực tế == target dự kiến
  └──────────────┬───────────────────────┘
                 │
            ┌────┴────┐
          HỎNG       ĐẠT
            │         │
        BLOCKED       ▼
        Dừng batch  CANARY
        Ghi lý do     │
                      ▼
                   RUN-TC
                      │
  ┌───────────────────┴──────────────────┐
  │ E-01b ASSERTION VỆ SINH              │   Kiểm chính DỮ LIỆU THU ĐƯỢC,
  │       trên dữ liệu thu được          │   không phải kiểm sản phẩm
  └───────────────────┬──────────────────┘
                      │
            ┌─────────┴─────────┐
      Dữ liệu đáng tin    Dữ liệu KHÔNG đáng tin
            │                   │
            │              INVALIDATED              ← E-04
            │              Sửa dụng cụ → chạy lại
            │              TUYỆT ĐỐI không báo số
            ▼
      PASS · FAIL · BLOCKED
```

### C. Sau khi chạy — kết cục nào cũng phải dọn

```
      PASS · FAIL · BLOCKED
            │
            ▼
  ┌──────────────────────────────────────┐
  │ LỚP 3 · DATA INTEGRITY               │   Áp dụng cho CẢ BA kết cục,
  │ Cleanup  →  Verify cleanup           │   nếu case có tạo/sửa dữ liệu
  └──────────────┬───────────────────────┘   ← D-01 · D-02
                 ▼
          THU BẰNG CHỨNG                      ← E-03
                 │
       ┌─────────┴──────────────────┐
   PASS · BLOCKED                  FAIL
       │                            │
       │                   PHÂN LOẠI THẤT BẠI (8 nhãn)   ← E-05
       │                            │
       │              ┌─────────────┴─────────────┐
       │        Không phải bug              Nghi là bug
       │              │                           │
       │        Ghi lý do vào               QA XÁC NHẬN    ← CỔNG NGƯỜI 3
       │        sổ not-a-bug                      │
       │              │                     ┌─────┴─────┐
       │              │                  KHÔNG         CÓ
       │              │                     │           │
       │              └─────────────────────┘       LOG BUG
       │                                                │
       │                                            DEV FIX
       │                                                │
       │                                   RECHECK ĐÚNG CASE CŨ   ← H-03
       │                                                │
       │                                      ┌─────────┴────────┐
       │                                    FAIL               PASS
       │                                      │                  │
       │                              Reopen / điều tra   PHÂN TÍCH ẢNH HƯỞNG
       │                                      │                  │
       │                                      │            QA duyệt scope
       │                                      │                  │
       │                                      │             REGRESSION
       │                                      │                  │
       │                                      └────────┬─────────┘
       │                                               │
       └───────────────────────┬───────────────────────┘
                               ▼
                        BATCH REPORT
                 (bắt buộc kèm dấu vân tay môi trường)
                               │
                               ▼
                     CẬP NHẬT TRI THỨC
        README · decisions.md · sổ not-a-bug · TC · automation
                               │
                               ▼
                          CHU KỲ SAU
```

> Ba điểm sơ đồ v1.0 làm sai, nay đã sửa: **cleanup nằm trên cả ba nhánh** (v1.0 chỉ đặt ở nhánh
> FAIL, mâu thuẫn với chính RULE 11); **BLOCKED có đích đến** thay vì cụt; **regression có đường
> quay về** BATCH REPORT thay vì bốc hơi.

---

## III. BỘ LUẬT THEO LỚP

Mã luật mang tên lớp — trích luật là biết ngay lớp nào đang bị vi phạm.

---

## LỚP 1 · KNOWLEDGE — Ta có hiểu đúng thứ cần test không?

### `K-01` — Không đoán

Thiếu thông tin, spec mơ hồ, thiếu tài khoản, thiếu dữ liệu → **không suy diễn**.

```
Thiếu / mơ hồ  →  ghi vào pending/  →  BLOCKED nếu chặn việc test
```

Đặc biệt: **không tự chọn ngưỡng số** khi spec không ghi. Không có ngưỡng thì báo cáo con số đo
được, **không** chấm đạt/không đạt.

Và không lấy quy định pháp luật từ trí nhớ — mọi assert pháp lý phải trích được điều khoản từ tài
liệu nguồn.

### `K-02` — Hai loại dữ liệu, đối xử ngược nhau

Đây là chỗ `K-01` hay bị hiểu quá tay thành "không được bịa gì cả".

| Loại | Ví dụ | Thiếu thì làm gì |
|---|---|---|
| **Dữ liệu nghiệp vụ** | tài khoản thật, hồ sơ, số liệu, tên đơn vị | **BLOCKED.** Tuyệt đối không bịa |
| **Dữ liệu thăm dò tổng hợp** | chuỗi 65 ký tự, emoji, `<script>`, file 11MB, PDF hỏng | **Bắt buộc sinh ra.** Chính nó là nội dung của case biên |

Lẫn hai loại này thì hoặc là bịa số liệu nghiệp vụ (nguy hiểm), hoặc là bỏ trắng toàn bộ case biên
(vô dụng).

### `K-03` — Kết luận đã chốt phải có chỗ ở

Mọi thứ **đã được người chốt** đều phải nằm trong một file, không nằm trong chat:

| Loại kết luận | Nơi lưu |
|---|---|
| Nghiệp vụ đã xác nhận nhưng docs chưa ghi | `decisions.md` |
| QA kết luận **không phải bug** kèm lý do | sổ `not-a-bug` |
| Bài học rút ra sau mỗi lượt sinh/chạy | `learnings.md` của skill |
| Vấn đề chưa ai chốt | `pending/` |

`pending/` = chưa biết · `decisions.md` = đã chốt.

Ghi *not-a-bug* không phải thủ tục hành chính: lần sau AI gặp lại đúng triệu chứng đó sẽ không đem
đi log bug lần nữa. Không có file thì luật này chỉ là lời khuyên.

### `K-04` — Đọc context trước khi làm

```
README → decisions.md → pending/ → docs/ → TC cũ → automation cũ
```

Không tự dựng lại hiểu biết về dự án từ đầu nếu context đã tồn tại.

### `K-05` — Blueprint trước, testcase sau

```
Yêu cầu → Blueprint → QA duyệt phạm vi → mới sinh TC
```

Không sinh hàng loạt testcase trước khi phạm vi được duyệt. Sinh 200 case sai phạm vi tốn hơn nhiều
so với duyệt một blueprint.

### `K-06` — Thay đổi thì cập nhật gia tăng

```
Thay đổi → Phân tích ảnh hưởng → QA duyệt → chỉ sửa phần bị ảnh hưởng
```

**Không regenerate toàn bộ** testcase/automation nếu không cần. Regenerate làm mất mọi chỉnh tay và
mọi bài học đã tích vào file.

---

## LỚP 2 · EXECUTION INTEGRITY — Lượt chạy có đo đúng thứ nó nói không?

> Lớp này tồn tại vì một dạng hỏng mà các lớp khác **không bắt được**: script chạy trơn tru, không
> ném lỗi, xuất báo cáo đầy đủ kèm ảnh chụp — và toàn bộ số liệu là rác. Nó không phải FAIL, không
> phải BLOCKED, và nó **qua sạch mọi cổng bằng chứng**, vì bằng chứng chính là ảnh chụp cái dụng cụ
> đang đọc nhầm chỗ.

### `E-01` — Dụng cụ đo phải tự chứng minh

Trước khi tin bất kỳ con số nào, **dụng cụ đo phải chứng minh nó còn đúng**. Hai phần bắt buộc:

**a) Self-test trước batch.** Bộ chấm điểm, bộ so khớp, bộ đọc kết quả phải có bộ test riêng, chạy
trước mỗi batch. Self-test fail → **không chạy batch**, ngang hàng với cổng môi trường hỏng.

**b) Assertion vệ sinh trên dữ liệu thu được.** Không kiểm sản phẩm — kiểm chính cái mình vừa thu về.
Tối thiểu:

```
· Hai case liên tiếp KHÔNG được có kết quả giống hệt nhau từng byte
    → dấu hiệu đọc lại kết quả của case trước

· Kết quả KHÔNG được trùng chuỗi mẫu đã biết
    → lời chào mặc định, "Đang tải...", "Đang tìm kiếm",
      thông báo lỗi hệ thống, chuỗi rỗng

· Kết quả KHÔNG được ngắn bất thường so với phân bố của batch
    → dấu hiệu bắt nhầm phần tử
```

Danh sách chuỗi mẫu là **tài sản tích luỹ**: mỗi lần phát hiện một chuỗi mới lọt lưới, thêm nó vào
và ghi lý do ngay tại chỗ.

### `E-02` — Đúng hệ, và chứng minh được là đúng hệ

**a) Cổng môi trường.** `Site/API OK → Login OK → Role OK → Data permission OK → CANARY`.
Không qua → **không chạy batch chính**.

**b) Xác nhận đúng hệ.** Cổng trên **không đủ**: khi có nhiều hệ cùng sống, cùng mã nguồn, khác dữ
liệu — chạy nhầm hệ thì cả 5 mục trên đều PASS, và bạn nhận về một báo cáo sạch sẽ, hợp lý, sai.
Phải đối chiếu **target thực tế** với **target dự kiến** trước khi chạy.

**c) Dấu vân tay môi trường.** Mọi báo cáo, ở đầu file, bắt buộc có: `URL đã bắn vào` ·
`commit / phiên bản` · `thời điểm` · `tài khoản (alias)`. Không phải để đẹp — để ba tuần sau còn
cãi được là số liệu đó của hệ nào.

### `E-03` — PASS phải có bằng chứng

Không có artifact phù hợp thì ghi `BLOCKED`, **không ghi PASS**.

Bằng chứng hợp lệ: ảnh chụp · DOM · network · API response · console · trace · video · số đo hiệu năng.

> Đọc kèm `E-01`: bằng chứng chứng minh **đã quan sát thấy**, nó **không** chứng minh **đã quan sát
> đúng chỗ**. Hai luật này phải đi cùng nhau mới đủ.

### `E-04` — Kết quả không đáng tin thì không được báo

**a) `INVALIDATED` là trạng thái riêng**, khác `FAIL` và khác `BLOCKED`:

| Trạng thái | Nghĩa |
|---|---|
| `PASS` / `FAIL` | Đã đo được, kết quả tin được |
| `BLOCKED` | Chưa đo được, và biết rõ vì sao |
| `INVALIDATED` | **Tưởng đã đo được, hoá ra không.** Số liệu phải bị huỷ |

Lượt chạy `INVALIDATED`: **giữ lại file** kèm cảnh báo ở đầu — nó là bằng chứng cho lỗi dụng cụ —
nhưng **cấm trích số** từ đó sang bất kỳ báo cáo nào.

**b) Luật đối chứng.** Kết quả lệch mạnh so với lượt chạy trước trên **cùng phạm vi** thì phải
**giải thích được nguyên nhân trước khi báo**. Nhảy vọt bất thường là tín hiệu dừng, không phải một
phát hiện. Trước khi đổ cho sản phẩm, hỏi đã đổi gì ở phía mình chưa.

### `E-05` — FAIL ≠ BUG

Automation FAIL chỉ là **Potential Failure**. Phải phân loại vào một trong tám nhãn:

```
Application Bug · Testcase Issue · Automation Issue · Data Issue
Environment Issue · Flaky · Requirement Unclear · Unknown
```

**Mỗi nhãn phải có tiêu chí viết ra**, kể cả `Flaky`. Không có tiêu chí thì `Flaky` biến thành thùng
rác để phủi mọi FAIL khó chịu.

> **Kho này chốt (2026-08-18):** `retries = 0` — một lần fail là fail thật, không che bằng retry tự
> động. Gọi là `Flaky` **chỉ khi** chạy lại đúng **3 lần** mà kết quả đổi **ít nhất 1 lần**, và báo
> cáo phải **ghi rõ số lần chạy + kết quả từng lần**. Không ghi số lần thì nhãn không hợp lệ.

Dự án chọn `retries = 0` hay `retries > 0` là quyết định phải ghi rõ và giải thích, không để mặc
định thư viện quyết thay.

---

## LỚP 3 · DATA INTEGRITY — Hệ thống có được trả về như lúc nhận không?

### `D-01` — Cleanup sau từng case, trừ fixture đã đăng ký

**Mặc định:** dữ liệu case tạo ra hoặc sửa đổi phải được dọn **ngay sau case đó**, không để cuối
batch. Áp dụng cho **cả `PASS`, `FAIL`, `BLOCKED`** — miễn là case đã chạm vào dữ liệu.

**Ngoại lệ có cơ chế:** một số bộ dữ liệu cố tình giữ lại giữa các lượt chạy — vì dựng lại tốn hàng
chục phút, vì QA cần mở xem tay, hoặc vì lượt sau tái sử dụng. Đó là nhu cầu chính đáng, nhưng phải
**đăng ký**, không được ngầm hiểu:

```
· Tên bộ dữ liệu có tiền tố nhận diện được
· Ghi vào README dự án: giữ để làm gì, ai chịu trách nhiệm
· Có cờ dọn riêng trong script cleanup, dọn được khi cần
· Có lịch quét định kỳ để nó không sống mãi
```

Không có bốn thứ trên thì đó không phải fixture — đó là rác.

> Luật tuyệt đối cho một việc có ngoại lệ chính đáng sẽ bị vi phạm hàng ngày, và luật bị vi phạm
> hàng ngày thì không còn là luật.

### `D-02` — Cleanup phải verify

```
delete()  →  đọc lại  →  xác nhận đã mất
```

Không chỉ gọi `delete()` rồi tin. Nếu UI có cờ «hiển thị mục đã xoá / đã thu hồi» thì phải bật cờ đó
lên rồi lọc lại mới được kết luận là sạch.

Cleanup thất bại → `CLEANUP_FAILED` + cảnh báo môi trường. Không nuốt lỗi.

### `D-03` — Shared static ≠ generated, và shared thì không nhân bản

| | Nơi để | Cleanup |
|---|---|---|
| **Static dùng chung** — file mẫu, file hỏng, file biên | `shared/test-data/` | **Không** dọn |
| **Sinh trong lúc test** — user, bản ghi, giao dịch | tạo lúc chạy | **Bắt buộc** dọn (`D-01`) |

Dữ liệu dùng được cho nhiều dự án thì để ở `shared/`, **không copy vào từng dự án**. Bản sao sẽ trôi
khỏi nhau, rồi hai dự án test trên hai bộ dữ liệu khác nhau mà tưởng là giống.

### `D-04` — Không commit secret. Private repo không phải secret vault.

Tuyệt đối không đưa vào repo, **bất kể repo private hay public**:

```
mật khẩu · tài khoản cá nhân · credential khách hàng · API key
database password · token / PAT · email thật · dữ liệu cá nhân
```

Dùng chung cấu hình thì commit **bản mẫu có placeholder** (`.env.example`), giữ giá trị thật trong
`.env` đã `.gitignore`. Trong file kết quả dùng alias (`user_A`), không ghi email thật.

> **v1.0 `RULE 18` cho phép commit `.env` / `account.md` vào private Git nếu là "test credential
> được phê duyệt". Luật đó đã bị xoá.** Hai lý do:
>
> 1. Nó đẩy một **phán đoán** xuống người đang gõ `git add` lúc 2 giờ sáng — *cái này có "được phê
>    duyệt" không?* Không có cơ chế phê duyệt nào tồn tại.
> 2. Git history là vĩnh viễn. Đoán sai một lần là phải rewrite history. Repo này **đã từng phải làm
>    việc đó**. Một luật mà chi phí sai của nó là "viết lại toàn bộ lịch sử kho" thì không được phép
>    tồn tại dưới dạng phán đoán cá nhân.

---

## LỚP 4 · HUMAN DECISION — Quyết định khó đảo có người đứng tên không?

### Ba cổng người bắt buộc

```
                    AI
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
   CỔNG 1        CỔNG 2       CỔNG 3
   Nghiệp vụ     Testcase     Bug
        │            │            │
        ▼            ▼            ▼
   QA/PO/BA       QA duyệt     QA xác nhận
   xác nhận       phạm vi      mới log
        │            │            │
        ▼            ▼            ▼
   decisions.md   sinh TC      bug ticket
```

| | Kích hoạt khi | Không qua cổng thì |
|---|---|---|
| **Cổng 1 · Nghiệp vụ** | AI không chắc về nghiệp vụ | `BLOCKED`, ghi `pending/` |
| **Cổng 2 · Testcase** | Blueprint xong, hoặc review xong | Không sinh, không sửa |
| **Cổng 3 · Bug** | Có FAIL nghi là bug sản phẩm | Không tạo ticket |

**Cổng chờ người là cổng cứng — không tự đi qua.** Blueprint chưa duyệt thì không sinh. Danh sách
review chưa được chọn thì không sửa.

### `H-01` — AI review chỉ tìm lỗi, không tự sửa

Agent review đánh số phát hiện `#1..#N` liên tục, kèm nội dung thay thế cụ thể. Người chọn
(`tất cả` / `#1,#3` / `trừ #2` / `bỏ qua`), **rồi** mới sửa.

> Vì sao phải là agent thứ hai chứ không tự soi: người vừa viết thì **nhớ lý do** mình viết như vậy,
> đọc lại sẽ tự bào chữa và bỏ qua lỗi. Agent review mở ra chỉ thấy trang giấy trắng — nó chỉ chấm
> được thứ **thực sự nằm trên giấy**, đúng bằng góc nhìn của người sẽ cầm file đi chạy.

### `H-02` — QA là cổng bug

```
FAIL → AI phân loại → QA xác nhận → mới log bug
```

AI **không tự tạo bug ticket**. Kể cả khi phân loại ra `Application Bug` với bằng chứng đầy đủ.

### `H-03` — Recheck đúng case cũ trước, regression sau, scope do QA duyệt

```
Dev fix → recheck ĐÚNG case đã fail → QA verify
                    │
              PASS thì mới:
                    │
        Phân tích ảnh hưởng → AI đề xuất scope → QA duyệt → Regression
```

Recheck và regression là hai việc khác nhau. AI **đề xuất** scope regression, QA **quyết**.

### `H-04` — Một nguồn sự thật cho defect

Hai mô hình, phải chọn một và ghi vào README dự án:

| Mô hình | Nguồn sự thật | Cái còn lại |
|---|---|---|
| **A** | Bug tracker (ADO/Jira) | file trong repo là bản chiếu, có link ngược |
| **B** | File trong repo | tracker chỉ nhận bug đã chốt để dev nhận việc |

> **Kho này chọn mô hình B (QA chốt 2026-08-18): `BUG-LIST.md` trong repo là sổ gốc.**
> Azure DevOps là nơi dev nhận việc.

Bốn hệ quả vận hành:

```
· Bug mới ghi BUG-LIST.md TRƯỚC, log ADO sau
· File chỉ chứa lỗi HIỆN CÒN — lỗi đã vá thì XOÁ khỏi file
· Trạng thái ADO lệch với BUG-LIST.md  →  BUG-LIST.md đúng
· Mỗi mục có link ngược /_sprints/taskboard/<team>/<sprint>?workitem=<id>
```

Không chọn thì sẽ có hai danh sách lệch nhau, và không ai biết cái nào đúng.

---

## IV. XUYÊN SUỐT — không thuộc lớp nào

### `X-01` — Truy vết

```
Requirement → Decision → Testcase → Automation → Execution → Bug
```

Không bắt buộc link thủ công 100%, nhưng **ID và quan hệ phải đủ để điều tra ngược**.

Đây là thuộc tính của **cả bốn lớp**, không phải của riêng lớp nào — nên nó không mang mã lớp.

Bối cảnh khiến luật này quan trọng hơn bình thường: dự án tiến độ nhanh, nhiều dự án thuộc cơ quan
nhà nước — **truy vết và bằng chứng quan trọng ngang với việc tìm ra lỗi**.

---

## V. LUỒNG DỮ LIỆU TEST

```
                    TEST DATA
                        │
            ┌───────────┴───────────┐
            ▼                       ▼
    STATIC DÙNG CHUNG        SINH TRONG LÚC TEST
            │                       │
    shared/test-data/          tạo dữ liệu
            │                       │
    dùng lại nhiều dự án          test
            │                       │
      KHÔNG cleanup             thu bằng chứng
                                    │
                                 cleanup            ← D-01
                                    │
                              verify cleanup        ← D-02
```

**Static dùng chung** — file hợp lệ, file sai định dạng, file biên (dung lượng sát ngưỡng, tên dài,
ký tự đặc biệt, file hỏng). Sinh một lần, dùng cho mọi dự án.

**Sinh trong lúc test** — user, bản ghi nghiệp vụ, giao dịch. Vòng đời gói gọn trong một case.

---

## VI. CẤU TRÚC KHO

Đây là cấu trúc **thật của kho này** sau khi triển khai v1.1 (2026-08-18), không phải sơ đồ lý thuyết.

```
QC/
│
├── README.md                 ← quy trình 6 bước, 4 lớp
├── AGENTS.md                 ← bộ luật bản làm việc, mọi agent đọc trước
├── CLAUDE.md                 ← trỏ về AGENTS.md
├── QA AUTOMATION FRAMEWORK — WORKFLOW v1.1.md   ← file này, bộ luật kèm lý do
├── bug-routing.yml           ← dự án → ADO project/team, đường dẫn BUG-LIST
├── ado-sprints.yml           ← lịch sprint, path lấy từ API classificationnodes
├── .env.example              ← commit (placeholder)
├── .env                      ← .gitignore, KHÔNG commit               D-04
│
├── projects/
│   ├── Portal/               ← ETP Lạng Sơn, 628 tenant
│   ├── Lumina/               ← Trợ lý AI / kho tri thức
│   └── MTTQ/                 ← MTTQ Cao Bằng
│       │
│       │  Mỗi dự án BẮT BUỘC có 4 thứ đầu:
│       ├── README.md         ← môi trường · fixture · nguồn sự thật   K-04
│       ├── decisions.md      ← nghiệp vụ đã chốt                      K-03
│       ├── not-a-bug.md      ← FAIL đã kết luận không phải bug        K-03
│       ├── pending/          ← chưa ai chốt                           K-01
│       │
│       │
│       │  Và 5 tầng chuẩn — mọi dự án dùng CÙNG tên:
│       ├── docs/             ← tài liệu nguồn, đặc tả, tài liệu khách gửi
│       ├── testcases/        ← định nghĩa test case (prompt · CASE-LIST · .xlsx)
│       ├── automation/       ← script chạy được: runner · fixture · lib · selector
│       ├── reports/          ← kết quả từng lượt chạy + bằng chứng
│       └── defects/          ← SỔ LỖI GỐC (`BUG-LIST*.md`)             H-04
│
│          Ngoài 5 tầng, dự án được phép có thư mục riêng khi nó KHÔNG thuộc
│          tầng nào — vd Portal có `perf/` (bộ k6) và `verify/` (đối chiếu claim).
│
├── shared/                   ← dùng chung, KHÔNG copy vào từng dự án  D-03
│   ├── measurement-integrity/  ← toàn vẹn phép đo               E-01 · E-02
│   │   ├── ve-sinh.js            assertion vệ sinh + danh sách chuỗi mẫu
│   │   ├── dau-van-tay.js        dấu vân tay môi trường + chặn sai hệ
│   │   └── selftest.js           self-test của chính bộ trên     E-01a
│   └── upload-fixtures/      ← bộ file test upload (data/ đã .gitignore)
│
├── .claude/skills/           ← 9 quy trình, NƠI DUY NHẤT chứa nội dung
│   ├── init-project/  gen-tc-manual/  gen-tc-auto/  ui-checklist/   lớp K
│   ├── run-tc/                                          lớp E · D
│   ├── analyze-failure/                                 lớp E
│   ├── log-bug/  verify-bug/                            lớp H
│   └── update-knowledge/                                lớp K
│
└── .cursor/commands/         ← con trỏ mỏng về .claude/skills/, KHÔNG chứa nội dung
```

**Bốn điều bắt buộc:**

1. `README.md` · `decisions.md` · `not-a-bug.md` · `pending/` — dự án nào cũng phải có, vì `K-03`
   và `K-04` dựa vào chúng.
2. **Năm tầng `docs/ testcases/ automation/ reports/ defects/` dùng cùng tên ở mọi dự án.** Thư mục
   ngoài 5 tầng chỉ được tạo khi nội dung thật sự không thuộc tầng nào.
3. **Sửa quy trình thì sửa ở `.claude/skills/`**, không sửa ở `.cursor/` — bên đó chỉ là con trỏ.
4. **Cấu trúc này chỉ in một lần trong tài liệu.** v1.0 in hai lần với nội dung khác nhau — hai bản
   sao thì chắc chắn sẽ trôi khỏi nhau.

### Dự án chia theo mảng nghiệp vụ thì mảng làm TẦNG CON

MTTQ có 6 mảng (`phanquyen`, `tongquan`, `baocao`, `hoso`, `congkhai`, `chung`), mỗi mảng trước đây
là một thư mục riêng chứa `testcase/` + `ket-qua/` + `tai-lieu/`. Cách nhóm đó có giá trị thật, nên
giữ — nhưng **đảo trục**: tầng chuẩn đứng trước, mảng làm cấp con.

```
trước:  phanquyen/testcase/   phanquyen/ket-qua/   phanquyen/tai-lieu/
sau:    testcases/phanquyen/  reports/phanquyen/   docs/phanquyen/
```

Nhờ vậy người mới mở dự án nào cũng thấy cùng 5 tầng, mà vẫn không mất cách nhóm theo mảng.

### Ánh xạ đã dùng khi chuyển (2026-08-19)

| Cũ | Mới | Ghi chú |
|---|---|---|
| `prompts/` (Portal · Lumina) | `testcases/` | automation **ở lại** trong `testcases/*/scripts/` — tách ra sẽ gãy đường dẫn tương đối bên trong chính prompt |
| `qa/` (Lumina) | `automation/` | |
| `qa/` + `lib/` (MTTQ) | `automation/qa/` + `automation/lib/` | |
| `phanquyen/script/` · `phanquyen/tai-khoan/` | `automation/phanquyen/` · `automation/tai-khoan/` | |
| `results/` (Portal · Lumina) | `reports/` | |
| `<mảng>/ket-qua/` (MTTQ) | `reports/<mảng>/` | |
| `<mảng>/tai-lieu/` · `<mảng>/README.md` | `docs/<mảng>/` · `docs/<mảng>-README.md` | |
| `results/BUG-LIST.md` | `defects/BUG-LIST.md` | `bug-routing.yml` trỏ theo |
| `MTTQ/«Báo cáo MTTQ»/` | `docs/bao-cao-mttq-nguon/` | tên cũ có **dấu cách + dấu tiếng Việt**, làm vỡ mọi lệnh shell không quote |
| `perf/` · `verify/` (Portal) | giữ nguyên | không thuộc tầng nào trong 5 tầng |

---

## VII. ARTIFACT BẮT BUỘC

### `README.md` của dự án

Tên dự án · môi trường và BASE_URL · các role/account (alias) · phạm vi test · màn hình/module ·
luồng nghiệp vụ chính · docs nguồn ở đâu · testcase ở đâu · automation ở đâu · skill nào dùng ·
đang ở phase nào · **fixture giữ lâu đã đăng ký** (`D-01`) · **nguồn sự thật cho defect** (`H-04`) ·
luật đặc biệt của dự án.

### `BATCH-REPORT.md`

```
Dấu vân tay môi trường     ← E-02, đặt ở ĐẦU file
  URL · commit · thời điểm · tài khoản (alias)

Kết quả
  Tổng case · PASS · FAIL · BLOCKED · INVALIDATED
  Cleanup failure
  Bug đã xác nhận · Not-a-bug

Pattern lỗi (gộp, không liệt kê trùng lặp)

Giới hạn của phép đo này    ← phạm vi nào KHÔNG được kết luận từ báo cáo này
```

Mục cuối là bắt buộc. Báo cáo không ghi giới hạn của chính nó sẽ bị trích dẫn vượt phạm vi — người
đọc sau ba tuần không còn nhớ lượt chạy đó không phủ những gì.

### `decisions.md` · `not-a-bug.md` · `pending/`

`pending/` chưa chốt → có người chốt → chuyển sang `decisions.md`. Không để một vấn đề nằm ở cả hai.

---

## VIII. MỘT CÂU ĐỂ NHỚ TOÀN BỘ

> **Hiểu đúng → đo đúng → dọn sạch → người quyết.**

Bốn lớp, đúng thứ tự mức độ dễ quên:

```
KNOWLEDGE             Không đoán. Chốt gì cũng phải có file.
EXECUTION INTEGRITY   Dụng cụ đo phải tự chứng minh trước khi tin số nó xuất ra.
DATA INTEGRITY        Dọn sau từng case. Không commit secret.
HUMAN DECISION        Ba cổng người là cổng cứng.
```

Và câu kiểm tra nhanh cho bất kỳ kết quả nào trước khi đem đi báo:

> *Ta có hiểu đúng không · phép đo có toàn vẹn không · môi trường có sạch không · ai đứng tên
> quyết định này.*

---

## PHỤ LỤC — Ánh xạ v1.0 → v1.1

| v1.0 | v1.1 | Ghi chú |
|---|---|---|
| RULE 01 | `K-01` | giữ nguyên, thêm phần không tự chọn ngưỡng |
| — | `K-02` | **mới** — dữ liệu nghiệp vụ vs dữ liệu thăm dò |
| RULE 02 + RULE 17 | `K-03` | **gộp** — cùng là "kết luận đã chốt phải có chỗ ở"; RULE 17 nay có file thật |
| RULE 03 | `K-04` | giữ nguyên |
| RULE 04 | `K-05` | giữ nguyên |
| RULE 06 | `K-06` | giữ nguyên |
| — | `E-01` | **mới** — self-test dụng cụ + assertion vệ sinh |
| RULE 07 | `E-02` | **mở rộng** — thêm xác nhận đúng hệ + dấu vân tay môi trường |
| RULE 08 | `E-03` | giữ nguyên, thêm ghi chú phải đọc kèm `E-01` |
| — | `E-04` | **mới** — `INVALIDATED` + luật đối chứng |
| RULE 09 | `E-05` | **mở rộng** — mỗi nhãn phải có tiêu chí, kể cả Flaky |
| RULE 11 | `D-01` | **sửa** — thêm cơ chế đăng ký fixture giữ lâu |
| RULE 12 | `D-02` | giữ nguyên, thêm phần cờ «hiển thị đã xoá» |
| RULE 13 + RULE 14 | `D-03` | **gộp** — cùng nói về shared data |
| **RULE 18** | — | **XOÁ** |
| RULE 19 | `D-04` | **mở rộng** — thay thế luôn phần đúng đắn của RULE 18 |
| RULE 05 | `H-01` | giữ nguyên |
| RULE 10 | `H-02` | giữ nguyên |
| RULE 15 + RULE 16 | `H-03` | **gộp** — cùng một luồng recheck → regression |
| — | `H-04` | **mới** — một nguồn sự thật cho defect |
| RULE 20 | `X-01` | **chuyển thành mục xuyên suốt**, không thuộc lớp nào |

Tổng: 20 luật v1.0 → 6 luật bị gộp thành 3 → 1 luật bị xoá → 7 luật mới → **20 luật v1.1**.
Cùng con số, phủ thêm bảy lỗ hổng, bớt một rủi ro rò rỉ credential.

---

## PHỤ LỤC B — Tình trạng triển khai trong kho này

Cập nhật 2026-08-18. Luật viết ra mà không có gì thi hành thì chỉ là lời khuyên — bảng này nói luật
nào **đã có răng**, luật nào mới nằm trên giấy.

| Luật | Nơi thi hành | Trạng thái |
|---|---|---|
| `K-01` `K-02` | `gen-tc-manual` · `ui-checklist` · `run-tc` Phase 0 | tài liệu |
| `K-03` | `decisions.md` · `not-a-bug.md` · `pending/` của 3 dự án · `update-knowledge` | **file đã tạo** |
| `K-04` `K-05` `K-06` | `gen-tc-manual` · `gen-tc-auto` | tài liệu |
| `E-01a` self-test | `shared/measurement-integrity/selftest.js` (29 assertion) · `ab-selftest.js` (56) · `run-tc` Phase 0.4 | **code chạy được** |
| `E-01b` vệ sinh | `shared/measurement-integrity/ve-sinh.js` · nối vào `run-ab-consistency.js` | **code chạy được** |
| `E-02` vân tay + đúng hệ | `shared/measurement-integrity/dau-van-tay.js` · nối vào `run-ab-consistency.js` | **code chạy được** |
| `E-03` | `run-tc` Phase 7 | tài liệu |
| `E-04` INVALIDATED | `run-ab-consistency.js` — không sạch thì **không gọi `tongHop`** | **code chạy được** |
| `E-05` phân loại | `analyze-failure` (skill mới) | tài liệu |
| `D-01` fixture đăng ký | `run-tc` Phase 6.9 · `README.md` Lumina đã đăng ký 2 fixture | **một phần** |
| `D-02` verify cleanup | `run-tc` Phase 6.9 · `cleanup-qa-testdata.js` | code có sẵn |
| `D-03` shared | `shared/measurement-integrity/` đặt ở `shared/`, không copy | **đã theo** |
| `D-04` không commit secret | `.gitignore` · `.env.example` · `log-bug` luật 3 | **đã theo** |
| `H-01`…`H-03` | `gen-tc-*` · `log-bug` · `verify-bug` | tài liệu |
| `H-04` nguồn sự thật | `log-bug` Phase 5 · `verify-bug` Phase 5 · README 3 dự án | **đã chốt** |
| `X-01` | `bug-routing.yml` · ID case xuyên suốt | một phần |

### `E-01`/`E-02` đã nối vào những runner nào

Cập nhật 2026-08-19 — đã phủ hết 5 runner. Nhưng **mức phủ khác nhau theo hình dạng dữ liệu**, và
chỗ nào không áp được thì ghi rõ lý do ngay trong code chứ không lặng lẽ bỏ qua:

| Runner | `E-02` vân tay + chặn sai hệ | `E-01b` vệ sinh | Ghi chú |
|---|---|---|---|
| `run-ab-consistency.js` | ✅ | ✅ đủ 3 phép kiểm | không sạch → **không gọi `tongHop`** |
| `run-ocr-batch-compare.js` | ✅ | ✅ đủ 3 phép kiểm | kiểm trên text bóc tách từng file |
| `run-ocr-one-trial.js` | ✅ | ✅ **một mẫu** | chỉ chạy 1 tài liệu → chỉ kiểm được chuỗi mẫu |
| `run-ocr-image-cases.js` | ✅ | ❌ **có chủ đích** | chấm định tính, `actual` do script soạn |
| MTTQ `run-cases.js` | ✅ | ❌ **có chủ đích** | `thucTe` do case soạn, không đọc từ sản phẩm |
| Portal `compile_and_report.js` | ✅ | ✅ **bản riêng** | xem dưới |

**Vì sao có chỗ cố ý không áp `E-01b`.** Assertion vệ sinh kiểm **dữ liệu đọc về từ sản phẩm**. Ở
`run-ocr-image-cases.js` và MTTQ engine, trường được ghi lại là chuỗi do **chính script soạn ra** —
nhiều case sinh ra chuỗi giống hệt nhau một cách hợp lệ, nên "trùng liền kề" sẽ báo động giả liên
tục. Một phép kiểm báo động giả đều đặn thì sẽ bị người ta tắt, và lúc đó ta mất luôn nó ở nơi nó
thật sự cần. Áp sai chỗ tệ hơn không áp.

**Portal có bản `E-01b` riêng.** Ba phép kiểm chung không dùng được (tenant cùng theme có menu giống
hệt nhau một cách hợp lệ). Thay bằng một dấu hiệu đặc thù và đắt giá hơn: **đăng nhập PASS mà crawl
menu admin đọc về 0 mục**. Đăng nhập được thì phải có menu — 0 mục nghĩa là bước crawl đọc trượt.
Nếu để lọt, mọi rule **phủ định** của Step 07/08 sẽ **PASS oan hàng loạt**: không đọc được mục cấm
nào thì đương nhiên "không thấy mục cấm nào". Cảnh báo in ở **đầu** batch report.

> Bài học rút ra khi triển khai: `E-01b` không phải một hàm gọi ở mọi nơi. Nó là một **câu hỏi** —
> *"dữ liệu tôi vừa đọc về có phải thứ tôi tưởng không?"* — và mỗi loại dữ liệu trả lời câu hỏi đó
> bằng một phép kiểm khác nhau. Ép một khuôn duy nhất lên cả 5 runner thì được 2 runner có phép
> kiểm thật và 3 runner có phép kiểm phiền nhiễu.
