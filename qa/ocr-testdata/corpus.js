/**
 * corpus.js — Sinh nội dung văn bản hành chính/giáo dục tiếng Việt kèm ground truth.
 *
 * Nguyên tắc: nội dung được sinh TRƯỚC dưới dạng dữ liệu có cấu trúc, sau đó mới render
 * ra ảnh/PDF. Nhờ vậy ground truth là chính xác tuyệt đối theo cách xây dựng, không phải
 * do người nhập tay — điều kiện bắt buộc để chấm CER/WER tự động.
 *
 * Mọi thứ đều xác định theo seed: cùng seed luôn cho ra cùng văn bản.
 */

'use strict';

// ---------------------------------------------------------------------------
// PRNG xác định (mulberry32)
// ---------------------------------------------------------------------------
function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const pickN = (rng, arr, n) => {
  const copy = arr.slice();
  const out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
  return out;
};
const intBetween = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

// ---------------------------------------------------------------------------
// Kho dữ liệu tiếng Việt
// ---------------------------------------------------------------------------
const SO_GD = 'SỞ GIÁO DỤC VÀ ĐÀO TẠO LẠNG SƠN';

const TRUONG = [
  'TRƯỜNG THCS VŨ LĂNG', 'TRƯỜNG TIỂU HỌC TÂN TRI', 'TRƯỜNG THPT CHUYÊN CHU VĂN AN',
  'TRƯỜNG THCS HỮU LŨNG', 'TRƯỜNG TIỂU HỌC ĐỒNG ĐĂNG', 'TRƯỜNG THPT BẮC SƠN',
  'TRƯỜNG PTDTNT THCS BÌNH GIA', 'TRƯỜNG THCS CHI LĂNG', 'TRƯỜNG TIỂU HỌC MẪU SƠN',
  'TRƯỜNG THPT VĂN QUAN', 'TRƯỜNG THCS TRÀNG ĐỊNH', 'TRƯỜNG TIỂU HỌC LỘC BÌNH',
  'TRƯỜNG THPT ĐÌNH LẬP', 'TRƯỜNG THCS CAO LỘC', 'TRƯỜNG PTDTBT TIỂU HỌC NÀ SẦM',
  'TRƯỜNG THPT HOÀNG VĂN THỤ', 'TRƯỜNG THCS NGUYỄN ĐÌNH CHIỂU',
  'TRƯỜNG TIỂU HỌC KỲ LỪA', 'TRƯỜNG THPT VIỆT BẮC', 'TRƯỜNG THCS TAM THANH'
];

const HO_TEN = [
  'Nguyễn Thị Phượng', 'Trần Văn Đức', 'Lê Hữu Thọ', 'Phạm Thị Mỹ Duyên', 'Hoàng Văn Cường',
  'Vũ Thị Ngọc Ánh', 'Đặng Quốc Tuấn', 'Bùi Thị Hường', 'Đỗ Minh Khôi', 'Ngô Thị Bích Liễu',
  'Dương Văn Sửu', 'Lý Thị Kim Oanh', 'Trịnh Xuân Nghĩa', 'Mai Thị Lựu', 'Phan Đình Trứ',
  'Hà Thị Tuyết Nhung', 'Chu Văn Lượng', 'Tạ Thị Ửng', 'Nông Văn Sỹ', 'Hoàng Thị Nữ',
  'Vi Văn Thưởng', 'Lâm Thị Sửu', 'Đinh Công Tráng', 'Lương Thị Ửng', 'Triệu Văn Ngữ',
  'Nguyễn Thị Tường Vi', 'Trần Đức Hữu', 'Lê Thị Ngữ', 'Phùng Văn Ổn', 'Cao Thị Ửu',
  'Bế Văn Cường', 'Hoàng Thị Ngữ', 'Nguyễn Hữu Ước', 'Trần Thị Tửu', 'Lê Văn Ửng',
  'Đàm Thị Ngọc Tú', 'Hứa Văn Đường', 'La Thị Ưng', 'Chu Thị Nữ', 'Nguyễn Văn Tưởng'
];

