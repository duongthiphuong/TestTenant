/**
 * L-112: Sau gửi bình luận thành công, gửi lại thiếu trường bắt buộc
 * vẫn còn banner «đã được gửi và đang chờ duyệt».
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
const shot = path.join(dir, '_shot_comment_stale_success_form_final_20261214.png');
const shotOk = path.join(dir, '_shot_comment_form_after_success_20261214.png');

const title =
  '[Tin tức / Bình luận] Sau gửi thành công — gửi lại thiếu trường bắt buộc vẫn còn msg «đã được gửi»';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Trang công khai → Chi tiết tin tức → form Bình luận',
    testId: 'MANUAL-L-112',
    testName: 'Msg thành công lần trước không bị xóa khi submit lỗi validation',
    url: 'https://congduclangson.ddns.net/denkycung/tin-tuc/chi-tiet/4hct2w747km39vs2ym96xybrwn',
    steps: [
      'Mở chi tiết bài tin tức → khu vực Bình luận',
      'Nhập đủ 3 trường bắt buộc (Nội dung, Email, Mã xác nhận) → Gửi bình luận thành công (thấy banner xanh «Bình luận của bạn đã được gửi và đang chờ duyệt.»)',
      'Tiếp tục gửi bình luận mới nhưng bỏ trống 1 trong 3 trường bắt buộc (vd Email hoặc Mã xác nhận) → bấm Gửi bình luận',
    ],
    actual: [
      'Form có hiện validation («Vui lòng nhập email.» / «Vui lòng nhập.») nhưng <b>vẫn còn</b> banner thành công lần trước: «Bình luận của bạn đã được gửi và đang chờ duyệt.»',
      'Người dùng dễ hiểu nhầm lần gửi thiếu trường vẫn thành công.',
      '<br/><b>Không gộp:</b> L-81 (#9194) — màu msg thành công (đen vs xanh); L-55 (#9143) — màu msg lỗi validation.',
    ].join(''),
    expected:
      'Khi gửi lại thất bại validation: ẩn/xóa thông báo thành công của lần gửi trước; chỉ hiển thị message lỗi tương ứng các trường thiếu.',
    source: 'manual-app · QA Phuong 2026-12-14 · re-run UAT',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Playwright UAT 2026-12-14 · evidence form sau success + sau submit thiếu email/captcha',
    evidenceNote:
      'defects/_shot_comment_stale_success_form_final_20261214.png · _shot_comment_form_after_success_20261214.png',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA báo stale success message 2026-12-14; đã tái hiện UAT',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

if (fs.existsSync(shotOk) && r.workItemId) {
  try {
    const { uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
    const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));
    const attUrl = await uploadAttachment(shotOk);
    if (attUrl) {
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
      await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workItems/${r.workItemId}?api-version=7.1`, {
        method: 'PATCH',
        headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
        body: JSON.stringify([
          { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(shotOk) } } },
        ]),
      });
    }
  } catch (e) {
    r.attachError = String(e.message || e).slice(0, 200);
  }
}

fs.writeFileSync(path.join(dir, '_created-L112-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
