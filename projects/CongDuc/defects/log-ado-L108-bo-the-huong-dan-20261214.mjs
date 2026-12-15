/**
 * L-108: Màn khách — bỏ cụm 3 thẻ hướng dẫn CK dưới khu vực QR / thông tin CK.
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
const shot = path.join(dir, '_shot_man_khach_guides_20261214.png');
const title =
  '[Update][Tiếp nhận công đức / Màn khách] Bỏ cụm 3 thẻ hướng dẫn chuyển khoản dưới khu vực mã QR';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Màn hình khách (/tiep-nhan-cong-duc/man-hinh) — trạng thái hiển thị mã QR / thông tin CK',
    testId: 'MANUAL-L-108',
    testName: 'Bỏ cụm 3 thẻ hướng dẫn chuyển khoản dưới QR',
    url: 'https://congduclangson.ddns.net/denkycung/tiep-nhan-cong-duc/man-hinh',
    steps: [
      'CTV tạo phiếu chuyển khoản → mở màn khách để hiển thị mã QR và thông tin chuyển khoản',
      'Quan sát khu vực phía dưới mã QR / thông tin chuyển khoản',
    ],
    actual: [
      'Dưới khu vực hiển thị mã QR và thông tin chuyển khoản đang có <b>cụm 3 thẻ hướng dẫn chuyển khoản</b> (các bước hướng dẫn quét/CK).',
      '<br/><b>Phạm vi Phase 1.5:</b> Chỉ màn khách khi đang hiện QR/CK — gom 1 update. Không gộp 3 thẻ trạng thái chờ («Công đức minh bạch», «Nhận biên nhận», «Cần hỗ trợ?») trừ khi cùng yêu cầu bỏ.',
    ].join(''),
    expected:
      'Bỏ hoàn toàn cụm 3 thẻ hướng dẫn chuyển khoản phía dưới khu vực mã QR và thông tin chuyển khoản trên màn khách. Giữ nguyên khu vực mã QR + thông tin CK.',
    source: 'manual-app · QA Phuong 2026-12-14',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Update UX theo yêu cầu QA · prototype Khach-MaQR có 3 bước hướng dẫn dưới QR',
    evidenceNote: 'defects/_shot_man_khach_guides_20261214.png (màn chờ; triệu chứng chính khi đang hiện QR)',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'medium',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA yêu cầu log update 2026-12-14',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

fs.writeFileSync(path.join(dir, '_created-L108-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
