/**
 * render.js — Dựng HTML cho từng loại văn bản và áp các mức suy giảm chất lượng.
 *
 * Văn bản hành chính Việt Nam theo Nghị định 30/2020/NĐ-CP dùng phông Times New Roman
 * cỡ 13-14, nên bản "in" mô phỏng đúng như vậy để sát thực tế.
 */

'use strict';

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Các font viết tay ĐÃ KIỂM CHỨNG có đủ glyph tiếng Việt (ữ ự ổ ố ẫ ậ ề ể ỡ ỹ ă â đ ê ô ơ ư).
// Ink Free, Rage Italic, Harlow Solid Italic bị loại vì thiếu glyph -> ký tự có dấu sẽ
// rơi về Times New Roman, tạo ra ảnh "viết tay" lẫn chữ in, làm hỏng dữ liệu test.
const HANDWRITING_FONTS = [
  'Segoe Script', 'Segoe Print', 'Lucida Handwriting', 'Brush Script MT',
  'Freestyle Script', 'Mistral', 'Pristina', 'Vladimir Script',
  'Viner Hand ITC', 'Kunstler Script', 'Juice ITC', 'Comic Sans MS', 'Gabriola'
];

const INK_COLORS = ['#1a2f6b', '#12225c', '#1b1b1b', '#26355e', '#0f1e4d'];

function baseCss(opts) {
  const fontFamily = opts.handwriting
    ? `"${opts.font}", cursive`
    : `"Times New Roman", "Cambria", serif`;
  const fontSize = opts.fontSize || (opts.handwriting ? 21 : 13.5);

  return `
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      width: 794px;
      min-height: 1123px;
      background: ${opts.paper || '#ffffff'};
      font-family: ${fontFamily};
      font-size: ${fontSize}px;
      line-height: ${opts.handwriting ? 1.9 : 1.45};
      color: ${opts.ink || '#000'};
      padding: ${opts.handwriting ? '54px 62px' : '48px 62px 40px'};
      position: relative;
    }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; }
    .hdr-l, .hdr-r { text-align: center; }
    .hdr-l { flex: 0 0 42%; }
    .hdr-r { flex: 1; }
    .org-top { text-transform: uppercase; font-size: ${fontSize - 0.5}px; }
    .org-sub { text-transform: uppercase; font-weight: bold; }
    .rule { border-bottom: 1.2px solid currentColor; width: 58%; margin: 3px auto 0; }
    .rule-wide { border-bottom: 1.2px solid currentColor; width: 34%; margin: 3px auto 0; }
    .docnum { margin-top: 9px; }
    .subject { font-style: italic; margin-top: 3px; }
    .place { font-style: italic; margin-top: 9px; }
    .title-block { text-align: center; margin: 26px 0 6px; }
    .title { font-weight: bold; font-size: ${fontSize + 2.5}px; text-transform: uppercase; letter-spacing: .3px; }
    .subtitle { font-style: italic; margin-top: 5px; }
    .republic { text-align: center; margin-bottom: 14px; }
    .republic .r1 { font-weight: bold; text-transform: uppercase; }
    .republic .r2 { font-weight: bold; }
    p { margin: 0 0 8px; text-align: justify; text-indent: ${opts.handwriting ? '0' : '28px'}; }
    .recipients p { text-indent: 0; }
    .preamble p { text-indent: 28px; font-style: italic; margin-bottom: 4px; }
    .authority { text-align: center; font-weight: bold; text-transform: uppercase; margin: 12px 0 10px; }
    .sec { margin-top: 10px; }
    .sec-h { font-weight: bold; margin-bottom: 4px; }
    .sec ul { margin: 0; padding-left: 30px; }
    .sec li { margin-bottom: 4px; text-align: justify; }
    .note { margin-top: 12px; font-style: italic; font-size: ${fontSize - 0.5}px; }
    .closing { margin-top: 10px; text-indent: 28px; text-align: justify; }
    .sign { margin-top: 26px; display: flex; justify-content: flex-end; }
    .sign-dual { margin-top: 26px; display: flex; justify-content: space-between; padding: 0 20px; }
    .sign-box { text-align: center; min-width: 210px; }
    .sign-role { font-weight: bold; text-transform: uppercase; white-space: pre-line; }
    .sign-gap { height: ${opts.handwriting ? 48 : 58}px; }
    .sign-name { font-weight: bold; }
    table { border-collapse: collapse; width: 100%; margin-top: 12px; font-size: ${fontSize - 1}px; }
    caption { caption-side: top; font-style: italic; text-align: left; margin-bottom: 5px; }
    th, td { border: 1px solid #000; padding: 4px 5px; text-align: left; vertical-align: top; }
    th { font-weight: bold; text-align: center; background: ${opts.tableHeadBg || 'transparent'}; }
    td.num, th.num { text-align: center; }
    .tbl-borderless th, .tbl-borderless td { border: none; border-bottom: 1px dotted #999; }
    .tbl-zebra tbody tr:nth-child(even) td { background: #f2f2f2; }
    .cols-2 { column-count: 2; column-gap: 26px; }
    .cols-3 { column-count: 3; column-gap: 18px; }
    .footer-note { position: absolute; bottom: 26px; left: 62px; right: 62px;
                   font-size: ${fontSize - 2.5}px; border-top: .6px solid #999; padding-top: 4px; }
  `;
}

