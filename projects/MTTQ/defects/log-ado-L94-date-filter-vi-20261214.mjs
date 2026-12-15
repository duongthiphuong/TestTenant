/**
 * L-94: Date picker filter/form còn tháng-thứ tiếng Anh + ô khoảng thời gian 2 icon lịch.
 * QA chat 2026-12-14: «log yêu cầu dev… sửa hết filter theo date thành tiếng việt và bỏ 1 icon lịch»
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug, uploadAttachment, searchDuplicates } = require(
  path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'),
);

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const AREA = 'Portal\\CitizenVoice';
const SHOT_DIR = path.join(here, '_shots-date-filter-20261214');

const title =
  '[Lắng nghe dân nói][Date picker] Bộ lọc/ô chọn ngày còn tháng-thứ tiếng Anh và ô khoảng thời gian hiện 2 icon lịch';

function authHeader() {
  const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const line of envTxt.split(/\r?\n/)) {
    const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return `Basic ${Buffer.from(':' + pat).toString('base64')}`;
}

async function patchWorkItem(workItemId, ops) {
  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${workItemId}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify(ops),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`patch ${workItemId} ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

async function attachFile(workItemId, file) {
  if (!fs.existsSync(file)) return 'missing ' + path.basename(file);
  const attUrl = await uploadAttachment(file);
  if (!attUrl) return 'upload fail ' + path.basename(file);
  await patchWorkItem(workItemId, [
    {
      op: 'add',
      path: '/relations/-',
      value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(file) } },
    },
  ]);
  return 'ok ' + path.basename(file);
}

const steps = [
  'Đăng nhập tài khoản quản trị trên UAT (UI tiếng Việt).',
  'Mở từng màn trong danh sách bị ảnh hưởng.',
  'Click ô «Khoảng thời gian» (hoặc «Ngày tiếp nhận» trên CreateManual) để mở lịch.',
  'Đọc header tháng/năm, hàng thứ trong tuần, và đếm icon lịch trong ô nhập.',
];

const actual = [
  'Lịch Syncfusion đã Việt hóa nút «Áp dụng»/«Hủy» và nhãn «Từ ngày»/«Đến ngày», nhưng:',
  '<ul>',
  '<li>Header tháng còn tiếng Anh: <b>December 2026</b>, <b>January 2027</b>.</li>',
  '<li>Hàng thứ trong tuần còn chữ cái tiếng Anh: <b>S M T W T F S</b>.</li>',
  '<li>Ô bộ lọc «Khoảng thời gian» hiện <b>2 icon lịch</b> (thừa 1).</li>',
  '</ul>',
  'Đã quét UAT 14/12/2026:',
  '<ul>',
  '<li><b>FAIL (gom):</b> Tổng quan <code>/admin/Home</code> — ô Khoảng thời gian</li>',
  '<li><b>FAIL (gom):</b> Hồ sơ kiến nghị <code>/admin/Petitions</code> — ô Khoảng thời gian</li>',
  '<li><b>FAIL (gom):</b> Báo cáo <code>/admin/Reports</code> — ô Khoảng thời gian</li>',
  '<li><b>FAIL (gom):</b> Thêm hồ sơ thủ công <code>/admin/Petitions/CreateManual</code> — ô Ngày tiếp nhận (tháng EN)</li>',
  '</ul>',
].join('');

const expected =
  'Trên UI tiếng Việt, mọi DatePicker / DateRangePicker dùng chung locale tiếng Việt: tháng dạng «Tháng 12 2026» (hoặc tương đương), thứ «CN T2 … T7». Ô «Khoảng thời gian» chỉ còn <b>1 icon lịch</b>.';

const dup = await searchDuplicates({ projectKey: 'MTTQ', title, testId: 'MANUAL-L-94' });

const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Chung / Date picker — filter danh sách + form',
    testId: 'MANUAL-L-94',
    testName: 'Date filter/locale EN + duplicate calendar icon',
    url: 'https://ubmattran-caobang.ddns.net/admin/Home',
    steps,
    actual,
    expected,
    source: 'manual-app · QA Phuong 2026-12-14 · Phase 1.5 re-run',
    sourcePath: 'projects/MTTQ/defects/_probe-date-filter-focus-uat-20261214.json',
    automationNote: 'Playwright probe UAT 2026-12-14: probe-date-filter-focus / probe-date-filter-locale',
    evidenceNote:
      'defects/_shots-date-filter-20261214/focus_admin_home.png · focus_petitions_crop.png · focus_create_manual.png',
    evidence: {
      screenshot: path.join(SHOT_DIR, 'focus_admin_home.png'),
    },
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA xác nhận log — Việt hóa date filter + bỏ 1 icon lịch, gom các màn cùng lỗi',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

await patchWorkItem(created.workItemId, [{ op: 'add', path: '/fields/System.AreaPath', value: AREA }]);

const extras = [
  path.join(SHOT_DIR, 'focus_admin_home_crop.png'),
  path.join(SHOT_DIR, 'focus_petitions_crop.png'),
  path.join(SHOT_DIR, 'focus_create_manual.png'),
  path.join(SHOT_DIR, 'focus_create_manual_crop.png'),
  path.join(SHOT_DIR, 'focus_reports.png'),
];
const attach = [];
for (const f of extras) attach.push(await attachFile(created.workItemId, f));

const out = {
  localId: 'L-94',
  id: created.workItemId,
  title,
  taskboard: created.taskboardUrl,
  edit: created.editUrl || created.url,
  iterationPath: ITER,
  areaPath: AREA,
  attachWarnings: created.attachWarnings || [],
  attach,
  duplicates: (dup.matches || []).map((m) => ({ id: m.id, title: m.title, state: m.state })),
};

fs.writeFileSync(path.join(here, '_created-L94-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
