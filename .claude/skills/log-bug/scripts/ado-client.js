'use strict';

/**
 * Azure DevOps client — search duplicate, create Bug, attach evidence.
 * PAT chỉ đọc từ .env gốc repo — KHÔNG in ra log.
 *
 * Cổng an toàn: createBug() từ chối nếu thiếu CONFIRMED_BY_QA / CREATE_NEW_BUG / eligibleForAdo.
 */

const fs = require('fs');
const path = require('path');
const { loadRouting, resolveRoute, REPO_ROOT } = require('./load-routing');
const { resolveIteration } = require('./resolve-iteration');
const { buildAdoUrls } = require('./build-ado-urls');

const API_VERSION = '7.1';

/**
 * Nạp `.env` ở gốc repo nếu có — để PAT không phải gõ lại mỗi phiên terminal.
 *
 * `.env` và `.env.*` đã nằm trong `.gitignore`, nên đây là chỗ duy nhất trong repo được phép giữ
 * token. KHÔNG ghi đè biến đã có sẵn trong môi trường: biến user-level hoặc biến truyền kèm lệnh
 * luôn thắng đối với cấu hình khác. Riêng PAT chỉ đọc từ .env theo yêu cầu QA 20/10/2026.
 *
 * Tự đọc file chứ không dùng `dotenv`: thêm một phụ thuộc chỉ để tách `KEY=VALUE` là không đáng,
 * và skill này phải chạy được trên máy chưa `npm install` gì cả.
 */
function napDotEnv() {
  let noiDung;
  try {
    noiDung = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
  } catch {
    return; // không có `.env` là trường hợp bình thường, không phải lỗi
  }
  for (const dong of noiDung.split(/\r?\n/)) {
    const s = dong.trim();
    if (!s || s.startsWith('#')) continue;
    const m = s.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    const khoa = m[1];
    if (khoa === "AZURE_DEVOPS_PAT") continue; // PAT chỉ đọc trực tiếp từ .env trong getAuth().
    if (process.env[khoa] !== undefined) continue; // biến khác giữ ưu tiên môi trường
    let giaTri = m[2].trim();
    // Bỏ một lớp nháy bao ngoài nếu có: PAT dán từ ADO vốn không có nháy, nhưng người dùng hay thêm.
    if ((giaTri.startsWith('"') && giaTri.endsWith('"')) || (giaTri.startsWith("'") && giaTri.endsWith("'"))) {
      giaTri = giaTri.slice(1, -1);
    }
    process.env[khoa] = giaTri;
  }
}

napDotEnv();

function getAuth() {
  // Đọc lại mỗi request để MCP đang chạy cũng nhận PAT mới; không fallback sang OS.
  let noiDung = '';
  try { noiDung = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8'); } catch {}
  let pat = '';
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    pat = m[1].trim();
    if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
  }
  const routing = loadRouting();
  const org = process.env.AZURE_DEVOPS_ORG || routing.org;
  if (!pat) throw new Error('Thiếu AZURE_DEVOPS_PAT trong .env gốc repo; không sử dụng PAT từ biến môi trường.');
  if (!org) throw new Error('Thiếu AZURE_DEVOPS_ORG — set env hoặc org trong bug-routing.yml.');
  return {
    org,
    header: `Basic ${Buffer.from(':' + pat).toString('base64')}`,
  };
}

function baseUrl(org, project) {
  const enc = encodeURIComponent(project);
  return `https://dev.azure.com/${org}/${enc}`;
}

async function adoFetch(url, { method = 'GET', body, contentType } = {}) {
  const { header } = getAuth();
  const headers = { Authorization: header };
  if (contentType) headers['Content-Type'] = contentType;
  const res = await fetch(url, { method, headers, body });
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text }; }
  if (!res.ok) {
    const msg = json?.message || json?.raw || res.statusText;
    throw new Error(`ADO ${method} ${url} → ${res.status}: ${msg}`);
  }
  return json;
}

