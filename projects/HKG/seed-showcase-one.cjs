/* Seed 1 phiên họp trình bày — đầy đủ, tài liệu hành chính nguyên chất (D-106).
 * node projects/HKG/seed-showcase-one.cjs
 * File: shared/seed-documents/hanh-chinh/tai-lieu-phien/ — không stub QA-AUTOTEST trong nội dung tệp.
 * Dùng lại đại biểu hn.cchc.* + phòng/loại từ seed-hanoi.manifest.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ExcelJS = require('exceljs');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const ROOT = __dirname;
const REPO = path.join(ROOT, '..', '..');
const BASE = 'https://hopkhonggiay.ddns.net';
const PRIVATE = path.join(ROOT, 'seed-hanoi.private.json');
const HANOI_MANIFEST = path.join(ROOT, 'seed-hanoi.manifest.json');
const OUT_MANIFEST = path.join(ROOT, 'seed-showcase-one.manifest.json');
/** Nguồn chuẩn dùng chung — shared/seed-documents/hanh-chinh (D-106). Không seed file stub «QA-AUTOTEST». */
const FILES_DIR = path.join(REPO, 'shared', 'seed-documents', 'hanh-chinh', 'tai-lieu-phien');

// Server chặn Title > 64 ký tự (HTTP 500) — giữ dưới ngưỡng này.
const TITLE = 'Họp Ban Chỉ đạo CCHC - giao ban tháng 10/2026';
assert([...TITLE].length <= 64, 'Tiêu đề vượt 64 ký tự');

const ROSTER = [
  ['Trần Quốc Khánh', 'Phó Chủ tịch UBND Thành phố', 'UBND Thành phố Hà Nội'],
  ['Lê Thị Minh Hằng', 'Chánh Văn phòng', 'Văn phòng UBND Thành phố Hà Nội'],
  ['Phạm Đức Thành', 'Giám đốc', 'Sở Nội vụ Hà Nội'],
  ['Đỗ Ngọc Lan', 'Trưởng phòng Kiểm soát thủ tục hành chính', 'Văn phòng UBND Thành phố Hà Nội'],
  ['Vũ Hoàng Nam', 'Giám đốc', 'Trung tâm Phục vụ hành chính công Thành phố Hà Nội'],
  ['Bùi Thanh Hà', 'Phó Giám đốc', 'Sở Tài chính Hà Nội'],
  ['Ngô Minh Quân', 'Phó Giám đốc', 'Sở Tư pháp Hà Nội'],
  ['Đặng Thu Hương', 'Phó Giám đốc', 'Sở Khoa học và Công nghệ Hà Nội'],
  ['Hoàng Anh Dũng', 'Phó Giám đốc', 'Sở Xây dựng Hà Nội'],
  ['Nguyễn Hải Yến', 'Phó Giám đốc', 'Sở Công Thương Hà Nội'],
  ['Dương Việt Hùng', 'Phó Giám đốc', 'Sở Nông nghiệp và Môi trường Hà Nội'],
  ['Đinh Thị Mai', 'Phó Giám đốc', 'Sở Giáo dục và Đào tạo Hà Nội'],
  ['Tạ Quang Huy', 'Phó Giám đốc', 'Sở Y tế Hà Nội'],
  ['Mai Phương Thảo', 'Phó Giám đốc', 'Sở Văn hóa và Thể thao Hà Nội'],
  ['Lương Đức Hải', 'Phó Chánh Văn phòng', 'Văn phòng UBND Thành phố Hà Nội'],
  ['Cao Thị Ngọc', 'Phó Trưởng phòng Kiểm soát thủ tục hành chính', 'Văn phòng UBND Thành phố Hà Nội'],
  ['Hà Minh Tuấn', 'Phó Giám đốc', 'Trung tâm Phục vụ hành chính công Thành phố Hà Nội'],
  ['Võ Thanh Tâm', 'Trưởng phòng Cải cách hành chính', 'Sở Nội vụ Hà Nội'],
  ['Đào Bích Ngọc', 'Trưởng phòng Chuyển đổi số', 'Sở Khoa học và Công nghệ Hà Nội'],
  ['Trịnh Hữu Phúc', 'Chủ tịch', 'UBND phường Hoàn Kiếm'],
  ['Tô Thị Thanh', 'Chủ tịch', 'UBND phường Ba Đình'],
  ['Lý Trung Kiên', 'Chủ tịch', 'UBND phường Cầu Giấy'],
  ['Hồ Ngọc Ánh', 'Chủ tịch', 'UBND phường Tây Hồ'],
  ['Chu Văn Lâm', 'Chủ tịch', 'UBND xã Đông Anh'],
];

function assert(ok, msg) {
  if (!ok) throw Error(msg);
}
function value(x) {
  return x && (x.id || x.Id);
}
function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const DOC_SPECS = [
  {
    filename: '01_ToTrinh_KeHoachCCHC_2027.pdf',
    title: 'Tờ trình ban hành Kế hoạch cải cách hành chính năm 2027',
    number: '1245/TTr-SNV',
    kind: 'pdf',
    build: 'toTrinh',
  },
  {
    filename: '02_BC_KetQuaCCHC_Quy3_2026.pdf',
    title: 'Báo cáo kết quả cải cách hành chính quý III/2026',
    number: '186/BC-SNV',
    kind: 'pdf',
    build: 'baoCaoQ3',
  },
  {
    filename: '03_BC_DichVuCongTrucTuyen.pdf',
    title: 'Báo cáo thực hiện dịch vụ công trực tuyến tháng 10/2026',
    number: '144/BC-SKHCN',
    kind: 'pdf',
    build: 'dvcTrucTuyen',
  },
  {
    filename: '04_PhuongAn_NangCaoSIPAS_2027.pdf',
    title: 'Phương án nâng cao mức độ hài lòng của người dân năm 2027',
    number: '92/PA-SNV',
    kind: 'pdf',
    build: 'sipas',
  },
  {
    filename: '05_DuThao_KeHoachCCHC_2027.docx',
    title: 'Dự thảo Kế hoạch cải cách hành chính năm 2027',
    number: '87/KH-UBND',
    kind: 'docx',
    build: 'keHoach',
  },
  {
    filename: '06_QuyChe_PhoiHop_MotCua.docx',
    title: 'Dự thảo Quy chế phối hợp thực hiện cơ chế một cửa',
    number: '63/QCPH-TTPVHCC',
    kind: 'docx',
    build: 'quyChe',
  },
  {
    filename: '07_DuThao_ThongBaoKetLuan.docx',
    title: 'Dự thảo thông báo kết luận phiên họp',
    number: '328/TB-VP',
    kind: 'docx',
    build: 'ketLuan',
  },
  {
    filename: '08_DanhMuc_15TTHC_DauTu.xlsx',
    title: 'Danh mục 15 thủ tục hành chính lĩnh vực đầu tư đề xuất cắt giảm',
    number: '42/PL-STC',
    kind: 'xlsx',
    build: 'tthc',
  },
  {
    filename: '09_TongHop_KienNghi_DonVi.xlsx',
    title: 'Tổng hợp kiến nghị của các sở, ngành và địa phương',
    number: '38/TH-VP',
    kind: 'xlsx',
    build: 'kienNghi',
  },
  {
    filename: '10_TienDo_NhiemVuCCHC_2026.xlsx',
    title: 'Theo dõi tiến độ nhiệm vụ cải cách hành chính năm 2026',
    number: '56/TH-SNV',
    kind: 'xlsx',
    build: 'tienDo',
  },
];

const AGENDA = [
  {
    title: 'Khai mạc, thông qua chương trình và thành phần tham dự',
    html: '<p>Chủ trì tuyên bố lý do, giới thiệu đại biểu; thư ký báo cáo tỷ lệ có mặt. Thông qua chương trình phiên họp gồm 5 nội dung.</p>',
    fromOff: [0, 0],
    toOff: [0, 25],
  },
  {
    title: 'Báo cáo kết quả cải cách hành chính quý III và dịch vụ công trực tuyến',
    html: '<p>Sở Nội vụ trình bày báo cáo quý III/2026; Sở KH&amp;CN báo cáo chỉ số dịch vụ công trực tuyến. Thảo luận các chỉ tiêu chưa đạt và nguyên nhân.</p>',
    fromOff: [0, 25],
    toOff: [1, 15],
  },
  {
    title: 'Thảo luận Dự thảo Kế hoạch CCHC 2027 và phương án nâng cao SIPAS',
    html: '<p>Các sở, ngành góp ý dự thảo kế hoạch năm 2027; thống nhất nhóm nhiệm vụ ưu tiên và đơn vị chủ trì. Rà soát phương án nâng cao mức độ hài lòng người dân.</p>',
    fromOff: [1, 15],
    toOff: [2, 15],
  },
  {
    title: 'Biểu quyết các nội dung trình Ban Chỉ đạo',
    html: '<p>Biểu quyết thông qua dự thảo kế hoạch, danh mục cắt giảm 15 TTHC lĩnh vực đầu tư, quy chế phối hợp một cửa và phương án SIPAS.</p>',
    fromOff: [2, 15],
    toOff: [3, 15],
  },
  {
    title: 'Kết luận, giao nhiệm vụ và thời hạn thực hiện',
    html: '<p>Chủ trì kết luận các nội dung đã thống nhất; giao Văn phòng UBND Thành phố hoàn thiện thông báo kết luận và theo dõi tiến độ trước ngày 05/11/2026.</p>',
    fromOff: [3, 15],
    toOff: [4, 0],
  },
];

