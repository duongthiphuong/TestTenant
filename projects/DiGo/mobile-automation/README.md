# mobile-automation — Appium + UiAutomator2 + WebdriverIO trên MuMu Player

Bộ khung chạy automation cho **app Android** trên giả lập **MuMu Player**, dùng cho dự án
**DiGo** (`com.digitalgov.mobile`).

> **Trạng thái:** đã chạy được `5/5 PASS` trên máy dựng đầu tiên (2026-08-25).
> **Chưa kiểm chứng trên máy thứ hai** — tài liệu này viết ra để làm việc đó. Gặp lệch thì
> ghi vào §8 thay vì sửa ngầm.

---

## 0. Đọc 30 giây: bộ này gồm gì

```
     máy Windows                                     MuMu Player (Android 15, x86_64)
 ┌──────────────────────────────────────┐          ┌──────────────────────────────┐
 │  npm run test:smoke                  │          │                              │
 │        │                             │          │   com.digitalgov.mobile      │
 │        ▼                             │          │   (Flutter)                  │
 │  WebdriverIO ──► Appium 3.6.0 ───────┼─ HTTP ──►│        ▲                     │
 │   (client)        (server)           │          │        │                     │
 │                      │               │          │   UiAutomator2 server        │
 │                      └─► adb 36.0.0 ─┼─ TCP ───►│   (driver tự cài vào máy ảo) │
 │                          (của MuMu)  │  :16384  │                              │
 └──────────────────────────────────────┘          └──────────────────────────────┘
```

| Thành phần | Vai trò | Bản đã dùng |
|---|---|---|
| **MuMu Player** | máy ảo Android chạy app thật | 6.5.2.0 · Android 15 (SDK 35) · x86_64 |
| **adb** | kênh điều khiển máy ảo | **36.0.0 — bản MuMu ship sẵn**, không cài thêm |
| **Appium** | server dịch lệnh WebDriver → thao tác Android | 3.6.0 |
| **UiAutomator2 driver** | driver Android của Appium | 8.5.0 |
| **WebdriverIO** | client viết test, chạy spec, gom báo cáo | 9.x |
| **Mocha** | test runner (`describe` / `it`) | qua `@wdio/mocha-framework` |
| **Node.js** | nền chạy tất cả | v24.18.0 (npm 11.16.0) |

**KHÔNG cần cài** — đã kiểm chứng bằng thực nghiệm, không phải phỏng đoán:

| Thứ hay bị bảo là bắt buộc | Vì sao ở đây không cần |
|---|---|
| **JDK / JAVA_HOME** | `appium driver doctor` báo thiếu, nhưng session vẫn tạo và test vẫn chạy. Java chỉ cần khi dùng `appium:app` để **cài APK từ file** (khâu ký APK). Bộ này gắn vào app **đã cài sẵn** qua `appPackage`/`appActivity` nên không chạm đường đó. |
| **Maven / Gradle** | client viết bằng JavaScript, không phải Java |
| **Android SDK / Android Studio** | chỉ cần đúng một binary `adb`, mà MuMu đã có |
| **Google platform-tools** | **đừng cài** — xem §8, bẫy 1 |

---

## 1. Yêu cầu trên máy mới

- Windows 10/11
- **Node.js ≥ 20** (máy gốc: v24.18.0) — `node -v` phải chạy được
- **MuMu Player đã cài và ĐANG CHẠY**, đã boot xong vào màn hình Android
- **App cần test đã cài sẵn trên máy ảo đó**

> ⚠ **Chưa xác định được:** APK `com.digitalgov.mobile` v1.0.0 (versionCode 1) trên máy gốc
> lấy từ đâu — tôi không biết nguồn, và **không đoán** (`K-01`). Máy mới phải cài **đúng
> cùng bản build**: locator của bộ này bám vào chữ tiếng Việt hiển thị, build khác chữ là
> gãy hết. Hỏi dev/PO lấy đúng APK trước khi bắt đầu.

---

## 2. Setup

### Đường nhanh — để script tự dò

```powershell
git clone <repo> TestTenant
cd TestTenant\mobile-automation
npm install
npm run setup          # tự dò MuMu, lấy cổng adb, dựng junction, cài driver, kiểm app
npm run test:smoke
```

