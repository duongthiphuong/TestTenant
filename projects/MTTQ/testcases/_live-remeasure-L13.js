'use strict';
const fs = require('fs');
const path = require('path');
const { Client, isDenied } = require('../automation/lib/client.js');
const { docTrangThaiHoSo, plain } = require('../automation/phanquyen/lib/dom.js');

const OUT = path.join(__dirname, '../results/recheck-buglist/2026-09-24-verify-L13');
fs.mkdirSync(OUT, { recursive: true });

const accountMd = fs.readFileSync(path.join(__dirname, '../automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

async function shot(user, pass, id, code) {
  const c = new Client(user);
  const lg = await c.login(user, pass);
  const r = await c.get(`/admin/Petitions/Detail/${id}`);
  const html = await r.text();
  const s = docTrangThaiHoSo(html);
  const t = plain(html);
  const hasToggle = html.includes('VisibilityPublicToggle');
  const checked = /id="VisibilityPublicToggle"[^>]*\bchecked\b/i.test(html);
  const i = t.indexOf('Công khai hồ sơ');
  const excerpt = i >= 0 ? t.slice(i, i + 220) : t.slice(0, 300);
  fs.writeFileSync(path.join(OUT, `live-${code}-${user}.txt`), t.slice(0, 4000));
  const fi = html.indexOf('VisibilityPublic');
  fs.writeFileSync(
    path.join(OUT, `live-${code}-${user}-form.html`),
    fi >= 0 ? html.slice(Math.max(0, fi - 200), fi + 600) : '(no VisibilityPublic in HTML)',
  );
  return {
    user,
    code,
    login: lg.ok,
    http: r.status,
    denied: isDenied(r),
    hasToggle,
    checked,
    congKhai: s.congKhai,
    giaiDoan: s.giaiDoan,
    donViXuLy: (t.match(/Đơn vị đang xử lý\s*([^\n]+)/) || [])[1],
    excerpt,
  };
}

(async () => {
  const targets = [
    { id: '3a23bfe6-2860-a81d-8e00-cd7dbb2be6a9', code: 'C92DEF9B' },
    { id: '3a23e3ad-1c5b-4487-5379-85746653bd55', code: '01A56FAE' },
  ];
  const rows = [];
  for (const tg of targets) {
    rows.push(await shot('admin', ADMIN_PASS, tg.id, tg.code));
    rows.push(await shot('QA-AT-admin-super', QA_PASS, tg.id, tg.code));
  }
  console.log(JSON.stringify(rows, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'live-remeasure.json'),
    JSON.stringify({ at: new Date().toISOString(), rows }, null, 2),
  );
})();
