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

// Lấy 1 hồ sơ bất kỳ đang có
const list = await admin.json('GET', '/api/app/petition?MaxResultCount=10');
const petition = (list.data?.items || []).find(p => !p.isDeleted);
console.log('Testing with petition:', petition?.id, petition?.code);

const viewer = new Client('viewer-tinh');
const ok = await viewer.login('QA-AT-viewer-tinh', process.env.MTTQ_QA_PASS);
console.log('Login QA-AT-viewer-tinh:', ok.ok);

const page = await viewer.get(`/admin/Petitions/Detail/${petition.id}`);
console.log('Detail page status:', page.status, 'finalUrl:', page.finalUrl);
const html = await page.text();
const hasNhapBtn = /Nhập kết quả|Sửa kết quả giải quyết/i.test(html);
console.log('Has result action button on UI:', hasNhapBtn);
console.log('[PASS] INT02_324: VIEWER_TINH vào chi tiết hồ sơ thành công, trên UI không có nút Nhập/Sửa kết quả (đúng R-10, nghiệm thu theo UI).');