`npm run setup` làm thay bước 1→6 bên dưới: dò MuMu ở các đường dẫn quen thuộc **và trong
registry**, hỏi `MuMuManager` lấy `adb_port` thật, dựng junction, cài driver UiAutomator2 vào
kho dùng chung, `adb connect`, rồi kiểm app đã cài chưa. Chạy lại nhiều lần được — cái nào có
rồi thì bỏ qua.

Nó **báo đúng chỗ thiếu** thay vì để bạn dò: MuMu chưa boot xong, VT tắt trong BIOS, Hyper-V
đang bật, nhiều instance cùng chạy, app chưa cài, hoặc `versionCode` khác bản đã dựng bộ này.

```powershell
npm run setup:check    # chỉ kiểm tra và báo cáo, KHÔNG tạo/cài gì
npm run setup -- --no-driver   # bỏ qua bước cài driver (bước lâu nhất, ~88MB)
```

Máy có `adb_port` khác `16384` thì script in sẵn dòng cần chạy:
`$env:MOBILE_UDID = "127.0.0.1:<cổng>"`.

**Ba thứ script không làm được**, và nó sẽ nói rõ nếu thiếu: cài MuMu · cài APK cần test
(phải xin dev/PO đúng bản build) · sửa PATH hệ thống (không đụng — mọi thứ khoanh trong
`~\.mumu-sdk` và `~\.appium`).

---

### Đường tay — 6 bước, khi script không dò ra

### Bước 1 · Tìm MuMu và lấy cổng adb thật

Đường dẫn MuMu **khác nhau tuỳ máy** (ổ cài, bản Global vs bản Trung, MuMu 6 vs 12).
Tìm rồi ghi lại, các bước sau dùng lại:

```powershell
Get-ChildItem 'C:\Program Files','C:\Program Files (x86)','D:\Program Files' -Directory -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -match 'Netease|MuMu' } | Select-Object FullName
```

Máy gốc ra `C:\Program Files\Netease\MuMuPlayer`, adb nằm ở `...\MuMuPlayer\nx_main\adb.exe`.

Lấy **cổng adb thật** — số quan trọng nhất của cả bài, đừng chép số của máy khác:

```powershell
& 'C:\Program Files\Netease\MuMuPlayer\nx_main\MuMuManager.exe' info -v all
```

Kết quả máy gốc (instance 0):

```json
{ "0": { "adb_host_ip": "127.0.0.1", "adb_port": 16384, "android_version": "15.0",
         "is_android_started": true, "vt_enabled": true, "hyperv_enabled": false } }
```

→ Ghi lại `adb_port`. **Máy khác rất có thể ra số khác** (bản MuMu cũ hay dùng `7555`;
nhiều instance thì mỗi instance một cổng). Không đọc được `MuMuManager` thì mở
MuMu → *Settings → About* thường cũng có.

### Bước 2 · Dựng `ANDROID_HOME` trỏ về adb của MuMu

