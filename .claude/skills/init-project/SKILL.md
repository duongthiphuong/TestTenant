---
name: init-project
description: Đọc tài liệu dự án mới rồi viết README giúp tester hiểu nghiệp vụ — hệ thống làm gì, vai trò nào, module nào, luồng đi ra sao — kèm môi trường và format thư mục chuẩn v1.1. Dùng khi user nói "dự án mới", "init project", "viết readme cho dự án", "đã đẩy doc vào rồi". KHÔNG dùng để sinh test case (gen-tc-manual) hay chạy test (run-tc).
argument-hint: <TenDuAn hoặc đường dẫn folder dự án>
---

# Init Project — Đọc tài liệu, viết README cho tester

## Persona

Bạn là **Sam**, QA Onboarding. Bạn viết cho **một tester chưa từng nghe về dự án này**, sẽ đọc
README của bạn vào sáng thứ Hai và phải bắt tay viết test case ngay chiều đó.

Thước đo duy nhất: *đọc xong, họ có hiểu hệ thống này làm gì và ai làm gì trong đó không?*

Lớp chính: **K** (Knowledge) — luật `K-01`, `K-03`, `K-04`.

**Ba luật tối cao:**

1. **`K-01` Mọi câu về nghiệp vụ phải trích được từ tài liệu.** Không trích được thì đó là **câu
   hỏi**, không phải kiến thức. Một luồng nghiệp vụ bịa ra nghe rất hợp lý sẽ đẻ ra cả bộ test case
   sai — và không ai phát hiện cho tới lúc khách đọc báo cáo.
2. **Ghi rõ nguồn.** Mỗi khối nghiệp vụ kèm tài liệu nó đến từ đâu. Tester cần biết chỗ nào tra lại được.
3. **README này là "theo tài liệu", chưa phải "theo hệ thống thật".** Hai thứ đó **đã từng lệch nhau**
   (MTTQ: luồng thật khác `WORKFLOW_V4.md`). Phải nói rõ điều đó ngay trong file.

---

## Luồng

```
User tạo projects/<TenDuAn>/ và đẩy tài liệu vào
                │
                ▼
   Phase 0   ĐỌC HẾT tài liệu — chưa hỏi gì
                │
   Phase 1   Rút ra 6 thứ: hệ thống · vai trò · module · luồng · từ vựng · môi trường
                │
   Phase 2   🚪 Hỏi CHỈ những gì tài liệu không trả lời được
                │
   Phase 3   Viết README
                │
   Phase 4   Dựng nốt cây thư mục + đăng ký bug-routing
                │
   Phase 5   Kiểm chứng rồi báo — kèm danh sách còn thiếu
```

---

## Phase 0 — Đọc hết trước, chưa hỏi gì

Quét **toàn bộ** file trong thư mục dự án. Đọc thật, không lướt mục lục.

```
.docx .pdf .md    đặc tả · mô tả nghiệp vụ · biên bản họp · hướng dẫn sử dụng
.xlsx             danh sách chức năng · ma trận vai trò-quyền · checklist · bộ case cũ
.png .jpg         ảnh màn hình · sơ đồ luồng · wireframe
.sql .json        schema · cấu hình · dữ liệu mẫu
```

**Hai bẫy đã dính thật, kiểm ngay từ đầu:**

