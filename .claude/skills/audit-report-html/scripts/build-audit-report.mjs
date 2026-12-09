#!/usr/bin/env node
/**
 * Build Interactive Audit HTML Report from unified audit-data.json
 * Usage:
 *   node .claude/skills/audit-report-html/scripts/build-audit-report.mjs --input audit-data.json --out index.html
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const inputPath = arg('--input');
const outPath = resolve(arg('--out', './index.html'));
if (!inputPath) {
  console.error('Missing --input <path/to/audit-data.json>');
  process.exit(1);
}

const data = JSON.parse(readFileSync(resolve(inputPath), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function redact(s) {
  return String(s ?? '')
    .replace(/Bearer\s+[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/g, 'Bearer [REDACTED]')
    .replace(/eyJ[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{10,}/g, '[JWT_REDACTED]');
}

const findings = (data.findings ?? []).map((f) => ({
  ...f,
  title: redact(f.title),
  actual: redact(f.actual),
  expected: redact(f.expected),
  suggestion: redact(f.suggestion),
}));

const counts = { 'Nghiêm trọng': 0, Cao: 0, 'Trung bình': 0, Thấp: 0, 'Thông tin': 0 };
const byCat = {};
const byMod = {};
for (const f of findings) {
  if (counts[f.severity] !== undefined) counts[f.severity]++;
  byCat[f.category] = (byCat[f.category] || 0) + 1;
  byMod[f.module] = (byMod[f.module] || 0) + 1;
}

const rawScore =
  100 - 10 * counts['Nghiêm trọng'] - 4 * counts.Cao - 1 * counts['Trung bình'] - 0.25 * counts['Thấp'];
const score = Math.max(0, Math.round(rawScore));
const hasBlocker =
  counts['Nghiêm trọng'] > 0 ||
  findings.some((f) => f.severity === 'Cao' && /Phân quyền|Bảo mật/i.test(f.category));
const verdict = hasBlocker
  ? 'Chưa đạt – còn lỗi Nghiêm trọng hoặc lỗi Cao về phân quyền/bảo mật'
  : counts.Cao > 0
    ? 'Đạt có điều kiện – cần sửa lỗi Cao trước khi phát hành'
    : 'Đạt – sẵn sàng xem xét phát hành';

const sevColor = {
  'Nghiêm trọng': '#7f1d1d',
  Cao: '#dc2626',
  'Trung bình': '#f59e0b',
  Thấp: '#3b82f6',
  'Thông tin': '#64748b',
};

const cats = Object.keys(byCat).sort();
const mods = Object.keys(byMod).sort();

const rowsHtml = findings
  .map((f) => {
    const evHtml = (f.evidence ?? [])
      .map((e) =>
        e.type === 'img'
          ? `<a href="${esc(e.path)}" target="_blank"><img loading="lazy" src="${esc(e.thumb || e.path)}" alt="${esc(e.label || f.id)}"></a>`
          : `<a class="txt" href="${esc(e.path)}" target="_blank">📄 ${esc(e.label || e.path)}</a>`,
      )
      .join('');
    const stepsHtml = (f.steps ?? []).map((st) => `<li>${esc(st)}</li>`).join('');
    return `<tr data-sev="${esc(f.severity)}" data-cat="${esc(f.category)}" data-mod="${esc(f.module)}" data-known="${f.known ? '1' : '0'}">
<td><b>${esc(f.id)}</b><div class="src">${(f.sources ?? []).map(esc).join('<br>')}</div></td>
<td><div class="bt2">${esc(f.title)}</div>
<div class="meta"><span class="sev" style="background:${sevColor[f.severity] || '#64748b'}">${esc(f.severity)}</span> <span class="cat">${esc(f.category)}</span> <span class="mod">${esc(f.module)}</span>${f.known ? ' <span class="known">Lỗi đã biết</span>' : ''}</div>
<div class="meta">URL: <code>${esc(f.url)}</code></div><div class="meta">Viewport/vai trò: ${esc(f.viewport)}</div>
<details><summary>Các bước · Kỳ vọng / Thực tế</summary>
<p><b>Các bước:</b></p><ol>${stepsHtml}</ol>
<p><b>Kỳ vọng:</b> ${esc(f.expected)}</p><p><b>Thực tế:</b> ${esc(f.actual)}</p></details></td>
<td class="ev">${evHtml || '<span class="muted">—</span>'}</td>
<td class="sg">${esc(f.suggestion)}</td></tr>`;
  })
  .join('\n');

const secHtml = (data.securityChecklist ?? [])
  .map(
    (s) =>
      `<tr><td>${esc(s.item)}</td><td><span class="pill ${esc(s.status)}">${s.status === 'pass' ? 'Đạt' : s.status === 'warn' ? 'Cảnh báo' : 'Không đạt'}</span></td><td class="muted">${esc(s.note)}</td></tr>`,
  )
  .join('');

const cleanupHtml = (data.testDataCleanup ?? [])
  .map(
    (d) => `<tr><td>${esc(d.type)}</td><td>${esc(d.name)}</td><td><code>${esc(d.id)}</code></td><td>${esc(d.note)}</td></tr>`,
  )
  .join('');

const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Báo cáo Audit QA – ${esc(data.meta?.product)} – ${esc(data.meta?.date)}</title>
<style>
:root{--p:#1d4ed8;--bg:#f4f6fb;--card:#fff;--tx:#1f2937;--mu:#64748b}
*{box-sizing:border-box} body{margin:0;font-family:'Segoe UI',Roboto,Arial,sans-serif;background:var(--bg);color:var(--tx);font-size:14px;line-height:1.5}
header{background:linear-gradient(135deg,#1e3a8a,#2563eb);color:#fff;padding:24px 36px} header h1{margin:0 0 6px;font-size:24px} header p{margin:2px 0;opacity:.92}
main{max-width:1320px;margin:0 auto;padding:20px} section{background:var(--card);border-radius:12px;padding:20px 24px;margin-bottom:20px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
h2{margin:0 0 12px;color:var(--p);font-size:19px} .kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
.kpi{background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:12px;text-align:center} .kpi b{display:block;font-size:24px} .kpi span{color:var(--mu);font-size:12px}
.scorebox{margin-top:16px;display:flex;gap:24px;align-items:center;border-top:1px solid #eee;padding-top:12px} .score{font-size:42px;font-weight:800;color:${hasBlocker ? '#b91c1c' : '#059669'}}
.verdict{padding:6px 12px;border-radius:8px;font-weight:600;background:${hasBlocker ? '#fee2e2;color:#991b1b' : '#d1fae5;color:#065f46'}}
.alert{border-left:6px solid #dc2626;background:#fff7f7} .alert h2{color:#b91c1c}
table{border-collapse:collapse;width:100%} th,td{border-bottom:1px solid #eee;padding:8px 10px;text-align:left;vertical-align:top} th{background:#f8fafc;font-size:13px}
.ev img{width:110px;height:80px;object-fit:cover;border:1px solid #ddd;border-radius:6px;margin:0 4px 4px 0} .ev a.txt{display:block;font-size:12px}
.bt2{font-weight:600} .meta{margin:4px 0;font-size:12.5px;color:var(--mu)} .src{font-size:11px;color:var(--mu)}
.sev{color:#fff;padding:2px 8px;border-radius:10px;font-size:12px;font-weight:600} .cat,.mod,.known{padding:1px 8px;border-radius:10px;font-size:12px}
.cat{border:1px solid #cbd5e1} .mod{background:#eef2ff;color:#3730a3} .known{background:#fef3c7;color:#92400e}
.filters{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:8px 0 12px} .filters select,.filters input[type=search]{padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px}
.pill{padding:2px 10px;border-radius:10px;font-size:12px;font-weight:600} .pill.pass{background:#d1fae5;color:#065f46} .pill.warn{background:#fef3c7;color:#92400e} .pill.fail{background:#fee2e2;color:#991b1b}
.muted{color:var(--mu)} code{background:#f1f5f9;padding:0 4px;border-radius:4px;font-size:12.5px}
</style></head><body>
<header><h1>Báo cáo Audit QA – ${esc(data.meta?.product)}</h1>
<p>Sản phẩm: <b>${esc(data.meta?.url)}</b>${data.meta?.backendUrl ? ` · Backend/SSO: <b>${esc(data.meta.backendUrl)}</b>` : ''}</p>
<p>Ngày: ${esc(data.meta?.date)} · Thực hiện: ${esc(data.meta?.auditor)}</p></header>
<main>
<section><h2>Dashboard</h2>
<div class="kpis">
<div class="kpi"><b>${findings.length}</b><span>Tổng lỗi</span></div>
<div class="kpi"><b style="color:#7f1d1d">${counts['Nghiêm trọng']}</b><span>Nghiêm trọng</span></div>
<div class="kpi"><b style="color:#dc2626">${counts.Cao}</b><span>Cao</span></div>
<div class="kpi"><b style="color:#f59e0b">${counts['Trung bình']}</b><span>Trung bình</span></div>
<div class="kpi"><b style="color:#3b82f6">${counts.Thấp}</b><span>Thấp</span></div>
<div class="kpi"><b style="color:#64748b">${counts['Thông tin']}</b><span>Thông tin</span></div>
</div>
<div class="scorebox"><div><div class="muted">Điểm chất lượng</div><div class="score">${score}/100</div></div><div><span class="verdict">${esc(verdict)}</span></div></div>
</section>
${(data.warnings ?? []).length ? `<section class="alert"><h2>⚠ Cảnh báo quan trọng</h2><ul>${data.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></section>` : ''}
<section><h2>Danh sách lỗi (${findings.length})</h2>
<div class="filters">
<label>Mức độ <select id="fs"><option value="">Tất cả</option>${Object.keys(counts).map((s) => `<option>${s}</option>`).join('')}</select></label>
<label>Hạng mục <select id="fc"><option value="">Tất cả</option>${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
<label>Module <select id="fm"><option value="">Tất cả</option>${mods.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label>
<input id="fq" type="search" placeholder="Tìm theo từ khóa / mã lỗi…"><span id="fcount" class="muted"></span>
</div>
<table id="bt"><thead><tr><th style="width:90px">Mã</th><th>Lỗi</th><th style="width:240px">Dẫn chứng</th><th style="width:250px">Đề xuất sửa</th></tr></thead><tbody>${rowsHtml}</tbody></table>
</section>
${secHtml ? `<section><h2>Bảng kiểm bảo mật</h2><table><tr><th>Hạng mục</th><th>Kết quả</th><th>Ghi chú</th></tr>${secHtml}</table></section>` : ''}
${(data.notTested ?? []).length ? `<section><h2>Chưa kiểm thử được</h2><ul>${data.notTested.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>` : ''}
${cleanupHtml ? `<section><h2>Dữ liệu test đã tạo – cần dọn</h2><table><tr><th>Loại</th><th>Tên</th><th>ID</th><th>Ghi chú</th></tr>${cleanupHtml}</table></section>` : ''}
</main>
<script>
(function(){var fs=document.getElementById('fs'),fc=document.getElementById('fc'),fm=document.getElementById('fm'),fq=document.getElementById('fq'),cnt=document.getElementById('fcount');
var rows=[].slice.call(document.querySelectorAll('#bt tbody tr'));
function ap(){var n=0,q=fq.value.toLowerCase();rows.forEach(function(r){var ok=(!fs.value||r.dataset.sev==fs.value)&&(!fc.value||r.dataset.cat==fc.value)&&(!fm.value||r.dataset.mod==fm.value)&&(!q||r.textContent.toLowerCase().indexOf(q)>=0);r.style.display=ok?'':'none';if(ok)n++;});cnt.textContent='Hiển thị '+n+'/'+rows.length+' lỗi';}
[fs,fc,fm].forEach(function(e){e.addEventListener('change',ap)});fq.addEventListener('input',ap);ap();})();
</script></body></html>`;

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, html, 'utf8');
console.log(`Built audit report: ${outPath} (${findings.length} findings, score ${score}/100)`);
