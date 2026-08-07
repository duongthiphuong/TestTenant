/**
 * verify.js — Chấm kết quả bóc tách của hệ thống so với ground truth.
 *
 * Cách dùng:
 *   1. Tải các file trong out/ lên hệ thống, chờ xử lý xong.
 *   2. Lưu văn bản hệ thống bóc tách được vào  extracted/<ID>.txt   (vd extracted/IMG-01.txt)
 *   3. node verify.js                → chấm toàn bộ, in báo cáo
 *      node verify.js --md=bao-cao.md → xuất thêm báo cáo Markdown
 *      node verify.js --only=HWR      → chỉ chấm một nhóm
 *
 * Chỉ số:
 *   CER  — tỉ lệ lỗi ký tự (Levenshtein / độ dài gốc). Thấp là tốt.
 *   WER  — tỉ lệ lỗi từ.
 *   CER không dấu — CER sau khi bỏ dấu tiếng Việt ở CẢ HAI phía.
 *   Mất dấu = CER - CER không dấu. Nếu số này lớn nghĩa là máy đọc đúng chữ cái
 *            nhưng đánh rơi dấu tiếng Việt — lỗi rất hay gặp và rất dễ bỏ sót.
 *   Sự kiện then chốt — tỉ lệ các chuỗi bắt buộc (số hiệu, số tiền, ngày, tên người ký)
 *            xuất hiện NGUYÊN VẸN. Đây là chỉ số dễ giải thích nhất khi log bug.
 *   Ô bảng — tỉ lệ giá trị ô của bảng tìm thấy được trong kết quả bóc tách.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'out');
const EXTRACTED = path.join(__dirname, 'extracted');

// Ngưỡng đánh giá, tách riêng cho chữ viết tay vì bài toán khó hơn hẳn.
const THRESHOLDS = {
  default: { xuatSac: 0.01, dat: 0.05, tamDuoc: 0.15 },
  HWR:     { xuatSac: 0.05, dat: 0.15, tamDuoc: 0.30 }
};

// ---------------------------------------------------------------------------
// Chuẩn hoá
// ---------------------------------------------------------------------------
/**
 * Chuẩn hoá NFC là BẮT BUỘC. Tiếng Việt có thể biểu diễn "ế" bằng 1 code point
 * (U+1EBF) hoặc 3 code point tổ hợp (e + U+0302 + U+0301). Hai chuỗi nhìn giống hệt
 * nhau trên màn hình nhưng khác nhau hoàn toàn khi so sánh byte. Bỏ qua bước này
 * sẽ cho ra CER gần 100% dù hệ thống bóc tách hoàn toàn đúng.
 */
