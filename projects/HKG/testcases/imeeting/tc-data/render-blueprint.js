/**
 * Render blueprint wave 6 / 7 từ plan + đoạn blueprint từng sheet + template header.
 *   node render-blueprint.js <wave>
 * Đầu vào (cùng thư mục): w<wave>-plan.js · w<wave>-bp-<mã>.md (có {{TREE}} {{TECH}} {{N}}) · w<wave>-questions.json ·
 * blueprint_wave<wave>.tpl.md (có {{SHEET_<MÃ>}} {{QUESTIONS}} {{REUSED}} {{TONG}}). Ra: ../blueprint_wave<wave>_*.md (tên ở dòng 1 template: `<!-- out: … -->`).
 * Câu hỏi «Ảnh hưởng» quét từ ghi chú lá; lá nhắc Q-HKG chưa khai báo / chưa có trong pending → lỗi.
 */
const fs = require('fs');
const path = require('path');
const wave = process.argv[2];
const DIR = __dirname;
process.env[`W${wave}_STRICT`] = '1';
const PLAN = require(`./w${wave}-plan`);
const TPL = path.join(DIR, `blueprint_wave${wave}.tpl.md`);
const PENDING = fs.readFileSync(path.join(DIR, '..', '..', '..', 'pending', 'README.md'), 'utf8');
const NEWQ = fs.existsSync(path.join(DIR, `w${wave}-questions.json`)) ? JSON.parse(fs.readFileSync(path.join(DIR, `w${wave}-questions.json`), 'utf8')) : [];
const TECHS = ['EP', 'BVA', 'DT', 'ST', 'EG', 'CL', 'AUTHZ'];

const ALL = [];
for (const s of PLAN) {
  let i = 0;
  s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
    i++;
    ALL.push({ sheet: s, uc: u, ui, br: b, n: i, id: s.prefix + String(i).padStart(2, '0'), text: it[0], p: it[1], note: it[2] || '', tag: it[3] || b.tag.split('/')[0] });
  })));
}
const short = (id) => id.replace('HKG_', '');
const dots = (s, w) => s + ' ' + '.'.repeat(Math.max(3, w - [...s].length));
const hits = (q) => { const re = new RegExp(q + '(?!\\d)'); return ALL.filter((x) => re.test(x.note + ' ' + x.text)).map((x) => short(x.id)); };

