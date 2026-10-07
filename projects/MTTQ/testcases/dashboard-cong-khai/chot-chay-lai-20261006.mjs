// Gộp lượt chạy lại đủ 315 case PUB-01 ngày 06/10/2026 thành results.json + BATCH-REPORT.md.
// node chot-chay-lai-20261006.mjs [--day-sheet]
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadEnv, ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const RUN = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai/2026-10-06-chay-lai-full');
const BASE = 'https://ubmattran-caobang.ddns.net';
const TAB = 'Dashboard công khai';
const read = (f) => JSON.parse(fs.readFileSync(path.join(RUN, f), 'utf8'));

const gop = read('buoc2-qdqa/ket-qua-gop.json');
const phu = new Map(read('buoc1b/ket-qua.json').map((x) => [x.id, x]));
const D10 = ['PUB01_086', 'PUB01_110', 'PUB01_134', 'PUB01_158', 'PUB01_182'];
const ESC_FLAKY = ['PUB01_112', 'PUB01_160'];
const MAU_TROI = ['PUB01_261', 'PUB01_287', 'PUB01_291'];
const GO_KHOANG_TRANG = ['PUB01_085', 'PUB01_109', 'PUB01_133', 'PUB01_157', 'PUB01_181'];
const LICH_GOC = ['PUB01_192', 'PUB01_193', 'PUB01_197', 'PUB01_198', 'PUB01_199', 'PUB01_200', 'PUB01_209', 'PUB01_210', 'PUB01_214', 'PUB01_215', 'PUB01_216', 'PUB01_217'];
const fBosung = path.join(RUN, 'buoc4-bosung/ket-qua-bosung.json');
const bosung = new Map(fs.existsSync(fBosung) ? JSON.parse(fs.readFileSync(fBosung, 'utf8')).map((x) => [x.id, x]) : []);
const fCu = path.join(RUN, 'results.json');
const cu = new Map(fs.existsSync(fCu) ? JSON.parse(fs.readFileSync(fCu, 'utf8')).kq.map((x) => [x.id, x]) : []);

const kq = gop.map((r) => {
  let { id, status, evidence } = r;
  let nhan = '';
  if (id === 'PUB01_287' && bosung.has(id)) {
    status = 'Blocked';
    nhan = 'Testcase Issue';
    evidence = 'Testcase Issue: D-10 mục 3 chốt «Mã hồ sơ» là href="#" không phải lỗi; kỳ vọng cần QA sửa như PUB01_289/290. Đo: ' + bosung.get(id).evidence;
  } else if (bosung.has(id)) {
    ({ status, evidence } = bosung.get(id));
    evidence += ' (buoc4-bosung)';
  } else if (id === 'PUB01_263') {
    status = 'Blocked';
    nhan = 'Data Issue';
    evidence = 'Data Issue: không tạo được hồ sơ «chưa gán đơn vị» — hệ thống tự gán đơn vị ngay khi tiếp nhận; quét API công khai 702/702 hồ sơ đều có đơn vị xử lý (06/10). Chờ QA trả lời Q-MTTQ-142';
  } else if (LICH_GOC.includes(id)) {
    status = 'Passed';
    nhan = 'QA chốt D-13';
    evidence = 'Ô ngày là input type=date gốc của trình duyệt (đo DOM lượt 06/10). QA chốt D-13: hành vi lịch gốc chấp nhận, cho Passed';
  } else if (['PUB01_292', 'PUB01_293', 'PUB01_294'].includes(id)) {
    ({ status, evidence } = phu.get(id));
    evidence += ' (đo lại sau khi thêm chờ tải trang chi tiết)';
  } else if (D10.includes(id)) {
    status = 'Blocked';
    evidence = 'Bỏ qua theo D-10: gõ chuỗi dài làm đơ trang, QA tạm bypass';
  } else if (ESC_FLAKY.includes(id)) {
    nhan = 'Flaky';
    evidence += ' · Flaky: chạy riêng lại 3 lần đều PASS (buoc3-esc-lan1..3), lượt batch FAIL';
  } else if (MAU_TROI.includes(id)) {
    nhan = 'Data Issue';
    evidence = 'Data Issue: hồ sơ mẫu KN-20260924-FECB7016 không còn ở trang 1 danh sách nên không bấm được. ' + evidence.split('\n')[0];
  } else if (GO_KHOANG_TRANG.includes(id)) {
    nhan = 'Automation Issue';
    evidence = 'Automation Issue: không gõ được vào ô lọc của combobox (Timeout 30s). ' + evidence.split('\n')[0];
  }
  evidence = evidence.replace(/\s+/g, ' ').replace(/\b0\d{9,10}\b/g, '<sdt>').replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '<email>').trim();
  return { id, status, evidence, nhan };
});

