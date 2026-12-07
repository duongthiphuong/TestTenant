/**
 * Log L-79 — Báo cáo / Tự lập báo cáo: «Xóa bộ lọc» chỉ xóa tiêu đề, không reset droplist + khoảng thời gian.
 * AreaPath: Portal\CitizenVoice (theo yêu cầu QA).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug, uploadAttachment, buildAdoUrls, getAuth: _ga } = (() => {
  const c = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
  return c;
})();

// patch AreaPath sau create — MTTQ route chưa khai báo areaPath
async function setAreaPath(workItemId, areaPath) {
  // tái dùng PAT từ ado-client qua upload + raw fetch giống createBug
  const routing = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));
  const { loadRouting, resolveRoute } = routing;
  const route = resolveRoute(loadRouting(), 'MTTQ');
  const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  let org = 'bpn25106';
  for (const line of envTxt.split(/\r?\n/)) {
    const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (m) {
      pat = m[1].trim().replace(/^['"]|['"]$/g, '');
    }
    const o = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_ORG\s*=\s*(.*)$/);
    if (o) org = o[1].trim().replace(/^['"]|['"]$/g, '');
  }
  const auth = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
  const url = `https://dev.azure.com/${org}/${encodeURIComponent(route.adoProject)}/_apis/wit/workitems/${workItemId}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: auth, 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify([{ op: 'add', path: '/fields/System.AreaPath', value: areaPath }]),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`setAreaPath ${res.status}: ${text}`);
  return JSON.parse(text);
}

async function attachExtra(workItemId, files) {
  const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  let org = 'bpn25106';
  for (const line of envTxt.split(/\r?\n/)) {
    const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
    const o = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_ORG\s*=\s*(.*)$/);
    if (o) org = o[1].trim().replace(/^['"]|['"]$/g, '');
  }
  const auth = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
  const warnings = [];
  for (const file of files) {
    if (!fs.existsSync(file)) {
      warnings.push('missing ' + file);
      continue;
    }
    const attUrl = await uploadAttachment(file);
    if (!attUrl) {
      warnings.push('upload fail ' + path.basename(file));
      continue;
    }
    const relUrl = `https://dev.azure.com/${org}/Portal/_apis/wit/workItems/${workItemId}?api-version=7.1`;
    const res = await fetch(relUrl, {
      method: 'PATCH',
      headers: { Authorization: auth, 'Content-Type': 'application/json-patch+json' },
      body: JSON.stringify([
        { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(file) } } },
      ]),
    });
    if (!res.ok) warnings.push(`attach ${path.basename(file)}: ${res.status} ${await res.text()}`);
  }
  return warnings;
}

const EVID = path.join(
  repo,
  'projects/MTTQ/defects/evidence/L-79-reports-clear-filter-tabs/20261207081734/shots',
);
const filled = path.join(EVID, '02-Tự lập báo cáo-filled.png');
const after = path.join(EVID, '02-Tự lập báo cáo-after.png');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const AREA = 'Portal\\CitizenVoice';

const title =
  '[Lắng nghe dân nói][Admin][Báo cáo] Tab «Tự lập báo cáo»: nút «Xóa bộ lọc» chỉ xóa tiêu đề, không reset droplist và khoảng thời gian';

const r = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT ubmattran-caobang.ddns.net',
    feature: 'Báo cáo / Tự lập báo cáo / Xóa bộ lọc',
    testId: 'L-79',
    testName: 'Xóa bộ lọc — từ khóa + droplist',
    url: 'https://ubmattran-caobang.ddns.net/admin/Reports',
    steps: [
      'Đăng nhập quản trị → menu Báo cáo → tab «Tự lập báo cáo» → «Sinh từ hệ thống».',
      'Điền Tiêu đề; chọn Đơn vị báo cáo, Mẫu báo cáo, Khoảng thời gian, Cấp xử lý, Lĩnh vực (không để mặc định).',
      'Bấm «Xóa bộ lọc».',
    ],
    actual:
      'Tiêu đề bị xóa về trống; các droplist (Đơn vị báo cáo, Mẫu báo cáo, Cấp xử lý, Lĩnh vực) và Khoảng thời gian vẫn giữ giá trị đã chọn.',
    expected:
      '«Xóa bộ lọc» reset toàn bộ bộ lọc: tiêu đề trống và mọi droplist/khoảng thời gian về mặc định (Tất cả / trống).',
    source: 'probe',
    sourcePath: 'projects/MTTQ/defects/evidence/L-79-reports-clear-filter-tabs/20261207081734',
    evidence: { screenshot: filled },
    automationNote: 'Playwright probe _probe-reports-clear-filter-tabs.mjs — 3 tab danh sách PASS; tab Tự lập báo cáo FAIL',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: 'QA yêu cầu đo từ khóa + droplist; ảnh filled/after tự chụp xác nhận chỉ tiêu đề bị xóa.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

const area = await setAreaPath(r.workItemId, AREA);
const extraWarn = await attachExtra(r.workItemId, [after]);

console.log(
  JSON.stringify(
    {
      id: r.workItemId,
      taskboard: r.taskboardUrl,
      areaPath: area.fields?.['System.AreaPath'],
      attachWarnings: [...(r.attachWarnings || []), ...extraWarn],
    },
    null,
    2,
  ),
);
