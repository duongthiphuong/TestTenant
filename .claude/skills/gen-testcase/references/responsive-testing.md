# Responsive Testing — khung thiết kế (tái sử dụng)

> Chốt 2026-12-28 (R-98). Mở rộng mục 5 của «Lớp bù phủ ngoài spec» trong `SKILL.md`.
> Đọc khi spec có UI (web, mobile web, app native, PWA). Spec chỉ có API thì bỏ qua và ghi
> `N/A — không có UI` trong blueprint.
>
> File này bổ sung **nội dung và cách chọn case responsive**. Quy trình, cổng duyệt, 12 cột của
> `tc-format.md`, kỹ thuật của `techniques.md` và pipeline của `test-design-engine.md` giữ nguyên.
> Công cụ hỗ trợ: `.claude/skills/gen-testcase/scripts/responsive-tools.mjs` (tính viewport, pairwise, ma trận phủ).
> Chạy `selftest` trước khi dùng (`E-01`).

---

## 1. Gắn vào pipeline 11 bước

| Bước (`test-design-engine.md`) | Việc responsive |
|---|---|
| 1 Phân tích requirement | Trích: nền tảng hỗ trợ, trình duyệt, viewport tối thiểu, breakpoint, hướng màn hình, mức zoom, chuẩn truy cập, Figma/baseline. Thiếu → `UNSPECIFIED` |
| 2 Business rule | Rule bố cục lấy từ spec, `decisions.md`, Figma đã duyệt. Không tự đặt rule bố cục |
| 3 Scope & rủi ro | Xếp hạng luồng người dùng và component theo rủi ro (§3.1) |
| 4 Chọn kỹ thuật | `EP` lớp viewport · `BVA` breakpoint · `PW` tổ hợp · `ST` xoay màn · `CL` component · `EG` nội dung · `ET` dò breakpoint |
| 5–7 Scenario, data, chéo | Chọn theo tầng Mandatory / Recommended / Advanced (§4) và 8 chiều A–H (§2) |
| 8 Sinh case | Ghi metadata vào cột có sẵn (§5) |
| 9–10 Ma trận + gap | Responsive Coverage Matrix trong mục 8 và gap trong mục 9 của báo cáo (§6) |
| 11 Review vòng 2 | Checklist review §7 |

### Theo mode

| Mode | Cách áp |
|---|---|
| manual | Nhánh responsive + ma trận dự kiến nằm trong Blueprint (Phase 3). Sinh ở Phase 4, Jordan soát ở Phase 5, ma trận cuối vào `report_*.md` |
| auto | Giữ nguyên bộ lọc smoke. Case responsive được liệt kê thành danh sách bàn giao cho `run-tc` lane `responsive` (§9.1) |
| otd | Viết tiếng Anh, giữ 14 field. Metadata vào `precondition`; `type` giữ giá trị schema cho phép. `canBeAutomated` ghi rõ thiết bị thật / zoom / OS scaling |
| tcgen | Tạo atom responsive có nguồn ở Phase 1, chấm risk ở Phase 2, đưa vào coverage-matrix ở Phase 3. Không nới gate. Critic soát theo §7 |

---

## 2. Tám chiều kiểm thử

### A. Screen Size & Viewport

**Phân biệt ba khái niệm:**

| Khái niệm | Nghĩa | Ví dụ |
|---|---|---|
| Kích thước vật lý | Đường chéo màn hình (inch) | Laptop 13 inch |
| Độ phân giải vật lý | Số điểm ảnh của tấm nền | 1920×1080 |
| CSS viewport | Vùng trang web thực sự dùng (`window.innerWidth × innerHeight`) | ≈ 1280×600 |

Inch **không** quyết định CSS viewport. Cùng 14 inch có thể là 1366, 1536 hoặc 1920 CSS px tùy tấm nền và OS scaling.

```
CSS viewport ≈ (độ phân giải vật lý ÷ OS scaling − thanh tác vụ − thanh trình duyệt) ÷ browser zoom
```

