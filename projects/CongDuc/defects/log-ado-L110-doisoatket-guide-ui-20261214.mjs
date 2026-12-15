/**
 * L-110: Đối soát két — lỗi UI khối hướng dẫn (.cd-note) khi lập biên bản đối soát.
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
const shot = path.join(dir, '_shot_doisoatket_cd_note_20261214.png');
const shotForm = path.join(dir, '_shot_doisoatket_form_area_20261214.png');
const primary = fs.existsSync(shot) ? shot : shotForm;

const title =
  '[Quản trị / Đối soát két] Lỗi UI khối thông tin hướng dẫn khi lập biên bản đối soát';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'UAT — https://congduclangson.ddns.net/denkycung/',
    feature: 'Quản trị → THU – CHI & QUỸ → Đối soát két → Lập biên bản đối soát',
    testId: 'MANUAL-L-110',
    testName: 'UI khối hướng dẫn (.cd-note) vỡ layout',
    url: 'https://congduclangson.ddns.net/denkycung/Admin/Merit/CongDuc/Quy/DoiSoatKet',
    steps: [
      'Đăng nhập Quản trị UAT',
      'Vào THU – CHI & QUỸ → Đối soát két (`/Admin/Merit/CongDuc/Quy/DoiSoatKet`)',
      'Mở khu vực «Lập biên bản đối soát»',
      'Quan sát khối thông tin hướng dẫn (ô ghi chú màu kem phía trên nút «Ghi nhận đối soát»)',
    ],
    actual: [
      'Khối hướng dẫn (<code>.cd-note</code>) bị lỗi UI: câu hướng dẫn bị tách/vỡ layout quanh cụm in đậm «Tạo điều chỉnh» (xuống dòng lệch, khoảng trắng lớn giữa các đoạn), khó đọc.',
      'Nội dung: «Nếu lệch: ghi biên bản tại đây, rồi bấm <b>Tạo điều chỉnh</b> ở lịch sử bên phải — …»',
      '<br/><b>Phase 1.5:</b> Đã quét các màn Quỹ/Thu/Chi/Công đức/Dashboard/Tài khoản nhận — chỉ màn Đối soát két có <code>.cd-note</code> kiểu này → 1 bug (không gom thêm). Không gộp L-79 (validation tiếng Anh).',
    ].join(''),
    expected:
      'Khối thông tin hướng dẫn hiển thị một đoạn văn liền mạch, căn chỉnh đẹp, không vỡ dòng/lệch khoảng trắng quanh chữ in đậm «Tạo điều chỉnh».',
    source: 'manual-app · QA Phuong 2026-12-14',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
    automationNote: 'Playwright UAT · _shot_doisoatket_cd_note_20261214.png · _probe-cd-note-scan-20261214.json',
    evidenceNote: 'defects/_shot_doisoatket_cd_note_20261214.png · _shot_doisoatket_form_area_20261214.png',
    evidence: fs.existsSync(primary) ? { screenshot: primary } : {},
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA báo lỗi UI 2026-12-14',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

if (fs.existsSync(shotForm) && primary !== shotForm && r.workItemId) {
  try {
    const { uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
    const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));
    const attUrl = await uploadAttachment(shotForm);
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
          { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(shotForm) } } },
        ]),
      });
    }
  } catch (e) {
    r.attachFormError = String(e.message || e).slice(0, 200);
  }
}

fs.writeFileSync(path.join(dir, '_created-L110-20261214.json'), JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
