'use strict';
/**
 * CHẤM ĐIỂM bước A/B.
 *
 * ★ HAI CHỈ SỐ, ĐỪNG TRỘN LẪN.
 *
 *   1. ĐỘ CHÍNH XÁC (A riêng, B riêng) — câu trả lời có chứa đúng dữ kiện trong ground truth không.
 *   2. ĐỘ TRÙNG KHỚP A↔B              — hai trợ lý có cho CÙNG MỘT dữ kiện không.
 *
 *   Chỉ số 2 mới là mục đích của bước này. Cùng file, cùng cấu hình, chỉ khác tên bộ → dữ kiện
 *   BẮT BUỘC phải giống. Diễn đạt thì được phép khác thoải mái.
 *
 * ★ VÌ SAO KHÔNG CHẤM "GIỐNG NHAU" BẰNG ĐỘ GIỐNG CHUỖI.
 *   Hai câu trả lời "Số hiệu là 203/QĐ-NT." và "Văn bản này mang số 203/QĐ-NT, ban hành năm 2025."
 *   giống nhau ~40% về ký tự nhưng GIỐNG HỆT NHAU về dữ kiện — hệ thống hoàn toàn ổn định mà đem
 *   chấm bằng độ giống chuỗi sẽ ra "không ổn định". Chiều ngược lại còn tệ hơn: "12 ngày phép" và
 *   "15 ngày phép" giống nhau ~90% ký tự nhưng là hai đáp án MÂU THUẪN, chấm bằng chuỗi sẽ cho
 *   điểm gần tuyệt đối cho đúng cái lỗi ta đang đi tìm.
 *   → Chỉ số chính là KHỚP DỮ KIỆN. `doGiongVanBan` vẫn được tính nhưng chỉ để tham khảo, không
 *     tham gia vào kết luận PASS/FAIL.
 *
 * ★ NGƯỠNG. Đặc tả không quy định "được phép lệch bao nhiêu phần trăm", nên ở đây KHÔNG tự đặt
 *   ngưỡng (luật dự án: không tự chọn ngưỡng số khi spec không ghi). Kết luận chỉ dựa trên một
 *   BẤT BIẾN LOGIC không cần đặc tả: cùng một nguồn dữ liệu thì không thể ra hai dữ kiện khác
 *   nhau. Vậy nên chỉ cần MỘT câu lệch là FAIL — không có "tỉ lệ lệch chấp nhận được".
 *   Riêng ĐỘ CHÍNH XÁC thì chỉ báo cáo con số trần trụi, không tự phán đạt/không đạt.
 */
const { normalize, stripDiacritics, levenshtein } = require('./verify');

const loose = (s) => stripDiacritics(normalize(String(s == null ? '' : s))).toLowerCase();

// ---------------------------------------------------------------------------
// Số: quy về một dạng chuẩn trước khi so
// ---------------------------------------------------------------------------

/**
 * Tiếng Việt dùng `.` ngăn nghìn và `,` ngăn thập phân; mô hình lại hay trả về kiểu Anh
 * (`3,470,000` / `6.2`) hoặc bỏ hết dấu (`3470000`). Ba cách viết đó là CÙNG MỘT SỐ — nếu so
 * nguyên văn thì ta sẽ chấm sai chỉ vì cách trình bày, và toàn bộ kết luận về độ chính xác thành
 * vô nghĩa.
 *
 * Quy tắc: dấu ngăn cách CUỐI CÙNG là dấu thập phân nếu nhóm phía sau nó không có đúng 3 chữ số;
 * còn lại đều coi là dấu ngăn nghìn. Trường hợp "6.200" thực sự nhập nhằng (6200 hay 6,2?) —
 * cả hai vế đều đi qua đúng hàm này nên được diễn giải NHƯ NHAU, phép so vẫn công bằng.
 */
