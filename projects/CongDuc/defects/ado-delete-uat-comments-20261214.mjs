/**
 * Xóa comment «QA Phuong 2026-12-14: Xác nhận môi trường … UAT» trên các bug CongDuc.
 * Chạy: node projects/CongDuc/defects/ado-delete-uat-comments-20261214.mjs
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));

const API_VERSION = '7.1-preview.4';
const ADO_PROJECT = 'Portal';
const MARKER = 'QA Phuong 2026-12-14: Xác nhận môi trường';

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
    if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
  }
  const org = process.env.AZURE_DEVOPS_ORG || routing.org;
  if (!pat) throw new Error('Thiếu AZURE_DEVOPS_PAT');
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
    throw new Error(`ADO ${method} ${url} → ${res.status}: ${String(json?.message || json?.raw || res.statusText).slice(0, 400)}`);
  }
  return json;
}

function extractIds() {
  const md = fs.readFileSync(path.join(dir, 'BUG-LIST.md'), 'utf8');
  const ids = new Set();
  for (const m of md.matchAll(/workitem=(\d+)/g)) ids.add(Number(m[1]));
  for (const m of md.matchAll(/\*\*ADO:\*\*\s*#(\d+)/g)) ids.add(Number(m[1]));
  // include from previous update log too
  try {
    const prev = JSON.parse(fs.readFileSync(path.join(dir, '_ado-fix-env-uat-20261214.json'), 'utf8'));
    for (const u of prev.updates || []) if (u.id) ids.add(u.id);
    if (prev.createL100?.workItemId) ids.add(prev.createL100.workItemId);
  } catch {}
  return [...ids].sort((a, b) => a - b);
}

const { org } = localAuth();
const ids = extractIds();
console.log(`Scanning ${ids.length} work items for UAT confirm comments…`);

const results = [];
let deleted = 0;
let scannedComments = 0;

for (const id of ids) {
  try {
    const listUrl = `https://dev.azure.com/${org}/${encodeURIComponent(ADO_PROJECT)}/_apis/wit/workItems/${id}/comments?api-version=${API_VERSION}&$expand=all`;
    const list = await fetchJson(listUrl);
    const comments = list.comments || list.value || [];
    scannedComments += comments.length;
    const targets = comments.filter((c) => {
      const text = `${c.text || ''} ${c.renderedText || ''}`;
      return text.includes(MARKER) || /Xác nhận môi trường tái hiện là/.test(text);
    });

    const deletedIds = [];
    for (const c of targets) {
      const delUrl = `https://dev.azure.com/${org}/${encodeURIComponent(ADO_PROJECT)}/_apis/wit/workItems/${id}/comments/${c.id}?api-version=${API_VERSION}`;
      await fetchJson(delUrl, { method: 'DELETE' });
      deletedIds.push(c.id);
      deleted += 1;
    }
    results.push({ id, matched: targets.length, deletedIds, ok: true });
    if (targets.length) console.log(`#${id}: deleted ${targets.length}`);
  } catch (e) {
    results.push({ id, ok: false, error: String(e.message || e).slice(0, 300) });
    console.log(`#${id} FAIL: ${String(e.message || e).slice(0, 200)}`);
  }
}

const summary = { scannedItems: ids.length, scannedComments, deleted, failed: results.filter((r) => !r.ok).length, results };
fs.writeFileSync(path.join(dir, '_ado-delete-uat-comments-20261214.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ scannedItems: ids.length, scannedComments, deleted, failed: summary.failed }, null, 2));
