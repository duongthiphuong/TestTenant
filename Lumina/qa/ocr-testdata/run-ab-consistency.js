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
const { levenshtein } = require('./verify');

const ROOT = __dirname;
const RESULT_DIR = path.resolve(ROOT, '..', '..', 'results', 'ab-doi-chieu');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctech.ddns.net';
const READY_MS = Number(process.env.AB_READY_TIMEOUT_MS || 240000);
const ANSWER_MS = Number(process.env.AB_ANSWER_TIMEOUT_MS || 120000);
const STABLE_MS = Number(process.env.AB_STABLE_MS || 3000); // câu trả lời đứng yên bao lâu thì coi là xong
const POLL_MS = 4000;

const BO = [
  { nhanh: 'A', dataset: 'QA-AUTOTEST-AB-A', assistant: 'QA-AUTOTEST-AB-auto-A' },
  { nhanh: 'B', dataset: 'QA-AUTOTEST-AB-B', assistant: 'QA-AUTOTEST-AB-auto-B' },
];

// ---------------------------------------------------------------------------
// SELECTOR — CHƯA XÁC NHẬN
// ---------------------------------------------------------------------------
/**
 * PROMPT-full-suite.md §SELECTOR SOURCE ghi rõ: chưa có selector nào được xác nhận cho Lumina.
 * Nên phần dưới là DANH SÁCH ỨNG VIÊN, không phải sự thật. Script thử lần lượt và nếu không cái
 * nào bắt được thì DỪNG và báo BLOCKED — tuyệt đối không đoán bừa rồi ghi kết quả, vì một selector
 * bắt nhầm phần tử sẽ tạo ra "câu trả lời rỗng" cho cả A lẫn B và đẻ ra kết luận sai hoàn toàn.
 *
 * Chạy `--probe` một lần để dò, kết quả ghi ra `selectors.lumina.json` (đã nằm trong .gitignore
 * theo mẫu `selectors.*.json`); lần sau script tự nạp file đó và dùng selector thật.
 */