Appium tìm adb ở `%ANDROID_HOME%\platform-tools\adb.exe`. Thay vì cài thêm một bản adb
(sẽ đá nhau — §8 bẫy 1), tạo **directory junction**: lối tắt thư mục, **không nhân bản
file**, nên adb luôn là chính binary của MuMu và không bao giờ lệch version.

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.mumu-sdk" | Out-Null
New-Item -ItemType Junction -Path "$env:USERPROFILE\.mumu-sdk\platform-tools" -Target "C:\Program Files\Netease\MuMuPlayer\nx_main"
```

Đổi `-Target` theo kết quả bước 1. Không cần quyền admin. Kiểm tra:

```powershell
& "$env:USERPROFILE\.mumu-sdk\platform-tools\adb.exe" version
# mong đợi: Android Debug Bridge version 1.0.41 / Version 36.0.0-...
```

### Bước 3 · Cài Appium + driver UiAutomator2

```powershell
npm install -g appium                      # 3.6.0
appium driver install uiautomator2         # 8.5.0 -> cài vào %USERPROFILE%\.appium
appium driver list --installed             # xác nhận: uiautomator2@8.5.0 [installed (npm)]
```

> **Vì sao vẫn cài Appium toàn cục dù project đã có bản cục bộ:** bản toàn cục mặc định
> `APPIUM_HOME = ~\.appium`, nên driver rơi vào **kho dùng chung** — cài một lần, mọi
> project dùng, không nhân bản ~100MB binary vào từng repo. `wdio.conf.js` trỏ
> `APPIUM_HOME` về đúng chỗ đó.
>
> Không muốn cài toàn cục thì làm bước 4 trước, rồi:
>
> ```powershell
> $env:APPIUM_HOME = "$env:USERPROFILE\.appium"
> npx appium driver install uiautomator2
> ```
>
> **Bắt buộc set `APPIUM_HOME`** — không set thì Appium 3 nhét driver vào thư mục project
> và cổng `E-00` sẽ chặn batch.

`appium driver doctor uiautomator2` sẽ **vẫn báo thiếu** `JAVA_HOME`, `emulator`,
`bundletool`, `ffmpeg`, `gstreamer`. Đúng như vậy, và **không cần sửa** — xem bảng §0 và
§8 bẫy 3. Doctor không biết mình đang gắn vào app đã cài sẵn trên máy ảo đang chạy.

### Bước 4 · Lấy code và cài dependency

```powershell
git clone <repo> TestTenant
cd TestTenant\mobile-automation
npm install
```

### Bước 5 · Chỉnh cấu hình nếu máy khác

Một file duy nhất: **`config/device.js`**.

| Sửa khi | Sửa gì |
|---|---|
| `adb_port` ở bước 1 **khác 16384** | `UDID` → `'127.0.0.1:<cổng của bạn>'` |
| MuMu cài chỗ khác | không sửa file — junction ở bước 2 đã che khác biệt |
| App khác | `APP.package` / `APP.activity` (cách lấy: §5) |

Không muốn sửa file thì đè bằng biến môi trường:

```powershell
$env:MOBILE_UDID = "127.0.0.1:7555"
npm run test:smoke
```

### Bước 6 · Kiểm tra rồi chạy

```powershell
npm run devices        # adb thấy máy ảo chưa
npm run fingerprint    # in dấu vân tay môi trường (§4)
npm run test:smoke     # chạy bộ smoke
```

**`npm run devices` phải ra máy ảo ở trạng thái `device`:**

```
Version 36.0.0-13206524
┌─────────┬───────────────────┬──────────┬───────────────────────────────┐
│ (index) │ serial            │ state    │ detail                        │
├─────────┼───────────────────┼──────────┼───────────────────────────────┤
│ 0       │ '127.0.0.1:16384' │ 'device' │ product:a23 model:SM_A235F …  │
│ 1       │ '127.0.0.1:7555'  │ 'device' │ product:a23 model:SM_A235F …  │
│ 2       │ 'emulator-5554'   │ 'device' │ product:a23 model:SM_A235F …  │
└─────────┴───────────────────┴──────────┴───────────────────────────────┘
```

**Ba dòng nhưng chỉ MỘT máy** — MuMu phơi cùng máy ảo qua nhiều transport. Bình thường,
không phải lỗi. Bộ này pin cứng `UDID` nên không nhầm được (§8 bẫy 2).

Danh sách rỗng thì:

```powershell
& "$env:USERPROFILE\.mumu-sdk\platform-tools\adb.exe" connect 127.0.0.1:16384
```

**`npm run test:smoke` chạy đúng thì ra:**

```
=== E-00 · cổng dụng cụ ===
  ✔ driver UiAutomator2 · APPIUM_HOME=C:\Users\<user>\.appium
  ✔ ANDROID_HOME=C:\Users\<user>\.mumu-sdk
=== E-01a · self-test dụng cụ đo ===
  ✔ bộ kiểm vệ sinh phát hiện đúng cả 4 tình huống dựng sẵn
=== E-02 · cổng môi trường ===
  ✔ 127.0.0.1:16384 · product:a23 model:SM_A235F device:a23 transport_id:2
  ℹ MuMu phơi 3 transport cho cùng 1 máy — đã pin udid, không nhầm được.
  ✔ com.digitalgov.mobile v1.0.0 (versionCode 1)
  ✔ dấu vân tay đã ghi: ...\projects\DiGo\results\mobile\<runId>

