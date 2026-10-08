/**
 * Render blueprint wave 3 từ w3-plan.js + template. node projects/HKG/testcases/imeeting/tc-data/w3-render-blueprint.js
 * Câu hỏi: «Ảnh hưởng» tự quét từ ghi chú trong plan (mọi lá nhắc Q-HKG-n). Ma trận phủ theo kỹ thuật tự đếm từ plan.
 */
const fs = require('fs');
const path = require('path');
const PLAN = require('./w3-plan');
const DIR = path.join(__dirname, '..');
const TPL = path.join(DIR, 'blueprint_wave3_ThamDu_20261007.tpl.md');
const OUT = path.join(DIR, 'blueprint_wave3_ThamDu_20261007.md');

const QUESTIONS = [
  ['Q-HKG-107', 'Chữ thông báo màn chờ và phòng họp: spec (UI cũ) «Lý do vắng mặt không được để trống» (MTT_21, 37, 51), «Không có giá trị hợp lệ» (TPTDc_28), «Nội dung không được để trống» (DBPH_77), lỗi giờ kết thúc để trống (DHPH_13), lý do vắng trong phòng để trống (TPTD_32–33). UI iMeeting chưa quan sát được chữ nào trong số này. Chấm theo chữ spec hay chữ UI mới?', 'BA'],
  ['Q-HKG-108', 'Danh sách «Danh sách cá nhân/đơn vị có thể ủy quyền» ở panel Ủy quyền thay mặt: Observed 2026-10-07 hiện «Không có dữ liệu». Theo «Phân tích ủy quyền» R4–R7 danh sách phải có người chưa được mời, người cũng được mời và đơn vị. Danh sách lấy từ nguồn nào (cả hệ thống, cùng đơn vị, danh bạ)? Rỗng là do cấu hình/dữ liệu hay lỗi?', 'BA / Dev'],
  ['Q-HKG-109', 'Người nhận ủy quyền chưa được mời (`nguoi_uy_quyen`) sau khi người ủy quyền Lưu: nhận thông báo qua kênh nào (chuông, email) và phiên có hiện ở Trang chủ không? (Thu hẹp — Jordan W3 #28: vế Lịch họp cá nhân đã có ở MTT_59.)', 'BA'],
  ['Q-HKG-110', 'Màn chờ của đại diện đơn vị có những nút nào (MTT_9 #8 «Ủy quyền đại diện đơn vị» vs MTT_63 «Ủy quyền thay mặt đơn vị», Báo vắng)? Đăng ký phát biểu thay đơn vị do ai thực hiện? (Thu hẹp — D-26: Observed «không thấy phiên ở Lịch họp đơn vị» là lúc `quan_ly` chưa được gán QL lịch; «đại diện đơn vị là ai» đã có ở MTT_63, README §2.)', 'BA'],
  ['Q-HKG-111', 'Nhãn trạng thái người tham dự ở màn chờ: chú thích lịch Observed «Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền». Sau Báo vắng hiện chữ gì? Người ủy quyền khi đang chờ người nhận hiện gì, và sau khi người nhận Đồng ý / Từ chối hiện gì? Người đã Báo vắng có vào phòng họp được không?', 'BA'],
  ['Q-HKG-112', 'Quy tắc ủy quyền: (a) đã ủy quyền mà Xác nhận tham gia / Báo vắng → spec MTT_33, MTT_36 «hủy ủy quyền», UseCase Màn hình chờ «chặn» — theo bên nào? (b) Lưu khi chưa chọn ai báo gì? (c) Được chọn nhiều người nhận cùng lúc không (Note Ủy quyền 18.09.2024)? (d) Đổi / xóa ủy quyền sau khi người nhận đã Đồng ý có được không? (e) Đã «Tham gia» còn ủy quyền được không; nếu được thì Tham gia bị hủy hay giữ?', 'BA'],
  ['Q-HKG-113', 'UI điều hành trong phòng iMeeting: (a) «Chỉnh sửa thời gian» nằm ở đâu — Observed chỉ thấy biểu tượng bánh răng; (b) nghĩa 2 nút bàn tay ở panel Thành phần (điểm danh / báo vắng?); (c) nút Kết thúc điểm danh ở đâu, sau khi kết thúc chủ trì còn điểm danh hộ được không; (d) nút Thêm thành phần trong phòng — Observed chưa thấy.', 'BA / Dev'],
  ['Q-HKG-114', 'Lý do từ chối đăng ký phát biểu có bắt buộc không? Spec mâu thuẫn: DBPH_96 bắt buộc, DBPH_47 không bắt buộc.', 'BA'],
  ['Q-HKG-115', 'Thao tác ở màn chờ theo trạng thái phiên: phiên Đã hủy / Hoàn thành còn nút Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng không? Phiên Đang diễn ra có cho Xác nhận tham gia, Đồng ý ủy quyền không?', 'BA'],
  ['Q-HKG-116', 'Gia hạn phiên trùng phòng phải duyệt (DHPH_30–33): ai duyệt (QL lịch đơn vị, người có quyền «Duyệt phiên họp» — D-24), duyệt ở màn nào trên iMeeting? Tới giờ kết thúc cũ mà yêu cầu chưa được duyệt thì phiên kết thúc hay chạy tiếp (DHPH_31)?', 'BA'],
  ['Q-HKG-117', 'Giới hạn độ dài thật của: lý do vắng (màn chờ, trong phòng), lý do từ chối ủy quyền, nội dung diễn biến, lý do từ chối phát biểu, nội dung chỉ định phát biểu. Spec ghi «không giới hạn» (MTT_26, DBPH_19, DBPH_51, TPTD_14, TPTD_37) — DB/API giới hạn bao nhiêu?', 'Dev'],
  // Mở sau Jordan review W3 (QA duyệt «tất cả» 2026-10-07)
  ['Q-HKG-118', 'Mời cả đơn vị lẫn cá nhân thuộc đơn vị đó: bộ đếm thành phần đếm đơn vị là 1 dòng hay từng thành viên? Cá nhân có bị gộp vào dòng đơn vị không? Trạng thái dòng đơn vị đổi theo thành viên không?', 'BA'],
  ['Q-HKG-119', 'Người đã «Vắng mặt» còn Báo vắng lại được không? Lý do mới thay, ghép, hay bị chặn? Có thông báo lần hai không?', 'BA'],
  ['Q-HKG-120', 'Thành phần mở URL màn chờ của phiên Chờ duyệt (chưa Công bố) thì bị chặn, xem được, hay thao tác được?', 'BA'],
  ['Q-HKG-121', 'Người được ủy quyền có ủy quyền tiếp cho người thứ 3 được không? CONFLICT: «Thao tác cho màn hình chờ» dòng 6 không cho; MTT_6, Note Ủy quyền 18.09.2024 cho. Trước hay sau Đồng ý; người trung gian còn trạng thái gì; người thứ 3 đại diện cho ai?', 'BA'],
  ['Q-HKG-122', 'Trạng thái đơn vị đi theo người đại diện (Note demo 20.11.2024) hay giữ «Chưa phản hồi» khi người đại diện từ chối (MTT_54)? Thành viên thường Đồng ý thì đơn vị có chuyển «Tham gia» không (MTT_48 không nói)?', 'BA'],
  ['Q-HKG-123', 'Cá nhân ủy quyền cho đơn vị đang được mời trong cùng phiên (Phân tích ủy quyền R7) có được không, khi Note Ủy quyền nói «một thành phần chỉ nhận một vai trò»? Lịch / màn chờ đơn vị hiển thị thế nào?', 'BA'],
  ['Q-HKG-124', 'Chỉnh thời gian phiên Đang diễn ra: cận dưới của giờ kết thúc là giờ bắt đầu (DHPH_16) hay thời điểm hiện tại? Thông báo lỗi từng trường hợp?', 'BA'],
  ['Q-HKG-125', 'Giờ kết thúc 00:00 hôm nay (trước giờ bắt đầu) bị chặn hay hiểu là 00:00 ngày mai? Có cờ «cho phép qua ngày» không (DHPH_20–21)?', 'BA'],
  ['Q-HKG-126', 'Phiên Đã kết thúc còn thêm thành phần trong phòng được không? TPTD_92 ghi được, D-09 nói phiên Đã kết thúc không sửa.', 'BA'],
  ['Q-HKG-127', 'Thư ký sửa / xóa chỉ diễn biến của mình hay cả diễn biến của chủ trì và người khác (DBPH_2 không nói phạm vi)?', 'BA'],
  ['Q-HKG-128', 'Phiên đã kết thúc: panel Diễn biến còn xem được không, còn thêm / sửa / xóa / đăng ký phát biểu được không?', 'BA'],
];
const REUSED = ['Q-HKG-01', 'Q-HKG-16', 'Q-HKG-49', 'Q-HKG-68', 'Q-HKG-70', 'Q-HKG-76', 'Q-HKG-85', 'Q-HKG-95', 'Q-HKG-98', 'Q-HKG-101', 'Q-HKG-102', 'Q-HKG-104', 'Q-HKG-106'];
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
    const cells = TECHS.map((t) => {
      const n = r.filter((x) => x.tag === t).length;
      return n || '–';
    });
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
  return REUSED.map((q) => {
    const h = hits(q);
    return `| ${q} | ${h.length ? h.join(', ') + ` · ${h.length} TC` : '— (dọn dữ liệu, không gắn lá)'} |`;
  }).join('\n');
}