const MON_HOC = [
  'Ngữ văn', 'Toán học', 'Tiếng Anh', 'Vật lí', 'Hoá học', 'Sinh học', 'Lịch sử',
  'Địa lí', 'Giáo dục công dân', 'Tin học', 'Công nghệ', 'Thể dục', 'Âm nhạc', 'Mĩ thuật',
  'Hoạt động trải nghiệm'
];

const LOP = ['6A1', '6A2', '7B1', '7B2', '8C1', '8C2', '9D1', '9D2', '10A1', '11B2', '12C3', '5A'];

const CHUC_VU = [
  'HIỆU TRƯỞNG', 'PHÓ HIỆU TRƯỞNG', 'TRƯỞNG PHÒNG', 'PHÓ TRƯỞNG PHÒNG',
  'TỔ TRƯỞNG CHUYÊN MÔN', 'CHỦ TỊCH CÔNG ĐOÀN'
];

const LY_DO_NGHI = [
  'bị sốt cao phải đi khám tại Trung tâm Y tế huyện',
  'gia đình có việc hiếu ở quê nội',
  'phải đưa mẹ đi tái khám tại Bệnh viện Đa khoa tỉnh',
  'bị đau răng, phải điều trị tại phòng khám nha khoa',
  'tham gia giải bóng đá học sinh cấp tỉnh',
  'nhà bị ngập do mưa lũ, đường đi lại khó khăn',
  'phải về quê ngoại dự lễ giỗ tổ',
  'bị tai nạn xe đạp nhẹ, cần nghỉ dưỡng sức'
];

const NOI_DUNG_HOP = [
  'Đánh giá kết quả thực hiện nhiệm vụ năm học và triển khai phương hướng học kỳ tiếp theo',
  'Xét duyệt danh sách học sinh được miễn giảm học phí theo Nghị định 81/2021/NĐ-CP',
  'Thống nhất phương án tổ chức kỳ thi khảo sát chất lượng đầu năm học',
  'Triển khai công tác bồi dưỡng thường xuyên cho cán bộ quản lý và giáo viên',
  'Rà soát cơ sở vật chất, thiết bị dạy học chuẩn bị cho năm học mới',
  'Xây dựng kế hoạch chuyển đổi số và ứng dụng công nghệ thông tin trong quản lý'
];

const CAN_CU = [
  'Căn cứ Luật Giáo dục số 43/2019/QH14 ngày 14 tháng 6 năm 2019',
  'Căn cứ Thông tư số 32/2020/TT-BGDĐT ngày 15 tháng 9 năm 2020 của Bộ Giáo dục và Đào tạo ban hành Điều lệ trường trung học cơ sở, trường trung học phổ thông',
  'Căn cứ Thông tư số 22/2021/TT-BGDĐT ngày 20 tháng 7 năm 2021 quy định về đánh giá học sinh trung học cơ sở và học sinh trung học phổ thông',
  'Căn cứ Quyết định số 2159/QĐ-BGDĐT về khung kế hoạch thời gian năm học 2025-2026',
  'Xét đề nghị của Tổ trưởng chuyên môn và Hội đồng thi đua khen thưởng nhà trường'
];

const HOC_LUC = ['Tốt', 'Khá', 'Đạt', 'Chưa đạt'];
const HANH_KIEM = ['Tốt', 'Khá', 'Đạt', 'Cần cố gắng'];

/**
 * Các chuỗi "bẫy" OCR: cặp ký tự dễ nhầm, dấu tiếng Việt hiếm, số có phân cách.
 * Được chèn tự nhiên vào phần Ghi chú để phát hiện lỗi nhận dạng tinh vi.
 */
