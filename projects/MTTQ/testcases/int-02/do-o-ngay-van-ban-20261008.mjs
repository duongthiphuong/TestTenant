// Dò JS gắn vào ô «Ngày văn bản» (data-cv-as-document-date) để biết định dạng ô chấp nhận.
// Chỉ đọc (GET), không ghi dữ liệu.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { Client } = require(path.join(HERE, '../../automation/lib/client.js'));
for (const l of fs.readFileSync(path.resolve(HERE, '../../../../.env'), 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }

const c = new Client('admin');
if (!(await c.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
const ds = await c.json('GET', '/api/app/petition?MaxResultCount=1');
const id = ds.data?.items?.[0]?.id;
const html = await (await c.get(`/admin/Petitions/Detail/${id}`)).text();
const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/Abp\/(ApplicationLocalizationScript|ServiceProxyScript|ApplicationConfigurationScript)/.test(s));
const out = [];
const inl = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
for (const kw of ['as-document-date', 'asDocumentDate']) { const i = inl.indexOf(kw); if (i >= 0) out.push(`inline @${i}: ${inl.slice(Math.max(0, i - 300), i + 900).replace(/\s+/g, ' ')}`); }
const iTag = html.indexOf('id="PetitionResultDocumentDate"');
out.push(`markup: ${html.slice(Math.max(0, html.lastIndexOf('<input', iTag)), iTag + 400).replace(/\s+/g, ' ')}`);
for (const s of srcs) {
  const t = await (await c.get(s)).text();
  for (const kw of ['datepicker', 'flatpickr', 'daterangepicker', 'Inputmask', 'data-cv-date', 'cv-date']) { const i = t.indexOf(kw); if (i >= 0) out.push(`${s.split('?')[0]} [${kw}] @${i}: ${t.slice(Math.max(0, i - 200), i + 500).replace(/\s+/g, ' ')}`); }
  const j = t.indexOf('var l=r.querySelector("[data-cv-as-document-toggle]")');
  if (j >= 0) out.push(`submit-tiep: ${t.slice(j + 900, j + 2600).replace(/\s+/g, ' ')}`);
}
for (const s of srcs) {
  const t = await (await c.get(s.startsWith('http') ? s.replace(/^https?:\/\/[^/]+/, '') : s)).text();
  for (const kw of ['as-document-date', 'asDocumentDate', 'cvAsDocumentDate']) {
    let i = t.indexOf(kw);
    while (i >= 0 && out.length < 12) { out.push(`${s} @${i} [${kw}]: ${t.slice(Math.max(0, i - 300), i + 700).replace(/\s+/g, ' ')}`); i = t.indexOf(kw, i + 2000); }
  }
}
console.log(`scripts: ${srcs.length}`);
fs.writeFileSync(path.join(process.env.TEMP, 'o-ngay.txt'), out.join('\n\n') || 'không thấy');