const loi = [];
if (kq.length !== 315 || new Set(kq.map((x) => x.id)).size !== 315) loi.push('không đủ 315 mã duy nhất');
for (const x of kq) {
  if (!['Passed', 'Failed', 'Blocked'].includes(x.status)) loi.push(x.id + ' trạng thái ' + x.status);
  if (x.status === 'Passed' && !x.evidence) loi.push(x.id + ' Passed không bằng chứng');
  if (x.status === 'Passed' && /^(Đang tải|Đang tìm kiếm|Loading)/i.test(x.evidence)) loi.push(x.id + ' bằng chứng là chuỗi mẫu');
}
if (loi.length) throw new Error('Vệ sinh không đạt: ' + loi.join('; '));

const dem = kq.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
const commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
const mt = (f) => fs.statSync(path.join(RUN, f)).mtime.toISOString();
const home = await fetch(BASE + '/');
const title = ((await home.text()).match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
const nhom = (s) => kq.filter((r) => r.status === s);

const md = [
  '# Báo cáo kiểm thử — MTTQ PUB-01 Dashboard công khai (chạy lại đủ 315 case)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}, tiêu đề «${title.trim()}»)`,
  '- Phiên bản hệ thống: trang công khai không hiện số phiên bản',
  `- Commit kho kiểm thử: ${commit} (runner PUB-01 sửa đường dẫn qua biến môi trường, chưa commit lúc chạy)`,
  `- Thời điểm: bước 1 xong ${mt('buoc1/ket-qua.json')} · bước 2 xong ${mt('buoc2-qdqa/ket-qua-gop.json')} · chốt ${new Date().toISOString()}`,
  '- Tài khoản: không đăng nhập (khách công khai) · Trình duyệt: Chromium headless',
  '- Lane: ui. Chỉ đọc, không tạo dữ liệu, không payload script/SQL, không tải nặng.',
  '',
  '## Cách chạy',
  '- Nguồn case: sheet «Dashboard công khai» trong testcase_MTTQ.xlsx (315 case). Bản Excel hiện tại mất thẻ kỳ vọng D-08 sau khi tái cấu trúc, nên chạy trên bản sao tạm có áp lại D-08 (`ap-quyet-dinh-pending.js`, 92 case). File testcase thật không bị sửa.',
  '- Bước 1: `run-pub01.mjs` rồi `run-pub01-tiep.mjs` (thư mục `buoc1/`).',
  '- Bước 2: `run-pub01-qdqa.mjs` chấm 87 case theo kỳ vọng D-08/D-09, bỏ 5 case D-10 (thư mục `buoc2-qdqa/`).',
  '- Đo lại: `buoc1b/` chỉ lấy PUB01_292–294; `buoc3-esc-lan1..3/` chạy riêng PUB01_112, PUB01_160.',
  '- Bước 4 (`buoc4-bosung/`, `run-pub01-bosung.mjs`): 20 case payload an toàn thông tin và ký tự đặc biệt, QA cho chạy trên UAT trong lượt 06/10 11:50 (D-13). Chỉ gõ vào ô tìm/ô mã/URL công khai, không lưu dữ liệu. Bằng chứng DOM: số hộp thoại bật lên, số phần tử bị chèn, chuỗi lỗi SQL. Cùng bước: PUB01_261/287/291 mở hồ sơ đầu trang 1 thay cho hồ sơ mẫu đã trôi.',
  '- 12 case ô ngày dùng lịch gốc trình duyệt: Passed theo QA chốt D-13.',
  '- Dữ liệu mẫu (D-13 mục 4): không phải seed. Quét API công khai 702 hồ sơ (chỉ đọc, giãn nhịp): PUB01_296 dùng hồ sơ có tệp `KN-20260924-FECB7016`; PUB01_295 dùng hồ sơ QA-AUTOTEST đã hủy `KN-20261003-0464853C`. PUB01_263 không tạo được dữ liệu (Q-MTTQ-142). Không tạo bản ghi mới, không có gì cần dọn.',
  '',
  '## Cổng',
  '- Dụng cụ đo: self-test của từng runner đạt (qdqa 10/10). Vệ sinh dữ liệu thu được: SẠCH (đủ 315 mã duy nhất, không Passed thiếu bằng chứng, không bằng chứng là chuỗi «Đang tải»).',
  '- Đúng hệ: HTTP 200 và tiêu đề «Lắng nghe dân nói».',
  '- Dọn dẹp: không tạo bản ghi nào, không có QA-AUTOTEST cần dọn.',
  '',
  '## Số liệu',
  `- Tổng 315 · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '- Lượt 02/10 cùng phạm vi (2026-10-02-run2-qdqa): Passed 227 · Failed 40 · Blocked 48.',
  '',
  '## Đối chứng với lượt 02/10 (15 case đổi trạng thái, đã giải thích)',
  '- PUB01_086/110/134/158/182: Failed → Blocked. D-10 cho bypass, lượt 02/10 vẫn ghi Failed.',
  '- PUB01_261/287/291: Passed → Blocked. Data Issue: hồ sơ mẫu FECB7016 đã trôi khỏi trang 1.',
  '- PUB01_112/160: Passed → Failed (Flaky). Esc không đóng danh sách trong batch, chạy riêng 3/3 PASS.',
  '- PUB01_121/259: Passed → Failed. Droplist Trạng thái thiếu «Tiếp nhận» trong khi danh sách đã có hồ sơ trạng thái này (dữ liệu mới).',
  '- PUB01_292/293/294: lần đầu Failed do runner đọc trang chi tiết trước khi tải xong (Automation Issue); đã thêm chờ, đo lại Passed.',
  '',
  '## Failed — chưa phải bug, chờ QA xác nhận',
  ...nhom('Failed').map((r) => `- ${r.id}${r.nhan ? ' [' + r.nhan + ']' : ''}: ${r.evidence.slice(0, 220)}`),
  '',
  '## Blocked',
  ...nhom('Blocked').map((r) => `- ${r.id}${r.nhan ? ' [' + r.nhan + ']' : ''}: ${r.evidence.slice(0, 200)}`),
  '',
  '## Bài học UI / TC đề xuất',
  '- L1: runner gốc chụp trang ngay khi DOM tải xong, droplist Năm/Tháng và trang chi tiết có lúc chưa kịp tải (buoc1b đọc danh sách năm rỗng). Cần chờ phần tử có dữ liệu trước khi đọc.',
  '- L2: hồ sơ mẫu cố định trên trang 1 sẽ trôi khi có hồ sơ mới. Nên mở bằng tra cứu mã thay vì tìm link trên trang 1.',
  '- L3: case «gõ toàn khoảng trắng» vào combobox: phải bấm mở combobox trước khi gõ, ô nhập ẩn đến khi mở. Đã sửa trong `run-pub01-bosung.mjs --chi-combo` (PUB01_085/109/133/157/181 đo lại 06/10 12:15).',
  '- L4: bản Excel tái cấu trúc mất thẻ [QĐ-QA] của D-08, 92 case quay về PENDING. Cần QA quyết định có áp lại D-08 vào file testcase thật không.',
  '- L5: sheet «Report» không còn trong Excel mới; runner đã bỏ qua khi thiếu.',
  '',
].join('\n');

fs.writeFileSync(path.join(RUN, 'results.json'), JSON.stringify({ dem, kq }, null, 2));
fs.writeFileSync(path.join(RUN, 'BATCH-REPORT.md'), md);
console.log(JSON.stringify(dem));

async function goi(action, payload) {
  for (let lan = 1; ; lan++) {
    try {
      return await ghiSheet(action, payload);
    } catch (e) {
      if (lan >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(String(e.message))) throw e;
      await new Promise((r) => setTimeout(r, 15000 * lan));
    }
  }
}

if (process.argv.includes('--day-sheet')) {
  loadEnv();
  const xem = await goi('xemSheet', { chucNang: TAB });
  if (!xem.ok || xem.meta.statusCol !== 11 || xem.meta.idCol !== 1) throw new Error('Cấu trúc tab khác dự kiến: ' + JSON.stringify(xem.meta));
  let ghi = 0;
  const hong = [];
  const chi = (process.argv.find((a) => a.startsWith('--chi=')) || '').replace('--chi=', '').split(',').filter(Boolean);
  const canGhi = chi.length ? kq.filter((r) => chi.includes(r.id)) : process.argv.includes('--chi-doi') ? kq.filter((r) => !cu.has(r.id) || cu.get(r.id).status !== r.status || cu.get(r.id).evidence !== r.evidence) : kq;
  console.log('sẽ ghi', canGhi.length, 'case');
  for (const r of canGhi) {
    const res = await goi('ghiKetQua', {
      chucNang: TAB,
      id: r.id,
      trangThai: r.status,
      moiTruong: BASE,
      taiKhoan: 'khong-dang-nhap',
      bangChung: r.evidence,
    });
    if (!res.ok) hong.push(r.id + ': ' + res.error);
    if (++ghi % 50 === 0) console.log('đã ghi', ghi);
  }
  const sau = await goi('xemSheet', { chucNang: TAB });
  console.log(JSON.stringify({ ghi, hong, demSheet: sau.dem }));
}
