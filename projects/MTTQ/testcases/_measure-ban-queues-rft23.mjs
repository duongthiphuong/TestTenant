import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft/2026-09-23-rft-delta-18-19');
const requireCjs = createRequire(import.meta.url);
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

async function list(user, pass) {
  const c = new Client(user);
  const ok = (await c.login(user, pass)).ok;
  if (!ok) return { user, ok: false };
  const r = await c.json('GET', '/api/app/petition?accessMode=Processing&maxResultCount=50');
  const items = r.data?.items || [];
  const ban = items.filter((i) => /Ban dân chủ/i.test(i.assignedOrganizationUnitName || ''));
  return {
    user,
    ok: true,
    total: r.data?.totalCount,
    sample: items.length,
    banCount: ban.length,
    ban: ban.slice(0, 10).map((i) => ({
      code: i.petitionId,
      ou: i.assignedOrganizationUnitName,
      stage: i.workflowStageLabel,
      level: i.handlingLevelName,
      ward: i.areaWardName,
    })),
    ouTop: Object.entries(
      items.reduce((a, i) => {
        const k = i.assignedOrganizationUnitName || '(null)';
        a[k] = (a[k] || 0) + 1;
        return a;
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8),
  };
}

const admin = await list('admin', ADMIN_PASS);
const banT = await list('QA-AUTOTEST-ban-tinh', QA_PASS);
const banX = await list('QA-AUTOTEST-ban-xa', QA_PASS);
const out = { at: new Date().toISOString(), admin, banT, banX };
fs.writeFileSync(path.join(OUT, 'ban-queue-api.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 3500));
