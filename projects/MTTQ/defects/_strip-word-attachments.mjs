/**
 * Gỡ attachment ảnh lấy từ Document1.docx (image1.png…image9.png) trên ADO #9074–#9080.
 * Giữ ảnh tự chụp (ou-*.png, probe…).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
let org = 'bpn25106';
for (const line of envTxt.split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
  const o = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_ORG\s*=\s*(.*)$/);
  if (o) org = o[1].trim().replace(/^['"]|['"]$/g, '');
}
if (!pat) throw new Error('Missing AZURE_DEVOPS_PAT');
const auth = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
const project = 'Portal';
const ids = [9074, 9075, 9076, 9077, 9078, 9079, 9080];
const WORD_RE = /^image\d+\.png$/i;

async function ado(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { Authorization: auth, ...(opts.headers || {}) },
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) throw new Error(`ADO ${opts.method || 'GET'} ${url} → ${res.status}: ${text.slice(0, 400)}`);
  return json;
}

const summary = [];

for (const id of ids) {
  const wi = await ado(
    `https://dev.azure.com/${org}/${encodeURIComponent(project)}/_apis/wit/workitems/${id}?$expand=relations&api-version=7.1`,
  );
  const relations = wi.relations || [];
  const toRemove = [];
  const kept = [];
  relations.forEach((rel, idx) => {
    if (rel.rel !== 'AttachedFile') return;
    const name = (rel.attributes?.name || rel.attributes?.comment || '').trim();
    const base = path.basename(name || '');
    // cũng bắt từ URL query fileName=
    let fromUrl = '';
    try {
      const u = new URL(rel.url);
      fromUrl = u.searchParams.get('fileName') || path.basename(u.pathname);
    } catch {
      /* ignore */
    }
    const fileName = base || fromUrl;
    if (WORD_RE.test(fileName) || WORD_RE.test(fromUrl)) {
      toRemove.push({ idx, fileName: fileName || fromUrl, url: rel.url });
    } else if (rel.rel === 'AttachedFile') {
      kept.push(fileName || fromUrl || rel.url);
    }
  });

  // Xóa từ index cao → thấp để không lệch index
  const removed = [];
  for (const item of toRemove.sort((a, b) => b.idx - a.idx)) {
    await ado(
      `https://dev.azure.com/${org}/${encodeURIComponent(project)}/_apis/wit/workitems/${id}?api-version=7.1`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json-patch+json' },
        body: JSON.stringify([{ op: 'remove', path: `/relations/${item.idx}` }]),
      },
    );
    removed.push(item.fileName);
  }

  summary.push({ id, removed, kept, removedCount: removed.length });
  console.log(`#${id}: removed=${removed.join(',') || '(none)'} kept=${kept.join(',') || '(none)'}`);
}

fs.writeFileSync(
  path.join(repo, 'projects/MTTQ/defects/evidence/L-72-ui-bat-buoc/strip-word-attachments.json'),
  JSON.stringify({ at: new Date().toISOString(), summary }, null, 2),
  'utf8',
);
console.log(JSON.stringify({ ok: true, summary }, null, 2));
