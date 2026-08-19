'use strict';
/**
 * SELF-TEST cho chính bộ kiểm vệ sinh — luật `E-01a`.
 *
 * Nghe hơi vòng vo, nhưng đây đúng là chỗ dễ hỏng nhất: `ve-sinh.js` là dụng cụ đo của dụng cụ đo.
 * Nó hỏng thì mọi lượt chạy đều báo "SẠCH" và ta quay về đúng tình trạng chưa có gì.
 *
 *   node shared/measurement-integrity/selftest.js
 */
const { kiemVeSinh, laChuoiMau } = require('./ve-sinh');
const { cheTaiKhoan, xacNhanDungHe } = require('./dau-van-tay');

let dat = 0;
const hong = [];

function la(ten, dieuKien) {
  if (dieuKien) dat++;
  else hong.push(ten);
}

// ── laChuoiMau: phải CHẶN trạng thái trung gian ──────────────────────────────
la('chặn lời chào trợ lý', laChuoiMau('Xin chào! Tôi là trợ lý của bạn, tôi có thể giúp gì cho bạn?'));
la('chặn lời chào tiếng Anh', laChuoiMau("Hi! I'm your assistant, how can I help?"));
la('chặn "Đang tìm kiếm"', laChuoiMau('Đang tìm kiếm...'));
la('chặn "Loading"', laChuoiMau('Loading'));
la('chặn chuỗi rỗng', laChuoiMau(''));
la('chặn khoảng trắng', laChuoiMau('   '));
la('chặn null', laChuoiMau(null));
la('chặn dấu chấm', laChuoiMau('...'));
la('chặn lỗi sinh câu trả lời', laChuoiMau('Đã có lỗi khi sinh câu trả lời.'));
la('chặn "Vui lòng thử lại"', laChuoiMau('Vui lòng thử lại sau.'));

// ── laChuoiMau: phải CHO QUA văn bản thật ───────────────────────────────────
// Quan trọng ngang phần trên: chặn nhầm câu trả lời thật thì mọi lượt chạy thành INVALIDATED,
// và người ta sẽ tắt phép kiểm này đi.
la('cho qua câu trả lời thật', !laChuoiMau('Tài liệu IMG-14.jpg là một Phiếu thu [1].'));
la('cho qua câu mở đầu bằng "Xin chào" nhưng là nội dung thật',
  !laChuoiMau('Xin chào các bạn, hôm nay trường tổ chức lễ khai giảng năm học mới.'));
la('cho qua câu chứa chữ "đang" ở giữa', !laChuoiMau('Hồ sơ đang chờ duyệt theo quy định tại Điều 5.'));
la('cho qua câu nhắc tới lỗi nhưng là nội dung', !laChuoiMau('Biên bản ghi nhận lỗi kỹ thuật ngày 12/8.'));

// ── kiemVeSinh: trùng liền kề ───────────────────────────────────────────────
{
  const r = kiemVeSinh([
    { id: 'Q1', text: 'Tổng sĩ số 4 khối là 635 em theo bảng trong tài liệu.' },
    { id: 'Q2', text: 'Tổng sĩ số 4 khối là 635 em theo bảng trong tài liệu.' },
  ]);
  la('bắt trùng liền kề', !r.sach && r.canhBao.some((c) => c.loai === 'TRUNG_LIEN_KE' && c.id === 'Q2'));
}
{
  const r = kiemVeSinh([
    { id: 'Q1', text: 'Câu trả lời thứ nhất, nội dung đủ dài để không bị coi là ngắn.' },
    { id: 'Q2', text: 'Câu trả lời thứ hai, nội dung khác hẳn câu đầu tiên hoàn toàn.' },
  ]);
  la('không báo nhầm khi hai câu khác nhau', r.sach);
}
{
  // Trùng KHÔNG liền kề là chuyện bình thường (hai câu hỏi giống nhau ở đầu và cuối batch).
  const r = kiemVeSinh([
    { id: 'Q1', text: 'Nội dung giống nhau nhưng cách xa nhau trong batch.' },
    { id: 'Q2', text: 'Một câu trả lời hoàn toàn khác biệt ở giữa batch này.' },
    { id: 'Q3', text: 'Nội dung giống nhau nhưng cách xa nhau trong batch.' },
  ]);
  la('không bắt trùng cách quãng', !r.canhBao.some((c) => c.loai === 'TRUNG_LIEN_KE'));
}