function normalize(s, opts) {
  opts = opts || {};
  let t = String(s).normalize('NFC');
  t = t.replace(/[­​-‍﻿]/g, '');   // ký tự vô hình
  t = t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  t = t.replace(/[–—]/g, '-');
  t = t.replace(/\s+/g, ' ').trim();
  if (opts.lower) t = t.toLowerCase();
  if (opts.stripPunct) t = t.replace(/[.,;:!?()\[\]{}"'\/\\|_*#-]/g, ' ').replace(/\s+/g, ' ').trim();
  return t;
}

function stripDiacritics(s) {
  return s.normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

// ---------------------------------------------------------------------------
// Levenshtein hai hàng (tiết kiệm bộ nhớ)
// ---------------------------------------------------------------------------
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = new Array(b.length + 1);
  let cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    const ca = a[i - 1];
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[b.length];
}

const rate = (dist, refLen) => (refLen === 0 ? (dist === 0 ? 0 : 1) : dist / refLen);

function wer(refText, hypText) {
  const r = refText.split(' ').filter(Boolean);
  const h = hypText.split(' ').filter(Boolean);
  return rate(levenshtein(r, h), r.length);
}

// ---------------------------------------------------------------------------
// Chấm một văn bản
// ---------------------------------------------------------------------------
function scoreDoc(meta, hypRaw) {
  const gt = meta.groundTruth;
  const ref = normalize(gt.plainText);
  const hyp = normalize(hypRaw);

  const cer = rate(levenshtein(ref, hyp), ref.length);
  const werV = wer(ref, hyp);

  const refND = stripDiacritics(ref);
  const hypND = stripDiacritics(hyp);
  const cerND = rate(levenshtein(refND, hypND), refND.length);

  // Sự kiện then chốt: so trên bản đã bỏ dấu + thường hoá để không phạt hai lần
  // (mất dấu đã được đo riêng ở chỉ số trên).
  const hypLoose = stripDiacritics(hyp).toLowerCase();
  const facts = gt.keyFacts.map(f => {
    const needle = stripDiacritics(normalize(f.value)).toLowerCase();
    return { label: f.label, value: f.value, found: hypLoose.includes(needle) };
  });
  const factsFound = facts.filter(f => f.found).length;

  // Ô bảng: đếm giá trị ô tìm thấy được (bỏ qua ô rỗng và ô quá ngắn dễ trùng ngẫu nhiên)
  let cells = null;
  if (gt.table) {
    const all = [...gt.table.headers, ...gt.table.rows.flat()]
      .map(c => String(c).trim()).filter(c => c.length >= 2);
    const found = all.filter(c => hypLoose.includes(stripDiacritics(normalize(c)).toLowerCase()));
    cells = { total: all.length, found: found.length, ratio: all.length ? found.length / all.length : 0,
              missing: all.filter(c => !hypLoose.includes(stripDiacritics(normalize(c)).toLowerCase())).slice(0, 12) };
  }

  const th = THRESHOLDS[meta.category] || THRESHOLDS.default;
  const verdict = cer <= th.xuatSac ? 'XUẤT SẮC'
                : cer <= th.dat ? 'ĐẠT'
                : cer <= th.tamDuoc ? 'TẠM ĐƯỢC'
                : 'KHÔNG ĐẠT';

  return {
    id: meta.id, category: meta.category, docType: meta.docType, difficulty: meta.difficulty,
    refChars: ref.length, hypChars: hyp.length,
    cer, wer: werV, cerNoDiacritics: cerND,
    diacriticLoss: Math.max(0, cer - cerND),
    keyFacts: { total: facts.length, found: factsFound,
                ratio: facts.length ? factsFound / facts.length : 1,
                missing: facts.filter(f => !f.found).map(f => `${f.label}: ${f.value}`) },
    cells, verdict, threshold: th
  };
}

// ---------------------------------------------------------------------------
// Đọc dữ liệu
// ---------------------------------------------------------------------------
function loadAllMeta(only) {
  const manifestPath = path.join(OUT, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    console.error(`Chưa có ${manifestPath}. Chạy "node generate.js" trước.`);
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const metas = [];
  for (const cat of manifest.categories) {
    if (only && cat.code !== only) continue;
    for (const d of cat.docs) {
      metas.push(JSON.parse(fs.readFileSync(path.join(OUT, d.groundTruthFile), 'utf8')));
    }
  }
  return metas;
}

function findExtracted(id) {
  for (const ext of ['.txt', '.md', '.json']) {
    const p = path.join(EXTRACTED, id + ext);
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf8');
      if (ext === '.json') {
        try {
          const j = JSON.parse(raw);
          return j.text || j.content || j.extractedText || JSON.stringify(j);
        } catch (_) { return raw; }
      }
      return raw;
    }
  }
  return null;
}

const pct = n => (n * 100).toFixed(2).replace('.', ',') + '%';

// ---------------------------------------------------------------------------
function main() {
  const onlyArg = process.argv.find(a => a.startsWith('--only='));
  const mdArg = process.argv.find(a => a.startsWith('--md='));
  const only = onlyArg ? onlyArg.split('=')[1] : null;

  if (!fs.existsSync(EXTRACTED)) {
    fs.mkdirSync(EXTRACTED, { recursive: true });
    console.log(`Đã tạo thư mục ${EXTRACTED}\n`);
  }

  const metas = loadAllMeta(only);
  const results = [];
  const missing = [];

  for (const meta of metas) {
    const hyp = findExtracted(meta.id);
    if (hyp == null) { missing.push(meta.id); continue; }
    results.push(scoreDoc(meta, hyp));
  }

  if (!results.length) {
    console.log('Chưa có file kết quả bóc tách nào trong thư mục extracted/.\n');
    console.log('Quy trình:');
    console.log('  1. Tải các file trong out/ lên hệ thống Lumina, chờ trạng thái Sẵn sàng.');
    console.log('  2. Lưu văn bản hệ thống bóc tách được thành extracted/<ID>.txt');
    console.log(`     Ví dụ: ${path.join(EXTRACTED, 'IMG-01.txt')}`);
    console.log('  3. Chạy lại: node verify.js\n');
    console.log(`Đang chờ ${metas.length} file: ${metas.slice(0, 6).map(m => m.id).join(', ')}${metas.length > 6 ? ', …' : ''}`);
    return;
  }

  // ---- bảng chi tiết ----
  console.log('\nKẾT QUẢ CHI TIẾT');
  console.log('ID        Loại VB       Độ khó    CER      WER    Mất dấu  Sự kiện  Ô bảng   Đánh giá');
  console.log('─'.repeat(96));
  for (const r of results) {
    console.log(
      r.id.padEnd(9),
      r.docType.padEnd(13),
      ('d' + r.difficulty).padEnd(9),
      pct(r.cer).padStart(7),
      pct(r.wer).padStart(7),
      pct(r.diacriticLoss).padStart(8),
      `${r.keyFacts.found}/${r.keyFacts.total}`.padStart(8),
      (r.cells ? `${r.cells.found}/${r.cells.total}` : '—').padStart(8),
      '  ' + r.verdict
    );
  }

  // ---- tổng hợp theo nhóm ----
  const byCat = {};
  results.forEach(r => { (byCat[r.category] = byCat[r.category] || []).push(r); });

  console.log('\n\nTỔNG HỢP THEO NHÓM');
  console.log('Nhóm   Số VB   CER TB   CER xấu nhất   Mất dấu TB   Sự kiện   Đạt trở lên');
  console.log('─'.repeat(78));
  for (const [cat, rs] of Object.entries(byCat)) {
    const avg = rs.reduce((s, r) => s + r.cer, 0) / rs.length;
    const worst = Math.max(...rs.map(r => r.cer));
    const dia = rs.reduce((s, r) => s + r.diacriticLoss, 0) / rs.length;
    const fact = rs.reduce((s, r) => s + r.keyFacts.ratio, 0) / rs.length;
    const ok = rs.filter(r => r.verdict === 'XUẤT SẮC' || r.verdict === 'ĐẠT').length;
    console.log(cat.padEnd(6), String(rs.length).padStart(5), pct(avg).padStart(9),
                pct(worst).padStart(14), pct(dia).padStart(13), pct(fact).padStart(9),
                `${ok}/${rs.length}`.padStart(12));
  }

  // ---- ngưỡng gãy ----
  console.log('\n\nNGƯỠNG GÃY (văn bản đầu tiên có CER vượt ngưỡng "tạm được")');
  console.log('─'.repeat(78));
  for (const [cat, rs] of Object.entries(byCat)) {
    const sorted = rs.slice().sort((a, b) => a.id.localeCompare(b.id));
    const overs = sorted.filter(r => r.cer > r.threshold.tamDuoc);
    if (!overs.length) {
      console.log(`${cat}: không gãy — toàn bộ ${rs.length} văn bản đều trong ngưỡng chấp nhận được.`);
      continue;
    }
    const first = overs[0];
    const idx = sorted.indexOf(first);
    const before = idx > 0 ? sorted[idx - 1].id : '(không có)';
    // Vượt ngưỡng lẻ tẻ khác hẳn với gãy hẳn từ một mốc trở đi — phải phân biệt,
    // nếu không sẽ kết luận sai về giới hạn thật của hệ thống.
    const tail = sorted.slice(idx);
    const tailOver = tail.filter(r => r.cer > r.threshold.tamDuoc).length;
    const lienTuc = tailOver === tail.length;
    console.log(
      `${cat}: vượt ngưỡng đầu tiên tại ${first.id} (d${first.difficulty}, CER ${pct(first.cer)}); ` +
      `ổn định đến ${before}. Tổng ${overs.length}/${rs.length} văn bản vượt ngưỡng` +
      (lienTuc
        ? ` — liên tục từ ${first.id} trở đi, đây là ngưỡng gãy thật sự.`
        : ` — rải rác (${overs.map(r => r.id).join(', ')}), chưa phải ngưỡng gãy rõ ràng; xem lại từng ca.`)
    );
  }

  // ---- cảnh báo mất dấu ----
  const diaBad = results.filter(r => r.diacriticLoss > 0.03);
  if (diaBad.length) {
    console.log(`\n\nCẢNH BÁO MẤT DẤU TIẾNG VIỆT (${diaBad.length} văn bản)`);
    console.log('Máy đọc đúng chữ cái nhưng đánh rơi dấu. Log bug riêng, đừng gộp vào lỗi OCR chung.');
    diaBad.slice(0, 10).forEach(r =>
      console.log(`  ${r.id}: CER ${pct(r.cer)} nhưng bỏ dấu chỉ còn ${pct(r.cerNoDiacritics)} → mất dấu ${pct(r.diacriticLoss)}`));
  }

  if (missing.length) {
    console.log(`\n\nCHƯA CÓ KẾT QUẢ: ${missing.length} văn bản (${missing.slice(0, 10).join(', ')}${missing.length > 10 ? ', …' : ''})`);
  }

  // ---- xuất Markdown ----
  if (mdArg) {
    const file = mdArg.split('=')[1];
    const L = [];
    L.push('# Báo cáo kiểm thử bóc tách văn bản — Lumina', '');
    L.push(`Thời điểm: ${new Date().toLocaleString('vi-VN')}  `);
    L.push(`Số văn bản đã chấm: ${results.length}/${metas.length}`, '');
    L.push('## Tổng hợp theo nhóm', '');
    L.push('| Nhóm | Số VB | CER TB | CER xấu nhất | Mất dấu TB | Sự kiện then chốt | Đạt trở lên |');
    L.push('|---|---|---|---|---|---|---|');
    for (const [cat, rs] of Object.entries(byCat)) {
      const avg = rs.reduce((s, r) => s + r.cer, 0) / rs.length;
      const worst = Math.max(...rs.map(r => r.cer));
      const dia = rs.reduce((s, r) => s + r.diacriticLoss, 0) / rs.length;
      const fact = rs.reduce((s, r) => s + r.keyFacts.ratio, 0) / rs.length;
      const ok = rs.filter(r => r.verdict === 'XUẤT SẮC' || r.verdict === 'ĐẠT').length;
      L.push(`| ${cat} | ${rs.length} | ${pct(avg)} | ${pct(worst)} | ${pct(dia)} | ${pct(fact)} | ${ok}/${rs.length} |`);
    }
    L.push('', '## Chi tiết', '');
    L.push('| ID | Loại VB | Độ khó | CER | WER | Mất dấu | Sự kiện | Ô bảng | Đánh giá |');
    L.push('|---|---|---|---|---|---|---|---|---|');
    results.forEach(r => L.push(
      `| ${r.id} | ${r.docType} | d${r.difficulty} | ${pct(r.cer)} | ${pct(r.wer)} | ${pct(r.diacriticLoss)} | ` +
      `${r.keyFacts.found}/${r.keyFacts.total} | ${r.cells ? `${r.cells.found}/${r.cells.total}` : '—'} | ${r.verdict} |`));
    const failed = results.filter(r => r.verdict === 'KHÔNG ĐẠT');
    if (failed.length) {
      L.push('', '## Văn bản không đạt — chi tiết để log bug', '');
      failed.forEach(r => {
        L.push(`### ${r.id} (${r.docType}, độ khó d${r.difficulty})`, '');
        L.push(`- CER **${pct(r.cer)}**, WER ${pct(r.wer)}, mất dấu ${pct(r.diacriticLoss)}`);
        if (r.keyFacts.missing.length) L.push(`- Sự kiện then chốt bị sai/thiếu: ${r.keyFacts.missing.join('; ')}`);
        if (r.cells && r.cells.missing.length) L.push(`- Ô bảng không tìm thấy: ${r.cells.missing.join(' | ')}`);
        L.push('');
      });
    }
    fs.writeFileSync(file, L.join('\n'), 'utf8');
    console.log(`\nĐã ghi báo cáo Markdown: ${file}`);
  }
  console.log('');
}

module.exports = { normalize, stripDiacritics, levenshtein, scoreDoc, wer };

if (require.main === module) main();
