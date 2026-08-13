'use strict';
/**
 * NGÂN HÀNG CÂU HỎI cho bước A/B — sinh TỪ ground truth, không tự nghĩ ra câu hỏi.
 *
 * VÌ SAO KHÔNG TỰ SOẠN CÂU HỎI. Nếu người viết test tự nghĩ câu hỏi rồi tự chấm câu trả lời
 * "nghe có vẻ đúng", ta lại rơi đúng vào cái bẫy mà cả bộ ocr-testdata này sinh ra để tránh
 * (xem README §"Vì sao phải sinh bằng code"): không còn biết sai thuộc về hệ thống hay thuộc về
 * người chấm. Ở đây mỗi câu hỏi được suy ra từ một `keyFact` / một ô bảng trong file `.json`
 * đi kèm tài liệu, nên ĐÁP ÁN LÀ CÓ SẴN VÀ TUYỆT ĐỐI, không phụ thuộc ai đọc.
 *
 * ★ LUẬT ĐỊNH DANH TÀI LIỆU. Cả hai bộ dữ liệu A và B đều chứa CÙNG 15 tài liệu. Nếu câu hỏi
 *   không chỉ rõ đang hỏi tài liệu nào, trợ lý A và trợ lý B có thể lấy đúng-nhưng-khác tài liệu
 *   → ta sẽ chấm thành "lệch" trong khi cả hai đều không sai. Vì vậy MỌI câu hỏi phải mở đầu bằng
 *   tên file (`Trong tài liệu PRT-01.pdf, ...`).
 *   Định danh CHỈ ĐƯỢC dùng tên file — tuyệt đối không chèn thêm loại văn bản / ngày tháng / số
 *   hiệu vào phần định danh, vì chính những thứ đó đang là đáp án cần hỏi (chèn vào là mớm bài).
 *
 *   Hệ quả phải nói rõ trong báo cáo: nếu hệ thống KHÔNG tra được tài liệu theo tên file thì cả A
 *   và B cùng trượt như nhau. Khi đó số liệu đọc ra là "độ trùng khớp cao + độ chính xác thấp" —
 *   đó là một PHÁT HIỆN riêng về khả năng định danh tài liệu, không phải lỗi của phép đo. Không
 *   được lẳng lặng quy thành "AI trả lời sai".
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'out');

/**
 * 3 nhóm chạy A/B. Cố ý KHÔNG lấy `08-nghintrang` (nặng) và `10-macro-js` (bị từ chối upload).
 */
const GROUPS = [
  { dir: '01-anh', slug: 'anh', code: 'IMG', label: 'Ảnh scan (buộc OCR)', media: /\.(jpg|jpeg|png)$/i },
  { dir: '02-bang', slug: 'bang', code: 'TBL', label: 'Bảng biểu', media: /\.(pdf|png)$/i, preferPdf: true },
  { dir: '03-in', slug: 'in', code: 'PRT', label: 'PDF có lớp text', media: /\.pdf$/i },
];

// ---------------------------------------------------------------------------
// Chọn tài liệu
// ---------------------------------------------------------------------------

/**
 * ★ VÌ SAO KHÔNG DÙNG LẠI CÁCH CHỌN "5 FILE NHẸ NHẤT" CỦA run-ocr-batch-compare.js.
 *
 * Trong nhóm `01-anh`, kích thước file NGHỊCH BIẾN với độ khó: ảnh càng nhoè/càng ít tương phản
 * thì nén càng nhỏ. Đã kiểm chứng 2026-08-13 trên chính bộ out/:
 *   IMG-01 (độ khó 1) = 461KB … IMG-20 (độ khó 5) = 46KB
 * Nên "5 file nhẹ nhất" của nhóm ảnh ra đúng IMG-13/14/18/19/20 — TOÀN BỘ là độ khó 4–5, tức là
 * 5 tài liệu KHÓ NHẤT nhóm. Với bài toán cũ (chấm CER) điều đó không sao. Với bài toán A/B thì
 * hỏng: khi hai bộ trả lời lệch nhau ta không tách được "hệ thống không tái lập được" khỏi "ảnh
 * quá khó nên OCR vốn đã bấp bênh" — đúng biến ta cần cô lập lại bị trộn ngay từ khâu chọn mẫu.
 *
 * Nên mặc định ở đây là `spread`: rải đều theo ĐỘ KHÓ (mỗi mức lấy 1). Nhờ đó nếu lệch chỉ xuất
 * hiện ở mức khó cao, ta đọc ra được ngay và kết luận khác hẳn so với lệch rải đều mọi mức.
 */
