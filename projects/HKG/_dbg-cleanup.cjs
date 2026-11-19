const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true });
  const s = await L.login(b, 'admin_A');
  const q = "/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST FULLGATE')&$select=Id,Title,Status&$top=10";
  const found = await s.api('GET', q);
  console.log('FOUND', JSON.stringify(found.json?.value || found, null, 2).slice(0, 1000));
  const row = (found.json?.value || [])[0];
  if (!row) {
    console.log('none left');
    await s.ctx.close();
    await b.close();
    return;
  }
  const id = row.Id || row.id;
  const paths = [
    ['POST', '/api/meeting-config/deletes', [id]],
    ['PUT', `/api/meeting-config/${id}/cancel-request-publish`, {}],
    ['POST', `/api/app/meeting/${id}/cancel`, { reason: 'QA cleanup' }],
    ['DELETE', `/api/app/meetings/${id}`, null],
    ['DELETE', `/odata/Meetings/${id}`, null],
    ['POST', '/api/meeting-config/cancel', { id, reason: 'QA' }],
    ['PUT', `/api/meeting-config/${id}/cancel`, { reason: 'QA' }],
    ['POST', '/api/meeting-config/delete', { id }],
  ];
  for (const [m, u, body] of paths) {
    const r = await s.api(m, u, body);
    console.log(m, u, r.status, JSON.stringify(r.json || r.text).slice(0, 220));
  }
  const again = await s.api('GET', q);
  console.log('LEFT', again.json?.value);
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