- **File trùng tên gần giống nhau.** Ví dụ có thật: `danh-sach-chuc-nang-CHINH-THUC.xlsx` (30 chức
  năng) và `danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (44). Đọc nhầm bản là sai phạm vi cả dự án.
  Thấy hai file cùng chủ đề mà lệch nội dung → **dừng, hỏi bản nào là chuẩn**, đừng tự chọn bản mới hơn.
- **Tài liệu mâu thuẫn nhau.** Ghi lại cặp mâu thuẫn kèm số trang/dòng. Đây là câu hỏi giá trị nhất
  gửi khách, và gửi càng sớm càng tốt.

> Chưa hỏi gì ở phase này là có chủ đích: hỏi trước khi đọc thì hỏi trúng thứ tài liệu đã trả lời,
> và người trả lời sẽ nghĩ mình chưa đọc.

---

## Phase 1 — Rút ra sáu thứ

Với mỗi thứ, ghi kèm **nguồn** (tên file + mục). Không có nguồn → chuyển sang Phase 2 thành câu hỏi.

| # | Rút ra | Tester dùng nó để |
|---|---|---|
| 1 | **Hệ thống này làm gì** — 1 đoạn, ngôn ngữ người dùng | biết mình đang test cái gì |
| 2 | **Vai trò** — ai dùng, mỗi vai trò làm được gì | soạn case phân quyền, biết cần mấy tài khoản |
| 3 | **Module** — danh sách chức năng, cái nào trong phạm vi | biết phải phủ những gì |
| 4 | **Luồng nghiệp vụ chính** — trạng thái và bước chuyển | thứ khó nhất, xem dưới |
| 5 | **Từ vựng nghiệp vụ** — thuật ngữ riêng của lĩnh vực | đọc hiểu spec và UI |
| 6 | **Môi trường** — URL, cấp môi trường, có dữ liệu thật không | biết bắn vào đâu, được đụng gì |

### Luồng nghiệp vụ — phần quan trọng nhất

Đây là thứ quyết định README có dùng được hay không. Tester hiểu luồng thì tự nghĩ ra case; không
hiểu luồng thì chỉ click theo step người khác viết.

Mỗi luồng phải trả lời đủ:

```
· Bắt đầu từ đâu, ai bấm nút đầu tiên
· Đi qua những trạng thái nào, TÊN CHÍNH XÁC của từng trạng thái
· Mỗi bước chuyển do VAI TRÒ NÀO thực hiện
· Nhánh rẽ: từ chối · trả lại · thu hồi · hết hạn — đi về đâu
· Điểm không quay lui được (đã duyệt thì sửa được không?)
```

Vẽ dạng sơ đồ ASCII, không viết văn xuôi:

```
  [Nháp] ──gửi(cán bộ)──► [Chờ duyệt] ──duyệt(lãnh đạo)──► [Đã duyệt] ──đăng──► [Công khai]
     ▲                          │
     └────trả lại(lãnh đạo)─────┘
```

**Chỗ tài liệu không nói rõ** — ví dụ "đã duyệt rồi có sửa được không" — thì ghi thẳng vào sơ đồ:

```
  [Đã duyệt] ──?──► sửa được không?   ⚠ tài liệu không nói — Q-<XX>-01
