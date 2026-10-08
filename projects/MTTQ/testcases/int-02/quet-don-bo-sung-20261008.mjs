// Quét sau batch bổ sung 08/10: (1) mọi lượt *-bo-sung trong ngày không có CLEANUP_FAILED;
// (2) trên UAT không còn hồ sơ QA-AUTOTEST chưa xóa mềm. Chỉ đọc, không xóa.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(HERE, '../../../..');
const require = createRequire(import.meta.url);
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
for (const l of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }

const RES = path.join(repo, 'projects/MTTQ/results/phanquyen');
const luot = fs.readdirSync(RES).filter((d) => /^20261008\d{4}-bo-sung$/.test(d)).sort();
const bang = [];
for (const d of luot) {
  const f = path.join(RES, d, 'ket-qua.json');
  if (!fs.existsSync(f)) { bang.push({ luot: d, loi: 'không có ket-qua.json' }); continue; }
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  bang.push({ luot: d, hoSo: j.don.length, daXoa: j.don.filter((x) => x.ok).length, cleanupFailed: j.cleanupFailed.length, invalidated: j.invalidated || null, soCase: Object.keys(j.cases).length });
}

const c = new Client('admin');
if (!(await c.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
const con = [];
let tong = 0;
for (let skip = 0; skip < 5000; skip += 100) {
  const r = await c.json('GET', `/api/app/petition?Filter=QA-AUTOTEST&MaxResultCount=100&SkipCount=${skip}`);
  const items = r.data?.items || [];
  tong = r.data?.totalCount ?? tong;
  for (const x of items) {
    const txt = `${x.title || ''} ${x.contentPreview || ''} ${x.senderDisplayName || ''}`;
    if (/QA-AUTOTEST/i.test(txt) && !x.isDeleted) con.push({ code: x.petitionId, status: x.status, tao: x.creationTime, donVi: x.assignedOrganizationUnitName, thuocLuotHomNay: x.creationTime?.startsWith('2026-10-08') });
  }
  if (items.length < 100) break;
}
const out = { luc: new Date().toISOString(), luot: bang, danhSachThuong: { totalCount: tong, conQaAutotestChuaXoa: con } };
fs.writeFileSync(path.join(RES, '202610081718-bo-sung', 'quet-don.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify({ luot: bang.length, cleanupFailed: bang.reduce((s, x) => s + (x.cleanupFailed || 0), 0), hoSo: bang.reduce((s, x) => s + (x.hoSo || 0), 0), daXoa: bang.reduce((s, x) => s + (x.daXoa || 0), 0), totalCountLoc: tong, conChuaXoa: con.length }));