Mỗi case ghi **CSS viewport mục tiêu**. Khi chạy trên máy thật, bước đầu đọc và ghi lại `innerWidth × innerHeight` thực tế.

**Hồ sơ laptop đại diện** — dữ liệu thăm dò (`K-02`), không phải yêu cầu sản phẩm. Dự án có thiết bị mục tiêu thì dùng thiết bị của dự án.

| Laptop | Tấm nền đại diện | OS scaling | Màn hình logic | CSS viewport gợi ý* |
|---|---|---|---|---|
| 12 inch | 1366×768 | 100% | 1366×768 | 1366×640 |
| 13 inch | 1920×1080 | 150% | 1280×720 | 1280×590 |
| 13 inch (macOS) | 2560×1600 | 200% | 1280×800 | 1280×700 |
| 14 inch | 1920×1080 | 125% | 1536×864 | 1536×730 |
| 15.6 inch | 1920×1080 | 100% | 1920×1080 | 1920×950 |
| 16 inch | 2560×1600 | 150% | 1707×1067 | 1707×930 |

\* Đã trừ ước lượng thanh tác vụ và thanh trình duyệt. Laptop nhỏ đáng lo nhất ở **chiều cao**: modal, dropdown, footer dính đáy.

**Viewport chuẩn:**

| Nhóm | Viewport (CSS px) |
|---|---|
| Mobile | 320×568 · 375×812 · 430×932 · giữ 390×844 và 360×740 của `responsive-audit` |
| Tablet | 768×1024 · 1024×768 · giữ 800×1280 của `responsive-audit` |
| Desktop | 1366×768 · 1920×1080 |
| Tỉ lệ bất thường | 2560×1080 (ultrawide) · 667×375 (mobile ngang thấp) · 720×720 (gần vuông / máy gập) · 640×900 (cửa sổ chia đôi) |

Biên breakpoint: xem chiều H.

### B. Mobile Platform

| Access Type | Nền tảng | Khi nào sinh |
|---|---|---|
| Mobile Web | Chrome Android · Safari iOS · Samsung Internet | Sản phẩm web mở được trên điện thoại. Spec loại trừ mobile → ghi Out of scope kèm nguồn |
| Native App | Android · iOS | Chỉ khi dự án có app. Chưa rõ có app hay không → `PENDING Q&A #n` |
| PWA / Installed Web App | Android · iOS · Desktop | Chỉ khi spec hoặc manifest xác nhận hỗ trợ. Chưa rõ → `UNKNOWN` |

Điểm kiểm:
- **Touch:** tap, long-press, vuốt; hành động chỉ có khi hover phải có cách chạm tương đương nếu spec yêu cầu.
- **Navigation:** nút Back hệ thống Android, vuốt cạnh iOS, thanh điều hướng dưới.
- **Bàn phím ảo:** ô đang nhập không bị bàn phím che; loại bàn phím khớp loại dữ liệu; nút gửi tới được khi bàn phím mở.
- **Popup / bottom sheet:** mở, đóng, cuộn bên trong, nền phía sau không cuộn theo.
- **Scrolling:** cuộn lồng nhau, vùng cuộn ngang, kéo để làm mới nếu có.
- **Safe area / notch:** header, nút nổi, thanh dưới không nằm dưới tai thỏ, Dynamic Island, thanh Home.
- **Orientation:** xem chiều D.
- **Đặc thù nền tảng:** Safari iOS tự phóng khi ô nhập có chữ < 16px và thanh địa chỉ co giãn; Samsung Internet có thanh dưới và chế độ tối ép buộc; Android có cỡ chữ và cỡ hiển thị hệ thống; iOS có Dynamic Type; app quay lại từ nền.
- **PWA:** chế độ standalone không có thanh trình duyệt, điều hướng quay lại, safe area, mở link ngoài phạm vi app.

Bàn phím ảo, notch, safe area và hành vi riêng của trình duyệt cần **thiết bị thật hoặc emulator/simulator**. DevTools chỉ dùng cho kiểm bố cục.