function chuanHoaSo(raw) {
  let s = String(raw).trim().replace(/\s/g, '');
  const coPhanTram = /%$/.test(s);
  s = s.replace(/%$/, '');
  // Dấu chấm/phẩy CUỐI chuỗi là dấu câu, không phải dấu ngăn cách số: "năm 2025." → "2025".
  // Bỏ sót chỗ này thì mọi con số đứng cuối câu đều bị coi là không phải số.
  s = s.replace(/[.,]+$/, '');
  if (!/^[+-]?[\d.,]+$/.test(s)) return null;
  const dau = s.replace(/[^.,]/g, '');
  if (dau.length) {
    const cuoi = s.lastIndexOf(dau[dau.length - 1]);
    const duoi = s.slice(cuoi + 1);
    if (duoi.length === 3 && dau.length >= 1 && !/^\d{1,2}$/.test(duoi)) {
      s = s.replace(/[.,]/g, ''); // toàn bộ là dấu ngăn nghìn
    } else {
      s = s.slice(0, cuoi).replace(/[.,]/g, '') + '.' + duoi;
    }
  }
  if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
  let n = String(Number(s));
  if (n === 'NaN') return null;
  return n + (coPhanTram ? '%' : '');
}

/** Rút mọi token trông như số ra khỏi một câu trả lời, đã chuẩn hoá. Dùng để soi lệch số. */
function rutSo(text) {
  const out = new Set();
  for (const m of String(text || '').matchAll(/[+-]?\d[\d.,]*\s*%?/g)) {
    const v = chuanHoaSo(m[0]);
    if (v != null) out.add(v);
  }
  return out;
}

/**
 * Rút tên riêng: chuỗi từ 2 từ liên tiếp trở lên cùng bắt đầu bằng chữ hoa ("Nguyễn Văn Tưởng",
 * "Trường THPT Văn Quan"). Dùng cho câu MỞ, nơi không có đáp án để đối chiếu nên phải so bằng
 * chính bộ dữ kiện hai bên nêu ra.
 *
 * Chốt ở mức 2 từ vì tiếng Việt viết hoa cả đầu câu: lấy cả từ đơn thì mọi chữ đầu câu đều thành
 * "tên riêng" và tập dữ kiện biến thành rác. Đánh đổi: bỏ sót tên một từ ("Huế"). Chấp nhận được,
 * vì bỏ sót làm phép so DỄ DÃI hơn — sai về phía không báo động giả, không phải phía giấu lỗi.
 */
function rutTenRieng(text) {
  const out = new Set();
  for (const m of String(text || '').matchAll(/\p{Lu}[\p{L}]*(?:\s+\p{Lu}[\p{L}]*)+/gu)) {
    const v = m[0].trim();
    if (v.length >= 5) out.add(loose(v));
  }
  return out;
}

/**
 * ★ SO HAI TẬP DỮ KIỆN — chỗ này quyết định PASS/FAIL nên phải tách bạch hai chuyện khác hẳn nhau:
 *
 *   THỪA     — một bên là TẬP CON của bên kia. B nói mọi thứ A nói, cộng thêm. Đây là chênh lệch
 *              ĐỘ DÀI, không phải mâu thuẫn: cả hai vẫn nhất quán với nhau.
 *   MÂU THUẪN— mỗi bên có dữ kiện bên kia không có. Đây mới là "cùng nguồn ra hai dữ kiện".
 *
 * Bản cũ gộp cả hai làm một (`soA.size !== soB.size || A ⊄ B`) và hậu quả đo được ở run
 * 20260813-151358: cờ bật 18/45 câu, trong đó 16 câu CẢ HAI ĐÚNG — tức 89% số lần bật là báo động
 * giả, chỉ vì B trả lời dài hơn A và kèm thêm số CÓ THẬT trong tài liệu. Tệ hơn: `lechSo` còn
 * tham gia phân loại verdict (TRƯỢT—KHÁC vs TRƯỢT—GIỐNG), nên nó kéo theo cả kết luận sai —
 * TBL-01-Q2 có A và B cùng nói "không ghi tên người ký" mà vẫn bị xếp là KHÁC NHAU.
 *
 * Phân biệt tập con / không tập con là phép logic thuần, KHÔNG phải ngưỡng tự đặt.
 */
function soSanhTapDuKien(tapA, tapB) {
  const riengA = [...tapA].filter((x) => !tapB.has(x));
  const riengB = [...tapB].filter((x) => !tapA.has(x));
  const loai = !riengA.length && !riengB.length ? 'trung' : !riengA.length || !riengB.length ? 'thua' : 'mauthuan';
  return { loai, riengA, riengB };
}

// ---------------------------------------------------------------------------
// So một câu trả lời với đáp án
// ---------------------------------------------------------------------------