✓ SMOKE-01 · app lên foreground đúng package        23 node · 2 artifact
✓ SMOKE-02 · màn chính đủ 3 tab và 6 ô chức năng
✓ SMOKE-03 · badge "Chỉ đạo từ xã" = 4  (ghi nhận, KHÔNG chấm)
✓ SMOKE-04 · bấm tab Thông báo thì cây view phải ĐỔI
✓ SMOKE-05 · quay lại Trang chủ, 6 ô chức năng còn nguyên
5 passing (25.3s)
```

> Appium server **không cần bật tay** — `@wdio/appium-service` tự bật ở cổng 4723 và tự
> tắt khi xong. Muốn bật tay để xem log chi tiết:
>
> ```powershell
> $env:ANDROID_HOME = "$env:USERPROFILE\.mumu-sdk"
> appium --port 4723
> ```

---

## 3. Cấu trúc thư mục

```
mobile-automation/
├── wdio.conf.js              ← cấu hình WDIO + BA CỔNG CỨNG trước batch (§4)
├── package.json
├── scripts/
│   └── setup.mjs             ← `npm run setup` — dò MuMu, dựng junction, cài driver
├── config/
│   └── device.js             ← MỘT chỗ duy nhất khai máy đích: adb, UDID, package
├── src/
│   ├── driver/
│   │   └── capabilities.js   ← capabilities UiAutomator2 (noReset, timeout…)
│   ├── pages/
│   │   ├── BasePage.js       ← locator dùng chung cho Flutter
│   │   └── digo/
│   │       ├── HomePage.js       ← màn Trang chủ
│   │       └── AccountDrawer.js  ← menu tài khoản
│   └── utils/
│       ├── adb.js            ← lớp bọc adb (luôn pin -s <udid>)
│       ├── fingerprint.js    ← E-02 · dấu vân tay môi trường
│       ├── evidence.js       ← E-03 · thu ảnh + XML + logcat
│       └── hygiene.js        ← E-01b · kiểm vệ sinh dữ liệu thu được
└── test/
    ├── base/
    │   └── BaseTest.js       ← về màn gốc + chốt bước (gộp E-01b và E-03)
    └── specs/
        └── digo.smoke.spec.js
```

Kết quả **không** nằm trong thư mục này mà ở `projects/DiGo/results/mobile/<runId>/` —
theo quy ước kho: quy trình một chỗ, kết quả ở thư mục dự án.

```
projects/DiGo/results/mobile/2026-08-25T02-39-41-887Z/
├── FINGERPRINT.md
└── evidence/
    ├── <ts>_SMOKE-01_foreground.png
    ├── <ts>_SMOKE-01_foreground.xml
    └── …                         (FAIL / INVALIDATED có thêm .logcat.txt)
```

---

## 4. Bốn cổng — vì sao bộ này chặn nhiều hơn framework thường

Framework mobile phổ thông chạy thẳng vào test. Bộ này chặn ở bốn chỗ, theo `AGENTS.md`
của kho. Lý do gốc: **script chạy trơn tru, xuất báo cáo đầy đủ kèm ảnh, mà toàn bộ số
liệu là rác** — dạng hỏng đó PASS/FAIL không bắt được.

| Cổng | Khi nào | Chặn cái gì | Fail thì |
|---|---|---|---|
| **E-00** dụng cụ | trước batch | thiếu driver UiAutomator2 | không chạy, in luôn lệnh sửa |
| **E-01a** self-test | trước batch | bộ kiểm vệ sinh **tự kiểm chính nó** trên 4 tình huống dựng sẵn | không chạy |
| **E-02** môi trường | trước batch | sai máy / máy `offline` / app chưa cài | không chạy |
| **E-01b** vệ sinh | **mỗi bước** | màn trắng · trùng byte lần trước · dính chuỗi mẫu · sai app | bước đó `INVALIDATED`, **không phải bug sản phẩm** |
| **E-03** bằng chứng | **mỗi bước** | PASS cũng phải có ảnh + XML | — |

**`E-01b` đã bắt lỗi thật ngay khi dựng bộ này.** Bản đầu chờ app bằng `pause(1500)` cứng;
Flutter cold-start chậm hơn thế, bộ kiểm bắt được cây view mới vẽ **4 node** và chặn lại:

```
E-01b · DỮ LIỆU BẨN tại "SMOKE-01_foreground" → INVALIDATED, KHÔNG phải bug sản phẩm.
   · chỉ 4 node (ngưỡng 5) — màn trắng hoặc chưa vẽ xong
