'use strict';
// Tạo hồ sơ test QA-AUTOTEST qua /admin/Petitions/CreateManual.
//
// !!! UAT CHỨA DỮ LIỆU THẬT CỦA CÔNG DÂN !!!
// Script này TẠO hồ sơ trên hệ thống thật → phải bật cờ MTTQ_ALLOW_CREATE=1 mới chạy.
// Mọi hồ sơ tạo ra mang tiền tố QA-AUTOTEST và được ghi vào results/created-petitions.json
// để cleanup.js dọn. Không mutate bất kỳ hồ sơ có sẵn nào.
//
// KHÔNG đoán tên field: script tự đọc form thật, liệt kê input/select, chọn option hợp lệ
// đầu tiên cho các dropdown bắt buộc. Chạy `--discover` để xem form có gì trước khi tạo.
//
//   node fixture-petitions.js --discover          # chỉ in cấu trúc form, KHÔNG tạo gì
//   MTTQ_ALLOW_CREATE=1 node fixture-petitions.js --count=2 --level=xa
//   MTTQ_ALLOW_CREATE=1 node fixture-petitions.js --count=2 --level=tinh
//   MTTQ_ALLOW_CREATE=1 node fixture-petitions.js --situation=dangxuly --ward="Xã Đình Phong"
//
// `--situation` (mặc định `moi`) đặt Input.SituationStatus lúc tạo: `moi` · `dangxuly` · `daxong`.
// Có nó mới dựng được hồ sơ ở NHIỀU trạng thái khác nhau trong cùng một đợt — điều kiện bắt buộc
// để tách ba biến mà lượt đo 2026-08-11 dính chùm ở lỗi L-10 (*đã tiếp nhận chưa* · *giai đoạn* ·
// *cấp xã hay tỉnh*). Chỉ đổi một biến mỗi lần thì mới quy được nguyên nhân.
// `--ward` chọn địa bàn ⇒ chọn luôn đơn vị đang giữ, để đo luật B trên nhiều đơn vị.

const fs = require('fs');
const path = require('path');
const { Client, parseForm, extractToken, isDenied } = require('../../lib/client');
const { val, co, bienBatBuoc, congChanGhi } = require('../../lib/cli');

const MARK = 'QA-AUTOTEST';
const OUT_DIR = path.join(__dirname, 'results');
const OUT_FILE = path.join(OUT_DIR, 'created-petitions.json');

const DISCOVER = co('discover');
const COUNT = Number(val('count', 1));
const LEVEL = val('level', 'xa'); // xa | tinh
const SITUATION = val('situation', 'moi'); // moi | dangxuly | daxong
const WARD = val('ward', ''); // tên xã/phường; rỗng = option thật đầu tiên của form

// Khớp theo TEXT của option chứ không hardcode mã: form chỉ chốt `NEW`, hai mã còn lại chưa
// đọc được từ tài liệu nào. Không khớp được thì DỪNG, không lặng lẽ tạo nhầm trạng thái —
// hồ sơ sai trạng thái làm hỏng chính phép đo mà nó sinh ra để phục vụ.
const SITUATION_TEXT = {
  moi: /mới tiếp nhận/i,
  dangxuly: /đang xử lý/i,
  daxong: /đã giải quyết/i,
};

