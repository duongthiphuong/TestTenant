/**
 * QA 2026-12-14: sửa Environment Product → UAT trên toàn bộ bug CongDuc đã log ADO,
 * rồi tạo bug mới L-100 (RememberMe required).
 *
 * Chạy: node projects/CongDuc/defects/ado-fix-env-uat-20261214.mjs
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const adoClient = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const { createBug, uploadAttachment } = adoClient;

const API_VERSION = '7.1';
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const ADO_PROJECT = 'Portal';

function localAuth() {
  // Mirror ado-client getAuth without relying on export
  const routing = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js')).loadRouting();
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

function encProject(p) {
  return encodeURIComponent(p);
}

function rewriteEnv(html) {
  if (!html || typeof html !== 'string') return { changed: false, html };
  let next = html;
  const before = next;

  // Environment line
  next = next.replace(/Environment:<\/strong>\s*Product(?:\s*QC)?/gi, 'Environment:</strong> UAT');
  next = next.replace(/Environment:<\/strong>\s*Staging/gi, 'Environment:</strong> UAT');
  next = next.replace(/<strong>Environment:<\/strong>\s*[^<]*/i, (m) => {
    if (/UAT/i.test(m) && !/Product/i.test(m)) return m;
    return '<strong>Environment:</strong> UAT — https://congduclangson.ddns.net/denkycung/';
  });

  // Free-text Product env mentions (careful not to wipe "Production quanlyditich")
  next = next.replace(/\btrên Product\b/g, 'trên UAT');
  next = next.replace(/\bmanual trên Product\b/g, 'manual trên UAT');
  next = next.replace(/\b\(Product\)/g, '(UAT)');
  next = next.replace(/\bProduct QC\b/g, 'UAT');
  next = next.replace(/\bEnvironment:\s*Product\b/gi, 'Environment: UAT');

  // Product-QC hostname → UAT
  next = next.replace(/https?:\/\/congduc-qc\.qchub\.vn/gi, 'https://congduclangson.ddns.net/denkycung');
  next = next.replace(/congduc-qc\.qchub\.vn/gi, 'congduclangson.ddns.net');

  const changed = next !== before;
  return { changed, html: next };
}