```

Không có lớp này thì case đó **báo FAIL**, và rất dễ bị đọc thành "app lỗi". Bản sửa chờ
**điều kiện** (`waitUntil` đủ node) thay vì chờ số giây đoán mò.

Danh sách chuỗi mẫu xấu trong `src/utils/hygiene.js` là **tài sản tích luỹ** — gặp chuỗi
mới lọt lưới thì thêm vào **kèm lý do**, đừng thêm trống.

**Dấu vân tay** (`FINGERPRINT.md`) ghi ở đầu mỗi lượt: thời điểm · udid · các transport
nhìn thấy · thiết bị · **app versionCode + abi** · bản adb · commit repo · alias tài khoản.
Không có nó thì ba tháng sau không ai biết báo cáo đo bản build nào.

---

## 5. Lấy locator — app này là **Flutter**, khác hẳn app Android thường

Đây là phần dễ mất thời gian nhất nếu không biết trước.

Dump cây view của app đang mở:

```powershell
$adb = "$env:USERPROFILE\.mumu-sdk\platform-tools\adb.exe"
$d   = '127.0.0.1:16384'
& $adb -s $d shell uiautomator dump /sdcard/ui.xml
& $adb -s $d pull /sdcard/ui.xml .\ui.xml
```

Cây view của `com.digitalgov.mobile` trông thế này:

| Chỉ số | Giá trị | Nghĩa |
|---|---|---|
| Class các node | **hầu hết `android.view.View`** | không có `TextView` / `EditText` / `Button` thật |
| Thuộc tính `text=` | **rỗng hoàn toàn** | đừng tìm theo text |
| `content-desc` | **chứa toàn bộ chữ** | chỗ duy nhất tìm được |
| `resource-id` | **chỉ `android:id/content`** | app **không có id nào** để bám |

→ **Chiến lược locator duy nhất dùng được: `accessibility id` = `content-desc`.**

```js
this.byLabel('Đăng xuất')                    // ~Đăng xuất  — khớp đúng cả nhãn
this.byLabelContains('Chỉ đạo từ xã')        // XPath contains(@content-desc, …)
```

**Ba cái bẫy của Flutter, đã dính đủ cả ba:**

1. **`\n` nằm GIỮA nhãn.** `Thông tin\ntài khoản`, `Trang chủ\nTab 1 trong tổng số 3`.
   Trong XML nó là `&#10;`. Phải truyền nguyên văn cả `\n`.
2. **Nhãn có phần động.** Ô "Chỉ đạo từ xã" mang nhãn `Chỉ đạo từ xã\n4` — số 4 là
   **badge đếm việc**. Khớp đúng cả chuỗi thì test gãy ngay khi số đổi, và gãy kiểu đó
   **rất dễ bị đọc nhầm thành bug sản phẩm**. Dùng `contains`.
3. **Widget không bọc `Semantics` thì KHÔNG TỒN TẠI trong cây.** Không phải "khó tìm" —
   UiAutomator2 không nhìn thấy. Không có cách nào lách từ phía test.

> **Nợ kỹ thuật đang mở:** locator hiện bám vào **chính chữ tiếng Việt hiển thị**, nên dev
> đổi nhãn là gãy. Với app `versionCode 1` đang phát triển thì sẽ gãy nhiều.
> Lối ra bền: xin dev thêm `Semantics(identifier: 'digo_btn_logout')` — Flutter ≥3.19 map
> `identifier` thẳng sang `resource-id` Android, cho id ổn định **mà không đụng chữ hiển
> thị**. Chưa xin (QA chọn dùng `content-desc` trước).
>
> `appium-flutter-driver` **không** phải lối thoát: nó cần bản build nhúng extension riêng,
> không chạy trên APK release.

