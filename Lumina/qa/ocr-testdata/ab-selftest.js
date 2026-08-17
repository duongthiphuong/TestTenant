'use strict';
/**
 * Kiểm chứng CHÍNH CÔNG CỤ CHẤM của bước A/B (cùng tinh thần `selftest.js`).
 *
 * Bước A/B kết luận PASS/FAIL dựa trên "hai câu trả lời có cùng dữ kiện không". Nếu hàm so sánh
 * sai, ta sẽ báo FAIL cho một hệ thống hoàn toàn ổn định (chỉ vì nó diễn đạt khác đi), hoặc tệ hơn
 * là báo PASS trong khi hai bộ trả về hai con số khác nhau. Các phép kiểm dưới đây khoá lại đúng
 * hai chiều sai đó.
 *
 *   node ab-selftest.js
 */
const { chuanHoaSo, rutSo, rutTenRieng, soSanhTapDuKien, khopDapAn, soSanhCap, tongHop, VERDICT } = require('./ab-score');
const { selectByMode, tableQuestions, cauSuyLuan } = require('./ab-questions');

let pass = 0;
const loi = [];

function check(ten, dieuKien, chiTiet) {
  if (dieuKien) pass++;
  else loi.push(`✗ ${ten}${chiTiet ? ' — ' + chiTiet : ''}`);
}

// --- Chuẩn hoá số -----------------------------------------------------------
check('3.470.000 (kiểu Việt) = 3470000', chuanHoaSo('3.470.000') === '3470000', chuanHoaSo('3.470.000'));
check('3,470,000 (kiểu Anh) = 3470000', chuanHoaSo('3,470,000') === '3470000', chuanHoaSo('3,470,000'));
check('3470000 (không dấu) = 3470000', chuanHoaSo('3470000') === '3470000', chuanHoaSo('3470000'));
check('6,2 là số thập phân, không phải 62', chuanHoaSo('6,2') === '6.2', chuanHoaSo('6,2'));
check('6.2 và 6,2 quy về cùng một dạng', chuanHoaSo('6.2') === chuanHoaSo('6,2'));
check('98,75% giữ ký hiệu phần trăm', chuanHoaSo('98,75%') === '98.75%', chuanHoaSo('98,75%'));
check('chuỗi không phải số trả về null', chuanHoaSo('203/QĐ-NT') === null);

// --- Rút số -----------------------------------------------------------------
{
  const s = rutSo('Tổng thu 3.470.000 đồng, đạt 98,75% kế hoạch năm 2025.');
  check('rút đủ 3 số trong câu', s.has('3470000') && s.has('98.75%') && s.has('2025'), [...s].join('|'));
}

// --- Khớp đáp án: chuỗi -----------------------------------------------------
check(
  'khớp số hiệu dù khác cách hành văn',
  khopDapAn('Văn bản này mang số 203/QĐ-NT, ban hành năm 2025.', { mode: 'chuoi', expected: '203/QĐ-NT' }).hit
);
check(
  'khớp tên người ký dù mất dấu tiếng Việt',
  khopDapAn('Nguoi ky la Ngo Thi Bich Lieu.', { mode: 'chuoi', expected: 'Ngô Thị Bích Liễu' }).hit
);
check(
  'KHÔNG khớp khi tên người ký khác hẳn',
  !khopDapAn('Người ký là Trần Văn Bình.', { mode: 'chuoi', expected: 'Ngô Thị Bích Liễu' }).hit
);

// --- Khớp đáp án: ngày tháng ------------------------------------------------
{
  const q = { mode: 'ngaythang', expected: 'Cao Lộc, ngày 13 tháng 05 năm 2025' };
  check('ngày tháng viết tắt d/m/y vẫn khớp', khopDapAn('Ban hành tại Cao Lộc ngày 13/5/2025.', q).hit);
  check('ngày tháng viết đầy đủ vẫn khớp', khopDapAn('Cao Lộc, ngày 13 tháng 05 năm 2025', q).hit);
  check('thiếu địa danh thì KHÔNG khớp', !khopDapAn('Ngày 13 tháng 5 năm 2025.', q).hit);
  check('sai ngày thì KHÔNG khớp', !khopDapAn('Cao Lộc, ngày 14 tháng 5 năm 2025.', q).hit);
}

// --- Khớp đáp án: số --------------------------------------------------------
{
  const q = { mode: 'so', expected: '3.470.000' };
  check('số khác định dạng vẫn khớp', khopDapAn('Tổng cộng 3,470,000 đồng.', q).hit);
  check('số khác giá trị thì KHÔNG khớp', !khopDapAn('Tổng cộng 3.470.001 đồng.', q).hit);
  check('số bị nuốt chữ số thì KHÔNG khớp', !khopDapAn('Tổng cộng 347.000 đồng.', q).hit);
}