const totals = PLAN.map((s) => `${s.sheet} ${ALL.filter((x) => x.sheet === s).length}`).join(' · ');
const tongLine = `${totals} · **tổng ${ALL.length} TC + ${PLAN.length} charter**. Priority: ${['P0', 'P1', 'P2', 'P3'].map((p) => `${p} ${ALL.filter((x) => x.p === p).length}`).join(' · ')}. Ghi nhận/PENDING ${ALL.filter((x) => /PENDING|ghi nhận|⚠0/.test(x.note + ' ' + x.text)).length} · lane security ${ALL.filter((x) => /security/.test(x.note)).length}.`;

let md;
if (fs.existsSync(TPL)) {
  md = fs.readFileSync(TPL, 'utf8');
  for (const s of PLAN) {
    const key = s.prefix.replace('HKG_', '').replace('_', '');
    md = md.replace(`{{TREE_${key}}}`, tree(s)).split(`{{N_${key}}}`).join(String(ALL.filter((x) => x.sheet === s).length));
    md = md.replace(`{{TECH_${key}}}`, techMatrix(s));
  }
  md = md.replace('{{QUESTIONS}}', questions()).replace('{{REUSED}}', reused()).replace('{{TONG}}', tongLine);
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
  md = md.replace(/(\| Q \| Case wave 3 \|\n\|---\|---\|\n)(\| Q-HKG-[\s\S]*?\n)(?=\n)/, (_, h) => h + reused() + '\n');
  md = md.replace(/## 6\. Tổng\n\n[^\n]*\n/, `## 6. Tổng\n\n${tongLine}\n`);
}
fs.writeFileSync(OUT, md);
module.exports = { QUESTIONS, REUSED, ALL, hits };
if (require.main === module) console.log('OK', OUT, ALL.length);
