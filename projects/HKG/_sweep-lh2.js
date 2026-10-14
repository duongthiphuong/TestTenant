/** Dọn phiên sót của đúng RUN_ID lượt lh2. Xóa file này sau khi chạy. */
const L = require('./w3-lib');
const RUN = '202610141504';
const known = 'a74b243a-3e3f-f62f-f1af-1a536c8e0ce8';
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const ADM = await L.login(browser, 'admin_A');
  const collect = async () => {
    const r = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN}')&$select=Id,Title&$top=50`);
    if (r.status < 300 && r.json && Array.isArray(r.json.value)) return r.json.value.map((v) => ({ id: v.Id || v.id, title: v.Title || v.title || '' }));
    const out = [];
    for (let skip = 0; skip < 400; skip += 100) {
      const q = await ADM.api('GET', `/odata/Meetings?$orderby=CreationTime desc&$top=100&$skip=${skip}&$select=Id,Title`);
      const v = (q.json && q.json.value) || [];
      for (const x of v) { const title = x.Title || x.title || ''; if (title.includes(RUN)) out.push({ id: x.Id || x.id, title }); }
      if (v.length < 100) break;
    }
    const one = await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${known}&$select=Id,Title`);
    for (const x of (one.json && one.json.value) || []) { const title = x.Title || x.title || ''; if (title.includes(RUN)) out.push({ id: x.Id || x.id, title }); }
    return out;
  };
  let mine = await collect();
  const seen = new Set();
  mine = mine.filter((m) => String(m.title).includes(RUN) && !seen.has(m.id) && seen.add(m.id));
  console.log('truoc', mine.length);
  for (const m of mine) { const c = await L.cleanupMeeting(ADM, m.id, m.title); console.log(String(m.id).slice(0, 8), 'left', c.left); }
  const again = (await collect()).filter((m) => String(m.title).includes(RUN));
  console.log('doc lai', again.length);
  await ADM.ctx.close(); await browser.close();
  if (again.length) process.exit(1);
})().catch((e) => { console.error(String(e && e.message || e).split('\n')[0]); process.exit(1); });
