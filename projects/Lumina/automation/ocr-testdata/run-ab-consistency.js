'use strict';
/**
 * BƯỚC A/B — CÙNG DỮ LIỆU, HAI BỘ KHÁC TÊN, HỎI Y HỆT NHAU.
 *
 * Câu hỏi nghiệp vụ: nạp CÙNG MỘT tập tài liệu vào hai bộ dữ liệu độc lập, tạo hai trợ lý cấu
 * hình giống hệt nhau (chỉ khác tên), rồi hỏi CÙNG một bộ câu hỏi — hệ thống có cho ra cùng một
 * kết luận không?
 *
 *   Bộ A: QA-AUTOTEST-AB-A   ·  Trợ lý A: QA-AUTOTEST-AB-auto-A
 *   Bộ B: QA-AUTOTEST-AB-B   ·  Trợ lý B: QA-AUTOTEST-AB-auto-B
 *
 * ★ BƯỚC NÀY KHÁC GÌ CÁC CASE ĐÃ CÓ.
 *   BOT-021 hỏi lại cùng câu NHIỀU LẦN trên CÙNG một bot  → đo dao động của tầng sinh.
 *   BOT-017 dùng 2 bot CÙNG dataset nhưng KHÁC hướng dẫn  → đo ảnh hưởng của cấu hình.
 *   Bước này giữ nguyên mọi thứ và chỉ đổi ĐÚNG MỘT BIẾN: lần nạp dữ liệu. Nhờ vậy nó bắt được
 *   loại lỗi hai case kia mù hoàn toàn — lỗi phát sinh ngay từ khâu bóc tách/đánh chỉ mục, khiến
 *   hai bản sao của cùng một file trở thành hai nội dung khác nhau trong hệ thống.
 *
 * ★ TẦNG NÀO GÂY LỆCH — đó mới là thứ đưa cho dev dùng được.
 *   Script lấy CẢ chunk text của A và của B cho từng tài liệu (`--chunk-diff`, mặc định bật) rồi
 *   đối chiếu. Kết hợp với kết quả hỏi đáp sẽ tách được ba nguyên nhân:
 *     chunk A ≠ chunk B                          → lệch sinh ở TẦNG BÓC TÁCH / ĐÁNH CHỈ MỤC
 *     chunk giống nhau, câu trả lời lệch          → lệch sinh ở TẦNG TÌM ĐOẠN hoặc TẦNG SINH
 *     chunk giống, cùng trượt, nội dung như nhau  → không phải lỗi tái lập; là lỗi đọc dữ liệu
 *   Thiếu bước đối chiếu chunk thì báo cáo chỉ nói được "có lệch", không nói được lệch ở đâu.
 *
 * ★ MỖI CÂU HỎI = MỘT CUỘC TRÒ CHUYỆN MỚI (mặc định).
 *   Hỏi dồn nhiều câu trong một cuộc trò chuyện thì câu sau chịu ảnh hưởng ngữ cảnh của câu trước;
 *   A và B có thể trôi ngữ cảnh theo hai hướng khác nhau và ta sẽ đổ oan cho dữ liệu. Tách hội
 *   thoại là cách giữ cho biến duy nhất vẫn là "lần nạp dữ liệu". Dùng `--chung-hoi-thoai` để tắt
 *   (nhanh hơn nhưng kết luận yếu hơn — phải ghi rõ trong báo cáo nếu dùng).
 *
 * CÁCH CHẠY
 *   node ab-selftest.js                       # bắt buộc chạy trước — kiểm chứng công cụ chấm
 *   node run-ab-consistency.js --dry-run      # xem trước ngân hàng câu hỏi, KHÔNG đụng hệ thống
 *   node run-ab-consistency.js --probe        # dò selector UI (lần đầu chạy trên máy mới)
 *   node run-ab-consistency.js                # chạy thật
 *   node run-ab-consistency.js --per-doc=2 --only=in
 *
 * TẢI LÊN SERVER DÙNG CHUNG: mỗi câu hỏi là 2 lượt gọi AI thật. Mặc định 15 tài liệu × 3 câu × 2
 * trợ lý = 90 lượt. Xem `--dry-run` để biết con số chính xác TRƯỚC khi chạy.
 */
const fs = require('fs');
const path = require('path');
// playwright-core nạp TRỄ, ngay trước lúc thật sự mở browser. `--dry-run` sinh ra để xem trước
// ngân hàng câu hỏi mà không tốn gì cả — bắt nó phải cài xong browser mới chạy được là đi ngược
// lại đúng công dụng của nó.
const { pickDocs, buildQuestions } = require('./ab-questions');
const { soSanhCap, tongHop, VERDICT, loose } = require('./ab-score');
// Bộ kiểm toàn vẹn phép đo dùng chung cho mọi dự án — `E-01b` và `E-02`.
// Ở `shared/` chứ không copy vào từng dự án (`D-03`): bản sao sẽ trôi khỏi nhau, rồi hai dự án
// dùng hai danh sách chuỗi mẫu khác nhau mà tưởng là giống.
const { kiemVeSinh } = require('../../../../shared/measurement-integrity/ve-sinh');
const { dauVanTay, khoiMarkdown, dongLog, xacNhanDungHe } = require('../../../../shared/measurement-integrity/dau-van-tay');
const { levenshtein } = require('./verify');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const RESULT_DIR = path.resolve(ROOT, '..', '..', 'reports', 'ab-doi-chieu');
const BASE = require('./base-url').layBaseUrl();
const READY_MS = Number(process.env.AB_READY_TIMEOUT_MS || 240000);
const ANSWER_MS = Number(process.env.AB_ANSWER_TIMEOUT_MS || 120000);
const STABLE_MS = Number(process.env.AB_STABLE_MS || 3000); // câu trả lời đứng yên bao lâu thì coi là xong
const POLL_MS = 4000;

const BO = [
  { nhanh: 'A', dataset: 'QA-AUTOTEST-AB-A', assistant: 'QA-AUTOTEST-AB-auto-A' },
  { nhanh: 'B', dataset: 'QA-AUTOTEST-AB-B', assistant: 'QA-AUTOTEST-AB-auto-B' },
];

/**
 * Đường dẫn màn trò chuyện. KHÔNG phải `/chat` — đó là route của RAGFlow gốc, trên Lumina trả 404
 * (xác minh 2026-08-13, run 20260813-131118). Lumina bọc ngoài bằng portal đặt tên tiếng Việt.
 *
 * ĐÃ BỎ TIỀN TỐ `/portal` (xác minh 2026-08-17 trên https://lumina.qctechnology.vn, run
 * 20260817-174841). Domain cũ dùng `/portal/tro-chuyen`; domain mới trả 404 cho mọi đường có
 * `/portal`, route thật lấy từ chính thẻ <a> của thanh bên: /tro-chuyen, /cong-viec,
 * /huong-dan-su-dung. Lưu ý `/tin-nhan` là màn TIN NHẮN giữa người dùng, KHÔNG phải chat AI —
 * nó vẫn trả 200 nên rất dễ nhầm là route đúng rồi dò selector trên trang sai.
 */
const ROUTE_CHAT = process.env.LUMINA_ROUTE_CHAT || '/tro-chuyen';

// ---------------------------------------------------------------------------
// SELECTOR — ĐÃ DÒ TRÊN UI THẬT 2026-08-13 (run 20260813-131341)
// ---------------------------------------------------------------------------
/**
 * Nguồn: `src/pages/portal/chats/chat-composer.tsx` + `message-list.tsx` (đọc từ dump DOM của
 * `--probe`). Vẫn giữ dạng DANH SÁCH ỨNG VIÊN: cái đầu là cái đã xác nhận, phía sau là dự phòng.
 * Không cái nào bắt được thì DỪNG và báo BLOCKED — tuyệt đối không đoán bừa rồi ghi kết quả, vì một
 * selector bắt nhầm phần tử sẽ tạo ra "câu trả lời rỗng" cho cả A lẫn B và đẻ ra kết luận sai hoàn toàn.
 *
 * ĐÃ GỠ `[class*="message"]` khỏi `chatMessages`. Nó khớp luôn icon `lucide-message-circle` /
 * `lucide-bot-message-square`; `docTraLoiCuoi` lấy phần tử CUỐI nên sẽ đọc innerText của một cái
 * icon SVG = chuỗi rỗng. Hậu quả: A và B cùng "rỗng" → chấm ra GIỐNG HỆT NHAU → báo cáo PASS trong
 * khi thực tế chưa đọc được câu trả lời nào. Đúng cái bẫy đoạn chú thích trên cảnh báo.
 *
 * Class thật của khối tin nhắn là CSS-module có băm (`_messageBodyAssistant_t0vxg_22`); phần băm
 * `t0vxg` đổi theo mỗi lần build nên phải khớp theo chuỗi con, không ghi cứng cả tên.
 *
 * Chạy `--probe` để dò lại, kết quả ghi ra `selectors.lumina.json` (đã nằm trong .gitignore theo
 * mẫu `selectors.*.json`); lần sau script tự nạp file đó và dùng selector thật.
 */
const SEL_MAC_DINH = {
  chatNew: ['button:has-text("Hội thoại mới")', 'button:has-text("Cuộc trò chuyện mới")', 'button:has-text("Trò chuyện mới")', 'button:has-text("New chat")'],
  chatInput: ['textarea[placeholder*="âu hỏi"]', 'textarea[placeholder*="hập"]', 'div[contenteditable="true"]', 'textarea'],
  chatSend: ['button[aria-label="Gửi"]', 'button[title="Gửi"]', 'button[type="submit"]'],
  chatMessages: ['[class*="messageBodyAssistant"]', '[class*="messageBubble"]', '[class*="messageItem"]'],
};

