/**
 * Tạo 1 HS CreateManual cấp xã Đình Phong — tiền tố QA-AUTOTEST-MONKEY-*.
 * Không dọn (giữ để QA kiểm tay). In mã + URL.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, parseForm, extractToken, BASE } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

if (!String(BASE).includes('ubmattran-caobang.ddns.net')) {
  console.error('E-02 SAI HE', BASE);
  process.exit(2);
}

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const STAMP = Date.now();
const MARK = `QA-AUTOTEST-MONKEY-${STAMP}`;
const WARD = 'Xã Đình Phong';

const c = new Client('seed-mk');
const login = await c.login('admin', ADMIN_PASS);
if (!login.ok) throw new Error(`admin login fail: ${login.reason}`);

const pg = await c.get('/admin/Petitions/CreateManual');
const html = await pg.text();
const fields = parseForm(html);
const token = extractToken(html);
const payload = {};
for (const [name, f] of Object.entries(fields)) {
  if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
  payload[name] = f.value ?? '';
}
for (const [name, f] of Object.entries(fields)) {
  if (f.type !== 'select' || payload[name]) continue;
  const opt = f.options.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim()));
  if (opt) payload[name] = opt.value;
}

const lv = fields['Input.HandlingLevel'];
const xaOpt =
  lv?.options?.find((o) => o.value?.toUpperCase() === 'XA') ||
  lv?.options?.find((o) => /xã|phường/i.test(o.text));
if (xaOpt) payload['Input.HandlingLevel'] = xaOpt.value;

const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
if (sit) payload['Input.SituationStatus'] = sit.value;

const wd = fields['Input.AreaWardId'];
const wardOpt =
  wd?.options?.find((o) => o.text.trim().toLowerCase() === WARD.toLowerCase()) ||
  wd?.options?.find((o) => o.text.toLowerCase().includes(WARD.toLowerCase()));
if (wardOpt) payload['Input.AreaWardId'] = wardOpt.value;

const aud = fields['Input.CitizenAudienceIds']?.options?.find((o) => o.value && !/chọn/i.test(o.text));

payload['Input.SenderFullName'] = `${MARK} Sender`;
payload['Input.SenderPhone'] = '0900123456';
payload['Input.SenderEmail'] = `monkey-${STAMP}@example.com`;
payload['Input.SenderAddress'] = MARK;
payload['Input.Content'] = `${MARK} nội dung monkey — xã ${WARD} — giữ để QA kiểm tay`;
payload['Input.Proposal'] = MARK;
payload['Input.SourceNote'] = MARK;
payload['Input.InternalNote'] = MARK;
payload.__RequestVerificationToken = token;

const fd = new FormData();
for (const [k, v] of Object.entries(payload)) {
  if (k === 'Input.CitizenAudienceIds') continue;
  fd.append(k, v ?? '');
}
if (aud?.value) fd.append('Input.CitizenAudienceIds', aud.value);

const res = await c.request('/admin/Petitions/CreateManual', {
  method: 'POST',
  headers: { Referer: `${BASE}/admin/Petitions/CreateManual` },
  body: fd,
});
const body = await res.text();
const id = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i)?.[1];
const code = body.replace(/<[^>]+>/g, ' ').match(/KN-\d{8}-[A-Z0-9]+/)?.[0];

const out = {
  at: new Date().toISOString(),
  base: BASE,
  mark: MARK,
  ward: wardOpt?.text || WARD,
  id,
  code,
  status: res.status,
  detailUrl: id ? `${BASE}/admin/Petitions/Detail/${id}` : null,
  workspaceUrl: id ? `${BASE}/admin/Petitions/Workspace/${id}` : null,
  note: 'Giữ lại — QA kiểm tay. Dọn: POST /api/app/petition/{id}/soft-delete',
};

const dir = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft/2026-11-03-seed-monkey-keep');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'hs.json'), JSON.stringify(out, null, 2));

console.log(JSON.stringify(out, null, 2));
if (!id) process.exit(1);