const SPEECHES = [
  [0, 'Đề nghị các sở, ngành tập trung hoàn thành nhiệm vụ quý IV; xác định rõ trách nhiệm người đứng đầu và thời hạn xử lý từng nhóm công việc. Ưu tiên các chỉ tiêu còn thấp so với kế hoạch năm.'],
  [2, 'Sở Nội vụ đề xuất bổ sung chỉ tiêu đánh giá chất lượng phục vụ theo kết quả thực tế; tăng cường kiểm tra kỷ luật, kỷ cương hành chính tại bộ phận tiếp nhận hồ sơ. Báo cáo số liệu quý III đã gửi kèm tờ trình.'],
  [4, 'Trung tâm Phục vụ HCC kiến nghị thống nhất quy trình tiếp nhận, luân chuyển hồ sơ điện tử; bố trí đầu mối xử lý ngay vướng mắc giữa các đơn vị. Tỷ lệ hồ sơ đúng hạn đạt 96,4% trong tháng 10.'],
  [5, 'Sở Tài chính thống nhất với phương án cắt giảm thành phần hồ sơ trùng lặp đối với 15 thủ tục lĩnh vực đầu tư; đề nghị công khai đầy đủ quy trình trên Cổng DVC trước khi áp dụng.'],
  [1, 'Văn phòng UBND Thành phố tổng hợp ý kiến, hoàn thiện dự thảo kế hoạch và quy chế phối hợp; trình Chủ tịch UBND Thành phố trước ngày 05/11/2026 kèm phụ lục phân công nhiệm vụ.'],
];

const BALLOTS = [
  'Thông qua Dự thảo Kế hoạch cải cách hành chính năm 2027',
  'Thông qua phương án rà soát, cắt giảm 15 thủ tục hành chính lĩnh vực đầu tư',
  'Thông qua Quy chế phối hợp trong thực hiện cơ chế một cửa',
  'Thống nhất phương án nâng cao mức độ hài lòng của người dân năm 2027',
];

function pad(n) {
  return String(n).padStart(2, '0');
}
function vnStamp(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}
function addMin(base, h, m) {
  const d = new Date(base.getTime());
  d.setHours(base.getHours() + h, base.getMinutes() + m, 0, 0);
  return d;
}

