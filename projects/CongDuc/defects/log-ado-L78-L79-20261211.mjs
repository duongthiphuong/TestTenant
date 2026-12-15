/**
 * Log L-78 & L-79 lên Azure DevOps (project Portal, area Portal\Portal Merit).
 * QA đã xác nhận trực tiếp trong chat ("LOG LÊN ado") → CONFIRMED_BY_QA / CREATE_NEW_BUG = true.
 * Chạy: node projects/CongDuc/defects/log-ado-L78-L79-20261211.mjs
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..'); // TestTenant root
const { createBug } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8'; // iteration đang dùng cho các bug CongDuc trên board Portal
const evDir = path.join(dir, '../results/run-dot1-2026-12-11/evidence');

const bugs = [
  {
    id: 'L-78',
    testId: 'BS_KH_03',
    title: '[Trang công khai / Bảng vàng — Tra cứu công đức] Tra cứu theo họ tên không dấu không ra kết quả có dấu',
    feature: 'Trang công khai → Bảng vàng công đức (/bang-vang) → Tra cứu công đức theo họ tên',
    testName: 'Tra cứu tên không dấu / không khớp bản ghi có dấu',
    url: 'https://congduclangson.ddns.net/denkycung/bang-vang',
    steps: [
      'Mở trang Bảng vàng công đức (/bang-vang)',
      'Nhập họ tên không dấu, ví dụ "Nguyen", vào ô Tra cứu',
      'Bấm Tra cứu / Enter',
    ],
    actual:
      'Tra cứu bằng họ tên không dấu không trả về bản ghi có họ tên có dấu (ví dụ "Nguyễn").',
    expected:
      'Tra cứu theo họ tên không phân biệt dấu tiếng Việt: nhập "Nguyen" phải trả về các bản ghi có họ tên "Nguyễn…". (Tra cứu chỉ theo họ tên, không tra theo mã phiếu.)',
    evidenceFile: path.join(evDir, 'bang_vang.png'),
    evidenceNote: 'Screenshot: results/run-dot1-2026-12-11/evidence/bang_vang.png · Case BS_KH_03 · Run Đợt 1 ngày 2026-12-11',
    bugListRef: 'L-78',
  },
  {
    id: 'L-79',
    testId: 'TN_11',
    title: '[Trang công khai / Tin tức] Danh sách tin tức có 15 bài viết nhưng không hiển thị phân trang',
    feature: 'Trang công khai → Tin tức (/tin-tuc)',
    testName: 'Phân trang danh sách tin tức',
    url: 'https://congduclangson.ddns.net/denkycung/tin-tuc',
    steps: [
      'Mở trang Tin tức (/tin-tuc)',
      'Cuộn xuống cuối danh sách bài viết (hiện có 15 bài)',
    ],
    actual: 'Trang /tin-tuc hiển thị 15 bài viết nhưng không có thanh/điều khiển phân trang.',
    expected: 'Khi số bài viết vượt quá kích thước một trang, hiển thị điều khiển phân trang rõ ràng để xem các trang tiếp theo.',
    evidenceFile: path.join(evDir, 'TN_01_list.png'),
    evidenceNote: 'Screenshot: results/run-dot1-2026-12-11/evidence/TN_01_list.png · Case TN_11 · Run Đợt 1 ngày 2026-12-11',
    bugListRef: 'L-79',
  },
];

const out = [];
for (const b of bugs) {
  const bundle = {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT denkycung',
    feature: b.feature,
    testId: b.testId,
    testName: b.testName,
    url: b.url,
    steps: b.steps,
    expected: b.expected,
    actual: b.actual,
    source: 'manual-app · Run Đợt 1 2026-12-11 · QA Phuong',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Playwright probe + QA xác nhận',
    evidenceNote: b.evidenceNote,
    evidence: fs.existsSync(b.evidenceFile) ? { screenshot: b.evidenceFile } : {},
  };
  const analysis = {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'medium',
    eligibleForAdo: true,
    proposedTitle: b.title,
    reason: 'QA xác nhận qua chat 2026-12-11 ("LOG LÊN ado")',
  };
  try {
    const r = await createBug({
      bundle,
      analysis,
      guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
      title: b.title,
      iterationPath: ITER,
    });
    out.push({ bugListRef: b.bugListRef, testId: b.testId, workItemId: r.workItemId, taskboardUrl: r.taskboardUrl, editUrl: r.editUrl, iterationPath: r.iterationPath, areaPath: r.areaPath, attachWarnings: r.attachWarnings });
    console.log(`created ${b.bugListRef} -> #${r.workItemId} ${r.taskboardUrl}`);
  } catch (e) {
    out.push({ bugListRef: b.bugListRef, testId: b.testId, error: String(e.message || e).slice(0, 500) });
    console.log(`FAILED ${b.bugListRef}: ${String(e.message || e).slice(0, 300)}`);
  }
}

fs.writeFileSync(path.join(dir, '_created-L78-L79-20261211.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
