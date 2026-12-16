/**
 * Tái hiện mục 1: tạo HS cấp tỉnh → đơn vị giữ đầu có khớp D-39 không.
 *   node projects/MTTQ/testcases/luong-moi/tai-hien-q188-tinh-20261216.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm } = require(
  path.join(repo, 'projects/MTTQ/automation/lib/client.js'),
);

const OUT = path.join(repo, 'projects/MTTQ/results/luong-moi/20261216-tai-hien-q188');
fs.mkdirSync(OUT, { recursive: true });

const admin = new Client('admin');
if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) {
  console.error('ADMIN_LOGIN_FAIL');
  process.exit(1);
}

const page = await admin.get('/admin/Petitions/CreateManual');
const html = await page.text();
const f = parseForm(html);
const body = {};
for (const [n, x] of Object.entries(f)) {
  if (['submit', 'button', 'file'].includes(x.type)) continue;
  body[n] = x.value ?? '';
  if (x.type === 'select' && !body[n] && !/PrimaryOrganization/i.test(n)) {
    const o = (x.options || []).find((o) => o.value && !/^(--|—|chọn)/i.test(String(o.text || '')));
    if (o) body[n] = o.value;
  }
}
const t = Date.now();
Object.assign(body, {
  'Input.SenderFullName': 'QA-AUTOTEST tai hien Q188',
  'Input.SenderPhone': '0900888111',
  'Input.SenderEmail': `qa-q188-${t}@example.com`,
  'Input.SenderAddress': 'QA-AUTOTEST',
  'Input.Content': `QA-AUTOTEST tai hien Q-188 cap tinh ${t}`,
  'Input.Proposal': 'QA-AUTOTEST',
  'Input.SourceNote': 'QA-AUTOTEST tai-hien-q188',
  'Input.PrimaryOrganizationUnitId': '',
  __RequestVerificationToken: extractToken(html),
});
const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === 'TINH');
if (lv) body['Input.HandlingLevel'] = lv.value;

const res = await admin.postMultipart('/admin/Petitions/CreateManual', body, {
  Referer: `${BASE}/admin/Petitions/CreateManual`,
});
const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
if (!id) {
  console.error('CREATE_FAIL', res.status, res.finalUrl);
  process.exit(1);
}

const g = await admin.json('GET', `/api/app/petition/${id}`);
const d = g.data || {};
const holder = d.assignedOrganizationUnitName || '';
const step = d.currentStepCode || d.currentStepName || '';
const code = d.code || '';
const expectD39 = /MTTQ/i.test(holder) && /xã|phường/i.test(holder);
const actualBan = /Ban dân chủ/i.test(holder);

let ketLuan = 'KHAC';
if (expectD39) ketLuan = 'KHOP_D39';
else if (actualBan) ketLuan = 'LECH_D39_VAO_BAN';

await admin.json('POST', `/api/app/petition/${id}/soft-delete`, {
  reason: 'QA-AUTOTEST dọn tai hien Q-188',
});
const verify = await admin.json('GET', `/api/app/petition/${id}`);

const evidence = {
  at: new Date().toISOString(),
  base: BASE,
  handlingLevel: 'TINH',
  petitionId: id,
  code,
  holder,
  step,
  status: d.status,
  ketLuan,
  kyVongD39: 'Cổng đầu cấp tỉnh = MTTQ xã/phường (rồi mới Ban dân chủ)',
  thucTe: holder,
  deleted: !!verify.data?.isDeleted,
};

fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify(evidence, null, 2));
const md = [
  '# Tái hiện: tạo hồ sơ cấp tỉnh — đơn vị giữ đầu',
  '',
  `Thời điểm: ${evidence.at}`,
  `Môi trường: ${BASE}`,
  '',
  '## Làm gì',
  '',
  '1. Đăng nhập admin',
  '2. Tạo hồ sơ tay (CreateManual), chọn cấp **Tỉnh**',
  '3. Để trống «Đơn vị xử lý chính» (hệ tự gán)',
  '4. Xem đơn vị đang giữ hồ sơ ngay sau khi tạo',
  '5. Xóa mềm hồ sơ test',
  '',
  '## Kỳ vọng (D-39)',
  '',
  'Cổng đầu cấp tỉnh = **MTTQ xã/phường**, rồi mới tới Ban dân chủ.',
  '',
  '## Thực tế vừa đo',
  '',
  `| Mục | Giá trị |`,
  `|---|---|`,
  `| Mã HS | ${code} |`,
  `| Đơn vị giữ | **${holder}** |`,
  `| Bước | ${step} |`,
  `| Kết luận | **${ketLuan === 'LECH_D39_VAO_BAN' ? 'Lệch D-39 — vào Ban trước' : ketLuan === 'KHOP_D39' ? 'Khớp D-39' : 'Khác cả hai'}** |`,
  `| Đã dọn HS | ${evidence.deleted ? 'có' : 'chưa'} |`,
  '',
  ketLuan === 'LECH_D39_VAO_BAN'
    ? '→ Hệ đang chạy như cấu hình cũ/draft QT_TINH (Ban B1), **chưa** theo luồng mới D-39.'
    : '',
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);

console.log(`HS ${code}`);
console.log(`Holder: ${holder}`);
console.log(`Step: ${step}`);
console.log(`Kết luận: ${ketLuan}`);
console.log('Wrote', OUT);
