/**
 * Regression L-13 / #8097 — scope QA chọn: tất cả (vòng 1+2+3).
 * Không mutate advance Ban→MTTQ (UAT dữ liệu thật); vòng 3 đo trên HS đã có sẵn ở từng bước.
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
const CASES = requireCjs(path.join(REPO, 'projects/MTTQ/automation/phanquyen/cases'));

const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist/2026-09-24-reg-L13');
fs.mkdirSync(OUT, { recursive: true });

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const CASE_IDS = ['PQ-01.2', 'PQ-06.7', 'PQ-06.10', 'PQ-06.8']; // V1 + liên quan L-28/giữ
const log = (...a) => console.log(...a);

function tokenOf(html) {
  return (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || [])[1];
}
function hasToggle(html) {
  return html.includes('VisibilityPublicToggle');
}
function checkedToggle(html) {
  return /id="VisibilityPublicToggle"[^>]*\bchecked\b/i.test(html);
}

const report = {
  fingerprint: {
    at: new Date().toISOString(),
    base: BASE,
    bug: 'L-13',
    ado: 8097,
    scope: 'tất cả (vòng 1+2+3)',
  },
  cases: {},
  vong2: {},
  vong3: {},
};

const admin = new Client('reg-admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) {
  console.error('login admin fail');
  process.exit(1);
}

const cache = new Map();
const ctx = {
  admin,
  taiKhoan: JSON.parse(
    fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/tai-khoan/tai-khoan.json'), 'utf8'),
  ).accounts,
  hoSo: [],
  async dangNhap(user) {
    if (cache.has(user)) return cache.get(user);
    const c = new Client(user);
    const ok = (await c.login(user, user === 'admin' ? ADMIN_PASS : QA_PASS)).ok;
    const v = ok ? c : null;
    cache.set(user, v);
    return v;
  },
};

// Nạp fixture petitions
const fPet = path.join(REPO, 'projects/MTTQ/automation/phanquyen/results/created-petitions.json');
if (fs.existsSync(fPet)) {
  for (const p of JSON.parse(fs.readFileSync(fPet, 'utf8'))) {
    if (!p.id) continue;
    const r = await admin.get(`/admin/Petitions/Detail/${p.id}`);
    if (isDenied(r) || r.status === 404) continue;
    const s = docTrangThaiHoSo(await r.text());
    ctx.hoSo.push({ ...p, ...s, maHoSo: s.maHoSo || p.code });
  }
}
log('Fixture HS usable:', ctx.hoSo.length);

// —— VÒNG 1: case PQ ——
for (const id of CASE_IDS) {
  const c = CASES.find((x) => x.id === id);
  if (!c) {
    report.cases[id] = { status: 'BLOCKED', note: 'không tìm thấy case' };
    continue;
  }
  log(`\n=== ${id} ===`);
  try {
    const res = await c.run(ctx);
    report.cases[id] = {
      status: res.ketLuan || res.status || res.ket_luan,
      ten: c.ten,
      kyVong: res.kyVong,
      thucTe: res.thucTe,
      bangChung: res.bangChung,
      raw: res,
    };
    // ket-luan.js shape
    const status = res.ketLuan || res.status;
    if (!report.cases[id].status && res.ok === true) report.cases[id].status = 'PASS';
    if (!report.cases[id].status && res.ok === false) report.cases[id].status = 'FAIL';
    log(id, report.cases[id].status, res.thucTe || res.bangChung || '');
  } catch (e) {
    report.cases[id] = { status: 'BLOCKED', note: String(e?.stack || e), ten: c.ten };
    log(id, 'BLOCKED', e.message);
  }
}

// Normalize status from ket-luan helpers
for (const [id, r] of Object.entries(report.cases)) {
  if (r.raw && r.raw.ketLuan) r.status = r.raw.ketLuan;
  if (r.raw && typeof r.raw === 'object') {
    if (r.raw.ketLuan) r.status = r.raw.ketLuan;
    else if (r.raw.status) r.status = r.raw.status;
    // PASS/FAIL/BLOCKED functions return { ketLuan, kyVong, thucTe, bangChung }
    if (r.raw.ketLuan) {
      r.status = r.raw.ketLuan;
      r.kyVong = r.raw.kyVong;
      r.thucTe = r.raw.thucTe;
      r.bangChung = r.raw.bangChung;
    }
  }
  delete r.raw;
}

// Re-read ket-luan format by re-running capture properly
async function runCase(id) {
  const c = CASES.find((x) => x.id === id);
  const res = await c.run(ctx);
  return {
    status: res.ketLuan,
    ten: c.ten,
    kyVong: res.kyVong,
    thucTe: res.thucTe,
    bangChung: res.bangChung,
  };
}
for (const id of CASE_IDS) {
  try {
    report.cases[id] = await runCase(id);
    log('recheck-normalize', id, report.cases[id].status);
  } catch (e) {
    report.cases[id] = { status: 'BLOCKED', note: String(e.message || e) };
  }
}

// —— VÒNG 2: toggle admin @ MTTQ / UBND ——
async function pickByStage(re) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    maxResultCount: '40',
    sorting: 'creationTime desc',
  });
  const r = await admin.json('GET', `/api/app/petition?${q}`);
  return (r.data?.items || []).filter((i) => re.test(i.workflowStageLabel || '') || re.test(i.assignedOrganizationUnitName || ''));
}

async function measureToggle(label, item) {
  if (!item) return { status: 'BLOCKED', note: `không có HS ${label}` };
  const r = await admin.get(`/admin/Petitions/Detail/${item.id}`);
  const html = await r.text();
  const s = docTrangThaiHoSo(html);
  const before = { has: hasToggle(html), checked: checkedToggle(html), congKhai: s.congKhai };
  if (!before.has) {
    return {
      status: 'FAIL',
      code: item.petitionId,
      stage: item.workflowStageLabel,
      before,
      note: 'admin thiếu toggle',
    };
  }
  // thử bật rồi restore
  let token = tokenOf(html);
  // force off then on
  await admin.postForm(`/admin/Petitions/Detail/${item.id}?handler=SetVisibilityPublic`, {
    __RequestVerificationToken: token,
  });
  let html2 = await (await admin.get(`/admin/Petitions/Detail/${item.id}`)).text();
  const off = { checked: checkedToggle(html2), congKhai: docTrangThaiHoSo(html2).congKhai };
  token = tokenOf(html2);
  await admin.postForm(`/admin/Petitions/Detail/${item.id}?handler=SetVisibilityPublic`, {
    __RequestVerificationToken: token,
    VisibilityPublic: 'true',
  });
  let html3 = await (await admin.get(`/admin/Petitions/Detail/${item.id}`)).text();
  const on = { checked: checkedToggle(html3), congKhai: docTrangThaiHoSo(html3).congKhai };
  // restore to previous checked state
  token = tokenOf(html3);
  if (before.checked) {
    await admin.postForm(`/admin/Petitions/Detail/${item.id}?handler=SetVisibilityPublic`, {
      __RequestVerificationToken: token,
      VisibilityPublic: 'true',
    });
  } else {
    await admin.postForm(`/admin/Petitions/Detail/${item.id}?handler=SetVisibilityPublic`, {
      __RequestVerificationToken: token,
    });
  }
  const ok = off.checked === false && on.checked === true;
  return {
    status: ok ? 'PASS' : 'FAIL',
    code: item.petitionId,
    stage: item.workflowStageLabel,
    ou: item.assignedOrganizationUnitName,
    before,
    off,
    on,
    note: ok ? 'có toggle + bật/tắt được' : 'toggle có nhưng bật/tắt lệch',
  };
}

const mttqList = await pickByStage(/MTTQ/i);
const ubndList = await pickByStage(/UBND/i);
const mttqHs = mttqList.find((i) => !/ban dân chủ/i.test(i.workflowStageLabel || '')) || mttqList[0];
const ubndHs = ubndList.find((i) => /UBND/i.test(i.assignedOrganizationUnitName || '')) || ubndList[0];

log('\n=== V2 MTTQ ===', mttqHs?.petitionId, mttqHs?.workflowStageLabel);
report.vong2.mttq = await measureToggle('MTTQ', mttqHs);
log(report.vong2.mttq.status, report.vong2.mttq.note);

log('\n=== V2 UBND ===', ubndHs?.petitionId, ubndHs?.workflowStageLabel);
report.vong2.ubnd = await measureToggle('UBND', ubndHs);
log(report.vong2.ubnd.status, report.vong2.ubnd.note);

// —— VÒNG 3: chuỗi quan sát Ban → (HS MTTQ sau Ban) → công khai ——
// Không advance mutate: lấy 1 HS Ban + 1 HS đã qua Ban (MTTQ công khai/đang xử lý)
const banList = await pickByStage(/ban dân chủ/i);
const banHs = banList[0];
const afterBan = mttqList.find((i) => /công khai|tiếp nhận|phân loại|đánh giá/i.test(i.workflowStageLabel || '')) || mttqHs;

log('\n=== V3 Ban presence ===', banHs?.petitionId);
report.vong3.banToggle = await measureToggle('Ban', banHs);
log(report.vong3.banToggle.status, report.vong3.banToggle.note);

log('\n=== V3 post-Ban MTTQ ===', afterBan?.petitionId);
report.vong3.postBanMttq = await measureToggle('post-Ban MTTQ', afterBan);
log(report.vong3.postBanMttq.status, report.vong3.postBanMttq.note);

report.vong3.note =
  'Không chạy advance Ban→MTTQ trên UAT (mutate). Đo chuỗi bằng HS có sẵn ở Ban và ở MTTQ sau Ban.';

// —— Tổng hợp ——
const all = [];
for (const [id, r] of Object.entries(report.cases)) all.push({ id, status: r.status });
all.push({ id: 'V2-MTTQ', status: report.vong2.mttq.status });
all.push({ id: 'V2-UBND', status: report.vong2.ubnd.status });
all.push({ id: 'V3-Ban', status: report.vong3.banToggle.status });
all.push({ id: 'V3-postBanMTTQ', status: report.vong3.postBanMttq.status });

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const x of all) summary[x.status] = (summary[x.status] || 0) + 1;
report.summary = summary;
report.all = all;

const clean = summary.FAIL === 0 && summary.BLOCKED === 0;
report.conclusion = clean ? 'REGRESSION_CLEAN' : summary.FAIL > 0 ? 'REGRESSION_HAS_FAIL' : 'REGRESSION_HAS_BLOCKED';

const lines = [
  `# Regression L-13 · #8097 — scope tất cả — **${report.conclusion}**`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| Scope | vòng 1+2+3 (QA chọn tất cả) |`,
  `| Tóm tắt | PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED} |`,
  '',
  '## Vòng 1 — case PQ',
  '',
  '| ID | Kết quả | Ghi chú |',
  '|---|---|---|',
  ...CASE_IDS.map((id) => {
    const r = report.cases[id] || {};
    return `| ${id} | **${r.status || '?'}** | ${(r.thucTe || r.bangChung || r.note || '').toString().replace(/\|/g, '/').slice(0, 180)} |`;
  }),
  '',
  '## Vòng 2 — toggle admin @ MTTQ / UBND',
  '',
  `| MTTQ | **${report.vong2.mttq.status}** | ${report.vong2.mttq.code || ''} · ${report.vong2.mttq.stage || ''} · ${report.vong2.mttq.note} |`,
  `| UBND | **${report.vong2.ubnd.status}** | ${report.vong2.ubnd.code || ''} · ${report.vong2.ubnd.stage || ''} · ${report.vong2.ubnd.note} |`,
  '',
  '## Vòng 3 — chuỗi Ban → MTTQ (quan sát HS có sẵn)',
  '',
  `| Ban | **${report.vong3.banToggle.status}** | ${report.vong3.banToggle.code || ''} · ${report.vong3.banToggle.note} |`,
  `| post-Ban MTTQ | **${report.vong3.postBanMttq.status}** | ${report.vong3.postBanMttq.code || ''} · ${report.vong3.postBanMttq.note} |`,
  '',
  `> ${report.vong3.note}`,
  '',
];

if (clean) {
  lines.push('## H-04');
  lines.push('');
  lines.push('Regression sạch → **xoá L-13 khỏi BUG-LIST.md**; QA đóng #8097 trên ADO.');
} else {
  lines.push('## H-04');
  lines.push('');
  lines.push('Còn FAIL/BLOCKED → **giữ L-13** (hoặc tách bug mới nếu FAIL khác triệu chứng). Chạy analyze-failure cho từng FAIL.');
}

fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
log('\n=== SUMMARY ===', summary, report.conclusion);
if (!clean) process.exitCode = 1;