### C. Zoom & Scaling

| Loại | Mức | Cách đặt |
|---|---|---|
| Browser Zoom | 80 · 90 · **100 · 110 · 125 · 150** · 175 · 200% | Ctrl `+` / Ctrl `-` hoặc menu Zoom của trình duyệt |
| OS Display Scaling | 100 · 125 · 150% | Windows: Settings › Display › Scale. macOS: Displays › độ phân giải scaled |
| Text Scaling | Mức của hệ điều hành / trình duyệt | Windows Text size · Android Font size · iOS Dynamic Type · Firefox Zoom Text Only. Chỉ sinh khi nền tảng hỗ trợ |

Ưu tiên **100, 110, 125, 150%**. Mức 200% đã có trong checklist mục 1 nên vẫn giữ.

- **Browser Zoom** chỉ phóng nội dung trang; khung cửa sổ giữ nguyên.
- **OS Scaling** phóng toàn bộ hệ điều hành, kể cả thanh trình duyệt.
- Hai loại nhân với nhau: OS 125% × Zoom 150% ≈ 187,5%.
- **Không** dùng `deviceScaleFactor`, CSS `zoom`, `transform: scale()` hay thu nhỏ viewport để thay cho Browser Zoom. Đổi viewport chỉ là phép đo gần đúng và phải ghi rõ là gần đúng.
- Khi chạy, xác nhận mức zoom thật trên giao diện trình duyệt và ghi `innerWidth × innerHeight` cùng `devicePixelRatio`.

Điểm cần soi ở mỗi mức:
1. Nút bị ẩn hoặc không bấm tới được.
2. Chữ chồng nhau hoặc bị cắt.
3. Popup vượt khỏi viewport.
4. Control của form bị che.
5. Bảng và phân trang tràn.
6. Header/footer dính (sticky/fixed) che nội dung.

### D. Orientation

- Portrait và Landscape cho mobile và tablet.
- Xoay Portrait → Landscape → Portrait khi đang ở màn, khi popup đang mở, khi đang nhập form, khi menu đang mở.
- Kiểm: bố cục sắp lại, popup còn nằm trong viewport, điều hướng còn dùng được, dữ liệu đã nhập còn nguyên, vị trí cuộn hợp lý.
- App khóa một hướng theo spec → chỉ kiểm hướng được hỗ trợ và hành vi khi xoay máy theo spec.

### E. Layout & Content

Chỉ chọn component **có trên màn**:

| Component | Điểm kiểm |
|---|---|
| Header | Logo, tiêu đề, nút tài khoản không chồng; không che nội dung khi sticky |
| Navigation | Một dòng hoặc chuyển sang menu thu gọn; mục đang chọn nhận ra được |
| Sidebar | Thu gọn / mở; không ép nội dung chính tới mức không đọc được |
| Banner | Ảnh không méo; chữ và CTA trên banner đọc và bấm được |
| Card | Số cột, chiều cao, nội dung dài không tràn card |
| Table | Cột hành động tới được; cuộn ngang nằm trong bảng hoặc có cách hiển thị thay thế theo spec |
| Form | Nhãn và ô nhập thẳng hàng; thông báo lỗi không đè ô khác |
| Modal | Nằm trong viewport hoặc cuộn được tới nút hành động |
| Footer | Không đè nội dung cuối trang |
| Tabs | Tab bị tràn vẫn tới được (cuộn, menu `…`) |
| Pagination | Nút trang trước/sau và chọn số dòng tới được |

Dữ liệu nội dung (thăm dò):
- Chuỗi dài có khoảng trắng và chuỗi dài liền (URL, email, mã).
- Tiếng Việt có dấu chồng: `Nguyễn Thị Hường Ặ Ỗ Ự` — dấu không bị cắt trên/dưới.
- Ảnh lớn, ảnh dọc, ảnh rất ngang.
- Thiếu ảnh: dùng bản ghi thật không có ảnh. Không giả lập lỗi mạng (R-03).
- Nhãn dài trên nút, tab, cột.
- Tập dữ liệu lớn: dùng dữ liệu sẵn có hoặc tạo `QA-AUTOTEST`; không tạo tải nặng lên server dùng chung.

