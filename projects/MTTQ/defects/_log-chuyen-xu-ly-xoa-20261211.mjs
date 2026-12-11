/**
 * Log bug L-89: chuyển xử lý chính trên hồ sơ đã bị xóa ở phiên khác.
 * AreaPath: Portal\CitizenVoice. Iteration theo work item 9207 cùng ngày.
 * Không set Severity / Priority / AssignedTo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const AREA = 'Portal\\CitizenVoice';
const TITLE = '[Lắng nghe dân nói][Chi tiết hồ sơ] Chuyển xử lý chính hồ sơ đã bị xóa ở phiên khác báo không tìm thấy thực thể Petition theo id';

function authHeader() {
  const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const line of envTxt.split(/\r?\n/)) {
    const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return `Basic ${Buffer.from(':' + pat).toString('base64')}`;
}

async function patchWorkItem(workItemId, ops) {
  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${workItemId}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify(ops),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`patch ${workItemId} ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

const bundle = JSON.parse(fs.readFileSync(path.join(here, '_bundle-chuyen-xu-ly-xoa-20261211.json'), 'utf8'));

const created = await createBug({
  bundle,
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'partial',
    eligibleForAdo: true,
    reason: 'QA xác nhận log bug ngày 11/12/2026. Thông báo kỹ thuật khi chuyển xử lý chính hồ sơ đã bị xóa.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title: TITLE,
  iterationPath: ITER,
});

const area = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
]);

const out = {
  localId: 'L-89',
  id: created.workItemId,
  title: TITLE,
  areaPath: area.fields?.['System.AreaPath'],
  iterationPath: area.fields?.['System.IterationPath'],
  workItemType: area.fields?.['System.WorkItemType'],
  state: area.fields?.['System.State'],
  severity: area.fields?.['Microsoft.VSTS.Common.Severity'] ?? null,
  priority: area.fields?.['Microsoft.VSTS.Common.Priority'] ?? null,
  assignedTo: area.fields?.['System.AssignedTo'] ?? null,
  taskboard: created.taskboardUrl,
  attachWarnings: created.attachWarnings || [],
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-chuyen-xu-ly-xoa-20261211.json'), JSON.stringify(out, null, 2));
