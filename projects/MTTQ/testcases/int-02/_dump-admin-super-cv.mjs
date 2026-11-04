import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const html = fs.readFileSync(path.join(repo, 'projects/MTTQ/results/phanquyen/_tmp-admin-super-perms.html'), 'utf8');
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

// Parse label-for pairs properly
const items = [...html.matchAll(/<input\b([^>]*Groups_\d+__Permissions_\d+__IsGranted[^>]*)>([\s\S]{0,300}?)<\/label>/gi)]
  .map((m) => {
    const attrs = m[1];
    const checked = /\bchecked\b/i.test(attrs);
    const name = (attrs.match(/name="([^"]+)"/) || [])[1];
    const nhan = plain(m[2]).replace(/^[^>]*>/, '').trim(); // strip leftover
    const labelOnly = plain((m[2].match(/<label[^>]*>([\s\S]*)/) || [, m[2]])[1]).trim();
    return { checked, name, labelOnly, raw: plain(m[2]).trim().slice(0, 80) };
  });

console.log('items', items.length);
const cv = items.filter((x) => /CitizenVoice|Groups_1_/i.test(x.name || ''));
console.log('group1-ish', cv.length);
for (const x of items) {
  if (/hủy|công khai|chuyển|cancel|public|visibility|handoff|quy trình|hồ sơ/i.test(x.labelOnly + x.raw)) {
    console.log(`${x.checked ? '[x]' : '[ ]'} ${x.labelOnly || x.raw} :: ${x.name}`);
  }
}
console.log('--- all CitizenVoice-ish labels ---');
// Find tab CitizenVoice section
const i = html.indexOf('CitizenVoice');
console.log('CitizenVoice idx', i);
const chunk = html.slice(i, i + 25000);
const labs = [...chunk.matchAll(/<label class="form-check-label"[^>]*>([\s\S]*?)<\/label>/gi)]
  .map((m) => plain(m[1]).trim())
  .filter(Boolean);
console.log(labs.slice(0, 60).map((t, i) => `${i}. ${t}`).join('\n'));