const SEL_MAC_DINH = {
  chatNew: ['button:has-text("Cuộc trò chuyện mới")', 'button:has-text("Trò chuyện mới")', 'button:has-text("New chat")', '[data-testid="new-chat"]'],
  chatInput: ['textarea[placeholder*="âu hỏi"]', 'textarea[placeholder*="hập"]', 'div[contenteditable="true"]', 'textarea', '[data-testid="chat-input"]'],
  chatSend: ['button[type="submit"]', 'button:has-text("Gửi")', '[data-testid="send"]'],
  chatMessages: ['[data-role="assistant"]', '[class*="assistant"]', '[class*="message"]', '[data-testid="message"]'],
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
    perGroup: Number(get('per-group', 5)),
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

function withAuth(request, token) {
  const headers = token ? (token.length > 40 ? { Authorization: token } : { Authorization: `Bearer ${token}` }) : {};
  return {
    headers,
    get: (url) => request.get(url, { headers }),
    post: (url, o = {}) => request.post(url, { ...o, headers: { ...headers, ...(o.headers || {}) } }),
    put: (url, o = {}) => request.put(url, { ...o, headers: { ...headers, ...(o.headers || {}) } }),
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
  await page.waitForTimeout(2500);
  if (/login/i.test(page.url())) throw new Error('Đăng nhập thất bại');
}

async function listPaged(api, url) {
  const all = [];
  for (let p = 1; p <= 30; p++) {
    const res = await api.get(`${url}?page=${p}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = Array.isArray(body?.data) ? body.data : [];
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

async function listDocuments(api, datasetId) {
  const res = await api.get(`${BASE}/api/v1/datasets/${datasetId}/documents`);
  const body = await res.json().catch(() => ({}));
  return body?.data?.docs || [];
}

async function uploadIfMissing(api, datasetId, doc) {
  const docs = await listDocuments(api, datasetId);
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
    const nut = await timDuoc(page, sel.chatNew);
    if (nut) { await nut.loc.click(); await page.waitForTimeout(1200); }
  }

  const o = await timDuoc(page, sel.chatInput);
  if (!o) throw new Error('BLOCKED_SELECTOR: không tìm thấy ô nhập câu hỏi — chạy `--probe` để dò selector');

  const truoc = await demTinNhan(page, sel);
  await o.loc.click();
  await o.loc.fill('');
  await o.loc.type(cauHoi, { delay: 8 });

  const nutGui = await timDuoc(page, sel.chatSend);
  if (nutGui && (await nutGui.loc.isEnabled().catch(() => false))) await nutGui.loc.click();
  else await o.loc.press('Enter');

  const t0 = Date.now();
  let truocDo = '';
  let onDinhTu = 0;
  while (Date.now() - t0 < ANSWER_MS) {
    await page.waitForTimeout(700);
    const txt = await docTraLoiCuoi(page, sel, truoc);
    if (txt && txt === truocDo) {
      if (!onDinhTu) onDinhTu = Date.now();
      if (Date.now() - onDinhTu >= STABLE_MS) return { text: txt, msDoi: Date.now() - t0 };
    } else {
      onDinhTu = 0;
      truocDo = txt;
    }
  }
  return { text: truocDo, msDoi: Date.now() - t0, quaHan: true };
}

async function demTinNhan(page, sel) {
  for (const s of sel.chatMessages) {
    const n = await page.locator(s).count();
    if (n > 0) return { selector: s, n };
  }
  return { selector: null, n: 0 };
}

async function docTraLoiCuoi(page, sel, truoc) {
  const s = truoc.selector || (await demTinNhan(page, sel)).selector;
  if (!s) return '';
  const loc = page.locator(s);
  const n = await loc.count();
  if (!n) return '';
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
  const questions = buildQuestions(docs, opts.perDoc);

  if (!docs.length) throw new Error('Không chọn được tài liệu nào — kiểm tra thư mục out/');

  console.log(`[A/B] run ${runId} · ${BASE}`);
  console.log(`[A/B] Tài liệu: ${docs.length} (cách chọn: ${opts.pick})`);
  for (const d of docs) console.log(`   - ${d.fileName} · ${d.docType} · độ khó ${d.difficulty} · nhóm ${d.group}`);
  console.log(`[A/B] Câu hỏi: ${questions.length} → ${questions.length * 2} lượt gọi AI thật (A + B)`);
  console.log(`[A/B] Mỗi câu một hội thoại mới: ${opts.chungHoiThoai ? 'KHÔNG (--chung-hoi-thoai)' : 'CÓ'}`);

  if (opts.dryRun) {
    fs.mkdirSync(RESULT_DIR, { recursive: true });
    const f = path.join(RESULT_DIR, `NGAN-HANG-CAU-HOI-${runId}.md`);
    const lines = [
      '# Ngân hàng câu hỏi bước A/B (xem trước — chưa chạy)',
      '',
      `- Sinh lúc: ${new Date().toISOString()}`,
      `- Tài liệu: ${docs.length} · Câu hỏi: ${questions.length} · Lượt gọi AI nếu chạy thật: ${questions.length * 2}`,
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

  const accFile = path.join(ROOT, 'account.md');
  if (!fs.existsSync(accFile)) {
    throw new Error(
      'BLOCKED: không có account.md. Theo luật dự án, thiếu tài khoản thì BLOCKED chứ không đoán.\n' +
        `Tạo ${accFile} theo mẫu account.example.md (file này đã nằm trong .gitignore).`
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

  try {
    await login(page, account.user.email, account.user.password);
    const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    const api = withAuth(context.request, token);

    if (opts.probe) {
      const f = path.join(RESULT_DIR, `PROBE-${runId}.html`);
      fs.writeFileSync(f, await page.content(), 'utf8');
      const dump = await page.evaluate(() =>
        [...document.querySelectorAll('button,textarea,input,[contenteditable="true"],[data-testid]')]
          .slice(0, 400)
          .map((e) => ({ tag: e.tagName, testid: e.getAttribute('data-testid'), ph: e.getAttribute('placeholder'), cls: (e.className || '').toString().slice(0, 120), txt: (e.innerText || '').trim().slice(0, 60) }))
      );
      fs.writeFileSync(path.join(RESULT_DIR, `PROBE-${runId}.json`), JSON.stringify(dump, null, 2), 'utf8');
      console.log(`[A/B] PROBE ghi ra ${f} + .json — điền selector thật vào selectors.lumina.json rồi chạy lại.`);
      return;
    }

    // --- Dựng hai bộ giống hệt nhau ----------------------------------------
    const daDung = {};
    for (const b of BO) {
      const ds = await findOrCreateDataset(api, b.dataset);
      const asst = await findOrCreateAssistant(api, b.assistant, ds.id);
      const docIds = [];
      for (const d of docs) {
        const up = await uploadIfMissing(api, ds.id, d);
        if (up.docId) docIds.push({ id: d.id, docId: up.docId, uploaded: up.uploaded });
        else console.log(`  [${b.nhanh}] upload ${d.fileName}: LỖI ${up.error}`);
      }
      const w = await waitDocsDone(api, ds.id, docIds.map((x) => x.docId), READY_MS);
      const soDone = Object.values(w.done).filter((x) => x.ok).length;
      console.log(`[A/B] Bộ ${b.nhanh} (${b.dataset}): ${docIds.length} tài liệu, ${soDone} DONE sau ${w.waitedMs}ms`);
      if (docIds.length) await api.post(`${BASE}/api/v1/documents/ingest`, { data: { doc_ids: docIds.map((x) => x.docId), run: 1 } }).catch(() => {});
      daDung[b.nhanh] = { ...b, datasetId: ds.id, assistantId: asst.id, assistantWarning: asst.warning || null, docIds, soDone };
      report.bo.push({ nhanh: b.nhanh, dataset: b.dataset, datasetId: ds.id, assistant: b.assistant, assistantId: asst.id, soTaiLieu: docIds.length, soDone, canhBao: asst.warning || null });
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
      await p.goto(id ? `${BASE}/chat/${id}` : `${BASE}/chat`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p.waitForTimeout(1500);
    }

    const cap = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const ra = await hoiQuaUI(pageA, sel, q.question, opts);
      const rb = await hoiQuaUI(pageB, sel, q.question, opts);
      const c = soSanhCap(q, ra.text, rb.text);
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

    report.cap = cap;
    report.tongHop = tongHop(cap);
  } catch (e) {
    report.fatal = String(e.stack || e);
    console.error('[A/B] DỪNG:', e.message);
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
    `- Run: \`${r.runId}\` · Môi trường: ${r.base}`,
    `- Bắt đầu ${r.startedAt} → kết thúc ${r.finishedAt}`,
    `- Tài liệu: ${r.docs.length} (chọn kiểu \`${r.opts.pick}\`) · Câu hỏi: ${(r.cap || []).length}`,
    `- Mỗi câu một hội thoại mới: ${r.opts.chungHoiThoai ? '**KHÔNG** — kết luận yếu hơn, câu sau chịu ngữ cảnh câu trước' : 'CÓ'}`,
    '',
  ];
  if (r.fatal) L.push('> **DỪNG GIỮA CHỪNG**', '> ```', '> ' + r.fatal.split('\n').slice(0, 6).join('\n> '), '> ```', '');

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