function pdfShell(title, number, bodyHtml) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @page { size: A4; margin: 18mm 16mm 18mm 18mm; }
  body { font-family: "Times New Roman", Times, serif; font-size: 13.5px; line-height: 1.55; color: #111; }
  .hdr { text-align: center; margin-bottom: 14px; }
  .org { font-weight: 700; text-transform: uppercase; letter-spacing: .2px; }
  .org2 { font-weight: 700; text-transform: uppercase; border-bottom: 1.5px solid #111; display: inline-block; padding-bottom: 2px; margin-bottom: 6px; }
  .num { margin-top: 8px; }
  .title { text-align: center; font-weight: 700; text-transform: uppercase; margin: 18px 0 6px; font-size: 15px; }
  .sub { text-align: center; font-style: italic; margin-bottom: 16px; }
  h2 { font-size: 13.5px; margin: 14px 0 6px; }
  p { margin: 0 0 8px; text-align: justify; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 12.5px; }
  th, td { border: 1px solid #333; padding: 5px 6px; vertical-align: top; }
  th { background: #e8eef5; font-weight: 700; text-align: center; }
  .right { text-align: right; }
  .center { text-align: center; }
  .sign { margin-top: 28px; width: 100%; }
  .sign td { border: none; width: 50%; text-align: center; }
  .muted { color: #444; font-size: 12px; }
  ul { margin: 4px 0 10px 18px; }
  li { margin-bottom: 4px; }
  </style></head><body>
  <div class="hdr">
    <div class="org">ỦY BAN NHÂN DÂN THÀNH PHỐ HÀ NỘI</div>
    <div class="org2">BAN CHỈ ĐẠO CẢI CÁCH HÀNH CHÍNH</div>
    <div class="num">Số: ${esc(number)}</div>
    <div class="muted">Hà Nội, ngày 29 tháng 10 năm 2026</div>
  </div>
  <div class="title">${esc(title)}</div>
  ${bodyHtml}
  </body></html>`;
}

function bodyToTrinh() {
  return `
  <p class="sub">(Kèm theo báo cáo quý III/2026 và dự thảo Kế hoạch năm 2027)</p>
  <p><b>Kính gửi:</b> Chủ tịch UBND Thành phố Hà Nội</p>
  <p>Căn cứ Nghị quyết số 76/NQ-CP ngày 15/7/2021 của Chính phủ về Chương trình tổng thể cải cách hành chính nhà nước giai đoạn 2021–2030;</p>
  <p>Căn cứ Kế hoạch cải cách hành chính năm 2026 của UBND Thành phố Hà Nội;</p>
  <p>Sở Nội vụ kính trình UBND Thành phố xem xét, phê duyệt Kế hoạch cải cách hành chính năm 2027 với các nội dung chính như sau:</p>
  <h2>I. Sự cần thiết</h2>
  <p>Quý III/2026, Thành phố duy trì đà cải thiện chỉ số SIPAS và dịch vụ công trực tuyến, song một số lĩnh vực (đầu tư, đất đai, xây dựng) còn tỷ lệ hồ sơ trễ hạn và phản ánh của người dân về quy trình liên thông. Việc ban hành kế hoạch năm 2027 sớm giúp các sở, ngành chủ động phân bổ nguồn lực ngay từ quý I.</p>
  <h2>II. Mục tiêu chủ yếu năm 2027</h2>
  <table>
    <tr><th>STT</th><th>Chỉ tiêu</th><th>Năm 2026 (ước)</th><th>Mục tiêu 2027</th></tr>
    <tr><td class="center">1</td><td>Tỷ lệ hồ sơ giải quyết đúng hạn</td><td class="center">96,2%</td><td class="center">≥ 98%</td></tr>
    <tr><td class="center">2</td><td>Tỷ lệ hồ sơ tiếp nhận trực tuyến mức độ 3–4</td><td class="center">72,5%</td><td class="center">≥ 80%</td></tr>
    <tr><td class="center">3</td><td>Chỉ số hài lòng SIPAS (điểm)</td><td class="center">86,4</td><td class="center">≥ 88,5</td></tr>
    <tr><td class="center">4</td><td>Số TTHC cắt giảm/đơn giản hóa</td><td class="center">28</td><td class="center">≥ 40</td></tr>
    <tr><td class="center">5</td><td>Tỷ lệ số hóa hồ sơ kết quả</td><td class="center">91%</td><td class="center">≥ 95%</td></tr>
  </table>
  <h2>III. Nhóm nhiệm vụ ưu tiên</h2>
  <ul>
    <li>Hoàn thiện quy trình liên thông lĩnh vực đất đai – xây dựng – đầu tư; công khai đầy đủ trên Cổng dịch vụ công.</li>
    <li>Mở rộng thanh toán trực tuyến, giảm giao dịch tiền mặt tại Trung tâm Phục vụ HCC.</li>
    <li>Rà soát cắt giảm 15 TTHC lĩnh vực đầu tư (phụ lục kèm theo).</li>
    <li>Nâng cao năng lực bộ phận một cửa; đào tạo nghiệp vụ cho cán bộ tiếp nhận.</li>
  </ul>
  <h2>IV. Kiến nghị</h2>
  <p>Sở Nội vụ kính đề nghị Chủ tịch UBND Thành phố xem xét, phê duyệt dự thảo Kế hoạch cải cách hành chính năm 2027; giao Văn phòng UBND Thành phố theo dõi, đôn đốc thực hiện và báo cáo định kỳ hằng quý.</p>
  <table class="sign"><tr>
    <td><div class="muted">Nơi nhận:<br/>– Như trên;<br/>– Lưu: VT, CCHC.</div></td>
    <td><b>GIÁM ĐỐC SỞ NỘI VỤ</b><br/><br/><br/><br/><b>Phạm Đức Thành</b></td>
  </tr></table>`;
}

function bodyBaoCaoQ3() {
  return `
  <p class="sub">Kỳ báo cáo: 01/07/2026 – 30/09/2026</p>
  <h2>I. Kết quả nổi bật</h2>
  <p>Trong quý III/2026, các sở, ngành và UBND các phường, xã tiếp tục triển khai nhiệm vụ theo Kế hoạch CCHC năm 2026. Tổng số hồ sơ tiếp nhận qua bộ phận một cửa đạt <b>412.685</b> hồ sơ; giải quyết đúng hạn <b>396.987</b> hồ sơ (tỷ lệ <b>96,2%</b>), tăng 1,1 điểm phần trăm so với quý II.</p>
  <table>
    <tr><th>Lĩnh vực</th><th>Tiếp nhận</th><th>Đúng hạn</th><th>Tỷ lệ</th><th>Ghi chú</th></tr>
    <tr><td>Đăng ký kinh doanh</td><td class="right">48.210</td><td class="right">47.650</td><td class="center">98,8%</td><td>Ổn định</td></tr>
    <tr><td>Xây dựng</td><td class="right">31.420</td><td class="right">29.180</td><td class="center">92,9%</td><td>Còn tồn liên thông</td></tr>
    <tr><td>Đất đai</td><td class="right">27.860</td><td class="right">25.410</td><td class="center">91,2%</td><td>Cần rà soát quy trình</td></tr>
    <tr><td>Đầu tư</td><td class="right">9.540</td><td class="right">8.760</td><td class="center">91,8%</td><td>Đề xuất cắt giảm TTHC</td></tr>
    <tr><td>Y tế – giáo dục</td><td class="right">62.110</td><td class="right">60.980</td><td class="center">98,2%</td><td>Ổn định</td></tr>
    <tr><td><b>Tổng hợp</b></td><td class="right"><b>412.685</b></td><td class="right"><b>396.987</b></td><td class="center"><b>96,2%</b></td><td></td></tr>
  </table>
  <h2>II. Chuyển đổi số và dịch vụ công</h2>
  <ul>
    <li>Tỷ lệ hồ sơ trực tuyến mức độ 3–4: <b>72,5%</b> (mục tiêu năm: 75%).</li>
    <li>Số hóa kết quả giải quyết TTHC: <b>91%</b>; còn khoảng 9% hồ sơ giấy lưu trữ chờ quét.</li>
    <li>Thanh toán trực tuyến: <b>64%</b> giao dịch có phát sinh phí/lệ phí.</li>
  </ul>
  <h2>III. Tồn tại, hạn chế</h2>
  <p>Một số đơn vị chưa đồng bộ dữ liệu với Cổng DVC quốc gia đúng hạn; quy trình liên thông đất đai – xây dựng còn điểm nghẽn; phản ánh của người dân về thời gian chờ tại một số điểm tiếp nhận chưa giảm rõ.</p>
  <h2>IV. Nhiệm vụ quý IV/2026</h2>
  <p>Tập trung xử lý hồ sơ tồn, hoàn thành các chỉ tiêu còn thấp; hoàn thiện hồ sơ trình Kế hoạch CCHC 2027; triển khai đợt kiểm tra đột xuất kỷ luật hành chính tại bộ phận một cửa.</p>`;
}

function bodyDvc() {
  return `
  <h2>I. Phạm vi báo cáo</h2>
  <p>Báo cáo tổng hợp tình hình cung cấp dịch vụ công trực tuyến trên địa bàn Thành phố trong tháng 10/2026 (số liệu chốt đến hết ngày 28/10/2026).</p>
  <h2>II. Số liệu chủ yếu</h2>
  <table>
    <tr><th>Chỉ số</th><th>Tháng 9</th><th>Tháng 10</th><th>Biến động</th></tr>
    <tr><td>Tài khoản công dân/doanh nghiệp phát sinh giao dịch</td><td class="right">186.420</td><td class="right">194.870</td><td class="center">+4,5%</td></tr>
    <tr><td>Hồ sơ nộp trực tuyến</td><td class="right">98.340</td><td class="right">104.210</td><td class="center">+6,0%</td></tr>
    <tr><td>Tỷ lệ DVCTT toàn trình (mức 4)</td><td class="center">41,2%</td><td class="center">43,8%</td><td class="center">+2,6 đv</td></tr>
    <tr><td>Thời gian xử lý trung bình (giờ)</td><td class="center">18,6</td><td class="center">17,2</td><td class="center">−1,4</td></tr>
    <tr><td>Tỷ lệ phản ánh đã xử lý đúng hạn</td><td class="center">94,1%</td><td class="center">95,3%</td><td class="center">+1,2 đv</td></tr>
  </table>
  <h2>III. Nhóm dịch vụ tăng mạnh</h2>
  <ul>
    <li>Đăng ký kinh doanh thay đổi nội dung: +12% so với tháng trước.</li>
    <li>Cấp phiếu lý lịch tư pháp: duy trì tỷ lệ trực tuyến trên 88%.</li>
    <li>Thanh toán lệ phí trước bạ, thuế: tỷ lệ online đạt 71%.</li>
  </ul>
  <h2>IV. Kiến nghị</h2>
  <p>Đề nghị các sở, ngành rà soát biểu mẫu điện tử còn bắt buộc đính kèm giấy tờ trùng với dữ liệu đã có trên CSDL quốc gia; ưu tiên tích hợp xác thực VNeID cho các dịch vụ còn lại trong quý IV.</p>`;
}

function bodySipas() {
  return `
  <h2>I. Thực trạng</h2>
  <p>Chỉ số hài lòng về sự phục vụ hành chính (SIPAS) năm 2026 ước đạt <b>86,4</b> điểm. Các tiêu chí còn thấp gồm: thời gian giải quyết, thái độ cán bộ tiếp nhận, và mức độ công khai tiến độ hồ sơ.</p>
  <table>
    <tr><th>Tiêu chí</th><th>Điểm 2025</th><th>Ước 2026</th><th>Mục tiêu 2027</th></tr>
    <tr><td>Thời gian giải quyết</td><td class="center">82,1</td><td class="center">84,0</td><td class="center">87,0</td></tr>
    <tr><td>Thái độ phục vụ</td><td class="center">88,4</td><td class="center">89,1</td><td class="center">91,0</td></tr>
    <tr><td>Công khai, minh bạch</td><td class="center">85,2</td><td class="center">86,8</td><td class="center">89,0</td></tr>
    <tr><td>Kết quả giải quyết</td><td class="center">87,0</td><td class="center">87,6</td><td class="center">89,5</td></tr>
    <tr><td><b>Tổng hợp SIPAS</b></td><td class="center"><b>85,1</b></td><td class="center"><b>86,4</b></td><td class="center"><b>88,5</b></td></tr>
  </table>
  <h2>II. Nhóm giải pháp năm 2027</h2>
  <ul>
    <li>Chuẩn hóa kịch bản tiếp nhận và thông báo tiến độ qua SMS/Zalo OA.</li>
    <li>Công bố cam kết thời gian giải quyết tại từng quầy; gắn trách nhiệm người đứng đầu khi trễ hạn kéo dài.</li>
    <li>Khảo sát hài lòng sau giao dịch theo mẫu thống nhất; công khai kết quả theo đơn vị hằng quý.</li>
    <li>Bố trí cán bộ hỗ trợ người dân nộp hồ sơ trực tuyến tại Trung tâm Phục vụ HCC.</li>
  </ul>
  <h2>III. Kinh phí và tổ chức thực hiện</h2>
  <p>Dự kiến kinh phí truyền thông và nâng cấp phần mềm hỗ trợ khoảng 4,2 tỷ đồng, nguồn ngân sách thành phố và xã hội hóa. Sở Nội vụ chủ trì, phối hợp Sở Thông tin và Truyền thông, Trung tâm Phục vụ HCC triển khai từ quý I/2027.</p>`;
}

async function buildDocx(paragraphs) {
  const z = new JSZip();
  z.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
  );
  z.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
  );
  const body = paragraphs
    .map((t) => {
      const bold = t.startsWith('##');
      const text = bold ? t.slice(2) : t;
      return `<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
    })
    .join('');
  z.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418"/></w:sectPr></w:body></w:document>`
  );
  return z.generateAsync({ type: 'nodebuffer' });
}

function parasKeHoach() {
  return [
    'ỦY BAN NHÂN DÂN THÀNH PHỐ HÀ NỘI',
    'Số: 87/KH-UBND',
    'Hà Nội, ngày 29 tháng 10 năm 2026',
    '##DỰ THẢO KẾ HOẠCH CẢI CÁCH HÀNH CHÍNH NĂM 2027',
    'I. Mục đích, yêu cầu',
    'Bảo đảm cải cách hành chính đồng bộ, thực chất, lấy người dân và doanh nghiệp làm trung tâm; gắn trách nhiệm người đứng đầu với kết quả chỉ số SIPAS và tỷ lệ hồ sơ đúng hạn.',
    'II. Mục tiêu cụ thể',
    '1. Tỷ lệ hồ sơ giải quyết đúng hạn đạt từ 98% trở lên.',
    '2. Tỷ lệ hồ sơ trực tuyến mức độ 3–4 đạt từ 80% trở lên.',
    '3. Chỉ số SIPAS đạt từ 88,5 điểm trở lên.',
    '4. Cắt giảm, đơn giản hóa tối thiểu 40 thủ tục hành chính trong năm.',
    'III. Nhiệm vụ trọng tâm',
    '1. Rà soát, chuẩn hóa quy trình nội bộ tại các sở, ngành; công khai trên Cổng dịch vụ công.',
    '2. Hoàn thiện liên thông điện tử lĩnh vực đất đai – xây dựng – đầu tư.',
    '3. Mở rộng thanh toán trực tuyến, giảm giao dịch tiền mặt.',
    '4. Đào tạo, bồi dưỡng nghiệp vụ cho cán bộ một cửa; kiểm tra đột xuất định kỳ.',
    'IV. Tổ chức thực hiện',
    'Sở Nội vụ chủ trì theo dõi, tổng hợp; các sở, ngành xây dựng kế hoạch chi tiết trước ngày 15/12/2026. Văn phòng UBND Thành phố đôn đốc, báo cáo Chủ tịch UBND Thành phố hằng quý.',
    'Nơi nhận: Các sở, ngành, UBND phường/xã; Lưu: VT, CCHC.',
  ];
}

function parasQuyChe() {
  return [
    'TRUNG TÂM PHỤC VỤ HÀNH CHÍNH CÔNG THÀNH PHỐ HÀ NỘI',
    'Số: 63/QCPH-TTPVHCC',
    '##DỰ THẢO QUY CHẾ PHỐI HỢP THỰC HIỆN CƠ CHẾ MỘT CỬA, MỘT CỬA LIÊN THÔNG',
    'Điều 1. Phạm vi điều chỉnh',
    'Quy chế này quy định nguyên tắc, trách nhiệm phối hợp giữa Trung tâm Phục vụ HCC và các sở, ngành, UBND phường/xã trong tiếp nhận, luân chuyển, giải quyết và trả kết quả hồ sơ TTHC.',
    'Điều 2. Nguyên tắc phối hợp',
    '1. Lấy người dân, doanh nghiệp làm trung tâm; bảo đảm đúng hạn, minh bạch.',
    '2. Ưu tiên giao dịch điện tử; hạn chế yêu cầu giấy tờ đã có trong CSDL.',
    '3. Phân định rõ đầu mối chịu trách nhiệm ở từng bước quy trình.',
    'Điều 3. Trách nhiệm của Trung tâm Phục vụ HCC',
    'Tiếp nhận, hướng dẫn, số hóa hồ sơ; theo dõi tiến độ; thông báo kết quả; tổng hợp vướng mắc gửi đơn vị xử lý trong ngày làm việc.',
    'Điều 4. Trách nhiệm của sở, ngành, địa phương',
    'Giải quyết đúng hạn theo cam kết; cập nhật trạng thái trên phần mềm; cử đầu mối thường trực xử lý hồ sơ liên thông.',
    'Điều 5. Chế độ thông tin, báo cáo',
    'Định kỳ trước ngày 05 hằng tháng, các đơn vị gửi báo cáo tiến độ về Trung tâm để tổng hợp báo cáo UBND Thành phố.',
    'Điều 6. Hiệu lực thi hành',
    'Quy chế có hiệu lực sau 15 ngày kể từ ngày ký; các quy định trước đây trái với Quy chế này hết hiệu lực thi hành.',
  ];
}

function parasKetLuan() {
  return [
    'VĂN PHÒNG UBND THÀNH PHỐ HÀ NỘI',
    'Số: 328/TB-VP',
    '##DỰ THẢO THÔNG BÁO KẾT LUẬN PHIÊN HỌP BAN CHỈ ĐẠO CCHC',
    'Ngày 29/10/2026, Ban Chỉ đạo Cải cách hành chính họp giao ban tháng 10 dưới sự chủ trì của đồng chí Trần Quốc Khánh — Phó Chủ tịch UBND Thành phố.',
    'I. Nội dung đã thống nhất',
    '1. Thông qua định hướng Dự thảo Kế hoạch CCHC năm 2027 với các chỉ tiêu nêu tại tờ trình số 1245/TTr-SNV.',
    '2. Thống nhất danh mục 15 TTHC lĩnh vực đầu tư đề xuất cắt giảm thành phần hồ sơ trùng lặp.',
    '3. Giao Trung tâm Phục vụ HCC hoàn thiện Quy chế phối hợp một cửa, trình ký trước ngày 12/11/2026.',
    '4. Giao Sở Nội vụ chủ trì triển khai phương án nâng cao SIPAS năm 2027; báo cáo tiến độ quý I/2027.',
    'II. Việc giao nhiệm vụ',
    '1. Sở Nội vụ: hoàn thiện hồ sơ trình UBND Thành phố trước ngày 05/11/2026.',
    '2. Các sở, ngành: rà soát quy trình nội bộ, gửi phụ lục phân công trước ngày 20/11/2026.',
    '3. Văn phòng UBND Thành phố: theo dõi, đôn đốc và tổng hợp báo cáo.',
    'III. Thời gian họp lần sau',
    'Dự kiến giao ban tháng 11 vào tuần cuối tháng 11/2026; thư ký gửi giấy mời trước 05 ngày làm việc.',
  ];
}

async function buildXlsx(kind, users) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Văn phòng UBND Thành phố Hà Nội';
  wb.created = new Date('2026-10-29');

  const styleHeader = (row) => {
    row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF174A7E' } };
    row.alignment = { vertical: 'middle', wrapText: true, horizontal: 'center' };
  };

  if (kind === 'tthc') {
    const s = wb.addWorksheet('Danh mục 15 TTHC');
    s.columns = [
      { header: 'STT', key: 'n', width: 6 },
      { header: 'Mã TTHC', key: 'code', width: 16 },
      { header: 'Tên thủ tục', key: 'name', width: 55 },
      { header: 'Cơ quan giải quyết', key: 'org', width: 32 },
      { header: 'Thành phần đề xuất cắt', key: 'cut', width: 40 },
      { header: 'Lý do', key: 'why', width: 36 },
      { header: 'Mức độ', key: 'level', width: 14 },
    ];
    const rows = [
      ['ĐT-01', 'Cấp giấy chứng nhận đăng ký đầu tư', 'Sở Tài chính', 'Bản sao CCCD đã có trên VNeID', 'Trùng CSDL quốc gia', 'Cắt giảm'],
      ['ĐT-02', 'Điều chỉnh giấy chứng nhận đăng ký đầu tư', 'Sở Tài chính', 'Giấy tờ chứng minh trụ sở (bản giấy)', 'Đã số hóa', 'Đơn giản'],
      ['ĐT-03', 'Góp vốn, mua cổ phần của nhà đầu tư nước ngoài', 'Sở Tài chính', 'Bản dịch công chứng trùng nội dung điện tử', 'Trùng hồ sơ điện tử', 'Cắt giảm'],
      ['ĐT-04', 'Ngừng hoạt động dự án đầu tư', 'Sở Tài chính', 'Đơn đề nghị giấy và điện tử song song', 'Gộp một mẫu', 'Đơn giản'],
      ['ĐT-05', 'Chấm dứt hoạt động dự án đầu tư', 'Sở Tài chính', 'Biên bản kiểm kê tài sản bản giấy', 'Cho phép bản scan có xác thực', 'Đơn giản'],
      ['ĐT-06', 'Gia hạn tiến độ dự án đầu tư', 'Sở Tài chính', 'Báo cáo tiến độ bản giấy định kỳ', 'Lấy từ hệ thống giám sát', 'Cắt giảm'],
      ['ĐT-07', 'Chuyển nhượng dự án đầu tư', 'Sở Tài chính', 'Hợp đồng chuyển nhượng công chứng trùng', 'Đã có trên CSDL công chứng', 'Cắt giảm'],
      ['ĐT-08', 'Tách, hợp nhất dự án đầu tư', 'Sở Tài chính', 'Sơ đồ vị trí in màu bắt buộc', 'Cho phép file CAD/PDF', 'Đơn giản'],
      ['ĐT-09', 'Điều chỉnh nhà đầu tư', 'Sở Tài chính', 'Lý lịch tư pháp bản giấy', 'Kết nối LLTP điện tử', 'Cắt giảm'],
      ['ĐT-10', 'Cấp lại GCN đăng ký đầu tư do bị mất', 'Sở Tài chính', 'Đơn trình bày lý do viết tay', 'Mẫu điện tử thống nhất', 'Đơn giản'],
      ['ĐT-11', 'Đăng ký góp vốn bằng quyền sử dụng đất', 'Sở TN&MT / Tài chính', 'Giấy chứng nhận QSDĐ bản sao công chứng', 'Tra cứu CSDL đất đai', 'Cắt giảm'],
      ['ĐT-12', 'Xác nhận đủ điều kiện kinh doanh có điều kiện', 'Sở Công Thương', 'Giấy phép con đã hết hạn photo', 'Kết nối dữ liệu ngành', 'Cắt giảm'],
      ['ĐT-13', 'Đăng ký ưu đãi đầu tư', 'Sở Tài chính', 'Bảng tính ưu đãi giấy', 'Tích hợp công cụ tính trên Cổng', 'Đơn giản'],
      ['ĐT-14', 'Thay đổi địa điểm thực hiện dự án', 'Sở Tài chính', 'Biên bản kiểm tra hiện trạng giấy', 'Biên bản điện tử có chữ ký số', 'Đơn giản'],
      ['ĐT-15', 'Báo cáo giám sát, đánh giá đầu tư', 'Sở Tài chính', 'Phụ lục số liệu in nhiều bản', 'Khai báo một lần trên hệ thống', 'Cắt giảm'],
    ];
    rows.forEach((r, i) => s.addRow({ n: i + 1, code: r[0], name: r[1], org: r[2], cut: r[3], why: r[4], level: r[5] }));
    styleHeader(s.getRow(1));
    s.views = [{ state: 'frozen', ySplit: 1 }];
    const s2 = wb.addWorksheet('Tóm tắt');
    s2.columns = [
      { header: 'Chỉ tiêu', key: 'k', width: 40 },
      { header: 'Giá trị', key: 'v', width: 20 },
    ];
    s2.addRow({ k: 'Tổng số TTHC đề xuất', v: 15 });
    s2.addRow({ k: 'Cắt giảm thành phần hồ sơ', v: 8 });
    s2.addRow({ k: 'Đơn giản hóa quy trình', v: 7 });
    s2.addRow({ k: 'Cơ quan chủ trì chính', v: 'Sở Tài chính' });
    s2.addRow({ k: 'Thời hạn hoàn thành', v: '31/12/2026' });
    styleHeader(s2.getRow(1));
  }

  if (kind === 'kienNghi') {
    const s = wb.addWorksheet('Kiến nghị');
    s.columns = [
      { header: 'STT', key: 'n', width: 6 },
      { header: 'Đơn vị', key: 'unit', width: 42 },
      { header: 'Nội dung kiến nghị', key: 'content', width: 60 },
      { header: 'Mức độ', key: 'pri', width: 12 },
      { header: 'Đơn vị xử lý', key: 'owner', width: 28 },
      { header: 'Thời hạn', key: 'due', width: 14 },
      { header: 'Trạng thái', key: 'st', width: 16 },
    ];
    const items = [
      ['Bổ sung quầy hỗ trợ nộp hồ sơ trực tuyến vào buổi chiều', 'Cao', 'TTPVHCC', '15/11/2026', 'Đang xử lý'],
      ['Đồng bộ trạng thái hồ sơ đất đai với Cổng DVC trong ngày', 'Cao', 'Sở TN&MT', '30/11/2026', 'Mở mới'],
      ['Giảm số lượng chữ ký trên phiếu chuyển liên thông xây dựng', 'Trung bình', 'Sở Xây dựng', '20/11/2026', 'Đang xử lý'],
      ['Công khai cam kết thời gian tại từng quầy một cửa', 'Cao', 'Sở Nội vụ', '10/11/2026', 'Đang xử lý'],
      ['Mở thêm cổng thanh toán VNPay cho lệ phí trước bạ', 'Trung bình', 'Sở Tài chính', '30/11/2026', 'Mở mới'],
      ['Tập huấn nghiệp vụ VNeID cho cán bộ phường', 'Cao', 'Sở TT&TT', '25/11/2026', 'Kế hoạch'],
      ['Rà soát biểu mẫu còn bắt buộc bản giấy song song', 'Cao', 'Sở Nội vụ', '05/12/2026', 'Mở mới'],
      ['Bố trí máy scan tốc độ cao tại điểm nóng hồ sơ', 'Thấp', 'TTPVHCC', '15/12/2026', 'Kế hoạch'],
    ];
    items.forEach((it, i) =>
      s.addRow({
        n: i + 1,
        unit: users[(i + 2) % users.length].unit,
        content: it[0],
        pri: it[1],
        owner: it[2],
        due: it[3],
        st: it[4],
      })
    );
    styleHeader(s.getRow(1));
    s.views = [{ state: 'frozen', ySplit: 1 }];
  }

  if (kind === 'tienDo') {
    const s = wb.addWorksheet('Tiến độ nhiệm vụ');
    s.columns = [
      { header: 'STT', key: 'n', width: 6 },
      { header: 'Nhiệm vụ', key: 'task', width: 55 },
      { header: 'Đơn vị chủ trì', key: 'unit', width: 36 },
      { header: 'Thời hạn', key: 'due', width: 14 },
      { header: '% hoàn thành', key: 'pct', width: 14 },
      { header: 'Trạng thái', key: 'st', width: 16 },
      { header: 'Ghi chú', key: 'note', width: 36 },
    ];
    const tasks = [
      ['Rà soát thành phần hồ sơ TTHC lĩnh vực đầu tư', 100, 'Hoàn thành', 'Đã trình phụ lục 15 TTHC'],
      ['Chuẩn hóa quy trình tiếp nhận tại TTPVHCC', 90, 'Đang làm', 'Còn 2 quy trình liên thông'],
      ['Đồng bộ dữ liệu giải quyết hồ sơ với Cổng DVC', 75, 'Đang làm', 'Lĩnh vực đất đai chậm'],
      ['Hoàn thiện quy trình liên thông xây dựng', 70, 'Đang làm', 'Cần họp kỹ thuật tuần 44'],
      ['Tổng hợp kiến nghị người dân quý III', 100, 'Hoàn thành', 'Đã gửi VP UBND TP'],
      ['Triển khai thanh toán trực tuyến mở rộng', 85, 'Đang làm', 'Đạt 64% giao dịch'],
      ['Đào tạo cán bộ một cửa đợt 3', 60, 'Đang làm', 'Lịch tập huấn 05–07/11'],
      ['Khảo sát SIPAS nội bộ đợt cuối năm', 40, 'Chưa đạt', 'Chờ mẫu thống nhất'],
      ['Số hóa hồ sơ kết quả lưu trữ 2019–2022', 55, 'Đang làm', 'Ưu tiên phường trung tâm'],
      ['Ban hành quy chế phối hợp một cửa', 80, 'Đang làm', 'Trình ký sau phiên họp'],
      ['Công khai tiến độ hồ sơ qua Zalo OA', 65, 'Đang làm', 'Pilot 3 phường'],
      ['Rà soát TTHC đề xuất cắt giảm đợt 2', 30, 'Chưa đạt', 'Sau khi xong đợt 1'],
    ];
    tasks.forEach((t, i) =>
      s.addRow({
        n: i + 1,
        task: t[0],
        unit: users[(i + 3) % users.length].unit,
        due: '30/11/2026',
        pct: t[1],
        st: t[2],
        note: t[3],
      })
    );
    styleHeader(s.getRow(1));
    s.views = [{ state: 'frozen', ySplit: 1 }];
  }

  return Buffer.from(await wb.xlsx.writeBuffer());
}

