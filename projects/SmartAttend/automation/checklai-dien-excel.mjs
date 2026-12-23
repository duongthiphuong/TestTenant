import fs from 'fs';
import JSZip from 'jszip';
import X from 'xlsx';
const F = 'projects/SmartAttend/docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx';
const BAK = 'projects/SmartAttend/results/checklai-20261223/BACKUP-danh-sach-chuc-nang-truoc-khi-dien.xlsx';
const note = {
  F32: 'Check lại 23/12 (máy giả lập): Web lưu được mã HS, thẻ, khuôn mặt. Lưu mặt thì máy cổng Bắc nhận tên và mặt (đo lại buổi chiều), máy cổng Đông và cổng Tây không nhận. Vân tay: 1 lần web ghi «Chưa rõ», lần sau ghi «Đã có». Chưa kiểm thẻ trên máy thật.',
  F34: 'Check lại 23/12 (máy giả lập, 1 học sinh): Học sinh chỉ được điểm danh ở cổng Đông vẫn chấm được ở máy cổng Bắc, web ghi nhận như thường, máy cổng Bắc vẫn nhận tên và mặt. Chưa chấm đạt/lỗi: tài liệu không nói phải chặn hay chỉ ghi nhận.',
  F36: 'Check lại 23/12 (máy giả lập): Lưu được địa chỉ nhận cảnh báo. Máy ngắt thì web chuyển «Mất kết nối», quá 30 phút là «Ngoại tuyến», kết nối lại là «Đang kết nối». Chuông thông báo trong web không báo. Chưa đo gửi cảnh báo ra địa chỉ nhận (cần địa chỉ nội bộ) và điểm danh bất thường (chưa định nghĩa).',
  F42: 'Check lại 23/12: Gán được vai trò và trường bằng nút «Sửa» trên từng dòng, đăng nhập thấy đúng trường. Hỏi dev: (1) nút «Gán vai trò / trường» báo lỗi khi email đã có trong danh sách; (2) xóa ở tab vai trò thì tài khoản đăng nhập vẫn còn. Chưa đo đặt mật khẩu, xác thực 2 yếu tố.',
  F43: 'Check lại 23/12 (máy giả lập): LỖI (L-31). Chuyển dữ liệu từ máy cổng Bắc sang cổng Đông và cổng Tây: web báo đã xếp lịch 4 học sinh, máy nhận chỉ nhận 2 mẫu vân tay, không nhận học sinh và khuôn mặt; lịch sử đồng bộ 0 thành công, 4 đang chờ.',
  F57: 'Check lại 23/12: Sau khi phần mềm kết nối xác nhận, báo cáo hiện đúng lô (1 thành công, 1 lỗi), xem được bản ghi lỗi, đưa được vào hàng chờ đồng bộ lại. Chưa kiểm bên kết nối lấy lại bản ghi đó. Cần hỏi: màn hình không có ô chọn ngày; xóa học sinh thì lượt chưa gửi không lấy được nữa.',
};
fs.copyFileSync(F, BAK, fs.constants.COPYFILE_EXCL);
const zip = await JSZip.loadAsync(fs.readFileSync(F));
const wb = await zip.file('xl/workbook.xml').async('string');
const rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
const rid = wb.match(/<sheet [^>]*name="Danh sách chức năng"[^>]*r:id="([^"]+)"/)[1];
const rel = rels.match(new RegExp(`<Relationship[^>]*Id="${rid}"[^>]*>`))[0];
const path = 'xl/' + rel.match(/Target="\/?(?:xl\/)?([^"]+)"/)[1];
let xml = await zip.file(path).async('string');
const esc = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
for (const [ref, text] of Object.entries(note)) {
  const re = new RegExp(`<c r="${ref}"([^>]*?)(/>|>[\\s\\S]*?</c>)`);
  const m = xml.match(re); if (!m) throw new Error('khong thay o ' + ref);
  const style = m[1].match(/\ss="\d+"/)?.[0] ?? '';
  xml = xml.replace(re, () => `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`);
  console.log(ref, 'dong:', xml.match(new RegExp(`<row r="${ref.slice(1)}"[^>]*>`))[0]);
}
console.log('cot', xml.match(/<cols>[\s\S]*?<\/cols>/)?.[0]);
zip.file(path, xml);
fs.writeFileSync(F, await zip.generateAsync({ type:'nodebuffer', compression:'DEFLATE' }));
const a = X.readFile(BAK), b = X.readFile(F);
const diff = [];
for (const n of a.SheetNames) for (const k of new Set([...Object.keys(a.Sheets[n]), ...Object.keys(b.Sheets[n])])) {
  if (k.startsWith('!')) continue; if (String(a.Sheets[n][k]?.v) !== String(b.Sheets[n][k]?.v)) diff.push(`${n}!${k}`); }
console.log('o thay doi:', diff.join(', '));
const E = (await import('exceljs')).default; const w = new E.Workbook(); await w.xlsx.readFile(F);
console.log('exceljs mo lai OK, F43 =', w.getWorksheet('Danh sách chức năng').getCell('F43').text.slice(0,60), 'wrap', w.getWorksheet('Danh sách chức năng').getCell('F43').alignment?.wrapText);
