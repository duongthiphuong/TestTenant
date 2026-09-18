/** Probe: set IsUseable trên survey + POST odata đúng format */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `_probe-usable-${Date.now()}`);
fs.mkdirSync(OUT, { recursive: true });
const ID = '3a23c0e8-867b-0fca-5e47-893621981223';
const BASE = seed.BASE;

async function api(page, method, url, body, headersExtra) {
  return page.evaluate(
    async ({ method, url, body, headersExtra }) => {
      const headers = { Accept: 'application/json', ...(headersExtra || {}) };
      if (body != null && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
      const res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
        body: body != null ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
      });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { status: res.status, headers: Object.fromEntries([...res.headers.entries()].slice(0, 15)), text: text.slice(0, 3000), json };
    },
    { method, url, body, headersExtra }
  );
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 900 } })).newPage();
  await seed.login(page, accounts.admin_A);

  const report = {};

  // GET variants
  for (const u of [
    `/api/Survey/${ID}`,
    `/odata/survey/${ID}`,
    `/odata/survey(${ID})`,
    `/odata/survey(guid'${ID}')`,
    `/odata/Survey(${ID})`,
  ]) {
    report['GET ' + u] = await api(page, 'GET', BASE + u);
    console.log('GET', u, report['GET ' + u].status, (report['GET ' + u].text || '').slice(0, 120));
  }

  // users
  for (const u of [
    '/api/identity/users?MaxResultCount=20',
    '/api/identity/users?Filter=QA_&MaxResultCount=20',
    '/odata/identityUser?$top=20',
    '/api/app/user?MaxResultCount=20',
  ]) {
    const r = await api(page, 'GET', BASE + u);
    report['USERS ' + u] = { status: r.status, sample: (r.text || '').slice(0, 200) };
    console.log('USERS', u, r.status);
  }

  // POST odata create with full dump
  const votingId = '3a23c045-c794-abf5-bae8-9f5a912a4f57';
  const title = `QA-AUTOTEST-BP-USE-${Date.now().toString().slice(-8)}`;
  const post = await api(page, 'POST', BASE + '/odata/survey', {
    content: title,
    votingId,
    hour: 1,
    minute: 0,
    isDateType: false,
    isUseable: true,
    status: 'Draft',
  });
  report.post = { status: post.status, text: post.text, json: post.json, location: post.headers?.location || post.headers?.Location };
  console.log('POST', post.status, 'loc=', report.post.location, 'text=', post.text.slice(0, 300));

  const newId = post.json?.id || post.json?.Id || (report.post.location || '').match(/[0-9a-f-]{36}/i)?.[0];

  // PATCH attempts
  const ids = [newId, ID].filter(Boolean);
  for (const id of ids) {
    for (const [method, url, body, hdr] of [
      ['PATCH', `/odata/survey(${id})`, { isUseable: true }, { 'Content-Type': 'application/json' }],
      ['PATCH', `/odata/survey(${id})`, { IsUseable: true }, { 'Content-Type': 'application/json', 'If-Match': '*' }],
      ['PUT', `/api/Survey/${id}`, null, null], // filled below
      ['POST', `/api/Survey/${id}/set-usable`, {}, null],
      ['PUT', `/api/Survey/${id}/usable`, { isUseable: true }, null],
    ]) {
      let b = body;
      if (url.startsWith('/api/Survey/') && method === 'PUT' && !url.includes('usable')) {
        const cur = await api(page, 'GET', BASE + `/api/Survey/${id}`);
        if (cur.json) b = { ...cur.json, isUseable: true };
        else continue;
      }
      const r = await api(page, method, BASE + url, b, hdr);
      const key = `${method} ${url}`;
      report[key] = { status: r.status, text: (r.text || '').slice(0, 250) };
      console.log(key, r.status, (r.text || '').slice(0, 100));
    }
  }

  // usable list again
  const usable = await api(
    page,
    'GET',
    BASE + "/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true"
  );
  report.usable = { status: usable.status, count: usable.json?.value?.length, value: usable.json?.value };
  console.log('usable', report.usable.count, JSON.stringify(report.usable.value).slice(0, 300));

  // also try IsUseable eq null vs false
  for (const f of ["IsUseable eq null", "IsUseable eq false", "IsUseable ne false", "status eq 'Draft'"]) {
    const r = await api(page, 'GET', BASE + '/odata/survey?$filter=' + encodeURIComponent(f) + '&$top=5');
    console.log('filter', f, '→', r.status, 'n=', r.json?.value?.length, 'sample=', JSON.stringify(r.json?.value?.[0]).slice(0, 120));
    report['filter ' + f] = { status: r.status, n: r.json?.value?.length, first: r.json?.value?.[0] };
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