### F. Interaction & Usability

Click/touch · dropdown và date picker mở gần mép màn · hamburger menu mở/đóng · thông báo validation · bàn phím (Tab, Enter, Esc trên desktop; bàn phím ảo trên mobile) · cuộn · popup · component tương tác khác (tooltip, carousel, kéo thả, accordion).

Case responsive chỉ kiểm **khả năng thao tác ở điều kiện màn hình đó**. Logic nghiệp vụ của control đã có ở case chức năng thì trỏ ID, không lặp lại.

### G. Visual Regression

Chỉ sinh khi có Figma hoặc ảnh baseline đã được duyệt. Không có → `N/A — chưa có Figma/baseline`.

- Figma: dùng snapshot trong `projects/<DuAn>/docs/figma` (kéo bằng `shared/figma/keo-design.js --anh`).
- So ở **cùng viewport, cùng DPR, cùng trạng thái dữ liệu** với frame thiết kế.
- So cấu trúc: thứ tự khối, căn lề, khoảng cách tương đối, phân cấp chữ, component thiếu/thừa.
- **Không coi mọi khác biệt pixel là bug.** Bỏ qua khác biệt do dữ liệu động, khử răng cưa, render font giữa hệ điều hành, thanh cuộn, animation.
- Ngưỡng sai khác pixel chỉ dùng khi spec hoặc QA đã chốt.
- Design lệch `decisions.md` → `PENDING`, ghi Spec mismatch.

### H. Breakpoint Discovery

1. Lấy breakpoint theo thứ tự nguồn: spec / design system → Figma → CSS media query quan sát được trên bản build (ghi nguồn `quan sát CSS`).
2. Có số → `BVA` tại `bp−1`, `bp`, `bp+1` cho mỗi breakpoint làm đổi bố cục.
3. Chưa có số → nhánh BVA là `⚠0` + `Qn`, và thêm charter `ET` dò breakpoint: kéo rộng dần từ 320 tới 1920, ghi lại độ rộng nơi bố cục đổi hoặc vỡ.
4. Ghi nhận: điểm vỡ bố cục, component đổi trạng thái bất ngờ, khoảng hở giữa hai breakpoint, bố cục nhấp nháy quanh biên.
5. Breakpoint quan sát từ CSS chỉ dùng để **chọn điểm đo**. Hành vi mong đợi vẫn phải có nguồn từ spec/design.

---

## 3. Luật thiết kế

### 3.1 Risk-based

Chấm rủi ro theo `test-design-engine.md` §3:
- **Luồng trọng yếu:** đăng nhập, tạo/sửa bản ghi chính, thanh toán, phê duyệt, tìm kiếm chính.
- **Component rủi ro cao:** modal, bảng nhiều cột, form dài, header sticky, dropdown/date picker, sidebar, thanh công cụ nhiều nút.

Luồng trọng yếu và component rủi ro cao nhận đủ tầng Mandatory. Màn/modal còn lại giữ mức nền 1366 và 390.

### 3.2 Chống nổ tổ hợp và trùng lặp

- Cấm sinh tích Đề-các thiết bị × trình duyệt × viewport × zoom.
- ≥ 3 tham số → `PW`. Loại tổ hợp không khả thi (Safari iOS trên Android, Browser Zoom desktop trên app native).
- Thêm tay tổ hợp rủi ro cao: laptop nhỏ + zoom 150% + modal; mobile 320 + bàn phím ảo; mobile ngang + popup.
- Nhiều viewport cùng hành vi → **một case nhiều bước** (R-13). Không tạo nhiều case chỉ khác nhãn viewport.
- Hai hồ sơ cho cùng CSS viewport → giữ một, ghi hồ sơ còn lại là tương đương.
- Header, sidebar, footer dùng chung → kiểm một lần cho mỗi khung bố cục và mỗi nền tảng; màn khác trỏ ID.
- Gộp với checklist control: mục 1 (phóng to/thu nhỏ, responsive), mục 21 (giao diện mobile đăng nhập), mục 22 (responsive) được thực hiện **bên trong** nhóm responsive. Ghi ánh xạ trong blueprint để thấy không case nào của checklist bị mất.
- Case chức năng đã kiểm cùng hành vi ở cùng điều kiện → trỏ ID.

