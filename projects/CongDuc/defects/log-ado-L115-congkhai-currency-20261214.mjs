/**
 * L-115: Công khai thu chi — cột Số tiền thu/chi dùng ₫/đ, không phải VNĐ.
 * L-06 (#9105) đã Done — log riêng.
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
const shot = path.join(dir, '_shot_congkhai_currency_20261214.png');
const shotTable = path.join(dir, '_shot_congkhai_currency_table_20261214.png');

const title =
  '[Công khai thu – chi] Cột «Số tiền thu / chi» hiển thị «₫»/«đ» thay vì «VNĐ»';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Trang công khai → Công khai thu – chi',
    testId: 'MANUAL-L-115',
    testName: 'Đơn vị tiền cột Số tiền thu/chi = VNĐ',
    url: 'https://congduclangson.ddns.net/denkycung/cong-khai-thu-chi',
    steps: [
      'Mở menu «Công khai thu chi» (`/cong-khai-thu-chi`)',
      'Chọn một kỳ có dữ liệu (vd Quý IV / 2026)',
      'Quan sát cột «Số tiền thu / chi» trong bảng danh sách',
    ],
    actual: [
      'Cột «Số tiền thu / chi» hiển thị ký hiệu <b>₫</b> (vd <code>+ 1.000.000 ₫</code>, <code>+ 200.000 ₫</code>) — không dùng «VNĐ».',
      'Trong khi các thẻ tổng quan trên cùng trang đã dùng đúng «VNĐ» (vd «107,13 tr VNĐ», «+ 112,83 tr VNĐ»).',
      '<br/><b>Log riêng:</b> L-06 (#9105) đã <b>Done</b> — vẫn tái hiện trên cột bảng thu–chi UAT 2026-12-14.',
    ].join(''),
    expected: 'Cột «Số tiền thu / chi» dùng đơn vị «VNĐ» (đồng bộ với thẻ tổng quan và chuẩn chung).',
    source: 'manual-app · QA Phuong 2026-12-14 · UAT',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Playwright probe-congkhai-currency-20261214.mjs · cells có ₫ trong bảng, VNĐ ở summary',
    evidenceNote: 'defects/_shot_congkhai_currency_20261214.png · _shot_congkhai_currency_table_20261214.png',
    evidence: fs.existsSync(shot) ? { screenshot: shot } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA báo đ thay VNĐ trên Công khai thu chi; L-06 Done; probe xác nhận cột bảng dùng ₫',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

if (r.workItemId && fs.existsSync(shotTable)) {
  try {
    const attUrl = await uploadAttachment(shotTable);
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
          {
            op: 'add',
            path: '/relations/-',
            value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(shotTable) } },
          },
        ]),
      });
    }
  } catch (e) {
    r.attachError = String(e.message || e).slice(0, 200);
  }
}

fs.writeFileSync(path.join(dir, '_created-L115-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
