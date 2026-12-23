'use strict';
/** Chỉ đọc: đếm user qa-ccu-* đang có trên product-qc. node count-ccu-users.cjs */
const fs = require('fs');
const { loadConfig, loadAdminFromAccounts } = require('./lib/config');
const { loginSession, playwright } = require('./lib/auth');
const { makeClient } = require('./lib/api');

(async () => {
  const cfg = loadConfig();
  const admin = loadAdminFromAccounts(cfg);
  const { chromium } = playwright();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  try {
    const s = await loginSession(browser, cfg, { user: admin.user, pass: admin.pass });
    if (!s.loginOk) throw new Error('Admin không đăng nhập được');
    const client = makeClient(s);
    const found = [];
    for (let skip = 0; ; skip += 100) {
      const r = await client.api('GET', `/api/identity/users?filter=qa-ccu&maxResultCount=100&skipCount=${skip}`);
      if (r.status !== 200 || !r.json) throw new Error('Đọc danh sách user lỗi HTTP ' + r.status);
      found.push(...r.json.items);
      if (!r.json.items.length || found.length >= r.json.totalCount) break;
    }
    const expected = new Set(Array.from({ length: cfg.userCount }, (_, i) => cfg.userPrefix + String(i + 1).padStart(2, '0')));
    const inPool = found.filter((u) => expected.has(u.userName));
    const outside = found.filter((u) => !expected.has(u.userName));
    const out = {
      time: new Date().toISOString(),
      ui: cfg.baseUrl,
      api: s.apiOrigin,
      adminAlias: admin.alias,
      total: found.length,
      inPool: inPool.length,
      inPoolNameMismatch: inPool.filter((u) => !String(u.name || '').startsWith(cfg.prefix)).map((u) => u.userName),
      outsidePool: outside.map((u) => ({ userName: u.userName, name: u.name })),
    };
    if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ ...out, users: found.map((u) => u.userName) }, null, 2));
    console.log(JSON.stringify(out, null, 2));
  } finally {
    await browser.close().catch(() => null);
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
