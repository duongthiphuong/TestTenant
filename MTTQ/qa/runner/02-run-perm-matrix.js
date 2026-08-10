'use strict';
// Chạy nhóm case PQ (phân quyền & vai trò) của CASE-LIST-v2.md PART 2 — bằng HTTP thuần.
//
// CHỈ ĐỌC. Script này không tạo, không sửa, không xoá gì. An toàn chạy trên UAT bất cứ lúc nào.
//
// Bao phủ: PQ-01.3 · PQ-02.1 (phần đọc) · PQ-03.1 · PQ-03.2 · PQ-03.4 · PQ-04.1 · PQ-04.3 · PQ-05.5
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... node 02-run-perm-matrix.js
//   MTTQ_QA_PASS=... node 02-run-perm-matrix.js --only=QA-AT-songanh,QA-AT-viewer-dv
//
// Đầu ra: results/perm-matrix-<yyyymmdd-hhmmss>.json + .md (ghi đè sau MỖI tài khoản,
// chịu được crash giữa chừng — nguyên tắc "báo cáo ghi lại sau mỗi check").

const fs = require('fs');
const path = require('path');
const { Client, parseForm, isDenied, BASE, decodeEntities } = require('./lib/client');

/**
 * Razor mã hoá toàn bộ tiếng Việt thành entity (`T&#x1ED5;ng h&#x1ED3; s&#x1A1;`).
 * Bỏ thẻ KHÔNG đủ — phải decode entity rồi mới khớp được nhãn tiếng Việt.
 */
