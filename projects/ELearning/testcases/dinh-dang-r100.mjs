/**
 * R-100 — định dạng tài liệu Test Case trên Excel.
 * Chỉ đổi trình bày: bullet khi một bước expected có nhiều ý nối bằng «;»,
 * bỏ khoảng trắng thừa ngoài «...» (giữ khoảng trắng thăm dò trim),
 * in đậm rich-text các nhãn «...» khi ghi ô.
 */

const FIELDS = ['caseName', 'prerequisites', 'testData', 'steps', 'expectedResult'];

export function donKhoangTrang(text) {
  return String(text ?? '').split(/(«[^»]*»)/).map((part, i) => {
    if (i % 2 === 1) return part;
    return part.split('\n').map((line) => {
      const m = line.match(/^([ \t]*)(-\s+)(.*)$/);
      if (m) return `${m[1]}${m[2]}${m[3].replace(/[ \t]{2,}/g, ' ')}`;
      const n = line.match(/^(\d+\.\s+)(.*)$/);
      if (n) return `${n[1]}${n[2].replace(/[ \t]{2,}/g, ' ')}`;
      return line.replace(/[ \t]{2,}/g, ' ');
    }).join('\n');
  }).join('');
}

function tachChamPhayNgoaiNgoac(body) {
  const parts = [];
  let cur = '';
  let depth = 0;
  for (const ch of body) {
    if (ch === '«') depth++;
    else if (ch === '»' && depth) depth--;
    if (ch === ';' && depth === 0) {
      const t = cur.trim();
      if (t) parts.push(t);
      cur = '';
    } else cur += ch;
  }
  const last = cur.trim();
  if (last) parts.push(last);
  return parts;
}

export function tachBulletExpected(exp) {
  const lines = String(exp ?? '').split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/^(\d+)\.\s+(.*)$/);
    if (!m) {
      out.push(line);
      continue;
    }
    const next = lines[i + 1] || '';
    if (/^\s+-\s+\S/.test(next)) {
      out.push(line);
      continue;
    }
    const parts = tachChamPhayNgoaiNgoac(m[2]);
    if (parts.length < 2) {
      out.push(`${m[1]}. ${m[2]}`);
      continue;
    }
    out.push(`${m[1]}. ${parts[0]}`);
    for (const p of parts.slice(1)) out.push(`   - ${p}`);
  }
  return out.join('\n');
}

export function chuanHoaCase(c) {
  const kq = { ...c };
  for (const k of FIELDS) {
    if (kq[k] == null) continue;
    kq[k] = donKhoangTrang(kq[k]);
  }
  if (kq.expectedResult != null) kq.expectedResult = tachBulletExpected(kq.expectedResult);
  return kq;
}

export function chuanHoaDanhSach(cases) {
  return cases.map(chuanHoaCase);
}

export function oRichText(text) {
  const s = String(text ?? '');
  if (!s.includes('«')) return s;
  const richText = [];
  const re = /«[^»]*»/g;
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    if (m.index > last) richText.push({ text: s.slice(last, m.index) });
    richText.push({ text: m[0], font: { bold: true, name: 'Calibri', size: 11 } });
    last = m.index + m[0].length;
  }
  if (last < s.length) richText.push({ text: s.slice(last) });
  return richText.length ? { richText } : s;
}

export function chuO(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (v.richText) return v.richText.map((t) => t.text).join('');
  if (v.text) return String(v.text);
  if (v.result != null) return String(v.result);
  return '';
}

export function nghiaGiuNguyen(truoc, sau) {
  const chuan = (s) => donKhoangTrang(s)
    .replace(/\n\s*-\s+/g, '; ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
  return chuan(truoc) === chuan(sau);
}
