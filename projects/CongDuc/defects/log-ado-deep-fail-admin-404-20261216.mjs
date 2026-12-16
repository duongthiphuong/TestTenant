/**
 * Log BUG 1–5 + 7 từ deep UAT 2026-12-15 (QA: log all trừ 6; assign Tuan Huy).
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { createBug, uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const ASSIGNEE = 'Tuan Huy';
const ENV = 'Product QC — https://congduc-qc.qchub.vn';
const ACCOUNT = 'host_admin_qc';
const SOURCE = 'deep-uat W1–W7 2026-12-15 · results/run-all-deep-uat-2026-12-15/SUMMARY.md';

const guards = { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true };
const analysisBase = {
  classification: 'PRODUCT_BUG',
  evidenceStrength: 'strong',
  eligibleForAdo: true,
};

const bugs = [
  {
    listId: 'L-116',
    title: '[Admin / Email] Trang Email bị chặn (/Admin/OrchardCore.Email/EmailBlocked) trả 404',
    testId: 'EMAIL_02',
    testIds: 'EMAIL_02, EMAIL_03, EMAIL_04, EMAIL_05, EMAIL_06, EMAIL_07',
    feature: 'Quản trị → Email bị chặn',
    url: 'https://congduc-qc.qchub.vn/Admin/OrchardCore.Email/EmailBlocked',
    steps: [
      `Đăng nhập ${ACCOUNT} trên ${ENV}`,
      'Mở /Admin/OrchardCore.Email/EmailBlocked',
      'Quan sát HTTP status / nội dung trang',
    ],
    expected: 'Màn Email bị chặn mở thành công (HTTP 200), thao tác được danh sách email bị chặn.',
    actual:
      'URL trả HTTP 404. Cùng lỗi trên EMAIL_02→07 (deep UAT 2026-12-15).',
    shot: path.join(
      dir,
      '../results/run-w4-deep-uat-2026-12-15/evidence/W4_CTT-Email-bi-chan_EMAIL_02.png',
    ),
    severity: 'Cao',
  },
  {
    listId: 'L-117',
    title: '[Admin / Menu] /Admin/Navigation trả 404',
    testId: 'MENU_07',
    testIds: 'MENU_07, MENU_08, MENU_09, MENU_10',
    feature: 'Quản trị → Menu / Navigation',
    url: 'https://congduc-qc.qchub.vn/Admin/Navigation',
    steps: [
      `Đăng nhập ${ACCOUNT} trên ${ENV}`,
      'Mở /Admin/Navigation',
      'Quan sát HTTP status / nội dung trang',
    ],
    expected: 'Màn quản lý Navigation/menu mở thành công.',
    actual: 'URL trả HTTP 404. Cùng lỗi trên MENU_07→10.',
    shot: path.join(dir, '../results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Menu_MENU_07.png'),
    severity: 'Cao',
  },
  {
    listId: 'L-118',
    title: '[Admin / Workflow] /Admin/Workflows/Types trả 404',
    testId: 'QTBT_03',
    testIds: 'CTT_07, CTT_08, QTBT_03, QTBT_04, QTBT_05, QTBT_06, QTBT_07, QTBT_08',
    feature: 'Quản trị → Quy trình biên tập (Workflow Types)',
    url: 'https://congduc-qc.qchub.vn/Admin/Workflows/Types',
    steps: [
      `Đăng nhập ${ACCOUNT} trên ${ENV}`,
      'Mở /Admin/Workflows/Types',
      'Quan sát HTTP status / nội dung trang',
    ],
    expected: 'Màn cấu hình loại quy trình biên tập mở thành công.',
    actual: 'URL trả HTTP 404. Gom CTT_07/08 + QTBT_03→08.',
    shot: path.join(
      dir,
      '../results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Quy-trinh-bien-tap_QTBT_03.png',
    ),
    severity: 'Cao',
  },
  {
    listId: 'L-119',
    title: '[Admin / Workflow] /Admin/Workflows trả 404',
    testId: 'DSBT_03',
    testIds: 'CTT_09, CTT_10, DSBT_03, DSBT_04, DSBT_05, DSBT_06, DSBT_07',
    feature: 'Quản trị → Danh sách biên tập (Workflows)',
    url: 'https://congduc-qc.qchub.vn/Admin/Workflows',
    steps: [
      `Đăng nhập ${ACCOUNT} trên ${ENV}`,
      'Mở /Admin/Workflows',
      'Quan sát HTTP status / nội dung trang',
    ],
    expected: 'Màn danh sách workflow biên tập mở thành công.',
    actual: 'URL trả HTTP 404. Gom CTT_09/10 + DSBT_03→07.',
    shot: path.join(
      dir,
      '../results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Danh-sach-bien-tap_DSBT_03.png',
    ),
    severity: 'Cao',
  },
  {
    listId: 'L-120',
    title: '[Admin / Deployment] /Admin/Deployment trả 404',
    testId: 'CTT_19',
    testIds: 'CTT_19, CTT_20, CTT_52, CTT_53, CTT_54, CTT_55',
    feature: 'Quản trị → Đồng bộ nội dung / Deployment',
    url: 'https://congduc-qc.qchub.vn/Admin/Deployment',
    steps: [
      `Đăng nhập ${ACCOUNT} trên ${ENV}`,
      'Mở /Admin/Deployment',
      'Quan sát HTTP status / nội dung trang',
    ],
    expected: 'Màn đồng bộ/deployment nội dung mở thành công.',
    actual: 'URL trả HTTP 404. Gom CTT_19/20 + CTT_52→55.',
    shot: path.join(
      dir,
      '../results/run-w5-deep-uat-2026-12-15/evidence/W5_CTT-Dong-bo-noi-dung_CTT_19.png',
    ),
    severity: 'Cao',
  },
  {
    listId: 'L-121',
    title: '[Admin / Phân quyền] host_admin_qc bị AccessDenied tại /Admin/Roles/Index',
    testId: 'PQA_50',
    testIds: 'CTT_51, PT_10, PQA_03, PQA_50',
    feature: 'Quản trị → Vai trò (/Admin/Roles/Index)',
    url: 'https://congduc-qc.qchub.vn/Admin/Roles/Index',
    steps: [
      `Đăng nhập ${ACCOUNT} trên ${ENV}`,
      'Mở /Admin/Roles/Index',
      'Quan sát quyền truy cập / nội dung trang',
    ],
    expected: 'Host admin mở được trang Vai trò và thao tác phân quyền.',
    actual:
      'Trang AccessDenied (HTTP ≈200), heading «Công đức». Gom CTT_51, PT_10, PQA_03, PQA_50.',
    shot: path.join(
      dir,
      '../results/run-w6-deep-uat-2026-12-15/evidence/W6_Phan-quyen-Va-Audit_PQA_50.png',
    ),
    severity: 'Cao',
  },
];

async function attachShot(filePath, wiId) {
  if (!fs.existsSync(filePath) || !wiId) return null;
  const attUrl = await uploadAttachment(filePath);
  if (!attUrl) return null;
  let noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    pat = m[1].trim();
    if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) {
      pat = pat.slice(1, -1);
    }
  }
  const org = loadRouting().org;
  const header = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
  const res = await fetch(
    `https://dev.azure.com/${org}/Portal/_apis/wit/workItems/${wiId}?api-version=7.1`,
    {
      method: 'PATCH',
      headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
      body: JSON.stringify([
        {
          op: 'add',
          path: '/relations/-',
          value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(filePath) } },
        },
      ]),
    },
  );
  return { status: res.status, name: path.basename(filePath) };
}

const created = [];
for (const b of bugs) {
  const shotOk = fs.existsSync(b.shot);
  const r = await createBug({
    bundle: {
      project: 'CongDuc',
      projectKey: 'CongDuc',
      env: ENV,
      feature: b.feature,
      testId: b.testId,
      testName: b.title,
      url: b.url,
      steps: b.steps,
      actual: [
        b.actual,
        `<br/><b>Các case FAIL gom:</b> ${b.testIds}`,
        `<br/><b>Nguồn:</b> ${SOURCE}`,
        `<br/><b>Tài khoản:</b> ${ACCOUNT}`,
      ].join(''),
      expected: b.expected,
      source: SOURCE,
      sourcePath: 'projects/CongDuc/results/run-all-deep-uat-2026-12-15/SUMMARY.md',
      evidenceNote: shotOk ? path.relative(repo, b.shot).replace(/\\/g, '/') : 'no-shot',
      evidence: shotOk ? { screenshot: b.shot } : {},
    },
    analysis: { ...analysisBase, proposedTitle: b.title, reason: 'QA confirm log all trừ AuditTrail (BUG-6)' },
    guards,
    title: b.title,
    iterationPath: ITER,
    assignedTo: ASSIGNEE,
  });

  let attach = null;
  try {
    attach = await attachShot(b.shot, r.workItemId);
  } catch (e) {
    attach = { error: String(e.message || e).slice(0, 200) };
  }

  created.push({
    listId: b.listId,
    title: b.title,
    testIds: b.testIds,
    severity: b.severity,
    workItemId: r.workItemId,
    taskboardUrl: r.taskboardUrl || r.url,
    editUrl: r.editUrl,
    assignedTo: ASSIGNEE,
    attach,
  });
  console.log(`OK ${b.listId} → #${r.workItemId}`);
}

const out = path.join(dir, '_created-deep-fail-admin-20261216.json');
fs.writeFileSync(out, JSON.stringify(created, null, 2), 'utf8');
console.log('Wrote', out);
console.log(JSON.stringify(created, null, 2));
