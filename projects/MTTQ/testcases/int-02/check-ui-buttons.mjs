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
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const admin = new Client('admin');
await admin.login('admin', process.env.MTTQ_ADMIN_PASS);

const list = await admin.json('GET', '/api/app/petition?MaxResultCount=10');
const petition = (list.data?.items || []).find(p => !p.isDeleted);

// Check Viewer UI on detail page
const viewer = new Client('viewer-dv');
await viewer.login('QA-AT-viewer-dv', process.env.MTTQ_QA_PASS);
const pViewer = await viewer.get(`/admin/Petitions/Detail/${petition.id}`);
const htmlViewer = await pViewer.text();
console.log('Viewer UI has "Cập nhật tiến độ":', /Cập nhật tiến độ/i.test(htmlViewer));
console.log('Viewer UI has "Công khai":', /Công khai kết quả|Công khai hồ sơ/i.test(htmlViewer));
console.log('Viewer UI has "Xóa":', /Xóa hồ sơ/i.test(htmlViewer));

// Check Admin HĐND UI on petition created by MTTQ
const hdnd = new Client('admin-hdnd');
await hdnd.login('QA-AT-admin-hdnd', process.env.MTTQ_QA_PASS);
const pHdnd = await hdnd.get(`/admin/Petitions/Detail/${petition.id}`);
const htmlHdnd = await pHdnd.text();
console.log('Admin HĐND UI has "Xóa hồ sơ":', /Xóa hồ sơ/i.test(htmlHdnd));