### 3.3 Oracle

| Tình huống | Expected |
|---|---|
| Spec / `decisions.md` / design đã duyệt có quy định | Khẳng định đúng quy định đó, trỏ Ref |
| Spec không nói | `[PENDING Q&A #n] Ghi nhận:` + danh sách số đo cụ thể. Không chấm Pass/Fail phần này |
| Ngưỡng px, cỡ chữ, tap target không có trong spec | Đo và ghi `[ASSUMPTION — error guessing]`, không Failed |
| Sàn chung (R-28) | Không 5xx, không stack trace, không lỗi JS mới |

Viewport, mức zoom và OS scaling là **điều kiện đo** (dữ liệu thăm dò), không phải ngưỡng nghiệp vụ.

---

## 4. Tầng phủ

| Tầng | Nội dung | Cách sinh |
|---|---|---|
| **Mandatory** | Nền 1366 + 390 cho mọi màn/modal có control. Với luồng trọng yếu: laptop nhỏ (13 inch), mobile 320/375/430, tablet 768/1024, desktop 1920; zoom 100/110/125/150/200; OS scaling 125/150 trên một laptop; xoay màn; Chrome Android + Safari iOS; native Android/iOS nếu có app; layout và tương tác của component rủi ro cao; BVA breakpoint đã biết hoặc charter ET dò breakpoint | Luôn đưa vào blueprint |
| **Recommended** | Các hồ sơ laptop còn lại (pairwise); Samsung Internet; PWA nếu hỗ trợ; Text Scaling; nội dung dài / tiếng Việt / ảnh / dữ liệu lớn; Visual Regression khi có baseline; tỉ lệ bất thường | Đề xuất trong blueprint cho luồng trọng yếu và component rủi ro cao; QA chốt ở cổng duyệt |
| **Advanced** | Zoom 80/90/175; tổ hợp cực đoan OS scaling × zoom; quét toàn bộ breakpoint trên mọi màn; reflow 400% khi có yêu cầu truy cập; máy gập, ultrawide trên nhiều màn | Chỉ sinh khi QA chọn hoặc spec yêu cầu. Không chọn thì ghi trong ma trận là ngoài phạm vi đợt này |

Priority vẫn là P0–P3 theo rủi ro. Tầng phủ không thay cho Priority.

---

## 5. Ghi vào test case

Giữ nguyên 12 cột. Không thêm cột, không thêm sheet.

| Cột | Nội dung responsive |
|---|---|
| Requirement / Rule Ref | Mã spec / `D-xx` / frame Figma; ngoài spec → `nguồn: responsive-audit` |
| Tên Test Case | `[Responsive] <component> <hành vi> tại <điều kiện>` |
| Điều kiện tiên quyết | Khối metadata bên dưới |
| Test Data | Dữ liệu nội dung + danh sách viewport/zoom nếu case đi qua nhiều mức |
| Kỹ thuật | Một tag có sẵn |
| Coverage Category | Ngoài spec → `AUDIT-BU-PHU`. Có trong spec → nhóm scenario tương ứng hoặc `Output conformance` |
| Kết quả Dev / Kết quả thực tế | Để trống lúc sinh |

Metadata (ghi các trường áp dụng; trường không áp dụng ghi `N/A`):

```
- [Responsive] Category: Zoom & Scaling · Tier: Mandatory
- Platform: Windows · Access Type: Desktop Web · Device Profile: Laptop 13 inch (1920×1080)
- Viewport: 1280×590 · Browser: Chrome · Zoom: 150% · OS Scaling: 150% · Orientation: Landscape
```

