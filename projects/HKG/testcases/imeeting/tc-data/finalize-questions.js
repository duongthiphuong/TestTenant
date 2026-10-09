/**
 * Chốt mã câu hỏi của một wave (agent con dùng mã tạm `Q-NEW-<MÃ>-n`) và đồng bộ `pending/README.md` (K-03, R-29).
 *   node finalize-questions.js renumber <wave> <số bắt đầu> <mã sheet...>   — đổi Q-NEW → Q-HKG liên tục, ghi w<wave>-questions.json
 *   node finalize-questions.js pending  <wave> <mã sheet...>                — thêm câu mới vào pending, nối ID case vào «Điền vào» câu cũ
 * Mã không dùng lại, không nhảy số: số bắt đầu phải = số lớn nhất đang có (pending + decisions + mọi w*-questions.json) + 1.
 * Chạy renumber lần nữa trong cùng wave (câu mới sinh sau review) → chỉ đánh mã cho mã tạm chưa có trong w<wave>-questions.json, nối tiếp.
 * Câu có trường `rut` (spec / decisions đã trả lời) giữ trong json để truy vết, không ghi vào pending.
 */
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const PENDING = path.join(DIR, '..', '..', '..', 'pending', 'README.md');
const DECISIONS = path.join(DIR, '..', '..', '..', 'decisions.md');
const [cmd, wave, ...rest] = process.argv.slice(2);
const read = (f) => fs.readFileSync(f, 'utf8').replace(/^\ufeff/, '');
const write = (f, s) => fs.writeFileSync(f, s, 'utf8');
const sheetFiles = (code) => [`w${wave}-plan-${code}.js`, `${code}.js`, `${code}-a.js`, `${code}-b.js`, `${code}-c.js`, `${code}-chung.js`, `w${wave}-bp-${code}.md`]
  .map((f) => path.join(DIR, f)).filter((f) => fs.existsSync(f));
const QFILE = path.join(DIR, `w${wave}-questions.json`);

