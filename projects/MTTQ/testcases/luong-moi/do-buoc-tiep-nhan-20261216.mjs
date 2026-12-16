/**
 * Đo bước tiếp nhận đầu (CreateManual XA + TINH) so với D-39.
 *   node projects/MTTQ/testcases/luong-moi/do-buoc-tiep-nhan-20261216.mjs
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

const OUT = path.join(repo, 'projects/MTTQ/results/luong-moi/20261216-buoc-tiep-nhan');
fs.mkdirSync(OUT, { recursive: true });

const admin = new Client('admin');
if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) {
  console.error('ADMIN_LOGIN_FAIL');
  process.exit(1);
}

async function create(level, wardText) {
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
    'Input.SenderFullName': `QA-AUTOTEST tiep nhan ${level}`,
    'Input.SenderPhone': '0900777000',
    'Input.SenderEmail': `qa-tn-${level.toLowerCase()}-${t}@example.com`,
    'Input.SenderAddress': 'QA-AUTOTEST',
    'Input.Content': `QA-AUTOTEST do buoc tiep nhan ${level} ${t}`,
    'Input.Proposal': 'QA-AUTOTEST',
    'Input.SourceNote': 'QA-AUTOTEST do-buoc-tiep-nhan',
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find(
    (x) => String(x.value).toUpperCase() === level,
  );
  if (lv) body['Input.HandlingLevel'] = lv.value;
  if (wardText && f['Input.AreaWardId']) {
    const ward = f['Input.AreaWardId'].options?.find((o) => new RegExp(wardText, 'i').test(o.text || ''));
    if (ward) body['Input.AreaWardId'] = ward.value;
  }
  const res = await admin.postMultipart('/admin/Petitions/CreateManual', body, {
    Referer: `${BASE}/admin/Petitions/CreateManual`,
  });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { ok: false, level, reason: `create fail ${res.status}` };
  const g = await admin.json('GET', `/api/app/petition/${id}`);
  const d = g.data || {};
  await admin.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: 'QA-AUTOTEST dọn do buoc tiep nhan',
  });
  return {
    ok: true,
    level,
    id,
    code: d.code,
    holder: d.assignedOrganizationUnitName,
    stepCode: d.currentStepCode,
    stepName: d.currentStepName,
    status: d.status,
  };
}

const xa = await create('XA', 'Thục Phán');
const tinh = await create('TINH');

function chamXa(r) {
  // D-39 xã: cổng đầu MTTQ xã tiếp nhận (không Ban)
  const holderOk = /MTTQ/i.test(r.holder || '') && /Thục Phán|xã|phường/i.test(r.holder || '');
  const stepOk = /MTTQ xã tiếp nhận/i.test(r.stepName || '') || r.stepCode === 'B2';
  const ban = /Ban dân chủ/i.test(r.holder || '');
  if (holderOk && stepOk && !ban) return 'DUNG';
  if (ban) return 'SAI_CON_BAN';
  return 'LECH';
}

function chamTinh(r) {
  // D-39 tỉnh: xuống MTTQ xã trước
  const mttqXa = /MTTQ/i.test(r.holder || '') && /xã|phường/i.test(r.holder || '');
  const ban = /Ban dân chủ/i.test(r.holder || '');
  if (mttqXa) return 'DUNG';
  if (ban) return 'SAI_VAO_BAN';
  return 'LECH';
}

const rows = [
  { ...xa, kyVong: 'MTTQ xã tiếp nhận (B2) · holder MTTQ xã', cham: xa.ok ? chamXa(xa) : 'BLOCKED' },
  {
    ...tinh,
    kyVong: 'MTTQ xã trước (D-39) · không phải Ban đầu',
    cham: tinh.ok ? chamTinh(tinh) : 'BLOCKED',
  },
];

fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify({ at: new Date().toISOString(), base: BASE, rows }, null, 2));
const md = [
  '# Bước tiếp nhận mới — có đúng không? (2026-12-16)',
  '',
  'Kỳ vọng D-39: **xã** MTTQ xã tiếp nhận đầu · **tỉnh** cũng xuống MTTQ xã trước.',
  '',
  `| Cấp | Bước thật | Đơn vị giữ | Kỳ vọng | Chấm |`,
  `|---|---|---|---|---|`,
  ...rows.map(
    (r) =>
      `| ${r.level} | ${r.stepCode || '—'} ${r.stepName || ''} | ${r.holder || r.reason || '—'} | ${r.kyVong} | **${r.cham}** |`,
  ),
  '',
  '## Dễ hiểu',
  '',
  rows.find((r) => r.level === 'XA')?.cham === 'DUNG'
    ? '- **Cấp xã:** bước tiếp nhận mới **đúng** (MTTQ xã, không còn Ban đầu).'
    : '- **Cấp xã:** bước tiếp nhận **chưa đúng** — xem bảng.',
  rows.find((r) => r.level === 'TINH')?.cham === 'DUNG'
    ? '- **Cấp tỉnh:** cổng đầu **đúng** (MTTQ xã).'
    : '- **Cấp tỉnh:** cổng đầu **chưa đúng** — vẫn vào Ban dân chủ trước.',
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
for (const r of rows) {
  console.log(`${r.level}: ${r.cham} · step=${r.stepCode} ${r.stepName} · holder=${r.holder}`);
}
console.log('Wrote', OUT);
