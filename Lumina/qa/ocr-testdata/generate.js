/**
 * generate.js — Sinh 100 văn bản test (5 dạng × 20) kèm ground truth.
 *
 *   node generate.js            sinh toàn bộ
 *   node generate.js --only=04  chỉ sinh nhóm 04
 *
 * Mỗi nhóm được xếp độ khó TĂNG DẦN (STT 01 dễ nhất → STT 20 khó nhất). Cách xếp này
 * áp dụng kỹ thuật phân tích giá trị biên vào chất lượng ảnh: thay vì chỉ biết
 * "OCR đúng hay sai", ta tìm được NGƯỠNG mà hệ thống bắt đầu hỏng.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { buildDoc, makeRng } = require('./corpus');
const { buildHtml, HANDWRITING_FONTS, INK_COLORS } = require('./render');

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.join(__dirname, 'out');
const A4 = { width: 794, height: 1123 };
const PER_CATEGORY = 20;
const TARGET = (() => {
  const a = process.argv.find((x) => x.startsWith('--target='));
  const n = a ? Number(a.split('=')[1]) : 35;
  return Number.isFinite(n) && n > 0 ? n : 35;
})();

const lerp = (a, b, t) => a + (b - a) * t;
const round = (n, p = 2) => Math.round(n * 10 ** p) / 10 ** p;

// ---------------------------------------------------------------------------
// Đặc tả 5 nhóm. Mỗi hàm nhận i (0..19) và trả về cấu hình render cho văn bản thứ i.
// ---------------------------------------------------------------------------
const CATEGORIES = {
  '01-anh': {
    code: 'IMG',
    label: 'Văn bản dạng ảnh',
    desc: 'Ảnh chụp/scan trang văn bản, KHÔNG có lớp text — buộc hệ thống phải chạy OCR. '
        + 'Độ khó tăng theo độ phân giải giảm, nén JPEG mạnh dần và góc nghiêng lớn dần.',
    constraint: null,
    spec(i) {
      const t = Math.min(1, i / Math.max(TARGET - 1, 1));
      return {
        format: 'jpeg',
        ext: 'jpg',
        deviceScaleFactor: round(lerp(3.0, 1.15, t)),
        quality: Math.round(lerp(95, 42, t)),
        render: {
          degrade: {
            rotate: round((i % 2 ? 1 : -1) * lerp(0, 1.8, t)),
            grayscale: i % 3 === 0 ? 1 : 0
          },
          paper: i % 4 === 0 ? '#fbf9f3' : '#ffffff',
          tableStyle: i % 5 === 0 ? 'zebra' : ''
        },
        difficulty: Math.min(5, 1 + Math.floor(t * 5))
      };
    }
  },

  '02-bang': {
    code: 'TBL',
    label: 'Văn bản dạng bảng',
    desc: 'Văn bản có bảng biểu: lưới đơn giản, kẻ sọc, không viền, header 2 tầng có ô gộp. '
        + '5 bản đầu là PDF có lớp text (chuẩn đối chiếu), 15 bản sau là ảnh scan buộc OCR bảng.',
    constraint: 'table',
    spec(i) {
      const asPdf = i < 5;
      const t = Math.min(1, i / Math.max(TARGET - 1, 1));
      const styles = ['', 'zebra', 'borderless', '', 'zebra'];
      return {
        format: asPdf ? 'pdf' : 'png',
        ext: asPdf ? 'pdf' : 'png',
        deviceScaleFactor: asPdf ? 1 : round(lerp(3.0, 1.6, t)),
        render: {
          tableStyle: styles[i % styles.length],
          multiTierHeader: i % 3 === 1,
          degrade: asPdf ? null : {
            blur: round(lerp(0, 0.7, t), 2),
            contrast: round(lerp(1, 0.82, t), 2),
            rotate: round((i % 2 ? 1 : -1) * lerp(0, 0.9, t))
          }
        },
        difficulty: Math.min(5, 1 + Math.floor(t * 5))
      };
    }
  },

  '03-in': {
    code: 'PRT',
    label: 'Văn bản dạng in',
    desc: 'PDF sạch có lớp text thật, phông Times New Roman theo Nghị định 30/2020/NĐ-CP. '
        + 'Đây là chuẩn đối chiếu: nếu nhóm này không đạt gần 100% thì lỗi nằm ở bộ bóc tách '
        + 'chứ không phải ở OCR. Biến thể: 1 cột, 2 cột, 3 cột, cỡ chữ khác nhau.',
    constraint: null,
    spec(i) {
      const t = Math.min(1, i / Math.max(TARGET - 1, 1));
      const cols = i < 12 ? 0 : i < 17 ? 2 : 3;
      return {
        format: 'pdf',
        ext: 'pdf',
        deviceScaleFactor: 1,
        render: {
          columns: cols,
          fontSize: [13.5, 13, 12.5, 14][i % 4],
          tableStyle: i % 4 === 2 ? 'borderless' : ''
        },
        difficulty: cols ? 3 : 1
      };
    }
  },

  '04-mo': {
    code: 'BLR',
    label: 'Văn bản mờ',
    desc: 'Bản scan/photocopy chất lượng kém, suy giảm TĂNG DẦN theo thang: nhoè, tương phản thấp, '
        + 'nhiễu hạt, chữ hằn từ mặt sau, nghiêng. Mục đích là tìm NGƯỠNG GÃY của OCR — '
        + 'văn bản số mấy thì độ chính xác tụt dưới mức chấp nhận được.',
    constraint: null,
    spec(i) {
      const t = Math.min(1, i / Math.max(TARGET - 1, 1));
      return {
        format: 'jpeg',
        ext: 'jpg',
        deviceScaleFactor: round(lerp(2.6, 1.0, t)),
        quality: Math.round(lerp(88, 35, t)),
        render: {
          paper: '#f6f4ee',
          degrade: {
            blur: round(lerp(0.2, 3.6, t), 2),
            contrast: round(lerp(1.0, 0.34, t), 2),
            brightness: round(lerp(1.0, 1.22, t), 2),
            noise: round(lerp(0, 0.42, t), 2),
            noiseFreq: round(lerp(0.9, 0.55, t), 2),
            bleed: i >= 10 ? round(lerp(0, 0.22, (i - 10) / 9), 2) : 0,
            rotate: round((i % 2 ? 1 : -1) * lerp(0, 2.2, t)),
            grayscale: 1
          }
        },
        difficulty: Math.min(5, 1 + Math.floor(t * 5))
      };
    }
  },

  '05-viettay': {
    code: 'HWR',
    label: 'Văn bản viết tay',
    desc: 'Mô phỏng chữ viết tay trên giấy kẻ ngang, dùng 13 phông chữ viết ĐÃ KIỂM CHỨNG đủ dấu '
        + 'tiếng Việt, kèm rung lệch từng dòng. LƯU Ý: chữ dựng từ phông vẫn đều hơn chữ tay thật '
        + 'nên kết quả sẽ lạc quan hơn thực tế — xem mục Giới hạn trong README.',
    constraint: 'short',
    spec(i) {
      const t = Math.min(1, i / Math.max(TARGET - 1, 1));
      return {
        format: 'png',
        ext: 'png',
        deviceScaleFactor: round(lerp(2.8, 1.5, t)),
        render: {
          handwriting: true,
          font: HANDWRITING_FONTS[i % HANDWRITING_FONTS.length],
          jitter: round(lerp(0.25, 1.5, t), 2),
          fontSize: round(lerp(22, 19, t), 1),
          ink: INK_COLORS[i % INK_COLORS.length],
          paper: '#fdfdf8',
          degrade: i >= 12 ? {
            blur: round(lerp(0, 0.6, (i - 12) / 7), 2),
            contrast: round(lerp(1, 0.85, (i - 12) / 7), 2),
            rotate: round((i % 2 ? 1 : -1) * lerp(0, 1.2, (i - 12) / 7))
          } : null
        },
        difficulty: Math.min(5, 2 + Math.floor(t * 4))
      };
    }
  }
};

// ---------------------------------------------------------------------------
async function main() {
  const onlyArg = process.argv.find(a => a.startsWith('--only='));
  const only = onlyArg ? onlyArg.split('=')[1] : null;

  if (!fs.existsSync(CHROME)) {
    console.error(`Không tìm thấy Chrome tại: ${CHROME}\nĐặt biến môi trường CHROME_PATH trỏ tới chrome.exe.`);
    process.exit(1);
  }

  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });

  // gom context theo deviceScaleFactor để không phải tạo lại 100 lần
  const ctxCache = new Map();
  const getCtx = async dsf => {
    const key = String(dsf);
    if (!ctxCache.has(key)) {
      ctxCache.set(key, await browser.newContext({ viewport: A4, deviceScaleFactor: dsf }));
    }
    return ctxCache.get(key);
  };

  const manifest = { generatedAt: new Date().toISOString(), totalDocs: 0, categories: [] };
  let seed = 1000;

  for (const [dirName, cat] of Object.entries(CATEGORIES)) {
    if (only && !dirName.startsWith(only)) continue;
    const dir = path.join(OUT, dirName);
    fs.mkdirSync(dir, { recursive: true });

    const catEntry = { dir: dirName, code: cat.code, label: cat.label, desc: cat.desc, docs: [] };
    process.stdout.write(`\n[${cat.code}] ${cat.label}\n`);

    for (let i = 0; i < TARGET; i++) {
      const spec = cat.spec(i);
      const id = `${cat.code}-${String(i + 1).padStart(2, '0')}`;
      const fileName = `${id}.${spec.ext}`;
      const filePath = path.join(dir, fileName);
      if (fs.existsSync(filePath) && fs.existsSync(path.join(dir, `${id}.json`))) {
        process.stdout.write(`  ${id}  SKIP (đã có)\n`);
        const prevMeta = JSON.parse(fs.readFileSync(path.join(dir, `${id}.json`), 'utf8'));
        catEntry.docs.push({
          id,
          file: `${dirName}/${fileName}`,
          groundTruthFile: `${dirName}/${id}.json`,
          docType: prevMeta.docType,
          difficulty: prevMeta.difficulty,
          bytes: prevMeta.bytes,
          chars: prevMeta.groundTruth ? prevMeta.groundTruth.charCount : 0,
          words: prevMeta.groundTruth ? prevMeta.groundTruth.wordCount : 0,
          tableCells: prevMeta.groundTruth && prevMeta.groundTruth.table ? prevMeta.groundTruth.table.cellCount : 0,
          keyFacts: prevMeta.groundTruth && prevMeta.groundTruth.keyFacts ? prevMeta.groundTruth.keyFacts.length : 0,
        });
        manifest.totalDocs++;
        continue;
      }
      seed = 9000 + Object.keys(CATEGORIES).indexOf(dirName) * 50 + i;
      const { doc, groundTruth } = buildDoc(seed, cat.constraint);

      const renderOpts = Object.assign({}, spec.render);
      if (renderOpts.handwriting && renderOpts.jitter) {
        renderOpts.rngForJitter = makeRng(seed * 7 + 13);
      }
      const html = buildHtml(doc, renderOpts);

      const ctx = await getCtx(spec.deviceScaleFactor);
      const page = await ctx.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);

      if (spec.format === 'pdf') {
        await page.pdf({ path: filePath, format: 'A4', printBackground: true,
                         margin: { top: '0', bottom: '0', left: '0', right: '0' } });
      } else {
        await page.screenshot({
          path: filePath, fullPage: true, type: spec.format,
          ...(spec.format === 'jpeg' ? { quality: spec.quality } : {})
        });
      }
      await page.close();

      const bytes = fs.statSync(filePath).size;
      const meta = {
        id, file: fileName, category: cat.code, categoryLabel: cat.label,
        docType: doc.docType, format: spec.format, difficulty: spec.difficulty,
        seed, bytes,
        render: {
          deviceScaleFactor: spec.deviceScaleFactor,
          jpegQuality: spec.quality || null,
          font: renderOpts.font || 'Times New Roman',
          handwriting: !!renderOpts.handwriting,
          jitter: renderOpts.jitter || 0,
          columns: renderOpts.columns || 1,
          tableStyle: renderOpts.tableStyle || 'default',
          multiTierHeader: !!renderOpts.multiTierHeader,
          degrade: renderOpts.degrade || null
        },
        groundTruth
      };
      fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(meta, null, 2), 'utf8');

      catEntry.docs.push({
        id, file: `${dirName}/${fileName}`, groundTruthFile: `${dirName}/${id}.json`,
        docType: doc.docType, difficulty: spec.difficulty, bytes,
        chars: groundTruth.charCount, words: groundTruth.wordCount,
        tableCells: groundTruth.table ? groundTruth.table.cellCount : 0,
        keyFacts: groundTruth.keyFacts.length
      });
      manifest.totalDocs++;
      process.stdout.write(`  ${id}  ${doc.docType.padEnd(13)} d${spec.difficulty}  ${String(Math.round(bytes / 1024)).padStart(4)}KB  ${groundTruth.charCount} ký tự\n`);
    }
    manifest.categories.push(catEntry);
  }

  for (const ctx of ctxCache.values()) await ctx.close();
  await browser.close();

  const manifestPath = path.join(OUT, 'manifest.json');
  // giữ lại các nhóm cũ nếu lần chạy này dùng --only
  if (only && fs.existsSync(manifestPath)) {
    const prev = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const keep = prev.categories.filter(c => !manifest.categories.some(n => n.dir === c.dir));
    manifest.categories = [...keep, ...manifest.categories].sort((a, b) => a.dir.localeCompare(b.dir));
    manifest.totalDocs = manifest.categories.reduce((n, c) => n + c.docs.length, 0);
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`\nĐã sinh ${manifest.totalDocs} văn bản vào ${OUT}`);
  console.log(`Chỉ mục: ${manifestPath}`);
}

main().catch(e => { console.error(e); process.exit(1); });