async function makeFile(browser, spec, users) {
  fs.mkdirSync(FILES_DIR, { recursive: true });
  const filepath = path.join(FILES_DIR, spec.filename);
  let buffer;
  if (spec.kind === 'pdf') {
    const bodies = {
      toTrinh: bodyToTrinh,
      baoCaoQ3: bodyBaoCaoQ3,
      dvcTrucTuyen: bodyDvc,
      sipas: bodySipas,
    };
    const html = pdfShell(spec.title, spec.number, bodies[spec.build]());
    const p = await browser.newPage();
    await p.setContent(html, { waitUntil: 'load' });
    buffer = await p.pdf({ format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '14mm', left: '12mm', right: '12mm' } });
    await p.close();
  } else if (spec.kind === 'docx') {
    const paras = { keHoach: parasKeHoach, quyChe: parasQuyChe, ketLuan: parasKetLuan }[spec.build]();
    buffer = await buildDocx(paras);
  } else {
    buffer = await buildXlsx(spec.build, users);
  }
  fs.writeFileSync(filepath, buffer);
  assert(buffer.length > 2000, 'File quá nhỏ / nghi trống: ' + spec.filename + ' size=' + buffer.length);
  return { filepath, buffer, size: buffer.length };
}

(async () => {
  let secrets = fs.existsSync(PRIVATE)
    ? JSON.parse(fs.readFileSync(PRIVATE, 'utf8'))
    : { password: crypto.randomBytes(24).toString('base64url') + 'aA!7' };
  fs.writeFileSync(PRIVATE, JSON.stringify(secrets));
  // giữ secret ngoài git
  const ignore = path.join(ROOT, '..', '..', '.git', 'info', 'exclude');
  const exclusions = ['/projects/HKG/seed-hanoi.private.json', '/projects/HKG/seed-showcase-one.manifest.json'];
  const previous = fs.existsSync(ignore) ? fs.readFileSync(ignore, 'utf8') : '';
  for (const x of exclusions) if (!previous.includes(x)) fs.appendFileSync(ignore, '\n' + x + '\n');

  const manifest = fs.existsSync(OUT_MANIFEST)
    ? JSON.parse(fs.readFileSync(OUT_MANIFEST, 'utf8'))
    : { version: 1, target: BASE, title: TITLE, uploads: [], surveys: [], responses: [], users: [] };
  const save = () => fs.writeFileSync(OUT_MANIFEST, JSON.stringify(manifest, null, 2));

  async function ensureUsers(api) {
    const roles = (await api('GET', '/api/identity/roles/all')).items.map((x) => x.name);
    assert(roles.includes('Cán bộ') && roles.includes('Lãnh đạo'), 'Thiếu role Cán bộ/Lãnh đạo');
    const organizations = (await api('GET', '/api/identity/organization-units?MaxResultCount=1000')).items;
    manifest.users = manifest.users || [];
    for (let i = 0; i < ROSTER.length; i++) {
      const [name, position, unit] = ROSTER[i];
      const username = 'hn.cchc.' + String(i + 1).padStart(2, '0');
      if (manifest.users[i] && manifest.users[i].id) {
        const check = await api('GET', '/api/identity/users/' + manifest.users[i].id).catch(() => null);
        // api wrapper throws — use raw via try
      }
      let user = null;
      try {
        user = await api('GET', '/api/identity/users/by-username/' + username);
      } catch (_) {
        user = null;
      }
      if (!user || !user.id) {
        let org = organizations.find((x) => x.displayName === unit);
        if (!org) {
          org = await api('POST', '/api/identity/organization-units', {
            displayName: unit,
            parentId: null,
            extraProperties: { DisplayOrder: 100 + organizations.length },
          });
          organizations.push(org);
        }
        user = await api('POST', '/api/identity/users', {
          userName: username,
          name,
          surname: '',
          email: username + '@hanoi.example.invalid',
          phoneNumber: '000000' + String(i + 1).padStart(4, '0'),
          isActive: true,
          shouldChangePasswordOnNextLogin: false,
          lockoutEnabled: true,
          password: secrets.password,
          roleNames: [i === 0 ? 'Lãnh đạo' : 'Cán bộ'],
          organizationUnitIds: [org.id],
          extraProperties: { Position: position, JobTitle: position },
          sendConfirmationEmail: false,
          emailConfirmed: true,
        });
      }
      manifest.users[i] = { id: user.id, name, position, unit, username };
      save();
      console.log('Đại biểu ' + (i + 1) + '/24 ' + username);
    }
    // đồng bộ sổ Hà Nội để lần sau còn dùng
    if (fs.existsSync(HANOI_MANIFEST)) {
      const hanoiBook = JSON.parse(fs.readFileSync(HANOI_MANIFEST, 'utf8'));
      hanoiBook.users = manifest.users;
      fs.writeFileSync(HANOI_MANIFEST, JSON.stringify(hanoiBook, null, 2));
    }
    return manifest.users;
  }

  async function ensureCatalog(api) {
    const ROOM_NAME = 'Phòng họp số 2, Tầng 5 - Trực tiếp kết hợp trực tuyến';
    const TYPE_NAME = 'Phiên họp Ban Chỉ đạo Cải cách hành chính';
    const alive = async (entity, id) => {
      if (!id) return null;
      try {
        const r = await api('GET', '/odata/' + entity + '/' + id);
        return r && (r.id || r.Id) ? r : null;
      } catch (_) {
        return null;
      }
    };
    let room = await alive('MeetingRooms', manifest.roomId);
    if (!room) {
      const list = await api('GET', '/odata/MeetingRooms?$top=200');
      room = ((list && list.value) || []).find(
        (x) => x.meetingRoomCode === 'HN-PH02-T05' || (x.meetingRoomName || '').includes('Phòng họp số 2, Tầng 5')
      );
    }
    if (!room) {
      room = await api('POST', '/odata/MeetingRooms', {
        meetingRoomName: ROOM_NAME,
        meetingRoomCode: 'HN-PH02-T05',
        active: 1,
        newMeetingRoomFiles: [],
      });
    }
    const roomId = value(room);
    let type = await alive('MeetingTypes', manifest.typeId);
    if (!type) {
      const list = await api('GET', '/odata/MeetingTypes?$top=200');
      type = ((list && list.value) || []).find((x) => (x.name || '') === TYPE_NAME);
    }
    if (!type) {
      type = await api('POST', '/odata/MeetingTypes', {
        name: TYPE_NAME,
        description: 'Bộ phận Một cửa, UBND Thành phố Hà Nội',
        status: 1,
        locationId: roomId,
        newMeetingTypeAttendees: [],
      });
    }
    const typeId = value(type);
    assert(roomId && typeId, 'Không tạo được phòng/loại phiên');
    manifest.roomId = roomId;
    manifest.typeId = typeId;
    save();
    return { roomId, typeId };
  }

  const L = require('./w3-lib');

  async function loginRaw(browser, username, password) {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible', timeout: 30000 });
    await page.waitForLoadState('networkidle');
    const switchTenant = page.locator('#AbpTenantSwitchLink');
    if (await switchTenant.count()) {
      await switchTenant.click();
      await page.locator('#Input_Name').fill('imeeting');
      await page.locator('.modal').filter({ has: page.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click();
      await page.locator('#Input_Name').waitFor({ state: 'hidden' });
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(600);
    }
    const tenantSelect = page.locator('select#SelectedTenant');
    if (await tenantSelect.count()) await tenantSelect.selectOption({ label: 'Họp thông minh' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', username);
    await page.fill('input[type=password]', password);
    await page.locator('button[type=submit]').click();
    await page.waitForURL((u) => u.origin === BASE && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 45000 });
    await page.waitForTimeout(1200);
    const api = async (method, url, body) => {
      const r = await page.evaluate(
        async ({ method, url, body, expected }) => {
          let authorization = null;
          for (const storage of [localStorage, sessionStorage]) {
            for (const key of Object.keys(storage)) {
              if (!key.startsWith('oidc.user:')) continue;
              try {
                const value = JSON.parse(storage.getItem(key));
                if (value && value.access_token) authorization = 'Bearer ' + value.access_token;
              } catch (_) {}
            }
          }
          if (!authorization) throw new Error('Chưa có token');
          const res = await fetch(new URL(url, expected).href, {
            method,
            headers: { Authorization: authorization, 'Content-Type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
          });
          const text = await res.text();
          let data = null;
          try {
            data = JSON.parse(text);
          } catch (_) {}
          return { status: res.status, data, text };
        },
        { method, url, body, expected: BASE }
      );
      if (r.status >= 300) throw Error(method + ' ' + url + ' HTTP ' + r.status + ' ' + (r.text || '').slice(0, 400));
      return r.data;
    };
    const bearer = async () =>
      page.evaluate(() => {
        for (const storage of [localStorage, sessionStorage]) {
          for (const key of Object.keys(storage)) {
            if (!key.startsWith('oidc.user:')) continue;
            try {
              const value = JSON.parse(storage.getItem(key));
              if (value && value.access_token) return 'Bearer ' + value.access_token;
            } catch (_) {}
          }
        }
        return null;
      });
    return { ctx, page, api, bearer, close: async () => ctx.close() };
  }

  // Khung giờ hôm nay: bắt đầu 2h trước → còn ~3h (để StartMeeting được)
  const now = new Date();
  const from = new Date(now.getTime() - 2 * 3600e3);
  from.setSeconds(0, 0);
  const to = new Date(from.getTime() + 5 * 3600e3);
  const fromIso = vnStamp(from);
  const toIso = vnStamp(to);

  const browser = await chromium.launch({ headless: true });
  try {
    let adm = await L.login(browser, 'admin_A');
    let page = adm.page;
    let session = {
      api: async (method, url, body) => {
        const r = await adm.api(method, url, body);
        assert(r.status < 300, method + ' ' + url + ' HTTP ' + r.status + ' ' + JSON.stringify(r.json?.error || r.json || r.text || '').slice(0, 500));
        return r.json;
      },
      bearer: async () => {
        const b = adm.bearer();
        if (b) return b;
        return page.evaluate(() => {
          for (const storage of [localStorage, sessionStorage]) {
            for (const key of Object.keys(storage)) {
              if (!key.startsWith('oidc.user:')) continue;
              try {
                const value = JSON.parse(storage.getItem(key));
                if (value && value.access_token) return 'Bearer ' + value.access_token;
              } catch (_) {}
            }
          }
          return null;
        });
      },
      close: async () => adm.ctx.close(),
    };
    const get = (u) => session.api('GET', u);
    const post = (u, b) => session.api('POST', u, b);
    const put = (u, b) => session.api('PUT', u, b);

    const users = await ensureUsers(session.api);
    const catalog = await ensureCatalog(session.api);
    console.log('Catalog room/type', catalog.roomId, catalog.typeId);

    // Tránh trùng tiêu đề ngoài sổ
    if (!manifest.meetingId) {
      const q = encodeURIComponent("Title eq '" + TITLE.replace(/'/g, "''") + "'");
      const existing = await get('/odata/Meetings?$filter=' + q);
      const hit = (existing.value || [])[0];
      if (hit) {
        manifest.meetingId = value(hit);
        manifest.reused = true;
        save();
        console.log('Dùng lại phiên đã có:', manifest.meetingId);
      }
    }

    if (!manifest.meetingId) {
      const agenda = AGENDA.map((a, k) => {
        const f = addMin(from, a.fromOff[0], a.fromOff[1]);
        const t = addMin(from, a.toOff[0], a.toOff[1]);
        return {
          MeetingContentInformation: {
            Title: a.title,
            From: vnStamp(f),
            To: vnStamp(t),
            ProgramContent: a.html,
            Order: k,
            Status: 0,
            IsSendNotification: false,
          },
          NewMeetingAttendees: [],
          Order: k,
        };
      });
      const r = await post('/api/meeting-config/create-and-approve-publish', {
        MeetingInformation: {
          Title: TITLE,
          TypeId: catalog.typeId,
          LocationId: catalog.roomId,
          From: fromIso,
          To: toIso,
          Status: 0,
          RemindTime: 15,
          PrepareDocumentStatus: 1,
          NotificationSetting: {
            EnableSendEmail: false,
            EnableSendSMS: false,
            EnableAutoComposeContent: false,
            EnableSendToAll: false,
          },
        },
        NewMeetingContents: agenda,
        NewMeetingAttendees: users.map((u, j) => ({
          ParticipantType: j === 0 ? 4 : j === 1 ? 5 : 1,
          ParticipantId: u.id,
        })),
        UpdateType: 0,
      });
      let id = r.meetingId || r.id || r.meeting?.id;
      if (!id) {
        const q = encodeURIComponent("Title eq '" + TITLE.replace(/'/g, "''") + "'");
        id = value((await get('/odata/Meetings?$filter=' + q)).value[0]);
      }
      assert(id, 'Không lấy được meetingId');
      manifest.meetingId = id;
      manifest.from = fromIso;
      manifest.to = toIso;
      manifest.createdAt = new Date().toISOString();
      save();
      console.log('Đã tạo phiên:', id);
    }

    // Bắt đầu phiên nếu còn Công bố
    const cfg0 = await get('/api/meeting-config/' + manifest.meetingId);
    const st = cfg0.meetingInformation.status;
    manifest.statusBeforeStart = st;
    save();
    // meeting-config: 4 = ANNOUNCED/Công bố (OData Status="ANNOUNCED"); 2 = Đang diễn ra trên một số batch.
    if (st === 4 || st === 1 || st === 0 || st === 'ANNOUNCED' || st === 'Published') {
      try {
        await post('/odata/Meetings/' + manifest.meetingId + '/StartMeeting');
        manifest.started = true;
        save();
        console.log('Đã StartMeeting');
      } catch (e) {
        // Thử cập nhật khung giờ rồi start lại
        await put('/api/meeting-config/' + manifest.meetingId, {
          meetingId: manifest.meetingId,
          meetingInformation: { ...cfg0.meetingInformation, from: fromIso, to: toIso },
          updateType: 0,
          newMeetingContents: [],
          updateMeetingContents: (cfg0.meetingContents || []).map((c, k) => {
            const a = AGENDA[k] || AGENDA[AGENDA.length - 1];
            return {
              id: c.id,
              meetingContentInformation: {
                ...c.meetingContentInformation,
                from: vnStamp(addMin(from, a.fromOff[0], a.fromOff[1])),
                to: vnStamp(addMin(from, a.toOff[0], a.toOff[1])),
              },
              order: k,
            };
          }),
          deleteMeetingContents: [],
          newMeetingAttendees: [],
          updateMeetingAttendees: [],
          deleteMeetingAttendees: [],
        });
        await post('/odata/Meetings/' + manifest.meetingId + '/StartMeeting');
        manifest.started = true;
        manifest.from = fromIso;
        manifest.to = toIso;
        save();
        console.log('Đã chỉnh giờ + StartMeeting');
      }
    }

    // Điểm danh
    if (!manifest.attendanceDone) {
      await post('/api/meeting/' + manifest.meetingId + '/participant-roll-call', {
        meetingId: manifest.meetingId,
        attendees: users.map((u, i) => ({
          participantId: u.id,
          status: i < 21 ? 2 : 3,
          comment:
            i === 21
              ? 'Tham gia đoàn công tác theo lịch đã được phê duyệt.'
              : i === 22
                ? 'Thực hiện nhiệm vụ đột xuất tại đơn vị.'
                : i === 23
                  ? 'Không tham dự phiên họp.'
                  : 'Có mặt tại phiên họp.',
        })),
      });
      manifest.attendanceDone = true;
      save();
      console.log('Đã điểm danh 21 có mặt / 3 vắng');
    }

    // Tài liệu
    for (let i = 0; i < DOC_SPECS.length; i++) {
      const spec = DOC_SPECS[i];
      if (manifest.uploads.some((x) => x.filename === spec.filename)) continue;
      const made = await makeFile(browser, spec, users);
      const auth = await session.bearer();
      assert(auth, 'Thiếu bearer khi upload');
      const response = await page.request.post(BASE + '/api/FileTopics/uploadAttachmentBlob', {
        headers: { Authorization: auth },
        multipart: {
          file: {
            name: spec.filename,
            mimeType:
              spec.kind === 'pdf'
                ? 'application/pdf'
                : spec.kind === 'docx'
                  ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                  : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            buffer: made.buffer,
          },
        },
      });
      const r = await response.json().catch(() => null);
      if (!response.ok()) throw Error('Upload HTTP ' + response.status() + ' ' + JSON.stringify(r).slice(0, 400));
      manifest.uploads.push({ filename: spec.filename, title: spec.title, number: spec.number, size: made.size, response: r });
      save();
      console.log(`Tài liệu ${i + 1}/${DOC_SPECS.length}: ${spec.filename} (${made.size} bytes)`);
    }

    if (!manifest.topicId) {
      const files = manifest.uploads.map((f, i) => {
        const a = Array.isArray(f.response) ? f.response[0] : f.response;
        return {
          id: a.id || a.documentId,
          displayName: f.filename,
          url: a.url || a.path || a.filePath,
          blobContext: a.blobContext || a.blob,
          fileSize: a.size || f.size,
          fileExtension: path.extname(f.filename),
          isPublic: true,
          status: '1',
          order: i,
          authorId: users[1].id,
          authorName: users[1].name,
        };
      });
      assert(files.every((f) => f.url), 'Thiếu url file sau upload: ' + JSON.stringify(manifest.uploads[0].response).slice(0, 400));
      await post('/api/meeting-topic-multiple', {
        meetingId: manifest.meetingId,
        createTopics: [
          {
            name: 'Hồ sơ trình Ban Chỉ đạo Cải cách hành chính - tháng 10/2026',
            description: 'Tờ trình, báo cáo, dự thảo kế hoạch, danh mục TTHC, tiến độ nhiệm vụ và dự thảo kết luận',
            order: 0,
            autoApprove: true,
            enableSync: true,
            files,
            groupFiles: [],
            newAttendees: [],
          },
        ],
        updateTopics: [],
        deleteTopics: [],
      });
      manifest.topicId = true;
      save();
      console.log('Đã gắn chủ đề tài liệu');
    }

    // Diễn biến + kết luận — đăng nhập chủ trì
    await session.close();
    session = await loginRaw(browser, users[0].username, secrets.password);
    page = session.page;

    if (!manifest.eventsDone) {
      const times = [15, 40, 70, 100, 160].map((m) => vnStamp(new Date(from.getTime() + m * 60e3)));
      for (let k = 0; k < SPEECHES.length; k++) {
        const [uidx, text] = SPEECHES[k];
        await session.api('POST', '/api/MeetingEvent', {
          meetingId: manifest.meetingId,
          type: 0,
          content: `<p><b>${esc(users[uidx].name)}</b> (${esc(users[uidx].position)}): ${esc(text)}</p>`,
          startTime: times[k],
          creationTime: times[k],
        });
      }
      manifest.eventsDone = true;
      save();
      console.log('Đã ghi 5 diễn biến');
    }

    if (!manifest.conclusionId) {
      const r = await session.api('POST', '/api/meeting-conclusion', {
        meetingId: manifest.meetingId,
        title: 'Kết luận phiên giao ban CCHC tháng 10/2026',
        content:
          '<p>Thống nhất định hướng Kế hoạch cải cách hành chính năm 2027 theo tờ trình 1245/TTr-SNV. Giao Sở Nội vụ hoàn thiện hồ sơ trình UBND Thành phố trước ngày <b>05/11/2026</b>. Giao Trung tâm Phục vụ HCC hoàn thiện Quy chế phối hợp một cửa trước <b>12/11/2026</b>. Giao các sở, ngành rà soát quy trình nội bộ và báo cáo tiến độ hằng tuần về Văn phòng UBND Thành phố.</p>',
        order: 0,
      });
      manifest.conclusionId = r?.id || true;
      save();
      console.log('Đã ghi kết luận');
    }

    // Phiếu biểu quyết — tạo bằng admin
    await session.close();
    adm = await L.login(browser, 'admin_A');
    page = adm.page;
    session = {
      api: async (method, url, body) => {
        const r = await adm.api(method, url, body);
        assert(r.status < 300, method + ' ' + url + ' HTTP ' + r.status + ' ' + JSON.stringify(r.json?.error || r.json || r.text || '').slice(0, 500));
        return r.json;
      },
      bearer: async () => adm.bearer() || (await page.evaluate(() => {
        for (const storage of [localStorage, sessionStorage]) {
          for (const key of Object.keys(storage)) {
            if (!key.startsWith('oidc.user:')) continue;
            try {
              const value = JSON.parse(storage.getItem(key));
              if (value && value.access_token) return 'Bearer ' + value.access_token;
            } catch (_) {}
          }
        }
        return null;
      })),
      close: async () => adm.ctx.close(),
    };
    const apiAdm = (method, url, body) => session.api(method, url, body);

    for (let i = 0; i < 4; i++) {
      if (manifest.surveys[i]) continue;
      const qid = crypto.randomUUID();
      const voting = {
        title: BALLOTS[i],
        content: BALLOTS[i],
        status: true,
        creatorId: users[0].id,
        creatorName: users[0].name,
        questions: [
          {
            id: qid,
            content: BALLOTS[i],
            type: 'SingleChoice',
            sortOrder: 0,
            answers: ['Tán thành', 'Không tán thành', 'Ý kiến khác'].map((content, k) => ({
              id: crypto.randomUUID(),
              questionId: qid,
              content,
              sortOrder: k,
            })),
          },
        ],
      };
      const r = await apiAdm('POST', '/api/survey', {
        content: BALLOTS[i],
        voting,
        status: i === 3 ? 'Draft' : 'Active',
        isUseable: true,
        isSyncParticipant: false,
        isStatisticReview: true,
        isDateType: true,
        toDate: toIso,
        participants: users.map((u) => ({
          id: crypto.randomUUID(),
          pId: u.id,
          type: 'User',
          displayName: u.name,
          isOriginal: true,
          isSynced: false,
          isSyncedAddingObject: false,
        })),
        supervisors: [
          {
            id: crypto.randomUUID(),
            userId: users[0].id,
            displayName: users[0].name,
            isSynced: false,
            isSyncedAddingObject: false,
          },
        ],
        linkItemName: TITLE,
      });
      const id = r.id || r.surveyId;
      assert(id, 'Không có survey id');
      manifest.surveys[i] = { id, title: BALLOTS[i], stage: 'created' };
      save();
      console.log(`Phiếu ${i + 1}/4`);
    }

    if (!manifest.linkedSurveys) {
      const fresh = await apiAdm('GET', '/api/meeting-config/' + manifest.meetingId);
      await apiAdm('PUT', '/api/meeting-config/' + manifest.meetingId, {
        meetingId: manifest.meetingId,
        meetingInformation: { ...fresh.meetingInformation, from: manifest.from || fromIso, to: manifest.to || toIso },
        surveyIds: manifest.surveys.map((x) => x.id),
        updateType: 0,
        newMeetingAttendees: [],
        updateMeetingAttendees: [],
        deleteMeetingAttendees: [],
        newMeetingContents: [],
        updateMeetingContents: [],
        deleteMeetingContents: [],
      });
      manifest.linkedSurveys = true;
      save();
      console.log('Đã gắn phiếu vào phiên');
    }

    // Chạy 3 phiếu đầu + ghi phiếu đại biểu (rút gọn: 21 người × 3 phiếu)
    for (let i = 0; i < 3; i++) {
      if (manifest.surveys[i].stage === 'created') {
        await apiAdm('PUT', '/api/survey/run/' + manifest.surveys[i].id, {});
        manifest.surveys[i].stage = 'running';
        save();
      }
    }

    const details = [];
    for (let i = 0; i < 3; i++) {
      const d = await apiAdm('GET', '/api/app/survey/' + manifest.surveys[i].id);
      if (!d.voting) d.voting = await apiAdm('GET', '/api/app/voting/' + d.votingId + '/with-questions');
      details.push(d);
    }

    for (let u = 0; u < 21; u++) {
      const needed = [0, 1, 2].filter(
        (i) => (i < 2 || u < 18) && !manifest.responses.some((x) => x.userId === users[u].id && x.surveyId === manifest.surveys[i].id)
      );
      if (!needed.length) continue;
      const voter = await loginRaw(browser, users[u].username, secrets.password);
      try {
        for (const i of needed) {
          const choice = i === 0 ? (u < 19 ? 0 : u === 19 ? 1 : 2) : i === 1 ? (u < 20 ? 0 : 1) : u < 17 ? 0 : 2;
          const answers = details[i].voting.questions[0].answers.slice().sort((a, b) => a.sortOrder - b.sortOrder);
          const answer = answers[choice];
          const payload = {
            surveyId: manifest.surveys[i].id,
            responseOwnerIds: [users[u].id],
            upsertDto: {
              surveyId: manifest.surveys[i].id,
              responserId: users[u].id,
              answers: [{ id: crypto.randomUUID(), answerId: answer.id }],
            },
          };
          await voter.api('POST', '/api/survey-response', payload);
          manifest.responses.push({ userId: users[u].id, surveyId: manifest.surveys[i].id, choice });
          save();
        }
        console.log('Biểu quyết đại biểu ' + (u + 1) + '/21');
      } finally {
        await voter.close();
      }
    }

    for (let i = 0; i < 2; i++) {
      if (manifest.surveys[i].stage === 'running') {
        await apiAdm('PUT', '/api/survey/close/' + manifest.surveys[i].id + '?needPermission=true', {});
        manifest.surveys[i].stage = 'closed';
        save();
      }
    }

    const verify = await apiAdm('GET', '/api/meeting-config/' + manifest.meetingId);
    manifest.verified = {
      at: new Date().toISOString(),
      status: verify.meetingInformation.status,
      title: verify.meetingInformation.title,
      from: verify.meetingInformation.from,
      to: verify.meetingInformation.to,
      attendees: (verify.meetingAttendees || []).length,
      topics: (verify.documentTopics || []).length,
      files: (verify.documentTopics || []).reduce((n, t) => n + ((t.files || []).length), 0),
      surveyIds: verify.surveyIds || [],
      contents: (verify.meetingContents || []).length,
    };
    manifest.url = BASE + '/admin/meetings/scheduler?meetingId=' + manifest.meetingId;
    manifest.loginChuTri = users[0].username;
    manifest.loginThuKy = users[1].username;
    save();

    console.log(
      JSON.stringify(
        {
          ok: true,
          meetingId: manifest.meetingId,
          url: manifest.url,
          status: manifest.verified.status,
          files: manifest.uploads.map((u) => ({ name: u.filename, bytes: u.size })),
          attendees: manifest.verified.attendees,
          surveys: manifest.surveys.map((s) => s.stage),
          chu_tri: manifest.loginChuTri,
          thu_ky: manifest.loginThuKy,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
