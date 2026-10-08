/**
 * Render blueprint wave 4 từ w4-plan.js + template. node projects/HKG/testcases/imeeting/tc-data/w4-render-blueprint.js
 * Câu hỏi: «Ảnh hưởng» tự quét từ ghi chú trong plan (mọi lá nhắc Q-HKG-n). Ma trận phủ theo kỹ thuật tự đếm từ plan.
 * Template: `@cN` = lá thứ N của w4-plan-tlc.js, `@pN` = lá thứ N của w4-plan-tlp.js — đổi sang ID thật theo cách cắt sheet.
 */
const fs = require('fs');
const path = require('path');
const PLAN = require('./w4-plan');
const TLC = require('./w4-plan-tlc');
const TLP = require('./w4-plan-tlp');
const DIR = path.join(__dirname, '..');
const TPL = path.join(__dirname, 'blueprint_wave4_TaiLieu_20261007.tpl.md');
const OUT = path.join(DIR, 'blueprint_wave4_TaiLieu_20261007.md');

const QUESTIONS = [
  ['Q-HKG-129', 'Danh sách định dạng tải lên chính thức cho tài liệu phiên (form phiên, màn chờ, trong phòng), tài liệu cá nhân và nhóm tài liệu? Spec mâu thuẫn: TLPH_77 «doc, docx, xls, xlsx, pdf, img, video» ≠ TLPH_105 (nhóm) «doc, docx, xls, xlsx, pdf» ≠ TLPH_139 / TLCN_57 17 đuôi (có txt, ppt, pptx, svg, webp, mov, mp3). «img» không phải đuôi thật — gồm những đuôi nào? csv, gif, zip có được không?', 'BA'],
  ['Q-HKG-130', 'Số file tối đa mỗi lần chọn / mỗi chủ đề, tổng dung lượng một lô và độ dài tối đa tên file khi tải lên? TLCN_53 ghi «không giới hạn» (spec thử 50 file), TLCN_62 «theo cấu hình thiết bị» — không nguồn nào ra số.', 'PO / Dev'],
  ['Q-HKG-131', 'Độ dài tối đa tên tài liệu (popup Sửa, đổi tên inline) và tên nhóm tài liệu cá nhân: «giới hạn dưới 256 kí tự» (TLCN_14–35) là tối đa 255 hay 256? Vượt thì tự cắt (TLCN_20) hay báo «Không được dài quá 256 ký tự!» như tên chủ đề / tên nhóm ở form phiên (TLPH_54)? Tên tài liệu ở form phiên có giới hạn không?', 'BA / Dev'],
  ['Q-HKG-132', 'Server kiểm định dạng theo nội dung (magic bytes) hay chỉ theo đuôi (exe đổi thành .pdf)? Có quét virus không? File 0 byte ở form phiên có bị chặn như trong phòng (TLCN_64 «Ten_file không hợp lệ! Không thể tải lên») không? PDF hỏng xử lý thế nào?', 'Dev'],
  ['Q-HKG-133', 'Hạn truy cập tài liệu: (a) ngày sớm nhất chọn được là hôm nay (TLPH_93 «từ ngày hiện tại») hay sau ngày phiên họp (TLPH_95)? (b) hết hạn tính từ đầu hay cuối ngày? (c) hết hạn thì người dự còn thấy / mở / tải không; ai còn thấy và ở màn nào (Note demo 11.10.2024 chỉ nói người sửa hạn thấy ở màn quản trị)?', 'BA'],
  ['Q-HKG-134', 'Thông báo về tài liệu: khi gán người chuẩn bị, khi có tài liệu mới cần duyệt («Bạn có tài liệu mới cần duyệt!» — Note demo 04.10.2024), khi gửi duyệt / duyệt / từ chối / thu hồi — kênh nào (chuông, email, app), chữ chính xác, gửi lúc Lưu hay lúc Công bố? Người chuẩn bị có nhận kết quả duyệt không?', 'BA'],
  ['Q-HKG-135', 'Nhập thẻ HTML ở Tên chủ đề / Tên nhóm / ô tìm người duyệt: spec TLPH_23, TLPH_51 ghi «báo lỗi»; checklist mục 20 #1 (đã dùng ở wave 3) là lưu và hiển thị dạng text. Chấm theo bên nào?', 'BA'],
  ['Q-HKG-136', 'Luồng duyệt khi cấu hình chồng nhau: (a) «Tự động duyệt» Bật mà vẫn có người duyệt chung — tài liệu có qua người duyệt chung không (TLPH_47, Note 02/08 nói không; TLPH_13 nói phải qua)? (b) Tắt mà không chọn người duyệt nào — tài liệu ở trạng thái gì? (c) Bật lại thì người duyệt chủ đề đã chọn bị xóa không? (d) Thành viên thêm tài liệu trong phòng vào chủ đề bật Tự động duyệt, hoặc chính người duyệt thêm tài liệu — trạng thái ban đầu là gì (TPTDt_89, TPTDt_116)?', 'BA'],
  ['Q-HKG-137', 'Tải lên file trùng tên với file đã có trong cùng chủ đề ở form phiên: ghi đè, tự thêm «_(1)» như trong phòng (TLCN_61), hay báo lỗi?', 'BA'],
  ['Q-HKG-138', 'Xóa chủ đề đang có tài liệu: tài liệu xóa hẳn hay xóa mềm? Chủ đề có tài liệu Đã duyệt trên phiên đã Công bố có được xóa không? (TLPH_271–276 chỉ thử chủ đề không nói có tài liệu.)', 'BA'],
  ['Q-HKG-139', 'Chữ đúng trên UI: «Tài liệu phiên họp» (thêm mới, TLPH_9) hay «Tài liệu họp» (chỉnh sửa, TLPH_172); «Tự động duyệt» hay «Tự động duyệt tài liệu»; «Người duyệt chủ đề» hay «Người duyệt tài liệu của chủ đề này» (Note TL 09-08-2024)?', 'BA'],
  ['Q-HKG-140', 'Hai hàng không mã TLPH R65, R66 (report «Tài liệu phiên họp») bỏ trống kỳ vọng — kiểm điều gì?', 'QA khách'],
  ['Q-HKG-141', 'Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật: trước Công bố người chuẩn bị bị chặn bằng cách nào (ẩn nút, báo lỗi, API từ chối)? Có áp cho chu_tri, admin không? (README §4.1 chỉ nêu kết quả.)', 'BA / Dev'],
  ['Q-HKG-142', 'Tìm theo tên tài liệu / tên nhóm ở tab Tài liệu form phiên (biên bản 09-08-2024 bổ sung) có trong bản build không? Report chỉ có tìm theo tên chủ đề.', 'BA'],
  ['Q-HKG-143', 'Chuyển trạng thái tài liệu ngoài luồng Chờ duyệt → Đã duyệt / Bị từ chối: (a) Bị từ chối → Đã duyệt; (b) Đã duyệt → Từ chối / Hủy duyệt («Phân tích nghiệp vụ» có «Hủy duyệt»); (c) duyệt hàng loạt khi lẫn trạng thái; (d) người chuẩn bị xóa tài liệu Đã duyệt (README §4.2: chỉ xóa khi chưa gửi / thu hồi / bị từ chối); (e) sửa tên / tải lại tài liệu Đã duyệt hoặc Bị từ chối có về Chờ duyệt không; (f) người duyệt còn xem tài liệu không công khai sau khi đã duyệt không?', 'BA'],
  ['Q-HKG-144', 'Nhóm tài liệu ở form phiên: Hủy popup có hiện toast «Lưu nhóm tài liệu không thành công» (TLPH_108 — bất thường cho thao tác Hủy)? Nhóm rỗng lưu được không? Trùng tên nhóm trong cùng chủ đề có bị chặn không?', 'BA'],
  ['Q-HKG-145', 'Chọn tài liệu từ thư viện cá nhân là sao chép hay liên kết? Xóa file gốc trong thư viện thì tài liệu phiên còn không?', 'Dev'],
  ['Q-HKG-146', 'Người duyệt tài liệu, người chuẩn bị tài liệu, QL lịch của đơn vị được gán chuẩn bị / duyệt vào tab Tài liệu của panel Quản trị bằng đường nào (nút Quản trị, thông báo, danh sách phiên)? Có thấy tab Thành phần / Phiếu không? «Người quản trị», «Cấu hình phiên họp» ở MHQT_1 ứng với vai trò / quyền nào trên iMeeting? (MHQT_1 không liệt kê họ; QTTL_1–4 «vào màn hình quản trị > Tài liệu»; Note demo 04.10.2024 «vào từ thông báo / danh sách phiên»; Observed 2026-10-06 nguoi_duyet_tl không thấy phiên.)', 'BA'],
  ['Q-HKG-147', 'Panel Quản trị theo trạng thái phiên: phiên Bản nháp / Chờ duyệt có mở được không (MHQT_1 tiền điều kiện «đã công bố»)? Phiên Đã hủy / Hoàn thành còn Duyệt / Từ chối tài liệu và đổi trạng thái thành phần không?', 'BA'],
  ['Q-HKG-148', 'iMeeting có cấp Chủ đề và Nhóm tài liệu không? Spec UI cũ có (TLPH, QTPH R73–96, R113, R161–208); Observed panel Quản trị 2026-10-06 chưa thấy. Nếu không có thì UC Chủ đề, Nhóm tài liệu và các lá tìm / duyệt theo chủ đề, nhóm đều BLOCKED.', 'BA'],
  ['Q-HKG-149', 'Duyệt / Từ chối hàng loạt: tick dòng + nút thanh công cụ (Observed)? Có «Duyệt / Từ chối tất cả» không (Note 04.10.2024 «thêm» ↔ Note 11.10.2024 «chưa có»)? Duyệt theo nhóm / chủ đề / nội dung / cả phiên (QTPH R211–214) còn không? Không tick dòng nào thì nút khóa hay báo?', 'BA / Dev'],
  ['Q-HKG-150', 'Tài liệu Bị từ chối: ngoài người tải, người duyệt, chủ trì còn ai thấy (màn chờ, trong phòng)? README §4.2 chỉ nói «Đã duyệt mới hiện với thành viên».', 'BA'],
  ['Q-HKG-151', 'README §4.2 có trạng thái «Bản nháp», «Thu hồi»; panel Quản trị chỉ có bộ đếm Đã duyệt · Từ chối · Chờ duyệt. Hai trạng thái đó còn trên iMeeting không, hiện ở đâu, đếm vào đâu?', 'BA'],
  ['Q-HKG-152', 'MHQT_41 ghi chuyển Tham gia → Vắng mặt thì «Tham gia +1, Vắng −1» — ngược logic, mâu thuẫn MHQT_60. Xác nhận đúng là Tham gia −1, Vắng mặt +1?', 'BA'],
  ['Q-HKG-153', 'Lý do vắng toàn khoảng trắng khi người quản trị đổi trạng thái hộ ở tab Thành phần: chặn như để trống (MHQT_48) hay lưu rỗng (MHQT_49 chỉ nói «tự xóa khoảng trắng»)?', 'BA'],
  ['Q-HKG-154', '«Đồng bộ thành phần» của nội dung bật ở đâu trên form phiên iMeeting (wave 2 chưa thấy công tắc)? Tổng «không tính đồng bộ» (MHQT_37) nghĩa là người đồng bộ không được đếm, hay không bị đếm lặp?', 'BA / QA'],
  ['Q-HKG-155', 'Popup Thêm / Sửa tài liệu ở panel Quản trị và ở tab Tài liệu form phiên có dùng chung một thành phần không? Nếu chung: kiểm trường (tên, dung lượng, định dạng, 0 byte, trùng) một lần ở sheet «Tài liệu phiên - Tệp, nhóm», panel chỉ smoke.', 'Dev / QA'],
  ['Q-HKG-156', 'Nội dung ghi chú có bắt buộc không? GC_14 «không bắt buộc» ↔ GC_26 / GC_33 có thông báo «Nội dung ghi chú không được để trống». Nếu bắt buộc: nút Gửi mờ hay báo lỗi? Sửa xóa hết nội dung thì sao?', 'BA'],
  ['Q-HKG-157', 'UI mới có ô «Tiêu đề ghi chú» không (GC_3 nhắc, không có case)? Nếu có: bắt buộc không, độ dài tối đa, có tìm theo tiêu đề không? Ghi chú gắn theo phiên hay theo người dùng toàn hệ?', 'BA'],
  ['Q-HKG-158', 'Người hỗ trợ có được thêm tài liệu phiên không? «Phân tích nghiệp vụ», README §2 (chỉ xem / tải) ↔ TPTDt_117 (thêm được).', 'BA'],
  ['Q-HKG-159', 'Thêm nhóm tài liệu cá nhân: trong phòng tự đặt tên «Nhóm tài liệu mới», không popup (TLCN_77–78); ở màn chờ hiện popup nhập tên (TLCNc_76) — chủ ý hay lệch?', 'BA'],
  ['Q-HKG-160', 'Thu hồi tài liệu cá nhân Đã duyệt: ai đồng ý thu hồi (chủ trì hay thư ký), ở màn nào (TLCN_117–118, Tài liệu cá nhân R154–R155)? Màn chờ có bước này không (TLCNc_139–142 không nhắc)? Tài liệu Bị từ chối gửi lại thẳng được không?', 'BA'],
  ['Q-HKG-161', 'Xóa tài liệu cá nhân đang Chờ duyệt / Đã duyệt: spec cho xóa và tài liệu vẫn còn ở phiên (TLCN_125–126); README §4.2 nói phải thu hồi trước. Bên nào đúng?', 'BA'],
  ['Q-HKG-162', 'Chủ trì xóa tài liệu của thành viên khỏi phiên: Tài liệu cá nhân của thành viên hiển thị trạng thái gì («(Không có)» — TPTDt_136)? Thành viên có gửi lại được không?', 'BA'],
  ['Q-HKG-163', 'Phiên Đã kết thúc: tài liệu phiên còn xem / tải được không, còn thêm / gửi duyệt được không, ghi chú còn sửa được không?', 'BA'],
  ['Q-HKG-164', 'Thành viên không thuộc «Cá nhân/đơn vị chuẩn bị» của chủ đề có được thêm tài liệu vào chủ đề đó trong phòng không? TPTDt_1 ↔ TLPH_4.', 'BA'],
  ['Q-HKG-165', 'Trong phòng họp iMeeting, Tài liệu cá nhân mở từ đâu? Observed 2026-10-06: thanh công cụ đáy không có icon Tài liệu cá nhân riêng (TLCN_2 có).', 'BA / PO'],
];
const REUSED = [
  ['Q-HKG-01'], ['Q-HKG-26'], ['Q-HKG-42', 'điều kiện chạy: build đã gồm fix L-01 chưa — ghi vào dấu vân tay trước QTP_32, QTP_55'],
  ['Q-HKG-49'], ['Q-HKG-55'], ['Q-HKG-68'], ['Q-HKG-70'], ['Q-HKG-73'], ['Q-HKG-76'], ['Q-HKG-77'], ['Q-HKG-81'], ['Q-HKG-85'],
  ['Q-HKG-90'], ['Q-HKG-92'], ['Q-HKG-102'], ['Q-HKG-107'], ['Q-HKG-110'], ['Q-HKG-115'], ['Q-HKG-117'], ['Q-HKG-118'],
];
const TECHS = ['EP', 'BVA', 'DT', 'ST', 'EG', 'CL', 'AUTHZ'];

