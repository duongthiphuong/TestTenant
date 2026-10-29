import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const admin = new Client('admin');
await admin.login('admin', process.env.MTTQ_ADMIN_PASS);

const list = await admin.json('GET', '/api/app/petition?MaxResultCount=10');
const petition = (list.data?.items || []).find(p => !p.isDeleted);

// 1. INT02_322: QA-AT-ubnd-tinh
const ubnd = new Client('ubnd-tinh');
await ubnd.login('QA-AT-ubnd-tinh', process.env.MTTQ_QA_PASS);
const pageUbnd = await ubnd.get(`/admin/Petitions/Detail/${petition.id}`);
const htmlUbnd = await pageUbnd.text();
const hasNhapUbnd = /Nhập kết quả|Sửa kết quả giải quyết/i.test(htmlUbnd);
console.log('INT02_322: UBND tỉnh mở chi tiết status=', pageUbnd.status, 'hasNhapBtn=', hasNhapUbnd);

// 2. INT02_325: QA-AT-songanh mở hồ sơ không phải của Sở mình
const so = new Client('songanh');
await so.login('QA-AT-songanh', process.env.MTTQ_QA_PASS);
const pageSo = await so.get(`/admin/Petitions/Detail/${petition.id}`);
const htmlSo = await pageSo.text();
const hasNhapSo = /Nhập kết quả|Sửa kết quả giải quyết/i.test(htmlSo);
console.log('INT02_325: Sở NN mở chi tiết hồ sơ khác status=', pageSo.status, 'hasNhapBtn=', hasNhapSo);
