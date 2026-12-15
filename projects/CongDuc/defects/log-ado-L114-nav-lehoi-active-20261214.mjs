/**
 * L-114: Chọn menu Lễ hội — header vẫn active/focus tại Tin tức.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { createBug } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const shot = path.join(dir, '_shot_nav_lehoi_header_20261214.png');

const title =
  '[Header / Menu] Chọn «Lễ hội» — trạng thái active/focus vẫn ở menu «Tin tức»';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Trang công khai → Header navigation',
    testId: 'MANUAL-L-114',
    testName: 'Menu Lễ hội phải nhận active, không phải Tin tức',
    url: 'https://congduclangson.ddns.net/denkycung/tin-tuc/le-hoi',
    steps: [
      'Mở trang công khai Đền Kỳ Cùng',
      'Trên header, bấm menu «Lễ hội» (href `/tin-tuc/le-hoi` — có thể redirect `/tin-tuc?category=…`)',
      'Quan sát trạng thái active/focus (màu đỏ + gạch chân) trên các mục menu header',
    ],
    actual: [
      'Trang nội dung đúng «Lễ hội» (breadcrumb / tiêu đề / chip chuyên mục Lễ hội), nhưng trên <b>header</b> mục <b>«Tin tức»</b> vẫn active: <code>aria-current="page"</code>, chữ đỏ, border-bottom đỏ.',
      'Mục «Lễ hội» trên header không có trạng thái active (chữ đen, không gạch chân).',
      '<br/>Probe UAT 2026-12-14: sau click Lễ hội → URL dạng <code>/tin-tuc?category=4hv91zsg4bgrm1qcpxdsbrdens&amp;page=1</code>; Tin tức active, Lễ hội không.',
    ].join(''),
    expected:
      'Khi đang ở trang/menu Lễ hội: trạng thái focus/active trên header phải nằm ở «Lễ hội», không còn ở «Tin tức».',
    source: 'manual-app · QA Phuong 2026-12-14 · UAT',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Playwright probe-nav-lehoi-active-20261214.mjs · _probe-nav-lehoi-active-20261214.json',
    evidenceNote: 'defects/_shot_nav_lehoi_header_20261214.png',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA báo sai active menu; đã tái hiện UAT — Tin tức aria-current=page khi đang Lễ hội',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

fs.writeFileSync(path.join(dir, '_created-L114-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