/**
 * `ngaythang`: đáp án gốc dạng "Cao Lộc, ngày 13 tháng 05 năm 2025". Mô hình có thể viết
 * "tại Cao Lộc ngày 13/5/2025" — vẫn đúng hoàn toàn. Nên chấm theo MẢNH: địa danh + 3 số d/m/y
 * đều phải có mặt. So nguyên văn ở đây là chấm cách hành văn, không phải chấm dữ kiện.
 */
function khopDapAn(answer, q) {
  const hyp = loose(answer);
  if (!hyp) return { hit: false, ly_do: 'câu trả lời rỗng' };

  /**
   * Câu MỞ không có đáp án đúng, nên `hit` là `null` chứ không phải `false`. Trả `false` thì nó
   * chảy thẳng vào mẫu số của độ chính xác và kéo con số đó xuống vì một câu vốn không chấm được —
   * tức là bịa ra một phép đo. `null` buộc mọi chỗ dùng phải xử lý riêng.
   */
  if (q.mode === 'mo') return { hit: null, ly_do: 'câu mở — không có đáp án đúng, không chấm độ chính xác' };

  if (q.mode === 'so') {
    const can = chuanHoaSo(q.expected);
    if (can == null) return { hit: hyp.includes(loose(q.expected)), ly_do: 'so-nguyen-van' };
    const co = rutSo(answer);
    if (co.has(can)) return { hit: true, ly_do: 'khớp số' };
    // "98.75%" vs "98.75" — chấp nhận khớp phần số khi đáp án có ký hiệu %
    const tran = can.replace('%', '');
    if (can.endsWith('%') && co.has(tran)) return { hit: true, ly_do: 'khớp số (thiếu %)' };
    return { hit: false, ly_do: `không thấy số ${can}; số máy trả về: ${[...co].join(', ') || '(không có)'}` };
  }

  if (q.mode === 'ngaythang') {
    const m = String(q.expected).match(/^(.*?),?\s*ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{4})/i);
    if (!m) return { hit: hyp.includes(loose(q.expected)), ly_do: 'ngaythang-nguyen-van' };
    const [, diaDanh, d, mo, y] = m;
    const thieu = [];
    if (!hyp.includes(loose(diaDanh))) thieu.push(`địa danh "${diaDanh.trim()}"`);
    const so = rutSo(answer);
    const coSo = (v) => so.has(String(Number(v)));
    if (!coSo(d)) thieu.push(`ngày ${Number(d)}`);
    if (!coSo(mo)) thieu.push(`tháng ${Number(mo)}`);
    if (!coSo(y)) thieu.push(`năm ${y}`);
    return thieu.length
      ? { hit: false, ly_do: 'thiếu ' + thieu.join(', ') }
      : { hit: true, ly_do: 'đủ địa danh + ngày/tháng/năm' };
  }

  const need = loose(q.expected);
  if (hyp.includes(need)) return { hit: true, ly_do: 'khớp nguyên văn' };
  return { hit: false, ly_do: `không thấy "${q.expected}"` };
}

// ---------------------------------------------------------------------------
// So A với B
// ---------------------------------------------------------------------------

const VERDICT = {
  CA_HAI_DUNG: 'CẢ HAI ĐÚNG',
  LECH: 'LỆCH',
  TRUOT_GIONG: 'CẢ HAI TRƯỢT — GIỐNG NHAU',
  TRUOT_KHAC: 'CẢ HAI TRƯỢT — KHÁC NHAU',
  // Hai kết cục riêng cho câu MỞ. Không có đáp án nên không thể nói đúng/sai — chỉ nói được hai
  // bên có nêu cùng bộ dữ kiện hay không. Để chung thang với câu có đáp án là trộn hai phép đo
  // khác bản chất vào một tỉ lệ.
  MO_KHOP: 'CÂU MỞ — KHỚP DỮ KIỆN',
  MO_LECH: 'CÂU MỞ — LỆCH DỮ KIỆN',
};