function napSelector() {
  const f = path.join(ROOT, 'selectors.lumina.json');
  if (!fs.existsSync(f)) return { sel: SEL_MAC_DINH, daXacNhan: false };
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const sel = {};
  for (const k of Object.keys(SEL_MAC_DINH)) {
    const v = j[k];
    sel[k] = v ? (Array.isArray(v) ? v : [v]) : SEL_MAC_DINH[k];
  }
  return { sel, daXacNhan: true, doDdate: j.doNgay || null };
}

async function timDuoc(page, ungVien) {
  for (const s of ungVien) {
    const loc = page.locator(s).first();
    if ((await loc.count()) > 0 && (await loc.isVisible().catch(() => false))) return { loc, selector: s };
  }
  return null;
}

/**
 * Bản có chờ. Sau khi bấm "Hội thoại mới" thì khung soạn bị gỡ ra dựng lại, nên kiểm ĐÚNG MỘT PHÁT
 * là ăn may theo tốc độ máy: run 20260813-150542 qua được câu 1–2 rồi chết ở câu 3 với
 * `BLOCKED_SELECTOR` dù selector không hề sai. Chờ có nhịp thì hết cảnh đó, mà vẫn giữ nguyên luật
 * "hết giờ vẫn không thấy thì BLOCKED chứ không đoán".
 */
async function timDuocCho(page, ungVien, timeoutMs = 15000) {
  const het = Date.now() + timeoutMs;
  for (;;) {
    const hit = await timDuoc(page, ungVien);
    if (hit) return hit;
    if (Date.now() >= het) return null;
    await page.waitForTimeout(500);
  }
}

/**
 * Che email thật trước khi ghi bất kỳ thứ gì ra `results/`. Dump DOM luôn kéo theo email tài khoản
 * đang đăng nhập (nó nằm ngay trên thanh tài khoản), mà `results/` thì được commit — AGENTS.md cấm
 * ghi email thật / dữ liệu cá nhân vào file kết quả.
 */
function chePII(s) {
  return String(s).replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '<email-da-che>');
}

// ---------------------------------------------------------------------------
// Tiện ích chung (giữ đồng bộ với run-ocr-batch-compare.js)
// ---------------------------------------------------------------------------
function parseArgs() {
  const get = (ten, md) => {
    const a = process.argv.find((x) => x.startsWith(`--${ten}=`));
    return a ? a.split('=')[1] : md;
  };
  return {
    dryRun: process.argv.includes('--dry-run'),
    probe: process.argv.includes('--probe'),
    headless: process.argv.includes('--headless'),
    chungHoiThoai: process.argv.includes('--chung-hoi-thoai'),
    chunkDiff: !process.argv.includes('--khong-chunk-diff'),
    perDoc: Number(get('per-doc', 3)),
    // Bao nhiêu suất trong `per-doc` dành cho câu SUY LUẬN (tính toán / xếp hạng / đếm / phân tích
    // / mở). Chỉ dựng được trên tài liệu CÓ BẢNG; tài liệu không bảng tự trả suất về cho câu tra cứu.
    suyLuan: Number(get('suy-luan', 2)),
    perGroup: Number(get('per-group', 5)),
    /**
     * Tách KHO khỏi PHẠM VI HỎI — hai thứ này không việc gì phải bằng nhau.
     * Nạp cả kho vào rồi chỉ hỏi tài liệu khó là phép đo mạnh hơn hẳn: kho càng lớn thì tầng tìm
     * đoạn càng phải chọn giữa nhiều ứng viên gần giống nhau, tức là chỗ A và B dễ trôi khác hướng
     * nhất. Mà số lượt gọi AI thì chỉ phụ thuộc số CÂU HỎI, không phụ thuộc số tài liệu — nên mở
     * rộng kho gần như miễn phí về mặt tải AI (chỉ tốn upload + bóc tách một lần).
     */
    doKhoTu: Number(get('do-kho-tu', 0)),
    pick: get('pick', 'spread'),
    onlySlugs: get('only', null) ? get('only', null).split(',').map((s) => s.trim()).filter(Boolean) : null,
  };
}

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {}, admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^user\s*:?\s*$/i.test(line)) { section = 'user'; continue; }
    if (/^admin\s*:?\s*$/i.test(line)) { section = 'admin'; continue; }
    const m = line.match(/^(email|passw+ord|password)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    if (!section) section = 'user';
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email') acc[section].email = val;
    else acc[section].password = val;
  }
  if (!acc.user.email || !acc.user.password) throw new Error('account.md thiếu User');
  return acc;
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

const pct = (n) => (n * 100).toFixed(2).replace('.', ',') + '%';