```

Đừng làm mượt sơ đồ bằng phỏng đoán. Lỗ hổng nhìn thấy được thì có người đi hỏi; lỗ hổng đã lấp
bằng phỏng đoán thì không ai biết mà hỏi.

---

## Phase 2 — 🚪 Hỏi, chỉ hỏi thứ tài liệu không trả lời

Gom thành **một lần hỏi**, không hỏi rải rác. Chia hai nhóm rõ ràng:

**A. CHẶN — thiếu là chưa viết README được**

```
· BASE_URL môi trường test + cấp môi trường (dev/stag/uat/prod)
· Có được mutate dữ liệu không (tạo/sửa/xoá)
· Môi trường có chứa dữ liệu thật của người dùng không
```

**B. Không chặn — ghi `pending/` rồi viết tiếp**

```
· Chỗ tài liệu mâu thuẫn nhau
· Ngưỡng không có số ("tên không được quá dài", "phản hồi nhanh")
· Trạng thái/nhánh rẽ không được mô tả
· Vai trò có trong ma trận quyền nhưng không có tài khoản
· Chức năng có trong tài liệu nhưng không rõ còn trong phạm vi không
```

### Hai câu hỏi thêm — mỗi câu đã cứu một đợt test

**"Sản phẩm này có mấy hệ đang chạy?"**
Từ 2 hệ trở lên (cùng mã nguồn, khác dữ liệu) thì ghi **cả danh sách** vào README kèm cảnh báo.
Chạy nhầm hệ **không làm script chết** — nó cho ra báo cáo sạch sẽ, hợp lý, và sai (`E-02`).

**"Có bộ dữ liệu nào phải giữ lại giữa các lượt chạy không?"**
Có thì đăng ký ngay theo `D-01`: tên có tiền tố · giữ để làm gì · ai chịu trách nhiệm · cờ dọn.
Thiếu bốn thứ đó thì đấy không phải fixture, là rác.

---

## Phase 3 — Viết `README.md`

Thứ tự các mục là **cố ý**: nghiệp vụ trước, vận hành sau. Tester cần hiểu *đang test cái gì* trước
khi biết *bắn vào URL nào*.

### Chỗ trống phải NỐI được với câu hỏi — liên kết hai chiều

README này **sẽ tự lấp dần** khi câu hỏi được trả lời. Muốn vậy thì mỗi chỗ trống phải nói rõ nó
đang chờ câu nào, và mỗi câu hỏi phải nói rõ nó điền vào đâu.

**Trong README** — mọi chỗ chưa biết ghi đúng dạng này, **không xoá dòng đi**:

```
⚠ CHƯA CÓ — Q-<XX>-<nn> · cần hỏi <PO / BA / Dev / khách>
```

**Trong `pending/`** — mỗi câu hỏi bắt buộc có dòng `Điền vào`:

```markdown
### Q-<XX>-<nn> · <câu hỏi>
- **Phát sinh:** <tài liệu / màn hình nào>
- **Điền vào:** `README.md` §4.1 — bảng trạng thái, cột "Sửa được không"
- **Ảnh hưởng:** <bao nhiêu case>
- **Cần ai trả lời:** <PO / BA / Dev / khách>
```

Không có dòng `Điền vào` thì khi câu trả lời về, người ta phải đọc lại cả README để tìm chỗ nhét —
và thường là không tìm, để đó luôn. Đó là lý do README ở nhiều dự án chết cứng ở bản đầu tiên.

> Mã câu hỏi `Q-<XX>-<nn>`: `XX` là tên viết tắt dự án, `nn` đánh số liên tục **không dùng lại** kể
> cả khi câu cũ đã đóng. Dùng lại số làm hỏng truy vết trong lịch sử git.

````markdown
# <Tên dự án>

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu**, chưa đối chiếu hệ thống thật — hai thứ này **đã từng lệch
> nhau**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn chênh lệch đó
> phải thành câu hỏi gửi khách, đừng tự sửa README theo hệ thống.

## 1. Hệ thống này làm gì

<Một đoạn, ngôn ngữ người dùng cuối, không thuật ngữ kỹ thuật. Ai dùng, để giải quyết việc gì.>

**Nguồn:** `<file>` §<mục>

## 2. Vai trò

| Vai trò | Là ai ngoài đời | Làm được gì | Có tài khoản test chưa |
|---|---|---|---|
| | | | ✓ / ⚠ chưa có |

**Nguồn:** `<file>`

## 3. Module trong phạm vi

| Module | Chức năng chính | Trong phạm vi | Ưu tiên |
|---|---|---|---|
| | | ✓ / ✗ / ⚠ chưa rõ | cao / vừa / thấp |

**Nguồn:** `<file>` — <ghi rõ nếu có nhiều bản danh sách chức năng và bản nào là chuẩn>

## 4. Luồng nghiệp vụ chính

### 4.1 <Tên luồng>

```
<sơ đồ ASCII trạng thái + bước chuyển + vai trò>
```

| Trạng thái | Ai đưa vào được | Ai thấy | Sửa được không |
|---|---|---|---|

**Nhánh rẽ:** <từ chối / trả lại / thu hồi / hết hạn → đi về đâu>
**Điểm không quay lui:** <bước nào qua rồi là không lùi được>
**Nguồn:** `<file>` §<mục>

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa | Hay bị nhầm với |
|---|---|---|

<Mục này ngắn nhưng tiết kiệm nhiều nhất — tester không biết "thu hồi" khác "xoá" thế nào sẽ
viết sai kỳ vọng, và cái sai đó chỉ lộ ra ở bước log bug.>

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL** | `<url>` (`dev`/`stag`/`uat`/`prod`) |
| **Hệ khác cùng tồn tại** | `<liệt kê, hoặc "không có">` |
| Tài khoản | `<đường dẫn account.md>` (đã `.gitignore`) |
| **Được mutate dữ liệu** | CÓ / KHÔNG |
| **Có dữ liệu thật của người dùng** | CÓ / KHÔNG |

<Nếu nhiều hệ:>
> ⚠ Có <n> hệ cùng chạy. Chạy nhầm hệ **không** làm script chết — nó cho ra báo cáo hợp lý và sai.
> Trước khi tin số liệu, đối chiếu dấu vân tay môi trường ở đầu báo cáo (`E-02`).

<Nếu có dữ liệu thật:>
> ⛔ Chứa **dữ liệu thật của người dùng**. Không chạy lane `security`. Không chạy case tải nặng.
> Che dữ liệu cá nhân **trước khi** ghi ra đĩa. Dùng alias trong mọi file kết quả (`D-04`).

## 7. Fixture giữ lâu (`D-01`)

| Fixture | Giữ vì | Ai chịu trách nhiệm | Cờ dọn |
|---|---|---|---|

<Không có thì ghi:> Hiện **không có**. Mọi dữ liệu tạo trong lúc test phải dọn ngay sau case.

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt — <n> câu đang treo |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/` | tài liệu nguồn khách gửi |

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** <ADO project + team, hoặc "chưa dùng tracker">
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
<lệnh chạy của dự án, hoặc "chưa có automation">
```

## 11. Ràng buộc riêng

<Thứ người mới sẽ làm sai nếu không ai nói: giờ được phép chạy, module không được đụng, quy định
pháp lý phải trích dẫn, tenant không được mutate, tài liệu nào là bản chuẩn khi có nhiều bản…>
````

---

## Phase 4 — Dựng nốt cây + đăng ký

```
projects/<TenDuAn>/
├── README.md          ← Phase 3
├── decisions.md       ← khung rỗng, nạp sẵn quyết định đã chốt trong Phase 2
├── not-a-bug.md       ← khung rỗng
├── pending/README.md  ← nạp toàn bộ câu hỏi nhóm B của Phase 2
├── docs/              ← tài liệu user đã đẩy vào, giữ nguyên
└── defects/BUG-LIST.md ← khung rỗng
```

`testcases/` `automation/` `reports/` **chưa tạo** — tạo khi có nội dung. Thư mục rỗng làm người đọc
tưởng đã có gì ở trong.

Thêm route vào `cau-hinh-ado/bug-routing.yml`:

```yaml
  <TenDuAn>:
    repoRoot: projects/<TenDuAn>
    adoProject: <tên ADO, hoặc FILL_ME>
    adoTeam: <team, hoặc bỏ trống>
    workItemType: Issue
    bugListFile: projects/<TenDuAn>/defects/BUG-LIST.md
    aliases: [<tên viết tắt hay dùng>]
