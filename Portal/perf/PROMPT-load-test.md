# Prompt — Dựng bộ load test cho một dự án mới (k6)

Chưng cất từ bộ load test thật của Portal (`Portal/perf/`), đã chạy trên **633 tenant production**
`*.langson.edu.vn` trong tháng 7–8/2026. Mọi quy tắc dưới đây đều có sự cố thật đứng sau — phần
**"Bài học đã trả giá"** ghi rõ cái nào.

Dùng file này khi cần đo hiệu năng cho **Lumina, MTTQ, hoặc bất kỳ dự án nào khác**: đọc quy trình,
chọn đúng khuôn mẫu, copy script Portal gần nhất rồi sửa — **không viết lại từ đầu**.

> **Đường dẫn trong file này tính từ `Portal/perf/`** — cũng là thư mục phải đứng khi chạy `k6 run`,
> vì các script gọi `open('../../shared-data/…')`. Khi áp sang dự án khác, thư mục tương đương là
> `<Dự án>/perf/`.

---

## 0. Cách dùng nhanh

**Người dùng**: copy khối trong mục [§8 Prompt để gửi cho agent](#8-prompt-để-gửi-cho-agent), điền
`INPUT`, gửi.

**Agent**: đọc toàn bộ file này trước khi viết dòng script đầu tiên. Thứ tự bắt buộc —
§1 luật cứng → §2 phân loại luồng → §3 quy trình 7 bước → §4 khung script → §5 ngưỡng → §7 checklist.

---

## 1. Luật cứng — vi phạm là hỏng cả đợt đo

Bảy luật này có trước mọi thứ khác. Không có ngoại lệ vì "chạy thử tí thôi".

1. **Không hardcode credential.** Tài khoản truyền qua `-e` env var, script `throw` ngay ở init nếu
   thiếu. Tài liệu ghi `${VAR}`, không ghi giá trị thật.

2. **Smoke trước, full sau.** Luôn có `TENANT_LIMIT` (hoặc `TARGET_LIMIT`). Lần chạy đầu tiên trên
   một luồng mới **bắt buộc** `TENANT_LIMIT=1`, đọc log, rồi mới `5` → `50` → full.

3. **Production phải được stakeholder đồng ý bằng lời trước khi chạy full.** Ghi rõ ngày đồng ý vào
   comment đầu script. Smoke 1–5 target thì không cần, nhưng full thì có.

4. **Tách "tạo" và "dọn" thành 2 script, chạy tuần tự — không bao giờ chạy chung.** Xen request xoá
   vào giữa đợt đo làm traffic xoá của target này chồng lên traffic tạo của target khác, số đo mất
   nghĩa. Script tạo **chỉ tạo**; chạy xong mới chạy script cleanup riêng.

5. **Mọi object tạo ra mang tiền tố nhận dạng** (`LoadTest…`, `QA-AUTOTEST-…`) và cleanup **tìm theo
   tiền tố đó**, không dựa vào việc nhớ ID. Script tạo có thể crash giữa chừng; danh sách ID trong
   RAM mất theo, tiền tố trong tiêu đề thì không.

6. **Status code không đủ để kết luận thành công — phải kiểm cả nội dung phản hồi.** `302` có thể là
   thành công *hoặc* là redirect sang `/Error/403`. Xem §6 sự cố #1.

7. **Script bỏ cuộc ≠ hệ thống thất bại.** Khi hết thời gian poll hoặc lỗi mạng liên tiếp, phải trả
   về lý do riêng (`gaveUpReason: 'timeout' | 'network'`) và báo cáo là *"script ngừng theo dõi"*,
   **không** báo *"job thất bại"*. Job có thể vẫn đang chạy bình thường trên server.

Và một luật của repo (README.md §Nguyên tắc): **PASS phải có bằng chứng.** Với load test, bằng chứng
là log đầy đủ trong `results/` — không phải câu kết luận nhớ lại từ màn hình.

---

## 2. Phân loại luồng — chọn đúng khuôn mẫu trước khi viết

Bốn kiểu luồng, mỗi kiểu một cách đo khác hẳn. Chọn sai kiểu thì số đo ra vô nghĩa.

| Kiểu | Đặc điểm | Executor | Copy từ | Rủi ro |
|---|---|---|---|---|
| **A. Đọc công khai** | GET trang tĩnh/tin bài, không login, không mutate | `stages` ramp tới N CCU rồi giữ | `xem-tin-tuc/script/read-news.js` | Thấp |
| **B. Ghi đồng bộ** | Login → GET form lấy token → POST lưu, trả kết quả ngay | `per-vu-iterations`, **1 VU = 1 target** | `tao-tin-tuc/script/create-news.js` | Trung bình — sinh dữ liệu rác |
| **C. Job bất đồng bộ** | Submit → nhận jobId → poll tới trạng thái cuối | 1 scenario/target, `startTime: '0s'` | `tao-tkb/script/create-tkb.js` | Cao — job chiếm CPU lâu |
| **D. Backend dùng chung / tốn phí** | Nhiều target đổ vào **một** host trung tâm, có thể gọi AI/OCR thật | như B hoặc C, nhưng `TENANT_LIMIT` nhỏ | `tao-de-thi-ai/script/create-exam-ai.js` | **Rất cao — tốn tiền thật, ảnh hưởng mọi khách hàng** |

### Phân biệt A và B — hai câu hỏi hoàn toàn khác nhau

- **A trả lời**: *"bao nhiêu người đọc cùng lúc thì trang chậm?"* → ramp CCU tăng dần trên **cùng
  một** host, tìm điểm gãy.
- **B trả lời**: *"bao nhiêu tenant ghi dữ liệu cùng lúc thì hệ thống chịu được?"* → **mỗi tenant
  đúng 1 VU, tất cả bắt đầu cùng lúc, không ramp**. Đây là bài toán multi-tenant, không phải bài toán
  CCU.

Portal ban đầu chỉ có bản A trên 1 host staging; bản B (633 tenant thật) mới là bài đo có giá trị,
vì nó chạm đúng thứ hay gãy: **identity server dùng chung**.

### Dấu hiệu nhận ra kiểu D — kiểm trước khi viết

Mở DevTools, xem tab Network của luồng thật. Nếu các request nghiệp vụ **không** đi về domain của
tenant mà về một host khác (`eserver.qchub.vn` trong trường hợp Portal), thì đó là kiểu D. Lúc này:

- Chạy nhiều tenant = dồn tải vào **một** backend, không phải phân tán.
- Có thể gọi AI/OCR thật → **tốn phí thật**, có quota/rate limit.
- Ảnh hưởng **mọi khách hàng đang dùng**, không chỉ tenant đang test.

→ Bắt buộc `TENANT_LIMIT=1`, hỏi stakeholder về chi phí/quota, rồi mới tăng.

---

## 3. Quy trình 7 bước cho dự án mới

### Bước 1 — Chốt phạm vi và ngưỡng chấp nhận (trước khi mở editor)

Hỏi PO/dev và ghi lại thành văn bản, thiếu thì ghi vào sổ câu hỏi:

| Câu hỏi | Thiếu thì |
|---|---|
| Luồng nào cần đo? Ưu tiên theo cái gì? | Đo lung tung, không ai dùng kết quả |
| Số target thật (tenant/user/đơn vị)? Nguồn danh sách ở đâu? | Không dựng được `shared-data/` |
| Ngưỡng chấp nhận: p95 bao nhiêu ms, tỉ lệ lỗi bao nhiêu? | **Không chấm được đạt/không đạt** — chỉ ra được con số trần trụi |
| Môi trường là production hay staging? Được mutate không? | Không dám chạy gì |
| Có giới hạn queue / rate limit / quota không? | Đo ra số vô nghĩa vì bị chặn từ tầng khác |

> Ngưỡng là thứ hay bị bỏ sót nhất. Không có ngưỡng thì báo cáo chỉ nói được *"p95 = 4,2 s"* mà không
> nói được *"đạt hay không đạt"* — và người đọc sẽ tự đặt ngưỡng trong đầu họ, thường khác của bạn.

### Bước 2 — Capture luồng thật, tuyệt đối không đoán payload

**Không được suy đoán tên field, route, hay cơ chế đăng nhập.** Cách làm:

1. Mở DevTools (hoặc MCP Playwright) trên môi trường thật, thao tác tay đúng luồng cần đo.
2. Copy request thật: URL, method, **toàn bộ field của payload**, header antiforgery, content-type.
3. Ghi lại **ngày capture** vào comment đầu script.

Những chỗ Portal đã phải capture lại vì đoán sai:

- **Cơ chế login khác nhau giữa các dự án và cả giữa các môi trường.** Portal production dùng SSO qua
  `auth.qchub.vn`; `GET /Login` chỉ 302 về trang chủ, không có form nào cả. Bản đầu tiên đoán là form
  thường → sai hoàn toàn.
- **Route xoá không phải route chung của framework.** Đoán `/Admin/Contents/ContentItems/{id}/Remove`
  của OrchardCore → 404. Route thật là route riêng của module:
  `/Admin/EducationTrainingPortal/TinTuc/Delete/{id}`.
- **Tên header antiforgery.** Form dùng field `__RequestVerificationToken`, còn API dùng **header**
  `RequestVerificationToken` — hai chỗ khác nhau, capture mới biết.
- **Enum trạng thái.** Đoán `'Completed'`, thật ra là `'Done'`. Với `create-exam-ai.js` thì enum là
  số nguyên và **chưa giải mã được** → script phải dùng tín hiệu an toàn hơn (`errorMessage != null`
  = thất bại, `edTechExamId != null` = thành công) thay vì so enum.

**Chỗ nào chưa capture được thì ghi thẳng vào đầu file thành mục "CHƯA XÁC MINH", có đánh số.** Đây
là quy ước quan trọng nhất của bộ Portal — nó cho phép chạy lần đầu mà vẫn biết phải soi cái gì.

### Bước 3 — Dựng danh sách target trong `shared-data/`

Đổi `.xlsx` (khách gửi) thành `.json` phẳng để `SharedArray` đọc:

```json
[{ "key": "mnquocviet", "name": "Mầm non Quốc Việt", "baseUrl": "https://mnquocviet.langson.edu.vn" }]
```

Kèm một `<tên>-README.md` ghi **những chỗ dữ liệu không sạch** — đây mới là phần có giá trị:

- Target nào có `baseUrl` **không suy được từ `key`** (Portal có 3/633, xác minh bằng curl).
- Target nào **hỏng sẵn** trước khi test (Portal có 5 tenant lỗi SSO, thất bại ở cả 3 lần chạy độc
  lập kể cả khi chỉ chạy 22 target → **không phải do quá tải**, mà là lỗi cấu hình sẵn có).
- Target nào cột dữ liệu mâu thuẫn nhưng vẫn dùng được, và vì sao giữ nguyên.

> Phân biệt được "hỏng sẵn" với "hỏng vì tải" **trước** khi chạy là thứ cứu báo cáo khỏi kết luận
> sai. Cách kiểm: chạy chính các target đó ở mức tải rất thấp (1–5 VU). Vẫn lỗi = hỏng sẵn.

Nhiều bộ danh sách khác nhau thì cho chọn bằng env var, kèm mặc định an toàn:
`TENANT_SET=pass|full`, `TENANTS_FILE=…`.

### Bước 4 — Viết script theo khung §4

Copy script Portal cùng kiểu, sửa phần nghiệp vụ, **giữ nguyên phần khung** (guard env, SharedArray,
limit, tag, threshold, hàm extract). Phần khung đã trả giá rồi, đừng viết lại.

### Bước 5 — Smoke `TENANT_LIMIT=1`

Đọc **từng dòng** log, xác nhận đủ 4 điều trước khi tăng:

1. Login thành công thật (URL cuối không còn ở trang login).
2. Lấy được antiforgery token.
3. Request nghiệp vụ trả đúng cái mong đợi — **kiểm cả `Location` header / body**, không chỉ status.
4. Object tạo ra **thật sự tồn tại** khi mở bằng browser, và mang đúng tiền tố nhận dạng.

Chỉ khi cả 4 đều đạt mới lên `5` → `50` → full.

### Bước 6 — Chạy full, ghi log ra file ngay

```powershell
$ts = Get-Date -Format 'yyyyMMdd-HHmmss'
& "C:\Program Files\k6\k6.exe" run -e QC_USER=$env:QC_USER -e QC_PASS=$env:QC_PASS `
  tao-tin-tuc/script/create-news.js *> "tao-tin-tuc/results/run-full-$ts.log"
```

Quy ước tên: `<việc>-<quy-mô>-<yyyyMMdd-HHmmss>.log` — ví dụ `run-300ccu-20260807-103101.log`,
`cleanup-all-lo3-20260807-141026.log`. Nhìn tên là biết chạy gì, bao nhiêu, lúc nào.

> PowerShell `*>` ghi ra UTF-16 và bọc stderr của k6 thành `NativeCommandError` — log vẫn đọc được
> nhưng lộn xộn. Muốn log sạch thì dùng `--console-output=<file>` của k6, hoặc chạy qua Bash.

**Chia lô khi số target lớn.** Portal phải chia 633 target thành 7 lô vì đẩy 300 login đồng thời làm
identity server trả 502 (§6 sự cố #2). Chia lô bằng `TENANT_LIMIT` + `TENANT_KEYS`.

### Bước 7 — Cleanup rồi mới báo cáo

Chạy script cleanup **riêng**, sau khi script tạo đã xong hẳn (luật cứng #4). Cleanup phải:

- Lọc theo tiền tố, lặp `GET danh sách → xoá phần tử đầu tiên` cho tới khi danh sách rỗng — **mỗi
  lần xoá lấy token mới** từ trang vừa tải, giống thao tác thật trên UI, tránh token stale.
- Có `MAX_ITEMS_PER_TARGET` chặn vòng lặp vô hạn.
- Có danh sách `skipIds` cho phần tử không xoá được (403) — nếu không, **một phần tử 403 nằm đầu
  danh sách sẽ chặn vĩnh viễn mọi phần tử phía sau**.
- Có `TENANT_KEYS=a,b,c` để dọn nốt vài target sót mà không phải login lại toàn bộ.

Rồi mới viết báo cáo theo §5.

---

## 4. Khung script — phần copy nguyên, không viết lại

```js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';

// ============================================================
// [Tên luồng] — [kiểu A/B/C/D]
// Nguồn capture: [DevTools/Playwright] trên [host], ngày [yyyy-MM-dd]
//
// !!! CẢNH BÁO MÔI TRƯỜNG !!! [production/staging] — [đã/chưa] được
// stakeholder đồng ý chạy full ngày [yyyy-MM-dd]
//
// CHƯA XÁC MINH — cần soi trong lần chạy đầu:
//   1) [điều chưa chắc, kèm cách phát hiện sớm]
// ============================================================

const USERNAME = __ENV.QC_USER;
const PASSWORD = __ENV.QC_PASS;
if (!USERNAME || !PASSWORD) {
  throw new Error('Thieu QC_USER / QC_PASS — chay: k6 run -e QC_USER=... -e QC_PASS=... <script>');
}

// Luật cứng #2 — luôn có đường smoke
const TENANT_LIMIT = __ENV.TENANT_LIMIT ? Number(__ENV.TENANT_LIMIT) : null;
const TENANT_KEYS = __ENV.TENANT_KEYS
  ? __ENV.TENANT_KEYS.split(',').map((s) => s.trim()).filter(Boolean)
  : null;

// SharedArray: nạp 1 lần, dùng chung mọi VU — bắt buộc khi có hàng trăm VU,
// nếu không mỗi VU giữ 1 bản sao và ăn hết RAM
const TENANTS = new SharedArray('tenants', function () {
  const data = JSON.parse(open('../../shared-data/tenants.json'));
  if (TENANT_KEYS) {
    const missing = TENANT_KEYS.filter((k) => !data.some((t) => t.key === k));
    if (missing.length) throw new Error(`TENANT_KEYS khong ton tai: ${missing.join(',')}`);
    return data.filter((t) => TENANT_KEYS.indexOf(t.key) >= 0);
  }
  return TENANT_LIMIT ? data.slice(0, TENANT_LIMIT) : data;
});

export const options = {
  scenarios: {
    all_tenants_at_once: {
      executor: 'per-vu-iterations',
      exec: 'mainFlow',
      vus: TENANTS.length,          // 1 VU = 1 target
      iterations: Number(__ENV.ITERATIONS || 1),
      maxDuration: __ENV.MAX_DURATION || '15m',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    'http_req_duration{name:SaveItem}': ['p(95)<3000'],  // ngưỡng từ Bước 1
    'http_req_duration{name:Login}': ['p(95)<2000'],
  },
};

// Guard falsy TRƯỚC .match() — request thất bại hoàn toàn (timeout, connection
// refused) khiến res.body là undefined chứ không phải chuỗi rỗng; không guard
// thì VU crash bằng TypeError thay vì log lỗi gọn gàng (§6 sự cố #3)
function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

function extractInputValue(html, name) {
  if (!html) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = html.match(new RegExp(`name="${escaped}"[^>]*?value="([^"]*)"`));
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function extractFormAction(html) {
  if (!html) return null;
  const m = html.match(/<form[^>]*action="([^"]+)"/);
  return m ? m[1] : null;
}

export function mainFlow() {
  // per-vu-iterations giữ __VU cố định qua mọi iteration -> 1 VU luôn map về
  // đúng 1 target trong suốt đợt chạy
  const tenant = TENANTS[(__VU - 1) % TENANTS.length];

  if (!doLogin(tenant)) return;   // không login được thì bỏ iteration, tránh spam request rác

  // ... nghiệp vụ, MỌI request đều có tags: { name: '<Bước>', tenant: tenant.key }
  // name  -> tách threshold theo từng bước
  // tenant-> truy ngược target nào lỗi trong hàng trăm target

  sleep(1);
}
```

### Bốn quy ước nhỏ nhưng quan trọng

- **`tags: { name, tenant }` trên *mọi* request.** Không có `name` thì không đặt threshold riêng cho
  bước nào được; không có `tenant` thì 633 target lỗi trông giống hệt nhau trong báo cáo.
- **`redirects: 0` ở request cần đo.** Không đi theo redirect sang trang tiếp theo — chỉ đo bản thân
  request đó, và đọc được `Location` để phân biệt thành công thật với 403 trá hình.
- **Timeout dài hơn bình thường nhiều** khi chạy đông. Bộ giá trị đang dùng cho `tao-tin-tuc`
  (chốt 2026-08-10): `240s` cho GET SSO SignIn, `240s` cho POST Account/Login, `180s` cho POST
  signin-oidc callback, `60s` cho GET trang Create và `60s` cho POST Save. Ở 300 VU đồng thời,
  timeout 15s cắt nhầm request thành công thành lỗi và làm hỏng số đo. Ba bước SSO cần rộng tay
  nhất vì cùng dồn vào `auth.qchub.vn` — xem §6 sự cố #2.
- **Nâng timeout thì phải nâng `maxDuration` theo.** Worst-case một iteration của `tao-tin-tuc` giờ
  là 240+240+180+60+60 ≈ 13 phút, nên `maxDuration` mặc định đã đổi từ `15m` sang `30m`; để `15m`
  thì VU chậm nhất bị cắt giữa chừng và số đo hỏng đúng ở nhóm đáng quan tâm nhất.
- **Thiếu dữ liệu cấu hình thì target đó tự bỏ qua, không `throw`.** Portal có `TKB_CONFIG_ID` mà dev
  chưa migrate xong: script cảnh báo *"x/y target sẵn sàng"* rồi chạy phần sẵn sàng, thay vì chết cả
  đợt. Khi dev báo xong chỉ cần chạy lại với env var mới, không sửa script.

### Bổ sung cho kiểu C (job bất đồng bộ)

```js
import { Trend } from 'k6/metrics';

const TERMINAL_STATUSES = ['Done', 'Failed', 'Cancelled', 'TimedOut'];
const jobDuration   = new Trend('job_duration_seconds', true);
const jobWaitQueue  = new Trend('job_queue_wait_seconds', true);

// Thời gian chờ hàng đợi THẬT = startedAt - queuedAt (timestamp server trả về),
// chính xác hơn hẳn suy từ queueNumber — queueNumber chỉ là vị trí xếp hàng,
// không phải thời gian.
function computeQueueWaitSeconds(d) {
  if (!d || !d.queuedAt || !d.startedAt) return null;
  const q = Date.parse(d.queuedAt), s = Date.parse(d.startedAt);
  return isNaN(q) || isNaN(s) ? null : (s - q) / 1000;
}

function pollJobStatus(tenant, jobId) {
  let consecutiveFailures = 0;
  const MAX_CONSECUTIVE_FAILURES = 5;   // lỗi mạng thoáng qua không được làm hỏng cả lần poll dài
  let waited = 0, lastData = null;

  while (waited < JOB_TIME_LIMIT_SECONDS + 60) {
    const res = http.get(statusUrl, { tags: { name: 'JobStatus', tenant: tenant.key }, timeout: '10s' });
    if (res.status !== 200) {
      if (++consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        return { data: lastData, gaveUpReason: 'network' };   // luật cứng #7
      }
      sleep(POLL_INTERVAL); waited += POLL_INTERVAL; continue;
    }
    consecutiveFailures = 0;
    lastData = res.json();
    if (TERMINAL_STATUSES.includes(lastData.status)) return { data: lastData, gaveUpReason: null };
    sleep(POLL_INTERVAL); waited += POLL_INTERVAL;
  }
  return { data: lastData, gaveUpReason: 'timeout' };   // KHÔNG kết luận job thất bại
}
```

Kiểu C nên có thêm **kịch bản kiểm hàng đợi** bật bằng cờ (`ENABLE_QUEUE_TEST=true`): một target gửi
N job liên tiếp, poll song song, đo `maxConcurrentProcessing`. Nếu hệ thống hứa *"mỗi tenant chỉ xử
lý 1 job tại 1 thời điểm"* thì đây là phép kiểm trực tiếp lời hứa đó — và phải cho tắt scenario
thường (`DISABLE_TENANT_SCENARIOS=true`) để job thứ N+1 không làm nhiễu.

---

## 5. Đọc kết quả và viết báo cáo

### Ba nhóm số phải tách bạch

| Nhóm | Chỉ số | Ý nghĩa |
|---|---|---|
| **Hệ thống chậm** | `http_req_duration` p95/p99 theo từng `name` | Đối chiếu ngưỡng Bước 1 |
| **Hệ thống lỗi** | `http_req_failed`, `checks` theo `tenant` | Lỗi thật của sản phẩm |
| **Script bỏ cuộc** | `gaveUpReason`, số target skip vì thiếu dữ liệu | **Không phải lỗi sản phẩm** |

Trộn ba nhóm này là cách nhanh nhất để báo cáo mất uy tín.

### Bốn nguyên nhân lỗi phải phân biệt trước khi kết luận

1. **Target hỏng sẵn** — đã biết từ Bước 3, loại khỏi tử số.
2. **Thiếu dữ liệu cấu hình** — target tự skip, ghi riêng, không tính là fail.
3. **Hạ tầng dùng chung sập** — ví dụ identity server 502 khi 300 login đồng thời. Đây **là** phát
   hiện hiệu năng, và thường là phát hiện giá trị nhất, nhưng phải nói rõ *nó gãy ở tầng nào*.
4. **Lỗi nghiệp vụ thật** — cái còn lại.

### Gom pattern (README.md §Bước 5)

633 target cùng lỗi một kiểu thì viết **một** mục nêu nguyên nhân gốc, không viết 633 mục. Dev cần
một nguyên nhân để sửa, không cần 633 vé.

### Báo cáo tối thiểu

```markdown
## Load test — <luồng> — <ngày>
- Phạm vi: <N> target, <kiểu A/B/C/D>, môi trường <prod/stag>
- Cấu hình: <executor>, <VU>, <iterations>, lệnh chạy đầy đủ (che credential)
- Ngưỡng: p95 <X>ms / lỗi <Y>%   → ĐẠT / KHÔNG ĐẠT
- Kết quả: p95=… p99=… tỉ lệ lỗi=…
- Phân rã lỗi: hỏng sẵn <a> · thiếu dữ liệu <b> · hạ tầng chung <c> · nghiệp vụ <d>
- Điểm gãy: <tải bao nhiêu thì bắt đầu hỏng, gãy ở tầng nào>
- Dữ liệu đã tạo / đã dọn: <số tạo> / <số dọn> / <số còn sót + lý do>
- Log: results/<tên file>
- Chưa đo được: <và vì sao>
```

Mục **"Chưa đo được"** là bắt buộc — README.md §Bước 6 gọi đây là thứ bảo vệ bạn khi có tranh cãi
*"sao cái này không test"*.

---

## 6. Bài học đã trả giá

Sáu sự cố thật, đều có ngày và dấu vết trong `Portal/perf/`.

**#1 — 302 không có nghĩa là thành công. (2026-08-07)**
`cleanup-news.js` bản đầu chỉ kiểm `status === 302`. Khi tài khoản không có quyền xoá vĩnh viễn, server
**cũng** trả 302 nhưng `Location` trỏ về `/Error/403`. Vòng lặp `GET danh sách → xoá` do đó thấy lại
đúng bài đó, xoá lại, mãi mãi — **một bài viết bị "xoá" 1000 lần trên một tenant, sinh ~16.000 request
rác vào production.** Sửa: đọc `Location`, và giữ `skipIds` để phần tử 403 không chặn phần tử phía sau.

**#2 — Điểm gãy nằm ở hạ tầng dùng chung, không ở tenant. (2026-08-07)**
300 login đồng thời làm `auth.qchub.vn` trả 502. Từng tenant hoàn toàn khoẻ. Phải chia 633 target
thành 7 lô. → Khi đo multi-tenant, **thành phần dùng chung (identity server, DB, object storage) mới
là thứ gãy trước**, không phải tenant. Thiết kế script phải chia lô được ngay từ đầu.

**#3 — `res.body` là `undefined` khi request chết hẳn. (2026-08-05)**
Chạy full 634 tenant, một số request timeout/connection-refused → `.match()` trên `undefined` làm VU
crash bằng `TypeError` thay vì log lỗi gọn. Sửa: guard falsy đầu mọi hàm `extract*`. Ở quy mô lớn,
**mọi giả định "chắc chắn có body" đều sai với một tỉ lệ nhỏ request** — và tỉ lệ nhỏ × 633 = nhiều.

**#4 — Cơ chế đăng nhập không giống cái bạn nghĩ. (2026-07-24 → 2026-08-05)**
Đoán form thường ở `/Login` → sai. Thật ra là OpenID Connect qua identity server trung tâm, 3–4 hop,
có bước HTML auto-submit (`response_mode=form_post`) mà **k6 không chạy JS nên phải tự parse hidden
field và POST lại**. Verify bằng curl cũng bị lừa một lần nữa: curl đọc cookie từ file chỉ gửi được
1/4 phần cookie đã chia chunk — **lỗi của công cụ verify, không phải lỗi luồng đăng nhập**. Bài học:
verify bằng đúng công cụ sẽ chạy thật.

**#5 — Cùng một sản phẩm, các module có thể nằm ở backend khác nhau. (2026-08-05)**
"Tạo đề thi bằng AI" hoá ra không thuộc Portal: nó là app riêng trên subdomain `{tenant}-etest…`, có
vòng OAuth2 + PKCE **thứ hai**, đổi token qua `sso-token-exchange` để lấy **access token thứ hai**, và
mọi API nghiệp vụ nằm trên **một host trung tâm dùng chung cho mọi tenant**. Chạy nhiều tenant ở đây
= dồn tải vào một backend + **tốn phí AI thật**. → Luôn kiểm host thật của request nghiệp vụ trước khi
tăng tải (§2, dấu hiệu kiểu D).

**#6 — Slug trong `client_id` khác slug trong subdomain. (2026-08-05)**
`ththcsquocviet` (subdomain) nhưng `ththcs_quocviet` (oidc tenant slug, có gạch dưới ngăn cấp học).
Suy từ `tenant.key` là sai. Phải **lấy động từ URL redirect thật**. → Quy tắc chung: giá trị nào xuất
hiện trong response thì lấy từ response, đừng tự dựng lại bằng string template.

---

## 7. Checklist

**Trước khi chạy**
- [ ] Ngưỡng chấp nhận đã có bằng số (Bước 1)
- [ ] Luồng đã capture thật, có ghi ngày; mục "CHƯA XÁC MINH" đã liệt kê
- [ ] Credential qua env var, không có trong file nào
- [ ] `TENANT_LIMIT` / `TENANT_KEYS` hoạt động
- [ ] Tiền tố nhận dạng đã đặt, script cleanup đã viết **và đã smoke thử**
- [ ] Production → có xác nhận stakeholder, ghi ngày vào comment
- [ ] Danh sách target đã lọc, `README.md` ghi rõ target hỏng sẵn

**Đang chạy**
- [ ] Smoke `TENANT_LIMIT=1` đạt đủ 4 điều (Bước 5) trước khi tăng
- [ ] Log ghi ra file ngay từ lần chạy đầu, đúng quy ước tên
- [ ] Số target lớn → chia lô
- [ ] Theo dõi `console.error` trong lúc chạy, không đợi tới cuối

**Sau khi chạy**
- [ ] Cleanup chạy **riêng**, đếm số tạo vs số dọn, số sót có lý do
- [ ] Kiểm bằng mắt trên UI: dữ liệu rác đã sạch chưa
- [ ] Báo cáo tách 3 nhóm số, phân rã 4 nguyên nhân lỗi, gom pattern
- [ ] Ghi mục "Chưa đo được"
- [ ] Phát hiện mới về hệ thống → cập nhật comment đầu script cho lần sau

---

## 8. Prompt để gửi cho agent

```text
Bạn là agent dựng bộ load test k6 cho dự án <TÊN DỰ ÁN>.

## INPUT
DU_AN:            <Lumina | MTTQ | ...>
LUONG_CAN_DO:     <mô tả luồng nghiệp vụ, vd "nộp phản ánh qua cổng công khai">
MOI_TRUONG:       <URL>   # ghi rõ production hay staging
DANH_SACH_TARGET: <đường dẫn .xlsx/.json, hoặc "chỉ 1 host">
TAI_KHOAN:        <biến môi trường, vd ${MTTQ_ADMIN_USER} / ${MTTQ_ADMIN_PASS}>
NGUONG:           p95 < <X>ms, tỉ lệ lỗi < <Y>%
DUOC_MUTATE:      <có | không>
THU_MUC_DICH:     <Dự án>/perf/<tên-luồng>/

## BẮT BUỘC
1. Đọc Portal/perf/PROMPT-load-test.md TRƯỚC KHI viết dòng code đầu tiên. Tuân thủ
   toàn bộ 7 luật cứng ở §1.
2. Phân loại luồng theo §2 (A/B/C/D) và NÓI RÕ đã chọn kiểu nào, vì sao, trước khi viết.
3. Copy script Portal cùng kiểu làm nền, giữ nguyên phần khung ở §4. Không viết lại từ đầu.
4. KHÔNG đoán payload/route/cơ chế login. Chưa capture được thì DỪNG, báo lại cần capture
   gì. Đã capture thì ghi ngày vào comment đầu script.
5. Mọi điều chưa chắc chắn → mục "CHƯA XÁC MINH" đánh số ở đầu script, kèm cách phát hiện sớm.
6. Viết ĐỦ 2 script: tạo và cleanup. Thiếu cleanup coi như chưa xong.
7. Không tự chạy full. Chỉ chuẩn bị lệnh smoke TENANT_LIMIT=1 và giải thích cần soi gì trong log.

## ĐẦU RA
- <THU_MUC_DICH>/script/<ten>.js         — script tạo tải
- <THU_MUC_DICH>/script/cleanup-<ten>.js — script dọn dữ liệu
- <Dự án>/perf/shared-data/*.json + README.md (nếu có nhiều target)
- Một đoạn tóm tắt: kiểu luồng đã chọn + lý do · các mục CHƯA XÁC MINH · lệnh smoke ·
  cần soi gì trong log · rủi ro với môi trường đích
```

---

## 9. Ghi chú khi áp sang Lumina và MTTQ

Hai dự án này khác Portal ở chỗ căn bản: **một host, không multi-tenant**. Nghĩa là kiểu B (1 VU =
1 tenant) không áp dụng — quay về ramp CCU trên cùng một host như kiểu A/C.

**Lumina** (`lumina-qctech.ddns.net`) — luồng đáng đo nhất là **upload → OCR → "Sẵn sàng"**, đúng
kiểu **C**: submit rồi poll tới trạng thái cuối. Copy `tao-tkb/script/create-tkb.js`.
- Dữ liệu đầu vào có sẵn: `Lumina/qa/ocr-testdata/out/` — 100 văn bản đủ 5 mức khó. **Kích thước và
  độ khó file ảnh hưởng trực tiếp thời gian xử lý**, nên phải đo tách theo nhóm (IMG/TBL/PRT/BLR/HWR)
  chứ không gộp một con số p95 duy nhất. Nhóm `08-nghintrang/` (file 1000 trang) là bài stress sẵn có.
- Có pipeline xử lý → **bắt buộc canary trước** (README.md §Bước 2): upload 1 file nhỏ nhất, chờ về
  "Sẵn sàng". Canary hỏng thì không chạy batch — Portal đã mất gần trọn một ngày công vì bỏ qua bước
  này khi pipeline chết hơn 24 giờ.

**MTTQ** (`ubmattran-caobang.ddns.net`) — **rủi ro cao nhất trong ba dự án**, cân nhắc kỹ trước khi đo:
- UAT chứa **dữ liệu thật của công dân**, và form công khai đẩy hồ sơ lên **cổng công khai thật**.
  Load test ở đây tạo hồ sơ rác hàng loạt trên hệ thống của cơ quan nhà nước.
- **CAPTCHA ảnh do backend sinh, đổi mỗi lần tải** — không giải được bằng máy, nên luồng gửi form
  công khai **không load test tự động được**. Chỉ đo được phần đọc (dashboard, tra cứu, danh sách) —
  tức kiểu **A**, và đó cũng là phần hợp lý nhất để đo.
- Nếu vẫn cần đo luồng ghi: dùng luồng admin `CreateManual` (không CAPTCHA), tiền tố `QA-AUTOTEST-`,
  ghi vào `results/caobang/cleanup-queue.json` như bộ Playwright đang làm, và **phải có xác nhận
  bằng văn bản của khách trước**.
- Cờ an toàn của bộ Playwright MTTQ (`MTTQ_ALLOW_CREATE`, `MTTQ_ALLOW_FLOOD`) nên áp dụng nguyên xi
  cho script k6 — mặc định tắt, phải bật tường minh mới chạy.

---

## 10. Bản đồ file tham chiếu

| File | Kiểu | Đọc để học cái gì |
|---|---|---|
| `xem-tin-tuc/script/read-news.js` | A | Bản ngắn nhất: `stages` ramp CCU, random URL, random sleep |
| `tao-tin-tuc/script/create-news.js` | B | Login SSO 3 bước · `per-vu-iterations` · payload multipart · threshold theo `name` |
| `tao-tin-tuc/script/cleanup-news.js` | — | Dọn theo tiền tố · `skipIds` cho 403 · `TENANT_KEYS` · `MAX_ITEMS_PER_TENANT` |
| `tao-tkb/script/create-tkb.js` | C | Poll job · `Trend` tuỳ biến · `gaveUpReason` · scenario/target · kiểm hàng đợi |
| `tao-de-thi-ai/script/create-exam-ai.js` | D | OAuth2+PKCE · token exchange 2 tầng · backend dùng chung · cảnh báo chi phí AI |
| `shared-data/tenants-pass-README.md` | — | Cách ghi chú dữ liệu target không sạch |
| `tao-tin-tuc/results/*.log` | — | Quy ước đặt tên log và chia lô |