function ids(plan) {
  const out = [];
  for (const s of plan) {
    let i = 0;
    s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
      i++;
      out.push({ sheet: s, uc: u, ui, br: b, id: s.prefix + String(i).padStart(2, '0'), text: it[0], p: it[1], note: it[2] || '', tag: it[3] || b.tag });
    })));
  }
  return out;
}
const ALL = ids(PLAN);
const short = (id) => id.replace('HKG_', '');
const dots = (s, w) => s + ' ' + '.'.repeat(Math.max(3, w - [...s].length));
const hits = (q) => {
  const re = new RegExp(q + '(?!\\d)');
  return ALL.filter((x) => re.test(x.note)).map((x) => short(x.id));
};

const SRC = {
  c: ALL.filter((r) => TLC.ucs.includes(r.uc)),
  p: ALL.filter((r) => TLP.ucs.includes(r.uc)),
};
function srcId(kind, n) {
  const x = SRC[kind][n - 1];
  if (!x) throw new Error(`không có lá @${kind}${n}`);
  return short(x.id);
}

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
        const tagNote = r.tag !== b.tag ? `  [${r.tag}]` : '';
        const note = r.note ? '  ' + r.note : '';
        L.push(`│  ${last ? '   ' : '│  '} ${lastLeaf ? '└─' : '├─'} ${dots(r.text, 64)} ${short(r.id)} ${r.p}${tagNote}${note}`);
      });
    });
    L.push('│');
  });
  return L.join('\n');
}

