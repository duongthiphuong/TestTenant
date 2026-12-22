/**
 * Tái cấu trúc testcase_SmartAttend.xlsx → testcase_SmartAttend_v2.xlsx
 * Theo yêu cầu QA 2026-12-18 — không xóa sheet cũ; Changelog ghi mọi thay đổi.
 */
import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
/** Một file duy nhất — ghi đè cùng path (đọc hết vào memory trước khi ghi). */
const OUT = SRC;

const NEW_HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Cleanup', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Trạng thái',
  'Env', 'Build', 'Tester', 'Ngày chạy', 'Bug ID', 'Evidence',
  'Kết quả Dev', 'Kết quả thực tế', 'Nguồn sheet', 'Ghi chú gộp',
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const GROUP_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE = { color: { argb: 'FFFFFFFF' }, bold: true };

const MERGE_DROP = new Set(); // SATUI IDs dropped as duplicates
const MERGE_LOG = []; // {keep, dropped, reason}

/** Cặp/gộp tường minh + dải Auth */
function buildMergePlan(allIds) {
  const pairs = [
    // Auth Wave1 vs SATUI M01
    ['SAT_01', ['SATUI_001', 'SATUI_002']],
    ['SAT_02', ['SATUI_003']],
    ['SAT_03', ['SATUI_004', 'SATUI_005']],
    ['SAT_03_1', ['SATUI_006']],
    ['SAT_04', ['SATUI_007']],
    ['SAT_05', ['SATUI_008', 'SATUI_009']],
    ['SAT_06', ['SATUI_010']],
    ['SAT_07', ['SATUI_011', 'SATUI_012']],
    // Device / school / HS deep vs Wave1
    ['SAT_27', ['SATUI_041']],
    ['SAT_28', ['SATUI_042']],
    ['SAT_42', ['SATUI_204', 'SATUI_256']],
    ['SAT_47', ['SATUI_195']],
    ['SAT_48', ['SATUI_196']],
    ['SAT_49', ['SATUI_197']],
    ['SAT_50', ['SATUI_198']],
    ['SAT_51', ['SATUI_199']],
    ['SAT_64', ['SATUI_097']],
    ['SAT_74', ['SATUI_145']],
  ];

  // SAT_08–20 ↔ scenarios trên M03/M07/M22: gộp theo heuristic tên nếu trùng mạnh
  for (const [keep, drops] of pairs) {
    for (const d of drops) {
      if (allIds.has(d)) {
        MERGE_DROP.add(d);
        MERGE_LOG.push({ keep, dropped: d, reason: `Trùng kịch bản với ${keep} (map QA)` });
      }
    }
  }
}

function cellText(cell) {
  const v = cell?.value;
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object') {
    if (v.text) return String(v.text);
    if (v.richText) return v.richText.map((x) => x.text).join('');
    if (v.result != null) return String(v.result);
    if (v.formula) return String(v.result ?? '');
  }
  return String(v);
}

function ingestSheet(ws, src) {
  const rows = [];
  if (!ws) return rows;
  let group = '';
  ws.eachRow((r, i) => {
    if (i === 1) return;
    const id = cellText(r.getCell(1)).trim();
    if (!id) return;
    const isCase = /^(SAT_|SATUI_)\d/.test(id) || /^SAT_\d/.test(id) || /^SATUI_\d/.test(id);
    if (!isCase) {
      group = id;
      return;
    }
    rows.push({
      id,
      ref: cellText(r.getCell(2)),
      name: cellText(r.getCell(3)),
      pri: cellText(r.getCell(4)),
      pre: cellText(r.getCell(5)),
      data: cellText(r.getCell(6)),
      steps: cellText(r.getCell(7)),
      exp: cellText(r.getCell(8)),
      tech: cellText(r.getCell(9)),
      cov: cellText(r.getCell(10)),
      src,
      group,
    });
  });
  return rows;
}

function shortenPre(pre) {
  if (!pre) return '';
  const lines = pre.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const keep = [];
  for (const l of lines) {
    if (/account\.md|không ghi mật khẩu|BASE_URL|i-attendance|trình duyệt sạch|SSO local|không bấm VNeID/i.test(l)) continue;
    if (/^\-\s*Đăng nhập bằng alias/i.test(l) && keep.some((k) => /admin_A/i.test(k))) continue;
    keep.push(l);
  }
  const head = '- Đã login `admin_A` trên stag (xem account.md)';
  if (!keep.length) return head;
  return [head, ...keep].join('\n');
}

