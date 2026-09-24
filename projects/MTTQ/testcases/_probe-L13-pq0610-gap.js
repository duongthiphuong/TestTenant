'use strict';
const fs = require('fs');
const path = require('path');
const { Client, isDenied } = require('../automation/lib/client.js');
const { docTrangThaiHoSo } = require('../automation/phanquyen/lib/dom.js');

const accountMd = fs.readFileSync(path.join(__dirname, '../automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const ids = [
  '3a23e3ad-1c5b-4487-5379-85746653bd55', // Ban verify PASS
  '3a23bfa2-dfbc-f518-49bd-167d61fd2742', // fixture KEEP 5AA5B919
];

(async () => {
  for (const user of ['admin', 'QA-AT-admin-super']) {
    const c = new Client(user);
    const pass = user === 'admin' ? ADMIN_PASS : QA_PASS;
    const lg = await c.login(user, pass);
    console.log('\nUSER', user, 'login', lg);
    for (const id of ids) {
      const r = await c.get(`/admin/Petitions/Detail/${id}`);
      const html = await r.text();
      const s = docTrangThaiHoSo(html);
      console.log(id.slice(0, 8), {
        http: r.status,
        denied: isDenied(r),
        toggle: html.includes('VisibilityPublicToggle'),
        ma: s.maHoSo,
        giaiDoan: s.giaiDoan,
        congKhai: s.congKhai,
      });
    }
  }
})();
