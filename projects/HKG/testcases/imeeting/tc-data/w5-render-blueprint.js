/**
 * Render blueprint wave 5 từ w5-plan.js + template. node projects/HKG/testcases/imeeting/tc-data/w5-render-blueprint.js
 * Câu hỏi: «Ảnh hưởng» tự quét từ ghi chú trong plan (mọi lá nhắc Q-HKG-n). Ma trận phủ theo kỹ thuật tự đếm từ plan.
 * Template: `@mN` / `@qN` / `@bN` / `@pN` = lá thứ N của sheet MP / PLQ / PLB / PLP — đổi sang ID thật.
 */
const fs = require('fs');
const path = require('path');
const PLAN = require('./w5-plan');
const DIR = path.join(__dirname, '..');
const TPL = path.join(__dirname, 'blueprint_wave5_Phieu_20261008.tpl.md');
const OUT = path.join(DIR, 'blueprint_wave5_Phieu_20261008.md');

const QUESTIONS = [
  ['Q-HKG-167', 'Bộ quyền phiếu trên iMeeting: spec tách Quản lý mẫu phiếu / Tạo / Sửa / Xóa mẫu, Quản lý phiếu / Xem tất cả / Điều hành tất cả / Tạo / Sửa / Xóa / Sao chép phiếu (#4048). Các quyền này gán cho vai trò nào (Quản trị, Lãnh đạo, Cán bộ)? Lãnh đạo xem `/admin/votings/surveys` chỉ đọc theo quyền gì? Không có màn phân quyền (Q-HKG-45) thì dựng tài khoản chia quyền lẻ thế nào?', 'BA / Dev'],
  ['Q-HKG-168', 'Tiêu đề mẫu phiếu / phiếu vượt 256 ký tự: MPLYK_16 «cắt từ khoảng trắng gần ký tự 256 nhất» ≠ MPLYK_37/58 «bỏ các ký tự sau 256». UI đang chặn gõ ở 256 (maxlength). Dán chuỗi dài thì kỳ vọng là gì?', 'BA'],
  ['Q-HKG-169', 'Trùng tiêu đề mẫu phiếu: có so không phân biệt HOA/thường, sau khi cắt khoảng trắng, có dấu/không dấu? Phiếu (không phải mẫu) có kiểm trùng tiêu đề không?', 'BA'],
  ['Q-HKG-170', 'Giới hạn nội dung phiếu: số vấn đề tối đa; số phương án tối thiểu / tối đa của Chọn 1 và Chọn nhiều; độ dài Mô tả, Nội dung biểu quyết, phương án; hai phương án trùng chữ; khi biểu quyết — Chọn nhiều không chọn gì, bỏ trống một vấn đề thì có gửi được không?', 'BA'],
  ['Q-HKG-171', 'Xóa vấn đề cuối cùng của mẫu / phiếu: nút xóa có bị ẩn không; nếu xóa được thì Lưu báo gì?', 'BA'],
  ['Q-HKG-172', 'Phiếu tạo từ mẫu là bản sao hay liên kết? Sửa / xóa mẫu có ảnh hưởng phiếu đã tạo không? Xóa mẫu đang được dùng có bị chặn không?', 'Dev'],
  ['Q-HKG-173', 'Chữ đúng các thông báo: xóa mẫu («Xóa thành công» hay «Đã xóa thành công»), cập nhật mẫu, trạng thái danh sách trống, xóa phiếu đang biểu quyết (UI ≠ QLPLYK_228), tiêu đề popconfirm. Chấm theo chữ nào?', 'BA'],
  ['Q-HKG-175', 'Thời gian biểu quyết (giờ, phút): UI báo «1–99999» — đơn vị là giờ hay phút, có là giới hạn chính thức không? Phút > 59 chặn hay quy đổi? Không chọn radio nào thì phiếu chạy không giới hạn hay bị chặn?', 'BA / Dev'],
  ['Q-HKG-176', 'Thời điểm kết thúc: định dạng chuẩn («DD/MM/YYYY HH:mm» trên UI ≠ «giờ:phút ngày-tháng-năm» trong spec); biên sát giờ hiện tại; Thời gian biểu quyết tính từ lúc Chạy hay lúc Hoàn thành; thời điểm đã qua khi bấm Chạy thì sao?', 'BA'],
  ['Q-HKG-177', 'Tệp đính kèm phiếu: danh sách định dạng (QLPLYK_77 ≠ PBQCHPH_42; popup hiện cho cả video), dung lượng 50MB tính 1024² hay 10⁶ (Q-HKG-26), chữ thông báo; có dùng chung popup với tài liệu phiên không?', 'BA / Dev'],
  ['Q-HKG-178', 'Thành phần phiếu: build có «Người điều hành», spec QLPLYK_74 có «Người theo dõi» — là một? Đồng bộ từ phiên đưa vai trò nào vào đâu (Hỗ trợ, khách mời, đơn vị)? Tự cập nhật khi thành phần phiên đổi? Một người hai vai? Lưu nháp khi thiếu thành phần?', 'BA'],
  ['Q-HKG-179', 'Sửa phiếu Đang biểu quyết: những trường nào được sửa (thành phần, thời gian, nội dung)? Bỏ người đã gửi thì phiếu của họ tính sao? Rút thời gian xuống dưới thời gian đã chạy thì sao?', 'BA'],
  ['Q-HKG-180', 'Nút trên dòng phiếu theo vai trò × trạng thái: người điều hành (không phải người tạo) ở `/admin/votings/surveys` chỉ thấy Xem (Observed) — spec QLPLYK_6 cho Chạy / Sao chép; Bản nháp hiện nút gì; ai được Xóa phiếu Đã công bố?', 'BA'],
  ['Q-HKG-181', 'Biểu quyết theo đơn vị / nhóm: chọn đơn vị thì trưởng hay đại diện đơn vị biểu quyết; trên iMeeting ai là trưởng đơn vị; có Nhóm không; tài khoản test nào dùng được?', 'BA / Dev'],
  ['Q-HKG-182', 'Phiếu trong phiên × trạng thái phiên: chạy phiếu khi phiên mới Công bố / nội dung chưa bắt đầu có được không (Observed: được)? Hủy / xóa / kết thúc phiên khi phiếu đang chạy thì phiếu ra sao? Phiếu còn gắn phiên hay về «Độc lập»?', 'BA'],
  ['Q-HKG-183', 'Ngăn kéo «Chọn từ danh sách phiếu» liệt kê phiếu nào (Bản nháp, Hoạt động, phiếu của người khác, phiếu đã gắn phiên khác)? Chọn nhiều phiếu một lần được không?', 'BA'],
  ['Q-HKG-184', 'Chưa xác nhận tham gia (D-04): build ẩn hẳn nút, spec (QLPLYK_240, PLYKCT_57) hiện nút rồi cảnh báo — chấm theo bên nào? Phiếu của phiên ở «Phiếu của tôi» có cùng luật chặn không? Người nhận ủy quyền biểu quyết thì phiếu ghi cho ai?', 'BA'],
  ['Q-HKG-185', 'Chạy / Kết thúc / Công bố không có hộp xác nhận và không hoàn tác (Observed). Có cần hộp xác nhận không? Phiếu Kết thúc có mở lại được không?', 'BA / PO'],
  ['Q-HKG-186', 'Kết quả: % tính trên tổng thành phần hay trên số đã biểu quyết, làm tròn mấy chữ số? «Cho phép xem kết quả chi tiết» Tắt thì người tạo / người có quyền điều hành tất cả còn thấy chi tiết không (QLPLYK_108 ≠ PBQCHPH_16)?', 'BA'],
  ['Q-HKG-187', 'Báo vắng sau khi đã gửi phiếu của phiên: có cho Báo vắng không? Phiếu đã gửi còn được tính vào kết quả không? (Jordan W5 #96)', 'BA'],
];
const REUSED = [
  ['Q-HKG-26'], ['Q-HKG-42', 'L-02: Bắt đầu phiên không sinh request — chặn lá trong phòng họp'], ['Q-HKG-55'], ['Q-HKG-68'], ['Q-HKG-72'],
  ['Q-HKG-76'], ['Q-HKG-81'], ['Q-HKG-85'], ['Q-HKG-110'], ['Q-HKG-112'], ['Q-HKG-132'], ['Q-HKG-145'], ['Q-HKG-154'],
];
const TECHS = ['EP', 'BVA', 'DT', 'ST', 'EG', 'CL', 'AUTHZ'];
const REF = { m: PLAN[0], q: PLAN[1], b: PLAN[2], p: PLAN[3] };

