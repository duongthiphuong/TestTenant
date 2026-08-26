'use strict';
/**
 * Batch OCR theo NHÓM (PROMPT-ocr-cao-anh.md):
 * - Mỗi nhóm: 1 dataset QA-AUTOTEST-OCR-KEEP-<slug> + 1 trợ lý QA-AUTOTEST-OCR-auto-<slug>
 * - Upload tối đa N file nhẹ nhất vào CÙNG dataset → ingest → chấm CER
 * - Evidence = screenshot UI màn Kết quả khối (CẤM file:// HTML compare)
 * - KHÔNG xóa KEEP/auto (giữ cho QA/dev check manual)
 * - Bỏ 08-nghintrang
 *
 *   node run-ocr-batch-compare.js
 *   node run-ocr-batch-compare.js --per-group=5
 *   node run-ocr-batch-compare.js --only=anh,bang
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { scoreDoc } = require('./verify');
const { captureChunksPanel, fetchAllChunks } = require('./ocr-ui-capture');
// Toàn vẹn phép đo dùng chung — `E-01b` và `E-02`. Đặt ở `shared/` chứ không copy vào từng dự án (`D-03`).
const { kiemVeSinh } = require('../../../../shared/measurement-integrity/ve-sinh');
const { dauVanTay, khoiMarkdown, dongLog, xacNhanDungHe } = require('../../../../shared/measurement-integrity/dau-van-tay');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const OUT = path.join(ROOT, 'out');
const EXTRACTED = path.join(ROOT, 'extracted');
const RESULT_DIR = path.resolve(ROOT, '..', '..', 'reports', 'full-suite');
const EVIDENCE_DIR = path.join(RESULT_DIR, 'evidence-ocr-ui');
const BASE = require('./base-url').layBaseUrl();
const READY_MS = Number(process.env.OCR_READY_TIMEOUT_MS || 180000);
const POLL_MS = 4000;

const GROUPS = [
  { dir: '01-anh', slug: 'anh', code: 'IMG', label: 'Ảnh scan', media: /\.(jpg|jpeg|png)$/i, scoreCer: true },
  { dir: '02-bang', slug: 'bang', code: 'TBL', label: 'Bảng', media: /\.(pdf|png)$/i, scoreCer: true, preferPdf: true },
  { dir: '03-in', slug: 'in', code: 'PRT', label: 'In (PDF text)', media: /\.pdf$/i, scoreCer: true },
  { dir: '04-mo', slug: 'mo', code: 'BLR', label: 'Mờ / nhiễu', media: /\.(jpg|jpeg|png)$/i, scoreCer: true },
  { dir: '05-viettay', slug: 'viettay', code: 'HWR', label: 'Viết tay', media: /\.(jpg|jpeg|png)$/i, scoreCer: true },
  { dir: '06-docx-heading', slug: 'docx', code: 'DOCX', label: 'DOCX heading', media: /\.docx$/i, scoreCer: false },
  { dir: '07-excel-sheet', slug: 'excel', code: 'XLS', label: 'Excel sheet', media: /\.xlsx$/i, scoreCer: false },
  { dir: '09-acroform', slug: 'acroform', code: 'FRM', label: 'AcroForm', media: /\.pdf$/i, scoreCer: false },
  // Bỏ 10-macro-js: UI toast từ chối .docm đúng kỳ vọng — không cần cào OCR nhóm này
  { dir: '11-dangongu', slug: 'dangongu', code: 'LNG', label: 'Đa ngôn ngữ', media: /\.pdf$/i, scoreCer: false },
];

function parseArgs() {
  const headed = process.argv.includes('--headed');
  const per = process.argv.find((a) => a.startsWith('--per-group='));
  const only = process.argv.find((a) => a.startsWith('--only='));
  const perGroup = per ? Number(per.split('=')[1]) : 5;
  const onlySlugs = only
    ? only
        .split('=')[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : null;
  return {
    headed,
    perGroup: Number.isFinite(perGroup) && perGroup > 0 ? perGroup : 5,
    onlySlugs,
  };
}

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {}, admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^user\s*:?\s*$/i.test(line)) {
      section = 'user';
      continue;
    }
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    const m = line.match(/^(email|passw+ord|password)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    if (!section) section = 'user';
    const rawVal = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email') acc[section].email = rawVal;
    else acc[section].password = rawVal;
  }
  if (!acc.user.email || !acc.user.password) throw new Error('account.md thiếu User');
  return acc;
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function pct(n) {
  return (Math.max(0, n) * 100).toFixed(2).replace('.', ',') + '%';
}

function mimeFor(filePath) {
  const e = path.extname(filePath).toLowerCase();
  if (e === '.pdf') return 'application/pdf';
  if (e === '.png') return 'image/png';
  if (e === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (e === '.xlsx') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (e === '.docm') return 'application/vnd.ms-word.document.macroEnabled.12';
  if (e === '.xlsm') return 'application/vnd.ms-excel.sheet.macroEnabled.12';
  return 'image/jpeg';
}

function stripHtml(s) {
  return String(s)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function authHeaders(token) {
  if (!token) return {};
  if (token.length > 40) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

function withAuth(request, token) {
  const headers = authHeaders(token);
  return {
    headers,
    get: (url) => request.get(url, { headers }),
    post: (url, options = {}) =>
      request.post(url, { ...options, headers: { ...headers, ...(options.headers || {}) } }),
    del: (url, options = {}) =>
      request.delete(url, { ...options, headers: { ...headers, ...(options.headers || {}) } }),
  };
}

function keepNames(slug) {
  return {
    dataset: `QA-AUTOTEST-OCR-KEEP-${slug}`,
    assistant: `QA-AUTOTEST-OCR-auto-${slug}`,
  };
}

function pickLightFiles(group, n) {
  const dir = path.join(OUT, group.dir);
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => group.media.test(f))
    .map((f) => {
      const full = path.join(dir, f);
      const id = path.basename(f, path.extname(f));
      const jsonPath = path.join(dir, id + '.json');
      const st = fs.statSync(full);
      return {
        id,
        file: full,
        jsonPath,
        sourceFile: `${group.dir}/${f}`,
        size: st.size,
        ext: path.extname(f).toLowerCase(),
        hasJson: fs.existsSync(jsonPath),
      };
    })
    .filter((x) => x.size <= 2 * 1024 * 1024);
  files.sort((a, b) => {
    if (group.preferPdf) {
      const ap = a.ext === '.pdf' ? 0 : 1;
      const bp = b.ext === '.pdf' ? 0 : 1;
      if (ap !== bp) return ap - bp;
    }
    return a.size - b.size || a.id.localeCompare(b.id);
  });
  return files.slice(0, n);
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(800);
  await page.locator('input[type="email"], input[type="text"], input:not([type])').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  const submit = page.getByRole('button', { name: /đăng nhập|login/i });
  if ((await submit.count()) > 0) await submit.first().click();
  else await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(2000);
  if (/login/i.test(page.url())) throw new Error('Login fail');
}

async function listDatasets(api) {
  const all = [];
  for (let page = 1; page <= 30; page++) {
    const res = await api.get(`${BASE}/api/v1/datasets?page=${page}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = Array.isArray(body?.data) ? body.data : [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function listChats(api) {
  const all = [];
  for (let page = 1; page <= 20; page++) {
    const res = await api.get(`${BASE}/api/v1/chats?page=${page}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = Array.isArray(body?.data) ? body.data : [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function findOrCreateDataset(api, name) {
  const all = await listDatasets(api);
  const hit = all.find((d) => d.name === name);
  if (hit) return { id: hit.id, created: false, name };
  const res = await api.post(`${BASE}/api/v1/datasets`, { data: { name, scope: 'personal' } });
  const body = await res.json().catch(() => ({}));
  const id = body?.data?.id || body?.id;
  if (!id) throw new Error('Tạo dataset fail: ' + JSON.stringify(body).slice(0, 300));
  return { id, created: true, name };
}

async function findOrCreateAssistant(api, name, datasetId) {
  const chats = await listChats(api);
  const hit = chats.find((c) => c.name === name);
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
      // cố gắng gắn dataset nếu tạo chỉ có name
      if (!data.dataset_ids && !data.datasets && !data.kb_ids) {
        await api.put(`${BASE}/api/v1/chats/${id}`, {
          data: { name, dataset_ids: [datasetId] },
        }).catch(() => {});
      }
      return { id, created: true, name, payload: data };
    }
  }
  // fallback: có thể server đã auto-tạo trợ lý khi tạo dataset
  const again = await listChats(api);
  const auto = again.find((c) => c.name === name || (c.name || '').includes(name));
  if (auto) return { id: auto.id, created: false, name: auto.name, note: 'found-after-create' };
  return { id: null, created: false, name, warning: 'Không tạo được trợ lý qua API — dataset vẫn giữ để check manual' };
}

async function listDocuments(api, datasetId) {
  const res = await api.get(`${BASE}/api/v1/datasets/${datasetId}/documents`);
  const body = await res.json().catch(() => ({}));
  return body?.data?.docs || [];
}

async function uploadIfMissing(api, datasetId, fileInfo) {
  const docs = await listDocuments(api, datasetId);
  const existing = docs.find((d) => d.name === path.basename(fileInfo.file) || d.location === path.basename(fileInfo.file));
  if (existing) return { docId: existing.id, uploaded: false };
  const res = await api.post(`${BASE}/api/v1/datasets/${datasetId}/documents`, {
    multipart: {
      file: {
        name: path.basename(fileInfo.file),
        mimeType: mimeFor(fileInfo.file),
        buffer: fs.readFileSync(fileInfo.file),
      },
    },
  });
  const body = await res.json().catch(() => ({}));
  const docId = Array.isArray(body?.data) ? body.data[0]?.id : body?.data?.id;
  if (!docId) {
    const msg = JSON.stringify(body).slice(0, 300);
    const unsupported = /not been supported|không hỗ trợ|unsupported/i.test(msg);
    return { docId: null, uploaded: false, error: msg, unsupported };
  }
  return { docId, uploaded: true };
}

async function ingest(api, docIds) {
  const res = await api.post(`${BASE}/api/v1/documents/ingest`, {
    data: { doc_ids: docIds, run: 1 },
  });
  return res.json().catch(() => ({}));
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
      if (run === 'DONE' || Number(d.progress) >= 1) {
        done[id] = { ok: true, doc: d };
        pending.delete(id);
      } else if (run === 'FAIL') {
        done[id] = { ok: false, doc: d };
        pending.delete(id);
      }
    }
    if (pending.size) await new Promise((r) => setTimeout(r, POLL_MS));
  }
  for (const id of pending) done[id] = { ok: false, timeout: true };
  return { done, waitedMs: Date.now() - t0 };
}

async function fetchChunks(api, datasetId, docId) {
  return fetchAllChunks(api, BASE, datasetId, docId);
}

async function shotUiChunks(page, datasetId, docId, runId, fileId) {
  const url = `${BASE}/portal/thu-muc/${datasetId}/tai-lieu/${docId}/chunks`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
  await page.waitForTimeout(1000);
  const shot = path.join(EVIDENCE_DIR, `${runId}__${fileId}__ui-chunks.png`);
  return captureChunksPanel(page, shot);
}

async function main() {
  const { headed, perGroup, onlySlugs } = parseArgs();
  fs.mkdirSync(RESULT_DIR, { recursive: true });
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  fs.mkdirSync(EXTRACTED, { recursive: true });

  const groups = GROUPS.filter((g) => !onlySlugs || onlySlugs.includes(g.slug));
  const runId = stamp();
  const account = parseAccount(ACCOUNT_MD);

  console.log(`[Casey] OCR-by-group KEEP ${runId}`);
  console.log(`[Casey] Nhóm: ${groups.map((g) => g.slug).join(', ')} · ${perGroup} file nhẹ/nhóm`);
  console.log(`[Casey] GIỮ dataset/trợ lý KEEP/auto — không hard-delete sau batch`);

  const browser = await chromium.launch({ channel: 'chrome', headless: !headed });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  const report = {
    runId,
    startedAt: new Date().toISOString(),
    mode: 'keep-per-group',
    groups: [],
    kept: [],
  };

  /**
   * `E-02` — dấu vân tay môi trường, in ra TRƯỚC khi tốn thời gian chạy.
   * Lumina có nhiều hệ cùng sống, khác dữ liệu và khác cả sơ đồ route. Chạy nhầm hệ không làm
   * script chết — nó cho ra một báo cáo hợp lý và sai.
   */
  report.vanTay = dauVanTay({ baseUrl: BASE, taiKhoan: account.user.email, runId });
  console.log('[Casey] ' + dongLog(report.vanTay));
  xacNhanDungHe(BASE, process.env.LUMINA_TARGET_DU_KIEN);

  /**
   * `E-01b` — gom text bóc tách của TỪNG file theo đúng thứ tự chạy, để kiểm vệ sinh trước khi
   * chốt báo cáo. Với OCR, phép kiểm "trùng liền kề" đặc biệt có ý nghĩa: hai file liên tiếp bóc
   * ra text giống hệt nhau nghĩa là đang đọc lại chunk của file trước, không phải hai file giống nhau.
   */
  const mauVeSinh = [];

  try {
    await login(page, account.user.email, account.user.password);
    const token = await page.evaluate(
      () => localStorage.getItem('Authorization') || localStorage.getItem('token')
    );
    const api = withAuth(context.request, token);

    for (const g of groups) {
      const names = keepNames(g.slug);
      const files = pickLightFiles(g, perGroup);
      console.log(`\n=== NHÓM ${g.label} (${g.slug}) — ${files.length} file ===`);
      console.log(`  dataset=${names.dataset}`);
      console.log(`  assistant=${names.assistant}`);
      console.log(`  files=${files.map((f) => `${f.id}(${Math.round(f.size / 1024)}KB)`).join(', ')}`);

      const groupReport = {
        slug: g.slug,
        label: g.label,
        datasetName: names.dataset,
        assistantName: names.assistant,
        files: [],
      };

      if (!files.length) {
        groupReport.error = 'Không có file phù hợp';
        report.groups.push(groupReport);
        continue;
      }

      const ds = await findOrCreateDataset(api, names.dataset);
      const asst = await findOrCreateAssistant(api, names.assistant, ds.id);
      groupReport.datasetId = ds.id;
      groupReport.datasetCreated = ds.created;
      groupReport.assistantId = asst.id;
      groupReport.assistantCreated = asst.created;
      groupReport.assistantWarning = asst.warning || null;
      report.kept.push({ dataset: names.dataset, assistant: names.assistant, datasetId: ds.id, assistantId: asst.id });

      const docMap = {};
      for (const f of files) {
        try {
          const up = await uploadIfMissing(api, ds.id, f);
          if (!up.docId) {
            docMap[f.id] = { ...f, docId: null, uploaded: false, error: up.error, unsupported: up.unsupported };
            console.log(`  upload ${f.id}: SKIP/FAIL ${up.error}`);
            continue;
          }
          docMap[f.id] = { ...f, docId: up.docId, uploaded: up.uploaded };
          console.log(`  upload ${f.id}: ${up.uploaded ? 'NEW' : 'EXISTS'} docId=${up.docId}`);
        } catch (e) {
          docMap[f.id] = { ...f, docId: null, uploaded: false, error: String(e.message || e) };
          console.log(`  upload ${f.id}: ERROR ${e.message}`);
        }
      }

      const needIngest = Object.values(docMap)
        .filter((x) => x.docId)
        .map((x) => x.docId);
      const uniqueIds = [...new Set(needIngest)];
      let waited = { done: {}, waitedMs: 0 };
      if (uniqueIds.length) {
        const inBody = await ingest(api, uniqueIds);
        console.log(`  ingest code=${inBody?.code} msg=${inBody?.message || ''}`);
        waited = await waitDocsDone(api, ds.id, uniqueIds, READY_MS);
        console.log(`  wait ${waited.waitedMs}ms`);
      } else {
        console.log('  không có file upload được — bỏ ingest');
      }

      for (const f of files) {
        const info = docMap[f.id];
        const startedAt = new Date().toISOString();
        let status = 'BLOCKED';
        let actual = '';
        let metrics = null;
        // Text bóc tách được, hoisted ra scope này để `E-01b` gom mẫu ở cuối vòng lặp.
        // `hyp` bên dưới nằm trong block con, tới chỗ push thì đã ra khỏi tầm nhìn.
        let textBocTach = '';
        const evidence = [];
        const steps = [
          { step: 'Dataset/trợ lý theo nhóm', result: 'PASS', note: `${names.dataset} / ${names.assistant}` },
        ];

        if (!info?.docId) {
          status = info?.unsupported ? 'FAIL' : 'BLOCKED';
          actual = info?.error || 'Upload thất bại';
          steps.push({ step: 'Upload vào dataset nhóm', result: 'FAIL', note: actual });
          const result = {
            idCase: `OCR-${f.id}`,
            group: g.slug,
            groupLabel: g.label,
            datasetName: names.dataset,
            datasetId: ds.id,
            assistantName: names.assistant,
            assistantId: asst.id,
            keepOnSystem: true,
            title: `OCR nhóm ${g.label}: ${f.id}`,
            status,
            actual,
            stepsRun: steps,
            metrics: null,
            evidence: [],
            sourceFile: f.sourceFile,
            startedAt,
            finishedAt: new Date().toISOString(),
          };
          const outFile = path.join(RESULT_DIR, `${result.idCase}-${stamp()}.json`);
          fs.writeFileSync(outFile, JSON.stringify(result, null, 2));
          groupReport.files.push({
            id: f.id,
            status,
            verdict: null,
            cer: null,
            matchPercent: null,
            resultFile: path.basename(outFile),
          });
          console.log(`  → ${f.id} ${status} | ${actual.slice(0, 80)}`);
          continue;
        }

        const w = waited.done[String(info.docId)] || {};
        steps.push({
          step: 'Upload vào dataset nhóm',
          result: 'PASS',
          note: info.uploaded ? 'new' : 'reused',
        });
        steps.push({
          step: 'Chờ DONE',
          result: w.ok ? 'PASS' : 'FAIL',
          note: `run=${w.doc?.run} progress=${w.doc?.progress} chunks=${w.doc?.chunk_count}`,
        });

        if (!w.ok) {
          status = w.doc && String(w.doc.run).toUpperCase() === 'FAIL' ? 'FAIL' : 'BLOCKED';
          actual = `File chưa DONE trong dataset nhóm. ${steps[steps.length - 1].note}`;
        } else {
          const cap = await shotUiChunks(page, ds.id, info.docId, runId, f.id).catch(() => null);
          if (cap && cap.shots) {
            evidence.push(...cap.shots);
            steps.push({
              step: 'Chụp UI Kết quả khối (scroll hết panel)',
              result: 'PASS',
              note: `${cap.shots.length} ảnh, cuộn ${cap.scrollHeight}px, UI ${stripHtml(cap.uiText || '').length} ký tự`,
            });
          }
          const chunks = await fetchChunks(api, ds.id, info.docId);
          const apiText = chunks.ok ? stripHtml(chunks.text) : '';
          const uiText = cap ? stripHtml(cap.uiText || '') : '';
          const hyp = uiText.length > apiText.length ? uiText : apiText;
          textBocTach = hyp;
          steps.push({
            step: 'Lấy chunk (API phân trang + UI sau scroll)',
            result: hyp.trim() ? 'PASS' : 'FAIL',
            note: `API ${apiText.length} / UI ${uiText.length} ký tự, chunks=${chunks.chunkCount || 0}`,
          });
          if (!hyp.trim()) {
            status = 'FAIL';
            actual = 'DONE nhưng không lấy được text chunk (API+UI sau scroll)';
          } else if (g.scoreCer && info.hasJson) {
            fs.writeFileSync(path.join(EXTRACTED, `${f.id}.txt`), hyp, 'utf8');
            const meta = JSON.parse(fs.readFileSync(info.jsonPath, 'utf8'));
            metrics = scoreDoc(meta, hyp);
            const matchPct = Math.max(0, (1 - metrics.cer) * 100).toFixed(2);
            actual = `Khớp ~${matchPct.replace('.', ',')}%. CER ${pct(metrics.cer)}, WER ${pct(metrics.wer)}, mất dấu ${pct(metrics.diacriticLoss)}. ${metrics.verdict}.`;
            steps.push({ step: 'Đối chiếu JSON gốc', result: 'PASS', note: actual });
            status = 'PASS';
          } else {
            status = 'PASS';
            actual = `DONE, có ${chunks.chunkCount || 0} chunk / ${hyp.length} ký tự. Nhóm này không chấm CER (không có / không dùng GT plainText). Giữ trong ${names.dataset}.`;
            steps.push({ step: 'Ghi nhận nội dung', result: 'PASS', note: actual });
          }
        }

        const result = {
          idCase: `OCR-${f.id}`,
          group: g.slug,
          groupLabel: g.label,
          datasetName: names.dataset,
          datasetId: ds.id,
          assistantName: names.assistant,
          assistantId: asst.id,
          keepOnSystem: true,
          title: `OCR nhóm ${g.label}: ${f.id}`,
          status,
          actual,
          stepsRun: steps,
          metrics: metrics
            ? {
                cer: metrics.cer,
                wer: metrics.wer,
                diacriticLoss: metrics.diacriticLoss,
                matchPercent: Number(Math.max(0, (1 - metrics.cer) * 100).toFixed(2)),
                verdict: metrics.verdict,
                keyFacts: metrics.keyFacts,
                cells: metrics.cells,
              }
            : null,
          evidence,
          sourceFile: info.sourceFile,
          startedAt,
          finishedAt: new Date().toISOString(),
        };
        const outFile = path.join(RESULT_DIR, `${result.idCase}-${stamp()}.json`);
        fs.writeFileSync(outFile, JSON.stringify(result, null, 2));
        mauVeSinh.push({ id: f.id, text: textBocTach });
        groupReport.files.push({
          id: f.id,
          status,
          verdict: metrics?.verdict || null,
          cer: metrics?.cer ?? null,
          matchPercent: result.metrics?.matchPercent ?? null,
          resultFile: path.basename(outFile),
        });
        console.log(
          `  → ${f.id} ${status}` +
            (metrics ? ` | ${metrics.verdict} CER=${pct(metrics.cer)}` : '')
        );
      }

      report.groups.push(groupReport);
    }
  } catch (e) {
    report.fatal = String(e.stack || e);
    console.error('[Casey] FATAL', e);
  } finally {
    await browser.close().catch(() => {});
    report.finishedAt = new Date().toISOString();

    /**
     * `E-01b` — kiểm vệ sinh trên text bóc tách, TRƯỚC khi chốt báo cáo.
     * Không sạch thì đánh dấu `INVALIDATED`: báo cáo vẫn ghi để làm bằng chứng cho lỗi dụng cụ,
     * nhưng cảnh báo nằm ở ĐẦU file và mọi số CER bên dưới không được đem đi trích.
     */
    const veSinh = kiemVeSinh(mauVeSinh);
    report.veSinh = { sach: veSinh.sach, soCanhBao: veSinh.soCanhBao, canhBao: veSinh.canhBao };
    console.log('[Casey] ' + veSinh.tomTat());
    if (!veSinh.sach) {
      report.invalidated =
        `INVALIDATED: phép đo không đáng tin — ${veSinh.soCanhBao}/${mauVeSinh.length} mẫu có dấu hiệu lỗi dụng cụ. ` +
        'Số CER/WER bên dưới KHÔNG được trích. Sửa dụng cụ đo rồi chạy lại.';
      console.log('[Casey] ⛔ ' + report.invalidated);
      for (const c of veSinh.canhBao.slice(0, 12)) {
        console.log(`      ${c.loai} · ${c.id} · ${c.chiTiet}`);
      }
    }

    const lines = [];
    if (report.invalidated) {
      lines.push(
        '> # ⛔ KẾT QUẢ KHÔNG DÙNG ĐƯỢC — ĐỪNG TRÍCH SỐ TỪ FILE NÀY',
        '>',
        '> ' + report.invalidated,
        '>',
        '> Đây là lỗi **công cụ đo**, không phải kết luận về chất lượng OCR.',
        ''
      );
    }
    if (report.vanTay) lines.push(khoiMarkdown(report.vanTay));
    if (report.veSinh && !report.veSinh.sach) {
      lines.push('## Vệ sinh dữ liệu (`E-01b`)', '', '| File | Dấu hiệu | Chi tiết |', '|---|---|---|');
      for (const c of report.veSinh.canhBao.slice(0, 40)) {
        lines.push(`| \`${c.id}\` | \`${c.loai}\` | ${c.chiTiet} |`);
      }
      lines.push('');
    }
    lines.push(
      `# Báo cáo OCR theo nhóm (KEEP)`,
      `- Run: ${runId}`,
      `- Mode: 1 nhóm = 1 dataset KEEP + 1 trợ lý auto — **không xóa**`,
      `- Bỏ: 08-nghintrang`,
      '',
      '## Bộ giữ lại trên hệ thống (check manual / đưa dev)',
      ...report.kept.map(
        (k) => `- Dataset \`${k.dataset}\` (\`${k.datasetId}\`) · Trợ lý \`${k.assistant}\` (\`${k.assistantId || 'n/a'}\`)`
      ),
      '',
      '## Chi tiết'
    );
    for (const g of report.groups) {
      lines.push(`### ${g.label} (\`${g.slug}\`)`);
      lines.push(`- Dataset: \`${g.datasetName}\` · Assistant: \`${g.assistantName}\``);
      for (const f of g.files || []) {
        lines.push(
          `- ${f.id}: ${f.status}` +
            (f.cer != null ? ` · CER ${pct(f.cer)} · khớp ${String(f.matchPercent).replace('.', ',')}% · ${f.verdict}` : '')
        );
      }
      lines.push('');
    }
    const md = path.join(RESULT_DIR, `BATCH-REPORT-OCR-KEEP-${runId}.md`);
    fs.writeFileSync(md, lines.join('\n'), 'utf8');
    fs.writeFileSync(path.join(RESULT_DIR, `BATCH-REPORT-OCR-KEEP-${runId}.json`), JSON.stringify(report, null, 2));
    console.log(`[Casey] Báo cáo: ${md}`);
    console.log('[Casey] ĐÃ GIỮ dataset/trợ lý trên hệ thống — không cleanup KEEP/auto');
  }
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(2);
  });
}
