/**
 * L-109: Account không role trên trang công khai vẫn hiện «Trang quản trị» → click lỗi 403/404.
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
const shot = path.join(dir, '_shot_norole_public_home.png');
const shotClick = path.join(dir, '_shot_norole_admin_click_home.png');
const primaryShot = fs.existsSync(shot) ? shot : shotClick;

const title =
  '[Trang công khai / Header] Account không role vẫn hiện «Trang quản trị» — click bị lỗi (403)';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Trang công khai — điều hướng «Trang quản trị» theo quyền user',
    testId: 'MANUAL-L-109',
    testName: 'Ẩn link Trang quản trị với account không role',
    url: 'https://congduclangson.ddns.net/denkycung/',
    steps: [
      'Đăng nhập trang công khai bằng alias `qa_role_norole` (không gán role)',
      'Quan sát header / menu tài khoản trên trang công khai',
      'Click liên kết «Trang quản trị»',
    ],
    actual: [
      'User không role vẫn thấy điều hướng <b>«Trang quản trị · qa_role_norole»</b> (`/denkycung/Admin`).',
      'Click vào bị lỗi: chuyển tới <code>/Error/403?ReturnUrl=%2Fdenkycung%2FAdmin</code> (trang lỗi / HTTP 404 trên Error/403).',
      '<br/><b>Các màn hình bị ảnh hưởng (FAIL — gom chung, cùng header công khai):</b>',
      '<ul>',
      '<li>Trang chủ `/`</li>',
      '<li>Bảng vàng `/bang-vang`</li>',
      '<li>Tin tức `/tin-tuc`</li>',
      '<li>Công đức `/cong-duc`</li>',
      '<li>Liên hệ `/lien-he`</li>',
      '</ul>',
    ].join(''),
    expected:
      'Account không có quyền/role quản trị: <b>ẩn</b> hoàn toàn điều hướng vào trang Quản trị trên trang công khai. Không cho click dẫn tới lỗi 403.',
    source: 'manual-app · QA Phuong 2026-12-14 · Phase 1.5 re-run',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Playwright probe UAT alias qa_role_norole · _probe-norole-public-admin-nav-20261214.json',
    evidenceNote: 'defects/_shot_norole_public_home.png · _shot_norole_admin_click_home.png',
    evidence: fs.existsSync(primaryShot) ? { screenshot: primaryShot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA yêu cầu log 2026-12-14',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

if (fs.existsSync(shotClick) && primaryShot !== shotClick && r.workItemId) {
  try {
    const { uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
    const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));
    const attUrl = await uploadAttachment(shotClick);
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
          { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(shotClick) } } },
        ]),
      });
    }
  } catch (e) {
    r.attachClickError = String(e.message || e).slice(0, 200);
  }
}

fs.writeFileSync(path.join(dir, '_created-L109-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