function techMatrix(sheet) {
  const rows = ALL.filter((x) => x.sheet === sheet);
  const head = `| UC | ${TECHS.join(' | ')} | ET |`;
  const sep = `|---|${TECHS.map(() => '---:').join('|')}|---|`;
  const body = sheet.ucs.map((u, ui) => {
    const r = rows.filter((x) => x.uc === u);
    const cells = TECHS.map((t) => r.filter((x) => x.tag === t).length || '–');
    return `| UC-${String(ui + 1).padStart(2, '0')} ${u.name} | ${cells.join(' | ')} | ${ui === 0 ? '1 (cả sheet)' : '–'} |`;
  });
  return [head, sep, ...body].join('\n');
}

function questions() {
  return QUESTIONS.map(([q, text, who]) => {
    const h = hits(q);
    return `| ${q} | ${text.replace(/\|/g, '/')} | ${h.length ? h.join(', ') + ` · ${h.length} TC` : '— (chưa gắn case)'} | ${who} |`;
  }).join('\n');
}

function reused() {
  return REUSED.map(([q, why]) => {
    const h = hits(q);
    return `| ${q} | ${h.length ? h.join(', ') + ` · ${h.length} TC` : '—'}${why ? ' · ' + why : ''} |`;
  }).join('\n');
}