function extractCleanup(pre, exp, steps) {
  const blobs = [pre, exp, steps].join('\n');
  const lines = blobs.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const clean = lines.filter((l) => /★|cleanup|dọn|xoá|xóa|thu hồi|sau case|sau chuỗi|cuối batch/i.test(l));
  if (clean.length) return [...new Set(clean)].join('\n');
  if (/QA-AUTOTEST/i.test(blobs)) return '★ Cuối batch / cuối chuỗi: dọn mọi QA-AUTOTEST đã tạo trong case (D-01/D-02); không dọn giữa case phụ thuộc.';
  return 'Không tạo dữ liệu — không cleanup.';
}

function isPending(c) {
  return /PENDING|⚠\s*Không Pass|chưa chốt|Q-SA-1[0-2]|BLOCKED SPEC|Observation Q-SA|\[PENDING/i.test(
    `${c.exp}\n${c.name}\n${c.pre}\n${c.ref}`,
  );
}

function isMeta(c) {
  return ['SAT_46', 'SAT_83', 'SATUI_012', 'SATUI_207', 'SATUI_258', 'SATUI_259'].includes(c.id)
    || /^\[Meta/i.test(c.name)
    || /Meta lab|Meta\]/i.test(c.name);
}

function isBack5xx(c) {
  return /Back không 5xx|bấm Back|nút Back/i.test(c.name)
    || (/không 5xx/i.test(c.name) && /Back|Quay lại/i.test(c.name + c.steps));
}

function isOpenScreenOnly(c) {
  return /Mở màn hình|Mở màn |H1|hiện H1|landing/i.test(c.name)
    && /P0/i.test(c.pri)
    && !/CRUD|Lưu|Thêm|Xóa|điểm danh|validation/i.test(c.name);
}

function retagTechnique(c) {
  const t = (c.tech || '').toUpperCase();
  const blob = `${c.name}\n${c.steps}\n${c.exp}\n${c.cov}`;
  if (/BVA|biên|min\+|max\+|±1|07:59|08:00|08:15/i.test(blob) && /biên|BVA|ngưỡng|ký tự|phút/i.test(blob)) return 'BVA';
  if (/bảng quyết định|DT |tổ hợp|khi .* thì/i.test(blob) || /\bDT\b/.test(t)) return 'DT';
  if (/trạng thái|ST |offline→|chuyển trạng|vòng đời/i.test(blob) || /\bST\b/.test(t)) return 'ST';
  if (/CL |checkbox|droplist|control/i.test(blob) || /\bCL\b/.test(t)) return 'CL';
  if (/AUTHZ|phân quyền|vai trò|IDOR/i.test(blob)) return 'AUTHZ';
  if (/CROSS|liên module|đối chiếu 2 màn/i.test(blob)) return 'CROSS';
  if (/EP |lớp tương đương|hợp lệ|đại diện/i.test(blob) || /Happy path|Positive/i.test(c.cov)) {
    if (/\bEG\b/.test(t) && /happy|thành công|đúng|hợp lệ/i.test(c.name)) return 'EP';
  }
  if (/\bEG\b/.test(t) && /lỗi|sai|âm|invalid|trống|thiếu|từ chối/i.test(c.name)) return 'EG';
  if (/\bEG\b/.test(t) && /Mở màn|H1|presence|hiển thị/i.test(c.name)) return 'EP';
  if (t && t !== 'EG') return t.replace(/[^A-Z0-9\-]/g, '') || 'EG';
  if (/happy|thành công|CRUD thêm|Lưu OK/i.test(c.name)) return 'EP';
  return t || 'EG';
}

function fixTitle(name) {
  let n = name.replace(/^\s*✗\s*/u, '').replace(/\s*✗\s*/gu, ' ');
  n = n.replace(/\s{2,}/g, ' ').trim();
  return n;
}

function rewriteWeakExpected(c) {
  let exp = c.exp || '';
  if (/bấm.*không 5xx|không 5xx/i.test(c.name) && /^[^\n]{0,80}không 5xx/i.test(exp.replace(/\s+/g, ' '))) {
    exp = [
      'HTTP không trả 5xx trên tài nguyên chính của thao tác',
      'UI không trang trắng / không stack trace',
      'Có phản hồi nghiệp vụ cụ thể: toast thành công hoặc validation tiếng Việt hoặc lưới/H1 cập nhật (ghi nguyên văn)',
      'Nếu chỉ «im lặng» không đổi UI và không lỗi → Fail UX (silent)',
    ].join('\n');
  }
  return exp;
}

function fixDependencyCleanup(c) {
  let pre = c.pre;
  let exp = c.exp || '';
  let note = '';
  if (/^SAT_0(8|9)$|^SAT_10$|^SAT_18$/.test(c.id) || /chuỗi trường|SAT_08.*09/i.test(pre + c.name)) {
    note = 'Đổi cleanup: không xóa fixture giữa SAT_08→09→10→18; dọn cuối batch hoặc mỗi case tự tạo QA-AUTOTEST riêng.';
    pre = shortenPre(pre) + '\n- Chuỗi phụ thuộc SAT_08→09→10→18: **không cleanup giữa case**; dọn ở cuối batch (hoặc case tự tạo dữ liệu riêng).';
    if (c.id === 'SAT_08' && !/cleanup cuối batch/i.test(exp)) {
      exp += '\n★ Không xóa trường vừa tạo — giữ cho SAT_09/10/18; cleanup cuối batch.';
    }
  }
  return { pre, exp, note };
}

function styleHeader(ws) {
  NEW_HEADERS.forEach((h, i) => {
    ws.getColumn(i + 1).width = [14, 18, 48, 10, 36, 28, 28, 44, 44, 10, 14, 12, 10, 10, 12, 12, 12, 20, 12, 28, 16, 24][i] || 14;
  });
  const row = ws.getRow(1);
  NEW_HEADERS.forEach((h, i) => {
    const cell = row.getCell(i + 1);
    cell.value = h;
    cell.fill = HEADER_FILL;
    cell.font = WHITE;
    cell.alignment = { wrapText: true, vertical: 'top' };
  });
  row.height = 28;
  ws.views = [{ state: 'frozen', ySplit: 1 }];
}

function writeCaseRow(ws, c) {
  const row = ws.addRow([
    c.id, c.ref, c.name, c.pri, c.pre, c.cleanup, c.data, c.steps, c.exp,
    c.tech, c.cov, c.status, c.env, c.build, c.tester, c.date, c.bug, c.evidence,
    '', '', c.src, c.mergeNote || '',
  ]);
  row.alignment = { wrapText: true, vertical: 'top' };
  const lines = Math.max(3, (c.steps || '').split('\n').length, (c.exp || '').split('\n').length);
  row.height = Math.min(14 + lines * 11, 110);
  return row;
}

function addGroup(ws, title) {
  const r = ws.addRow([title]);
  ws.mergeCells(r.number, 1, r.number, NEW_HEADERS.length);
  r.getCell(1).fill = GROUP_FILL;
  r.getCell(1).font = WHITE;
  r.height = 22;
}

/** Case bổ sung — NOT TEST */
function buildBoSung() {
  const base = {
    pri: 'P1',
    pre: '- Login admin_A · stag\n- Chưa có expected BA đầy đủ → NOT TEST đến khi chốt',
    cleanup: '★ Dọn QA-AUTOTEST sau case/batch',
    status: 'NOT TEST',
    env: 'stag',
    tech: 'EG',
    cov: 'Gap coverage',
    src: 'Case-bo-sung',
    ref: 'Gap 2026-12-18',
  };
  const items = [
    ['BS_01', 'BVA', 'Điểm danh đúng giờ (đúng mốc Bắt đầu) — biên 0 phút', 'EP/BVA khung giờ'],
    ['BS_02', 'BVA', 'Điểm danh sớm 1 phút so với Bắt đầu', 'BVA ±1 phút'],
    ['BS_03', 'BVA', 'Điểm danh muộn 1 phút so với mốc Muộn từ', 'BVA ±1 phút'],
    ['BS_04', 'EG', 'Quét/chấm trùng cùng HS trong cùng phút', 'Quét trùng'],
    ['BS_05', 'EG', 'Vào nhiều lần trong ngày — lịch sử đủ dòng', 'Vào/ra nhiều lần'],
    ['BS_06', 'EG', 'Có vào không có ra (quên ra) — báo cáo/cảnh báo', 'Quên ra'],
    ['BS_07', 'DT', 'Điểm danh vào ngày nghỉ / ngày lễ theo lịch trường', 'Ngày nghỉ/lễ'],
    ['BS_08', 'CROSS', 'Tạo nghỉ phép → sĩ số «Có phép» → báo cáo khớp', 'Liên module nghỉ phép'],
    ['BS_09', 'ST', 'HS chuyển lớp sau khi đã có điểm danh — dữ liệu lịch sử', 'Chuyển lớp'],
    ['BS_10', 'ST', 'Thôi học HS đã có điểm danh — không mất truy vết', 'Thôi học'],
    ['BS_11', 'EG', 'Xóa HS/lớp/trường đã có điểm danh — chặn hoặc cascade an toàn', 'Xóa có ràng buộc'],
    ['BS_12', 'EG', 'Sync sau offline — không nhân đôi bản ghi điểm danh', 'Offline sync'],
    ['BS_13', 'EG', 'Thiết bị lệch đồng hồ so với server — hành vi ghi nhận', 'Lệch đồng hồ'],
    ['BS_14', 'CROSS', 'Ánh xạ định danh chưa ánh xạ → điểm danh đúng HS', 'Ánh xạ E2E'],
    ['BS_15', 'EG', 'Webhook — payload đúng schema khi có sự kiện điểm danh', 'Webhook payload'],
    ['BS_16', 'EG', 'Webhook — retry khi endpoint 5xx/timeout', 'Webhook retry'],
    ['BS_17', 'EG', 'Webhook — timeout cấu hình / hành vi khi chậm', 'Webhook timeout'],
    ['BS_18', 'EG', 'Webhook — xác thực chữ ký (sai chữ ký bị từ chối)', 'Webhook chữ ký'],
    ['BS_19', 'EG', 'Webhook URL SSRF — localhost bị chặn', 'SSRF localhost'],
    ['BS_20', 'EG', 'Webhook URL SSRF — 169.254.169.254 bị chặn', 'SSRF metadata'],
    ['BS_21', 'EG', 'Cảnh báo mất kết nối thiết bị — thực sự được gửi (kênh cấu hình)', 'Cảnh báo mất kết nối'],
    ['BS_22', 'EG', 'Báo cáo lập lịch — job chạy thật đúng lịch', 'Lập lịch BC'],
    ['BS_23', 'EG', 'Export Excel — đủ cột, UTF-8 tiếng Việt có dấu', 'Export nội dung'],
    ['BS_24', 'EG', 'Import — dòng lỗi được báo; mã trùng xử lý đúng', 'Import lỗi/trùng'],
    ['BS_25', 'EG', 'Import file lớn (biên dung lượng) — không 5xx / có thông báo', 'Import file lớn'],
    ['BS_26', 'AUTHZ', 'Phân quyền GVCN — chỉ thấy lớp được gán', 'Role GVCN'],
    ['BS_27', 'AUTHZ', 'Phân quyền Hiệu trưởng — phạm vi trường', 'Role HT'],
    ['BS_28', 'AUTHZ', 'Phân quyền cấp Sở/Phòng — phạm vi đơn vị', 'Role Sở/Phòng'],
    ['BS_29', 'AUTHZ', 'Cô lập dữ liệu giữa các trường (IDOR mã HS/trường)', 'IDOR'],
    ['BS_30', 'EG', 'Session timeout — hết hạn phải đăng nhập lại', 'Session'],
    ['BS_31', 'EG', 'SSO logout — phiên web vô hiệu', 'SSO logout'],
    ['BS_32', 'EG', 'Khóa tài khoản — không đăng nhập được', 'Khóa TK'],
    ['BS_33', 'EG', 'Backup khuôn mặt — quyền tải file đúng role', 'Sinh trắc quyền'],
    ['BS_34', 'EG', 'File backup khuôn mặt — mã hóa / không lộ thô', 'Sinh trắc mã hóa'],
    ['BS_35', 'EG', 'Xóa dữ liệu sinh trắc khi HS rời trường', 'Sinh trắc xóa'],
    ['BS_36', 'EG', 'Nhật ký truy cập file backup / sinh trắc', 'Sinh trắc audit'],
    ['BS_37', 'EG', 'Hiệu năng giờ cao điểm — điểm danh đồng thời (đo, không tự đặt SLA)', 'Perf cao điểm'],
    ['BS_38', 'EG', 'Độ trễ dashboard sau điểm danh — ghi nhận', 'Perf dashboard'],
    ['BS_39', 'EG', 'Import 5.000 dòng — hoàn tất hoặc báo lỗi rõ', 'Perf import 5k'],
    ['BS_40', 'EG', 'Nhận diện khuôn mặt có khẩu trang — hành vi hệ', 'Face khẩu trang'],
    ['BS_41', 'EG', 'Nhận diện đeo kính — hành vi hệ', 'Face kính'],
    ['BS_42', 'EG', 'Cặp sinh đôi / khuôn mặt giống — không map nhầm HS', 'Face sinh đôi'],
    ['BS_43', 'EP', 'Tên tiếng Việt có dấu — lưu và hiển thị đúng', 'Input TV'],
    ['BS_44', 'EG', 'Mã HS trùng / có khoảng trắng đầu-cuối', 'Mã HS'],
    ['BS_45', 'BVA', 'Tên dài vượt max (khi đã chốt max) — chặn hoặc cắt', 'Tên dài'],
    ['BS_46', 'EG', 'XSS trong tên/ghi chú — không thực thi script', 'XSS'],
    ['BS_47', 'EG', 'SQLi thăm dò trên ô tìm kiếm — không lỗi 5xx/rò rỉ', 'SQLi'],
  ];
  return items.map(([id, tech, name, cov]) => ({
    ...base,
    id,
    tech,
    name,
    cov,
    data: 'Tạo mới QA-AUTOTEST-BS-* trong case khi chạy; expected chi tiết chờ BA/Dev',
    steps: '1. Chuẩn bị dữ liệu QA-AUTOTEST\n2. Thực hiện kịch bản theo tên case\n3. Ghi nhận UI/API/evidence\n4. ★ Cleanup',
    exp: 'NOT TEST — chưa chốt expected chi tiết; không Pass/Fail theo suy diễn (K-01). Khi BA chốt rule → cập nhật expected rồi chuyển trạng thái.',
    group: `Case bổ sung › [${tech}] ${cov}`,
  }));
}

function baQuestions(pendingCases) {
  const rules = [
    { rule: 'Đi muộn — số phút / theo buổi / nhãn báo cáo', ids: [] },
    { rule: 'Về sớm — mốc giờ / nhãn', ids: [] },
    { rule: 'Vắng mặt — điều kiện ghi nhận', ids: [] },
    { rule: 'Có phép — liên kết nghỉ phép ↔ sĩ số', ids: [] },
    { rule: 'Điểm danh ngoài khung giờ / ngoài ca', ids: [] },
    { rule: 'Offline buffer — đồng bộ lại có trùng không', ids: [] },
  ];
  for (const c of pendingCases) {
    const b = `${c.name} ${c.exp}`.toLowerCase();
    if (/muộn|late/.test(b)) rules[0].ids.push(c.id);
    if (/về sớm|early|sớm/.test(b)) rules[1].ids.push(c.id);
    if (/vắng/.test(b)) rules[2].ids.push(c.id);
    if (/phép|nghỉ phép/.test(b)) rules[3].ids.push(c.id);
    if (/ngoài|khung giờ|ngoài ca/.test(b)) rules[4].ids.push(c.id);
    if (/offline|buffer|mất kết nối|đồng bộ/.test(b)) rules[5].ids.push(c.id);
  }
  // attach leftovers to a general bucket
  const tagged = new Set(rules.flatMap((r) => r.ids));
  const other = pendingCases.filter((c) => !tagged.has(c.id)).map((c) => c.id);
  rules.push({ rule: 'Khác / PENDING chưa phân loại (ngưỡng, unique, copy…)', ids: other });
  return rules;
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(SRC);

  // Collect from SAT-Wave1 + SATUI-M01..M27 only
  let cases = [];
  cases = cases.concat(ingestSheet(wb.getWorksheet('SAT-Wave1'), 'SAT-Wave1'));
  for (let m = 1; m <= 27; m++) {
    const pref = `SATUI-M${String(m).padStart(2, '0')}`;
    const name = wb.worksheets.map((s) => s.name).find((n) => n.startsWith(pref));
    if (name) cases = cases.concat(ingestSheet(wb.getWorksheet(name), name));
  }

  const beforeCount = cases.length;
  const idSet = new Set(cases.map((c) => c.id));
  buildMergePlan(idSet);

  // Heuristic: SAT_08–20 vs M03/M07/M22 — drop SATUI «Mở màn / CRUD trùng tên» nếu trùng mạnh với SAT name tokens
  const sat0820 = cases.filter((c) => {
    const n = Number(String(c.id).replace('SAT_', ''));
    return c.id.startsWith('SAT_') && n >= 8 && n <= 20;
  });
  for (const src of ['SATUI-M03-Truong', 'SATUI-M07-Hoc-sinh', 'SATUI-M22-Nam-hoc']) {
    for (const u of cases.filter((c) => c.src === src)) {
      if (MERGE_DROP.has(u.id)) continue;
      const hit = sat0820.find((s) => {
        const a = s.name.replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24);
        const b = u.name.replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24);
        return a && b && (b.includes(a.slice(0, 12)) || a.includes(b.slice(0, 12)));
      });
      if (hit) {
        MERGE_DROP.add(u.id);
        MERGE_LOG.push({ keep: hit.id, dropped: u.id, reason: `Trùng kịch bản heuristic SAT_08–20 ↔ ${src}` });
      }
    }
  }

  const changelog = [];
  changelog.push({
    time: new Date().toISOString(),
    action: 'INIT_V2',
    detail: `Nguồn: SAT-Wave1 + SATUI-M01..M27 (${beforeCount} case). Sheet SATUI-Tat-ca không tồn tại; sheet Tat-ca giữ nguyên (deprecated cho chạy đợt).`,
  });

  // Split buckets
  const meta = [];
  const pending = [];
  const back5xx = [];
  const main = [];

  for (const c of cases) {
    if (MERGE_DROP.has(c.id)) {
      changelog.push({ time: '', action: 'MERGE_DROP', detail: `${c.id} → giữ ${MERGE_LOG.find((x) => x.dropped === c.id)?.keep || '?'} · ${c.name.slice(0, 80)}` });
      continue;
    }
    if (isMeta(c)) {
      meta.push(c);
      changelog.push({ time: '', action: 'MOVE_META', detail: `${c.id} → Setup-Meta` });
      continue;
    }
    if (isBack5xx(c)) {
      back5xx.push(c);
      continue;
    }
    if (isPending(c)) pending.push(c);
    main.push(c);
  }

  // Transform main + pending
  function transform(c, statusOverride) {
    const fixed = fixDependencyCleanup({ ...c });
    let name = fixTitle(c.name);
    let cov = c.cov || '';
    if (/✗/.test(c.name)) {
      cov = (cov ? `${cov} · ` : '') + 'Nhánh chuyển không hợp lệ (✗)';
      changelog.push({ time: '', action: 'TITLE_X', detail: `${c.id} bỏ ✗ khỏi tiêu đề → Coverage` });
    }
    let pri = c.pri;
    if (isOpenScreenOnly(c) && /^P0$/i.test(pri)) {
      pri = 'P2';
      changelog.push({ time: '', action: 'PRIORITY', detail: `${c.id} H1/Mở màn P0→P2` });
    }
    const tech = retagTechnique(c);
    if (tech !== (c.tech || '')) changelog.push({ time: '', action: 'TECH', detail: `${c.id} ${c.tech || '∅'}→${tech}` });

    let status = 'NOT TEST';
    if (statusOverride === 'ON-HOLD' || isPending(c)) status = 'ON-HOLD';

    const rewritten = rewriteWeakExpected({ ...c, exp: fixed.exp });
    let cleanup = extractCleanup(c.pre, fixed.exp, c.steps);
    if (fixed.note && /^SAT_0(8|9)$|^SAT_10$|^SAT_18$/.test(c.id)) {
      cleanup = '★ Cleanup cuối batch (không xóa giữa chuỗi SAT_08→09→10→18). Case tự tạo QA-AUTOTEST nếu chạy lẻ.';
    }
    return {
      id: c.id,
      ref: c.ref,
      name,
      pri,
      pre: fixed.note ? fixed.pre : shortenPre(c.pre),
      cleanup,
      data: c.data,
      steps: c.steps,
      exp: rewritten,
      tech,
      cov,
      status,
      env: '',
      build: '',
      tester: '',
      date: '',
      bug: '',
      evidence: '',
      src: c.src,
      group: c.group,
      mergeNote: fixed.note,
    };
  }

  const mainOut = main.map((c) => transform(c, isPending(c) ? 'ON-HOLD' : 'NOT TEST'));
  const onHoldCount = mainOut.filter((c) => c.status === 'ON-HOLD').length;

  // Smoke Back gộp
  const smokeBack = {
    id: 'SAT_SMOKE_BACK',
    ref: 'Gộp Back không 5xx',
    name: 'Smoke — nút Back/Quay lại trên các màn chính không 5xx / không trắng trang',
    pri: 'P2',
    pre: '- Login admin_A\n- Đại diện: Dashboard, Trường, HS, Thiết bị, Báo cáo (mở lần lượt)',
    cleanup: 'Không',
    data: `Gộp từ: ${back5xx.map((b) => b.id).join(', ') || '(không tìm thấy case Back riêng — smoke tổng hợp)'}`,
    steps: '1. Mở từng màn đại diện\n2. Bấm Back/Quay lại (hoặc breadcrumb)\n3. Quan sát network + UI',
    exp: 'Mỗi lần Back: không 5xx; không trang trắng; về đúng màn trước hoặc danh sách cha; có H1 hợp lệ.',
    tech: 'EP',
    cov: 'Smoke gộp',
    status: 'NOT TEST',
    env: '', build: '', tester: '', date: '', bug: '', evidence: '',
    src: 'Hop-nhat',
    group: 'Smoke › [EP] Back/Quay lại',
    mergeNote: 'Gộp ~case Back không 5xx',
  };
  changelog.push({ time: '', action: 'SMOKE_BACK', detail: `Gộp ${back5xx.length} case Back/5xx → SAT_SMOKE_BACK; ẩn bản riêng khỏi sheet hợp nhất` });
  for (const b of back5xx) {
    changelog.push({ time: '', action: 'MERGE_DROP', detail: `${b.id} gộp vào SAT_SMOKE_BACK` });
  }

  const metaOut = meta.map((c) => transform(c, 'NOT TEST'));
  const boSung = buildBoSung();

  // —— Write v2 workbook: copy all existing sheets first ——
  const outWb = new ExcelJS.Workbook();
  // copy by reading values (preserve data)
  for (const ws of wb.worksheets) {
    const nws = outWb.addWorksheet(ws.name);
    ws.eachRow({ includeEmpty: true }, (row, rowNumber) => {
      const values = [];
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        values[col - 1] = cell.value;
      });
      nws.addRow(values);
    });
    // copy column widths lightly
    ws.columns?.forEach((col, i) => {
      if (col.width) nws.getColumn(i + 1).width = col.width;
    });
  }

  // Mark Tat-ca deprecated note on Hướng dẫn later

  function fillCasesSheet(name, list, withGroups = true) {
    let ws = outWb.getWorksheet(name);
    if (ws) {
      // clear
      outWb.removeWorksheet(ws.id);
    }
    ws = outWb.addWorksheet(name);
    styleHeader(ws);
    let g = null;
    for (const c of list) {
      if (withGroups && c.group && c.group !== g) {
        g = c.group;
        addGroup(ws, g);
      }
      writeCaseRow(ws, c);
    }
    return ws;
  }

  const hopNhat = [smokeBack, ...mainOut];
  fillCasesSheet('Hop-nhat-Wave1-2', hopNhat);
  fillCasesSheet('Setup-Meta', metaOut);
  fillCasesSheet('Case-bo-sung', boSung.map((c) => ({ ...c, cleanup: c.cleanup, env: '', build: '', tester: '', date: '', bug: '', evidence: '', mergeNote: '' })));

  // Cau-hoi-BA
  let ba = outWb.getWorksheet('Cau-hoi-BA');
  if (ba) outWb.removeWorksheet(ba.id);
  ba = outWb.addWorksheet('Cau-hoi-BA');
  ba.addRow(['#', 'Quy tắc cần BA/Dev chốt', 'Case liên quan (ON-HOLD)', 'Ghi chú']).font = { bold: true };
  const pendingForBa = main.filter(isPending);
  baQuestions(pendingForBa).forEach((r, i) => {
    ba.addRow([i + 1, r.rule, r.ids.join(', ') || '—', 'Không tự bịa expected (K-01)']);
  });
  ba.addRow([]);
  ba.addRow(['Danh sách đầy đủ case ON-HOLD', '', '', '']);
  ba.addRow(['ID', 'Tên', 'Sheet nguồn', 'Trích expected PENDING']);
  for (const c of pendingForBa) {
    ba.addRow([c.id, c.name.slice(0, 80), c.src, (c.exp || '').replace(/\s+/g, ' ').slice(0, 120)]);
  }
  ba.getColumn(1).width = 8;
  ba.getColumn(2).width = 48;
  ba.getColumn(3).width = 40;
  ba.getColumn(4).width = 50;

  // Changelog sheet
  let cl = outWb.getWorksheet('Changelog');
  if (cl) outWb.removeWorksheet(cl.id);
  cl = outWb.addWorksheet('Changelog');
  cl.addRow(['Thời điểm', 'Hành động', 'Chi tiết']).font = { bold: true };
  const now = new Date().toISOString();
  changelog.forEach((e) => cl.addRow([e.time || now, e.action, e.detail]));
  MERGE_LOG.forEach((m) => cl.addRow([now, 'MERGE', `Giữ ${m.keep} · bỏ ${m.dropped} · ${m.reason}`]));
  cl.addRow([now, 'TEMPLATE', 'Thêm cột Cleanup, Trạng thái, Env, Build, Tester, Ngày chạy, Bug ID, Evidence']);
  cl.addRow([now, 'STATUS', `${onHoldCount} case PENDING → ON-HOLD`]);
  cl.addRow([now, 'BOSUNG', `${boSung.length} case mới sheet Case-bo-sung (NOT TEST)`]);
  cl.addRow([now, 'NOTE', 'Không ghi kết quả chạy giả; mọi case hợp nhất/bổ sung để NOT TEST hoặc ON-HOLD']);
  cl.getColumn(1).width = 24;
  cl.getColumn(2).width = 14;
  cl.getColumn(3).width = 80;

  // Tổng quan refresh / add block
  let tq = outWb.getWorksheet('Tổng quan');
  if (!tq) tq = outWb.addWorksheet('Tổng quan');
  const start = tq.rowCount + 2;
  tq.getCell(`A${start}`).value = '=== V2 Hop-nhat-Wave1-2 (2026-12-18) ===';
  tq.getCell(`A${start + 1}`).value = 'Sheet';
  tq.getCell(`B${start + 1}`).value = 'Tổng ID';
  tq.getCell(`C${start + 1}`).value = 'NOT TEST';
  tq.getCell(`D${start + 1}`).value = 'ON-HOLD';
  tq.getCell(`E${start + 1}`).value = 'PASS';
  tq.getCell(`F${start + 1}`).value = 'FAIL';
  tq.getCell(`G${start + 1}`).value = 'BLOCKED';
  const sheetsCount = [
    ['SAT-Wave1 (gốc, giữ)', 'SAT-Wave1'],
    ['Hop-nhat-Wave1-2', 'Hop-nhat-Wave1-2'],
    ['Setup-Meta', 'Setup-Meta'],
    ['Case-bo-sung', 'Case-bo-sung'],
    ['Thời gian điểm danh', 'Thời gian điểm danh'],
    ['Chấm công E2E', 'Chấm công E2E'],
  ];
  sheetsCount.forEach((pair, i) => {
    const r = start + 2 + i;
    tq.getCell(`A${r}`).value = pair[0];
    // COUNTIF trên cột ID và Trạng thái — Hop-nhat có header row1, group rows xen kẽ
    tq.getCell(`B${r}`).value = { formula: `COUNTA('${pair[1]}'!A:A)-1` };
    if (pair[1] === 'Hop-nhat-Wave1-2' || pair[1] === 'Case-bo-sung' || pair[1] === 'Setup-Meta') {
      tq.getCell(`C${r}`).value = { formula: `COUNTIF('${pair[1]}'!L:L,\"NOT TEST\")` };
      tq.getCell(`D${r}`).value = { formula: `COUNTIF('${pair[1]}'!L:L,\"ON-HOLD\")` };
      tq.getCell(`E${r}`).value = { formula: `COUNTIF('${pair[1]}'!L:L,\"PASS\")` };
      tq.getCell(`F${r}`).value = { formula: `COUNTIF('${pair[1]}'!L:L,\"FAIL\")` };
      tq.getCell(`G${r}`).value = { formula: `COUNTIF('${pair[1]}'!L:L,\"BLOCKED\")` };
    }
  });
  tq.getCell(`A${start + 10}`).value = 'SAT-Wave1 (tham chiếu tên sheet gốc)';
  tq.getCell(`B${start + 10}`).value = beforeCount;

  // Hướng dẫn
  let hd = outWb.getWorksheet('Hướng dẫn');
  if (!hd) hd = outWb.addWorksheet('Hướng dẫn');
  const hr = hd.rowCount + 2;
  hd.getCell(`A${hr}`).value = 'V2 (2026-12-18): Dùng sheet «Hop-nhat-Wave1-2» để chạy đợt hợp nhất Wave1+SATUI M01–M27. Sheet gốc SAT-Wave1 / SATUI-M* giữ nguyên (không xóa).';
  hd.getCell(`A${hr + 1}`).value = 'Trạng thái: NOT TEST = chưa chạy; ON-HOLD = chờ BA (xem Cau-hoi-BA); không bịa PASS/FAIL.';
  hd.getCell(`A${hr + 2}`).value = 'Cleanup: cột riêng — chuỗi SAT_08→09→10→18 dọn cuối batch. Meta lab → Setup-Meta. Gap → Case-bo-sung.';
  hd.getCell(`A${hr + 3}`).value = 'Mọi thay đổi cấu trúc ghi trong sheet Changelog. Một file duy nhất: testcase_SmartAttend.xlsx';

  await outWb.xlsx.writeFile(OUT);

  const afterHop = hopNhat.length;
  const mergedAway = MERGE_DROP.size + back5xx.length;
  const summary = {
    file: OUT,
    before_source_cases: beforeCount,
    after_hop_nhat: afterHop,
    merged_away: mergedAway,
    merge_pairs: MERGE_LOG.length,
    on_hold: onHoldCount,
    meta_moved: metaOut.length,
    case_bo_sung_new: boSung.length,
    smoke_back_sources: back5xx.length,
  };
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