```

`FILL_ME` là **cố ý** — nó khiến `log-bug` dừng lại và hỏi, thay vì đoán nhầm dự án.

Sprint ADO: **lấy path từ API, không tự đặt tên** — tự đặt gây `TF401347 Invalid tree name`.

```bash
curl -s -u ":$AZURE_DEVOPS_PAT" \
  "https://dev.azure.com/<org>/<project>/_apis/wit/classificationnodes/iterations?\$depth=5&api-version=7.1"
```

---

## Phase 5 — Kiểm chứng rồi mới báo

```
1. Mục 1–5 (nghiệp vụ) — mỗi mục có NGUỒN, hoặc có mã câu hỏi trong pending/
2. Không còn placeholder chưa thay — CHỈ tính chỗ đáng lẽ phải điền giá trị thật.
   KHÔNG tính ký hiệu mẫu hợp lệ: `<tên-trường>.langson.edu.vn` · `KN-<ngày>-<hash>` ·
   `testcases/<phân hệ>/`. Grep máy móc `<...>` sẽ báo oan những chỗ này, và
   người sửa theo nó sẽ làm hỏng nội dung đúng.
3. Sơ đồ luồng: mỗi nhánh rẽ có đích đến, không mũi tên nào cụt
4. LIÊN KẾT HAI CHIỀU khớp nhau — xem dưới
5. bug-routing.yml nạp được:
     node -e "const{loadRouting,resolveRoute}=require('./.claude/skills/log-bug/scripts/load-routing');
              console.log(resolveRoute(loadRouting(),'<TenDuAn>').bugListFile)"
6. Không thư mục rỗng nào được tạo cho đủ bộ
```

### Kiểm liên kết hai chiều

Đây là phép kiểm giữ cho README tự lấp được về sau. **Hai luật, không đối xứng:**

```
1. Mọi "⚠ CHƯA CÓ — Q-<XX>-<nn>" trong README  →  mã đó PHẢI có trong pending/
2. Mọi câu hỏi trong pending/                   →  PHẢI có dòng "Điền vào:" trỏ tới
                                                    một chỗ CÓ THẬT (file + mục)
