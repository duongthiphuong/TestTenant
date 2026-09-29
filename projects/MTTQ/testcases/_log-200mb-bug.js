const path = require('path');
const fs = require('fs');
const REPO = path.resolve(__dirname, '../../..');
const { searchDuplicates, createBug, uploadAttachment, proposeIteration } = require(path.join(REPO, '.claude/skills/log-bug/scripts/ado-client'));

const TITLE = '[Lắng nghe dân nói][Web][Mobile] Form gửi kiến nghị không ghi sẵn giới hạn 200MB';
const WEB = path.join(REPO, 'projects/MTTQ/results/huong-dan-su-dung/2026-09-28-file200-1790568539302/web-after-201mb.png');
const APP = path.join(REPO, 'projects/MTTQ/results/huong-dan-su-dung/2026-09-28-file200-mumu/11-step2.png');

function authHeader() {
  const pat = process.env.AZURE_DEVOPS_PAT;
  if (!pat) throw new Error('Thiếu PAT');
  return `Basic ${Buffer.from(':' + pat).toString('base64')}`;
}

(async () => {
  const dup = await searchDuplicates({ projectKey: 'MTTQ', title: '200MB', testId: 'HD_07' });
  const matches = dup.matches || [];
  console.log('DUP_COUNT', matches.length);
  if (matches.length) {
    console.log(matches.map((m) => `${m.id} ${m.fields?.['System.Title'] || ''}`).join('\n'));
    return;
  }
  const iter = proposeIteration({ projectKey: 'MTTQ', logDate: '2026-09-28' });
  console.log('ITER_MATCHED', !!iter.matched, iter.iterationPath || iter.warning || '');

  const webAtt = await uploadAttachment(WEB);
  const appAtt = await uploadAttachment(APP);
  const html = [
    '<p><b>Thực tế</b></p>',
    '<p>Web: form không ghi 200MB. Chọn PDF 201MB thì báo «Tệp vượt quá 200 MB».</p>',
    `<p><img src="${webAtt}" alt="Web PDF 201MB" width="480" /></p>`,
    '<p>App: chỉ thấy «Chọn tệp minh chứng (0/5)», không thấy chữ 200MB.</p>',
    `<p><img src="${appAtt}" alt="App 0/5" width="320" /></p>`,
    '<p><b>Mong muốn</b></p>',
    '<p>Form ghi sẵn tối đa 5 tệp, mỗi tệp không quá 200MB, như trang Hướng dẫn sử dụng.</p>',
  ].join('\n');

  const created = await createBug({
    bundle: {
      project: 'MTTQ',
      projectKey: 'MTTQ',
      testId: 'HD_07',
      testName: 'Giới hạn tệp 200MB',
      env: 'UAT',
      url: 'https://ubmattran-caobang.ddns.net/gui-phan-anh',
      expected: 'Form ghi sẵn tối đa 5 tệp, mỗi tệp không quá 200MB.',
      actual: 'Web không ghi sẵn. App chỉ thấy (0/5).',
      source: 'manual',
      sourcePath: 'projects/MTTQ/results/huong-dan-su-dung/NOTES.md',
      evidence: { screenshot: WEB },
    },
    analysis: {
      classification: 'PRODUCT_BUG',
      eligibleForAdo: true,
      evidenceStrength: 'strong',
      proposedTitle: TITLE,
      reason: 'Hướng dẫn ghi 200MB; form không ghi sẵn.',
    },
    guards: {
      CONFIRMED_BY_QA: true,
      CREATE_NEW_BUG: true,
      eligibleForAdo: true,
      project: 'MTTQ',
      adoProject: 'Portal',
    },
    title: TITLE,
    priority: 4,
    iterationPath: iter.matched ? iter.iterationPath : undefined,
  });

  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${created.workItemId}?api-version=7.1`;
  const patch = [
    { op: 'add', path: '/fields/System.Description', value: html },
    {
      op: 'add',
      path: '/relations/-',
      value: { rel: 'AttachedFile', url: appAtt, attributes: { comment: 'app-0-5.png' } },
    },
  ];
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify(patch),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`PATCH ${res.status}: ${text.slice(0, 300)}`);
  fs.writeFileSync(
    path.join(REPO, 'projects/MTTQ/results/huong-dan-su-dung/ado-log.json'),
    JSON.stringify({ id: created.workItemId, taskboardUrl: created.taskboardUrl, editUrl: created.editUrl }, null, 2),
  );
  console.log('ID', created.workItemId);
  console.log('URL', created.taskboardUrl || created.editUrl);
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});
