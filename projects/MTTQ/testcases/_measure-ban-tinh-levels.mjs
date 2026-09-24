import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft/2026-09-23-rft-delta-18-19');
const requireCjs = createRequire(import.meta.url);
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const c = new Client('bt');
await c.login('QA-AUTOTEST-ban-tinh', QA_PASS);
const r = await c.json('GET', '/api/app/petition?accessMode=Processing&maxResultCount=50');
const items = r.data?.items || [];
const byLevel = {};
for (const i of items) {
  const k = i.handlingLevelName || i.handlingLevel || '?';
  byLevel[k] = (byLevel[k] || 0) + 1;
}
const out = {
  total: r.data?.totalCount,
  byLevel,
  items: items.map((i) => ({
    code: i.petitionId,
    level: i.handlingLevelName,
    ou: i.assignedOrganizationUnitName,
    stage: i.workflowStageLabel,
    ward: i.areaWardName,
  })),
};
fs.writeFileSync(path.join(OUT, 'ban-tinh-full.json'), JSON.stringify(out, null, 2));
console.log({ total: out.total, byLevel });