### Lấy `appPackage` / `appActivity` — không đoán

```powershell
& $adb -s $d shell pm list packages -3                              # app do người cài
& $adb -s $d shell cmd package resolve-activity --brief <package>   # -> activity khởi động
& $adb -s $d shell "dumpsys window | grep mCurrentFocus"            # app đang ở foreground
```

Máy gốc ra `com.digitalgov.mobile/.MainActivity`.

---

## 6. Thêm test case mới

1. Dump màn hình cần test (§5). **Xác nhận đang ở đúng màn** — force-stop rồi mở lại nếu
   cần. *(Bản dump đầu tiên khi dựng bộ này chụp nhầm lúc menu tài khoản đang mở, page
   object sai theo, và một case fail oan. Đừng lặp lại.)*
2. Thêm getter vào `src/pages/digo/<Màn>.js`, hoặc tạo page mới kế thừa `BasePage`.
3. Viết spec ở `test/specs/`:

```js
import HomePage from '../../src/pages/digo/HomePage.js';
import { veManGoc, chotBuoc } from '../base/BaseTest.js';

describe('DiGo App · <nhóm>', () => {
  beforeEach(async () => { await veManGoc(); });

  it('DIGO_W1_xx · <mô tả>', async () => {
    await expect(HomePage.oBaoCaoHienTruong).toBeDisplayed();
    await HomePage.oBaoCaoHienTruong.click();
    await chotBuoc('DIGO_W1_xx_mo_bao_cao');   // ← BẮT BUỘC: gộp E-01b + E-03
  });
});
```

**Luật bắt buộc khi viết case ở đây:**

- **Luôn kết thúc bằng `chotBuoc()`.** Bỏ qua là mất cả kiểm vệ sinh lẫn bằng chứng — mà
  một PASS không bằng chứng thì theo `E-03` phải ghi `BLOCKED`, không được ghi PASS.
- **Không assert ngưỡng mà spec chưa định nghĩa.** Xem `SMOKE-03`: badge đọc được và đúng
  kiểu số thì chấm; **giá trị** của nó chỉ ghi nhận, vì chưa ai chốt nó đếm gì.
- **`retries = 0`.** Một lần fail là fail thật. Gọi `Flaky` chỉ khi chạy lại **3 lần** mà
  kết quả đổi ít nhất 1 lần, và phải ghi rõ số lần vào báo cáo.
- **Không bấm "Đăng xuất"** trong batch tự động khi chưa có tài khoản test riêng: máy đang
  mượn phiên `admin` sẵn có, đăng xuất xong không vào lại được thì hỏng mọi lượt sau.

---

## 7. Giới hạn — đọc trước khi kết luận bất cứ điều gì

### 7.1 Giả lập không thay được máy thật

MuMu chạy **x86_64**; người dùng thật cài bản **arm64**. Thân Flutter thường như nhau,
nhưng **plugin native — camera, GPS, notification, file** — là chỗ hay khác. Mà với DiGo
thì đúng ba thứ đó lại là lõi nghiệp vụ.

Nhóm case **không** kết luận được từ giả lập:

| Nhóm | Vì sao |
|---|---|
| Định vị / bản đồ (UC-04) | GPS giả lập không phải GPS thật |
| Offline / đồng bộ (UC-06) | ngắt mạng máy ảo ≠ mất sóng ngoài hiện trường |
| Push / deep link (UC-16) | kênh push trên giả lập không đại diện |
| Camera, ảnh hiện trường | MuMu chỉ có nguồn ảnh giả |

→ Những case này **ghi `BLOCKED` hoặc chạy tay trên điện thoại thật**. Ép lên giả lập rồi
ghi PASS là đúng thứ `E-03` cấm. Dấu vân tay tự in cảnh báo này ở đầu mỗi báo cáo.

### 7.2 Chưa nối vào quy trình của kho

