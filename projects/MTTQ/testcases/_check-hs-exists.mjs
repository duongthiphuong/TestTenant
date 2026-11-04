import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const HS_ID = '3a24b231-7f97-e0d7-6851-42f9e2f53ef5';
const HS_CODE = 'KN-20261103-26747CEF';

const admin = new Client('admin');
await admin.login('admin', ADMIN_PASS);
const a1 = await admin.json('GET', `/api/app/petition/${HS_ID}`);
const q = new URLSearchParams({ accessMode: 'Processing', includeDeleted: 'true', filter: HS_CODE, skipCount: '0', maxResultCount: '20' });
const aList = await admin.json('GET', `/api/app/petition?${q}`);
const aDetail = await admin.get(`/admin/Petitions/Detail/${HS_ID}`);

const mttq = new Client('mttq');
await mttq.login('QA-AT-mttq-xa-a', QA_PASS);
const m1 = await mttq.json('GET', `/api/app/petition/${HS_ID}`);
const mDetail = await mttq.get(`/admin/Petitions/Detail/${HS_ID}`);

const ban = new Client('ban');
await ban.login('QA-AUTOTEST-ban-xa', QA_PASS);
const b1 = await ban.json('GET', `/api/app/petition/${HS_ID}`);

console.log(JSON.stringify({
  base: BASE,
  admin: {
    api: { status: a1.status, code: a1.data?.code, isDeleted: a1.data?.isDeleted, holder: a1.data?.currentOrganizationUnitName || a1.data?.holdingOrganizationUnitName, step: a1.data?.currentStepName || a1.data?.workflowStepName },
    listInclDeleted: { total: aList.data?.totalCount, items: (aList.data?.items || []).map(i => ({ code: i.code, isDeleted: i.isDeleted })) },
    detailUrl: (aDetail.finalUrl || '').replace(BASE, ''),
  },
  mttq: { api: m1.status, msg: m1.msg || m1.data?.error?.message, detailUrl: (mDetail.finalUrl || '').replace(BASE, '') },
  ban: { api: b1.status, msg: b1.msg || b1.data?.error?.message },
}, null, 2));