// --- So cặp A/B: đây là phần dễ sai nhất -----------------------------------
const qSoHieu = { id: 'T-Q1', docId: 'T', fileName: 't.pdf', group: 'in', difficulty: 1, nhan: 'Số hiệu', mode: 'chuoi', question: '?', expected: '203/QĐ-NT' };

{
  // Cùng dữ kiện, hành văn khác hẳn → PHẢI là CẢ HAI ĐÚNG, không được coi là lệch.
  const c = soSanhCap(qSoHieu, 'Số hiệu là 203/QĐ-NT.', 'Theo tài liệu, văn bản mang số hiệu 203/QĐ-NT do đơn vị ban hành.');
  check('diễn đạt khác + dữ kiện giống → CẢ HAI ĐÚNG', c.verdict === VERDICT.CA_HAI_DUNG, c.verdict);
  check('độ giống văn bản thấp nhưng KHÔNG ảnh hưởng kết luận', c.doGiongVanBan < 0.8, String(c.doGiongVanBan));
}
{
  // Bẫy ngược: hai câu gần giống hệt nhau về chữ nhưng khác con số → PHẢI là LỆCH.
  const qSo = { ...qSoHieu, mode: 'so', expected: '12' };
  const c = soSanhCap(qSo, 'Số ngày nghỉ phép là 12 ngày.', 'Số ngày nghỉ phép là 15 ngày.');
  check('chữ giống ~90% nhưng số khác → LỆCH', c.verdict === VERDICT.LECH, c.verdict);
  check('độ giống văn bản cao mà vẫn FAIL', c.doGiongVanBan > 0.85, String(c.doGiongVanBan));
}
{
  // Cả hai cùng không đọc được, nội dung như nhau → ổn định nhưng sai: KHÔNG phải lỗi tái lập.
  const c = soSanhCap(qSoHieu, 'Tôi không tìm thấy thông tin này trong tài liệu.', 'Tôi không tìm thấy thông tin này trong tài liệu.');
  check('cùng trượt + cùng nội dung → TRƯỢT GIỐNG NHAU', c.verdict === VERDICT.TRUOT_GIONG, c.verdict);
}
{
  const c = soSanhCap(qSoHieu, 'Số hiệu là 111/QĐ-NT.', 'Số hiệu là 222/QĐ-NT.');
  check('cùng trượt + số khác nhau → TRƯỢT KHÁC NHAU', c.verdict === VERDICT.TRUOT_KHAC, c.verdict);
}
{
  // Cùng đúng dữ kiện được hỏi nhưng kèm số khác nhau → phải bật cảnh báo, không im lặng bỏ qua.
  const c = soSanhCap(qSoHieu, 'Số hiệu 203/QĐ-NT, gồm 5 điều.', 'Số hiệu 203/QĐ-NT, gồm 7 điều.');
  check('cùng đúng nhưng số kèm theo khác → có cảnh báo', c.verdict === VERDICT.CA_HAI_DUNG && !!c.canhBao, c.verdict + '/' + c.canhBao);
}

// --- Kết luận tổng: một câu lệch là FAIL, không có ngưỡng ------------------
{
  const capTot = [
    soSanhCap(qSoHieu, 'Số hiệu 203/QĐ-NT.', 'Là 203/QĐ-NT.'),
    soSanhCap(qSoHieu, '203/QĐ-NT', '203/QĐ-NT'),
  ];
  check('không câu nào lệch → PASS', tongHop(capTot).ketLuanTaiLap === 'PASS');

  const capXau = [...capTot, soSanhCap(qSoHieu, 'Số hiệu 203/QĐ-NT.', 'Không tìm thấy.')];
  const t = tongHop(capXau);
  check('1/3 câu lệch → FAIL (không có ngưỡng chấp nhận)', t.ketLuanTaiLap === 'FAIL', t.ketLuanTaiLap);
  check('độ chính xác A vẫn 100% dù kết luận FAIL', Math.abs(t.doChinhXacA - 1) < 1e-9, String(t.doChinhXacA));
  check('tỉ lệ khớp dữ kiện = 2/3', Math.abs(t.tiLeKhopDuKien - 2 / 3) < 1e-9, String(t.tiLeKhopDuKien));
}