function extractIdsFromBugList() {
  const md = fs.readFileSync(path.join(dir, 'BUG-LIST.md'), 'utf8');
  const ids = new Set();
  for (const m of md.matchAll(/workitem=(\d+)/g)) ids.add(Number(m[1]));
  for (const m of md.matchAll(/\*\*ADO:\*\*\s*#(\d+)/g)) ids.add(Number(m[1]));
  return [...ids].sort((a, b) => a - b);
}

const ids = extractIdsFromBugList();
console.log(`Found ${ids.length} ADO ids in BUG-LIST`);

const { org } = localAuth();
const updateResults = [];

for (const id of ids) {
  try {
    const wi = await fetchJson(
      `https://dev.azure.com/${org}/${encProject(ADO_PROJECT)}/_apis/wit/workitems/${id}?$expand=all&api-version=${API_VERSION}`,
    );
    const title = wi.fields?.['System.Title'] || '';
    const desc = wi.fields?.['System.Description'] || '';
    const { changed, html } = rewriteEnv(desc);

    const patch = [];
    if (changed) {
      patch.push({ op: 'replace', path: '/fields/System.Description', value: html });
    }
    // Always add a history comment for audit trail
    patch.push({
      op: 'add',
      path: '/fields/System.History',
      value:
        'QA Phuong 2026-12-14: Xác nhận môi trường tái hiện là <b>UAT</b> (https://congduclangson.ddns.net/denkycung/), không phải Product. Đã cập nhật Environment/URL trong mô tả nếu còn ghi Product/congduc-qc.',
    });

    await fetchJson(
      `https://dev.azure.com/${org}/${encProject(ADO_PROJECT)}/_apis/wit/workitems/${id}?api-version=${API_VERSION}`,
      {
        method: 'PATCH',
        contentType: 'application/json-patch+json',
        body: JSON.stringify(patch),
      },
    );

    updateResults.push({ id, title: title.slice(0, 80), descChanged: changed, ok: true });
    console.log(`OK #${id} descChanged=${changed}`);
  } catch (e) {
    updateResults.push({ id, ok: false, error: String(e.message || e).slice(0, 300) });
    console.log(`FAIL #${id}: ${String(e.message || e).slice(0, 200)}`);
  }
}

// Create L-100
const shotTenant = path.join(dir, '_shot_remember_tenant_Admin.png');
const shotHost = path.join(dir, '_shot_remember_host_Login.png');
let createResult = null;
try {
  createResult = await createBug({
    bundle: {
      project: 'CongDuc',
      projectKey: 'CongDuc',
      env: 'UAT — https://congduclangson.ddns.net/denkycung/',
      feature: 'Đăng nhập quản trị → checkbox «Ghi nhớ đăng nhập»',
      testId: 'MANUAL-L-100',
      testName: 'Login không tick Ghi nhớ đăng nhập vẫn báo required',
      url: 'https://congduclangson.ddns.net/denkycung/Login',
      steps: [
        'Mở trang Đăng nhập UAT: https://congduclangson.ddns.net/denkycung/Login (và /Login host)',
        'Nhập đúng Tên đăng nhập và Mật khẩu',
        'KHÔNG tick checkbox «Ghi nhớ đăng nhập»',
        'Bấm Đăng nhập',
      ],
      actual:
        'Hệ thống chặn đăng nhập và báo lỗi bắt buộc cho checkbox RememberMe: «The RememberMe field is required.» (HTML có data-val-required). Checkbox «Ghi nhớ đăng nhập» vốn là tùy chọn nhưng bị validate bắt buộc.',
      expected:
        '«Ghi nhớ đăng nhập» là tùy chọn. Không tick vẫn đăng nhập thành công; không hiện lỗi bắt buộc trên checkbox này.',
      source: 'manual-app · QA Phuong 2026-12-14',
      sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
      automationNote: 'Playwright probe UAT 2026-12-14 — FAIL trên tenant /denkycung/Login và host /Login',
      evidenceNote:
        'projects/CongDuc/defects/_shot_remember_tenant_Admin.png · _shot_remember_host_Login.png · _probe-remember-me-uat-20261214.json',
      evidence: fs.existsSync(shotTenant) ? { screenshot: shotTenant } : {},
    },
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      proposedTitle:
        '[Đăng nhập] Không tick «Ghi nhớ đăng nhập» vẫn báo lỗi bắt buộc (The RememberMe field is required.)',
      reason: 'QA xác nhận log thêm 2026-12-14',
    },
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title:
      '[Đăng nhập] Không tick «Ghi nhớ đăng nhập» vẫn báo lỗi bắt buộc (The RememberMe field is required.)',
    iterationPath: ITER,
  });
  console.log(`CREATED L-100 -> #${createResult.workItemId} ${createResult.taskboardUrl}`);

  // attach host shot if available
  if (fs.existsSync(shotHost) && createResult.workItemId) {
    try {
      const attUrl = await uploadAttachment(shotHost);
      if (attUrl) {
        await fetchJson(
          `https://dev.azure.com/${org}/${encProject(ADO_PROJECT)}/_apis/wit/workItems/${createResult.workItemId}?api-version=${API_VERSION}`,
          {
            method: 'PATCH',
            contentType: 'application/json-patch+json',
            body: JSON.stringify([
              {
                op: 'add',
                path: '/relations/-',
                value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(shotHost) } },
              },
            ]),
          },
        );
      }
    } catch (e) {
      createResult.attachHostError = String(e.message || e).slice(0, 200);
    }
  }
} catch (e) {
  createResult = { error: String(e.message || e).slice(0, 500) };
  console.log(`CREATE L-100 FAILED: ${createResult.error}`);
}

const summary = {
  updatedCount: updateResults.filter((x) => x.ok).length,
  failedCount: updateResults.filter((x) => !x.ok).length,
  descChangedCount: updateResults.filter((x) => x.descChanged).length,
  updates: updateResults,
  createL100: createResult,
};
fs.writeFileSync(path.join(dir, '_ado-fix-env-uat-20261214.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ updatedCount: summary.updatedCount, failedCount: summary.failedCount, descChangedCount: summary.descChangedCount, createL100: createResult }, null, 2));