/**
 * Bốn kết cục và ý nghĩa CHẨN ĐOÁN của từng cái — đây mới là phần dùng được, con số tổng chỉ là
 * cái vỏ:
 *
 *   CẢ HAI ĐÚNG              → không có vấn đề gì.
 *   LỆCH                     → VI PHẠM BẤT BIẾN. Cùng nguồn mà ra hai dữ kiện khác nhau.
 *                              Nguy hiểm nhất trong bốn loại, vì người dùng thật không có cách
 *                              nào biết mình đang xem bản nào.
 *   CẢ HAI TRƯỢT — GIỐNG NHAU→ hệ thống VẪN ỔN ĐỊNH, nhưng đọc sai/không đọc được dữ liệu.
 *                              Lỗi nằm ở tầng bóc tách hoặc tầng tìm đoạn, KHÔNG phải lỗi tái lập.
 *                              Tách được loại này ra là lý do bước A/B đáng làm — nếu chỉ đo
 *                              "đúng/sai" thì nó bị gộp chung với LỆCH và mất hết thông tin.
 *   CẢ HAI TRƯỢT — KHÁC NHAU → vừa sai vừa không tái lập, nặng nhất về mặt chất lượng.
 *
 * `lechSo` là cờ riêng: tập số trong hai câu trả lời khác nhau. Bật cờ này kể cả khi cả hai cùng
 * đúng dữ kiện được hỏi — vì nó nghĩa là có con số NÀO ĐÓ trong câu trả lời không đến từ tài liệu.
 */
function soSanhCap(q, ansA, ansB) {
  const a = khopDapAn(ansA, q);
  const b = khopDapAn(ansB, q);

  const nA = loose(ansA);
  const nB = loose(ansB);
  const dist = levenshtein(nA, nB);
  const doGiongVanBan = Math.max(nA.length, nB.length)
    ? 1 - dist / Math.max(nA.length, nB.length)
    : 1;

  const soA = rutSo(ansA);
  const soB = rutSo(ansB);
  const cmpSo = soSanhTapDuKien(soA, soB);
  const soMauThuan = cmpSo.loai === 'mauthuan';
  const soThua = cmpSo.loai === 'thua';
  // Giữ tên `lechSo` cho báo cáo cũ đọc được, nhưng NGHĨA đã siết lại: chỉ còn là mâu thuẫn thật.
  const lechSo = soMauThuan;

  const tenA = rutTenRieng(ansA);
  const tenB = rutTenRieng(ansB);
  const cmpTen = soSanhTapDuKien(tenA, tenB);

  let verdict;
  if (q.mode === 'mo') {
    // Câu mở: không có đúng/sai, chỉ có "hai bên nêu cùng dữ kiện hay không". Mâu thuẫn ở SỐ hoặc
    // ở TÊN RIÊNG đều tính — cả hai đều là dữ kiện lẽ ra phải đến từ cùng một nguồn.
    verdict = soMauThuan || cmpTen.loai === 'mauthuan' ? VERDICT.MO_LECH : VERDICT.MO_KHOP;
  } else if (a.hit && b.hit) verdict = VERDICT.CA_HAI_DUNG;
  else if (a.hit !== b.hit) verdict = VERDICT.LECH;
  else verdict = soMauThuan ? VERDICT.TRUOT_KHAC : VERDICT.TRUOT_GIONG;

  // Cả hai cùng đúng dữ kiện được hỏi nhưng lại kèm bộ số MÂU THUẪN → vẫn là lệch, chỉ khác là
  // lệch ở phần dữ kiện KHÔNG được hỏi tới. Không được bỏ qua.
  // Ngược lại, một bên chỉ nói THỪA hơn thì ghi nhận riêng, không thổi thành cảnh báo.
  const canhBao = verdict === VERDICT.CA_HAI_DUNG && soMauThuan
    ? 'Đúng dữ kiện được hỏi nhưng bộ số MÂU THUẪN giữa A và B — soi phần còn lại của câu trả lời.'
    : null;

  return {
    idCauHoi: q.id,
    docId: q.docId,
    fileName: q.fileName,
    group: q.group,
    difficulty: q.difficulty,
    nhan: q.nhan,
    mode: q.mode,
    question: q.question,
    expected: q.expected,
    ansA,
    ansB,
    hitA: a.hit,
    hitB: b.hit,
    lyDoA: a.ly_do,
    lyDoB: b.ly_do,
    verdict,
    lechSo,
    soThua,
    soRiengA: cmpSo.riengA,
    soRiengB: cmpSo.riengB,
    tenRiengLech: cmpTen.loai === 'mauthuan',
    tenA: [...tenA],
    tenB: [...tenB],
    soA: [...soA],
    soB: [...soB],
    doGiongVanBan,
    canhBao,
  };
}