function pickDocs(opts = {}) {
  const perGroup = opts.perGroup || 5;
  const mode = opts.pick || 'spread';
  const onlySlugs = opts.onlySlugs || null;
  const docs = [];

  for (const g of GROUPS) {
    if (onlySlugs && !onlySlugs.includes(g.slug)) continue;
    const dir = path.join(OUT, g.dir);
    if (!fs.existsSync(dir)) continue;

    let files = fs
      .readdirSync(dir)
      .filter((f) => g.media.test(f))
      .map((f) => {
        const id = path.basename(f, path.extname(f));
        const jsonPath = path.join(dir, id + '.json');
        if (!fs.existsSync(jsonPath)) return null;
        const meta = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        return {
          id,
          fileName: f,
          file: path.join(dir, f),
          sourceFile: `${g.dir}/${f}`,
          ext: path.extname(f).toLowerCase(),
          size: fs.statSync(path.join(dir, f)).size,
          difficulty: Number(meta.difficulty) || 0,
          docType: meta.docType,
          meta,
          group: g.slug,
          groupLabel: g.label,
        };
      })
      .filter(Boolean)
      .filter((x) => x.size <= 2 * 1024 * 1024);

    // Nhóm bảng có cả PDF lẫn PNG cho cùng một ID — ưu tiên PDF, bỏ bản trùng ID.
    if (g.preferPdf) {
      const byId = new Map();
      for (const x of files) {
        const cur = byId.get(x.id);
        if (!cur || (cur.ext !== '.pdf' && x.ext === '.pdf')) byId.set(x.id, x);
      }
      files = [...byId.values()];
    }

    files.sort((a, b) => a.id.localeCompare(b.id));
    docs.push(...selectByMode(files, perGroup, mode));
  }
  return docs;
}

function selectByMode(files, n, mode) {
  if (mode === 'light') return [...files].sort((a, b) => a.size - b.size).slice(0, n);
  if (mode === 'first') return files.slice(0, n);

  // spread: rải đều theo độ khó. Gom theo mức khó, rồi lấy vòng tròn qua từng mức
  // (mức 1 lấy 1 → mức 2 lấy 1 → … → hết mức thì quay lại) cho tới khi đủ n.
  const tiers = new Map();
  for (const f of files) {
    if (!tiers.has(f.difficulty)) tiers.set(f.difficulty, []);
    tiers.get(f.difficulty).push(f);
  }
  const levels = [...tiers.keys()].sort((a, b) => a - b);
  const out = [];
  let round = 0;
  while (out.length < n && levels.some((lv) => tiers.get(lv).length > round)) {
    for (const lv of levels) {
      if (out.length >= n) break;
      const bucket = tiers.get(lv);
      if (bucket.length > round) out.push(bucket[round]);
    }
    round++;
  }
  return out.slice(0, n);
}

// ---------------------------------------------------------------------------
// Sinh câu hỏi từ keyFacts
// ---------------------------------------------------------------------------

