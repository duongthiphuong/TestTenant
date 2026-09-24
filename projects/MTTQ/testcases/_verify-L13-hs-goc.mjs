/**
 * Recheck lại L-13 trên ĐÚNG HS gốc KN-20260917-C92DEF9B + đối chứng Ban tỉnh mới.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, isDenied, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { docTrangThaiHoSo, plain } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/phanquyen/lib/dom.js'),
);

const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist/2026-09-24-verify-L13');
fs.mkdirSync(OUT, { recursive: true });

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const HS_GOC = 'KN-20260917-C92DEF9B';
const HS_GOC_ID = '3a23bfe6-2860-a81d-8e00-cd7dbb2be6a9';
const HS_DOI_CHUNG = 'KN-20260924-01A56FAE';
const HS_DOI_CHUNG_ID = '3a23e3ad-1c5b-4487-5379-85746653bd55';

async function check(user, pass, id, code) {
  const c = new Client(user);
  const lg = await c.login(user, pass);
  if (!lg.ok) return { user, code, status: 'BLOCKED', note: `login fail ${lg.reason}` };
  const r = await c.get(`/admin/Petitions/Detail/${id}`);
  if (isDenied(r) || r.status === 404) return { user, code, status: 'BLOCKED', note: `HTTP ${r.status}` };
  const html = await r.text();
  const s = docTrangThaiHoSo(html);
  const hasToggle = html.includes('VisibilityPublicToggle');
  const t = plain(html);
  const hasLabel = /Công khai hồ sơ/i.test(t);
  const donVi = (t.match(/Đơn vị đang xử lý\s*([^\n]+)/) || [])[1]?.trim();
  return {
    user,
    code,
    status: hasToggle ? 'PASS' : 'FAIL',
    hasToggle,
    hasLabel,
    label: s.congKhai,
    giaiDoan: s.giaiDoan,
    donVi,
    note: hasToggle
      ? `có VisibilityPublicToggle · ${s.congKhai}`
      : `THIẾU toggle (có nhãn chữ=${hasLabel} · ${s.congKhai} · giai đoạn=${s.giaiDoan} · ĐV=${donVi})`,
  };
}

const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, bug: 'L-13', ado: 8097 },
  runs: [],
};

for (let round = 1; round <= 3; round++) {
  const roundRes = { round, goc: [], doiChung: [] };
  for (const user of ['admin', 'QA-AT-admin-super']) {
    const pass = user === 'admin' ? ADMIN_PASS : QA_PASS;
    roundRes.goc.push(await check(user, pass, HS_GOC_ID, HS_GOC));
    roundRes.doiChung.push(await check(user, pass, HS_DOI_CHUNG_ID, HS_DOI_CHUNG));
  }
  report.runs.push(roundRes);
  console.log(
    `R${round} GOC admin=${roundRes.goc[0].status} super=${roundRes.goc[1].status} | DOI_CHUNG admin=${roundRes.doiChung[0].status}`,
  );
}

const gocSeries = report.runs.map((r) => r.goc[0].status);
const allGocFail = gocSeries.every((s) => s === 'FAIL');
const allGocPass = gocSeries.every((s) => s === 'PASS');
report.conclusion = allGocPass ? 'VERIFIED' : allGocFail ? 'REOPEN' : 'FLAKY';
report.gocSeries = gocSeries;
report.gocDetail = report.runs[0].goc[0];
report.doiChungDetail = report.runs[0].doiChung[0];

const lines = [
  `# Recheck L-13 · #8097 — **${report.conclusion}** (đo lại đúng HS gốc)`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| HS gốc (BUG-LIST) | \`${HS_GOC}\` → **${gocSeries.join(' · ')}** |`,
  `| Chi tiết gốc | ${report.gocDetail.note} |`,
  `| Đối chứng Ban tỉnh mới | \`${HS_DOI_CHUNG}\` → **${report.doiChungDetail.status}** (${report.doiChungDetail.note}) |`,
  '',
  '## Kết luận',
  '',
];
if (report.conclusion === 'REOPEN') {
  lines.push(
    'HS gốc vẫn **thiếu** `VisibilityPublicToggle` (chỉ còn chữ «Công khai hồ sơ · Không công khai»).',
  );
  lines.push(
    'HS Ban tỉnh mới (`01A56FAE`) có toggle — triệu chứng **không đồng nhất**; không được coi là đã fix.',
  );
  lines.push('');
  lines.push('Lượt verify trước (01A56FAE PASS 3/3) **không thay** được case gốc → huỷ VERIFIED.');
}

fs.writeFileSync(path.join(OUT, 'REPORT-GOC.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT-GOC.md'), lines.join('\n'), 'utf8');
// overwrite main REPORT to avoid misleading VERIFIED
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
console.log('\nCONCLUSION', report.conclusion, gocSeries);
