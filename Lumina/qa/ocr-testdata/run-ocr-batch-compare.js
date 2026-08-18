'use strict';
/**
 * Batch OCR theo NHÓM (PROMPT-ocr-cao-anh.md):
 * - Mỗi nhóm: 1 dataset QA-AUTOTEST-OCR-KEEP-<slug> + 1 trợ lý QA-AUTOTEST-OCR-auto-<slug>
 * - Upload tối đa N file nhẹ nhất vào CÙNG dataset → ingest → chấm CER
 * - Evidence chỉ lúc đối chiếu khớp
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

const ROOT = __dirname;
const OUT = path.join(ROOT, 'out');
const EXTRACTED = path.join(ROOT, 'extracted');
const RESULT_DIR = path.resolve(ROOT, '..', '..', 'results', 'full-suite');
const EVIDENCE_DIR = path.join(RESULT_DIR, 'evidence-ocr-compare');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina.qctechnology.vn';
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
    if (m[1].toLowerCase() === 'email') acc[section].email = m[2].trim();
    else acc[section].password = m[2].trim();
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

function writeCompareEvidence(page, runId, fileId, meta, hyp, metrics, sourceFile) {
  const escape = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const matchPct = Math.max(0, (1 - metrics.cer) * 100).toFixed(2).replace('.', ',') + '%';
  const htmlPath = path.join(EVIDENCE_DIR, `${runId}__${fileId}__compare.html`);
  const html = `<!doctype html><meta charset="utf-8"><title>${escape(fileId)}</title>
  <body style="font-family:Segoe UI,Arial;margin:20px">
  <h1>Đối chiếu ${escape(fileId)} — ${escape(metrics.verdict)} — khớp ~${matchPct} — CER ${pct(metrics.cer)}</h1>
  <div>${escape(sourceFile)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
    <div><h3>JSON gốc</h3><pre style="white-space:pre-wrap;border:1px solid #ccc;padding:8px;max-height:480px;overflow:auto">${escape(meta.groundTruth.plainText)}</pre></div>
    <div><h3>Bóc tách hệ thống</h3><pre style="white-space:pre-wrap;border:1px solid #ccc;padding:8px;max-height:480px;overflow:auto">${escape(hyp)}</pre></div>
  </div></body>`;
  fs.writeFileSync(htmlPath, html, 'utf8');
  return htmlPath;
}

async function main() {
  const { headed, perGroup, onlySlugs } = parseArgs();
  fs.mkdirSync(RESULT_DIR, { recursive: true });
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  fs.mkdirSync(EXTRACTED, { recursive: true });

  const groups = GROUPS.filter((g) => !onlySlugs || onlySlugs.includes(g.slug));
  const runId = stamp();
  const account = parseAccount(path.join(ROOT, 'account.md'));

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
          const chunks = await fetchChunks(api, ds.id, info.docId);
          steps.push({
            step: 'Lấy chunk',
            result: chunks.ok ? 'PASS' : 'FAIL',
            note: chunks.ok ? `${chunks.chunkCount} chunks` : 'empty',
          });
          if (!chunks.ok) {
            status = 'FAIL';
            actual = 'DONE nhưng không lấy được text chunk';
          } else if (g.scoreCer && info.hasJson) {
            fs.writeFileSync(path.join(EXTRACTED, `${f.id}.txt`), chunks.text, 'utf8');
            const meta = JSON.parse(fs.readFileSync(info.jsonPath, 'utf8'));
            metrics = scoreDoc(meta, chunks.text);
            const matchPct = Math.max(0, (1 - metrics.cer) * 100).toFixed(2);
            actual = `Khớp ~${matchPct.replace('.', ',')}%. CER ${pct(metrics.cer)}, WER ${pct(metrics.wer)}, mất dấu ${pct(metrics.diacriticLoss)}. ${metrics.verdict}.`;
            steps.push({ step: 'Đối chiếu JSON gốc', result: 'PASS', note: actual });
            const htmlPath = writeCompareEvidence(page, runId, f.id, meta, chunks.text, metrics, info.sourceFile);
            await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'domcontentloaded' });
            await page.waitForTimeout(300);
            const shot = path.join(EVIDENCE_DIR, `${runId}__${f.id}__compare.png`);
            await page.screenshot({ path: shot, fullPage: true });
            evidence.push(shot, htmlPath);
            status = 'PASS';
          } else {
            status = 'PASS';
            actual = `DONE, có ${chunks.chunkCount} chunk / ${chunks.text.length} ký tự. Nhóm này không chấm CER (không có / không dùng GT plainText). Giữ trong ${names.dataset}.`;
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
    const lines = [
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
      '## Chi tiết',
    ];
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

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
