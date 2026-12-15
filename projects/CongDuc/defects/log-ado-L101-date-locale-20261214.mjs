/**
 * Log L-101: bộ lọc/ô date native còn mm/dd/yyyy (EN) — gom 4 màn.
 * QA chat 2026-12-14: «đổi sang tiếng việt. check… có chung thì gộp»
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
const shot = path.join(dir, '_shot_datefilter_crop_public_bang_vang.png');

const title =
  '[Chung / Date picker] Ô chọn ngày dùng input native hiển thị mm/dd/yyyy (tiếng Anh) thay vì định dạng tiếng Việt';

const steps = [
  'UI đang ở tiếng Việt (UAT denkycung)',
  'Mở từng màn trong danh sách bị ảnh hưởng',
  'Quan sát ô Từ ngày / Đến ngày (hoặc trường Ngày / Ngày nhận) khi chưa chọn hoặc đang trống',
];

const actual = [
  'Các ô dùng HTML <code>input type="date"</code> / <code>datetime-local</code> nên placeholder/format hiển thị theo trình duyệt: <b>mm/dd/yyyy</b> (tiếng Anh), không khớp UI tiếng Việt / quy ước dd/mm/yyyy.',
  'Đã quét các màn có bộ lọc/ô ngày trên UAT:',
  '<ul>',
  '<li><b>FAIL (gom chung):</b> Trang công khai Bảng vàng công đức (/bang-vang) — Từ ngày, Đến ngày</li>',
  '<li><b>FAIL (gom chung):</b> Quản trị → Ghi nhận công đức (/Admin/Merit/CongDuc/CongDuc/Edit) — Ngày nhận (datetime-local)</li>',
  '<li><b>FAIL (gom chung):</b> Quản trị → Lập phiếu thu (/Admin/Merit/CongDuc/Thu/Edit) — Ngày</li>',
  '<li><b>FAIL (gom chung):</b> Quản trị → Lập phiếu chi (/Admin/Merit/CongDuc/Chi/Edit) — Ngày</li>',
  '<li><b>PASS (đã Việt hóa bằng merit-date-range / MDR):</b> Quản lý công đức, Quản lý thu, Quản lý chi, Kho, Sự kiện thanh toán (PaymentEvents)</li>',
  '</ul>',
].join('');

const expected =
  'Trên UI tiếng Việt, ô chọn ngày hiển thị định dạng/locale tiếng Việt (vd placeholder hoặc mask <b>dd/mm/yyyy</b>, lịch tháng/thứ tiếng Việt). Nên dùng chung component đã có (merit-date-range) hoặc custom date picker đã localize — không để raw native date hiện mm/dd/yyyy.';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Chung / Date picker — nhiều màn (filter + form)',
    testId: 'MANUAL-L-101',
    testName: 'Date filter/input còn format tiếng Anh mm/dd/yyyy',
    url: 'https://congduclangson.ddns.net/denkycung/bang-vang',
    steps,
    actual,
    expected,
    source: 'manual-app · QA Phuong 2026-12-14 · Phase 1.5 re-run',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote:
      'Playwright probe UAT 2026-12-14: _probe-raw-date-inputs-uat-20261214.json · _probe-mdr-calendar-uat-20261214.json',
    evidenceNote:
      'defects/_shot_datefilter_crop_public_bang_vang.png · _shot_datefmt_Bang_vang_cong_duc_0.png · Admin list PASS via MDR (Tháng/T2–CN)',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA yêu cầu đổi sang tiếng Việt + gom các màn cùng lỗi',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

fs.writeFileSync(path.join(dir, '_created-L101-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
