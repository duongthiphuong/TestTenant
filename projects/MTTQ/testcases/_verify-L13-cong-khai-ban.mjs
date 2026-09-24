/**
 * Verify L-13 / ADO #8097 — Super admin thiếu «Công khai hồ sơ» khi HS ở Ban.
 * Case gốc: PQ-06.10 (phần C) · HS gốc: KN-20260917-C92DEF9B (hoặc HS khác đang Ban).
 * Phase 1: chứng nhân → case gốc ×3.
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
if (!ADMIN_PASS || !QA_PASS) {
  console.error('BLOCKED: không đọc được mật khẩu từ account.md');
  process.exit(1);
}

const SUPER_USERS = ['admin', 'QA-AT-admin-super']; // BUG-LIST dùng admin; PQ-06.10 dùng QA-AT-admin-super
const log = (...a) => console.log(...a);

function hasCongKhaiToggle(html) {
  // Cùng phép đo PQ-06.10: có control VisibilityPublicToggle
  return html.includes('VisibilityPublicToggle');
}

function labelCongKhai(html) {
  const t = plain(html);
  return (t.match(/Công khai hồ sơ\s+(Không công khai|Công khai)/) || [])[1] || null;
}

async function detailCheck(client, id) {
  const r = await client.get(`/admin/Petitions/Detail/${id}`);
  if (isDenied(r) || r.status === 404) {
    return { ok: false, status: r.status, denied: isDenied(r) };
  }
  const html = await r.text();
  const s = docTrangThaiHoSo(html);
  return {
    ok: true,
    status: r.status,
    hasToggle: hasCongKhaiToggle(html),
    hasHandler: /VisibilityPublicToggle|SetVisibilityPublic/i.test(html),
    label: labelCongKhai(html),
    maHoSo: s.maHoSo,
    giaiDoan: s.giaiDoan,
    donVi: s.donViDangGiu,
    trangThai: s.trangThai,
    congKhai: s.congKhai,
    snippet: plain(html).slice(0, 400),
  };
}

async function tryToggleOn(client, id) {
  // Chỉ thử nếu có form — không bắt buộc PASS nếu chỉ thiếu enable path
  const r = await client.get(`/admin/Petitions/Detail/${id}`);
  const html = await r.text();
  if (!/VisibilityPublicToggle|SetVisibilityPublic/i.test(html)) {
    return { attempted: false, reason: 'không có control' };
  }
  // Parse antiforgery + POST handler nếu có
  const token = (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || [])[1];
  if (!token) return { attempted: false, reason: 'không có antiforgery' };
  const post = await client.postForm(`/admin/Petitions/Detail/${id}?handler=SetVisibilityPublic`, {
    __RequestVerificationToken: token,
    isPublic: 'true',
  });
  const after = await detailCheck(client, id);
  return {
    attempted: true,
    postStatus: post.status,
    postUrl: post.finalUrl,
    afterLabel: after.label,
    afterHasToggle: after.hasToggle,
  };
}

const report = {
  fingerprint: {
    at: new Date().toISOString(),
    base: BASE,
    bug: 'L-13',
    ado: 8097,
    caseGoc: 'PQ-06.10 (phần C · super admin @ Ban)',
  },
  witness: null,
  banCandidates: [],
  runs: [],
};

const admin = new Client('verify-admin');
const loginAdmin = await admin.login('admin', ADMIN_PASS);
if (!loginAdmin.ok) {
  console.error('BLOCKED: login admin fail', loginAdmin.reason);
  process.exit(1);
}

// —— Ambient: PQ-05.5 (module khác) — ghi nhận, không chặn ——
{
  const r = await admin.get(
    '/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER',
  );
  report.ambientPq055 = {
    http: r.status,
    note: `PQ-05.5 ambient: PermissionManagementModal → ${r.status} (lượt gốc PASS = 403)`,
  };
  log('ambient', report.ambientPq055.note);
}

// —— Tìm HS Ban + HS không-Ban (chứng nhân cùng module Detail) ——
async function listByStage(adminClient) {
  const ban = [];
  const nonBan = [];
  const seen = new Set();
  for (const accessMode of ['Processing', 'All', 'New']) {
    const q = new URLSearchParams({
      accessMode,
      maxResultCount: '40',
      sorting: 'creationTime desc',
    });
    const r = await adminClient.json('GET', `/api/app/petition?${q}`);
    for (const it of r.data?.items || []) {
      if (seen.has(it.id)) continue;
      seen.add(it.id);
      const stage = `${it.workflowStageLabel || ''} ${it.assignedOrganizationUnitName || ''}`;
      const row = {
        id: it.id,
        code: it.petitionId,
        stage: it.workflowStageLabel,
        ou: it.assignedOrganizationUnitName,
        status: it.status,
        statusLabel: it.statusLabel,
        step: it.currentStepCode,
      };
      if (/ban dân chủ/i.test(stage)) ban.push(row);
      else if (it.workflowStageLabel || it.assignedOrganizationUnitName) nonBan.push(row);
    }
  }
  ban.sort(
    (a, b) =>
      (a.code === 'KN-20260917-C92DEF9B' ? 0 : 1) - (b.code === 'KN-20260917-C92DEF9B' ? 0 : 1),
  );
  return { ban, nonBan };
}

const { ban: banList, nonBan: nonBanList } = await listByStage(admin);
report.banCandidates = banList.slice(0, 10);
report.nonBanSample = nonBanList.slice(0, 5);
log('Ban HS:', banList.length, banList.slice(0, 3).map((h) => h.code));
log('Non-Ban sample:', nonBanList.slice(0, 3).map((h) => `${h.code}@${h.stage}`));

if (!banList.length) {
  report.conclusion = 'BLOCKED';
  report.reason = 'Không tìm thấy HS đang ở Ban — không recheck được đúng điều kiện L-13';
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), `# Recheck L-13 (#8097) — BLOCKED\n\n${report.reason}\n`);
  console.error(report.reason);
  process.exit(2);
}

// —— 1. CHỨNG NHÂN cùng module: admin trên HS KHÔNG ở Ban — luật C: vẫn phải có toggle ——
log('=== WITNESS admin @ non-Ban Detail ===');
{
  const wHs = nonBanList[0];
  if (!wHs) {
    report.witness = {
      id: 'admin-nonBan-toggle',
      status: 'BLOCKED',
      note: 'không có HS non-Ban để chứng nhân',
    };
  } else {
    const d = await detailCheck(admin, wHs.id);
    const pass = d.ok && d.hasToggle;
    report.witness = {
      id: 'admin-nonBan-toggle',
      status: !d.ok ? 'BLOCKED' : pass ? 'PASS' : 'FAIL',
      hs: wHs,
      note: d.ok
        ? `${wHs.code} stage=${d.giaiDoan} ou=${d.donVi} toggle=${d.hasToggle} label=${d.label}`
        : `HTTP ${d.status}`,
    };
  }
  log(report.witness.status, report.witness.note);
}

if (report.witness.status === 'FAIL') {
  report.conclusion = 'BLOCKED';
  report.reason =
    'Chứng nhân FAIL: admin cũng thiếu toggle trên HS không-Ban — lệch toàn cục, không kết luận riêng L-13 (Ban)';
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'REPORT.md'),
    `# Recheck L-13 (#8097) — BLOCKED\n\n${report.reason}\n\nWitness: ${report.witness.note}\n`,
  );
  console.error(report.reason);
  process.exit(2);
}
if (report.witness.status === 'BLOCKED') {
  report.conclusion = 'BLOCKED';
  report.reason = report.witness.note;
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  process.exit(2);
}

const target = banList[0];
report.target = target;
log('Target Ban HS:', target);

// —— 2+3. CASE GỐC ×3 ——
for (let round = 1; round <= 3; round++) {
  log(`\n=== RUN ${round}/3 ===`);
  const roundRes = { round, at: new Date().toISOString(), byUser: {} };
  for (const user of SUPER_USERS) {
    const c = new Client(`r${round}-${user}`);
    const pass = user === 'admin' ? ADMIN_PASS : QA_PASS;
    const lg = await c.login(user, pass);
    if (!lg.ok) {
      roundRes.byUser[user] = { status: 'BLOCKED', note: `login fail: ${lg.reason}` };
      continue;
    }
    const d = await detailCheck(c, target.id);
    let toggleTry = null;
    if (d.ok && d.hasToggle) {
      toggleTry = await tryToggleOn(c, target.id);
    }
    const passCase = d.ok && d.hasToggle; // L-13: phải CÓ toggle; «bật được» ghi nhận qua try
    roundRes.byUser[user] = {
      status: !d.ok ? 'BLOCKED' : passCase ? 'PASS' : 'FAIL',
      hasToggle: d.hasToggle,
      hasHandler: d.hasHandler,
      label: d.label,
      giaiDoan: d.giaiDoan,
      donVi: d.donVi,
      trangThai: d.trangThai,
      toggleTry,
      evidenceNote: d.ok
        ? `toggle=${d.hasToggle} label=${d.label} giaiĐoạn=${d.giaiDoan} đơnVị=${d.donVi}`
        : `HTTP ${d.status}`,
    };
    log(user, roundRes.byUser[user].status, roundRes.byUser[user].evidenceNote);
  }
  // L-13 BUG-LIST = admin; PQ-06.10 = ADMIN_SUPER role (= QA-AT-admin-super ưu tiên, admin nếu cùng quyền)
  const primary = roundRes.byUser['QA-AT-admin-super'] || roundRes.byUser.admin;
  const adminBuglist = roundRes.byUser.admin;
  roundRes.verdictL13 = adminBuglist?.status; // theo bước BUG-LIST
  roundRes.verdictPQ0610C = primary?.status;
  report.runs.push(roundRes);
  await new Promise((r) => setTimeout(r, 400));
}

const statuses = report.runs.map((r) => r.verdictL13);
const allPass = statuses.every((s) => s === 'PASS');
const allFail = statuses.every((s) => s === 'FAIL');
const anyBlocked = statuses.includes('BLOCKED');
let conclusion;
if (anyBlocked && !statuses.includes('PASS') && !statuses.includes('FAIL')) conclusion = 'BLOCKED';
else if (allFail) conclusion = 'REOPEN';
else if (allPass) conclusion = 'VERIFIED';
else if (new Set(statuses.filter((s) => s === 'PASS' || s === 'FAIL')).size > 1) conclusion = 'FLAKY';
else conclusion = statuses.includes('FAIL') ? 'REOPEN' : 'BLOCKED';

report.conclusion = conclusion;
report.statusSeries = statuses;

const lines = [
  `# Recheck L-13 · ADO #8097 — ${conclusion}`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| Case gốc | PQ-06.10 phần C (super admin luôn có toggle) |`,
  `| BUG-LIST bước | admin → HS ở Ban → tìm «Công khai hồ sơ» |`,
  `| HS đo | \`${target.code}\` · ${target.stage || ''} · OU ${target.ou || ''} |`,
  `| Chứng nhân | admin @ non-Ban Detail → **${report.witness.status}** (${report.witness.note}) |`,
  `| Ambient PQ-05.5 | ${report.ambientPq055?.note || '—'} |`,
  `| Series L-13 (admin) | ${statuses.join(' · ')} |`,
  '',
  '## Chi tiết từng lượt',
  '',
];
for (const r of report.runs) {
  lines.push(`### Lượt ${r.round}`);
  for (const [u, v] of Object.entries(r.byUser)) {
    lines.push(`- **${u}**: **${v.status}** — ${v.evidenceNote}`);
    if (v.toggleTry?.attempted) {
      lines.push(`  - Thử bật: POST ${v.toggleTry.postStatus} → label sau=${v.toggleTry.afterLabel}`);
    }
  }
  lines.push('');
}

if (conclusion === 'VERIFIED') {
  lines.push('## 🚪 Đề xuất scope regression (chờ QA chọn — H-03)');
  lines.push('');
  lines.push('```');
  lines.push('ĐỀ XUẤT SCOPE REGRESSION — Bug #8097 / L-13');
  lines.push('Dev sửa: (chưa ghi trong request — cần mô tả/commit từ QA)');
  lines.push(`Đã VERIFIED: admin @ ${target.code} — PASS ${statuses.filter((s) => s === 'PASS').length}/3`);
  lines.push('');
  lines.push('VÒNG 1 (~10 phút)');
  lines.push('  PQ-06.10  full A+B+C   ← cùng toggle công khai');
  lines.push('  PQ-01.x / L-30        ← ma trận Hủy / Công khai / Chuyển QT cho ADMIN_SUPER');
  lines.push('VÒNG 2 (~15 phút)');
  lines.push('  PQ-06.7 / L-28        ← đơn vị không giữ không còn nút ghi');
  lines.push('  Toggle khi HS ở MTTQ / UBND (không chỉ Ban)');
  lines.push('VÒNG 3 (~10 phút)');
  lines.push('  Happy path: Ban tiếp nhận → chuyển MTTQ → công khai trên HS MTTQ');
  lines.push('```');
  lines.push('');
  lines.push('QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `chỉ …` / `bỏ qua regression`.');
  lines.push('**Chưa xoá L-13 khỏi BUG-LIST** — chờ regression theo H-04.');
} else if (conclusion === 'REOPEN') {
  lines.push('## REOPEN');
  lines.push('');
  lines.push('Admin vẫn thiếu toggle trên HS Ban — giống triệu chứng gốc PQ-06.10 phần C.');
  lines.push('Cập nhật BUG-LIST: thêm dòng recheck 24/09.');
}

fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
log('\n=== CONCLUSION ===', conclusion, statuses);
log('Wrote', path.join(OUT, 'REPORT.md'));
if (conclusion === 'REOPEN' || conclusion === 'FLAKY') process.exitCode = 1;