Giá trị `Category`: `Viewport` · `Mobile Platform` · `Zoom & Scaling` · `Orientation` · `Layout & Content` · `Interaction` · `Visual Regression` · `Breakpoint`.

`Viewport` trong metadata là CSS viewport ở Browser Zoom 100% (đã tính OS scaling). Khi Zoom khác 100%, bước chạy ghi thêm `innerWidth × innerHeight` đo được sau zoom.

Case đi qua nhiều mức: metadata ghi `Viewport: theo Test Data` hoặc `Zoom: theo Test Data`, và mỗi bước nêu đúng một mức.

### Expected đo được

| Hiện tượng | Cách đo |
|---|---|
| Tràn ngang trang | `document.documentElement.scrollWidth <= clientWidth` (dung sai 2px như `responsive-audit`) |
| Phần tử tới được | Sau khi cuộn, khung phần tử nằm trong viewport và điểm giữa phần tử nhận được click |
| Chồng lấn | Hai khung nội dung không giao nhau |
| Cắt chữ | Chữ không bị cắt mất; nếu rút gọn `…` thì có cách xem đủ theo spec |
| Modal | Nút hành động chính nằm trong viewport hoặc cuộn tới được |
| Sticky che | Phần tử cuối trang và ô đang focus không nằm dưới header/footer |
| Giữ dữ liệu | Giá trị ô nhập sau khi xoay/zoom bằng giá trị trước đó |

Ví dụ khi chưa có spec:

```
2. [PENDING Q&A #4] Ghi nhận tại viewport gốc 1280×590, Zoom 150%:
    - innerWidth × innerHeight sau zoom
    - scrollWidth và clientWidth của trang
    - Nút «Lưu» của modal có nằm trọn trong viewport sau khi cuộn hay không
    - Có chồng lấn giữa nhãn «Đơn vị» và ô nhập hay không
```

---

## 6. Responsive Coverage Matrix

Đặt thành tiểu mục trong mục 8 (Coverage Matrix) của báo cáo 12 mục. Bản dự kiến đặt trong Blueprint.

```
| Màn / Luồng | Category | Tier | Điều kiện (viewport · zoom · nền tảng) | TC IDs | Trạng thái |
|---|---|---|---|---|---|
| Đăng nhập | Zoom & Scaling | Mandatory | 1280×590 · 100/110/125/150/200% | DN_31 | Pending |
```

Trạng thái dùng bộ có sẵn: `Covered | Partial | Not covered | Pending`, thêm `N/A — lý do`.

Kèm bảng tổng theo chiều: mỗi Category A–H và mỗi nhóm thiết bị (Laptop nhỏ, Desktop, Tablet, Mobile Web, Native, PWA) có một dòng.

Trong mục 9 (Coverage Gap Analysis), thêm tiểu mục **Responsive**:
- Chiều hoặc thiết bị Mandatory chưa có case.
- Tổ hợp rủi ro cao bị bỏ.
- Yêu cầu responsive chưa rõ (`UNKNOWN` / `PENDING Q&A #n`).
- Case cần thiết bị thật hoặc công cụ chưa có.

Có thể sinh bảng bằng `node .claude/skills/gen-testcase/scripts/responsive-tools.mjs matrix --in <file.json>`.

---

## 7. Review

Reviewer soát thêm:
- Thiếu tầng Mandatory cho luồng trọng yếu mà không có lý do → Major.
- Case trùng chỉ khác nhãn viewport, hoặc lặp case checklist → Minor.
- Sinh tích Đề-các → Major.
- Tự đặt rule bố cục hoặc ngưỡng px làm tiêu chí Fail → Critical.
- `BVA` breakpoint không có nguồn → Critical. Nguồn `quan sát CSS` được chấp nhận để chọn điểm đo.
- Nhầm inch với CSS viewport, hoặc dùng `deviceScaleFactor` thay Browser Zoom → Major.
- Expected kiểu «không vỡ layout», «hiển thị đẹp» → Major.
- Thiếu metadata cần để tái lập → Major.
- Thiếu Responsive Coverage Matrix → Major.
- Viewport và mức zoom là điều kiện đo: không flag là «số spec không có».