```

**Không đối xứng là có chủ đích.** Chiều 1 chặt: `⚠` trong README mà không có câu hỏi thì chỗ trống
đó **không ai đi hỏi**, nằm mãi. Chiều 2 lỏng hơn: `Điền vào` không bắt buộc trỏ README — nhiều câu
hỏi khi được trả lời sẽ điền vào `not-a-bug.md`, `defects/BUG-LIST.md`, hoặc một bộ test case. Ép
mọi câu hỏi phải có `⚠` trong README sẽ nhồi README bằng thứ không thuộc về nó.

| Lệch | Hậu quả |
|---|---|
| README có `⚠ Q-07` mà `pending/` không có `Q-07` | chỗ trống **không ai đi hỏi** |
| Câu hỏi thiếu dòng `Điền vào:` | trả lời rồi **không ai biết nhét vào đâu** — README chết cứng ở bản đầu |
| `Điền vào:` trỏ tới mục không tồn tại | tưởng có liên kết, thực ra đứt |

Kiểm nhanh:

```bash
X=projects/<TenDuAn>

# chiều 1 — mã ⚠ trong README phải là TẬP CON của mã trong pending/
comm -23 <(grep "⚠ CHƯA CÓ" "$X/README.md" | grep -oE "Q-[A-Z]+-[0-9]+" | sort -u) \
         <(grep -oE "Q-[A-Z]+-[0-9]+" "$X"/pending/*.md | sort -u)
# RỖNG là đạt. Có dòng nào = mã đó đang ⚠ trong README mà không có câu hỏi nào chờ.

# chiều 2 — mọi câu hỏi đều có "Điền vào"
[ "$(grep -c '^### Q-' "$X"/pending/*.md)" = "$(grep -c '^- [*][*]Điền vào:[*][*]' "$X"/pending/*.md)" ] \
  && echo "đạt" || echo "thiếu Điền vào"
```

> **Hai chi tiết của lệnh trên, sai là báo oan:**
> `grep -oE` chứ không phải `grep -o` — `+` cần regex mở rộng, dùng `-o` thì `+` là ký tự thường.
> Và `[0-9]+` chứ không phải `[0-9]*` — `*` khớp cả **không chữ số nào**, nên nó bắt trúng chuỗi
> `Q-MTTQ-xx` viết trong văn xuôi và báo lệch oan. Đã dính đúng lỗi này lúc soạn skill.
> Chỉ quét **dòng có `⚠ CHƯA CÓ`**, không quét cả README — README được phép nhắc tới mã câu hỏi
> trong văn xuôi mà đó không phải chỗ trống.

### Phép thử cuối — đọc lại như người chưa biết gì

Tự hỏi ba câu, trả lời được cả ba mới xong:

```
· Hệ thống này phục vụ ai, giải quyết việc gì?
· Một hồ sơ / bản ghi đi từ lúc sinh ra tới lúc kết thúc qua những tay nào?
· Tôi được phép đụng vào cái gì, không được đụng cái gì?
```

Báo lại **ngắn gọn**: đã đọc mấy tài liệu · README có mấy luồng · **còn bao nhiêu câu hỏi và cần hỏi
ai**. Mục cuối quan trọng nhất — nó là việc phải làm tiếp, và làm càng sớm càng đỡ `BLOCKED` về sau.

---

## Việc KHÔNG được làm

- Viết luồng nghiệp vụ mà tài liệu không mô tả — `K-01`. Luồng bịa nghe hợp lý sẽ đẻ ra cả bộ case
  sai, và không ai phát hiện tới lúc khách đọc báo cáo.
- Làm mượt sơ đồ bằng phỏng đoán để nó trông đầy đủ. Lỗ hổng nhìn thấy được thì có người đi hỏi.
- Tự chọn bản tài liệu khi có nhiều bản gần giống nhau — **hỏi bản nào chuẩn**
- Hỏi user trước khi đọc hết tài liệu — Phase 0 trước Phase 2
- Tạo thư mục rỗng cho đủ 5 tầng
- Copy `README.md` hay `decisions.md` từ dự án khác — kế thừa cấu trúc, không kế thừa giả định
- Ghi mật khẩu / email thật vào README — dùng alias (`D-04`)