// ── kiemVeSinh: chuỗi mẫu ───────────────────────────────────────────────────
{
  const r = kiemVeSinh([
    { id: 'Q1', text: 'Một câu trả lời thật, đủ dài để qua phép kiểm độ dài.' },
    { id: 'Q2', text: 'Xin chào! Tôi là trợ lý của bạn, tôi có thể giúp gì cho bạn?' },
  ]);
  la('bắt lời chào trong batch', !r.sach && r.canhBao.some((c) => c.loai === 'CHUOI_MAU' && c.id === 'Q2'));
}

// ── kiemVeSinh: ngắn bất thường ─────────────────────────────────────────────
{
  const daiBinhThuong = 'x'.repeat(400);
  const mau = [];
  for (let i = 1; i <= 6; i++) mau.push({ id: 'Q' + i, text: daiBinhThuong + i });
  mau.push({ id: 'Q7', text: 'ngắn' });
  const r = kiemVeSinh(mau);
  la('bắt mẫu ngắn bất thường', r.canhBao.some((c) => c.loai === 'NGAN_BAT_THUONG' && c.id === 'Q7'));
}
{
  // Dưới ngưỡng tối thiểu thì trung vị vô nghĩa — không được báo bừa.
  const r = kiemVeSinh([
    { id: 'Q1', text: 'x'.repeat(400) },
    { id: 'Q2', text: 'ngắn' },
  ]);
  la('không kiểm độ dài khi mẫu quá ít', !r.canhBao.some((c) => c.loai === 'NGAN_BAT_THUONG'));
}

// ── kiemVeSinh: batch sạch ──────────────────────────────────────────────────
{
  const mau = [];
  for (let i = 1; i <= 8; i++) mau.push({ id: 'Q' + i, text: `Câu trả lời số ${i} với nội dung riêng biệt và đủ dài.` });
  const r = kiemVeSinh(mau);
  la('batch sạch thì báo sạch', r.sach && r.soCanhBao === 0);
  la('tomTat có dạng đọc được', /SẠCH/.test(r.tomTat()));
}
{
  const r = kiemVeSinh([]);
  la('mảng rỗng không nổ', r.sach === true && r.tongMau === 0);
}

// ── che tài khoản ───────────────────────────────────────────────────────────
la('che email giữ đuôi domain', cheTaiKhoan('nguyenvana@example.com') === 'ngu***@example.com');
la('che chuỗi không phải email', cheTaiKhoan('admin') === 'adm***');
la('che rỗng', cheTaiKhoan('') === '(không rõ)');

// ── xác nhận đúng hệ ────────────────────────────────────────────────────────
la('khớp hệ thì không ném', xacNhanDungHe('https://a.test', 'https://a.test/').khop === true);
la('bỏ qua khi không khai báo dự kiến', xacNhanDungHe('https://a.test', null).khop === null);
{
  let nem = false;
  try { xacNhanDungHe('https://a.test', 'https://b.test'); } catch { nem = true; }
  la('lệch hệ thì NÉM lỗi', nem);
}

// ── kết quả ─────────────────────────────────────────────────────────────────
if (hong.length) {
  console.error(`✗ measurement-integrity selftest: ${dat} đạt, ${hong.length} HỎNG`);
  for (const h of hong) console.error('   - ' + h);
  process.exit(1);
}
console.log(`✓ measurement-integrity selftest: ${dat} đạt, 0 hỏng`);
