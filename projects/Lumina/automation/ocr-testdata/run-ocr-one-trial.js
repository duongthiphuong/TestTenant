'use strict';
/**
 * Chạy THỬ 1 case OCR nghiêm túc:
 * - Upload → ingest → DONE → lấy chunk → đối chiếu JSON
 * - Evidence CHỈ lúc đối chiếu khớp (HTML so sánh GT vs extracted + CER), không chụp upload
 * - DELETE dataset (+ sweeper QA-AUTOTEST*) sau case
 *
 *   node run-ocr-one-trial.js
 *   node run-ocr-one-trial.js --file=03-in/PRT-03.pdf
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { scoreDoc } = require('./verify');
// Toàn vẹn phép đo dùng chung — E-01b và E-02. Đặt ở shared/ chứ không copy (D-03).
const { laChuoiMau } = require('../../../../shared/measurement-integrity/ve-sinh');
const { dauVanTay, dongLog, xacNhanDungHe } = require('../../../../shared/measurement-integrity/dau-van-tay');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const OUT = path.join(ROOT, 'out');
const RESULT_DIR = path.resolve(ROOT, '..', '..', 'reports', 'full-suite');
const EVIDENCE_DIR = path.join(RESULT_DIR, 'evidence-ocr-compare');
const BASE = require('./base-url').layBaseUrl();
const READY_MS = 180000;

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

function authHeaders(token) {
  if (!token) return {};
  if (token.length > 40) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

function mimeFor(fp) {
  const e = path.extname(fp).toLowerCase();
  if (e === '.pdf') return 'application/pdf';
  if (e === '.png') return 'image/png';
  if (e === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (e === '.xlsx') return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return 'image/jpeg';
}

function isQaName(name) {
  return /^(QA-AUTOTEST|QA-SCRIPT|QA-Test\b|Trợ lý AI QA-AUTOTEST)/i.test(String(name || ''));
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[type="text"], input:not([type])').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  const btn = page.getByRole('button', { name: /đăng nhập|login/i });
  if ((await btn.count()) > 0) await btn.first().click();
  else await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(2000);
  if (/login/i.test(page.url())) throw new Error('Login fail');
}

async function api(request, headers) {
  return {
    get: (url) => request.get(url, { headers }),
    post: (url, opts = {}) =>
      request.post(url, { ...opts, headers: { ...headers, ...(opts.headers || {}) } }),
    del: (url, opts = {}) =>
      request.delete(url, { ...opts, headers: { ...headers, ...(opts.headers || {}) } }),
    raw: request,
    headers,
  };
}

async function listDatasets(client) {
  const all = [];
  for (let page = 1; page <= 30; page++) {
    const res = await client.get(`${BASE}/api/v1/datasets?page=${page}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const chunk = Array.isArray(body?.data) ? body.data : [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

/** Xóa thật: DELETE /api/v1/datasets body {ids:[...]} — không dùng /datasets/{id} (fake 200). */
async function hardDeleteDatasetIds(client, ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 20) {
    const batch = ids.slice(i, i + 20);
    const res = await client.del(`${BASE}/api/v1/datasets`, {
      headers: { 'Content-Type': 'application/json' },
      data: { ids: batch },
    });
    const body = await res.json().catch(() => ({}));
    out.push({ ids: batch, status: res.status(), body });
  }
  return out;
}

async function sweeperAllQa(client) {
  const all = await listDatasets(client);
  const targets = all.filter((d) => isQaName(d.name));
  const out = [];
  if (targets.length) {
    const del = await hardDeleteDatasetIds(
      client,
      targets.map((d) => d.id)
    );
    out.push({ type: 'datasets', count: targets.length, names: targets.map((d) => d.name), del });
  }
  for (let page = 1; page <= 10; page++) {
    const res = await client.get(`${BASE}/api/v1/chats?page=${page}&page_size=100`);
    const body = await res.json().catch(() => ({}));
    const list = Array.isArray(body?.data) ? body.data : [];
    if (!list.length) break;
    for (const item of list) {
      if (!isQaName(item.name)) continue;
      const r = await client.del(`${BASE}/api/v1/chats/${item.id}`);
      out.push({ type: 'chat', id: item.id, name: item.name, status: r.status() });
    }
    if (list.length < 100) break;
  }
  return out;
}