const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../tai-khoan/mat-khau.example.md.');
congChanGhi('MTTQ_ALLOW_CREATE', 'TẠO hồ sơ trên UAT có dữ liệu thật của công dân', 'discover');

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
    set('Input.SourceNote', `${MARK} nguồn: script qa/engine`);
    // ResultContent là kết quả giải quyết — để trống cho hồ sơ bắt đầu ở trạng thái sạch.
    // Ngoại lệ: trạng thái "Đã giải quyết" thì server BẮT BUỘC có nội dung kết quả
    // ("Vui lòng nhập nội dung kết quả/trả lời cho tình trạng đã giải quyết") — bỏ trống là
    // bị từ chối, xác minh 2026-08-13.
    set('Input.ResultContent', SITUATION === 'daxong' ? `${MARK} kết quả kiểm thử ${stamp}` : '');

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

    // Trạng thái ban đầu — biến chính của phép đo L-10.
    const sit = fields['Input.SituationStatus'];
    if (sit && sit.type === 'select') {
      const re = SITUATION_TEXT[SITUATION];
      if (!re) { console.error(`✗ --situation="${SITUATION}" không hợp lệ (moi | dangxuly | daxong).`); process.exit(1); }
      const opt = sit.options.find((o) => re.test(o.text));
      if (!opt) {
        console.error(`✗ form không có option trạng thái khớp "${SITUATION}" — có: ${sit.options.map((o) => o.text).join(' | ')}`);
        process.exit(1);
      }
      payload['Input.SituationStatus'] = opt.value;
    }

    // Địa bàn — quyết định đơn vị nào ĐANG GIỮ hồ sơ, tức biến của luật B.
    const wd = fields['Input.AreaWardId'];
    if (WARD && wd && wd.type === 'select') {
      const opt = wd.options.find((o) => o.text.trim().toLowerCase() === WARD.trim().toLowerCase())
        || wd.options.find((o) => o.text.toLowerCase().includes(WARD.trim().toLowerCase()));
      if (!opt) {
        console.error(`✗ không có địa bàn "${WARD}" trong form (${wd.options.length} option).`);
        process.exit(1);
      }
      payload['Input.AreaWardId'] = opt.value;
    }

    payload.__RequestVerificationToken = token;

    // Form khai báo enctype="multipart/form-data" → phải gửi multipart, xem chú thích postMultipart()
    const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
      Referer: `${require('../../lib/client').BASE}/admin/Petitions/CreateManual`,
    });
    const body = await res.text();
    const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
    const codeMatch = body.match(/KN-\d{8}-[A-F0-9]+/);

    if (res.status < 400 && (idMatch || codeMatch)) {
      const rec = {
        id: idMatch ? idMatch[1] : null,
        code: codeMatch ? codeMatch[0] : null,
        level: LEVEL,
        situation: SITUATION,
        ward: WARD || '(mặc định)',
        createdAt: new Date().toISOString(),
        url: res.finalUrl,
      };
      created.push(rec);
      console.log(`✓ [${i}/${COUNT}] ${rec.code || '(chưa đọc được mã)'} — cấp ${LEVEL} · ${SITUATION} · ${rec.ward}`);
    } else {
      // Lỗi validate trả về chính trang form kèm message — trích ra thay vì in cả HTML.
      // Hệ thống KHÔNG đặt message trong `span.field-validation-error` hay `validation-summary`
      // như Razor mặc định; nó chèn thẳng một dòng chữ vào thân trang. Chỉ soi hai thẻ kia thì
      // ra "thất bại, không rõ lý do" — đã mất thời gian vì đúng chỗ này ngày 2026-08-13.
      const txt = body.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/\s+/g, ' ');
      const errs = [...new Set([
        ...[...body.matchAll(/<span[^>]*field-validation-error[^>]*>([\s\S]*?)<\/span>/gi)]
          .map((m) => m[1].replace(/<[^>]*>/g, '').trim()),
        ...[/Vui lòng[^.]*\./g, /[^.]*không hợp lệ[^.]*/g, /[^.]*bắt buộc[^.]*/g]
          .flatMap((re) => (txt.match(re) || []).map((s) => s.trim())),
      ])].filter(Boolean).slice(0, 4);
      console.error(
        `✗ [${i}/${COUNT}] thất bại — status ${res.status}, url ${res.finalUrl}` +
          (errs.length ? `\n   lỗi validate: ${errs.join(' | ')}` : '\n   (không trích được thông báo lỗi nào từ trang)'),
      );
      console.error('   → chạy lại với --discover để đối chiếu field bắt buộc.');
      break;
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(created, null, 2), 'utf8');
  console.log(`\nĐã ghi ${created.length} hồ sơ vào ${path.relative(process.cwd(), OUT_FILE)}`);
  console.log('Nhớ chạy cleanup.js khi kết thúc đợt kiểm thử.');
})();