/**
 * `mode` quyết định CÁCH so đáp án, không phải cách hỏi:
 *   chuoi    — đáp án là chuỗi cố định (số hiệu, tên người, tên loại VB) → so nguyên văn (lỏng dấu)
 *   ngaythang— đáp án là "địa danh, ngày d tháng m năm y" → chỉ cần đủ MẢNH, cho phép mọi cách viết
 *   so       — đáp án là con số → so sau khi quy về dạng chuẩn (xem ab-score.js)
 *
 * Nhãn `Chuỗi số` trong ground truth KHÔNG được dựng thành câu hỏi độc lập: một tài liệu có tới 8
 * fact cùng nhãn đó (xem TBL-01), hỏi "chuỗi số là gì" thì không có đáp án duy nhất. Con số được
 * hỏi qua đường khác — ô bảng, nơi (dòng, cột) chỉ đích danh đúng một giá trị.
 */
const FACT_QUESTIONS = {
  'Số hiệu văn bản': { key: 'sohieu', mode: 'chuoi', hoi: (f) => `Trong tài liệu ${f}, số hiệu văn bản là gì?` },
  'Tên loại văn bản': { key: 'loaivb', mode: 'chuoi', hoi: (f) => `Tài liệu ${f} là loại văn bản gì?` },
  'Người ký': { key: 'nguoiky', mode: 'chuoi', hoi: (f) => `Ai là người ký tài liệu ${f}?` },
  'Người ký (trái)': { key: 'nguoiky_trai', mode: 'chuoi', hoi: (f) => `Trong tài liệu ${f}, người ký ở phía bên trái tên là gì?` },
  'Người ký (phải)': { key: 'nguoiky_phai', mode: 'chuoi', hoi: (f) => `Trong tài liệu ${f}, người ký ở phía bên phải tên là gì?` },
  'Địa danh và ngày tháng': {
    key: 'diadanh_ngay',
    mode: 'ngaythang',
    hoi: (f) => `Tài liệu ${f} được ban hành tại địa danh nào và vào ngày tháng năm nào?`,
  },
};

const isNumericish = (v) => /^[\d][\d.,]*\s*%?$/.test(String(v).trim());

/**
 * Câu hỏi ô bảng. Cần một Ô ĐƯỢC CHỈ ĐÍCH DANH bằng (giá trị cột khoá, tên cột) — ví dụ
 * "học sinh Trần Văn A có điểm Hoá học là bao nhiêu". Ràng buộc để câu hỏi có đúng một đáp án:
 *   - cột khoá: giá trị dạng chữ, KHÔNG trùng nhau giữa các dòng (nếu trùng thì câu hỏi mơ hồ)
 *   - giá trị ô: chỉ lấy ô mà giá trị đó XUẤT HIỆN DUY NHẤT trong cả bảng. Nếu "8,5" nằm ở 6 ô
 *     khác nhau thì phép so `includes` sẽ báo đúng cả khi máy lấy nhầm ô — chấm đúng vì ăn may
 *     còn tệ hơn chấm sai, vì nó giấu lỗi đi.
 */
function tableQuestions(doc, limit) {
  const t = doc.meta.groundTruth && doc.meta.groundTruth.table;
  if (!t || !Array.isArray(t.rows) || !t.rows.length) return [];
  const headers = t.headers || [];
  const rows = t.rows;

  let keyCol = -1;
  for (let c = 0; c < headers.length; c++) {
    const vals = rows.map((r) => String(r[c] == null ? '' : r[c]).trim());
    const ok = vals.every((v) => v.length >= 3 && !isNumericish(v));
    if (ok && new Set(vals).size === vals.length) {
      keyCol = c;
      break;
    }
  }
  if (keyCol < 0) return [];

  const freq = new Map();
  for (const r of rows) {
    for (const cell of r) {
      const v = String(cell == null ? '' : cell).trim();
      if (v) freq.set(v, (freq.get(v) || 0) + 1);
    }
  }

  const out = [];
  for (let r = 0; r < rows.length && out.length < limit; r++) {
    for (let c = 0; c < headers.length && out.length < limit; c++) {
      if (c === keyCol) continue;
      const val = String(rows[r][c] == null ? '' : rows[r][c]).trim();
      if (!val || val.length < 2) continue;
      if (freq.get(val) !== 1) continue;
      if (out.some((q) => q.col === c)) continue; // trải ra nhiều cột cho đỡ trùng dạng
      const keyVal = String(rows[r][keyCol]).trim();
      const laSo = isNumericish(val);
      out.push({
        col: c,
        key: `bang_${r}_${c}`,
        mode: laSo ? 'so' : 'chuoi',
        question: `Trong bảng của tài liệu ${doc.fileName}, dòng "${keyVal}" có giá trị ở cột "${headers[c]}" là ${laSo ? 'bao nhiêu' : 'gì'}?`,
        expected: val,
        nhan: `Ô bảng [${keyVal} × ${headers[c]}]`,
      });
    }
  }
  return out.map(({ col, ...q }) => q);
}