if (cmd === 'renumber') {
  const start = Number(rest[0]);
  const codes = rest.slice(1);
  const existing = fs.existsSync(QFILE) ? JSON.parse(read(QFILE)) : [];
  const maxUsed = Math.max(...(read(PENDING) + read(DECISIONS) + fs.readdirSync(DIR).filter((f) => /^w\d+-questions\.json$/.test(f)).map((f) => read(path.join(DIR, f))).join(''))
    .match(/Q-HKG-(\d+)/g).map((q) => Number(q.slice(6))));
  if (start !== maxUsed + 1) throw new Error(`số bắt đầu ${start} ≠ lớn nhất đang dùng ${maxUsed} + 1`);
  let n = start;
  const out = [...existing];
  const map = Object.fromEntries(existing.map((q) => [q.tam, q.code]));
  for (const code of codes) {
    const qf = path.join(DIR, `w${wave}-q-${code}.json`);
    const qs = fs.existsSync(qf) ? JSON.parse(read(qf)) : [];
    for (const q of qs) {
      if (!/^Q-NEW-/.test(q.code) || map[q.code]) continue;
      map[q.code] = 'Q-HKG-' + n; out.push({ ...q, code: 'Q-HKG-' + n, tam: q.code, sheet: code }); n++;
    }
  }
  for (const code of codes) {
    for (const f of sheetFiles(code)) {
      const s = read(f);
      const r = s.replace(/Q-NEW-[A-Z]+-\d+(?!\d)/g, (m) => { if (!map[m]) throw new Error(`${path.basename(f)}: ${m} không có trong w${wave}-q-*.json`); return map[m]; });
      if (r !== s) write(f, r);
    }
  }
  write(QFILE, JSON.stringify(out, null, 1));
  const moi = out.slice(existing.length);
  console.log('OK', moi.length, 'câu mới:', moi.length ? moi[0].code + '…' + moi[moi.length - 1].code : '—', '· tổng', out.length);
} else if (cmd === 'pending') {
  const { MAP } = require(`./_w${wave}`);
  const qs = JSON.parse(read(QFILE));
  const refs = {};
  for (const [id, m] of Object.entries(MAP)) for (const q of new Set((m.ref + ' ' + m.leaf).match(/Q-HKG-\d+(?!\d)/g) || [])) (refs[q] = refs[q] || []).push(id);
  let s = read(PENDING).replace(/\r\n/g, '\n');
  const tag = `wave ${wave}:`;
  const ranges = [...s.matchAll(/^### Q-HKG-(\d+) … Q-HKG-(\d+) · /gm)].map((m) => ({ a: +m[1], b: +m[2], i: m.index }));
  // câu cũ: nối ID vào «Điền vào» (câu nằm dưới tiêu đề gộp «Q-HKG-a … Q-HKG-b» → thêm dòng «- **Q-HKG-n · wave x:** …» cuối khối)
  for (const [q, ids] of Object.entries(refs)) {
    if (qs.some((x) => x.code === q)) continue;
    const at = s.indexOf(`### ${q} ·`);
    if (at < 0) {
      const r = ranges.find((x) => +q.slice(6) >= x.a && +q.slice(6) <= x.b);
      if (!r) { console.warn('⚠ câu cũ không có trong pending (đã đóng?):', q, ids.length, 'TC'); continue; }
      const line = `- **${q} · ${tag}** ${ids.join(', ')}`;
      if (s.includes(`- **${q} · ${tag}**`)) continue;
      const nextSec = s.indexOf('\n### ', r.i + 5);
      const blockEnd = nextSec > 0 ? nextSec : s.length;
      const lastBullet = s.lastIndexOf('\n- ', blockEnd);
      const end = s.indexOf('\n', lastBullet + 1);
      s = s.slice(0, end) + '\n' + line + s.slice(end);
      ranges.forEach((x) => { if (x.i > end) x.i += line.length + 1; });
      continue;
    }
    const lineAt = s.indexOf('- **Điền vào:**', at);
    const nextSec = s.indexOf('\n### ', at + 5);
    if (lineAt < 0 || (nextSec > 0 && lineAt > nextSec)) { console.warn('⚠ thiếu dòng Điền vào:', q); continue; }
    const end = s.indexOf('\n', lineAt);
    const line = s.slice(lineAt, end);
    if (line.includes(tag)) continue;
    s = s.slice(0, end) + ` · ${tag} ${ids.join(', ')}` + s.slice(end);
    ranges.forEach((x) => { if (x.i > end) x.i += ` · ${tag} ${ids.join(', ')}`.length; });
  }
  // câu mới: chèn sau câu đánh số lớn nhất
  const rut = qs.filter((q) => q.rut);
  const blocks = qs.filter((q) => !q.rut && !s.includes(`### ${q.code} ·`)).map((q) => {
    const ids = refs[q.code] || [];
    const title = q.q.split(/[?:]/)[0].replace(/\s+/g, ' ').trim().slice(0, 90);
    return `### ${q.code} · ${title}\n- **Điền vào:** ${q.dien ? q.dien + ' · ' : ''}${tag} ${ids.join(', ') || '—'}\n- **Phát sinh:** blueprint wave ${wave} (sheet ${q.sheet}) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08\n- **Vấn đề:** ${q.q}\n- **Ảnh hưởng:** ${ids.length} TC wave ${wave} — ghi nhận, chưa chấm phần phụ thuộc câu này\n- **Cần ai:** ${q.owner || 'BA'}\n`;
  });
  if (blocks.length) {
    const nums = [...s.matchAll(/^### Q-HKG-(\d+) ·/gm)].map((m) => ({ n: Number(m[1]), i: m.index }));
    const last = nums.reduce((a, b) => (b.n > a.n ? b : a));
    const after = s.indexOf('\n### ', last.i + 5);
    const sep = s.lastIndexOf('\n---\n', after > 0 ? after : s.length);
    const insertAt = sep > last.i ? sep : (after > 0 ? after : s.length);
    s = s.slice(0, insertAt) + '\n' + blocks.join('\n') + s.slice(insertAt);
  }
  write(PENDING, s);
  for (const q of rut) if (refs[q.code]) console.warn('⚠ câu đã rút vẫn được case nhắc:', q.code, refs[q.code].join(', '));
  console.log('OK pending: thêm', blocks.length, 'câu mới; bỏ', rut.length, 'câu đã rút; câu cũ được nối ID:', Object.keys(refs).filter((q) => !qs.some((x) => x.code === q)).length);
} else {
  console.log('dùng: renumber <wave> <start> <codes...> | pending <wave> <codes...>');
  process.exit(2);
}
