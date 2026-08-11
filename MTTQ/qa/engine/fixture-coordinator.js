'use strict';
// Giao / gỡ ĐƠN VỊ PHỐI HỢP trên hồ sơ test — fixture cho case PQ-06.9.
//
// !!! MUTATE DỮ LIỆU — đòi MTTQ_ALLOW_ADVANCE=1 !!!
// Chỉ chạy trên hồ sơ có trong results/created-petitions.json.
//
//   MTTQ_ADMIN_PASS=... node fixture-coordinator.js --list
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --assign=QA-AT-so-congthuong
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --remove
//
// Bẫy đã gặp: ô hạn phối hợp có ràng buộc `max` = hạn xử lý của bước. Gửi ngày muộn hơn thì
// server từ chối IM LẶNG (trả 200, không thông báo, không giao gì). Script đọc `max` từ chính
// form thay vì tự chọn ngày.

const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, extractToken, parseForm, isDenied, BASE } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const LIST = args.includes('--list');
const REMOVE = args.includes('--remove');
const ASSIGN = val('assign', null);
const LEVEL = val('level', 'tinh');
const CODE = val('code', null);   // chỉ định hồ sơ theo mã, thay vì lấy hồ sơ đầu tiên của --level
const DUE = val('due', null);     // ép hạn phối hợp, KHÔNG kẹp theo `max` — để tái hiện lỗi L-09

const PASS = process.env.MTTQ_ADMIN_PASS;
if (!PASS) { console.error('Thiếu MTTQ_ADMIN_PASS.'); process.exit(1); }
if (!LIST && process.env.MTTQ_ALLOW_ADVANCE !== '1') {
  console.error('Script sửa hồ sơ thật. Dùng --list để xem, hoặc đặt MTTQ_ALLOW_ADVANCE=1.');
  process.exit(1);
}

const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

/** Đọc khối "Đơn vị phối hợp trong bước này" — KHÔNG tìm tên đơn vị trên cả trang:
 *  dropdown "Giao đơn vị phối hợp" chứa đủ 186 tên, tìm kiểu đó luôn dương tính giả. */
function khoiPhoiHop(html) {
  const t = plain(html);
  const i = t.indexOf('Đơn vị phối hợp trong bước này');
  if (i < 0) return { co: false, text: '' };
  const seg = t.slice(i, i + 400);
  return { co: !/Chưa giao đơn vị phối hợp/i.test(seg), text: seg };
}

(async () => {
  const c = new Client();
  if (!(await c.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS)).ok) {
    console.error('Đăng nhập admin thất bại.'); process.exit(1);
  }

  const f = path.join(__dirname, 'results', 'created-petitions.json');
  const ds = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  const hs = (CODE ? ds.find((p) => p.code === CODE) : ds.find((p) => p.level === LEVEL)) || ds[0];
  if (!hs) { console.error('Không có hồ sơ test. Chạy fixture-petitions.js trước.'); process.exit(1); }

  const page = await c.get(`/admin/Petitions/Detail/${hs.id}`);
  if (isDenied(page) || page.status === 404) { console.error(`Không mở được hồ sơ (${page.status}).`); process.exit(1); }
  const html = await page.text();
  const kp = khoiPhoiHop(html);

  console.log(`Hồ sơ: ${hs.code} · bước "${(plain(html).match(/Giai đoạn\s+(.{3,60}?)\s+Trạng thái/) || [])[1]}"`);
  console.log(`Phối hợp hiện tại: ${kp.co ? kp.text.slice(0, 120) : 'chưa giao ai'}`);
  if (LIST) return;

  if (REMOVE) {
    const forms = [...html.matchAll(/<form[^>]*handler=RemoveCoordinator[\s\S]*?<\/form>/gi)].map((m) => m[0]);
    const ids = forms.map((x) => (x.match(/name="AssignmentId"[^>]*value="([^"]+)"/) || [])[1]).filter(Boolean);
    if (!ids.length) { console.log('Không có bản ghi phối hợp nào để gỡ.'); return; }
    for (const id of ids) {
      const r = await c.postMultipart(`/admin/Petitions/Detail/${hs.id}?handler=RemoveCoordinator`,
        { AssignmentId: id, __RequestVerificationToken: extractToken(html) },
        { Referer: `${BASE}/admin/Petitions/Detail/${hs.id}` });
      // Chữ ký: thành công → redirect sạch; bị từ chối → URL còn giữ ?handler=
      console.log(`  ${!/\?handler=/.test(r.finalUrl || '') ? '✓' : '✗'} gỡ ${id.slice(0, 8)} (status ${r.status})`);
    }
    const sau = khoiPhoiHop(await (await c.get(`/admin/Petitions/Detail/${hs.id}`)).text());
    console.log(`Sau khi gỡ: ${sau.co ? 'VẪN CÒN' : 'đã sạch'}`);
    return;
  }

  if (!ASSIGN) { console.error('Cần --assign=<tài khoản> hoặc --remove hoặc --list.'); process.exit(1); }

  const u = (await c.json('GET', `/api/identity/users?Filter=${encodeURIComponent(ASSIGN)}`)).data?.items
    ?.find((x) => x.userName === ASSIGN);
  if (!u) { console.error(`Không tìm thấy tài khoản ${ASSIGN}.`); process.exit(1); }
  const ous = JSON.parse(await (await c.get(`/api/identity/users/${u.id}/organization-units`, { Accept: 'application/json' })).text());
  const ou = Array.isArray(ous) && ous[0];
  if (!ou) { console.error(`${ASSIGN} chưa được gán đơn vị.`); process.exit(1); }

  const form = (html.match(/<form[^>]*handler=AddCoordinator[\s\S]*?<\/form>/i) || [''])[0];
  const fields = parseForm(form);
  const maxAttr = (form.match(/name="CoordinatorDueAt"[^>]*max="([^"]+)"/) || [])[1];
  const mong = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
  // --due bỏ qua việc kẹp theo `max`: đó chính là cách tái hiện L-09 (server nhận ngày vượt hạn
  // rồi trả 200 mà không giao gì và không báo lỗi). Không có --due thì luôn kẹp cho an toàn.
  const due = DUE || (maxAttr && maxAttr < mong ? maxAttr : mong);
  if (DUE && maxAttr && DUE > maxAttr) console.log(`  (ép hạn ${DUE} > max ${maxAttr} — đang tái hiện L-09)`);

  const body = {
    CoordinatorOrganizationUnitId: ou.id,
    CoordinatorWorkContent: 'QA-AUTOTEST noi dung phoi hop kiem thu',
    __RequestVerificationToken: extractToken(html),
  };
  if ('CoordinatorDueAt' in fields) body.CoordinatorDueAt = due;

  console.log(`\n→ Giao phối hợp cho ${ou.displayName} (hạn ${due}${maxAttr ? `, max ${maxAttr}` : ''})`);
  const r = await c.postMultipart(`/admin/Petitions/Detail/${hs.id}?handler=AddCoordinator`, body,
    { Referer: `${BASE}/admin/Petitions/Detail/${hs.id}` });
  const sau = khoiPhoiHop(await (await c.get(`/admin/Petitions/Detail/${hs.id}`)).text());
  console.log(`  status ${r.status} · ${sau.co && sau.text.includes(ou.displayName) ? '✓ đã giao' : '✗ KHÔNG giao được'}`);
  if (sau.co) console.log(`  khối: ${sau.text.slice(0, 140)}`);
})();