const BAY_OCR = [
  'Mã hồ sơ: IL1O0O-l1I0 (phân biệt chữ l, I và số 1, 0)',
  'Tổng kinh phí: 1.234.567 đồng, tương đương 1,5% dự toán năm',
  'Các tổ trưởng lưu ý: chữ "ữ" trong "cứu", "ự" trong "sự", "ổ" trong "tổ", "ố" trong "số"',
  'Số hiệu: QĐ-UBND/2026-rn/m (chú ý cặp rn và m)',
  'Nhiệt độ phòng máy duy trì 25°C ± 2°C, độ ẩm ≤ 60%',
  'Diện tích: 1.024 m², kinh phí 987.654 đồng/tháng',
  'Liên hệ: (0205) 3.812.345 — Email: vanphong@langson.edu.vn',
  'Tỉ lệ đạt: 98,75% (chín mươi tám phẩy bảy mươi lăm phần trăm)'
];

const DIA_DANH = ['Lạng Sơn', 'Hữu Lũng', 'Bắc Sơn', 'Chi Lăng', 'Văn Quan', 'Cao Lộc', 'Tràng Định'];

// ---------------------------------------------------------------------------
// Tiện ích
// ---------------------------------------------------------------------------
function vnDate(rng) {
  const d = intBetween(rng, 1, 28);
  const m = intBetween(rng, 1, 12);
  const y = pick(rng, [2024, 2025, 2026]);
  return { d, m, y, text: `ngày ${String(d).padStart(2, '0')} tháng ${String(m).padStart(2, '0')} năm ${y}`,
           short: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}` };
}

function money(rng) {
  const n = intBetween(rng, 100, 9999) * 1000;
  return n.toLocaleString('vi-VN');
}

// ---------------------------------------------------------------------------
// Bộ dựng từng loại văn bản. Mỗi hàm trả về object có cấu trúc.
// ---------------------------------------------------------------------------
const BUILDERS = {
  THONGBAO(rng) {
    const date = vnDate(rng);
    const noiDung = pick(rng, [
      'tổ chức kỳ thi khảo sát chất lượng học kỳ I',
      'lịch nghỉ Tết Nguyên đán và trực bảo vệ cơ quan',
      'triển khai tiêm chủng vắc xin phòng bệnh cho học sinh',
      'thu các khoản đầu năm học theo quy định',
      'tổ chức Hội khoẻ Phù Đổng cấp trường'
    ]);
    return {
      docType: 'THONGBAO',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      docNumber: `Số: ${intBetween(rng, 10, 499)}/TB-NT`,
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'THÔNG BÁO',
      subtitle: `Về việc ${noiDung}`,
      paragraphs: [
        `Thực hiện kế hoạch nhiệm vụ năm học ${date.y}-${date.y + 1}, nhà trường thông báo tới toàn thể cán bộ, giáo viên, nhân viên và học sinh về việc ${noiDung} như sau:`
      ],
      sections: [
        { heading: '1. Thời gian và địa điểm',
          items: [`Thời gian: từ ${date.short} đến ${String(Math.min(date.d + 5, 28)).padStart(2, '0')}/${String(date.m).padStart(2, '0')}/${date.y}`,
                  `Địa điểm: Hội trường tầng 2, khu nhà A`] },
        { heading: '2. Thành phần tham dự',
          items: ['Ban Giám hiệu nhà trường', 'Toàn thể giáo viên chủ nhiệm các khối lớp',
                  `Đại diện Ban Chấp hành Công đoàn và Đoàn Thanh niên`] },
        { heading: '3. Tổ chức thực hiện',
          items: [`Giao đồng chí ${pick(rng, HO_TEN)} chịu trách nhiệm chuẩn bị cơ sở vật chất`,
                  'Các tổ chuyên môn báo cáo danh sách trước 03 ngày làm việc'] }
      ],
      note: pick(rng, BAY_OCR),
      signer: { role: pick(rng, CHUC_VU), name: pick(rng, HO_TEN) }
    };
  },

  QUYETDINH(rng) {
    const date = vnDate(rng);
    const truong = pick(rng, TRUONG);
    return {
      docType: 'QUYETDINH',
      org: { top: SO_GD, sub: truong },
      docNumber: `Số: ${intBetween(rng, 100, 899)}/QĐ-NT`,
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'QUYẾT ĐỊNH',
      subtitle: `Về việc khen thưởng học sinh đạt thành tích cao năm học ${date.y}-${date.y + 1}`,
      preamble: pickN(rng, CAN_CU, 3),
      authority: `HIỆU TRƯỞNG ${truong}`,
      sections: [
        { heading: 'Điều 1.',
          items: [`Khen thưởng ${intBetween(rng, 5, 45)} học sinh đã đạt thành tích xuất sắc trong kỳ thi học sinh giỏi cấp tỉnh (có danh sách kèm theo).`] },
        { heading: 'Điều 2.',
          items: [`Mức thưởng: ${money(rng)} đồng/học sinh, trích từ nguồn quỹ khen thưởng của nhà trường.`] },
        { heading: 'Điều 3.',
          items: [`Các ông (bà) Tổ trưởng chuyên môn, Kế toán, Thủ quỹ và các học sinh có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này.`] }
      ],
      note: pick(rng, BAY_OCR),
      signer: { role: 'HIỆU TRƯỞNG', name: pick(rng, HO_TEN) }
    };
  },

  BIENBAN(rng) {
    const date = vnDate(rng);
    const members = pickN(rng, HO_TEN, 4);
    return {
      docType: 'BIENBAN',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      docNumber: `Số: ${intBetween(rng, 1, 60)}/BB-HĐ`,
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'BIÊN BẢN HỌP',
      subtitle: pick(rng, NOI_DUNG_HOP),
      paragraphs: [
        `Hôm nay, vào hồi ${intBetween(rng, 7, 16)} giờ ${pick(rng, ['00', '15', '30', '45'])} phút, ${date.text}, tại phòng họp nhà trường đã diễn ra cuộc họp với nội dung nêu trên.`
      ],
      sections: [
        { heading: 'I. Thành phần tham dự',
          items: members.map((m, i) => `${i === 0 ? 'Chủ trì' : i === 1 ? 'Thư ký' : 'Thành viên'}: ${m}`) },
        { heading: 'II. Nội dung cuộc họp',
          items: [
            `Đồng chí ${members[0]} thông qua dự thảo kế hoạch và báo cáo tình hình thực hiện.`,
            `Hội nghị thảo luận, có ${intBetween(rng, 3, 12)} lượt ý kiến phát biểu, tập trung vào công tác chuyên môn.`,
            `Kết quả biểu quyết: ${intBetween(rng, 15, 40)}/${intBetween(rng, 41, 45)} thành viên nhất trí, đạt tỉ lệ trên 90%.`
          ] },
        { heading: 'III. Kết luận',
          items: ['Thống nhất thông qua toàn văn kế hoạch đã trình.',
                  'Giao bộ phận chuyên môn hoàn thiện văn bản trong 05 ngày làm việc.'] }
      ],
      note: pick(rng, BAY_OCR),
      closing: `Cuộc họp kết thúc vào hồi ${intBetween(rng, 10, 18)} giờ cùng ngày. Biên bản đã được đọc lại cho toàn thể thành viên nghe và nhất trí thông qua.`,
      dualSign: { left: { role: 'THƯ KÝ', name: members[1] }, right: { role: 'CHỦ TRÌ', name: members[0] } }
    };
  },

  DONXIN(rng) {
    const date = vnDate(rng);
    const hs = pick(rng, HO_TEN);
    const lop = pick(rng, LOP);
    const soNgay = intBetween(rng, 1, 5);
    return {
      docType: 'DONXIN',
      republic: true,
      title: 'ĐƠN XIN PHÉP NGHỈ HỌC',
      recipients: [`Kính gửi: Ban Giám hiệu ${pick(rng, TRUONG)}`,
                   `Đồng kính gửi: Giáo viên chủ nhiệm lớp ${lop}`],
      paragraphs: [
        `Tên tôi là: ${pick(rng, HO_TEN)}`,
        `Là phụ huynh của em: ${hs}, học sinh lớp ${lop}`,
        `Tôi làm đơn này xin phép cho con tôi được nghỉ học ${soNgay} ngày, kể từ ${date.short}.`,
        `Lý do: cháu ${pick(rng, LY_DO_NGHI)}.`,
        `Gia đình xin cam kết sẽ hướng dẫn cháu học bù đầy đủ chương trình trong thời gian nghỉ.`,
        `Kính mong nhà trường và cô giáo chủ nhiệm xem xét, tạo điều kiện giúp đỡ.`,
        `Tôi xin chân thành cảm ơn!`
      ],
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      signer: { role: 'NGƯỜI LÀM ĐƠN', name: pick(rng, HO_TEN) }
    };
  },

  PHIEUTHU(rng) {
    const date = vnDate(rng);
    const amount = money(rng);
    return {
      docType: 'PHIEUTHU',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      docNumber: `Quyển số: ${intBetween(rng, 1, 20)} — Số: ${String(intBetween(rng, 1, 999)).padStart(4, '0')}`,
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'PHIẾU THU',
      paragraphs: [
        `Họ tên người nộp tiền: ${pick(rng, HO_TEN)}`,
        `Địa chỉ: Thôn ${pick(rng, ['Nà Sầm', 'Bản Mạc', 'Khòn Sli', 'Pò Đứa', 'Nà Rào'])}, xã ${pick(rng, DIA_DANH)}`,
        `Lý do nộp: ${pick(rng, ['Nộp học phí học kỳ I', 'Nộp tiền bảo hiểm y tế học sinh', 'Nộp tiền đồng phục và sách giáo khoa', 'Nộp quỹ hoạt động Đoàn - Đội'])}`,
        `Số tiền: ${amount} đồng`,
        `Kèm theo: 01 bản chứng từ gốc`
      ],
      note: `Số tiền bằng chữ phải khớp với số tiền bằng số: ${amount} đồng`,
      dualSign: { left: { role: 'NGƯỜI NỘP TIỀN', name: '' }, right: { role: 'KẾ TOÁN', name: pick(rng, HO_TEN) } }
    };
  },

  CONGVAN(rng) {
    const date = vnDate(rng);
    return {
      docType: 'CONGVAN',
      org: { top: 'UBND TỈNH LẠNG SƠN', sub: SO_GD },
      docNumber: `Số: ${intBetween(rng, 1000, 3999)}/SGDĐT-VP`,
      subject: 'V/v hướng dẫn triển khai nhiệm vụ chuyển đổi số',
      place: `Lạng Sơn, ${date.text}`,
      title: '',
      recipients: ['Kính gửi:', '- Trưởng phòng Giáo dục và Đào tạo các huyện, thành phố;',
                   '- Hiệu trưởng các trường THPT, PTDTNT trực thuộc.'],
      paragraphs: [
        `Thực hiện Kế hoạch số ${intBetween(rng, 100, 299)}/KH-UBND ngày ${date.short} của Ủy ban nhân dân tỉnh về chuyển đổi số ngành giáo dục, Sở Giáo dục và Đào tạo đề nghị các đơn vị triển khai một số nội dung sau:`
      ],
      sections: [
        { heading: '1. Về hạ tầng kỹ thuật',
          items: ['Rà soát, nâng cấp đường truyền Internet bảo đảm tốc độ tối thiểu 100 Mbps.',
                  'Bảo đảm mỗi phòng học có ít nhất 01 thiết bị trình chiếu hoạt động ổn định.'] },
        { heading: '2. Về dữ liệu và học liệu',
          items: ['Cập nhật đầy đủ hồ sơ học sinh lên hệ thống cơ sở dữ liệu ngành trước ngày 30 hằng tháng.',
                  'Xây dựng kho học liệu số dùng chung của đơn vị, tối thiểu 50 bài giảng điện tử.'] },
        { heading: '3. Về nhân lực',
          items: [`Cử cán bộ tham gia tập huấn tại Trung tâm Tin học, thời gian ${date.short}.`] }
      ],
      note: pick(rng, BAY_OCR),
      closing: 'Nhận được Công văn này, đề nghị các đơn vị nghiêm túc triển khai thực hiện. Trong quá trình thực hiện nếu có vướng mắc, đề nghị phản ánh về Sở để được hướng dẫn.',
      signer: { role: 'KT. GIÁM ĐỐC\nPHÓ GIÁM ĐỐC', name: pick(rng, HO_TEN) }
    };
  },

  BAOCAO(rng) {
    const date = vnDate(rng);
    const tong = intBetween(rng, 380, 1250);
    const gv = intBetween(rng, 25, 78);
    return {
      docType: 'BAOCAO',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      docNumber: `Số: ${intBetween(rng, 10, 199)}/BC-NT`,
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'BÁO CÁO',
      subtitle: `Kết quả thực hiện nhiệm vụ năm học ${date.y}-${date.y + 1}`,
      paragraphs: [
        `Tổng số học sinh toàn trường là ${tong.toLocaleString('vi-VN')} em, chia thành ${intBetween(rng, 12, 32)} lớp. Tổng số cán bộ, giáo viên, nhân viên là ${gv} người, trong đó ${intBetween(rng, 20, gv)} người đạt chuẩn trình độ đào tạo trở lên.`
      ],
      table: {
        caption: 'Bảng 1. Kết quả xếp loại học lực học kỳ I',
        headers: ['STT', 'Khối lớp', 'Sĩ số', 'Tốt', 'Khá', 'Đạt', 'Chưa đạt', 'Tỉ lệ đạt (%)'],
        rows: ['6', '7', '8', '9'].map((k, i) => {
          const si = intBetween(rng, 80, 220);
          const tot = intBetween(rng, 10, Math.floor(si * 0.3));
          const kha = intBetween(rng, 20, Math.floor(si * 0.4));
          const dat = si - tot - kha - 2;
          return [String(i + 1), `Khối ${k}`, String(si), String(tot), String(kha), String(dat), '2',
                  ((si - 2) / si * 100).toFixed(2).replace('.', ',')];
        })
      },
      sections: [
        { heading: 'II. Đánh giá chung',
          items: ['Chất lượng giáo dục đại trà được giữ vững, tỉ lệ học sinh chưa đạt giảm so với năm học trước.',
                  'Công tác bồi dưỡng học sinh giỏi đạt kết quả khích lệ ở các môn Toán học, Ngữ văn và Tiếng Anh.'] },
        { heading: 'III. Kiến nghị, đề xuất',
          items: [`Đề nghị cấp trên bổ sung ${intBetween(rng, 2, 8)} biên chế giáo viên còn thiếu.`,
                  `Đề nghị cấp kinh phí sửa chữa phòng học bộ môn, dự toán ${money(rng)} đồng.`] }
      ],
      note: pick(rng, BAY_OCR),
      signer: { role: 'HIỆU TRƯỞNG', name: pick(rng, HO_TEN) }
    };
  },

  // --- Các loại thiên về bảng biểu ---
  DANHSACH(rng) {
    const date = vnDate(rng);
    const lop = pick(rng, LOP);
    const n = intBetween(rng, 10, 16);
    const names = pickN(rng, HO_TEN, Math.min(n, HO_TEN.length));
    return {
      docType: 'DANHSACH',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'DANH SÁCH HỌC SINH',
      subtitle: `Lớp ${lop} — Năm học ${date.y}-${date.y + 1}`,
      table: {
        caption: `Danh sách lớp ${lop}`,
        headers: ['STT', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Dân tộc', 'Nơi ở hiện tại', 'Ghi chú'],
        rows: names.map((nm, i) => [
          String(i + 1), nm,
          `${String(intBetween(rng, 1, 28)).padStart(2, '0')}/${String(intBetween(rng, 1, 12)).padStart(2, '0')}/${2010 + intBetween(rng, 0, 4)}`,
          pick(rng, ['Nam', 'Nữ']),
          pick(rng, ['Kinh', 'Tày', 'Nùng', 'Dao', 'Mông', 'Sán Chay']),
          `Thôn ${pick(rng, ['Nà Sầm', 'Bản Mạc', 'Khòn Sli', 'Pò Đứa', 'Nà Rào', 'Bó Củng'])}`,
          pick(rng, ['', '', 'Hộ nghèo', 'Khuyết tật', 'Con thương binh', ''])
        ])
      },
      note: pick(rng, BAY_OCR),
      signer: { role: 'GIÁO VIÊN CHỦ NHIỆM', name: pick(rng, HO_TEN) }
    };
  },

  BANGDIEM(rng) {
    const date = vnDate(rng);
    const lop = pick(rng, LOP);
    const mons = pickN(rng, MON_HOC, 6);
    const n = intBetween(rng, 9, 14);
    const names = pickN(rng, HO_TEN, Math.min(n, HO_TEN.length));
    return {
      docType: 'BANGDIEM',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'BẢNG TỔNG HỢP KẾT QUẢ HỌC TẬP',
      subtitle: `Lớp ${lop} — Học kỳ I, năm học ${date.y}-${date.y + 1}`,
      table: {
        caption: `Bảng điểm lớp ${lop}`,
        headers: ['STT', 'Họ và tên', ...mons, 'ĐTB', 'Học lực', 'Hạnh kiểm'],
        rows: names.map((nm, i) => {
          const diem = mons.map(() => (intBetween(rng, 40, 100) / 10).toFixed(1).replace('.', ','));
          const tb = (diem.reduce((s, d) => s + parseFloat(d.replace(',', '.')), 0) / diem.length).toFixed(1).replace('.', ',');
          return [String(i + 1), nm, ...diem, tb, pick(rng, HOC_LUC), pick(rng, HANH_KIEM)];
        })
      },
      note: 'Điểm trung bình được làm tròn đến một chữ số thập phân, dùng dấu phẩy làm dấu thập phân.',
      signer: { role: 'GIÁO VIÊN CHỦ NHIỆM', name: pick(rng, HO_TEN) }
    };
  },

  THOIKHOABIEU(rng) {
    const date = vnDate(rng);
    const lop = pick(rng, LOP);
    const thu = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return {
      docType: 'THOIKHOABIEU',
      org: { top: SO_GD, sub: pick(rng, TRUONG) },
      place: `${pick(rng, DIA_DANH)}, ${date.text}`,
      title: 'THỜI KHOÁ BIỂU',
      subtitle: `Lớp ${lop} — Áp dụng từ ${date.short}`,
      table: {
        caption: `Thời khoá biểu lớp ${lop}`,
        headers: ['Tiết', ...thu],
        rows: [1, 2, 3, 4, 5].map(t => [String(t), ...thu.map(() => pick(rng, MON_HOC))])
      },
      note: 'Tiết 1 bắt đầu lúc 7 giờ 15 phút. Mỗi tiết 45 phút, nghỉ giữa giờ 20 phút sau tiết 2.',
      signer: { role: 'PHÓ HIỆU TRƯỞNG', name: pick(rng, HO_TEN) }
    };
  }
};

const DOC_TYPES = Object.keys(BUILDERS);
const TABLE_TYPES = ['DANHSACH', 'BANGDIEM', 'THOIKHOABIEU', 'BAOCAO'];
const SHORT_TYPES = ['DONXIN', 'PHIEUTHU', 'BIENBAN'];

// ---------------------------------------------------------------------------
// Serialise nội dung sang plain text theo ĐÚNG thứ tự đọc khi render.
// Đây chính là ground truth dùng để chấm.
// ---------------------------------------------------------------------------
function toPlainText(doc) {
  const L = [];
  if (doc.republic) { L.push('CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM'); L.push('Độc lập - Tự do - Hạnh phúc'); }
  if (doc.org) { L.push(doc.org.top); if (doc.org.sub) L.push(doc.org.sub); }
  if (doc.docNumber) L.push(doc.docNumber);
  if (doc.subject) L.push(doc.subject);
  if (doc.place) L.push(doc.place);
  if (doc.title) L.push(doc.title);
  if (doc.subtitle) L.push(doc.subtitle);
  if (doc.recipients) doc.recipients.forEach(r => L.push(r));
  if (doc.preamble) doc.preamble.forEach(p => L.push(p + ';'));
  if (doc.authority) L.push(doc.authority);
  if (doc.paragraphs) doc.paragraphs.forEach(p => L.push(p));
  if (doc.sections) doc.sections.forEach(s => { L.push(s.heading); s.items.forEach(i => L.push(i)); });
  if (doc.table) {
    if (doc.table.caption) L.push(doc.table.caption);
    L.push(doc.table.headers.join(' '));
    doc.table.rows.forEach(r => L.push(r.join(' ')));
  }
  if (doc.closing) L.push(doc.closing);
  if (doc.note) L.push('Ghi chú: ' + doc.note);
  if (doc.signer) { L.push(doc.signer.role.replace(/\n/g, ' ')); if (doc.signer.name) L.push(doc.signer.name); }
  if (doc.dualSign) {
    L.push(doc.dualSign.left.role); if (doc.dualSign.left.name) L.push(doc.dualSign.left.name);
    L.push(doc.dualSign.right.role); if (doc.dualSign.right.name) L.push(doc.dualSign.right.name);
  }
  return L.filter(Boolean).join('\n');
}

/**
 * Trích các "sự kiện then chốt" — chuỗi bắt buộc phải xuất hiện đúng trong kết quả bóc tách.
 * Đây là thước đo dễ giải thích nhất khi log bug: "số 1.234.567 bị đọc thành 1.234.561".
 */
function keyFacts(doc) {
  const facts = [];
  const push = (label, value) => { if (value && String(value).trim()) facts.push({ label, value: String(value).trim() }); };
  if (doc.docNumber) push('Số hiệu văn bản', doc.docNumber.replace(/^Số:\s*/, ''));
  if (doc.title) push('Tên loại văn bản', doc.title);
  if (doc.signer && doc.signer.name) push('Người ký', doc.signer.name);
  if (doc.dualSign) { push('Người ký (trái)', doc.dualSign.left.name); push('Người ký (phải)', doc.dualSign.right.name); }
  if (doc.place) push('Địa danh và ngày tháng', doc.place);
  // mọi cụm số có phân cách nghìn hoặc thập phân đều là điểm dễ sai của OCR
  const raw = toPlainText(doc);
  const nums = raw.match(/\d{1,3}(?:[.,]\d{3})+(?:,\d+)?|\d+,\d+%?|\d{2}\/\d{2}\/\d{4}/g) || [];
  [...new Set(nums)].slice(0, 8).forEach(n => push('Chuỗi số', n));
  return facts;
}

/**
 * Sinh một văn bản theo seed. `constraint` giới hạn nhóm loại văn bản
 * (vd category bảng chỉ lấy loại có bảng, viết tay lấy loại ngắn).
 */
function buildDoc(seed, constraint) {
  const rng = makeRng(seed);
  let pool = DOC_TYPES;
  if (constraint === 'table') pool = TABLE_TYPES;
  else if (constraint === 'short') pool = SHORT_TYPES;
  const docType = pool[seed % pool.length];
  const doc = BUILDERS[docType](rng);
  const plainText = toPlainText(doc);
  return {
    doc,
    groundTruth: {
      plainText,
      lines: plainText.split('\n'),
      charCount: plainText.length,
      wordCount: plainText.split(/\s+/).filter(Boolean).length,
      table: doc.table ? { caption: doc.table.caption, headers: doc.table.headers, rows: doc.table.rows,
                           cellCount: doc.table.headers.length + doc.table.rows.reduce((n, r) => n + r.length, 0) } : null,
      keyFacts: keyFacts(doc)
    }
  };
}

module.exports = { buildDoc, toPlainText, keyFacts, makeRng, DOC_TYPES, TABLE_TYPES, SHORT_TYPES };
