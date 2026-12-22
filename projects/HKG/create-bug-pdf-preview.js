const fs = require('fs');
const path = require('path');
const { createBug, uploadAttachment } = require('../../.claude/skills/log-bug/scripts/ado-client');
const { REPO_ROOT } = require('../../.claude/skills/log-bug/scripts/load-routing');

function napPat() {
  const raw = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
  for (const dong of raw.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (m) return m[1].replace(/^['"]|['"]$/g, '');
  }
  throw new Error('Thiếu AZURE_DEVOPS_PAT trong .env');
}

async function attach(workItemId, filePath, pat) {
  const attUrl = await uploadAttachment(filePath);
  if (!attUrl) return { file: path.basename(filePath), ok: false };
  const url = `https://dev.azure.com/bpn25106/_apis/wit/workItems/${workItemId}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: 'Basic ' + Buffer.from(':' + pat).toString('base64'),
      'Content-Type': 'application/json-patch+json',
    },
    body: JSON.stringify([
      { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(filePath) } } },
    ]),
  });
  if (!res.ok) throw new Error('attach HTTP ' + res.status);
  return { file: path.basename(filePath), ok: true };
}

const shots = [
  path.join(__dirname, 'results', 'probe-pdf-preview-phase15-2026-12-21T07-08-51', 'evidence', 'L3-create-first.png'),
  path.join(__dirname, 'results', 'probe-pdf-preview-isolate-2026-12-21T07-05-31', 'evidence', 'T1-lan-1.png'),
  path.join(__dirname, 'results', 'probe-pdf-preview-phase15-2026-12-21T07-08-51', 'evidence', 'EDIT-first.png'),
  path.join(__dirname, 'results', 'probe-pdf-preview-phase15-2026-12-21T07-08-51', 'evidence', 'LIB-first.png'),
  path.join(__dirname, 'results', 'probe-pdf-preview-phase15-2026-12-21T07-08-51', 'evidence', 'SHARED-preview.png'),
];

const bundle = {
  project: 'HKG',
  projectKey: 'HKG',
  env: 'Staging · https://imeeting.ddns.net',
  feature: 'Nhiều màn hình — viewer PDF: tạo phiên /admin/meetings/new tab Tài liệu; sửa phiên /config; Thư viện cá nhân; Thư viện dùng chung /admin/document-library',
  testId: 'MANUAL-PDF-PREVIEW-EYE',
  testName: 'Xem trước PDF bằng icon mắt báo Không mở được tài liệu này',
  automationNote: 'Manual QA + Playwright probe 2026-12-21 · bundle app-CZGmFnbk.js',
  url: 'https://imeeting.ddns.net/admin/meetings/new',
  evidenceNote: 'projects/HKG/results/probe-pdf-preview-isolate-2026-12-21T07-05-31/ · probe-pdf-preview-phase15-2026-12-21T07-08-51/',
  evidence: { screenshot: shots[0] },
  steps: [
    'Đăng nhập admin_A. Mở Tạo mới phiên họp /admin/meetings/new.',
    'Vào tab Tài liệu. Thêm PDF hợp lệ từ máy (ví dụ file 2 trang có chữ).',
    'Click icon mắt «Xem tài liệu» trên hàng file vừa thêm.',
    'Quan sát viewer. Đóng viewer, click mắt lần nữa.',
    'Phase 1.5: lặp xem trước PDF trên sửa phiên /config, Thư viện cá nhân, Thư viện dùng chung.',
  ],
  actual: 'Viewer mở đúng tên file nhưng giữa trang báo «Không mở được tài liệu này.», không hiện nội dung PDF. Trên form tạo phiên lỗi không ổn định: có lần click đầu đã xem được; có lần click đầu lỗi, click lại thì hiện nội dung. Trên sửa phiên, thư viện cá nhân và thư viện dùng chung cũng báo cùng câu. API access và bytes vẫn HTTP 200, độ dài bytes khớp file.',
  expected: 'Click mắt phải hiện nội dung PDF trên viewer. Nếu không xem trước được thì thông báo rõ lý do và cho tải tài liệu về.',
};

(async () => {
  const created = await createBug({
    bundle,
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      proposedTitle: '[Tài liệu phiên họp] Xem trước PDF bằng icon mắt báo «Không mở được tài liệu này.»',
    },
    guards: {
      CONFIRMED_BY_QA: true,
      CREATE_NEW_BUG: true,
      eligibleForAdo: true,
      project: 'HKG',
    },
    title: '[Tài liệu phiên họp] Xem trước PDF bằng icon mắt báo «Không mở được tài liệu này.»',
  });

  const extra = [];
  const pat = napPat();
  for (const p of shots.slice(1)) {
    try { extra.push(await attach(created.workItemId, p, pat)); }
    catch (e) { extra.push({ file: path.basename(p), ok: false, err: e.message }); }
  }

  console.log(JSON.stringify({
    workItemId: created.workItemId,
    workItemUrl: created.workItemUrl,
    taskboardUrl: created.taskboardUrl,
    editUrl: created.editUrl,
    iterationPath: created.iterationPath,
    areaPath: created.areaPath,
    attachWarnings: created.attachWarnings,
    extra,
  }, null, 2));
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
