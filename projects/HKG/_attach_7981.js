const fs = require('fs');
const path = require('path');
// nap .env
try {
  for (const dong of fs.readFileSync(path.join(__dirname, '../../../.env'), 'utf8').split(/\r?\n/)) {
    const m = dong.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
} catch (_) {}

const org = 'bpn25106';
const header = `Basic ${Buffer.from(':' + process.env.AZURE_DEVOPS_PAT).toString('base64')}`;
const shot = path.resolve(__dirname, 'results/probe-duyet-tuchoi-2026-09-03T04-54-20/shots/00-before.png');

(async () => {
  const buf = fs.readFileSync(shot);
  const attRes = await fetch(
    `https://dev.azure.com/${org}/_apis/wit/attachments?fileName=${encodeURIComponent('00-before.png')}&api-version=7.1`,
    { method: 'POST', headers: { Authorization: header, 'Content-Type': 'application/octet-stream' }, body: buf }
  );
  const att = await attRes.json();
  if (!attRes.ok) throw new Error(JSON.stringify(att));
  const patchRes = await fetch(`https://dev.azure.com/${org}/eCabinet/_apis/wit/workItems/7981?api-version=7.1`, {
    method: 'PATCH',
    headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify([
      {
        op: 'add',
        path: '/relations/-',
        value: { rel: 'AttachedFile', url: att.url, attributes: { comment: '00-before panel Tài liệu Tổng=0 ghost row' } },
      },
    ]),
  });
  console.log('attach status', patchRes.status);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