async function waitDone(client, dsId, docId) {
  const t0 = Date.now();
  let last = null;
  while (Date.now() - t0 < READY_MS) {
    const res = await client.get(`${BASE}/api/v1/datasets/${dsId}/documents`);
    const body = await res.json().catch(() => ({}));
    const docs = body?.data?.docs || [];
    last = docs.find((d) => String(d.id) === String(docId)) || docs[0];
    const run = String(last?.run || '').toUpperCase();
    if (run === 'DONE' || Number(last?.progress) >= 1) {
      return { ok: true, doc: last, waitedMs: Date.now() - t0 };
    }
    if (run === 'FAIL') return { ok: false, error: true, doc: last, waitedMs: Date.now() - t0 };
    await new Promise((r) => setTimeout(r, 4000));
  }
  return { ok: false, timeout: true, doc: last, waitedMs: Date.now() - t0 };
}

async function fetchChunks(client, dsId, docId) {
  const urls = [
    `${BASE}/api/v1/datasets/${dsId}/documents/${docId}/chunks?page=1&page_size=200`,
    `${BASE}/api/v1/datasets/${dsId}/chunks?document_id=${docId}&page=1&page_size=200`,
  ];
  for (const url of urls) {
    const res = await client.get(url);
    const body = await res.json().catch(() => ({}));
    if (res.status() !== 200 || body?.code !== 0) continue;
    const chunks = body?.data?.chunks || (Array.isArray(body?.data) ? body.data : []);
    if (!chunks.length) continue;
    const text = chunks.map((c) => c.content_with_weight || c.content || c.text || '').filter(Boolean).join('\n');
    if (text.trim()) return { ok: true, text, chunkCount: chunks.length };
  }
  return { ok: false, text: '', chunkCount: 0 };
}