function ids(plan) {
  const out = [];
  for (const s of plan) {
    let i = 0;
    s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
      i++;
      out.push({ sheet: s, uc: u, ui, br: b, n: i, id: s.prefix + String(i).padStart(2, '0'), text: it[0], p: it[1], note: it[2] || '', tag: it[3] || b.tag });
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
function srcId(kind, n) {
  const x = ALL.find((r) => r.sheet === REF[kind] && r.n === n);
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
const tongLine = `${totals} · **tổng ${ALL.length} TC + ${PLAN.length} charter**. Priority: ${['P0', 'P1', 'P2', 'P3'].map((p) => `${p} ${ALL.filter((x) => x.p === p).length}`).join(' · ')}. Ghi nhận/PENDING ${ALL.filter((x) => /PENDING|ghi nhận|⚠0/.test(x.note + ' ' + x.text)).length} · ⚠0 ${ALL.filter((x) => /⚠0/.test(x.note + ' ' + x.text)).length} · lane security ${ALL.filter((x) => /security/.test(x.note)).length} · có Observed ${ALL.filter((x) => /Observed/.test(x.note)).length} · Spec mismatch ${ALL.filter((x) => /Spec mismatch/.test(x.note)).length}.`;

const tpl = fs.readFileSync(TPL, 'utf8').replace(/\r\n/g, '\n');
if (!tpl.trim()) throw new Error('template rỗng: ' + TPL);
const unknownQ = [...new Set(ALL.flatMap((x) => x.note.match(/Q-HKG-\d+/g) || []))]
  .filter((q) => !QUESTIONS.some(([k]) => k === q) && !REUSED.some(([k]) => k === q));
if (unknownQ.length) throw new Error('lá nhắc Q chưa khai báo: ' + unknownQ.join(', '));
let md = tpl;
for (const s of PLAN) {
  const key = s.prefix.replace('HKG_', '').replace('_', '');
  md = md.replace(`{{TREE_${key}}}`, tree(s)).split(`{{N_${key}}}`).join(String(ALL.filter((x) => x.sheet === s).length));
  md = md.replace(`{{TECH_${key}}}`, techMatrix(s));
}
md = md.replace('{{QUESTIONS}}', questions()).replace('{{REUSED}}', reused()).replace('{{TONG}}', tongLine);
md = md.replace(/@([mqbp])(\d+)\b/g, (_, k, n) => srcId(k, Number(n)));
if (/\{\{/.test(md)) throw new Error('còn placeholder: ' + md.match(/\{\{[^}]+\}\}/g));
fs.writeFileSync(OUT, md);
module.exports = { QUESTIONS, REUSED, ALL, hits };
if (require.main === module) console.log('OK', OUT, ALL.length);