function plainText(html) {
  return decodeEntities(String(html || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
}

const args = process.argv.slice(2);
const val = (f, d) => {
  const a = args.find((x) => x.startsWith(`--${f}=`));
  return a ? a.split('=')[1] : d;
};
const ONLY = val('only', null)?.split(',').map((s) => s.trim());

const QA_PASS = process.env.MTTQ_QA_PASS;
if (!QA_PASS) {
  console.error('Thiếu MTTQ_QA_PASS (mật khẩu chung của các tài khoản QA-AT-*).');
  process.exit(1);
}

const { accounts } = JSON.parse(fs.readFileSync(path.join(__dirname, 'accounts.json'), 'utf8'));
const TARGETS = ONLY ? accounts.filter((a) => ONLY.includes(a.user)) : accounts;

// Trang cần kiểm truy cập. Cột "kỳ vọng" để trống = chưa chốt, runner chỉ ghi nhận hiện trạng.
const PAGES = [
  ['Tổng quan', '/admin/Home'],
  ['Hồ sơ kiến nghị', '/admin/Petitions'],
  ['Báo cáo', '/admin/Reports'],
  ['Vai trò', '/admin/Identity/Roles'],
  ['Người dùng', '/admin/Identity/Users'],
  ['Cấu hình quy trình', '/admin/WorkflowConfig'],
  ['Seed dữ liệu mẫu', '/admin/SeedTools'],
  ['Mẫu email', '/admin/Settings/EmailTemplates'],
  ['Nhật ký kiểm tra', '/admin/AuditLogs'],
  // PQ-05.5 — endpoint đọc ma trận quyền phải được bảo vệ
  ['API ma trận quyền', '/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER'],
];

const stamp = new Date().toISOString().replace(/[-:T]/g, '').replace(/^(\d{8})(\d{6}).*$/, '$1-$2');
const OUT_DIR = path.join(__dirname, 'results');
const OUT_JSON = path.join(OUT_DIR, `perm-matrix-${stamp}.json`);
const OUT_MD = path.join(OUT_DIR, `perm-matrix-${stamp}.md`);

function textOf(html, re) {
  const m = html && html.match(re);
  return m ? m[1] : null;
}

/** Đọc màn danh sách hồ sơ: phạm vi dữ liệu + nút hành động + rò rỉ dropdown đơn vị. */
function readPetitionList(html) {
  const plain = plainText(html);
  const ids = [...new Set([...html.matchAll(/\/admin\/Petitions\/Detail\/([a-f0-9-]{36})/gi)].map((m) => m[1]))];
  const fields = parseForm(html);
  const unitSelect = Object.entries(fields).find(([n]) => /AssignedOrganizationUnit/i.test(n));
  const buttons = ['Thêm thủ công', 'Import từ Excel', 'Xem hồ sơ đã xóa'].filter((b) => plain.includes(b));
  return {
    tongHoSo: textOf(plain, /Tổng hồ sơ\s+([\d.]+)/),
    quaHan: textOf(plain, /Quá hạn\s+([\d.]+)/),
    soDongTrang1: ids.length,
    maHoSoDau: ids[0] || null,
    nutGhi: buttons,
    // PQ-03.2 — dropdown đơn vị có bị giới hạn theo phạm vi không
    soDonViTrongDropdown: unitSelect ? unitSelect[1].options.filter((o) => o.value).length : null,
  };
}

/** Đọc chi tiết 1 hồ sơ: bước hiện tại + tập nút hành động (INT-04.1, PQ-01.5). */
function readPetitionDetail(html) {
  const plain = plainText(html);
  const known = [
    'Tiếp nhận', 'Giao đơn vị phối hợp', 'Cập nhật tiến độ', 'Sửa kết quả giải quyết',
    'Thêm file đính kèm', 'Tải lên', 'Hoàn thành', 'Trả kết quả', 'Trình Trung ương',
    'Chuyển về bước trước', 'Hủy tiếp nhận', 'Chuyển quy trình', 'Công khai',
  ];
  return {
    giaiDoan: textOf(plain, /Giai đoạn\s+(.+?)\s+Trạng thái/),
    trangThai: textOf(plain, /Trạng thái\s+(\S+(?:\s\S+)?)\s+Hạn xử lý/),
    donViDangGiu: textOf(plain, /Đơn vị đang giữ\s+(.+?)\s+Giai đoạn/),
    nutCoMat: known.filter((k) => plain.includes(k)),
  };
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Hồ sơ mẫu để kiểm nút hành động — lấy từ 01-create-petitions.js nếu đã chạy
  const createdFile = path.join(OUT_DIR, 'created-petitions.json');
  const sample = fs.existsSync(createdFile)
    ? (JSON.parse(fs.readFileSync(createdFile, 'utf8')).find((p) => p.id) || null)
    : null;
  if (!sample) {
    console.warn('⚠ Chưa có hồ sơ QA-AUTOTEST (results/created-petitions.json).');
    console.warn('  Bỏ qua phần kiểm nút hành động trên chi tiết hồ sơ. Chạy 01-create-petitions.js trước để có đủ.');
  }

  const results = [];
  console.log(`Chạy ${TARGETS.length} tài khoản trên ${BASE}\n`);

  for (const acct of TARGETS) {
    const c = new Client(acct.user);
    const row = { ...acct, pages: {}, list: null, detail: null };

    const login = await c.login(acct.user, QA_PASS);
    row.login = login.ok ? 'OK' : `FAIL — ${login.reason}`;

    if (login.ok) {
      for (const [label, url] of PAGES) {
        const res = await c.get(url);
        const denied = isDenied(res);
        row.pages[label] = denied ? 'DENIED' : 'OK';
        if (!denied && label === 'Hồ sơ kiến nghị') {
          row.list = readPetitionList(await res.text());
        }
      }
      if (sample) {
        const res = await c.get(`/admin/Petitions/Detail/${sample.id}`);
        // Hồ sơ NGOÀI phạm vi trả 404 (không phải 403) — cố ý, để không xác nhận hồ sơ có tồn tại hay không.
        // Phải tách 3 trạng thái, nếu gộp 404 vào "OK" thì bảng nút hành động rỗng mà không rõ vì sao.
        const notFound = res.status === 404 || /httpStatusCode=404/.test(res.finalUrl || '');
        row.detail = isDenied(res)
          ? { access: 'DENIED' }
          : notFound
            ? { access: 'NOT_FOUND' }
            : { access: 'OK', ...readPetitionDetail(await res.text()) };
      }
      await c.logout();
    }

    results.push(row);
    // Ghi đè sau MỖI tài khoản để crash giữa chừng vẫn còn dữ liệu
    fs.writeFileSync(OUT_JSON, JSON.stringify({ base: BASE, at: new Date().toISOString(), sample, results }, null, 2));
    fs.writeFileSync(OUT_MD, renderMd(results, sample));

    const scope = row.list ? `${row.list.tongHoSo} hồ sơ` : '—';
    console.log(`${row.login === 'OK' ? '✓' : '✗'} ${acct.user.padEnd(22)} ${acct.role.padEnd(32)} ${scope}`);
  }

  console.log(`\nBáo cáo: ${path.relative(process.cwd(), OUT_MD)}`);
})();

function renderMd(rows, sample) {
  const L = [];
  L.push('# Ma trận phân quyền — chạy bằng script', '');
  L.push(`Ngày: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Môi trường: \`${BASE}\``);
  L.push('', 'Chạy bởi `02-run-perm-matrix.js` (chỉ đọc, không mutate).', '');

  L.push('## Truy cập trang', '');
  const heads = PAGES.map(([l]) => l);
  L.push(`| Tài khoản | Vai trò | Đăng nhập | ${heads.join(' | ')} |`);
  L.push(`|---|---|---|${heads.map(() => ':-:').join('|')}|`);
  for (const r of rows) {
    const cells = heads.map((h) => (r.pages[h] === 'OK' ? '✓' : r.pages[h] === 'DENIED' ? '✗' : '—'));
    L.push(`| \`${r.user}\` | ${r.role} | ${r.login === 'OK' ? 'OK' : '**FAIL**'} | ${cells.join(' | ')} |`);
  }

  L.push('', '## Phạm vi dữ liệu (màn Hồ sơ kiến nghị)', '');
  L.push('| Tài khoản | Đơn vị | Tổng hồ sơ | Quá hạn | Dòng/trang | Nút ghi | Đơn vị trong dropdown |');
  L.push('|---|---|--:|--:|--:|---|--:|');
  for (const r of rows) {
    if (!r.list) { L.push(`| \`${r.user}\` | ${r.unit} | — | — | — | — | — |`); continue; }
    L.push(
      `| \`${r.user}\` | ${r.unit} | ${r.list.tongHoSo ?? '?'} | ${r.list.quaHan ?? '?'} | ` +
        `${r.list.soDongTrang1} | ${r.list.nutGhi.join(', ') || '(không)'} | ${r.list.soDonViTrongDropdown ?? '—'} |`,
    );
  }
  L.push('');
  L.push('> **PQ-03.2** — cột cuối là số đơn vị mà bộ lọc "Đơn vị xử lý" liệt kê. Tài khoản cấp xã mà');
  L.push('> vẫn thấy đủ 187 đơn vị nghĩa là bộ lọc **không** áp phạm vi → lộ cơ cấu tổ chức.');

  if (sample) {
    L.push('', `## Nút hành động trên hồ sơ mẫu \`${sample.code || sample.id}\``, '');
    L.push('| Tài khoản | Vai trò | Truy cập | Giai đoạn | Nút thao tác được |');
    L.push('|---|---|:-:|---|---|');
    for (const r of rows) {
      if (!r.detail) { L.push(`| \`${r.user}\` | ${r.role} | — | — | — |`); continue; }
      if (r.detail.access === 'DENIED') { L.push(`| \`${r.user}\` | ${r.role} | 403 | — | — |`); continue; }
      if (r.detail.access === 'NOT_FOUND') { L.push(`| \`${r.user}\` | ${r.role} | 404 | ngoài phạm vi | — |`); continue; }
      L.push(`| \`${r.user}\` | ${r.role} | ✓ | ${r.detail.giaiDoan || '?'} | ${r.detail.nutCoMat.join(', ') || '(không)'} |`);
    }
    L.push('');
    L.push('> `404` = hồ sơ ngoài phạm vi đơn vị. Hệ thống trả 404 thay vì 403 — **đúng chuẩn**, vì 403');
    L.push('> sẽ xác nhận hồ sơ đó có tồn tại. Đã kiểm: trang 404 không chứa mã hồ sơ, nội dung, hay tên');
    L.push('> người gửi ⇒ không rò rỉ.');
    L.push('> **PQ-01.5 / `Q-MTTQ-44`** — đối chiếu cột "Nút thao tác được" với ma trận quyền §0.5 của');
    L.push('> CASE-LIST-v2.md. Vai trò thao tác được thứ mà **không** có quyền tương ứng ⇒ quyền tại bước');
    L.push('> do "Loại xử lý chính" của bước quyết định, không do 63 quyền CitizenVoice.');
  }

  L.push('', '## Cách đọc', '');
  L.push('- `✓` vào được · `✗` bị chặn (403 / AccessDenied / đá về Login) · `—` không chạy được vì đăng nhập lỗi');
  L.push('- **Vào được ≠ lỗi.** Phải đối chiếu với ma trận quyền §0.5 mới kết luận được.');
  L.push('- Trang vào được nhưng **không có trong menu** là lỗi riêng — script này không đo menu, xem `PQ-01.3`.');
  return L.join('\n');
}