function tree(sheet) {
  const rows = ALL.filter((x) => x.sheet === sheet);
  const L = ['```', `SHEET: ${sheet.sheet}          prefix ${sheet.prefix.replace(/_$/, '')}          ${rows.length} TC + 1 charter`, '│'];
  sheet.ucs.forEach((u, ui) => {
    const ucRows = rows.filter((x) => x.uc === u);
    L.push(`├─ ${dots(`UC-${String(ui + 1).padStart(2, '0')}  ${u.name}`, 70)} ${ucRows.length}`);
    u.branches.forEach((b, bi) => {
      const last = bi === u.branches.length - 1;
      const bRows = ucRows.filter((x) => x.br === b);
      L.push(`│  ${last ? '└─' : '├─'} ${dots(`[${b.tag}]  ${b.name}`, 68)} ${bRows.length}`);
      bRows.forEach((r, ri) => {
        const tagNote = r.tag !== b.tag.split('/')[0] ? `  [${r.tag}]` : '';
        L.push(`│  ${last ? '   ' : '│  '} ${ri === bRows.length - 1 ? '└─' : '├─'} ${dots(r.text, 64)} ${short(r.id)} ${r.p}${tagNote}${r.note ? '  ' + r.note : ''}`);
      });
    });
    L.push('│');
  });
  L.push('```');
  return L.join('\n');
}
function techMatrix(sheet) {
  const rows = ALL.filter((x) => x.sheet === sheet);
  const head = `| UC | ${TECHS.join(' | ')} | Tổng |`;
  const sep = `|---|${TECHS.map(() => '---:').join('|')}|---:|`;
  const body = sheet.ucs.map((u, ui) => {
    const r = rows.filter((x) => x.uc === u);
    return `| UC-${String(ui + 1).padStart(2, '0')} ${u.name} | ${TECHS.map((t) => r.filter((x) => x.tag === t).length || '–').join(' | ')} | ${r.length} |`;
  });
  const pRow = `\nPriority: ${['P0', 'P1', 'P2', 'P3'].map((p) => `${p} ${rows.filter((x) => x.p === p).length}`).join(' · ')}.`;
  return [head, sep, ...body].join('\n') + pRow;
}
const allQ = [...new Set(ALL.flatMap((x) => (x.note + ' ' + x.text).match(/Q-HKG-\d+(?!\d)/g) || []))];
const isNew = (q) => NEWQ.some((x) => x.code === q);
const RANGES = [...PENDING.matchAll(/^### Q-HKG-(\d+) … Q-HKG-(\d+) · ([^\n]+)/gm)].map((m) => ({ a: +m[1], b: +m[2], t: m[3] }));
const inRange = (q) => RANGES.find((r) => +q.slice(6) >= r.a && +q.slice(6) <= r.b);
const missing = allQ.filter((q) => !isNew(q) && !PENDING.includes(`### ${q} ·`) && !inRange(q));
if (missing.length) console.warn('⚠ lá nhắc câu không còn trong pending (đã đóng → kiểm decisions):', missing.join(', '));
if (ALL.some((x) => /Q-NEW-/.test(x.note + x.text))) throw new Error('còn mã câu hỏi tạm Q-NEW-');
const titleOf = (q) => {
  const m = PENDING.match(new RegExp('### ' + q + ' · ([^\\n]+)'));
  if (m) return m[1];
  const r = inRange(q);
  return r ? `nhóm Q-HKG-${r.a} … Q-HKG-${r.b} · ${r.t}` : '(đã đóng — xem decisions.md)';
};
const questions = NEWQ.map((q) => { const h = hits(q.code); return `| ${q.rut ? `~~${q.code}~~ đã rút` : q.code} | ${q.rut ? `**Rút:** ${q.rut.replace(/\|/g, '/')} — ` : ''}${q.q.replace(/\|/g, '/')} | ${h.length ? h.join(', ') + ` · ${h.length} TC` : '— (chưa gắn case)'} | ${q.owner || 'BA'} |`; }).join('\n') || '| — | không có câu mới | | |';
const reused = allQ.filter((q) => !isNew(q)).sort((a, b) => Number(a.slice(6)) - Number(b.slice(6))).map((q) => { const h = hits(q); return `| ${q} | ${titleOf(q)} | ${h.join(', ')} · ${h.length} TC |`; }).join('\n');
const tong = `${PLAN.map((s) => `${s.sheet} ${ALL.filter((x) => x.sheet === s).length}`).join(' · ')} · **tổng ${ALL.length} TC + ${PLAN.length} charter**. Priority: ${['P0', 'P1', 'P2', 'P3'].map((p) => `${p} ${ALL.filter((x) => x.p === p).length}`).join(' · ')}. PENDING ${ALL.filter((x) => /PENDING/.test(x.note)).length} · ⊘0 ${ALL.filter((x) => /⊘0|⚠0/.test(x.note + ' ' + x.text)).length} · lane security ${ALL.filter((x) => /security/.test(x.note)).length} · có Observed ${ALL.filter((x) => /Observed/.test(x.note)).length} · Spec mismatch ${ALL.filter((x) => /Spec mismatch/.test(x.note)).length}.`;

let md = fs.readFileSync(TPL, 'utf8').replace(/^\ufeff/, '').replace(/\r\n/g, '\n');
const outName = (md.match(/^<!-- out: (.+?) -->\n/) || [])[1];
if (!outName) throw new Error('template thiếu dòng <!-- out: … -->');
md = md.replace(/^<!-- out: .+? -->\n/, '');
for (const s of PLAN) {
  const code = s.prefix.replace('HKG_', '').replace(/_$/, '');
  const f = path.join(DIR, `w${wave}-bp-${code.toLowerCase()}.md`);
  const frag = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^\ufeff/, '').replace(/\r\n/g, '\n').replace(/^## Sheet [^\n]*\n+/, '') : '_(chưa có đoạn blueprint)_\n\n### Cây\n{{TREE}}\n\n### Ma trận kỹ thuật\n{{TECH}}\n';
  const n = String(ALL.filter((x) => x.sheet === s).length);
  md = md.split(`{{SHEET_${code}}}`).join(frag.split('{{TREE}}').join(tree(s)).split('{{TECH}}').join(techMatrix(s)).split('{{N}}').join(n)).split(`{{N_${code}}}`).join(n);
}
md = md.replace('{{QUESTIONS}}', questions).replace('{{REUSED}}', reused || '| — | | |').replace('{{TONG}}', tong);
if (/\{\{/.test(md)) throw new Error('còn placeholder: ' + md.match(/\{\{[^}]+\}\}/g));
fs.writeFileSync(path.join(DIR, '..', outName), md, 'utf8');
console.log('OK', outName, ALL.length, 'lá');
