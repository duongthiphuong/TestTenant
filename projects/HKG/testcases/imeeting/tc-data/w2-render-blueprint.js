/**
 * Render blueprint wave 2 từ w2-plan.js + template. node projects/HKG/testcases/imeeting/tc-data/w2-render-blueprint.js
 * Câu hỏi: «Ảnh hưởng» tự quét từ ghi chú trong plan (mọi lá nhắc Q-HKG-n).
 */
const fs = require('fs');
const path = require('path');
const PLAN = require('./w2-plan');
const DIR = path.join(__dirname, '..');
const TPL = path.join(DIR, 'blueprint_wave2_PhienHop_20261006.tpl.md');
const OUT = path.join(DIR, 'blueprint_wave2_PhienHop_20261006.md');

const QUESTIONS = [
  ['Q-HKG-87', 'Chữ thông báo phiên họp: spec (UI cũ) «Vui lòng điền tiêu đề cho phiên họp!», «Vui lòng không bỏ trống loại phiên họp!», «Vui lòng chọn địa điểm phòng họp…», «Vui lòng chọn người chủ trì…», «Thêm phiên họp thành công», «Cập nhật phiên họp thành công», «Xóa thành công phiên họp!», «Phê duyệt phiên họp thành công», «Vui lòng nhập lý do từ chối» — UI iMeeting đã đổi chữ validation (6 câu Observed). Theo bên nào? Chữ toast thành công và popup xóa chưa quan sát.', 'BA'],
  ['Q-HKG-88', 'Chủ trì chọn 1 hay nhiều? Thư ký: spec bắt buộc + chỉ 1 + loại trừ chủ trì (CHNND_60–63), UI không có dấu * — còn bắt buộc không?', 'BA'],
  ['Q-HKG-89', 'Giấy mời có bắt buộc khi lưu/gửi duyệt phiên không? Spec CHNND_158 bắt buộc, UI không có dấu *.', 'BA'],
  ['Q-HKG-90', 'Mặc định form: spec Loại/Địa điểm = giá trị đầu danh sách (CHNND_10, 36), UI để trống · ngày giờ mặc định «bây giờ → +4 giờ» · định dạng DD-MM-YYYY (spec dd/mm/yyyy) · spec cấm chọn quá khứ (CHNND_101), lịch không chặn · đổi ngày bắt đầu có kéo ngày kết thúc · công tắc «Chuẩn bị tài liệu sau khi công bố» mặc định Tắt — đúng thiết kế?', 'BA'],
  ['Q-HKG-91', '«Gửi Email» mặc định Bật và «Tiêu đề email» bắt buộc khi bật → không nhập thì không Lưu được phiên. Đúng thiết kế? Mặc định nên Bật hay Tắt?', 'BA'],
  ['Q-HKG-92', 'Đóng / F5 / Esc khi đang nhập dở form phiên: spec mâu thuẫn — CHNND_133 «lưu vào bản nháp», CHNND_139 «không tạo bản nháp», CHNND_163 «F5 vẫn ở màn thêm mới». UI: không hỏi, không lưu. Theo bên nào?', 'BA'],
  ['Q-HKG-93', 'Ai được tạo phiên họp? Trên hệ chỉ admin có nút Thêm mới; «người có vai trò tạo phiên họp» (CHNND_1) là tài khoản nào — `quan_ly` có quyền tạo không?', 'BA'],
  ['Q-HKG-94', 'Phạm vi danh sách /admin/meetings theo vai trò: Observed chu_tri và quan_ly thấy cả 12 phiên (kể cả không liên quan), thu_ky 3, thanh_vien/ho_tro 0 dù là thành phần phiên Công bố. Spec CHNND_2–7: chủ trì/thư ký xem phiên đã công bố tại danh sách; người tham dự xem ở lịch cá nhân. Đúng? quan_ly xóa / làm gì với phiên Bản nháp?', 'BA'],
  ['Q-HKG-95', 'Bắt đầu phiên trước giờ dự kiến có được không? Quá giờ kết thúc mà chưa Kết thúc thì trạng thái tự đổi không?', 'BA'],
  ['Q-HKG-96', 'Sửa phiên Đang diễn ra: trường nào sửa được (spec CHNND_195–203 chưa test: khóa Địa điểm, thêm/xóa nội dung theo thời điểm, gia hạn không duyệt lại). D-09 «chưa nêu».', 'BA'],
  ['Q-HKG-97', 'Sửa phiên Công bố: đổi khách mời / thành phần / nội dung có phải duyệt lại không (CHNND_145 có khách mời, CHNND_164 chỉ thời gian–địa điểm)? Thành phần có nhận thông báo cập nhật không?', 'BA'],
  ['Q-HKG-98', 'Nhãn trạng thái: D-08 «Bị từ chối», «Đã diễn ra» — bộ lọc UI «Từ chối», «Hoàn thành». Chấm theo chữ nào? Sau Từ chối người tạo sửa và Gửi Duyệt lại được không? Lý do từ chối tối đa bao nhiêu ký tự?', 'BA'],
  ['Q-HKG-99', 'Hủy phiên: lý do có bắt buộc không? Ai được hủy (người tạo, QL lịch đơn vị — form của quan_ly không có nút Hủy)? Hủy được ở Bản nháp / Chờ duyệt không?', 'BA'],
  ['Q-HKG-101', 'Đặt trùng phòng cùng giờ với phiên khác: chặn, cảnh báo hay cho phép? Timeline phòng họp (CHNND_21–23) còn trong phạm vi không — UI không thấy.', 'BA'],
  ['Q-HKG-102', 'Nội dung phiên: giờ mặc định khi Thêm nội dung · phải nằm trong thời gian phiên? được chồng giờ? kết thúc ≤ bắt đầu báo gì · đổi giờ bắt đầu phiên có dời nội dung (CHNND_169, 183) · «Đồng bộ thành phần / tài liệu» (CHNND_124–127) còn không.', 'BA'],
  ['Q-HKG-103', 'Danh sách phiên: sắp xếp mặc định (API creationTime desc), cỡ trang và các mức, «Đến trang» nhập sai, trim từ khóa, màu nhãn trạng thái, nghĩa lọc Thời gian bắt đầu/kết thúc (theo ngày bắt đầu? giao khoảng?), bộ lọc Loại/Địa điểm có mục Không hoạt động không.', 'BA'],
  ['Q-HKG-104', 'Tiêu đề phiên «không giới hạn» (CHNND_31) — giới hạn thật của DB/API là bao nhiêu?', 'Dev'],
];

