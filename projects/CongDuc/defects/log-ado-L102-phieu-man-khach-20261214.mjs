/**
 * Log L-102: Sau CK thành công tại quầy — màn khách hiện phiếu thiếu thông tin khách;
 * cần đồng bộ phiếu công đức giữa màn khách và màn CTV.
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
const title =
  '[Tiếp nhận công đức / Màn khách] Sau CK thành công tại quầy — phiếu trên màn khách thiếu thông tin khách; chưa đồng bộ với màn CTV';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Tiếp nhận công đức tại quầy → Chuyển khoản QR → Phiếu trên màn khách & màn CTV',
    testId: 'MANUAL-L-102',
    testName: 'Đồng bộ phiếu công đức màn khách ↔ màn CTV sau CK thành công',
    url: 'https://congduclangson.ddns.net/denkycung/tiep-nhan-cong-duc/man-hinh',
    steps: [
      'Đăng nhập CTV → chọn điểm tiếp nhận → mở form tạo phiếu công đức chuyển khoản',
      'Nhập đầy đủ thông tin khách (họ tên, địa chỉ, …) → tạo mã QR',
      'Mở màn hình khách (`/tiep-nhan-cong-duc/man-hinh`) để khách quét CK',
      'Khách quét CK thành công tại quầy',
      'Đối chiếu phiếu công đức hiển thị trên màn khách với phiếu trên màn CTV',
    ],
    actual: [
      'Sau khi khách quét chuyển khoản <b>thành công</b> tại quầy, <b>màn khách</b> hiển thị phiếu công đức <b>không có thông tin của khách</b>.',
      'Nội dung phiếu trên màn khách <b>không đồng bộ</b> với phiếu trên màn CTV (cùng giao dịch).',
      '<br/><b>Phạm vi / Phase 1.5:</b>',
      '<ul>',
      '<li><b>FAIL (gom chung 1 bug):</b> Màn khách sau CK thành công — thiếu thông tin khách trên phiếu</li>',
      '<li><b>FAIL (gom chung 1 bug):</b> Đồng bộ phiếu công đức giữa màn khách ↔ màn CTV (cùng phiếu sau CK)</li>',
      '<li><b>Không gộp:</b> L-78 (#9190) — thiếu hiển thị mã QR trước khi thanh toán (khác bước / khác triệu chứng)</li>',
      '</ul>',
    ].join(''),
    expected: [
      'Sau CK thành công, màn khách hiển thị phiếu công đức <b>đầy đủ thông tin khách</b> đã nhập ở màn CTV (họ tên, địa chỉ, số tiền, mã phiếu, … tùy thiết kế).',
      'Phiếu công đức trên <b>màn khách</b> và <b>màn CTV</b> phải <b>đồng bộ cùng nội dung</b> cho cùng một giao dịch.',
    ].join(' '),
    source: 'manual-app · QA Phuong 2026-12-14',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Manual QA tại quầy UAT · liên quan flow TN_CTV / màn hình khách',
    evidenceNote: 'Màn khách URL: /denkycung/tiep-nhan-cong-duc/man-hinh · Liên quan L-78 (#9190) nhưng khác triệu chứng (sau CK / thiếu info vs trước CK / thiếu QR)',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'medium',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA yêu cầu log 2026-12-14',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

fs.writeFileSync(path.join(dir, '_created-L102-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