| Còn thiếu | Hệ quả | Trạng thái |
|---|---|---|
| Adapter `from-wdio-json.js` trong `.claude/skills/log-bug/adapters/` | `/log-bug` chưa đọc được kết quả mobile | ✅ Đã có (2026-08-26) — `/log-bug --source=wdio-json --path=projects/DiGo/mobile-automation/.wdio-json`. Tự lọc bỏ FAIL do `INVALIDATED` (`E-01b`) / `BLOCKED` môi trường trước khi đóng gói, không để lọt vào bug ticket (`E-04`). |
| `testproject.yml` cho DiGo | `/run-tc` dừng ở Phase 0 | ✅ Đã có (2026-08-26) — `projects/DiGo/testproject.yml`, phủ case `[Web]`/`[Both]`. Chỉ chạy khi `Q-DIGO-02` đóng (server chưa xác nhận sẵn sàng); `/run-tc` **không** lái được Appium nên case `[App]` vẫn đi qua bộ này, không qua run-tc. |
| Chưa chạy case nghiệp vụ nào | bộ TC Wave 1 (~26 case `[App]`) còn nguyên. Smoke chỉ chứng minh **dây chuyền đo** chạy được — **không** phải kết luận gì về sản phẩm | ⚠ Còn treo — cần máy dựng xong + APK đúng bản (§1) rồi mới chạy được, không phải việc sửa code |

### 7.3 Ảnh chụp trong `results/` — cân nhắc trước khi commit

Kho này **có** commit `results/` và ảnh (`_probe_shots/*.png`), nên `results/mobile/` đang
**không** bị gitignore. Nhưng ảnh chụp là màn hình app **đang đăng nhập**. Hiện màn "Sổ địa
bàn" còn trống ("Chưa có cư dân") nên chưa lộ gì, **nhưng khi chạy case UC-04 / sổ tay địa
bàn trên hệ có dữ liệu thật thì ảnh sẽ chứa dữ liệu dân cư** — chạm `D-04`.

**Chưa ai chốt** cách xử. Ba lựa chọn: gitignore `results/mobile/evidence/*.png` · che vùng
nhạy cảm trước khi ghi đĩa · chỉ giữ XML bỏ ảnh. Quyết trước khi chạy batch đầu tiên trên
dữ liệu thật.

---

## 8. Bẫy đã gặp thật — đọc trước khi mất thời gian debug lại

### Bẫy 1 · Hai bản adb khác version đá nhau

**Triệu chứng:** `adb server version doesn't match, killing...` lặp vô hạn, device rớt
giữa batch.

**Nguyên nhân:** MuMu tự chạy adb 36.0.0 của nó. Cài thêm Google platform-tools bản khác →
hai adb server tranh cổng 5037, liên tục kill nhau.

**Cách tránh:** **Đừng cài platform-tools.** Junction ở bước 2 dùng đúng binary của MuMu
nên không bao giờ lệch — kể cả khi MuMu tự update.

### Bẫy 2 · Ba transport cho một máy ảo

**Triệu chứng:** Appium báo `more than one device`, hoặc — tệ hơn — bám vào transport đang
`offline` rồi fail hàng loạt không rõ lý do. Lần chạy đầu trên máy gốc, `emulator-5554`
đúng ở trạng thái `offline`.

**Cách tránh:** đã pin cứng `appium:udid` trong `config/device.js`. Cổng `E-02` cũng chặn
nếu transport đích không ở trạng thái `device`.

### Bẫy 3 · `appium driver doctor` báo đỏ nhưng vẫn chạy được

**Triệu chứng:** doctor báo *4 required fixes* (`ANDROID_HOME`, `adb`, `JAVA_HOME`,
`%JAVA_HOME%`) → dễ tưởng phải cài JDK.

**Sự thật đo được:** sau bước 2 chỉ còn `JAVA_HOME` + `emulator` báo thiếu, mà **session vẫn
tạo và test vẫn chạy 5/5 PASS**. `emulator` chỉ cần khi boot AVD (ở đây nối vào MuMu đang
chạy sẵn qua TCP); `JAVA_HOME` chỉ cần khi ký APK lúc dùng `appium:app`.

**Cách tránh:** đừng cài JDK chỉ vì doctor báo đỏ. Cài khi nào thật sự cần `appium:app`.