function ids(plan) {
  const out = [];
  for (const s of plan) {
    let i = 0;
    for (const u of s.ucs) for (const b of u.branches) for (const it of b.items) {
      i++;
      out.push({ sheet: s, uc: u, br: b, id: s.prefix + String(i).padStart(2, '0'), text: it[0], p: it[1], note: it[2] || '' });
    }
  }
  return out;
}
const ALL = ids(PLAN);
const short = (id) => id.replace('HKG_', '');
const dots = (s, w) => s + ' ' + '.'.repeat(Math.max(3, w - [...s].length));

function tree(sheet) {
  const rows = ALL.filter((x) => x.sheet === sheet);
  const L = [`SHEET: ${sheet.sheet}          prefix ${sheet.prefix.replace(/_$/, '')}          ${rows.length} TC + 1 charter`, '│'];
  sheet.ucs.forEach((u, ui) => {
    const ucRows = rows.filter((x) => x.uc === u);
    L.push(`├─ ${dots(`UC-${String(ui + 1).padStart(2, '0')}  ${u.name}`, 70)} ${ucRows.length}`);
    u.branches.forEach((b, bi) => {
      const last = bi === u.branches.length - 1;
      const bRows = ucRows.filter((x) => x.br === b);
      L.push(`│  ${last ? '└─' : '├─'} ${dots(`[${b.tag}]  ${b.name}`, 68)} ${bRows.length}`);
      bRows.forEach((r, ri) => {
        const lastLeaf = ri === bRows.length - 1;
        const note = r.note ? '  ' + r.note : '';
        L.push(`│  ${last ? '   ' : '│  '} ${lastLeaf ? '└─' : '├─'} ${dots(r.text, 64)} ${short(r.id)} ${r.p}${note}`);
      });
    });
    L.push('│');
  });
  return L.join('\n');
}

function questions() {
  return QUESTIONS.map(([q, text, who]) => {
    const re = new RegExp(q + '(?!\\d)');
    const hit = ALL.filter((x) => re.test(x.note)).map((x) => short(x.id));
    return `| ${q} | ${text.replace(/\|/g, '/')} | ${hit.length ? hit.join(', ') + ` · ${hit.length} TC` : '— (chưa gắn case)'} | ${who} |`;
  }).join('\n');
}

const totals = PLAN.map((s) => `${s.sheet} ${ALL.filter((x) => x.sheet === s).length}`).join(' · ');
const tongLine = `${totals} · **tổng ${ALL.length} TC + 3 charter**. Priority: ${['P0', 'P1', 'P2', 'P3'].map((p) => `${p} ${ALL.filter((x) => x.p === p).length}`).join(' · ')}. Ghi nhận/PENDING ${ALL.filter((x) => /PENDING|⚠0/.test(x.note)).length} · lane security ${ALL.filter((x) => /security/.test(x.note)).length}.`;
let md;
if (fs.existsSync(TPL)) {
  // lần đầu: điền template
  md = fs.readFileSync(TPL, 'utf8');
  for (const s of PLAN) {
    const key = s.prefix.replace('HKG_', '').replace('_', '');
    md = md.replace(`{{TREE_${key}}}`, tree(s)).replace(`{{N_${key}}}`, ALL.filter((x) => x.sheet === s).length);
  }
  md = md.replace('{{QUESTIONS}}', questions());
  md = md.replace('## 5. Đề xuất gộp', `## 4b. Tổng\n\n${tongLine}\n\n## 5. Đề xuất gộp`);
  if (/\{\{/.test(md)) throw new Error('còn placeholder: ' + md.match(/\{\{[^}]+\}\}/g));
} else {
  // các lần sau: cập nhật tại chỗ cây, số đếm, bảng câu hỏi, dòng tổng
  md = fs.readFileSync(OUT, 'utf8');
  for (const s of PLAN) {
    const n = ALL.filter((x) => x.sheet === s).length;
    const esc = s.sheet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reTree = new RegExp(`SHEET: ${esc}[\\s\\S]*?\\n(?=└─ \\[ET\\])`);
    if (!reTree.test(md)) throw new Error('không thấy cây ' + s.sheet);
    md = md.replace(reTree, () => tree(s) + '\n');
    md = md.replace(new RegExp(`(prefix \`${s.prefix}\` — \\*\\*)\\d+( TC\\*\\*)`), `$1${n}$2`);
  }
  md = md.replace(/(\| Q \| Câu hỏi \| Ảnh hưởng \| Hỏi ai \|\n\|---\|---\|---\|---\|\n)(\| Q-HKG-[\s\S]*?\n)(?=\n)/, (_, h) => h + questions() + '\n');
  md = md.replace(/## 4b\. Tổng\n\n[^\n]*\n/, `## 4b. Tổng\n\n${tongLine}\n`);
}
fs.writeFileSync(OUT, md);
module.exports = { QUESTIONS, ALL };
console.log('OK', OUT, ALL.length);
