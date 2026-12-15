/**
 * L-113: Msg validation Email / Mã xác nhận màu đen dù class text-danger.
 * Log riêng — L-55 (#9143) đã Done nhưng vẫn tái hiện UAT 2026-12-14.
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
const shot = path.join(dir, '_shot_comment_form_msg_20261214.png');
const shot2 = path.join(dir, '_shot_comment_stale_success_form_final_20261214.png');

const title =
  '[Tin tức / Bình luận] Msg lỗi «Vui lòng nhập email.» / «Vui lòng nhập.» màu đen (text-danger không hiệu lực)';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Trang công khai → Chi tiết tin tức → form Bình luận',
    testId: 'MANUAL-L-113',
    testName: 'Validation Email / Mã xác nhận — message màu đỏ',
    url: 'https://congduclangson.ddns.net/denkycung/tin-tuc/chi-tiet/4hct2w747km39vs2ym96xybrwn',
    steps: [
      'Mở chi tiết bài tin tức → khu vực Bình luận',
      'Nhập Nội dung bình luận; để trống Email và/hoặc Mã xác nhận → bấm Gửi bình luận',
      'Quan sát màu chữ message dưới các trường',
    ],
    actual: [
      'Message «Vui lòng nhập email.» / «Vui lòng nhập.» hiển thị <b>màu đen</b> <code>rgb(36,30,26)</code> dù element có class <code>field-validation-error text-danger</code>.',
      'Khó nhận biết trạng thái lỗi.',
      '<br/><b>Log riêng:</b> L-55 (#9143) đã Done — vẫn tái hiện UAT 2026-12-14 (regression / còn sót CSS).',
      '<br/><b>Không gộp:</b> L-81 (#9194) màu msg thành công; L-112 (#9250) stale success banner.',
    ].join(''),
    expected:
      'Message lỗi validation dưới Email / Mã xác nhận (và tương tự) màu đỏ dễ nhận — class text-danger phải có hiệu lực.',
    source: 'manual-app · QA Phuong 2026-12-14 · re-run UAT (L-55 Done nhưng còn lỗi)',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote:
      'Playwright UAT 2026-12-14 · computed color rgb(36,30,26) trên .field-validation-error.text-danger',
    evidenceNote:
      'defects/_shot_comment_form_msg_20261214.png · _shot_comment_stale_success_form_final_20261214.png',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA yêu cầu log riêng vì L-55 Done; vẫn tái hiện thiếu Email/Captcha',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

async function attach(filePath, wiId) {
  if (!fs.existsSync(filePath) || !wiId) return;
  const attUrl = await uploadAttachment(filePath);
  if (!attUrl) return;
  let noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    pat = m[1].trim();
    if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
  }
  const org = loadRouting().org;
  const header = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
  await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workItems/${wiId}?api-version=7.1`, {
    method: 'PATCH',
    headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify([
      {
        op: 'add',
        path: '/relations/-',
        value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(filePath) } },
      },
    ]),
  });
}

if (r.workItemId && fs.existsSync(shot2)) {
  try {
    await attach(shot2, r.workItemId);
  } catch (e) {
    r.attachError = String(e.message || e).slice(0, 200);
  }
}

fs.writeFileSync(path.join(dir, '_created-L113-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
