import fs from 'fs';
import { open, login, loadCred, BASE } from './checklai-lib.mjs';
import { pickSchool, openSim, studentList, deviceUsers, deviceTab, DEVICES } from './checklai-w2-lib.mjs';
import { now, addUser, punch } from './checklai-w3-lib.mjs';
const NAME='QA-AUTOTEST-CL1223-KEY', API='https://attendance-api.ddns.net/api/integration/v1/attendance';
const s = await open('cl-w5-lo');
const { page, shot, api } = s;
await page.setViewportSize({width:1900,height:1100});
page.on('dialog', d=>d.accept());
let key = null, G = null;
const mask = (x) => key ? x.split(key).join('***') : x;
const report = async (tag) => { await page.goto(`${BASE}/ket-noi/nhat-ky`); await page.waitForTimeout(10000);
  console.log(now(),'BC',tag,JSON.stringify((await page.locator('.ant-table-tbody tr').allInnerTexts()).map(x=>x.replace(/\s+/g,' ')))); await shot('bc-'+tag); };
const get = async (q) => { const r = await fetch(`${API}?${q}`, {headers:{'X-Api-Key':key}}); const t = await r.text(); let j; try { j = JSON.parse(t) } catch {}; return { status:r.status, total:r.headers.get('x-total-count'), items: Array.isArray(j) ? j : (j?.items ?? []), raw: mask(t).slice(0,300) }; };
const ack = async (body) => { const r = await fetch(`${API}/ack`, {method:'POST', headers:{'X-Api-Key':key,'Content-Type':'application/json'}, body:JSON.stringify(body)}); console.log(now(),'ACK',r.status, mask(await r.text()).slice(0,500)); };
try {
  await login(page, loadCred()); await pickSchool(page);
  await report('0-truoc');
  const ts = String(Date.now()).slice(-6); G = { code:`CL1223G${ts}`, name:`QA-AUTOTEST-CL1223-G-${ts}`, pin:'9906' };
  await studentList(page, G.code); await pickSchool(page);
  await page.getByRole('button',{name:/Thêm mới/}).click();
  let m = page.locator('.ant-modal:visible').first();
  await m.locator('#code').fill(G.code); await m.locator('#fullName').fill(G.name); await m.locator('#birthYear').fill('2015');
  await page.waitForTimeout(800); await m.locator('#classRoomId').click({force:true}); await page.waitForTimeout(800);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:'Lớp học của Trang'}).first().click();
  await m.getByRole('button',{name:'Lưu'}).click(); await page.waitForTimeout(4000);
  const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
  await addUser(t,'Chấm công 2',G.pin,'QA-AUTOTEST-CL1223-G'); await punch(t,'Chấm công 2',G.pin,'2026-12-23T14:00');
  const rr = page.locator('.ant-table-tbody tr').filter({hasText:G.pin}); const t0=Date.now(); let ok=false;
  while (!ok && Date.now()-t0<600000) { await page.goto(`${BASE}/khai-bao/chua-anh-xa`); await page.waitForTimeout(12000); ok = await rr.count()>0; }
  await rr.locator('button[aria-label="Gán người"]').click(); await page.waitForTimeout(2000);
  m = page.locator('.ant-modal-content:visible').last();
  await m.locator('.ant-select').last().click(); await page.keyboard.type(G.code); await page.waitForTimeout(2500);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:ts}).first().click();
  await m.getByRole('button',{name:/^(Lưu|Gán|Gán người|Xác nhận)$/}).click(); await page.waitForTimeout(4000); console.log(now(),'GAN',G.code);
  await punch(t,'Chấm công 2',G.pin,'2026-12-23T14:30'); await page.waitForTimeout(100000);
  await page.goto(`${BASE}/ket-noi/phan-mem-truong`);
  await page.locator('input[placeholder="Tên đơn vị dùng khóa"]').fill(NAME);
  const resp = page.waitForResponse(r=>r.request().method()==='POST' && r.url().includes('/api/'), {timeout:60000});
  await page.getByRole('button',{name:'Tạo khóa'}).click();
  const r = await resp; const j = await r.json();
  key = j.apiKey ?? j.key ?? j.plainTextKey ?? j.secret ?? j.rawKey;
  console.log(now(),'TAO KHOA', r.status(), r.url().split('/api/')[1], Object.keys(j).join(','), 'co khoa:', !!key);
  if (!key) throw new Error('khong lay duoc khoa');
  const q = 'schoolCode=00000000&includeSynced=false&maxResultCount=1000';
  for (const v of ['from=2026-12-23&to=2026-12-23','from=2026-12-23&to=2026-12-24','from=2026-12-23T00:00:00&to=2026-12-23T23:59:59']) { const x = await get('schoolCode=00000000&maxResultCount=1000&'+v); console.log('LOC', v, x.status, x.total, x.items.length); }
  const g = await get(q);
  console.log(now(),'GET',g.status,g.total,g.items.length,Object.keys(g.items[0]??{}).join(','), g.items.length?'':g.raw);
  0 && console.log(JSON.stringify(g.items.map(i=>[(i.studentCode||'').slice(0,14),(i.occurredAtUtc||'').slice(0,19),i.syncState])));
  const mine = g.items.filter(i=>/CL1223G/.test(i.studentCode??''));
  console.log(JSON.stringify(mine.map(i=>[i.id,i.studentCode,i.occurredAtUtc??i.occurredAt])));
  if (mine.length!==2) throw new Error('so luot G = '+mine.length);
  const body = { ids:[mine[0].id], failed:[{ id:mine[1].id, error:'QA-AUTOTEST-CL1223 loi gia lap' }] };
  await ack(body); await report('1-sau-ack');
  await ack(body); await report('2-ack-lap');
  console.log('GET con lai CL1223', (await get(q)).items.filter(i=>/CL1223G/.test(i.studentCode)).length);
  await page.getByRole('button',{name:'Xem bản ghi lỗi'}).click(); await page.waitForTimeout(6000);
  const d = page.locator('.ant-drawer-content:visible, .ant-modal-content:visible');
  console.log('LOI', (await d.count()) ? (await d.last().innerText()).replace(/\s+/g,' ').slice(0,900) : (await page.locator('body').innerText()).split('@gmail.com')[1]?.replace(/\s+/g,' ').slice(0,900)); await shot('ban-ghi-loi');
  await page.goto(`${BASE}/ket-noi/nhat-ky`); await page.waitForTimeout(8000);
  const f = api.length; await page.getByRole('button',{name:'Đồng bộ lại bản ghi lỗi'}).click(); await page.waitForTimeout(2500);
  const box = page.locator('.ant-popover:visible, .ant-modal-content:visible');
  if (await box.count()) { console.log('XACNHAN', await box.last().innerText()); await box.last().locator('button').last().click(); await page.waitForTimeout(3000); }
  console.log(now(),'DONGBOLAI', api.slice(f).filter(a=>a.method!=='GET').map(a=>`${a.status} ${a.url.split('/api/')[1]} ${a.body.slice(0,300)}`).join(';'), (await page.locator('.ant-message, .ant-notification').allInnerTexts()).join(' '));
  await report('3-dong-bo-lai');
  const again = (await get(q)).items.filter(i=>/CL1223G/.test(i.studentCode)); console.log('GET lai', again.map(i=>i.studentCode));
  if (again.length) { await ack({ ids: again.map(i=>i.id), failed: [] }); await report('4-ack-lai'); }
} catch (e) { console.log('LOI SCRIPT', mask(e.message)); }
try {
  await page.goto(`${BASE}/ket-noi/phan-mem-truong`); const row = page.locator('.ant-table-tbody tr').filter({hasText:NAME}).filter({hasText:'Đang dùng'}); await row.first().waitFor({timeout:30000});
  console.log('KHOA', (await row.first().innerText()).replace(/\s+/g,' '), await row.first().locator('button').evaluateAll(e=>e.map(x=>x.getAttribute('aria-label')||x.innerText)));
  await row.first().locator('button').last().click(); await page.waitForTimeout(1500);
  const box = page.locator('.ant-popover:visible, .ant-modal-content:visible'); if (await box.count()) { console.log('XACNHAN', await box.last().innerText()); await box.last().locator('button').last().click(); await page.waitForTimeout(3000); }
  await page.reload(); await page.waitForTimeout(8000); console.log('KHOA sau', JSON.stringify((await page.locator('.ant-table-tbody').first().innerText()).split('\n').filter(x=>x.trim()).join(' '))); await shot('khoa-sau');
  if (key) console.log('goi bang khoa sau thu hoi', (await get('schoolCode=00000000&maxResultCount=1')).status);
} catch (e) { console.log('LOI THU HOI', mask(e.message)); }
try { if (G) {
  await studentList(page, G.code);
  await page.locator('.ant-table-tbody tr').filter({hasText:G.code}).locator('button[aria-label="Xóa học sinh"]').click(); await page.waitForTimeout(1500);
  await page.locator('.ant-popover:visible, .ant-modal-content:visible').last().locator('button').last().click(); await page.waitForTimeout(4000);
  console.log('XOA G; web con', await studentList(page,'CL1223'));
  await page.waitForTimeout(120000);
  const t = await openSim(s.browser); t.on('dialog', d=>d.accept());
  for (const [sn,n] of DEVICES) { await deviceTab(t,n); await t.locator('#userFilter').fill(G.pin); await t.waitForTimeout(1500);
    const u = t.locator('table tbody tr').filter({visible:true, hasText:'QA-AUTOTEST-CL1223'});
    if (await u.count()===1) { await u.locator('button.dropdown-toggle').click(); await t.getByText('Xóa người dùng').filter({visible:true}).click(); await t.waitForTimeout(2000);
      const b = t.locator('.modal:visible button.btn-danger, .swal2-confirm:visible'); if (await b.count()) await b.first().click(); await t.waitForTimeout(3000); }
    const a = await deviceUsers(t,n,'CL1223'); console.log('SACH',n,a.total,JSON.stringify(a.rows)); }
} } catch (e) { console.log('LOI DON', mask(e.message)); }
console.log(s.evid); await s.browser.close();