function mimeFor(f) {
  const e = path.extname(f).toLowerCase();
  if (e === '.pdf') return 'application/pdf';
  if (e === '.png') return 'image/png';
  if (e === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (e === '.xlsx') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return 'image/jpeg';
}

/**
 * Timeout mặc định của Playwright là 30 giây, quá ngắn cho server này lúc đông.
 * Đo 2026-08-14 khi hệ thống đang tải: `GET /chats` mất 48,9 giây, `GET /datasets` 16,2 giây,
 * đăng nhập 17,4 giây. Với 30 giây thì lượt chạy chết ngay ở request đầu tiên và trông hệt như
 * lỗi code, trong khi thật ra chỉ là server chậm.
 *
 * Thử lại có giãn cách (2s → 6s), tối đa 3 lượt. Giãn cách chứ không dồn dập: đang chậm mà nện
 * tiếp là góp phần làm nó chậm thêm.
 */
const API_TIMEOUT_MS = Number(process.env.AB_API_TIMEOUT_MS || 90000);

async function thuLai(ten, fn) {
  let cuoi;
  for (let i = 0; i < 3; i++) {
    try {
      return await fn();
    } catch (e) {
      cuoi = e;
      const cho = 2000 * (i + 1) * (i + 1);
      console.log(`[A/B] ${ten} lỗi (lượt ${i + 1}/3): ${String(e.message).split('\n')[0].slice(0, 80)} — chờ ${cho}ms rồi thử lại`);
      await new Promise((r) => setTimeout(r, cho));
    }
  }
  throw cuoi;
}

function withAuth(request, token) {
  const headers = token ? (token.length > 40 ? { Authorization: token } : { Authorization: `Bearer ${token}` }) : {};
  const opt = (o = {}) => ({ timeout: API_TIMEOUT_MS, ...o, headers: { ...headers, ...(o.headers || {}) } });
  return {
    headers,
    get: (url) => thuLai(`GET ${url.replace(BASE, '')}`, () => request.get(url, opt())),
    post: (url, o = {}) => thuLai(`POST ${url.replace(BASE, '')}`, () => request.post(url, opt(o))),
    put: (url, o = {}) => thuLai(`PUT ${url.replace(BASE, '')}`, () => request.put(url, opt(o))),
  };
}

// ---------------------------------------------------------------------------
// API bộ dữ liệu (dùng lại đúng đường đã xác nhận trong PROMPT-ocr-cao-anh.md)
// ---------------------------------------------------------------------------
async function login(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(800);
  await page.locator('input[type="email"], input[type="text"], input:not([type])').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  const submit = page.getByRole('button', { name: /đăng nhập|login/i });
  if ((await submit.count()) > 0) await submit.first().click();
  else await page.locator('button[type="submit"]').first().click();

  /**
   * Chờ CÓ NHỊP cho tới khi rời khỏi /login VÀ có token, thay vì ngủ cứng 2500ms rồi phán.
   * Chờ cứng là đánh cược vào tốc độ server tại đúng khoảnh khắc đó: run 20260814-095139 chết ở
   * "Đăng nhập thất bại" ngay sau khi vừa dọn xong kho, trong khi cùng tài khoản đó script chẩn
   * đoán đăng nhập được bình thường — khác nhau đúng ở chỗ script kia có vòng chờ.
   */
  const han = Date.now() + 30000;
  let token = null;
  while (Date.now() < han) {
    await page.waitForTimeout(500);
    token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token')).catch(() => null);
    if (token && !/login/i.test(page.url())) return;
  }
  throw new Error(`Đăng nhập thất bại sau 30s — URL hiện tại: ${page.url()}, có token: ${!!token}`);
}

/**
 * Hai endpoint trả hai hình dạng khác nhau, phải đỡ cả hai:
 *   /api/v1/datasets → { data: [ ... ] }
 *   /api/v1/chats    → { data: { chats: [ ... ] } }   ← bọc thêm một lớp
 *
 * Bản cũ chỉ nhận `Array.isArray(body.data)` nên với /chats luôn đọc ra mảng rỗng. Hệ quả:
 * `findOrCreateAssistant` không bao giờ THẤY trợ lý đã có, đi tạo lại thì server trả
 * `code 102 Duplicated chat name`, rồi nhánh "tìm lại sau khi tạo" cũng rỗng nốt → báo
 * "Không tạo được trợ lý qua API" dù trợ lý vẫn nằm sờ sờ trên hệ thống. Khi đó `assistantId`
 * = null, script điều hướng về màn DANH SÁCH thay vì vào trong trợ lý, và chết ở
 * `BLOCKED_SELECTOR: không tìm thấy ô nhập câu hỏi` — một lỗi trông như hỏng selector nhưng gốc
 * nằm ở đây (xác minh 2026-08-13 run 20260813-145515).
 */
async function listPaged(api, url) {
  const all = [];
  for (let p = 1; p <= 30; p++) {
    const res = await api.get(`${url}?page=${p}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const d = body?.data;
    const chunk = Array.isArray(d) ? d : Array.isArray(d?.chats) ? d.chats : Array.isArray(d?.items) ? d.items : [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function findOrCreateDataset(api, name) {
  const hit = (await listPaged(api, `${BASE}/api/v1/datasets`)).find((d) => d.name === name);
  if (hit) return { id: hit.id, created: false, name };
  const res = await api.post(`${BASE}/api/v1/datasets`, { data: { name, scope: 'personal' } });
  const body = await res.json().catch(() => ({}));
  const id = body?.data?.id || body?.id;
  if (!id) throw new Error(`Tạo bộ dữ liệu ${name} thất bại: ${JSON.stringify(body).slice(0, 300)}`);
  return { id, created: true, name };
}

async function findOrCreateAssistant(api, name, datasetId) {
  const hit = (await listPaged(api, `${BASE}/api/v1/chats`)).find((c) => c.name === name);
  if (hit) return { id: hit.id, created: false, name };
  const payloads = [
    { name, dataset_ids: [datasetId] },
    { name, datasets: [datasetId] },
    { name, kb_ids: [datasetId] },
    { name },
  ];
  for (const data of payloads) {
    const res = await api.post(`${BASE}/api/v1/chats`, { data });
    const body = await res.json().catch(() => ({}));
    const id = body?.data?.id || body?.id;
    if (res.status() === 200 && body?.code === 0 && id) {
      if (!data.dataset_ids && !data.datasets && !data.kb_ids) {
        await api.put(`${BASE}/api/v1/chats/${id}`, { data: { name, dataset_ids: [datasetId] } }).catch(() => {});
      }
      return { id, created: true, name, payload: data };
    }
  }
  const auto = (await listPaged(api, `${BASE}/api/v1/chats`)).find((c) => (c.name || '').includes(name));
  if (auto) return { id: auto.id, created: false, name: auto.name, note: 'thấy sau khi tạo' };
  return { id: null, created: false, name, warning: 'Không tạo được trợ lý qua API' };
}

/**
 * ★ PHẢI PHÂN TRANG. Không truyền tham số thì endpoint trả về ĐÚNG 30 tài liệu đầu, kèm `total`
 * cho biết thật ra có bao nhiêu (đo 2026-08-13: `total=125` mà chỉ trả 30). Một thiếu sót ở đây
 * đẻ ra ba triệu chứng trông chẳng liên quan gì đến nhau:
 *
 *   1. `waitDocsDone` không bao giờ thấy quá 30 tài liệu → báo "30/60 DONE" mãi mãi. Con số 30
 *      giống hệt nhau ở cả A lẫn B không phải trùng hợp, cũng KHÔNG phải bóc tách chậm — nó là
 *      trần của trang đầu.
 *   2. `uploadIfMissing` không thấy file đã có (nằm ngoài trang 1) nên tải lên lại; server không
 *      đè mà đặt tên mới → sinh ra `PRT-12(1).pdf`. Chạy vài lượt là kho phình từ 60 lên 125 tài
 *      liệu, trong đó 65 là bản trùng.
 *   3. Bước "chỉ ingest cái chưa xong" đọc nhầm là chưa cái nào xong, nên vẫn ingest đè cả kho.
 *
 * Triệu chứng 2 nguy hiểm nhất với chính bước A/B: kho bị nhân bản thì phép so "hai bộ giống hệt
 * nhau" không còn nghĩa gì, mà nhìn log thì mọi thứ vẫn chạy bình thường.
 */
async function listDocuments(api, datasetId) {
  const all = [];
  for (let p = 1; p <= 50; p++) {
    const res = await api.get(`${BASE}/api/v1/datasets/${datasetId}/documents?page=${p}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = body?.data?.docs || [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

/**
 * `daCo` là danh sách tài liệu đã lấy sẵn MỘT LẦN cho cả vòng lặp. Trước đây hàm này tự gọi
 * `listDocuments` cho từng file — với kho 60 file × 2 bộ và listing đã phân trang thì thành hàng
 * trăm request chỉ để hỏi đi hỏi lại cùng một câu.
 */
async function uploadIfMissing(api, datasetId, doc, daCo) {
  const docs = daCo || (await listDocuments(api, datasetId));
  const existing = docs.find((d) => d.name === doc.fileName || d.location === doc.fileName);
  if (existing) return { docId: existing.id, uploaded: false };
  const res = await api.post(`${BASE}/api/v1/datasets/${datasetId}/documents`, {
    multipart: { file: { name: doc.fileName, mimeType: mimeFor(doc.fileName), buffer: fs.readFileSync(doc.file) } },
  });
  const body = await res.json().catch(() => ({}));
  const docId = Array.isArray(body?.data) ? body.data[0]?.id : body?.data?.id;
  if (!docId) return { docId: null, uploaded: false, error: JSON.stringify(body).slice(0, 300) };
  return { docId, uploaded: true };
}

async function waitDocsDone(api, datasetId, docIds, timeoutMs) {
  const pending = new Set(docIds.map(String));
  const done = {};
  const t0 = Date.now();
  while (pending.size && Date.now() - t0 < timeoutMs) {
    const docs = await listDocuments(api, datasetId);
    for (const id of [...pending]) {
      const d = docs.find((x) => String(x.id) === id);
      if (!d) continue;
      const run = String(d.run || '').toUpperCase();
      if (run === 'DONE' || Number(d.progress) >= 1) { done[id] = { ok: true, doc: d }; pending.delete(id); }
      else if (run === 'FAIL') { done[id] = { ok: false, doc: d }; pending.delete(id); }
    }
    if (pending.size) await new Promise((r) => setTimeout(r, POLL_MS));
  }
  for (const id of pending) done[id] = { ok: false, timeout: true };
  return { done, waitedMs: Date.now() - t0 };
}

async function fetchChunks(api, datasetId, docId) {
  const urls = [
    `${BASE}/api/v1/datasets/${datasetId}/documents/${docId}/chunks?page=1&page_size=200`,
    `${BASE}/api/v1/datasets/${datasetId}/chunks?document_id=${docId}&page=1&page_size=200`,
  ];
  for (const url of urls) {
    const res = await api.get(url);
    const body = await res.json().catch(() => ({}));
    if (res.status() !== 200 || body?.code !== 0) continue;
    const chunks = body?.data?.chunks || (Array.isArray(body?.data) ? body.data : []);
    const text = chunks.map((c) => c.content_with_weight || c.content || c.text || '').filter(Boolean).join('\n');
    if (text.trim()) return { ok: true, text, chunkCount: chunks.length };
  }
  return { ok: false, text: '', chunkCount: 0 };
}

// ---------------------------------------------------------------------------
// Hỏi qua UI thật
// ---------------------------------------------------------------------------
/**
 * Chờ câu trả lời theo NGUYÊN TẮC ĐỨNG YÊN, không theo thời gian cố định. Câu trả lời hiện dần
 * theo kiểu streaming, nên "chờ 10 giây rồi đọc" sẽ cắt cụt câu dài và đọc thừa câu ngắn — cả hai
 * đều làm sai phép so A/B. Ở đây đọc lặp cho tới khi nội dung không đổi trong STABLE_MS.
 */
async function hoiQuaUI(page, sel, cauHoi, opts) {
  if (!opts.chungHoiThoai) {
    const nut = await timDuocCho(page, sel.chatNew, 8000);
    if (nut) { await nut.loc.click(); await page.waitForTimeout(1200); }
  }

  const o = await timDuocCho(page, sel.chatInput);
  if (!o) {
    // Chụp lại hiện trường thay vì chỉ ném lỗi — không có cái này thì lần sau lại ngồi đoán.
    const f = path.join(EVI, `BLOCKED-${Date.now()}.html`);
    fs.writeFileSync(f, chePII(await page.content()), 'utf8');
    await page.screenshot({ path: f.replace(/\.html$/, '.png'), fullPage: true }).catch(() => {});
    throw new Error(`BLOCKED_SELECTOR: không tìm thấy ô nhập câu hỏi sau 15s tại ${page.url()} — hiện trường: ${f}`);
  }

  const truoc = await demTinNhan(page, sel);
  await o.loc.click();
  await o.loc.fill('');
  await o.loc.type(cauHoi, { delay: 8 });

  /**
   * Nút Gửi bị VÔ HIỆU trong lúc hệ thống còn bận, và nó bật/tắt ngay giữa hai lệnh liên tiếp.
   *
   * Bản cũ hỏi `isEnabled()` một lần rồi mới `click()`. Giữa hai lệnh đó nút kịp tắt trở lại, mà
   * `click()` của Playwright lại tự chờ "visible, enabled and stable" tới 30 giây rồi NÉM LỖI —
   * lỗi này thoát khỏi vòng lặp câu hỏi và giết cả lượt chạy. Đã hạ gục hai lượt: 20260814-114902
   * (chết ở câu 1) và 20260817-190546 (chết ở câu 21/48, mất 28 câu đã trả tiền gọi AI).
   *
   * Sửa: chờ có nhịp cho tới khi nút bật, click với hạn NGẮN, và mọi đường thất bại đều rơi về
   * phím Enter thay vì ném lỗi. Nếu cả hai đường đều không gửi được thì vòng chờ bên dưới đọc ra
   * chuỗi rỗng → `laChuCho` bắt được → câu đó bị BỎ QUA chứ không bị chấm bừa. Hỏng một câu vẫn
   * hơn hỏng cả lượt chạy.
   */
  const nutGui = await timDuoc(page, sel.chatSend);
  let daGui = false;
  if (nutGui) {
    const hanGui = Date.now() + 30000;
    while (Date.now() < hanGui) {
      if (await nutGui.loc.isEnabled().catch(() => false)) break;
      await page.waitForTimeout(500);
    }
    daGui = await nutGui.loc
      .click({ timeout: 5000 })
      .then(() => true)
      .catch(() => false);
  }
  if (!daGui) await o.loc.press('Enter').catch(() => {});

  const t0 = Date.now();
  let truocDo = '';
  let onDinhTu = 0;
  while (Date.now() - t0 < ANSWER_MS) {
    await page.waitForTimeout(700);
    const txt = await docTraLoiCuoi(page, sel, truoc);
    // Chữ chờ KHÔNG được tính là đứng yên: nó vốn đứng yên sẵn.
    if (txt && !laChuCho(txt) && txt === truocDo) {
      if (!onDinhTu) onDinhTu = Date.now();
      if (Date.now() - onDinhTu >= STABLE_MS) return { text: txt, msDoi: Date.now() - t0 };
    } else {
      onDinhTu = 0;
      truocDo = txt;
    }
  }
  return { text: truocDo, msDoi: Date.now() - t0, quaHan: true, conDangCho: laChuCho(truocDo) };
}

/**
 * UI hiện chữ chờ ("Đang tìm kiếm") trong lúc gọi mô hình. Chữ đó ĐỨNG YÊN theo đúng nghĩa đen,
 * nên nguyên tắc "đứng yên STABLE_MS là xong" bắt nhầm nó làm câu trả lời hoàn chỉnh: run
 * 20260813-145856 chốt cả A lẫn B = "Đang tìm kiếm" sau 5,6 giây rồi chấm `CẢ HAI TRƯỢT —
 * GIỐNG NHAU`. Đọc lên thành "hệ thống ổn định nhưng trả lời sai", trong khi thật ra chưa đợi
 * xong câu trả lời nào — sai còn tệ hơn không có số liệu.
 */
/**
 * Bong bóng trả lời còn kèm khối "Gợi ý câu hỏi tiếp theo" do UI tự sinh. Khối đó KHÔNG phải câu
 * trả lời và A/B gần như luôn gợi ý khác nhau, nên để nguyên thì `rutSo` (ab-score.js) sẽ hút cả
 * con số nằm trong câu gợi ý và bật cờ `LỆCH SỐ` sai — đúng vào cái cờ mà AB-003 dựa vào để kết
 * luận "có phần câu trả lời không đến từ tài liệu". Cắt trước khi chấm; bản đầy đủ vẫn giữ trong
 * JSON thô để truy vết.
 */
const catBoGoiY = (s) => String(s || '').split(/\n\s*Gợi ý câu hỏi tiếp theo\s*\n/i)[0].trim();

/**
 * Ngoài chữ chờ, còn phải bắt THÔNG BÁO LỖI của hệ thống. "Đã có lỗi khi sinh câu trả lời. Vui
 * lòng thử lại." là chuỗi ĐỨNG YÊN và có nội dung, nên nó vượt qua mọi phép kiểm về độ ổn định và
 * bị đem đi chấm như một câu trả lời thật. Hai bên cùng lỗi thì ra `CẢ HAI TRƯỢT — GIỐNG NHAU`,
 * đọc lên thành "hệ thống ổn định nhưng đọc sai dữ liệu" — một kết luận về chất lượng RAG rút ra
 * từ chỗ hệ thống còn chưa sinh nổi câu trả lời (run 20260814-114902: cả 8 câu đầu đều như vậy,
 * và 8 câu đó ở lượt liền trước đều CẢ HAI ĐÚNG).
 */
const CHU_LOI = [/đã có lỗi khi sinh câu trả lời/i, /vui lòng thử lại/i, /^error/i, /^something went wrong/i];

/**
 * LỜI CHÀO MỞ ĐẦU của trợ lý ("prologue" trong cấu hình chat) cũng phải bị coi là CHƯA TRẢ LỜI.
 *
 * Mỗi câu hỏi mở một hội thoại mới, và hội thoại mới nào cũng hiện sẵn bong bóng chào
 * "Xin chào! Tôi là trợ lý của bạn, tôi có thể giúp gì cho bạn?". Chuỗi đó ĐỨNG YÊN, CÓ NỘI DUNG,
 * và không khớp `CHU_CHO` lẫn `CHU_LOI` — nên nó lọt qua toàn bộ hàng rào cũ và được chấm như một
 * câu trả lời thật. Hậu quả đo được ở run 20260817-175514: 27/96 lượt đọc ra lời chào (A 9, B 18),
 * đẩy báo cáo tới kết luận "FAIL — 16 câu LỆCH" trong khi phần lớn chỉ là một bên chưa kịp trả lời.
 * Đây đúng loại lỗi mà hai khối chú thích ngay trên đã cảnh báo, chỉ khác chuỗi bị bắt nhầm.
 */
const CHU_MO_DAU = [/^xin chào[!,.\s].{0,20}tôi là trợ lý/i, /^hi[!,.\s].{0,20}i'?m your assistant/i];

const CHU_CHO = [/^đang\s/i, /^thinking/i, /^searching/i, /^\.{1,3}$/];
const laChuCho = (s) => {
  const t = String(s || '').trim();
  return !t || CHU_CHO.some((r) => r.test(t)) || CHU_LOI.some((r) => r.test(t)) || CHU_MO_DAU.some((r) => r.test(t));
};

async function demTinNhan(page, sel) {
  for (const s of sel.chatMessages) {
    const n = await page.locator(s).count();
    if (n > 0) return { selector: s, n };
  }
  return { selector: null, n: 0 };
}

/**
 * Chỉ đọc bong bóng SINH RA SAU khi gửi câu hỏi — `truoc.n` là số bong bóng đếm được ngay trước
 * lúc gửi, nên câu trả lời thật bắt buộc phải nâng số đếm lên.
 *
 * Bản cũ nhận `truoc` nhưng chỉ dùng `truoc.selector` và bỏ qua `truoc.n`, tức luôn đọc bong bóng
 * CUỐI bất kể nó có mới hay không. Khi nút "Hội thoại mới" bấm chưa ăn (hoặc hội thoại mới chưa
 * kịp dựng), nó đọc lại nguyên câu trả lời của CÂU HỎI TRƯỚC và đem đi chấm cho câu hiện tại.
 * Dấu vết ở run 20260817-175514: TBL-15-Q2 và Q3 cùng độ dài 831 với nội dung y hệt, IMG-20-Q2/Q3
 * cùng 2108, TBL-13-Q1/Q2 cùng 961 — Q3 được chấm ĐÚNG bằng câu trả lời của Q2.
 */
async function docTraLoiCuoi(page, sel, truoc) {
  const s = truoc.selector || (await demTinNhan(page, sel)).selector;
  if (!s) return '';
  const loc = page.locator(s);
  const n = await loc.count();
  if (!n) return '';
  if (n <= (truoc.n || 0)) return ''; // chưa có bong bóng mới → coi như đang chờ, không đọc bản cũ
  return (await loc.nth(n - 1).innerText().catch(() => '')).trim();
}

// ---------------------------------------------------------------------------
// Bằng chứng
// ---------------------------------------------------------------------------
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function viewCompareHTML(c) {
  const mau = c.verdict === VERDICT.CA_HAI_DUNG ? '#1a7f37' : c.verdict === VERDICT.LECH ? '#b91c1c' : '#a16207';
  return `<!doctype html><meta charset="utf-8"><title>${esc(c.idCauHoi)}</title>
<body style="font-family:Segoe UI,Arial;margin:20px;max-width:1200px">
<h1 style="color:${mau}">${esc(c.idCauHoi)} — ${esc(c.verdict)}</h1>
<p><b>Câu hỏi:</b> ${esc(c.question)}</p>
<p><b>Đáp án ground truth (${esc(c.nhan)}):</b> <code>${esc(c.expected)}</code>
   · tài liệu <code>${esc(c.fileName)}</code> · độ khó ${c.difficulty}</p>
<p>A: ${c.hitA ? '✔ đúng' : '✘ trượt'} (${esc(c.lyDoA)}) · B: ${c.hitB ? '✔ đúng' : '✘ trượt'} (${esc(c.lyDoB)})
   · độ giống văn bản ${pct(c.doGiongVanBan)}${c.lechSo ? ' · <b style="color:#b91c1c">LỆCH SỐ</b>' : ''}</p>
${c.canhBao ? `<p style="color:#b91c1c"><b>Cảnh báo:</b> ${esc(c.canhBao)}</p>` : ''}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
  <div><h3>Trợ lý A</h3><pre style="white-space:pre-wrap;border:1px solid #ccc;padding:8px;max-height:460px;overflow:auto">${esc(c.ansA)}</pre>
    <div>số rút được: <code>${esc(c.soA.join(', ') || '(không có)')}</code></div></div>
  <div><h3>Trợ lý B</h3><pre style="white-space:pre-wrap;border:1px solid #ccc;padding:8px;max-height:460px;overflow:auto">${esc(c.ansB)}</pre>
    <div>số rút được: <code>${esc(c.soB.join(', ') || '(không có)')}</code></div></div>
</div></body>`;
}

// ---------------------------------------------------------------------------
// Chạy
// ---------------------------------------------------------------------------
async function main() {
  const opts = parseArgs();
  const runId = stamp();
  const docs = pickDocs({ perGroup: opts.perGroup, pick: opts.pick, onlySlugs: opts.onlySlugs });
  // Kho = `docs` (nạp hết). Phạm vi hỏi = `docsHoi` (lọc theo độ khó). Xem chú thích ở `doKhoTu`.
  const docsHoi = opts.doKhoTu > 0 ? docs.filter((d) => d.difficulty >= opts.doKhoTu) : docs;
  const questions = buildQuestions(docsHoi, opts.perDoc, opts.suyLuan);

  if (!docs.length) throw new Error('Không chọn được tài liệu nào — kiểm tra thư mục out/');
  if (!docsHoi.length) {
    throw new Error(
      `BLOCKED: không tài liệu nào đạt độ khó ≥ ${opts.doKhoTu} trong phạm vi đã chọn — ` +
        'không có gì để hỏi. Hạ --do-kho-tu hoặc mở rộng --only.'
    );
  }

  console.log(`[A/B] run ${runId} · ${BASE}`);
  console.log(`[A/B] Kho nạp vào mỗi bộ: ${docs.length} tài liệu (cách chọn: ${opts.pick})`);
  if (opts.doKhoTu > 0) {
    console.log(`[A/B] Chỉ HỎI tài liệu độ khó ≥ ${opts.doKhoTu}: ${docsHoi.length}/${docs.length} tài liệu`);
    for (const d of docsHoi) console.log(`   - ${d.fileName} · ${d.docType} · độ khó ${d.difficulty} · nhóm ${d.group}`);
  } else {
    for (const d of docs) console.log(`   - ${d.fileName} · ${d.docType} · độ khó ${d.difficulty} · nhóm ${d.group}`);
  }
  console.log(`[A/B] Câu hỏi: ${questions.length} → ${questions.length * 2} lượt gọi AI thật (A + B)`);
  console.log(`[A/B] Mỗi câu một hội thoại mới: ${opts.chungHoiThoai ? 'KHÔNG (--chung-hoi-thoai)' : 'CÓ'}`);

  if (opts.dryRun) {
    fs.mkdirSync(RESULT_DIR, { recursive: true });
    const f = path.join(RESULT_DIR, `NGAN-HANG-CAU-HOI-${runId}.md`);
    const lines = [
      '# Ngân hàng câu hỏi bước A/B (xem trước — chưa chạy)',
      '',
      `- Sinh lúc: ${new Date().toISOString()}`,
      `- Kho nạp vào mỗi bộ: ${docs.length} tài liệu · Phạm vi hỏi: ${docsHoi.length} tài liệu` +
        (opts.doKhoTu > 0 ? ` (lọc độ khó ≥ ${opts.doKhoTu})` : ''),
      `- Câu hỏi: ${questions.length} · Lượt gọi AI nếu chạy thật: ${questions.length * 2}`,
      `- Cách chọn tài liệu: \`${opts.pick}\` · ${opts.perGroup} file/nhóm · ${opts.perDoc} câu/tài liệu`,
      '',
      '| # | Tài liệu | Độ khó | Nhãn | Câu hỏi | Đáp án đúng | Cách chấm |',
      '|---|---|---|---|---|---|---|',
      ...questions.map((q, i) => `| ${i + 1} | \`${q.fileName}\` | ${q.difficulty} | ${q.nhan} | ${q.question} | \`${q.expected}\` | ${q.mode} |`),
    ];
    fs.writeFileSync(f, lines.join('\n'), 'utf8');
    console.log(`\n[A/B] DRY-RUN — không đụng tới hệ thống. Ngân hàng câu hỏi: ${f}`);
    return;
  }

  const accFile = ACCOUNT_MD;
  if (!fs.existsSync(accFile)) {
    throw new Error(
      'BLOCKED: không có account.md. Theo luật dự án, thiếu tài khoản thì BLOCKED chứ không đoán.\n' +
        `Tạo ${accFile} ở root dự án Lumina (file account.md đã nằm trong .gitignore).`
    );
  }
  const account = parseAccount(accFile);
  const { sel, daXacNhan } = napSelector();
  if (!daXacNhan && !opts.probe) {
    console.log('[A/B] ⚠ selectors.lumina.json chưa có — đang dùng selector ỨNG VIÊN chưa xác nhận.');
    console.log('[A/B]   Nếu script dừng vì BLOCKED_SELECTOR, chạy `node run-ab-consistency.js --probe`.');
  }

  fs.mkdirSync(RESULT_DIR, { recursive: true });
  const EVI = path.join(RESULT_DIR, `evidence-${runId}`);
  fs.mkdirSync(EVI, { recursive: true });

  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome', headless: opts.headless });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1500, height: 950 } });
  const page = await context.newPage();
  const report = { runId, base: BASE, startedAt: new Date().toISOString(), opts, docs: docs.map((d) => ({ id: d.id, fileName: d.fileName, difficulty: d.difficulty, group: d.group, docType: d.docType })), bo: [], chunkDiff: [], cap: [] };

  /**
   * `E-02` — dấu vân tay môi trường, in ra TRƯỚC khi tốn thời gian chạy.
   * Chạy nhầm hệ không làm script chết; nó cho ra một báo cáo hợp lý và sai. Dòng log này là chỗ
   * rẻ nhất để phát hiện, và cũng là thứ ba tuần sau còn dùng để cãi số liệu thuộc hệ nào.
   * Đặt `LUMINA_TARGET_DU_KIEN` thì script tự chặn khi bắn nhầm hệ.
   */
  report.vanTay = dauVanTay({ baseUrl: BASE, taiKhoan: account.user.email, runId });
  console.log(`[A/B] ${dongLog(report.vanTay)}`);
  xacNhanDungHe(BASE, process.env.LUMINA_TARGET_DU_KIEN);

  try {
    await login(page, account.user.email, account.user.password);
    const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    const api = withAuth(context.request, token);

    if (opts.probe) {
      /**
       * Dò PHẢI đi qua màn /chat.
       *
       * `login()` thả xuống trang chủ, mà trang chủ KHÔNG có ô nhập câu hỏi — ba khoá cần dò nhất
       * (`chatInput`, `chatSend`, `chatMessages`) chỉ tồn tại ở màn chat. Bản dò cũ chụp ngay sau
       * login nên về mặt cấu trúc không bao giờ thấy được thứ nó được giao đi tìm (xác minh
       * 2026-08-13, run 20260813-130847: 28 phần tử, toàn BUTTON, không một textarea nào), rồi
       * lần chạy thật sẽ chết ở `BLOCKED_SELECTOR: không tìm thấy ô nhập câu hỏi`.
       */
      const dumpTrang = (p) =>
        p.evaluate(() =>
          [...document.querySelectorAll('button,textarea,input,[contenteditable="true"],[data-testid]')]
            .slice(0, 400)
            .map((e) => ({ tag: e.tagName, testid: e.getAttribute('data-testid'), ph: e.getAttribute('placeholder'), cls: (e.className || '').toString().slice(0, 120), txt: (e.innerText || '').trim().slice(0, 60) }))
        );

      const trangs = [];
      for (const [ten, url] of [['trang-chu', null], ['tro-chuyen', `${BASE}${ROUTE_CHAT}`]]) {
        if (url) {
          await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await page.waitForTimeout(2500);
        }
        fs.writeFileSync(path.join(RESULT_DIR, `PROBE-${runId}-${ten}.html`), chePII(await page.content()), 'utf8');
        const els = (await dumpTrang(page)).map((e) => ({ ...e, txt: chePII(e.txt) }));
        trangs.push({ ten, url: page.url(), soPhanTu: els.length, els });
        console.log(`[A/B] PROBE ${ten}: ${els.length} phần tử (${els.filter((e) => e.tag === 'TEXTAREA' || e.tag === 'INPUT').length} ô nhập) — ${page.url()}`);
      }

      /**
       * `/tro-chuyen` mới là màn DANH SÁCH trợ lý (nút "Tạo trợ lý AI", ô "Tìm trợ lý AI
       * theo tên...", bộ lọc chủ sở hữu). Ô nhập câu hỏi nằm bên trong một trợ lý ĐÃ MỞ, nên phải
       * bấm vào thẻ trợ lý rồi mới dò tiếp — dừng ở màn danh sách là dò thiếu y như dừng ở trang chủ.
       */
      // Phải lọc theo tên trợ lý: `.portal-heading` cũng là class của tiêu đề thẻ trên trang chủ và
      // thanh bên, bấm nhầm cái đầu tiên thì bị đá ngược về trang chủ (đã dính 2026-08-13 run …131309).
      const the = page.locator('.portal-heading', { hasText: 'QA-AUTOTEST' }).first();
      if ((await the.count()) > 0) {
        await the.click();
        await page.waitForTimeout(3000);
        fs.writeFileSync(path.join(RESULT_DIR, `PROBE-${runId}-tro-ly-mo.html`), chePII(await page.content()), 'utf8');
        const els = (await dumpTrang(page)).map((e) => ({ ...e, txt: chePII(e.txt) }));
        trangs.push({ ten: 'tro-ly-mo', url: page.url(), soPhanTu: els.length, els });
        console.log(`[A/B] PROBE tro-ly-mo: ${els.length} phần tử (${els.filter((e) => e.tag === 'TEXTAREA' || e.tag === 'INPUT').length} ô nhập) — ${page.url()}`);
      } else {
        console.log('[A/B] PROBE tro-ly-mo: KHÔNG bấm được thẻ trợ lý nào (.portal-heading rỗng)');
      }

      // Ứng viên nào thật sự bắt được trên màn chat — chỉ GỢI Ý, người xác nhận.
      const banNhap = {};
      for (const [khoa, ungVien] of Object.entries(SEL_MAC_DINH)) {
        const hit = await timDuoc(page, ungVien);
        banNhap[khoa] = hit ? hit.selector : null;
        console.log(`[A/B]   ${khoa.padEnd(13)} ${hit ? '✓ ' + hit.selector : '✗ không ứng viên nào bắt được'}`);
      }

      fs.writeFileSync(path.join(RESULT_DIR, `PROBE-${runId}.json`), JSON.stringify({ runId, base: BASE, trangs }, null, 2), 'utf8');
      const fNhap = path.join(ROOT, 'selectors.lumina.DRAFT.json');
      fs.writeFileSync(fNhap, JSON.stringify({ doNgay: new Date().toISOString(), _ghiChu: 'BẢN NHÁP do --probe sinh. Kiểm bằng mắt trên PROBE-*-chat.html rồi đổi tên thành selectors.lumina.json.', ...banNhap }, null, 2), 'utf8');
      console.log(`[A/B] PROBE ghi ra PROBE-${runId}-{trang-chu,chat}.html + PROBE-${runId}.json`);
      console.log(`[A/B] Bản nháp selector: ${fNhap} — XEM LẠI rồi đổi tên thành selectors.lumina.json mới chạy thật.`);
      return;
    }

    // --- Dựng hai bộ giống hệt nhau ----------------------------------------
    const daDung = {};
    for (const b of BO) {
      const ds = await findOrCreateDataset(api, b.dataset);
      const asst = await findOrCreateAssistant(api, b.assistant, ds.id);
      const docIds = [];
      const daCo = await listDocuments(api, ds.id); // lấy một lần, dùng cho cả vòng lặp
      let soTaiLen = 0;
      for (const d of docs) {
        const up = await uploadIfMissing(api, ds.id, d, daCo);
        if (up.docId) {
          docIds.push({ id: d.id, docId: up.docId, uploaded: up.uploaded });
          if (up.uploaded) {
            soTaiLen++;
            // Ghi vào danh sách đang giữ để file vừa tải lên không bị coi là thiếu ở vòng sau.
            daCo.push({ id: up.docId, name: d.fileName });
          }
        } else console.log(`  [${b.nhanh}] upload ${d.fileName}: LỖI ${up.error}`);
      }
      console.log(`[A/B] Bộ ${b.nhanh}: kho có sẵn ${daCo.length - soTaiLen} tài liệu, tải lên mới ${soTaiLen}.`);
      /**
       * BẢO ingest TRƯỚC rồi mới CHỜ. Thứ tự cũ là chờ DONE xong mới gọi ingest — mà chưa ai bảo hệ
       * thống bóc tách thì tài liệu nằm im ở trạng thái chờ, nên vòng chờ luôn cháy hết `READY_MS`
       * rồi trả 0 DONE, và lệnh ingest chỉ chạy sau khi đã hết chờ (xác minh 2026-08-13 run
       * 20260813-144458: cả hai bộ "0 DONE sau 240s", chunk A=1038 ký tự / B=0 — B chưa từng được bóc).
       */
      /**
       * CHỈ ingest tài liệu CHƯA xong. Gọi đè lên cả kho là bảo hệ thống bóc tách lại từ đầu những
       * file đã DONE, đưa chúng về trạng thái chờ — với kho 60 tài liệu thì mỗi lần chạy lại tốn
       * thêm ~15 phút và lần nào cũng cháy hết thời gian chờ y như lần trước (run 20260813-173116:
       * 30/60 DONE sau 902s, nhưng kiểm lại sau đó thì cả 65/65 đều đã xong — chỉ là chậm).
       * Nhờ lọc ở đây, chạy lại trên kho đã bóc tách xong là gần như tức thì.
       */
      const dsHienCo = await listDocuments(api, ds.id).catch(() => []);
      const xongRoi = new Set(
        dsHienCo
          .filter((d) => String(d.run || '').toUpperCase() === 'DONE' || Number(d.progress) >= 1)
          .map((d) => String(d.id))
      );
      const canIngest = docIds.filter((x) => !xongRoi.has(String(x.docId)));
      if (canIngest.length) {
        console.log(`[A/B] Bộ ${b.nhanh}: ${xongRoi.size} tài liệu đã bóc tách xong, chỉ ingest ${canIngest.length} cái còn lại.`);
        await api.post(`${BASE}/api/v1/documents/ingest`, { data: { doc_ids: canIngest.map((x) => x.docId), run: 1 } }).catch(() => {});
      } else {
        console.log(`[A/B] Bộ ${b.nhanh}: toàn bộ ${docIds.length} tài liệu đã bóc tách xong từ trước — bỏ qua ingest.`);
      }
      const w = await waitDocsDone(api, ds.id, docIds.map((x) => x.docId), READY_MS);
      const soDone = Object.values(w.done).filter((x) => x.ok).length;
      console.log(`[A/B] Bộ ${b.nhanh} (${b.dataset}): ${docIds.length} tài liệu, ${soDone} DONE sau ${w.waitedMs}ms`);
      daDung[b.nhanh] = { ...b, datasetId: ds.id, assistantId: asst.id, assistantWarning: asst.warning || null, docIds, soDone };
      report.bo.push({ nhanh: b.nhanh, dataset: b.dataset, datasetId: ds.id, assistant: b.assistant, assistantId: asst.id, soTaiLieu: docIds.length, soDone, canhBao: asst.warning || null });
    }

    /**
     * CỔNG CỨNG: chưa bóc tách xong thì không được hỏi. Hỏi trên bộ dữ liệu rỗng thì A và B cùng trả
     * "không tìm thấy", hàm chấm thấy hai câu như nhau và kết luận `CẢ HAI TRƯỢT — GIỐNG NHAU` — đọc
     * ra thành "hệ thống ổn định, chỉ đọc sai dữ liệu", trong khi sự thật là chưa hề đo được gì.
     * Một báo cáo sai kiểu đó nguy hiểm hơn hẳn việc không có báo cáo.
     */
    const chuaSan = BO.map((b) => daDung[b.nhanh]).filter((x) => x.soDone < x.docIds.length);
    if (chuaSan.length) {
      const chiTiet = chuaSan.map((x) => `${x.nhanh}: ${x.soDone}/${x.docIds.length}`).join(' · ');
      report.blocked = `BLOCKED: tài liệu chưa bóc tách xong (${chiTiet}). Không hỏi trên bộ dữ liệu chưa sẵn sàng.`;
      console.log(`[A/B] ${report.blocked}`);
      console.log('[A/B] Nới thời gian chờ bằng biến môi trường AB_READY_TIMEOUT_MS rồi chạy lại; hai bộ giữ nguyên nên tài liệu đã nạp không phải nạp lại.');
      return; // khối `finally` phía dưới vẫn ghi báo cáo

    }

    // --- Tầng chẩn đoán: chunk A có bằng chunk B không ----------------------
    if (opts.chunkDiff) {
      for (const d of docs) {
        const ida = daDung.A.docIds.find((x) => x.id === d.id);
        const idb = daDung.B.docIds.find((x) => x.id === d.id);
        if (!ida || !idb) continue;
        const ca = await fetchChunks(api, daDung.A.datasetId, ida.docId);
        const cb = await fetchChunks(api, daDung.B.datasetId, idb.docId);
        const na = loose(ca.text);
        const nb = loose(cb.text);
        const giong = Math.max(na.length, nb.length) ? 1 - levenshtein(na, nb) / Math.max(na.length, nb.length) : 1;
        report.chunkDiff.push({ docId: d.id, fileName: d.fileName, chunkA: ca.chunkCount, chunkB: cb.chunkCount, kyTuA: ca.text.length, kyTuB: cb.text.length, giongNhau: giong, giongHet: na === nb });
        console.log(`  chunk ${d.fileName}: A=${ca.chunkCount}đoạn/${ca.text.length}kt · B=${cb.chunkCount}đoạn/${cb.text.length}kt · giống ${pct(giong)}`);
      }
    }

    // --- Hỏi qua UI: hai tab, hỏi xen kẽ A→B từng câu -----------------------
    // Xen kẽ chứ không chạy hết A rồi mới sang B: tải server và trạng thái mô hình thay đổi theo
    // thời gian, chạy tuần tự sẽ cho A và B hai bối cảnh khác nhau và ta lại đo nhầm biến đó.
    const pageA = page;
    const pageB = await context.newPage();
    for (const [nhanh, p] of [['A', pageA], ['B', pageB]]) {
      const id = daDung[nhanh].assistantId;
      await p.goto(id ? `${BASE}${ROUTE_CHAT}/${id}` : `${BASE}${ROUTE_CHAT}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p.waitForTimeout(1500);
    }

    /**
     * Gắn thẳng vào `report` NGAY từ đầu, không đợi chạy xong vòng lặp mới gán.
     * Bản cũ chỉ gán `report.cap = cap` sau vòng lặp, nên bất kỳ lỗi nào giữa chừng cũng ném đi
     * toàn bộ số liệu đã đo được: run 20260814-114902 chấm xong 8 câu rồi chết ở một cú click quá
     * hạn, và file JSON ghi ra có `cap: []`. Đo rồi mà mất thì tệ hơn là chưa đo, vì phải chạy lại
     * từ đầu trên đúng server đang yếu.
     */
    const cap = (report.cap = []);
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const ra = await hoiQuaUI(pageA, sel, q.question, opts);
      const rb = await hoiQuaUI(pageB, sel, q.question, opts);

      /**
       * Chưa đọc được câu trả lời thì DỪNG, không chấm tiếp. Rỗng hoặc còn chữ chờ ở CẢ HAI bên sẽ
       * được hàm chấm coi là "hai câu giống hệt nhau" và cho ra `CẢ HAI TRƯỢT — GIỐNG NHAU` — tức là
       * một kết luận về độ ổn định của hệ thống rút ra từ chỗ chưa đo được gì. Thà không có số.
       */
      /**
       * Một câu không đọc được thì THỬ LẠI một lần, rồi BỎ QUA câu đó và đi tiếp — không giết cả lượt.
       * Bản trước dừng hẳn ở câu đầu tiên bị treo, nên lượt 48 câu chỉ chấm được 9 (run
       * 20260814-113347: A kẹt "Đang tìm kiếm" quá 180s trong khi B đã trả lời xong). Đánh đổi 1 câu
       * để lấy 47 câu còn lại là đúng, nhưng vẫn giữ nguyên luật: câu bỏ qua KHÔNG được chấm, chỉ
       * đếm riêng và ghi rõ trong báo cáo.
       */
      if (laChuCho(ra.text) || laChuCho(rb.text)) {
        console.log(`[A/B] ${q.id}: chưa đọc được câu trả lời — thử lại lần 2.`);
        const ra2 = await hoiQuaUI(pageA, sel, q.question, opts);
        const rb2 = await hoiQuaUI(pageB, sel, q.question, opts);
        if (!laChuCho(ra2.text) && !laChuCho(rb2.text)) {
          ra.text = ra2.text; ra.msDoi = ra2.msDoi;
          rb.text = rb2.text; rb.msDoi = rb2.msDoi;
        }
      }

      if (laChuCho(ra.text) || laChuCho(rb.text)) {
        // Chụp hiện trường CẢ HAI bên: chỉ nhìn chuỗi rỗng thì không phân biệt được "mô hình chưa
        // trả lời" với "đã trả lời nhưng ta đọc nhầm chỗ" — hai nguyên nhân cần hai cách sửa khác hẳn.
        for (const [ten, p] of [['A', pageA], ['B', pageB]]) {
          const f = path.join(EVI, `BLOCKED-${q.id || i + 1}-${ten}.html`);
          await fs.promises.writeFile(f, chePII(await p.content()), 'utf8').catch(() => {});
          await p.screenshot({ path: f.replace(/\.html$/, '.png'), fullPage: true }).catch(() => {});
        }
        (report.boQua = report.boQua || []).push({
          id: q.id,
          fileName: q.fileName,
          nhan: q.nhan,
          aText: String(ra.text).slice(0, 80),
          bText: String(rb.text).slice(0, 80),
          evidence: `BLOCKED-${q.id || i + 1}-{A,B}.html|.png`,
        });
        console.log(
          `[A/B] ⚠ BỎ QUA ${q.id} (không chấm) — A=${JSON.stringify(String(ra.text).slice(0, 30))}, ` +
            `B=${JSON.stringify(String(rb.text).slice(0, 30))}. Hiện trường đã chụp.`
        );
        continue;
      }

      const c = soSanhCap(q, catBoGoiY(ra.text), catBoGoiY(rb.text));
      c.ansADayDu = ra.text;
      c.ansBDayDu = rb.text;
      c.msA = ra.msDoi;
      c.msB = rb.msDoi;
      c.quaHan = !!(ra.quaHan || rb.quaHan);
      cap.push(c);

      const htmlPath = path.join(EVI, `${c.idCauHoi}.html`);
      fs.writeFileSync(htmlPath, viewCompareHTML(c), 'utf8');
      c.evidenceHtml = path.relative(RESULT_DIR, htmlPath);
      // Ảnh chỉ chụp cho cặp có vấn đề — đúng luật "evidence ở bước đối chiếu", không chụp tràn lan.
      if (c.verdict !== VERDICT.CA_HAI_DUNG || c.canhBao) {
        const shot = path.join(EVI, `${c.idCauHoi}.png`);
        await pageA.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'domcontentloaded' });
        await pageA.waitForTimeout(250);
        await pageA.screenshot({ path: shot, fullPage: true });
        c.evidencePng = path.relative(RESULT_DIR, shot);
        await pageA.goBack().catch(() => {});
        await pageA.waitForTimeout(600);
      }
      console.log(`  [${i + 1}/${questions.length}] ${c.idCauHoi} ${c.verdict}${c.lechSo ? ' · LỆCH SỐ' : ''}${c.quaHan ? ' · QUÁ HẠN' : ''}`);
    }

    /**
     * `E-01b` — assertion VỆ SINH trên dữ liệu vừa thu, chạy TRƯỚC khi tổng hợp.
     *
     * Kiểm chính cái mình vừa đọc về, không kiểm sản phẩm. Ba dấu hiệu: hai câu liên tiếp giống
     * hệt nhau từng byte (đọc lại câu trước) · trùng chuỗi mẫu đã biết (lời chào, "Đang tìm
     * kiếm", thông báo lỗi) · ngắn bất thường so với trung vị batch (bắt nhầm phần tử).
     *
     * Có dấu hiệu → `INVALIDATED`: số liệu vẫn được GHI LẠI làm bằng chứng cho lỗi dụng cụ, nhưng
     * `tongHop` KHÔNG chạy — không sinh ra tỉ lệ nào để người ta lỡ tay trích đi.
     */
    const veSinhA = kiemVeSinh(cap.map((c) => ({ id: c.idCauHoi + '·A', text: c.ansADayDu })));
    const veSinhB = kiemVeSinh(cap.map((c) => ({ id: c.idCauHoi + '·B', text: c.ansBDayDu })));
    report.veSinh = {
      sach: veSinhA.sach && veSinhB.sach,
      A: { soCanhBao: veSinhA.soCanhBao, canhBao: veSinhA.canhBao },
      B: { soCanhBao: veSinhB.soCanhBao, canhBao: veSinhB.canhBao },
    };
    console.log(`[A/B] A — ${veSinhA.tomTat()}`);
    console.log(`[A/B] B — ${veSinhB.tomTat()}`);

    if (!report.veSinh.sach) {
      report.invalidated =
        `INVALIDATED: phép đo không đáng tin — A ${veSinhA.soCanhBao} cảnh báo, B ${veSinhB.soCanhBao} cảnh báo. ` +
        'Số liệu KHÔNG được chấm và KHÔNG được trích. Sửa dụng cụ đo rồi chạy lại.';
      console.log(`[A/B] ⛔ ${report.invalidated}`);
      for (const c of [...veSinhA.canhBao, ...veSinhB.canhBao].slice(0, 12)) {
        console.log(`      ${c.loai} · ${c.id} · ${c.chiTiet}`);
      }
    } else {
      report.tongHop = tongHop(cap);
    }
  } catch (e) {
    report.fatal = String(e.stack || e);
    console.error('[A/B] DỪNG:', e.message);
    // Chết giữa chừng vẫn tổng hợp trên phần đã đo được, để lượt chạy không thành công cốc.
    if (report.cap && report.cap.length) {
      report.tongHop = tongHop(report.cap);
      report.dangDo = `Lượt chạy DỪNG GIỮA CHỪNG: chỉ chấm được ${report.cap.length}/${questions.length} câu.`;
      console.log(`[A/B] ${report.dangDo} Số liệu của phần đã chấm vẫn được ghi lại.`);
    }
  } finally {
    await browser.close().catch(() => {});
    report.finishedAt = new Date().toISOString();
    fs.writeFileSync(path.join(RESULT_DIR, `AB-${runId}.json`), JSON.stringify(report, null, 2), 'utf8');
    fs.writeFileSync(path.join(RESULT_DIR, `AB-REPORT-${runId}.md`), vietBaoCao(report), 'utf8');
    console.log(`\n[A/B] Báo cáo: ${path.join(RESULT_DIR, `AB-REPORT-${runId}.md`)}`);
    console.log('[A/B] GIỮ NGUYÊN QA-AUTOTEST-AB-* trên hệ thống để mở trợ lý xem tay.');
  }
}

function vietBaoCao(r) {
  const t = r.tongHop;
  const L = [
    '# Báo cáo A/B — cùng dữ liệu, hai bộ khác tên',
    '',
  ];

  // `E-04` — cảnh báo INVALIDATED phải nằm TRÊN mọi con số. Đặt ở cuối file thì người ta đã trích
  // số xong mới đọc tới, và lúc đó nó vô dụng.
  if (r.invalidated) {
    L.push(
      '> # ⛔ KẾT QUẢ KHÔNG DÙNG ĐƯỢC — ĐỪNG TRÍCH SỐ TỪ FILE NÀY',
      '>',
      `> ${r.invalidated}`,
      '>',
      '> Đây là lỗi **công cụ đo**, không phải kết luận về sản phẩm. File giữ lại làm bằng chứng',
      '> cho chính lỗi đó. Chi tiết cảnh báo xem mục «Vệ sinh dữ liệu» bên dưới.',
      ''
    );
  }

  // `E-02` — dấu vân tay môi trường, ngay đầu báo cáo.
  if (r.vanTay) L.push(khoiMarkdown(r.vanTay));

  L.push(
    `- Run: \`${r.runId}\` · Môi trường: ${r.base}`,
    `- Bắt đầu ${r.startedAt} → kết thúc ${r.finishedAt}`,
    `- Tài liệu: ${r.docs.length} (chọn kiểu \`${r.opts.pick}\`) · Câu hỏi: ${(r.cap || []).length}`,
    `- Mỗi câu một hội thoại mới: ${r.opts.chungHoiThoai ? '**KHÔNG** — kết luận yếu hơn, câu sau chịu ngữ cảnh câu trước' : 'CÓ'}`,
    ''
  );

  // Luôn in kết quả kiểm vệ sinh, kể cả khi SẠCH — để có dấu vết là đã kiểm, không phải quên kiểm.
  if (r.veSinh) {
    L.push('## Vệ sinh dữ liệu (`E-01b`)', '');
    if (r.veSinh.sach) {
      L.push('Không phát hiện dấu hiệu lỗi dụng cụ đo. Số liệu bên dưới dùng được.', '');
    } else {
      L.push('| Bộ | Câu | Dấu hiệu | Chi tiết |', '|---|---|---|---|');
      for (const [ten, v] of [['A', r.veSinh.A], ['B', r.veSinh.B]]) {
        for (const c of (v.canhBao || []).slice(0, 30)) {
          L.push(`| ${ten} | \`${c.id}\` | \`${c.loai}\` | ${c.chiTiet} |`);
        }
      }
      L.push('', '**Không chấm điểm khi phép đo chưa sạch.** Sửa dụng cụ đo rồi chạy lại.', '');
    }
  }

  if (r.fatal) L.push('> **DỪNG GIỮA CHỪNG**', '> ```', '> ' + r.fatal.split('\n').slice(0, 6).join('\n> '), '> ```', '');
  if (r.dangDo) L.push(`> ⚠ **${r.dangDo}** Mọi tỉ lệ dưới đây chỉ tính trên phần đã chấm, KHÔNG phải toàn bộ bộ câu hỏi.`, '');
  if (r.blocked) L.push(`> **${r.blocked}**`, '>', '> Không có số liệu nào được chấm trong lần chạy này. Nới `AB_READY_TIMEOUT_MS` rồi chạy lại.', '');

  /**
   * Câu bỏ qua phải hiện ngay đầu báo cáo. Giấu nó xuống dưới thì mọi tỉ lệ phía trên đều bị đọc
   * nhầm là tính trên đủ bộ câu hỏi, trong khi mẫu số đã nhỏ đi.
   */
  if (r.boQua && r.boQua.length) {
    L.push(
      `> ⚠ **${r.boQua.length} câu KHÔNG đọc được câu trả lời sau 2 lần hỏi → bị BỎ QUA, không chấm.**`,
      '>',
      '> Mọi tỉ lệ dưới đây tính trên số câu CÒN LẠI. Đây không phải câu trả lời sai — là câu chưa lấy được',
      '> câu trả lời, thường do hệ thống còn đang sinh khi hết thời gian chờ. Ảnh chụp hiện trường nằm trong',
      '> thư mục bằng chứng.',
      '',
      '| Câu | Tài liệu | Nhãn | A đọc được | B đọc được |',
      '|---|---|---|---|---|',
      ...r.boQua.map((x) => `| ${x.id} | \`${x.fileName}\` | ${x.nhan} | ${JSON.stringify(x.aText)} | ${JSON.stringify(x.bText)} |`),
      ''
    );
  }

  L.push('## Hai bộ đã dựng', '', '| Bộ | Bộ dữ liệu | Trợ lý | Tài liệu | Sẵn sàng |', '|---|---|---|---|---|');
  for (const b of r.bo) L.push(`| ${b.nhanh} | \`${b.dataset}\` (\`${b.datasetId}\`) | \`${b.assistant}\` (\`${b.assistantId || 'n/a'}\`) | ${b.soTaiLieu} | ${b.soDone} |`);
  L.push('');

  if (!t) {
    L.push('## Kết quả', '', 'Chưa chấm được — xem phần DỪNG GIỮA CHỪNG ở trên.', '');
    return L.join('\n');
  }

  L.push(
    '## Kết luận',
    '',
    `**Tái lập giữa hai bộ: ${t.ketLuanTaiLap}** — ${t.lyDoKetLuan}`,
    '',
    '| Chỉ số | Giá trị |',
    '|---|---|',
    `| Độ chính xác trợ lý A | ${pct(t.doChinhXacA)} |`,
    `| Độ chính xác trợ lý B | ${pct(t.doChinhXacB)} |`,
    `| **Tỉ lệ khớp dữ kiện A↔B** | **${pct(t.tiLeKhopDuKien)}** |`,
    `| Số câu lệch (một bên đúng, một bên sai) | ${t.soCauLech} |`,
    `| Số câu cùng trượt nhưng nội dung khác nhau | ${t.soCauTruotKhacNhau} |`,
    `| Số câu cùng đúng nhưng bộ số kèm theo khác nhau | ${t.soCauCanhBaoLechSo} |`,
    `| Độ giống văn bản trung bình (chỉ tham khảo) | ${pct(t.doGiongVanBanTrungBinh)} |`,
    '',
    '> Độ chính xác chỉ được BÁO CÁO, không tự chấm đạt/không đạt: đặc tả không quy định ngưỡng,',
    '> và luật dự án cấm tự chọn ngưỡng số. Kết luận PASS/FAIL ở trên chỉ dựa vào một bất biến',
    '> không cần đặc tả: cùng một nguồn dữ liệu thì không thể ra hai dữ kiện khác nhau.',
    '',
    '### Phân bố bốn kết cục',
    '',
    '| Kết cục | Số câu | Nghĩa |',
    '|---|---|---|',
    `| ${VERDICT.CA_HAI_DUNG} | ${t.phanBo[VERDICT.CA_HAI_DUNG]} | không vấn đề |`,
    `| ${VERDICT.LECH} | ${t.phanBo[VERDICT.LECH]} | **vi phạm bất biến** — cùng nguồn ra hai dữ kiện |`,
    `| ${VERDICT.TRUOT_GIONG} | ${t.phanBo[VERDICT.TRUOT_GIONG]} | ổn định nhưng đọc sai → lỗi bóc tách/tìm đoạn, KHÔNG phải lỗi tái lập |`,
    `| ${VERDICT.TRUOT_KHAC} | ${t.phanBo[VERDICT.TRUOT_KHAC]} | vừa sai vừa không tái lập |`,
    ''
  );

  L.push('### Theo nhóm tài liệu', '', '| Nhóm | Câu | Đúng A | Đúng B | Lệch |', '|---|---|---|---|---|');
  for (const [g, v] of Object.entries(t.theoNhom)) L.push(`| ${g} | ${v.n} | ${v.hitA} | ${v.hitB} | ${v.lech} |`);
  L.push('', '### Theo độ khó tài liệu', '', '| Độ khó | Câu | Lệch |', '|---|---|---|');
  for (const [d, v] of Object.entries(t.theoDoKho).sort((a, b) => a[0] - b[0])) L.push(`| ${d} | ${v.n} | ${v.lech} |`);
  L.push('');

  if (r.chunkDiff && r.chunkDiff.length) {
    const khac = r.chunkDiff.filter((c) => !c.giongHet);
    L.push(
      '## Tầng nào gây lệch — đối chiếu chunk A với chunk B',
      '',
      khac.length
        ? `**${khac.length}/${r.chunkDiff.length} tài liệu có nội dung bóc tách KHÁC NHAU giữa hai bộ.** Với những tài liệu này, lệch câu trả lời bắt nguồn từ TẦNG BÓC TÁCH/ĐÁNH CHỈ MỤC — không phải do mô hình. Đây là đầu mối đưa dev trước tiên.`
        : `Cả ${r.chunkDiff.length} tài liệu bóc tách ra nội dung GIỐNG HỆT nhau giữa hai bộ. Nên mọi lệch câu trả lời (nếu có) phát sinh ở tầng tìm đoạn hoặc tầng sinh, không phải tầng bóc tách.`,
      '',
      '| Tài liệu | Đoạn A | Đoạn B | Ký tự A | Ký tự B | Giống nhau |',
      '|---|---|---|---|---|---|'
    );
    for (const c of r.chunkDiff) L.push(`| \`${c.fileName}\` | ${c.chunkA} | ${c.chunkB} | ${c.kyTuA} | ${c.kyTuB} | ${c.giongHet ? '**giống hệt**' : pct(c.giongNhau)} |`);
    L.push('');
  }

  const xau = (r.cap || []).filter((c) => c.verdict !== VERDICT.CA_HAI_DUNG || c.canhBao);
  L.push(`## Chi tiết ${xau.length} câu có vấn đề`, '');
  for (const c of xau) {
    L.push(
      `### ${c.idCauHoi} — ${c.verdict}${c.lechSo ? ' · LỆCH SỐ' : ''}`,
      `- Tài liệu: \`${c.fileName}\` (độ khó ${c.difficulty}, nhóm ${c.group})`,
      `- Hỏi: ${c.question}`,
      `- Đáp án đúng (${c.nhan}): \`${c.expected}\``,
      `- A ${c.hitA ? 'ĐÚNG' : 'TRƯỢT'} — ${c.lyDoA}`,
      `- B ${c.hitB ? 'ĐÚNG' : 'TRƯỢT'} — ${c.lyDoB}`,
      `- A trả lời: ${JSON.stringify((c.ansA || '').slice(0, 400))}`,
      `- B trả lời: ${JSON.stringify((c.ansB || '').slice(0, 400))}`,
      c.canhBao ? `- ⚠ ${c.canhBao}` : null,
      `- Bằng chứng: \`${c.evidenceHtml}\`${c.evidencePng ? ` · \`${c.evidencePng}\`` : ''}`,
      ''
    );
  }
  if (!xau.length) L.push('Không có câu nào lệch hay cảnh báo.', '');

  L.push(
    '## Giới hạn của phép đo này',
    '',
    '- Câu hỏi định danh tài liệu bằng TÊN FILE. Nếu hệ thống không tra được theo tên file thì cả A',
    '  và B cùng trượt như nhau — đọc ra sẽ là "khớp dữ kiện cao, độ chính xác thấp". Đó là phát hiện',
    '  về khả năng định danh tài liệu, không được quy thành "AI trả lời sai".',
    '- Phép đo chạy hai bộ SONG SONG trong cùng một phiên. Nó không nói được gì về tái lập qua các',
    '  ngày khác nhau hay sau khi hệ thống được cập nhật.',
    `- Chỉ chấm ${(r.cap || []).length} câu trên ${r.docs.length} tài liệu — không phải toàn bộ kho.`,
    ''
  );
  return L.join('\n');
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(2);
});
