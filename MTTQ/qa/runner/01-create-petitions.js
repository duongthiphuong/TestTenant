'use strict';
// Tạo hồ sơ test QA-AUTOTEST qua /admin/Petitions/CreateManual.
//
// !!! UAT CHỨA DỮ LIỆU THẬT CỦA CÔNG DÂN !!!
// Script này TẠO hồ sơ trên hệ thống thật → phải bật cờ MTTQ_ALLOW_CREATE=1 mới chạy.
// Mọi hồ sơ tạo ra mang tiền tố QA-AUTOTEST và được ghi vào results/created-petitions.json
// để 03-cleanup.js dọn. Không mutate bất kỳ hồ sơ có sẵn nào.
//
// KHÔNG đoán tên field: script tự đọc form thật, liệt kê input/select, chọn option hợp lệ
// đầu tiên cho các dropdown bắt buộc. Chạy `--discover` để xem form có gì trước khi tạo.
//
//   node 01-create-petitions.js --discover          # chỉ in cấu trúc form, KHÔNG tạo gì
//   MTTQ_ALLOW_CREATE=1 node 01-create-petitions.js --count=2 --level=xa
//   MTTQ_ALLOW_CREATE=1 node 01-create-petitions.js --count=2 --level=tinh

const fs = require('fs');
const path = require('path');
const { Client, parseForm, extractToken, isDenied } = require('./lib/client');

const MARK = 'QA-AUTOTEST';
const OUT_DIR = path.join(__dirname, 'results');
const OUT_FILE = path.join(OUT_DIR, 'created-petitions.json');

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (f, d) => {
  const a = args.find((x) => x.startsWith(`--${f}=`));
  return a ? a.split('=')[1] : d;
};

const DISCOVER = has('--discover');
const COUNT = Number(val('count', 1));
const LEVEL = val('level', 'xa'); // xa | tinh

const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
if (!PASS) {
  console.error('Thiếu MTTQ_ADMIN_PASS. Lấy từ qa/account.md (đã .gitignore) rồi export.');
  process.exit(1);
}
if (!DISCOVER && process.env.MTTQ_ALLOW_CREATE !== '1') {
  console.error(
    'Script này TẠO hồ sơ trên UAT có dữ liệu thật của công dân.\n' +
      'Chạy `--discover` để xem form trước, hoặc đặt MTTQ_ALLOW_CREATE=1 nếu thực sự muốn tạo.',
  );
  process.exit(1);
}

