/**
 * L-111: Màn khách «Quét mã để hoàn tất công đức» thiếu dòng «Người công đức».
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
const shot = path.join(dir, '_shot_man_khach_qr_fields_20261214.png');

const title =
  '[Tiếp nhận công đức / Màn khách] Màn «Quét mã để hoàn tất công đức» thiếu dòng «Người công đức»';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Màn hình khách — trạng thái hiển thị mã QR («Quét mã để hoàn tất công đức»)',
    testId: 'MANUAL-L-111',
    testName: 'Thiếu dòng Người công đức trên màn QR khách',
    url: 'https://congduclangson.ddns.net/denkycung/tiep-nhan-cong-duc/man-hinh',
    steps: [
      'CTV tạo phiếu công đức chuyển khoản (có nhập họ tên / người công đức)',
      'Mở màn khách đang hiển thị mã QR — tiêu đề «Quét mã để hoàn tất công đức»',
      'Đối chiếu các dòng thông tin bên cạnh / dưới mã QR với artifact (Người công đức, Nội dung CK, Tài khoản nhận, …)',
    ],
    actual: [
      'Trên màn khách trạng thái QR («Quét mã để hoàn tất công đức») <b>thiếu dòng «Người công đức»</b>.',
      'Theo prototype <code>Khach-MaQR</code> / inventory màn khách QR, dòng «Người công đức» phải có (cùng nhóm thông tin với Nội dung chuyển khoản, Tài khoản nhận).',
      '<br/><b>Phạm vi:</b> Màn khách trạng thái QR — 1 bug. Không gộp L-107 (sau CK thành công / phiếu thiếu info) và L-78 (không hiện QR).',
    ].join(''),
    expected:
      'Màn «Quét mã để hoàn tất công đức» hiển thị đầy đủ dòng <b>Người công đức</b> (tên/danh nghĩa đã nhập ở màn CTV), cùng các thông tin CK khác theo thiết kế.',
    source: 'manual-app · QA Phuong 2026-12-14',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote:
      'Expected theo Docs/ui-prototype Khach-MaQR + inventory-prototype §5 QR · Manual QA UAT',
    evidenceNote:
      'Prototype field: [Người công đức] · inventory: người công đức trên màn QR · defects/_shot_man_khach_qr_fields_20261214.png (idle nếu chưa có session QR)',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'medium',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA báo thiếu dòng Người công đức trên màn QR khách',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

fs.writeFileSync(path.join(dir, '_created-L111-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
