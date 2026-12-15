import https from 'https';

const pat = process.env.AZURE_DEVOPS_PAT;
const org = process.env.AZURE_DEVOPS_ORG || 'bpn25106';
if (!pat) {
  console.error('NO_PAT');
  process.exit(1);
}
const auth = Buffer.from(':' + pat).toString('base64');

function get(id) {
  return new Promise((resolve, reject) => {
    const path = `/${org}/Portal/_apis/wit/workitems/${id}?$expand=relations&api-version=7.1`;
    const req = https.request(
      {
        hostname: 'dev.azure.com',
        path,
        headers: { Authorization: 'Basic ' + auth },
      },
      (r) => {
        let d = '';
        r.on('data', (c) => (d += c));
        r.on('end', () => {
          try {
            resolve(JSON.parse(d));
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

const ids = process.argv.slice(2).map(Number);
const items = await Promise.all(ids.map(get));
for (const it of items) {
  const f = it.fields || {};
  console.log('#' + it.id, f['System.Title']);
  console.log('  state=', f['System.State'], ' area=', f['System.AreaPath']);
  const desc = String(f['System.Description'] || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  console.log('  desc=', desc.slice(0, 400));
  const atts = (it.relations || []).filter(
    (r) => r.rel && r.rel.includes('Attached')
  );
  console.log('  attachments=', atts.length);
  console.log('---');
}