const totals = PLAN.map((s) => `${s.sheet} ${ALL.filter((x) => x.sheet === s).length}`).join(' · ');
const tongLine = `${totals} · **tổng ${ALL.length} TC + ${PLAN.length} charter**. Priority: ${['P0', 'P1', 'P2', 'P3'].map((p) => `${p} ${ALL.filter((x) => x.p === p).length}`).join(' · ')}. Ghi nhận/PENDING ${ALL.filter((x) => /PENDING|ghi nhận|⚠0/.test(x.note + ' ' + x.text)).length} · ⚠0 ${ALL.filter((x) => /⚠0/.test(x.note + ' ' + x.text)).length} · lane security ${ALL.filter((x) => /security/.test(x.note)).length} · có Observed ${ALL.filter((x) => /Observed/.test(x.note)).length}.`;

let md;
const tpl = fs.existsSync(TPL) ? fs.readFileSync(TPL, 'utf8').replace(/\r\n/g, '\n') : '';
if (fs.existsSync(TPL) && !tpl.trim()) throw new Error('template rỗng — không render để khỏi xóa trắng blueprint: ' + TPL);
if (tpl) {
  md = tpl;
  for (const s of PLAN) {
    const key = s.prefix.replace('HKG_', '').replace('_', '');
    md = md.replace(`{{TREE_${key}}}`, tree(s)).split(`{{N_${key}}}`).join(String(ALL.filter((x) => x.sheet === s).length));
    md = md.replace(`{{TECH_${key}}}`, techMatrix(s));
  }
  md = md.replace('{{QUESTIONS}}', questions()).replace('{{REUSED}}', reused()).replace('{{TONG}}', tongLine);
  md = md.replace(/@([cp])(\d+)/g, (_, k, n) => srcId(k, Number(n)));
  if (/\{\{/.test(md)) throw new Error('còn placeholder: ' + md.match(/\{\{[^}]+\}\}/g));
} else {
  md = fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n');
  for (const s of PLAN) {
    const n = ALL.filter((x) => x.sheet === s).length;
    const esc = s.sheet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reTree = new RegExp(`SHEET: ${esc}[\\s\\S]*?\\n(?=└─ \\[ET\\])`);
    if (!reTree.test(md)) throw new Error('không thấy cây ' + s.sheet);
    md = md.replace(reTree, () => tree(s) + '\n');
    md = md.replace(new RegExp(`(prefix \`${s.prefix}\` — \\*\\*)\\d+( TC\\*\\*)`), `$1${n}$2`);
    const key = s.prefix.replace('HKG_', '').replace('_', '');
    md = md.replace(new RegExp(`(<!-- TECH_${key} -->\\n)[\\s\\S]*?(?=\\n<!-- /TECH -->)`), (_, h) => h + techMatrix(s));
  }
  md = md.replace(/(\| Q \| Câu hỏi \| Ảnh hưởng \| Hỏi ai \|\n\|---\|---\|---\|---\|\n)(\| Q-HKG-[\s\S]*?\n)(?=\n)/, (_, h) => h + questions() + '\n');
  md = md.replace(/(\| Q \| Case wave 4 \|\n\|---\|---\|\n)(\| Q-HKG-[\s\S]*?\n)(?=\n)/, (_, h) => h + reused() + '\n');
  md = md.replace(/## 9\. Tổng\n\n[^\n]*\n/, `## 9. Tổng\n\n${tongLine}\n`);
}
fs.writeFileSync(OUT, md);
module.exports = { QUESTIONS, REUSED, ALL, hits };
if (require.main === module) console.log('OK', OUT, ALL.length);
