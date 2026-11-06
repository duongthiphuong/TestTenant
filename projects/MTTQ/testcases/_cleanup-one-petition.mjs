import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const { Client } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const code = process.argv[2] || 'KN-20261105-E76D44F6';
const idArg = process.argv[3] || null;
const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const a = new Client('c');
const login = await a.login('admin', ADMIN);
if (!login.ok) {
  console.error(login);
  process.exit(1);
}

let id = idArg;
if (!id) {
  const r = await a.json(
    'GET',
    `/api/app/petition?Filter=${encodeURIComponent(code)}&MaxResultCount=20`,
  );
  const items = r.data?.items || [];
  console.log(
    'search',
    items.slice(0, 5).map((x) => ({
      id: x.id,
      code: x.code || x.petitionCode,
      isDeleted: x.isDeleted,
      status: x.status,
    })),
  );
  const hit =
    items.find((x) => (x.code || x.petitionCode) === code) ||
    items.find((x) => String(x.id) === '3a24bbfb-2a19-f9bf-289f-5dfea0597806') ||
    items[0];
  id = hit?.id;
}
if (!id) {
  console.error('not found');
  process.exit(1);
}

const soft = await a.json('POST', `/api/app/petition/${id}/soft-delete`, {
  reason: 'QA-AUTOTEST-MUMU-HAPPY cleanup',
});
console.log('soft-delete', soft.status, (soft.text || '').slice(0, 200));
const again = await a.json('GET', `/api/app/petition/${id}`);
console.log('after', {
  status: again.status,
  code: again.data?.code || again.data?.petitionCode,
  isDeleted: again.data?.isDeleted,
});