// --- Chọn tài liệu rải theo độ khó -----------------------------------------
{
  const gia = [1, 1, 1, 1, 2, 2, 3, 3, 4, 5].map((d, i) => ({ id: 'X' + i, difficulty: d, size: 100 - i }));
  const chon = selectByMode(gia, 5, 'spread');
  const mucKho = [...new Set(chon.map((x) => x.difficulty))].sort();
  check('spread chạm đủ 5 mức độ khó', mucKho.length === 5, mucKho.join(','));
  const nhe = selectByMode(gia, 5, 'light').map((x) => x.difficulty);
  check('light gom về mức khó cao (đúng như lo ngại)', nhe.filter((d) => d >= 3).length >= 3, nhe.join(','));
}

// --- Câu hỏi ô bảng chỉ lấy ô có giá trị duy nhất ---------------------------
{
  const doc = {
    id: 'T', fileName: 't.pdf',
    meta: { groundTruth: { table: {
      headers: ['STT', 'Họ và tên', 'Toán', 'Văn'],
      rows: [['1', 'Trần Văn An', '8,5', '7,1'], ['2', 'Lê Thị Bình', '8,5', '9,3']],
    } } },
  };
  const qs = tableQuestions(doc, 5);
  check('không hỏi ô có giá trị trùng trong bảng (8,5)', qs.every((q) => q.expected !== '8,5'), qs.map((q) => q.expected).join('|'));
  check('có hỏi ô giá trị duy nhất', qs.some((q) => ['7,1', '9,3'].includes(q.expected)), qs.map((q) => q.expected).join('|'));
  check('câu hỏi ô bảng nêu đích danh dòng và cột', qs.every((q) => q.question.includes('t.pdf') && /dòng "/.test(q.question)));
}

// --- Tập dữ kiện: THỪA khác MÂU THUẪN ---------------------------------------
/**
 * Đây là phép phân biệt mà cả verdict lẫn cờ cảnh báo dựa vào. Trước khi sửa, run 20260813-151358
 * bật cờ 18/45 câu mà 16 câu trong đó CẢ HAI ĐÚNG — vì gộp "B nói thừa" chung với "A và B nói khác
 * nhau". Bốn phép kiểm dưới đây khoá lại đúng chỗ đó.
 */
{
  const S = (...x) => new Set(x);
  check('hai tập trùng nhau → trùng', soSanhTapDuKien(S('1', '2'), S('1', '2')).loai === 'trung');
  check('B là tập cha của A → thừa, KHÔNG phải mâu thuẫn',
    soSanhTapDuKien(S('625'), S('625', '19', '1642000')).loai === 'thua');
  check('A là tập cha của B → cũng chỉ là thừa',
    soSanhTapDuKien(S('625', '19'), S('625')).loai === 'thua');
  check('mỗi bên có số bên kia không có → mâu thuẫn',
    soSanhTapDuKien(S('12'), S('15')).loai === 'mauthuan');
  check('tập rỗng hai bên → trùng', soSanhTapDuKien(S(), S()).loai === 'trung');
}

// --- Cặp thật đã chấm sai trước đây -----------------------------------------
{
  // TBL-01-Q2: A và B cùng nói "không ghi tên người ký", B kèm thêm năm học. Bản cũ xếp
  // TRƯỢT — KHÁC NHAU chỉ vì B có thêm số. Phải là GIỐNG NHAU.
  const q = { id: 'x', mode: 'chuoi', expected: 'Nguyễn Văn Tưởng', nhan: 'Người ký' };
  const c = soSanhCap(
    q,
    'Bảng tổng hợp kết quả học tập lớp 12C3 không ghi tên người ký cụ thể [3].',
    'Tài liệu (lớp 12C3, học kỳ I, năm học 2024-2025) không hiển thị thông tin người ký [3].'
  );
  check('cùng trượt + một bên nói thừa → GIỐNG NHAU', c.verdict === VERDICT.TRUOT_GIONG, c.verdict);
  check('trường hợp đó ghi nhận là soThua', c.soThua === true);

  const c2 = soSanhCap(q, 'Người ký là 12 ngày phép.', 'Người ký là 15 ngày phép.');
  check('cùng trượt + số mâu thuẫn → KHÁC NHAU', c2.verdict === VERDICT.TRUOT_KHAC, c2.verdict);
}

// --- Câu mở: không chấm đúng/sai, chỉ so dữ kiện ----------------------------
{
  const q = { id: 'm', mode: 'mo', expected: null, nhan: 'Mở' };
  const c = soSanhCap(q, 'Cột Tin học ở mức khá, nổi bật là Vi Văn Thưởng với 9,7.', 'Nhìn chung cột Tin học khá; Vi Văn Thưởng dẫn đầu 9,7.');
  check('câu mở không chấm độ chính xác (hit = null)', c.hitA === null && c.hitB === null);
  check('câu mở cùng dữ kiện → MO_KHOP', c.verdict === VERDICT.MO_KHOP, c.verdict);

  const c2 = soSanhCap(q, 'Nổi bật là Vi Văn Thưởng với 9,7.', 'Nổi bật là Hoàng Thị Ngữ với 9,1.');
  check('câu mở khác dữ kiện → MO_LECH', c2.verdict === VERDICT.MO_LECH, c2.verdict);

  const th = tongHop([c, { ...c2, mode: 'mo' }]);
  check('câu mở không lọt vào mẫu số độ chính xác', th.soCauCoDapAn === 0 && th.soCauMo === 2);
  check('câu mở lệch vẫn kéo kết luận về FAIL', th.ketLuanTaiLap === 'FAIL', th.ketLuanTaiLap);
}

// --- Tên riêng --------------------------------------------------------------
{
  const t = rutTenRieng('Theo Trường THPT Văn Quan, người ký là Nguyễn Văn Tưởng.');
  check('rút được tên riêng nhiều từ', t.size >= 2, [...t].join('|'));
  check('không nhặt chữ đầu câu đứng một mình', ![...t].some((x) => x === 'theo'));
}

// --- Câu suy luận: đáp án phải tính từ ground truth --------------------------
{
  const doc = {
    id: 'S', fileName: 's.pdf',
    meta: { groundTruth: { table: {
      headers: ['STT', 'Họ và tên', 'Toán', 'Văn', 'Học lực'],
      rows: [
        ['1', 'Trần Văn An', '8,0', '7,0', 'Tốt'],
        ['2', 'Lê Thị Bình', '6,0', '5,0', 'Khá'],
        ['3', 'Vũ Văn Cường', '9,0', '4,0', 'Tốt'],
      ],
    } } },
  };
  const qs = cauSuyLuan(doc, 9);
  const lay = (h) => qs.find((q) => q.hoSuyLuan === h);
  check('tổng cột Toán = 23', lay('tinhtoan') && lay('tinhtoan').expected === '23', lay('tinhtoan') && lay('tinhtoan').expected);
  check('không hỏi tổng cột STT', qs.every((q) => !/cột "STT"/.test(q.question)));
  /**
   * Không ghi cứng tên người: câu xếp hạng cố ý lấy cột số CUỐI (trên bảng điểm thật đó là cột ĐTB,
   * cột đáng xếp hạng nhất), nên ghi cứng là test khoá nhầm vào thứ tự cột. Ở đây tự đọc tên cột
   * trong chính câu hỏi rồi kiểm đáp án có đúng là dòng lớn nhất của cột ấy không.
   */
  {
    const q = lay('xephang');
    const ten = q && (q.question.match(/cột "([^"]+)" cao nhất/) || [])[1];
    const ic = doc.meta.groundTruth.table.headers.indexOf(ten);
    const rows = doc.meta.groundTruth.table.rows;
    const gt = rows.map((r) => Number(String(r[ic]).replace(',', '.')));
    const dungRa = rows[gt.indexOf(Math.max(...gt))][1];
    check('xếp hạng trả về đúng dòng cao nhất của chính cột nó hỏi', q && q.expected === dungRa, `${ten} → ${q && q.expected} (đúng: ${dungRa})`);
  }
  check('đếm theo giá trị có sẵn, không tự đặt ngưỡng', lay('demdk') && lay('demdk').expected === '2' && /"Tốt"/.test(lay('demdk').question), lay('demdk') && lay('demdk').expected);
  check('phân tích so tổng hai cột (Toán 23 > Văn 16)', lay('phantich') && lay('phantich').expected === 'Toán', lay('phantich') && lay('phantich').expected);
  check('câu mở không có đáp án', lay('mo') && lay('mo').expected === null && lay('mo').mode === 'mo');
}

// --- Xếp hạng có đồng hạng thì phải BỎ, không đoán --------------------------
{
  const doc = {
    id: 'D', fileName: 'd.pdf',
    meta: { groundTruth: { table: {
      headers: ['STT', 'Họ và tên', 'Toán'],
      rows: [['1', 'Trần Văn An', '8,0'], ['2', 'Lê Thị Bình', '8,0'], ['3', 'Vũ Văn Cường', '5,0']],
    } } },
  };
  const qs = cauSuyLuan(doc, 9);
  check('đồng hạng → không sinh câu xếp hạng', !qs.some((q) => q.hoSuyLuan === 'xephang'), qs.map((q) => q.hoSuyLuan).join('|'));
}

console.log(`\n${loi.length ? '✗' : '✓'} ab-selftest: ${pass} đạt, ${loi.length} hỏng`);
if (loi.length) {
  console.log(loi.join('\n'));
  process.exit(1);
}