---

## 8. Báo lỗi responsive

Chỉ soạn khi **đã chạy** và thấy lỗi. Dùng format có sẵn của `log-bug`:
`.claude/skills/log-bug/references/bug-list-format.md` và `ado-bug-template.md`, hoặc sheet `Bug tự phát hiện`.

Bản nháp bổ sung vào các trường sẵn có:
- **Tái hiện / Các bước tái hiện:** thiết bị, viewport thực tế, zoom, OS scaling, trình duyệt + phiên bản, hướng màn hình.
- **Thực tế:** hiện tượng và số đo.
- **Evidence / Bằng chứng:** đường dẫn ảnh chụp (che PII), log console nếu có.
- Mức độ do QA chọn. QA xác nhận rồi mới ghi `BUG-LIST.md` và log ADO (`H-02`, `H-04`).

Cùng một lỗi trên nhiều viewport → một bug, liệt kê các viewport bị ảnh hưởng.

---

## 9. Automation

### 9.1 Bàn giao từ mode auto

Bộ smoke `auto-testcase.json` giữ nguyên tiêu chí lọc. Case responsive trong bộ manual được gom vào danh sách bàn giao `responsive-handoff.json` cạnh `auto-testcase.json`:

```json
{ "source": "…", "lane": "responsive", "cases": [ { "manualId": "DN_31", "tool": "playwright|appium|manual", "reason": "…" } ] }
```

Chỉ khi QA yêu cầu rõ trong lượt đó mới đưa case responsive vào `auto-testcase.json`, và chỉ với assertion ổn định (phần tử hiển thị, bấm được, không tràn ngang).

### 9.2 Phân vai

| Bên | Việc |
|---|---|
| Playwright | Đặt viewport, thao tác, chụp ảnh, kiểm hiển thị, đo tràn, thu console/page error |
| AI | Phân tích ảnh, nhận diện lỗi hiển thị, đề xuất case, soạn nháp bug |
| QA | Xác nhận lỗi, chốt ngưỡng, duyệt bug |

Tái sử dụng:
- `run-tc` lane `responsive` và `.claude/skills/responsive-audit/scripts/scan-responsive.mjs`.
- Tùy chọn mở rộng của runner (mặc định tắt): `viewports`, `browser`, `collectLogs`, `checks`, `screenshotsForModals`.
- `gen-test-script` cho POM khi QA muốn suite bền.

Giới hạn Playwright:
- WebKit của Playwright không phải Safari iOS thật; Chromium giả lập mobile không phải Chrome Android hay Samsung Internet thật.
- Browser Zoom thật: chạy tay, hoặc dùng `chrome.tabs.setZoom` qua extension và đối chứng `chrome.tabs.getZoom` + DPR, giữ `outerWidth` (xem `run-tc/references/learnings.md`). Kho chưa có runner zoom dùng chung.
- OS Scaling thật phải đặt trong hệ điều hành.

### 9.3 Native Android / iOS

Playwright không điều khiển app native. Ghi nhu cầu công cụ trong blueprint:
- Android: Appium + UiAutomator2. Tham khảo khung có sẵn `projects/DiGo/mobile-automation/`.
- iOS: Appium + XCUITest, cần macOS và Xcode.
- Lựa chọn khác: Maestro, Detox (React Native), Espresso / XCUITest.
- Chưa có công cụ hoặc thiết bị → case chạy tay trên máy thật; không có máy → `Blocked` kèm lý do.

### 9.4 Trạng thái

- Lúc sinh case, cột kết quả để trống.
- Chỉ ghi `Passed` khi case đã thực sự chạy và có bằng chứng (`E-03`).
- Kết quả `pass` của runner quét chỉ là số đo DOM; không tự chép thành `Passed` của case nếu case còn phần cần người xem.
- Nhận định của AI trên ảnh là đề xuất, cần QA xác nhận trước khi thành bug.