function ruledPaper() {
  // giấy kẻ ngang kiểu vở học sinh, cho văn bản viết tay
  return `
    body::before {
      content: ''; position: absolute; inset: 0; pointer-events: none;
      background-image: repeating-linear-gradient(
        to bottom, transparent 0, transparent 38px, #b9cbe0 38px, #b9cbe0 39px);
      background-position: 0 62px;
      opacity: .85;
    }
    body > * { position: relative; }
  `;
}

function handwritingJitter(rng, strength) {
  // Chữ viết tay thật không thẳng hàng: mỗi dòng lệch góc và lệch dọc một chút.
  // Không có bước này, ảnh nhìn quá đều và OCR sẽ dễ hơn thực tế rất nhiều.
  const rules = [];
  for (let i = 1; i <= 80; i++) {
    const rot = ((rng() - 0.5) * 2 * strength).toFixed(3);
    const dy = ((rng() - 0.5) * 2 * strength * 2.2).toFixed(2);
    const dx = ((rng() - 0.5) * 2 * strength * 3).toFixed(2);
    rules.push(`p:nth-of-type(${i}), li:nth-of-type(${i}) { display:block; transform: rotate(${rot}deg) translate(${dx}px, ${dy}px); }`);
  }
  return rules.join('\n');
}

function degradeCss(d) {
  if (!d) return '';
  const filters = [];
  if (d.blur) filters.push(`blur(${d.blur}px)`);
  if (d.contrast != null) filters.push(`contrast(${d.contrast})`);
  if (d.brightness != null) filters.push(`brightness(${d.brightness})`);
  if (d.grayscale) filters.push(`grayscale(${d.grayscale})`);
  const f = filters.length ? `filter: ${filters.join(' ')};` : '';
  const rot = d.rotate ? `transform: rotate(${d.rotate}deg); transform-origin: center center;` : '';
  return `body { ${f} ${rot} }`;
}

function noiseOverlay(d) {
  if (!d || !d.noise) return '';
  // feTurbulence tạo hạt nhiễu giống ảnh chụp thiếu sáng / bản photocopy cũ
  return `
    <svg width="0" height="0" style="position:absolute">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="${d.noiseFreq || 0.85}" numOctaves="3" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    </svg>
    <div style="position:absolute;inset:0;pointer-events:none;opacity:${d.noise};
                filter:url(#grain);mix-blend-mode:multiply;background:#fff"></div>`;
}

function bleedThrough(d) {
  if (!d || !d.bleed) return '';
  // vết chữ hằn từ mặt sau tờ giấy — lỗi kinh điển của bản scan 2 mặt
  return `<div style="position:absolute;inset:48px 62px;pointer-events:none;opacity:${d.bleed};
           transform:scaleX(-1);font-family:'Times New Roman',serif;font-size:13px;line-height:1.45;color:#333">
           ${'Kính gửi các đơn vị trực thuộc về việc triển khai nhiệm vụ trọng tâm năm học. '.repeat(28)}</div>`;
}

