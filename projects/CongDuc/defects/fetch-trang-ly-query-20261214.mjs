/**
 * Fetch ADO saved query and list bugs (filter Assigned To Trang Ly if needed).
 * Query: 1a7f1167-e315-491d-ad01-f40904839f03
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));

const API_VERSION = '7.1';
const ADO_PROJECT = 'Portal';
const QUERY_ID = '1a7f1167-e315-491d-ad01-f40904839f03';

function localAuth() {
  const routing = loadRouting();
  let noiDung = '';
  try {
    noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  } catch {}
  let pat = '';
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    pat = m[1].trim();
    if (
      (pat.startsWith('"') && pat.endsWith('"')) ||
      (pat.startsWith("'") && pat.endsWith("'"))
    ) {
      pat = pat.slice(1, -1);
    }
  }
  const org = process.env.AZURE_DEVOPS_ORG || routing.org;
  if (!pat) throw new Error('Thiếu AZURE_DEVOPS_PAT trong .env');
  if (!org) throw new Error('Thiếu AZURE_DEVOPS_ORG');
  return { org, header: `Basic ${Buffer.from(':' + pat).toString('base64')}` };
}

async function fetchJson(url, { method = 'GET', body, contentType } = {}) {
  const { header } = localAuth();
  const headers = { Authorization: header };
  if (contentType) headers['Content-Type'] = contentType;
  const res = await fetch(url, { method, headers, body });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const msg = json?.message || json?.raw || res.statusText;
    throw new Error(`ADO ${method} ${url} → ${res.status}: ${String(msg).slice(0, 400)}`);
  }
  return json;
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

const { org } = localAuth();
const enc = encodeURIComponent(ADO_PROJECT);

const qMeta = await fetchJson(
  `https://dev.azure.com/${org}/${enc}/_apis/wit/queries/${QUERY_ID}?$expand=wiql&api-version=${API_VERSION}`,
);
console.log('Query name:', qMeta.name);
console.log('WIQL:', qMeta.wiql);

const run = await fetchJson(
  `https://dev.azure.com/${org}/${enc}/_apis/wit/wiql/${QUERY_ID}?api-version=${API_VERSION}`,
);
const ids = (run.workItems || []).map((w) => w.id);
console.log('Count:', ids.length);

const fields = [
  'System.Id',
  'System.Title',
  'System.State',
  'System.AssignedTo',
  'System.Tags',
  'System.AreaPath',
  'Microsoft.VSTS.Common.Severity',
  'Microsoft.VSTS.Common.Priority',
  'System.Description',
  'Microsoft.VSTS.TCM.ReproSteps',
].join(',');

const items = [];
for (let i = 0; i < ids.length; i += 200) {
  const chunk = ids.slice(i, i + 200);
  const j = await fetchJson(
    `https://dev.azure.com/${org}/_apis/wit/workitems?ids=${chunk.join(',')}&fields=${fields}&api-version=${API_VERSION}`,
  );
  items.push(...(j.value || []));
}

const mapped = items.map((it) => {
  const f = it.fields || {};
  const assigned = f['System.AssignedTo'];
  return {
    id: it.id,
    title: f['System.Title'],
    state: f['System.State'],
    assigned: assigned?.displayName || assigned?.uniqueName || String(assigned || ''),
    area: f['System.AreaPath'] || '',
    severity: f['Microsoft.VSTS.Common.Severity'],
    priority: f['Microsoft.VSTS.Common.Priority'],
    tags: f['System.Tags'] || '',
    repro: stripHtml(f['Microsoft.VSTS.TCM.ReproSteps'] || f['System.Description'] || '').slice(0, 800),
  };
});

const trangLy = mapped.filter((x) => /trang\s*ly/i.test(x.assigned));
const list = trangLy.length ? trangLy : mapped;
console.log('Assigned Trang Ly:', trangLy.length, '/', mapped.length);

const outPath = path.join(dir, '_verify-trang-ly-query-20261214.json');
fs.writeFileSync(
  outPath,
  JSON.stringify({ query: qMeta.name, wiql: qMeta.wiql, all: mapped, trangLy: list }, null, 2),
);
console.log('Wrote', outPath);

for (const x of list) {
  console.log(`#${x.id} [${x.state}] ${x.assigned} :: ${x.title}`);
}