/** WIQL search Bugs có title chứa keyword */
async function searchDuplicates({ projectKey, title, testId, limit = 10 }) {
  const routing = loadRouting();
  const route = resolveRoute(routing, projectKey);
  if (!route.adoProject || route.adoProject === 'FILL_ME') {
    return { project: route.project, adoProject: null, matches: [], warning: 'PROJECT_UNKNOWN — cấu hình adoProject trong bug-routing.yml' };
  }

  const wit = route.workItemType || 'Bug';

  const { org } = getAuth();
  const keywords = [testId, ...(title || '').split(/\s+/).slice(0, 5)].filter(Boolean);
  const safe = keywords.map((k) => k.replace(/'/g, "''"));
  const conditions = safe.map((k) => `[System.Title] CONTAINS '${k}'`).join(' OR ');
  const wiql = {
    query: `SELECT [System.Id],[System.Title],[System.State],[System.WorkItemType]
            FROM WorkItems
            WHERE [System.TeamProject] = '${route.adoProject.replace(/'/g, "''")}'
              AND [System.WorkItemType] = '${wit.replace(/'/g, "''")}'
              AND (${conditions || "[System.Title] CONTAINS 'FAIL'"})
            ORDER BY [System.ChangedDate] DESC`,
  };

  const url = `https://dev.azure.com/${org}/${encodeURIComponent(route.adoProject)}/_apis/wit/wiql?api-version=${API_VERSION}`;
  const result = await adoFetch(url, {
    method: 'POST',
    contentType: 'application/json',
    body: JSON.stringify(wiql),
  });

  const ids = (result.workItems || []).slice(0, limit).map((w) => w.id);
  if (!ids.length) {
    return { project: route.project, adoProject: route.adoProject, matches: [] };
  }

  const detailsUrl = `https://dev.azure.com/${org}/_apis/wit/workitems?ids=${ids.join(',')}&$expand=fields&api-version=${API_VERSION}`;
  const details = await adoFetch(detailsUrl);
  const matches = (details.value || []).map((wi) => {
    const iterationPath = wi.fields?.['System.IterationPath'];
    const urls = buildAdoUrls({
      org,
      adoProject: route.adoProject,
      adoTeam: route.adoTeam,
      iterationPath,
      workItemId: wi.id,
    });
    return {
      id: wi.id,
      title: wi.fields?.['System.Title'],
      state: wi.fields?.['System.State'],
      url: urls.workItemUrl,
      taskboardUrl: urls.taskboardUrl,
      editUrl: urls.editUrl,
      matchType: 'wiql-keyword',
    };
  });

  return { project: route.project, adoProject: route.adoProject, matches };
}

/** Mô tả bug theo 4 nguyên tắc QA HKG 27/11: Title nghiệp vụ; Actual/Expected tách; Technical Evidence riêng. */
function buildDescription(bundle, analysis = {}) {
  const steps = Array.isArray(bundle.steps) && bundle.steps.length
    ? bundle.steps
    : ['(Bổ sung bước tái hiện — ưu tiên mô tả thao tác UI, không dán payload.)'];
  const chucNang = bundle.feature || bundle.testName || '—';
  const tech = [
    bundle.testId ? `<li><strong>Test case:</strong> ${bundle.testId}${bundle.testName ? ' — ' + bundle.testName : ''}</li>` : '',
    `<li><strong>Automation:</strong> ${bundle.automationNote || bundle.source || '—'}</li>`,
    bundle.sourcePath || bundle.evidenceNote
      ? `<li><strong>Evidence:</strong> ${bundle.evidenceNote || bundle.sourcePath}</li>`
      : '',
    bundle.errorMessage ? `<li><strong>Error / log:</strong> ${bundle.errorMessage}</li>` : '',
    bundle.url ? `<li><strong>URL:</strong> ${bundle.url}</li>` : '',
    analysis.classification
      ? `<li><strong>AI class:</strong> ${analysis.classification} (${analysis.evidenceStrength || bundle.evidenceStrength || '—'})</li>`
      : '',
  ].filter(Boolean);
  return [
    `<p><strong>Environment:</strong> ${bundle.env || 'Staging'}</p>`,
    `<p><strong>Project:</strong> ${bundle.project || '—'}</p>`,
    `<p><strong>Chức năng:</strong> ${chucNang}</p>`,
    `<p><strong>Các bước tái hiện:</strong></p>`,
    `<ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`,
    `<p><strong>Kết quả thực tế:</strong><br/>${bundle.actual || '—'}</p>`,
    `<p><strong>Kết quả mong muốn:</strong><br/>${bundle.expected || '—'}</p>`,
    `<hr/><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ)</p>`,
    `<ul>${tech.join('')}</ul>`,
  ].join('\n');
}

function assertCreateAllowed(guards) {
  const g = guards || {};
  if (!g.CONFIRMED_BY_QA) throw new Error('CONFIRMED_BY_QA phải true — QA chưa xác nhận Bug.');
  if (!g.CREATE_NEW_BUG) throw new Error('CREATE_NEW_BUG phải true — QA chưa chọn tạo Bug mới.');
  if (g.eligibleForAdo === false) throw new Error('eligibleForAdo=false — phân loại không phải PRODUCT_BUG.');
  if (!g.project || g.project === 'PROJECT_UNKNOWN') throw new Error('PROJECT_UNKNOWN — QA phải chọn project.');
  if (!g.adoProject || g.adoProject === 'FILL_ME') {
    throw new Error('adoProject chưa cấu hình — sửa bug-routing.yml.');
  }
}

async function uploadAttachment(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  const { org } = getAuth();
  const name = path.basename(filePath);
  const url = `https://dev.azure.com/${org}/_apis/wit/attachments?fileName=${encodeURIComponent(name)}&api-version=${API_VERSION}`;
  const buf = fs.readFileSync(filePath);
  const result = await adoFetch(url, {
    method: 'POST',
    contentType: 'application/octet-stream',
    body: buf,
  });
  return result.url;
}

async function createBug({
  bundle,
  analysis,
  guards,
  title,
  severity,
  priority,
  assignedTo,
  iterationPath,
  logDate,
}) {
  const routing = loadRouting();
  const route = resolveRoute(routing, bundle.projectKey || bundle.project);
  assertCreateAllowed({
    ...guards,
    project: route.project !== routing.fallback ? route.project : guards?.project,
    adoProject: route.adoProject,
    eligibleForAdo: guards?.eligibleForAdo ?? analysis?.eligibleForAdo,
  });

  const { org } = getAuth();
  const adoProject = route.adoProject;
  const wit = route.workItemType || guards.workItemType || 'Bug';
  const bugTitle = title || analysis?.proposedTitle || `[${bundle.testId || 'AUTO'}] ${bundle.summary || bundle.testName || 'Bug từ automation'}`;
  const description = buildDescription(bundle, analysis);
  const signature = `${bundle.project}:${bundle.testId || 'na'}:${hashShort(bundle.actual || bugTitle)}`;

  const patch = [
    { op: 'add', path: '/fields/System.Title', value: bugTitle },
    { op: 'add', path: '/fields/System.Description', value: description },
  ];

  const areaPath = route.areaPath || null;
  if (areaPath) {
    patch.push({ op: 'add', path: '/fields/System.AreaPath', value: areaPath });
  }
  if (iterationPath) {
    patch.push({ op: 'add', path: '/fields/System.IterationPath', value: iterationPath });
  }
  if (severity) {
    patch.push({ op: 'add', path: '/fields/Microsoft.VSTS.Common.Severity', value: severity });
  }
  if (priority != null && priority !== '') {
    patch.push({ op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: priority });
  }
  if (assignedTo) {
    patch.push({ op: 'add', path: '/fields/System.AssignedTo', value: assignedTo });
  }

  const createUrl = `${baseUrl(org, adoProject)}/_apis/wit/workitems/$${encodeURIComponent(wit)}?api-version=${API_VERSION}`;
  const created = await adoFetch(createUrl, {
    method: 'POST',
    contentType: 'application/json-patch+json',
    body: JSON.stringify(patch),
  });

  const workItemId = created.id;
  const urls = buildAdoUrls({
    org,
    adoProject,
    adoTeam: route.adoTeam,
    iterationPath,
    workItemId,
  });

  const attachPaths = [
    bundle.evidence?.screenshot,
    bundle.evidence?.trace,
    bundle.evidence?.video,
  ].filter((p) => p && fs.existsSync(p));

  for (const p of attachPaths) {
    try {
      const attUrl = await uploadAttachment(p);
      if (attUrl) {
        const relUrl = `${baseUrl(org, adoProject)}/_apis/wit/workItems/${workItemId}?api-version=${API_VERSION}`;
        await adoFetch(relUrl, {
          method: 'PATCH',
          contentType: 'application/json-patch+json',
          body: JSON.stringify([
            { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(p) } } },
          ]),
        });
      }
    } catch (e) {
      // Attachment lỗi không rollback bug — ghi warning
      created._attachWarnings = created._attachWarnings || [];
      created._attachWarnings.push(String(e.message));
    }
  }

  return {
    workItemId,
    workItemUrl: urls.workItemUrl,
    taskboardUrl: urls.taskboardUrl,
    editUrl: urls.editUrl,
    adoProject,
    project: route.project,
    bugSignature: signature,
    iterationPath: iterationPath || null,
    areaPath,
    attachWarnings: created._attachWarnings || [],
  };
}

/**
 * Đề xuất Iteration theo ngày log (hôm nay hoặc bundle.timestamp).
 * Không tạo work item — chỉ trả về để QA xác nhận / sửa trước Phase 4.
 */
function proposeIteration({ projectKey, logDate, bundle } = {}) {
  const routing = loadRouting();
  const route = resolveRoute(routing, projectKey || bundle?.projectKey || bundle?.project);
  if (!route.adoProject || route.adoProject === 'FILL_ME') {
    return {
      matched: false,
      warning: 'adoProject chưa cấu hình — không resolve Iteration được.',
    };
  }
  const dateFromBundle = bundle?.timestamp || bundle?.evidence?.timestamp;
  const resolved = resolveIteration({
    adoProject: route.adoProject,
    logDate: logDate || dateFromBundle || undefined,
  });
  return { ...resolved, adoProject: route.adoProject, repoProject: route.project };
}

function hashShort(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36).slice(0, 8);
}

module.exports = {
  searchDuplicates,
  createBug,
  proposeIteration,
  uploadAttachment,
  assertCreateAllowed,
  buildDescription,
  loadRouting,
  resolveRoute,
  buildAdoUrls,
};
