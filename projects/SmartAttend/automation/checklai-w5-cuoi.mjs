import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool } from './checklai-w2-lib.mjs';
import { now } from './checklai-w3-lib.mjs';
const NAME='QA-AUTOTEST-CL1223-KEY', API='https://attendance-api.ddns.net/api/integration/v1/attendance';
const s = await open('cl-w5-cuoi');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
await login(page, loadCred()); await pickSchool(page);
const failed = async (tag) => { const f=api.length; await page.goto(`${BASE}/ket-noi/nhat-ky`); await page.waitForTimeout(9000);
  console.log(now(),'BC',tag,JSON.stringify((await page.locator('.ant-table-tbody tr').allInnerTexts()).map(x=>x.replace(/\s+/g,' ')))); await shot('bc-'+tag);
  await page.locator('button:not(.row-action)').filter({hasText:'Xem bản ghi lỗi'}).click(); await page.waitForTimeout(5000);
  console.log('failed', api.slice(f).filter(a=>a.url.includes('/failed')).pop()?.body.slice(0,40)); await shot('loi-'+tag); };
await failed('sau-retry');
let key;
try {
  await page.goto(`${BASE}/ket-noi/phan-mem-truong`);
  await page.locator('input[placeholder="Tên đơn vị dùng khóa"]').fill(NAME);
  const resp = page.waitForResponse(r=>r.request().method()==='POST' && r.url().includes('integration-key'), {timeout:60000});
  await page.getByRole('button',{name:'Tạo khóa'}).click(); key = (await (await resp).json()).apiKey;
  const get = async () => { const r = await fetch(`${API}?schoolCode=00000000&from=2026-12-23&to=2026-12-23`, {headers:{'X-Api-Key':key}}); return { status:r.status, items: r.ok ? await r.json() : [] }; };
  const g = await get(); const mine = g.items.filter(i=>/CL1223G/.test(i.studentCode));
  console.log(now(),'GET',g.status,g.items.length, JSON.stringify(mine.map(i=>[i.studentCode,i.occurredAtUtc,i.syncState])));
  if (mine.length) { const r = await fetch(`${API}/ack`, {method:'POST', headers:{'X-Api-Key':key,'Content-Type':'application/json'}, body:JSON.stringify({ids:mine.map(i=>i.id), failed:[]})}); console.log(now(),'ACK',r.status,await r.text()); await failed('sau-ack-lai'); }
} finally {
  await page.goto(`${BASE}/ket-noi/phan-mem-truong`); const row = page.locator('.ant-table-tbody tr').filter({hasText:NAME}).filter({hasText:'Đang dùng'});
  await row.first().waitFor({timeout:30000}); await row.first().getByRole('button').last().click(); await page.waitForTimeout(1500);
  await page.locator('.ant-popover:visible, .ant-modal-content:visible').last().locator('button').last().click(); await page.waitForTimeout(4000);
  await page.reload(); await page.waitForTimeout(8000);
  console.log('khoa thu con dang dung:', await row.count());
  if (key) console.log('goi sau thu hoi', (await fetch(`${API}?schoolCode=00000000&maxResultCount=1`,{headers:{'X-Api-Key':key}})).status);
  console.log(s.evid); await s.browser.close();
}