// ---------------------------------------------------------------------------
// Dựng thân văn bản
// ---------------------------------------------------------------------------
function bodyHtml(doc, opts) {
  const H = [];
  const tblClass = opts.tableStyle === 'borderless' ? 'tbl-borderless'
                 : opts.tableStyle === 'zebra' ? 'tbl-zebra' : '';

  if (doc.republic) {
    H.push(`<div class="republic"><div class="r1">Cộng hoà xã hội chủ nghĩa Việt Nam</div>
            <div class="r2">Độc lập - Tự do - Hạnh phúc</div><div class="rule-wide"></div></div>`);
  }

  if (doc.org) {
    H.push(`<div class="hdr">
      <div class="hdr-l">
        <div class="org-top">${esc(doc.org.top)}</div>
        ${doc.org.sub ? `<div class="org-sub">${esc(doc.org.sub)}</div>` : ''}
        <div class="rule"></div>
        ${doc.docNumber ? `<div class="docnum">${esc(doc.docNumber)}</div>` : ''}
        ${doc.subject ? `<div class="subject">${esc(doc.subject)}</div>` : ''}
      </div>
      <div class="hdr-r">
        <div class="r1" style="font-weight:bold;text-transform:uppercase">Cộng hoà xã hội chủ nghĩa Việt Nam</div>
        <div style="font-weight:bold">Độc lập - Tự do - Hạnh phúc</div>
        <div class="rule-wide"></div>
        ${doc.place ? `<div class="place">${esc(doc.place)}</div>` : ''}
      </div>
    </div>`);
  } else if (doc.place && !doc.org) {
    H.push(`<div style="text-align:right;font-style:italic;margin-bottom:10px">${esc(doc.place)}</div>`);
  }

  if (doc.title || doc.subtitle) {
    H.push(`<div class="title-block">
      ${doc.title ? `<div class="title">${esc(doc.title)}</div>` : ''}
      ${doc.subtitle ? `<div class="subtitle">${esc(doc.subtitle)}</div>` : ''}
    </div>`);
  }

  if (doc.recipients) {
    H.push(`<div class="recipients">${doc.recipients.map(r => `<p>${esc(r)}</p>`).join('')}</div>`);
  }
  if (doc.preamble) {
    H.push(`<div class="preamble">${doc.preamble.map(p => `<p>${esc(p)};</p>`).join('')}</div>`);
  }
  if (doc.authority) H.push(`<div class="authority">${esc(doc.authority)}</div>`);

  const wrapOpen = opts.columns === 2 ? '<div class="cols-2">' : opts.columns === 3 ? '<div class="cols-3">' : '';
  const wrapClose = opts.columns ? '</div>' : '';
  H.push(wrapOpen);

  if (doc.paragraphs) doc.paragraphs.forEach(p => H.push(`<p>${esc(p)}</p>`));

  if (doc.sections) {
    doc.sections.forEach(s => {
      H.push(`<div class="sec"><div class="sec-h">${esc(s.heading)}</div><ul>${
        s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`);
    });
  }
  H.push(wrapClose);

  if (doc.table) {
    const t = doc.table;
    const headHtml = opts.multiTierHeader
      ? buildMultiTierHeader(t)
      : `<tr>${t.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr>`;
    H.push(`<table class="${tblClass}">
      ${t.caption ? `<caption>${esc(t.caption)}</caption>` : ''}
      <thead>${headHtml}</thead>
      <tbody>${t.rows.map(r => `<tr>${r.map((c, i) =>
        `<td class="${i === 0 || /^[\d,.\/]+$/.test(c) ? 'num' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`);
  }

  if (doc.closing) H.push(`<div class="closing">${esc(doc.closing)}</div>`);
  if (doc.note) H.push(`<div class="note">Ghi chú: ${esc(doc.note)}</div>`);

  if (doc.signer) {
    H.push(`<div class="sign"><div class="sign-box">
      <div class="sign-role">${esc(doc.signer.role)}</div>
      <div class="sign-gap"></div>
      <div class="sign-name">${esc(doc.signer.name)}</div>
    </div></div>`);
  }
  if (doc.dualSign) {
    H.push(`<div class="sign-dual">
      <div class="sign-box"><div class="sign-role">${esc(doc.dualSign.left.role)}</div>
        <div class="sign-gap"></div><div class="sign-name">${esc(doc.dualSign.left.name)}</div></div>
      <div class="sign-box"><div class="sign-role">${esc(doc.dualSign.right.role)}</div>
        <div class="sign-gap"></div><div class="sign-name">${esc(doc.dualSign.right.name)}</div></div>
    </div>`);
  }
  return H.join('\n');
}

/** Header 2 tầng có ô gộp — điểm gãy kinh điển của thư viện bóc tách bảng. */
function buildMultiTierHeader(t) {
  const h = t.headers;
  const lead = Math.min(2, h.length);
  const rest = h.slice(lead);
  const mid = Math.ceil(rest.length / 2);
  const g1 = rest.slice(0, mid), g2 = rest.slice(mid);
  return `
    <tr>
      ${h.slice(0, lead).map(x => `<th rowspan="2">${esc(x)}</th>`).join('')}
      ${g1.length ? `<th colspan="${g1.length}">Nhóm chỉ tiêu A</th>` : ''}
      ${g2.length ? `<th colspan="${g2.length}">Nhóm chỉ tiêu B</th>` : ''}
    </tr>
    <tr>${[...g1, ...g2].map(x => `<th>${esc(x)}</th>`).join('')}</tr>`;
}

/**
 * Ghép trang HTML hoàn chỉnh.
 * opts: { handwriting, font, jitter, rngForJitter, columns, tableStyle, multiTierHeader,
 *         degrade:{blur,contrast,brightness,rotate,noise,bleed}, paper, ink, fontSize }
 */
function buildHtml(doc, opts) {
  opts = opts || {};
  let extra = '';
  if (opts.handwriting) {
    extra += ruledPaper();
    if (opts.jitter && opts.rngForJitter) extra += handwritingJitter(opts.rngForJitter, opts.jitter);
  }
  extra += degradeCss(opts.degrade);

  return `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<style>${baseCss(opts)}\n${extra}</style></head>
<body>
${noiseOverlay(opts.degrade)}
${bleedThrough(opts.degrade)}
${bodyHtml(doc, opts)}
</body></html>`;
}

module.exports = { buildHtml, HANDWRITING_FONTS, INK_COLORS };
