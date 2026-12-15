# `shared/figma/` — kéo design từ Figma về repo

Chụp lại design thành file nằm trong repo, thay vì chỉ đọc bằng mắt qua MCP.

| File | Việc |
|---|---|
| `keo-design.js` | Gọi Figma REST API, ghi ra `<ten>.json` (bản thô) + `<ten>.md` (bản đọc được) |
| `selftest.js` | 33 assertion cho bộ đọc cây design — chạy offline, không cần token (`E-01a`) |

---

## Cài một lần

**1. Tạo token** — Figma → Settings → Security → Personal access tokens.
Scope tối thiểu: **File content · Read**. Thêm **Dev resources · Read** nếu sau này cần Code Connect.

**2. Bỏ vào `.env` ở gốc repo** (đã `.gitignore` — `D-04`):

```
FIGMA_TOKEN=figd_...
```

**3. Kiểm token sống chưa:**

```bash
node shared/figma/selftest.js          # kiểm dụng cụ đo — chạy offline, không cần token
node shared/figma/keo-design.js --kiem # kiểm token — in ra tài khoản đã che
```

`selftest.js` trượt thì **đừng kéo design về dùng**: bộ đọc cây đang sai, file `.md` sinh ra sẽ
thiếu màn hoặc thiếu chữ mà vẫn trông như đủ.

---

## Dùng

```bash
# Dán thẳng link trên thanh địa chỉ Figma
node shared/figma/keo-design.js \
  --url="https://www.figma.com/design/abc123/Ten-File" \
  --out=projects/HKG/docs/figma

# Kèm ảnh PNG của từng màn
node shared/figma/keo-design.js --file=abc123 --out=projects/HKG/docs/figma --anh
```

| Tham số | Nghĩa |
|---|---|
| `--url=` / `--file=` | Link Figma, hoặc file key trần. Một trong hai là bắt buộc |
| `--out=` | Thư mục đích. Quy ước: `projects/<DuAn>/docs/figma` (một dự án). File Figma gộp nhiều sản phẩm → `docs/figma/<ten>`. **Không** ghi snapshot vào `shared/figma/` |
| `--ten=` | Ghim tên file sinh ra. Mặc định lấy theo tên file Figma — **đổi tên trên Figma là tên file đổi theo, diff sẽ gãy**. Ghim lại nếu cần diff dài hạn |
| `--anh` | Xuất thêm PNG @2x của từng frame gốc, vào `<ten>-anh/` |
| `--depth=N` | Chỉ lấy N tầng. Dùng khi file quá nặng — **nhưng cắt luôn cả TEXT ở tầng sâu**, bản `.md` sẽ thiếu câu chữ |
| `--kiem` | Kiểm token, không kéo gì |

---

## Hai file sinh ra, hai việc khác nhau

| File | Là gì | Dùng lúc nào |
|---|---|---|
| `<ten>.json` | Bản thô đầy đủ từ API | **Bằng chứng**. Không phải để đọc |
| `<ten>.md` | Trang → màn → chuỗi văn bản + component dùng lại | **Đọc, và `git diff`** |

Diff trên JSON thô gần như vô nghĩa — toạ độ, id, thứ tự lớp đổi liên tục dù nội dung không đổi.
Diff trên `.md` chỉ ra đúng **màn nào** và **câu chữ nào** đã đổi. Đó mới là thứ đủ để quyết định
sửa test case nào.

> `thumbnailUrl` bị xoá trước khi ghi: nó là link ký số, **đổi mỗi lần gọi** kể cả khi design y
> nguyên. Giữ lại thì lượt kéo nào diff cũng bẩn, rồi không ai buồn đọc diff nữa.

---

## Vì sao phải kéo về file, MCP đọc trực tiếp không đủ

MCP đọc design bằng "mắt" — tiện lúc đang làm, nhưng câu trả lời chỉ nằm trong khung chat. Ba thứ
mất đi:

1. **Không so được hai thời điểm.** Design đổi thì không ai biết. TC vẫn theo bản cũ và vẫn PASS.
2. **Không truy ngược được** (`X-01`). Hỏi "TC này căn cứ vào đâu" thì không chỉ ra được cái gì.
3. **Không chạy tự động được.** MCP cần bấm nút đăng nhập bằng tay, nên không dùng trong CI.

**Chia việc:** snapshot đã commit là **nguồn sự thật** — viết TC thì căn theo nó. MCP để **xem cho
dễ hiểu** lúc đang làm. Không lấy câu trả lời của MCP làm căn cứ ghi thẳng vào TC (`K-01` — không
đoán), vì nó không lưu lại được.

---

## Nhịp làm việc

```
Lần đầu   kéo → commit → viết TC theo file .md
Lần sau   kéo lại → git diff .md → thấy đổi gì → CHỈ sửa TC bị ảnh hưởng   (K-06)
```

Không regenerate toàn bộ TC khi design đổi — regenerate làm mất mọi chỉnh tay đã tích vào file.

Diff ra thay đổi mà **chưa rõ có chủ đích hay không** thì ghi `pending/` của dự án và hỏi
(`K-01`), đừng tự đoán là design mới đúng.

---

## Giới hạn nên biết trước

- **Snapshot là bản chụp một thời điểm**, không phải design đang sống. Trước khi viết TC theo nó,
  đối chiếu `Sửa lần cuối trên Figma` trong `.md` với thực tế.
- **Không lấy được prototype flow** (màn A bấm nút thì sang màn B). API trả cấu trúc tĩnh; luồng
  vẫn phải đọc bằng mắt hoặc hỏi.
- **Không thay được spec.** Design nói *trông thế nào*, không nói *ngưỡng bao nhiêu, ai được làm
  gì, sai thì báo lỗi ra sao*. Thiếu mấy thứ đó vẫn là `BLOCKED` + ghi `pending/`, không suy từ
  design ra (`K-01`).
- **File nặng.** JSON >5MB thì script cảnh báo. Ảnh `--anh` còn nặng hơn nhiều — cân nhắc trước
  khi commit cả thư mục ảnh.
- **429.** Figma chặn khi gọi quá dày. Đợi vài phút rồi chạy lại, đừng vòng lặp retry.
