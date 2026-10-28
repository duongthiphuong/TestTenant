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
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const admin = new Client('admin');
await admin.login('admin', process.env.MTTQ_ADMIN_PASS);

const ban = new Client('ban-tinh');
await ban.login('QA-AUTOTEST-ban-tinh', process.env.MTTQ_QA_PASS);

console.log('1. Ban dân chủ mở trang CreateManual...');
const page = await ban.get('/admin/Petitions/CreateManual');
const html = await page.text();
const f = parseForm(html);
const token = extractToken(html);

const t = Date.now();
const MARK = 'QA-AUTOTEST-310';
const payload = {};
for (const [n, x] of Object.entries(f)) {
  if (['submit', 'button', 'file'].includes(x.type)) continue;
  payload[n] = x.value ?? '';
  if (x.type === 'select' && !payload[n]) {
    const o = (x.options || []).find((opt) => opt.value && !/^(tất cả|--|—|chọn)/i.test(String(opt.text || '').trim()));
    if (o) payload[n] = o.value;
  }
}

payload['Input.SenderFullName'] = `${MARK} Nguyen Van Ban`;
payload['Input.SenderPhone'] = '0900111222';
payload['Input.SenderEmail'] = `qa-autotest-ban-${t}@example.com`;
payload['Input.SenderAddress'] = 'Cao Bang';
payload['Input.Content'] = `${MARK} Noi dung kien nghi Ban dan chu ${t}`;
payload['Input.Proposal'] = `${MARK} De xuat xu ly ${t}`;
payload['Input.SourceNote'] = `${MARK} Nguon tiep nhan`;
payload['Input.HandlingLevel'] = 'TINH';
payload.__RequestVerificationToken = token;

console.log('2. Gửi request tạo hồ sơ...');
const res = await ban.postMultipart('/admin/Petitions/CreateManual', payload, {
  Referer: `${BASE}/admin/Petitions/CreateManual`,
});
console.log('POST status:', res.status, 'finalUrl:', res.finalUrl);

const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
const petitionId = idMatch?.[1];

if (petitionId) {
  console.log('Tạo hồ sơ thành công! ID:', petitionId);
  const detail = await admin.json('GET', `/api/app/petition/${petitionId}`);
  console.log('Hồ sơ mã:', detail.data?.code, 'Trạng thái:', detail.data?.status, 'Đơn vị giữ:', detail.data?.currentOrganizationUnitName);

  // D-01 Cleanup ngay sau khi test
  console.log('3. Cleanup: Xóa hồ sơ vừa tạo...');
  const del = await admin.json('DELETE', `/api/app/petition/${petitionId}`);
  console.log('DELETE status:', del.status);

  // D-02 Verify cleanup
  const check = await admin.json('GET', `/api/app/petition/${petitionId}`);
  console.log('Đọc lại sau khi xóa (isDeleted):', check.data?.isDeleted);
  console.log('\n[PASS] INT02_310: Ban dân chủ tỉnh tạo hồ sơ kiến nghị thủ công thành công.');
} else {
  console.error('Không lấy được ID hồ sơ! Response body:', (await res.text()).slice(0, 500));
}