### Bẫy 4 · `@wdio/appium-service` không thấy Appium toàn cục

**Triệu chứng:** `Appium is not installed locally. Please install via e.g. npm i --save-dev appium`

**Cách tránh:** `appium` đã nằm trong `devDependencies` (ghim `3.6.0`), `npm install` ở
bước 4 là xong. Ghim version trong `package.json` cũng để máy khác chạy đúng bản này.

### Bẫy 5 · Appium 3 lấy thư mục project làm `APPIUM_HOME`

**Triệu chứng:** `Could not find a driver for automationName 'UiAutomator2' and platformName 'Android'`
— dù `appium driver list --installed` (bản toàn cục) rõ ràng có `uiautomator2@8.5.0`.

**Nguyên nhân:** Appium 3 khi phát hiện bản cài **cục bộ** thì lấy **thư mục project** làm
`APPIUM_HOME`, nên không nhìn thấy driver ở `~\.appium`.

**Cách tránh:** `wdio.conf.js` set `process.env.APPIUM_HOME` về `~\.appium`, và cổng `E-00`
kiểm driver có ở đó không — thiếu thì in luôn lệnh sửa thay vì ném stack trace.

### Bẫy 6 · Bằng chứng và dấu vân tay rơi vào hai thư mục khác nhau

**Triệu chứng:** một lượt chạy sinh ra **hai** thư mục `results/mobile/<runId>/` — một chứa
`FINGERPRINT.md`, một chứa `evidence/`.

**Nguyên nhân:** WDIO chạy spec ở **tiến trình riêng**, biến module của launcher không sang
được worker. Mỗi bên tự tạo thư mục.

**Cách tránh:** `evidence.js` truyền thư mục qua biến môi trường `QA_RUN_DIR`, worker fork
sau đó thừa hưởng. Thấy lại triệu chứng này thì kiểm `QA_RUN_DIR` trước tiên.

### Bẫy 7 · `pause()` cứng làm hỏng số liệu, không phải làm chậm

Xem §4. Chờ **điều kiện**, đừng chờ **số giây**.

---

## 9. Gỡ sạch khỏi máy

```powershell
npm uninstall -g appium
Remove-Item -Recurse -Force "$env:USERPROFILE\.appium"
cmd /c rmdir "$env:USERPROFILE\.mumu-sdk\platform-tools"     # gỡ junction, KHÔNG xoá file MuMu
Remove-Item -Recurse -Force "$env:USERPROFILE\.mumu-sdk"
Remove-Item -Recurse -Force .\node_modules
& "C:\Program Files\Netease\MuMuPlayer\nx_main\adb.exe" kill-server
```

> `rmdir` (không `/S`) chỉ gỡ junction. **Đừng dùng `Remove-Item -Recurse` thẳng lên
> junction** — có phiên bản PowerShell sẽ đi xuyên qua và xoá file thật trong thư mục MuMu.

---

## 10. Bảng tra nhanh khi hỏng

| Thấy gì | Nhiều khả năng là | Xem |
|---|---|---|
| `adb devices` rỗng | MuMu chưa boot xong, hoặc chưa `adb connect` | Bước 6 |
| `adb server version doesn't match` | có hai bản adb | Bẫy 1 |
| `more than one device` | chưa pin `udid` | Bẫy 2 |
| `Could not find a driver for automationName` | `APPIUM_HOME` sai | Bẫy 5 |
| `Appium is not installed locally` | thiếu `npm install` | Bẫy 4 |
| `ECONNREFUSED ... :4723` | Appium chưa lên, hoặc cổng 4723 đang bị chiếm | `Get-NetTCPConnection -LocalPort 4723` |
| `E-02 FAIL: không thấy <udid>` | `adb_port` máy này khác | Bước 1 + Bước 5 |
| `E-01b · DỮ LIỆU BẨN` | phép đo hỏng — **KHÔNG phải bug sản phẩm** | §4 |
| Locator tìm không ra | dev đổi nhãn, hoặc widget không bọc `Semantics` | §5 |
| Hai thư mục `results` một lượt | `QA_RUN_DIR` không truyền được | Bẫy 6 |