// ---------------------------------------------------------------------------
// Tổng hợp
// ---------------------------------------------------------------------------

function tongHop(cap) {
  const n = cap.length;
  const dem = (v) => cap.filter((c) => c.verdict === v).length;
  const lech = dem(VERDICT.LECH);
  const truotKhac = dem(VERDICT.TRUOT_KHAC);
  const moLech = dem(VERDICT.MO_LECH);
  const khopDuKien = dem(VERDICT.CA_HAI_DUNG) + dem(VERDICT.TRUOT_GIONG) + dem(VERDICT.MO_KHOP);

  /**
   * Độ chính xác chỉ tính trên câu CÓ đáp án. Để câu mở vào mẫu số là tự dìm con số bằng những câu
   * mà theo định nghĩa không ai chấm được — một phép đo bịa.
   */
  const coDapAn = cap.filter((c) => c.mode !== 'mo');
  const nCham = coDapAn.length;
  const nMo = n - nCham;

  const theoNhom = {};
  for (const c of cap) {
    const g = (theoNhom[c.group] = theoNhom[c.group] || { n: 0, hitA: 0, hitB: 0, lech: 0 });
    g.n++;
    if (c.hitA) g.hitA++;
    if (c.hitB) g.hitB++;
    // Câu mở lệch dữ kiện cũng là lệch — bảng theo nhóm mà bỏ nó thì đọc ra "nhóm này sạch".
    if (c.verdict === VERDICT.LECH || c.verdict === VERDICT.MO_LECH) g.lech++;
  }

  const theoDoKho = {};
  for (const c of cap) {
    const d = (theoDoKho[c.difficulty] = theoDoKho[c.difficulty] || { n: 0, lech: 0 });
    d.n++;
    if (c.verdict === VERDICT.LECH || c.verdict === VERDICT.MO_LECH) d.lech++;
  }

  const viPham = lech + truotKhac + moLech;
  return {
    tongCau: n,
    soCauCoDapAn: nCham,
    soCauMo: nMo,
    doChinhXacA: nCham ? coDapAn.filter((c) => c.hitA).length / nCham : 0,
    doChinhXacB: nCham ? coDapAn.filter((c) => c.hitB).length / nCham : 0,
    tiLeKhopDuKien: n ? khopDuKien / n : 1,
    soCauLech: lech,
    soCauTruotKhacNhau: truotKhac,
    soCauMoLech: moLech,
    soCauCanhBaoLechSo: cap.filter((c) => c.canhBao).length,
    // Ghi nhận riêng, KHÔNG tính là vi phạm: một bên nói thừa hơn bên kia là chênh lệch độ dài.
    soCauSoThua: cap.filter((c) => c.soThua).length,
    doGiongVanBanTrungBinh: n ? cap.reduce((s, c) => s + c.doGiongVanBan, 0) / n : 1,
    phanBo: {
      [VERDICT.CA_HAI_DUNG]: dem(VERDICT.CA_HAI_DUNG),
      [VERDICT.LECH]: lech,
      [VERDICT.TRUOT_GIONG]: dem(VERDICT.TRUOT_GIONG),
      [VERDICT.TRUOT_KHAC]: truotKhac,
      [VERDICT.MO_KHOP]: dem(VERDICT.MO_KHOP),
      [VERDICT.MO_LECH]: moLech,
    },
    theoNhom,
    theoDoKho,
    // Bất biến, không phải ngưỡng tự đặt: cùng nguồn → không được ra hai dữ kiện khác nhau.
    ketLuanTaiLap: viPham === 0 ? 'PASS' : 'FAIL',
    lyDoKetLuan:
      viPham === 0
        ? 'Không câu nào cho dữ kiện khác nhau giữa hai bộ.'
        : `${lech} câu lệch đúng/sai + ${truotKhac} câu cùng trượt nhưng dữ kiện mâu thuẫn + ${moLech} câu mở lệch dữ kiện — vi phạm bất biến "cùng nguồn dữ liệu phải cho cùng dữ kiện".`,
  };
}

module.exports = { chuanHoaSo, rutSo, rutTenRieng, soSanhTapDuKien, khopDapAn, soSanhCap, tongHop, VERDICT, loose };