/**
 * perDoc giới hạn số câu hỏi mỗi tài liệu. Đây là VAN CHẶN TẢI, không phải tuỳ chọn thẩm mỹ:
 * mỗi câu hỏi = 2 lượt gọi AI thật (A và B) lên server dùng chung. 15 tài liệu × 3 câu = 90 lượt.
 * Nâng perDoc lên là nhân thẳng vào con số đó — cân nhắc theo tinh thần HEAVY-CASES-DEFERRED.md.
 */
function buildQuestions(docs, perDoc = 3) {
  const all = [];
  for (const doc of docs) {
    const gt = doc.meta.groundTruth || {};
    const facts = Array.isArray(gt.keyFacts) ? gt.keyFacts : [];
    const items = [];

    const seen = new Set();
    for (const f of facts) {
      const def = FACT_QUESTIONS[f.label];
      if (!def || seen.has(def.key)) continue;
      seen.add(def.key);
      items.push({
        key: def.key,
        mode: def.mode,
        question: def.hoi(doc.fileName),
        expected: f.value,
        nhan: f.label,
      });
    }

    /**
     * ★ GIỮ CHỖ CHO CÂU HỎI Ô BẢNG.
     * Bản đầu để ô bảng "lấp phần còn thiếu" sau các fact định danh — và thực tế chạy ra 45 câu
     * thì KHÔNG CÓ CÂU NÀO hỏi số, vì tài liệu bảng nào cũng có sẵn đúng 3 fact (loại VB, người
     * ký, ngày tháng) chiếm trọn hạn ngạch. Hỏng đúng chỗ quan trọng nhất: con số là nơi ảo giác
     * và lệch A/B lộ ra rõ nhất, còn tên loại văn bản thì hệ nào cũng trả đúng.
     * Nên tài liệu có bảng được GIỮ SẴN 1 suất cho ô bảng, fact định danh lùi lại nhường chỗ.
     */
    const coBang = !!(gt.table && Array.isArray(gt.table.rows) && gt.table.rows.length);
    const suatBang = coBang && perDoc >= 2 ? 1 : 0;
    const chon = items.slice(0, perDoc - suatBang);
    if (suatBang) {
      chon.push(...tableQuestions(doc, 1));
      // Bảng không dựng được câu hỏi hợp lệ (không có cột khoá / không ô nào có giá trị duy nhất)
      // → trả suất đó lại cho fact, không để tài liệu bị hụt câu.
      if (chon.length < perDoc) chon.push(...items.slice(perDoc - suatBang, perDoc - suatBang + (perDoc - chon.length)));
    }

    chon.slice(0, perDoc).forEach((it, i) => {
      all.push({
        id: `${doc.id}-Q${i + 1}`,
        docId: doc.id,
        fileName: doc.fileName,
        sourceFile: doc.sourceFile,
        group: doc.group,
        difficulty: doc.difficulty,
        docType: doc.docType,
        ...it,
      });
    });
  }
  return all;
}

module.exports = { GROUPS, pickDocs, buildQuestions, tableQuestions, selectByMode };