/** Chọn option "thật" đầu tiên: bỏ value rỗng và các mục giữ chỗ kiểu "Tất cả"/"— Chọn —". */
function firstRealOption(field) {
  if (!field || !field.options) return null;
  return (
    field.options.find(
      (o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(o.text.trim()),
    ) || field.options.find((o) => o.value) || null
  );
}

(async () => {
  const c = new Client('admin');
  const login = await c.login(USER, PASS);
  if (!login.ok) {
    console.error('Đăng nhập thất bại:', login.reason);
    process.exit(1);
  }
  console.log(`✓ Đăng nhập ${USER}`);

  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) {
    console.error('Không có quyền vào /admin/Petitions/CreateManual (quyền 30).');
    process.exit(1);
  }
  const html = await page.text();
  const fields = parseForm(html);
  const token = extractToken(html);

  if (DISCOVER) {
    console.log(`\nForm /admin/Petitions/CreateManual — ${Object.keys(fields).length} field\n`);
    for (const [name, f] of Object.entries(fields)) {
      if (name === '__RequestVerificationToken') continue;
      const opts =
        f.type === 'select'
          ? ` [${f.options.length} option] vd: ${f.options.slice(0, 4).map((o) => o.text || '(rỗng)').join(' | ')}`
          : '';
      console.log(`  ${name.padEnd(46)} ${f.type.padEnd(9)} mặc định=${JSON.stringify(f.value).slice(0, 30)}${opts}`);
    }
    console.log('\nKhông tạo gì (chế độ --discover).');
    return;
  }

  if (!token) {
    console.error('Không lấy được antiforgery token từ trang CreateManual.');
    process.exit(1);
  }

  const created = fs.existsSync(OUT_FILE) ? JSON.parse(fs.readFileSync(OUT_FILE, 'utf8')) : [];

  for (let i = 1; i <= COUNT; i++) {
    const stamp = `${Date.now()}-${i}`;
    const payload = {};

    // Giữ nguyên mọi giá trị mặc định của form, chỉ ghi đè phần nội dung + dropdown bắt buộc.
    for (const [name, f] of Object.entries(fields)) {
      if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
      payload[name] = f.value ?? '';
    }

    for (const [name, f] of Object.entries(fields)) {
      if (f.type !== 'select' || payload[name]) continue;
      const pick = firstRealOption(f);
      if (pick) payload[name] = pick.value;
    }

    // Điền theo TÊN FIELD THẬT (dò được 2026-08-10 bằng --discover), không đoán bằng regex.
    // Chỉ gán khi field tồn tại — form đổi thì thiếu field chứ không tạo rác tên lạ.
    const set = (name, v) => {
      if (name in payload) payload[name] = v;
    };
    set('Input.SenderFullName', `${MARK} Nguyen Van Test ${i}`);
    set('Input.SenderPhone', '0900000000');
    set('Input.SenderEmail', `qa-autotest-${stamp}@example.com`);
    set('Input.SenderAddress', `${MARK} địa chỉ kiểm thử`);
    set('Input.Content', `${MARK} nội dung kiểm thử ${stamp} — hồ sơ do QA tạo tự động, vui lòng bỏ qua.`);
    set('Input.Proposal', `${MARK} kiến nghị kiểm thử ${stamp}`);
    set('Input.SourceNote', `${MARK} nguồn: script qa/runner`);
    // ResultContent là kết quả giải quyết — KHÔNG điền lúc tạo, để hồ sơ bắt đầu ở trạng thái sạch
    set('Input.ResultContent', '');

    // Cấp thụ lý quyết định hồ sơ vào QT_XA hay QT_TINH (INT-05.1).
    // Value thật là mã 'XA' / 'TINH', khớp theo value trước rồi mới tới text.
    const lv = fields['Input.HandlingLevel'];
    if (lv && lv.type === 'select') {
      const wantVal = LEVEL === 'tinh' ? 'TINH' : 'XA';
      const opt =
        lv.options.find((o) => o.value.toUpperCase() === wantVal) ||
        lv.options.find((o) => (LEVEL === 'tinh' ? /tỉnh/i : /xã|phường/i).test(o.text));
      if (opt) payload['Input.HandlingLevel'] = opt.value;
      else console.warn(`   ⚠ không tìm được option cấp thụ lý "${LEVEL}" — dùng mặc định ${lv.value}`);
    }

    payload.__RequestVerificationToken = token;

    // Form khai báo enctype="multipart/form-data" → phải gửi multipart, xem chú thích postMultipart()
    const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
      Referer: `${require('./lib/client').BASE}/admin/Petitions/CreateManual`,
    });
    const body = await res.text();
    const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
    const codeMatch = body.match(/KN-\d{8}-[A-F0-9]+/);

    if (res.status < 400 && (idMatch || codeMatch)) {
      const rec = {
        id: idMatch ? idMatch[1] : null,
        code: codeMatch ? codeMatch[0] : null,
        level: LEVEL,
        createdAt: new Date().toISOString(),
        url: res.finalUrl,
      };
      created.push(rec);
      console.log(`✓ [${i}/${COUNT}] tạo được ${rec.code || '(chưa đọc được mã)'} — ${rec.id || res.finalUrl}`);
    } else {
      // Lỗi validate trả về chính trang form kèm message — trích ra thay vì in cả HTML
      const errs = [...body.matchAll(/<span[^>]*field-validation-error[^>]*>([\s\S]*?)<\/span>/gi)]
        .map((m) => m[1].replace(/<[^>]*>/g, '').trim())
        .filter(Boolean);
      console.error(
        `✗ [${i}/${COUNT}] thất bại — status ${res.status}, url ${res.finalUrl}` +
          (errs.length ? `\n   lỗi validate: ${errs.join(' | ')}` : ''),
      );
      console.error('   → chạy lại với --discover để đối chiếu field bắt buộc.');
      break;
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(created, null, 2), 'utf8');
  console.log(`\nĐã ghi ${created.length} hồ sơ vào ${path.relative(process.cwd(), OUT_FILE)}`);
  console.log('Nhớ chạy 03-cleanup.js khi kết thúc đợt kiểm thử.');
})();
