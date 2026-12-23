import { open, login, loadCred, BASE } from './checklai-lib.mjs';

const s = await open('cl-w1-probe');
const { page, text, shot, api } = s;
await login(page, loadCred());
await page.goto(`${BASE}/quan-tri/tai-khoan`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);

const controls = () => page.evaluate(() => [...document.querySelectorAll('button,[role=tab],input,select,[role=combobox],a[role=button]')]
  .filter((e) => e.offsetParent !== null)
  .map((e) => [e.tagName, e.getAttribute('role') || e.type || '', (e.innerText || e.getAttribute('aria-label') || e.placeholder || e.title || '').trim().replace(/\s+/g, ' ')].join('|')));

const dump = async (name) => {
  console.log(`\n===== ${name} =====\n${await text()}\n--- controls ---\n${(await controls()).join('\n')}`);
  await shot(name);
};

await dump('01-tab-tai-khoan');
await page.getByText('Vai trò và phạm vi trường', { exact: true }).first().click().catch((e) => console.log('TAB ERR', e.message));
await page.waitForTimeout(3000);
await dump('02-tab-vai-tro');
console.log('\n--- API ---');
for (const a of api) console.log(a.method, a.status, a.url, a.body.slice(0, 250));
console.log('OUT', s.out);
await s.browser.close();
