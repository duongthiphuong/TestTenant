import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const j = JSON.parse(fs.readFileSync(path.join(dir, 'probe-asterisk-targeted.json'), 'utf8'));

const missing = [];
for (const p of j.pages || []) {
  for (const lab of p.labels || []) {
    const text = (lab.text || '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const html = lab.html || '';
    const hasCdReq = /class="cd-req"[^>]*>\s*\*/.test(html);
    const cdReqHidden = /class="cd-req"[^>]*hidden/.test(html) || /data-cd-star[^>]*hidden/.test(html);
    const hasStarChar = /\*/.test(text) && !/tùy chọn/i.test(text);
    // missing if no visible star
    const visibleStar = (hasCdReq && !cdReqHidden) || (hasStarChar && !hasCdReq);
    // Heuristic: skip optional labels
    if (/tùy chọn|không bắt buộc|\(optional\)/i.test(text)) continue;
    if (!visibleStar) {
      missing.push({ page: p.pageName, url: p.url, field: text.replace(/\s*\*$/, ''), html: html.slice(0, 180), reason: hasCdReq && cdReqHidden ? 'cd-req hidden' : 'no cd-req / no *' });
    }
  }
}

// unique by page+field
const seen = new Set();
const uniq = [];
for (const m of missing) {
  const k = `${m.page}|${m.field}`;
  if (seen.has(k)) continue;
  seen.add(k);
  uniq.push(m);
}

console.log('labels_without_visible_star', uniq.length);
for (const m of uniq) console.log('-', m.page, '|', m.field, '|', m.reason);

fs.writeFileSync(path.join(dir, 'asterisk-missing-candidates.json'), JSON.stringify(uniq, null, 2));