function writeCompareHtml(filePath, meta, hyp, metrics, sourceFile) {
  const escape = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const matchPct = Math.max(0, (1 - metrics.cer) * 100).toFixed(2).replace('.', ',') + '%';
  const missingFacts = (metrics.keyFacts.missing || []).map((x) => `<li>${escape(x)}</li>`).join('') || '<li>(không)</li>';
  const missingCells = metrics.cells?.missing?.length
    ? metrics.cells.missing.map((x) => `<li>${escape(x)}</li>`).join('')
    : '<li>(không / không có bảng)</li>';
  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Đối chiếu OCR ${escape(meta.id)}</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;margin:24px;color:#111}
h1{font-size:20px;margin:0 0 8px}
.meta{color:#444;margin-bottom:16px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.box{border:1px solid #ccc;border-radius:8px;padding:12px;background:#fafafa;max-height:420px;overflow:auto;white-space:pre-wrap;font-size:13px;line-height:1.45}
.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}
.card{border:1px solid #ddd;border-radius:8px;padding:12px;background:#fff}
.card b{display:block;font-size:22px;margin-top:4px}
.verdict{font-size:18px;font-weight:700;padding:10px 14px;border-radius:8px;display:inline-block;margin:8px 0 16px}
.ok{background:#e8f7ee;color:#0b6b2d}.bad{background:#fdecec;color:#9b1c1c}.mid{background:#fff6e5;color:#8a5a00}
.label{font-size:12px;color:#666;text-transform:uppercase;letter-spacing:.03em}
</style></head><body>
<h1>Evidence đối chiếu bóc tách — ${escape(meta.id)}</h1>
<div class="meta">File: ${escape(sourceFile)} · Loại: ${escape(meta.docType)} · Độ khó: d${meta.difficulty} · Thời điểm: ${new Date().toISOString()}</div>
<div class="verdict ${metrics.verdict === 'XUẤT SẮC' || metrics.verdict === 'ĐẠT' ? 'ok' : metrics.verdict === 'TẠM ĐƯỢC' ? 'mid' : 'bad'}">Đánh giá: ${escape(metrics.verdict)} · Khớp ~${matchPct} · CER ${pct(metrics.cer)}</div>
<div class="metrics">
  <div class="card"><span class="label">CER (thấp = tốt)</span><b>${pct(metrics.cer)}</b></div>
  <div class="card"><span class="label">WER</span><b>${pct(metrics.wer)}</b></div>
  <div class="card"><span class="label">Mất dấu</span><b>${pct(metrics.diacriticLoss)}</b></div>
  <div class="card"><span class="label">Sự kiện then chốt</span><b>${metrics.keyFacts.found}/${metrics.keyFacts.total}</b></div>
</div>
${metrics.cells ? `<div class="card" style="margin-bottom:16px"><span class="label">Ô bảng</span><b>${metrics.cells.found}/${metrics.cells.total} (${pct(metrics.cells.ratio)})</b></div>` : ''}
<div class="grid">
  <div><div class="label">Giá trị gốc (JSON groundTruth.plainText)</div><div class="box">${escape(meta.groundTruth.plainText)}</div></div>
  <div><div class="label">Kết quả bóc tách từ hệ thống (chunks)</div><div class="box">${escape(hyp)}</div></div>
</div>
<div style="margin-top:16px" class="grid">
  <div><div class="label">Sự kiện then chốt thiếu</div><div class="box"><ul>${missingFacts}</ul></div></div>
  <div><div class="label">Ô bảng thiếu (mẫu)</div><div class="box"><ul>${missingCells}</ul></div></div>
</div>
</body></html>`;
  fs.writeFileSync(filePath, html, 'utf8');
}

(async () => {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  fs.mkdirSync(RESULT_DIR, { recursive: true });

  const arg = process.argv.find((a) => a.startsWith('--file='));
  const rel = arg ? arg.split('=')[1] : '03-in/PRT-03.pdf'; // file nhẹ, trước đã OCR tốt — trial có ý nghĩa
  const filePath = path.join(OUT, rel);
  const id = path.basename(rel, path.extname(rel));
  const jsonPath = path.join(path.dirname(filePath), id + '.json');
  if (!fs.existsSync(filePath) || !fs.existsSync(jsonPath)) {
    throw new Error('Thiếu file/json: ' + rel);
  }

  const runId = stamp();
  const caseId = `OCR-TRIAL-${id}`;
  const dsName = `QA-AUTOTEST-OCR-${id}-${runId}`;
  const acc = parseAccount(ACCOUNT_MD);

  // `E-02` — dấu vân tay môi trường + chặn chạy nhầm hệ, TRƯỚC khi dựng browser.
  const vanTay = dauVanTay({ baseUrl: BASE, taiKhoan: acc.user.email, runId });
  console.log('[Casey] ' + dongLog(vanTay));
  xacNhanDungHe(BASE, process.env.LUMINA_TARGET_DU_KIEN);

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();

  let client = null;
  let datasetId = null;
  const result = {
    idCase: caseId,
    title: `Trial đối chiếu OCR ${id}`,
    status: 'BLOCKED',
    stepsRun: [],
    evidence: [],
    cleanup: {},
  };

  try {
    await login(page, acc.user.email, acc.user.password);
    const token = await page.evaluate(
      () => localStorage.getItem('Authorization') || localStorage.getItem('token')
    );
    client = await api(ctx.request, authHeaders(token));

    // Sweeper trước
    result.cleanup.before = await sweeperAllQa(client);
    console.log('[Casey] Sweeper trước:', result.cleanup.before.length);

    const created = await client.post(`${BASE}/api/v1/datasets`, {
      data: { name: dsName, scope: 'personal' },
    });
    const cBody = await created.json();
    datasetId = cBody?.data?.id || cBody?.id;
    if (!datasetId) throw new Error('Không tạo dataset');

    const up = await client.post(`${BASE}/api/v1/datasets/${datasetId}/documents`, {
      multipart: {
        file: { name: path.basename(filePath), mimeType: mimeFor(filePath), buffer: fs.readFileSync(filePath) },
      },
    });
    const upBody = await up.json();
    const docId = Array.isArray(upBody?.data) ? upBody.data[0]?.id : upBody?.data?.id;
    result.stepsRun.push({ step: 'Upload', result: docId ? 'PASS' : 'FAIL', note: `docId=${docId}` });
    if (!docId) throw new Error('Upload fail');

    const ingest = await client.post(`${BASE}/api/v1/documents/ingest`, {
      data: { doc_ids: [docId], run: 1 },
    });
    const inBody = await ingest.json();
    result.stepsRun.push({ step: 'Ingest', result: inBody?.code === 0 ? 'PASS' : 'FAIL', note: JSON.stringify(inBody).slice(0, 120) });
    if (inBody?.code !== 0) throw new Error('Ingest fail');

    const waited = await waitDone(client, datasetId, docId);
    result.stepsRun.push({
      step: 'Chờ DONE',
      result: waited.ok ? 'PASS' : 'FAIL',
      note: `waited=${waited.waitedMs} run=${waited.doc?.run} chunks=${waited.doc?.chunk_count}`,
    });
    if (!waited.ok) throw new Error('Không DONE: ' + JSON.stringify(waited.doc?.progress_msg || waited).slice(0, 200));

    const chunks = await fetchChunks(client, datasetId, docId);
    result.stepsRun.push({
      step: 'Lấy chunk bóc tách',
      result: chunks.ok ? 'PASS' : 'FAIL',
      note: chunks.ok ? `${chunks.chunkCount} chunks, ${chunks.text.length} chars` : 'empty',
    });
    if (!chunks.ok) throw new Error('Không lấy được chunk text');

    /**
     * `E-01b` — phiên bản một mẫu.
     *
     * Runner này chỉ chạy MỘT tài liệu nên hai phép kiểm cần nhiều mẫu (trùng liền kề, ngắn bất
     * thường so với trung vị) không áp được — phép kiểm còn lại vẫn áp được và vẫn là phép kiểm
     * quan trọng nhất: text bóc tách có phải trạng thái trung gian trá hình không.
     *
     * Chấm CER trên một chuỗi placeholder cho ra một con số CER hoàn toàn hợp lệ về mặt số học và
     * hoàn toàn vô nghĩa về mặt nội dung — đúng dạng hỏng mà `E-04` gọi là `INVALIDATED`.
     */
    const dangChuoiMau = laChuoiMau(chunks.text);
    if (dangChuoiMau) {
      result.invalidated =
        `INVALIDATED: text bóc tách là "${dangChuoiMau}", không phải nội dung tài liệu. ` +
        'Không chấm CER/WER trên chuỗi này.';
      result.status = 'INVALIDATED';
      console.log('[Casey] ⛔ ' + result.invalidated);
      throw new Error(result.invalidated);
    }

    const meta = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const metrics = scoreDoc(meta, chunks.text);
    const matchPct = Math.max(0, (1 - metrics.cer) * 100).toFixed(2);

    // Evidence ONLY at compare step
    const htmlPath = path.join(EVIDENCE_DIR, `${runId}__${id}__compare.html`);
    writeCompareHtml(htmlPath, meta, chunks.text, metrics, rel);
    await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const shot = path.join(EVIDENCE_DIR, `${runId}__${id}__compare.png`);
    await page.screenshot({ path: shot, fullPage: true });
    result.evidence = [shot, htmlPath];
    result.stepsRun.push({
      step: 'Đối chiếu JSON gốc + chụp evidence khớp',
      result: 'PASS',
      note: `CER=${pct(metrics.cer)} khớp~${matchPct.replace('.', ',')}% verdict=${metrics.verdict}`,
    });

    result.status = 'PASS';
    result.metrics = {
      cer: metrics.cer,
      wer: metrics.wer,
      diacriticLoss: metrics.diacriticLoss,
      matchPercent: Number(matchPct),
      verdict: metrics.verdict,
      keyFacts: metrics.keyFacts,
      cells: metrics.cells,
    };
    result.actual = `Khớp ~${matchPct.replace('.', ',')}%. CER ${pct(metrics.cer)}, WER ${pct(metrics.wer)}, mất dấu ${pct(metrics.diacriticLoss)}. ${metrics.verdict}. Sự kiện ${metrics.keyFacts.found}/${metrics.keyFacts.total}.`;
    result.expected = 'Bóc tách khớp ground truth JSON; có evidence so sánh GT vs extracted.';
    console.log('[Casey]', result.actual);
  } catch (e) {
    result.status = 'FAIL';
    result.actual = String(e.message || e);
    console.error('[Casey] FAIL', e);
  } finally {
    // Cleanup bắt buộc: hard-delete dataset case + sweeper toàn bộ QA-*
    if (client && datasetId) {
      try {
        const del = await hardDeleteDatasetIds(client, [datasetId]);
        result.cleanup.caseDelete = del[0];
        console.log('[Casey] HARD DELETE case dataset', JSON.stringify(del[0]?.body));
      } catch (e) {
        result.cleanup.caseDelete = { datasetId, error: e.message };
      }
    }
    if (client) {
      result.cleanup.after = await sweeperAllQa(client);
      console.log('[Casey] Sweeper sau entries:', result.cleanup.after.length);
      const left = (await listDatasets(client)).filter((d) => isQaName(d.name));
      result.cleanup.leftover = left.map((d) => ({ id: d.id, name: d.name }));
      console.log('[Casey] Leftover QA*:', left.length);
      left.forEach((d) => console.log('  LEFT', d.name));
    }
    await browser.close().catch(() => {});
    result.finishedAt = new Date().toISOString();
    result.vanTay = vanTay;
    const outFile = path.join(RESULT_DIR, `${caseId}-${runId}.json`);
    fs.writeFileSync(outFile, JSON.stringify(result, null, 2));
    console.log('[Casey] Result', outFile);
    console.log('[Casey] Evidence', result.evidence);
    if (result.cleanup.leftover?.length) process.exitCode = 1;
  }
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
