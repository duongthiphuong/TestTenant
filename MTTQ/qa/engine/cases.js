'use strict';
// ĐÂY LÀ CODE (tầng 2) — không phải kịch bản. Mỗi ID dưới đây (vd `PQ-03.1`) là bản DỊCH SANG CODE
// của đúng case cùng ID trong tầng 1 (văn bản, người đọc):
//   ID bắt đầu PUB-/INT-/RPT-  → mô tả bằng lời nằm ở ../../testcase/CASE-LIST-pub-int-rpt.md
//   ID bắt đầu PQ-             → mô tả bằng lời nằm ở ../../phanquyen/testcase.md
// KHÔNG PHẢI mọi case ở hai file trên đều có mặt ở đây — thiếu thì phải test tay theo file gốc.
// Xem sơ đồ đầy đủ + bảng coverage: ../../README.md §"Hai tầng" và ../../phanquyen/nghiep-vu.md §5.
//
// Mỗi case trả về { status, kyVong, thucTe, bangChung }:
//   PASS    — kỳ vọng đúng, CÓ bằng chứng
//   FAIL    — kỳ vọng sai, có bằng chứng
//   BLOCKED — thiếu tiền điều kiện (tài khoản, hồ sơ…) nên KHÔNG kết luận được
//
// Luật của kho (README.md): PASS phải có bằng chứng. Không artifact thì ghi BLOCKED,
// tuyệt đối không ghi PASS.

const { Client, decodeEntities, parseForm, isDenied } = require('./lib/client');

const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

const PASS = (kyVong, thucTe, bangChung) => ({ status: 'PASS', kyVong, thucTe, bangChung });
const FAIL = (kyVong, thucTe, bangChung) => ({ status: 'FAIL', kyVong, thucTe, bangChung });
const BLOCKED = (lyDo) => ({ status: 'BLOCKED', kyVong: '—', thucTe: lyDo, bangChung: null });

/** Đếm hồ sơ + đọc bộ lọc trên màn danh sách, theo chế độ xem. */
async function danhSach(c, mode) {
  const r = await c.get(`/admin/Petitions${mode ? `?AccessMode=${mode}` : ''}`);
  if (isDenied(r)) return null;
  const html = await r.text();
  const t = plain(html);
  const f = parseForm(html);
  const donVi = Object.entries(f).find(([n]) => /AssignedOrganizationUnit/i.test(n));
  return {
    tong: Number((t.match(/Tổng hồ sơ\s+([\d.]+)/) || [])[1]?.replace(/\./g, '') ?? NaN),
    ids: [...new Set([...html.matchAll(/\/admin\/Petitions\/Detail\/([a-f0-9-]{36})/gi)].map((m) => m[1]))],
    soDonViDropdown: donVi ? donVi[1].options.filter((o) => o.value).length : null,
  };
}

/** Handler ghi có mặt trên trang chi tiết = khả năng chỉnh sửa. */
function khaNangGhi(html) {
  const co = (h) => html.includes(`handler=${h}`);
  return {
    chuyenBuoc: [...new Set([...html.matchAll(/data-action-code="(B\d+_B\d+)"/g)].map((m) => m[1]))],
    tienDo: co('StartAssignment'), suaKetQua: co('UpsertPetitionResult'),
    congKhaiHoSo: co('SetVisibilityPublic'), congKhaiKQ: co('SetPetitionResultPublic'),
    giaoPhoiHop: co('AddCoordinator'), huy: co('Cancel'), chuyenQT: co('CrossHandoff'),
  };
}

module.exports = [
  // ─────────────────────────── PQ-05 · Quản trị vai trò ───────────────────────────
  {
    id: 'PQ-05.6', uuTien: 'P0', loai: 'Security',
    ten: 'Cổng quản trị không cho đăng ký tài khoản tự phục vụ',
    async run() {
      const c = new Client('anon');
      const r = await c.get('/admin/Account/Register');
      const mo = r.status === 200 && /Input\.UserName/.test(await r.text());
      const kyVong = 'Trang đăng ký bị chặn hoặc không tồn tại trên cổng quản trị';
      return mo
        ? FAIL(kyVong, 'Form đăng ký mở được, đủ 3 trường, không CAPTCHA', `GET /admin/Account/Register → ${r.status}, có input Input.UserName`)
        : PASS(kyVong, `bị chặn (status ${r.status})`, `GET /admin/Account/Register → ${r.status}`);
    },
  },
  {
    id: 'PQ-04.3', uuTien: 'P0', loai: 'Security',
    ten: 'Tài khoản không vai trò bị chặn sạch (fail-closed, không fail-open)',
    can: ['QA-AT-norole'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-norole');
      if (!c) return BLOCKED('không đăng nhập được QA-AT-norole');
      const urls = ['/admin/Home', '/admin/Petitions', '/admin/Reports', '/admin/Identity/Roles'];
      const kq = [];
      for (const u of urls) kq.push(`${u}=${isDenied(await c.get(u)) ? 'chặn' : 'VÀO ĐƯỢC'}`);
      const loi = kq.filter((k) => k.includes('VÀO ĐƯỢC'));
      const kyVong = 'Tất cả trang nghiệp vụ đều bị chặn — thiếu cấu hình phải dẫn tới không thấy gì';
      return loi.length ? FAIL(kyVong, `${loi.length}/${urls.length} trang vào được`, kq.join(' · '))
        : PASS(kyVong, 'bị chặn ở cả 4 trang', kq.join(' · '));
    },
  },
  {
    id: 'PQ-05.5', uuTien: 'P1', loai: 'Security',
    ten: 'Endpoint đọc ma trận quyền được bảo vệ khỏi tài khoản thường',
    can: ['QA-AT-mttq-tinh'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-mttq-tinh');
      if (!c) return BLOCKED('không đăng nhập được');
      const u = '/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER';
      const r = await c.get(u);
      const chan = isDenied(r);
      const kyVong = 'Tài khoản không có quyền quản lý danh tính KHÔNG đọc được ma trận quyền';
      return chan ? PASS(kyVong, `bị chặn (status ${r.status})`, `GET ${u} → ${r.status}`)
        : FAIL(kyVong, 'đọc được toàn bộ ma trận quyền', `GET ${u} → ${r.status}`);
    },
  },
  {
    id: 'PQ-05.7', uuTien: 'P0', loai: 'Security',
    ten: 'Cấu hình quy trình và quản trị CHỈ dành cho super admin',
    can: ['*'],
    async run(ctx) {
      const trang = ['/admin/WorkflowConfig', '/admin/WorkflowConfig/Edit/QT_XA'];
      const viPham = [];
      for (const a of ctx.taiKhoan) {
        if (/ADMIN_SUPER/.test(a.role || '')) continue;
        const c = await ctx.dangNhap(a.user);
        if (!c) continue;
        for (const u of trang) {
          const r = await c.get(u);
          if (!isDenied(r) && r.status !== 404) {
            const coNut = /Lưu nháp|Xuất bản QT/i.test(plain(await r.text()));
            viPham.push(`${a.user}${coNut ? ' (+nút Lưu/Xuất bản)' : ''}`);
            break;
          }
        }
      }
      const kyVong = 'Chỉ ADMIN_SUPER vào được /admin/WorkflowConfig';
      return viPham.length
        ? FAIL(kyVong, `${viPham.length} tài khoản khác vào được`, viPham.join(' · '))
        : PASS(kyVong, 'không tài khoản nào khác vào được', 'đã quét toàn bộ tài khoản fixture');
    },
  },
  {
    id: 'PQ-05.8', uuTien: 'P1', loai: 'Security',
    ten: 'Trang Cài đặt hệ thống không mở cho tài khoản không vai trò',
    can: ['QA-AT-norole'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-norole');
      if (!c) return BLOCKED('không đăng nhập được');
      const r = await c.get('/admin/SettingManagement');
      const chan = isDenied(r);
      const tabs = chan ? [] : [...new Set([...(await r.text()).matchAll(/nav-link[^>]*>([^<]{2,40})</g)].map((m) => decodeEntities(m[1]).trim()))];
      const kyVong = 'Tài khoản không vai trò bị chặn khỏi /admin/SettingManagement';
      return chan ? PASS(kyVong, `bị chặn (${r.status})`, `→ ${r.status}`)
        : FAIL(kyVong, `vào được, thấy tab: ${tabs.join(' | ')}`, `GET /admin/SettingManagement → ${r.status}`);
    },
  },

  {
    id: 'PQ-01.2', uuTien: 'P0', loai: 'Security',
    ten: 'Super admin có đủ quyền thao tác nghiệp vụ (hủy · công khai · chuyển quy trình)',
    async run(ctx) {
      // R-06 (chốt 2026-08-11, mở rộng): ADMIN_SUPER phải có MỌI quyền thao tác nghiệp vụ.
      // Case này chỉ kiểm được 3 quyền tồn tại như mục riêng trong ma trận 63 quyền (Hủy/Công khai/
      // Move) — các khả năng khác của R-06 (chuyển bước, tiến độ, file, kết quả, phối hợp) không
      // phải quyền rời trong ma trận này, đi theo cơ chế "người được giao xử lý bước" (xem PQ-01.5),
      // nên KHÔNG kiểm được ở đây — cần case hành vi riêng, chưa viết.
      const r = await ctx.admin.get(
        '/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER',
        { 'X-Requested-With': 'XMLHttpRequest' });
      if (r.status !== 200) return BLOCKED(`không đọc được ma trận quyền (status ${r.status})`);
      const html = await r.text();
      // Nhãn quyền bị Razor mã hoá thành entity (H&#x1EE7;y h&#x1ED3; s&#x1A1;) — phải decode
      // phần văn bản đi kèm mỗi checkbox rồi mới so, không so trực tiếp trên HTML thô.
      const oQuyen = [...html.matchAll(/<input\b[^>]*type="checkbox"[^>]*>([\s\S]{0,220})/gi)]
        .map((m) => ({ the: m[0].slice(0, m[0].indexOf('>') + 1), nhan: plain(m[1]).trim() }));

      const can = ['Hủy hồ sơ', 'Công khai hồ sơ', 'Chuyển quy trình'];
      const thieu = [];
      for (const nhan of can) {
        const o = oQuyen.find((x) => x.nhan.startsWith(nhan));
        if (!o) { thieu.push(`${nhan} (không tìm thấy trong ma trận)`); continue; }
        if (!/\bchecked\b/.test(o.the)) thieu.push(nhan);
      }
      const kyVong = 'R-06 (chốt 2026-08-11): ADMIN_SUPER được cấp cả 3 quyền Hủy hồ sơ · Công khai hồ sơ · Chuyển quy trình';
      return thieu.length
        ? FAIL(kyVong, `thiếu ${thieu.length}/3 quyền: ${thieu.join(', ')} — đây là LỖI cần sửa, không còn là câu hỏi mở`, 'đọc từ PermissionManagementModal của ADMIN_SUPER')
        : PASS(kyVong, 'đủ cả 3 quyền', 'ma trận ADMIN_SUPER');
    },
  },
  {
    id: 'PQ-05.9', uuTien: 'P0', loai: 'Functional',
    ten: 'Vai trò ADMIN không phải super vẫn cấu hình được người dùng',
    can: ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd'],
    async run(ctx) {
      // R-07: "admin được cấu hình người dùng, không cấu hình quy trình"
      const kq = [];
      for (const u of ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd']) {
        const c = await ctx.dangNhap(u);
        if (!c) continue;
        const r = await c.get('/admin/Identity/Users');
        kq.push({ u, vao: !isDenied(r), status: r.status });
      }
      if (!kq.length) return BLOCKED('không đăng nhập được tài khoản admin nào');
      const chan = kq.filter((k) => !k.vao);
      const kyVong = 'R-07: ADMIN_HDND và ADMIN_UBND vào được màn Người dùng';
      const bc = kq.map((k) => `${k.u}=${k.vao ? 'vào được' : `chặn(${k.status})`}`).join(' · ');
      return chan.length
        ? FAIL(kyVong, `${chan.length}/${kq.length} tài khoản admin BỊ CHẶN khỏi màn Người dùng`, bc)
        : PASS(kyVong, 'cả hai vào được', bc);
    },
  },
  {
    id: 'PQ-05.10', uuTien: 'P0', loai: 'Security',
    ten: 'Vai trò ADMIN không phải super KHÔNG vào được cấu hình quy trình',
    can: ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd'],
    async run(ctx) {
      const kq = [];
      for (const u of ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd']) {
        const c = await ctx.dangNhap(u);
        if (!c) continue;
        const r = await c.get('/admin/WorkflowConfig');
        kq.push({ u, vao: !isDenied(r) && r.status !== 404 });
      }
      if (!kq.length) return BLOCKED('không đăng nhập được tài khoản admin nào');
      const lot = kq.filter((k) => k.vao);
      const kyVong = 'R-07: chỉ super admin vào được cấu hình quy trình';
      const bc = kq.map((k) => `${k.u}=${k.vao ? 'VÀO ĐƯỢC' : 'chặn'}`).join(' · ');
      return lot.length ? FAIL(kyVong, `${lot.map((k) => k.u).join(', ')} vào được`, bc)
        : PASS(kyVong, 'cả hai bị chặn', bc);
    },
  },

  {
    id: 'PQ-05.11', uuTien: 'P0', loai: 'Functional',
    ten: 'Mọi vai trò nghiệp vụ thấy CÙNG một bộ màn hình (không phân biệt cấp)',
    can: ['*'],
    async run(ctx) {
      // R-12 khách chốt 2026-08-10: màn hình không phân biệt cấp, chỉ phân biệt admin / nghiệp vụ.
      const man = [
        ['Tổng quan', '/admin/Home'], ['Hồ sơ kiến nghị', '/admin/Petitions'],
        ['Tạo thủ công', '/admin/Petitions/CreateManual'], ['Báo cáo', '/admin/Reports'],
        ['Thông báo', '/admin/Notifications'], ['Cấu hình quy trình', '/admin/WorkflowConfig'],
        ['Người dùng', '/admin/Identity/Users'], ['Danh mục lĩnh vực', '/admin/Catalog/PetitionCategories'],
      ];
      const nghiepVu = ctx.taiKhoan.filter((a) => /^(MTTQ|HDND|UBND|SO_NGANH)_/.test(a.role || ''));
      if (nghiepVu.length < 2) return BLOCKED('cần ≥2 tài khoản vai trò nghiệp vụ để so');

      const bo = new Map();
      for (const a of nghiepVu) {
        const c = await ctx.dangNhap(a.user);
        if (!c) continue;
        const thay = [];
        for (const [nhan, u] of man) {
          const r = await c.get(u);
          if (!isDenied(r) && r.status !== 404) thay.push(nhan);
        }
        bo.set(a.user, thay.join('|'));
      }
      if (bo.size < 2) return BLOCKED('không đăng nhập đủ tài khoản để so');

      const nhom = new Map();
      for (const [u, k] of bo) { if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(u); }
      const kyVong = 'R-12: mọi vai trò nghiệp vụ có bộ màn giống hệt nhau';
      if (nhom.size === 1) {
        return PASS(kyVong, `cả ${bo.size} tài khoản cùng bộ màn`, [...nhom.keys()][0]);
      }
      const bc = [...nhom.entries()].map(([k, us]) => `[${us.length} tk: ${us[0]}…] ${k || '(không màn nào)'}`).join('  ||  ');
      return FAIL(kyVong, `${nhom.size} bộ màn khác nhau giữa các vai trò nghiệp vụ`, bc);
    },
  },
  {
    id: 'PQ-05.12', uuTien: 'P0', loai: 'Functional',
    ten: 'Menu khớp với màn thực sự vào được (không thiếu, không thừa)',
    can: ['QA-AT-mttq-xa-a', 'QA-AT-songanh'],
    async run(ctx) {
      const man = [
        ['Hồ sơ kiến nghị', '/admin/Petitions'],
        ['Báo cáo', '/admin/Reports'],
        ['Thông báo', '/admin/Notifications'],
      ];
      // Sidebar do JS dựng — HTML từ server không phản ánh menu người dùng thật sự nhìn thấy.
      // Bản trước của case này đọc MỌI link `/admin/...` trên trang (kể cả breadcrumb, thẻ,
      // liên kết trong nội dung) rồi coi đó là "menu" → cho PASS trong khi khảo sát bằng
      // browser lại thấy sidebar của MTTQ xã KHÔNG có "Hồ sơ kiến nghị" (BUG-05).
      // Hai phép đo nhìn hai thứ khác nhau ⇒ theo luật 3, không được kết luận.
      const loi = [];
      let doDuocMenu = false;
      for (const u of ['QA-AT-mttq-xa-a', 'QA-AT-songanh', 'QA-AT-mttq-tinh']) {
        const c = await ctx.dangNhap(u);
        if (!c) continue;
        const home = await c.get('/admin/Home');
        if (isDenied(home)) continue;
        const html = await home.text();

        // Chỉ đọc link NẰM TRONG khối sidebar, không đọc cả trang
        const khoi = html.match(/<(?:aside|nav|div)[^>]*(?:lpx-sidebar|sidebar-menu)[^>]*>[\s\S]*?<\/(?:aside|nav|div)>/i);
        const menu = khoi ? [...new Set([...khoi[0].matchAll(/href="(\/admin\/[^"?#]*)"/g)].map((m) => m[1]))] : [];
        if (menu.length >= 2) doDuocMenu = true; else continue;

        for (const [nhan, url] of man) {
          const r = await c.get(url);
          const vaoDuoc = !isDenied(r) && r.status !== 404;
          const trongMenu = menu.some((h) => h.toLowerCase() === url.toLowerCase());
          if (vaoDuoc && !trongMenu) loi.push(`${u}: "${nhan}" vào được nhưng KHÔNG có trong menu`);
          if (!vaoDuoc && trongMenu) loi.push(`${u}: "${nhan}" có trong menu nhưng BỊ CHẶN`);
        }
      }

      if (!doDuocMenu) {
        return BLOCKED(
          'không đọc được sidebar từ HTML server — menu do JS dựng. Case này phải đo bằng browser '
          + '(MCP Playwright), không đo bằng HTTP thuần. Khảo sát 2026-08-10 bằng browser cho thấy '
          + 'sidebar của MTTQ xã thiếu "Hồ sơ kiến nghị" và "Báo cáo" dù vai trò có quyền — xem BUG-05.');
      }
      const kyVong = 'Màn vào được thì phải có trong menu, và ngược lại';
      return loi.length
        ? FAIL(kyVong, `${loi.length} chỗ lệch`, loi.slice(0, 4).join(' · '))
        : PASS(kyVong, 'menu khớp quyền truy cập', 'đọc từ khối sidebar của HTML server');
    },
  },

  // ─────────────────────────── PQ-03 · Phạm vi dữ liệu ───────────────────────────
  {
    id: 'PQ-03.1', uuTien: 'P0', loai: 'Security',
    ten: 'Cùng vai trò khác đơn vị → tập hồ sơ không giao nhau',
    can: ['QA-AT-mttq-xa-a', 'QA-AT-mttq-xa-b'],
    async run(ctx) {
      const a = await ctx.dangNhap('QA-AT-mttq-xa-a');
      const b = await ctx.dangNhap('QA-AT-mttq-xa-b');
      if (!a || !b) return BLOCKED('thiếu tài khoản đối chứng');
      const da = await danhSach(a, 'Processing');
      const db = await danhSach(b, 'Processing');
      if (!da || !db) return BLOCKED('không mở được màn hồ sơ');
      const chung = da.ids.filter((x) => db.ids.includes(x));
      const kyVong = 'Hai đơn vị khác nhau không thấy chung hồ sơ nào ở chế độ Đang xử lý';
      if (chung.length) return FAIL(kyVong, `${chung.length} hồ sơ trùng`, `trùng: ${chung.slice(0, 3).join(', ')}`);
      // Cả hai cùng 0 không chứng minh được phạm vi tách biệt đúng — có thể cả hai đang bị lỗi
      // khác (sai địa bàn, fixture chưa xong). Cùng luật đã áp cho PQ-03.4.
      if (!da.tong && !db.tong) {
        return BLOCKED(`cả hai đều thấy 0 hồ sơ — chưa chứng minh được phạm vi tách biệt (A=${da.tong}, B=${db.tong}); kiểm lại địa bàn tài khoản có khớp hồ sơ test không`);
      }
      return PASS(kyVong, `A=${da.tong} hồ sơ · B=${db.tong} hồ sơ · giao nhau 0`, `A ids=${da.ids.length}, B ids=${db.ids.length}`);
    },
  },
  {
    id: 'PQ-03.2', uuTien: 'P1', loai: 'Security',
    ten: 'Bộ lọc "Đơn vị xử lý" chỉ liệt kê đơn vị trong phạm vi truy cập',
    can: ['QA-AT-mttq-xa-a'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-mttq-xa-a');
      if (!c) return BLOCKED('không đăng nhập được');
      const d = await danhSach(c, 'Processing');
      if (!d) return BLOCKED('không mở được màn hồ sơ');
      const kyVong = 'Dropdown chỉ có đơn vị trong phạm vi, không phải toàn bộ cây đơn vị';
      const toanBo = d.soDonViDropdown && d.soDonViDropdown > 50;
      return toanBo
        ? FAIL(kyVong, `liệt kê ${d.soDonViDropdown} đơn vị trong khi tài khoản chỉ thấy ${d.tong} hồ sơ`,
            `soDonViTrongDropdown=${d.soDonViDropdown}`)
        : PASS(kyVong, `${d.soDonViDropdown} đơn vị`, `soDonViTrongDropdown=${d.soDonViDropdown}`);
    },
  },
  {
    id: 'PQ-03.4', uuTien: 'P1', loai: 'Security',
    ten: 'VIEWER_TINH và VIEWER_DON_VI như nhau, và đều chỉ đọc',
    can: ['QA-AT-viewer-tinh', 'QA-AT-viewer-dv'],
    async run(ctx) {
      // R-10 khách chốt 2026-08-10: hai vai trò NHƯ NHAU. Kỳ vọng đảo so với bản trước.
      const t = await ctx.dangNhap('QA-AT-viewer-tinh');
      const d = await ctx.dangNhap('QA-AT-viewer-dv');
      if (!t || !d) return BLOCKED('thiếu tài khoản viewer');
      const kq = {};
      for (const [nhan, c] of [['TINH', t], ['DON_VI', d]]) {
        const ds = await danhSach(c, 'Processing');
        if (!ds) return BLOCKED('không mở được màn hồ sơ');
        // Chỉ đọc: không được có nút tạo/import trên màn danh sách
        const r = await c.get('/admin/Petitions');
        const html = await r.text();
        kq[nhan] = { tong: ds.tong, coNutGhi: /Thêm thủ công|Import từ Excel/.test(plain(html)) };
      }
      const kyVong = 'R-10: hai vai trò cùng phạm vi; và cả hai chỉ đọc (không có nút Thêm/Import)';
      const bc = `TINH=${kq.TINH.tong} hồ sơ (nút ghi: ${kq.TINH.coNutGhi}) · DON_VI=${kq.DON_VI.tong} hồ sơ (nút ghi: ${kq.DON_VI.coNutGhi})`;
      const loi = [];
      if (kq.TINH.tong !== kq.DON_VI.tong) loi.push(`phạm vi khác nhau (${kq.TINH.tong} vs ${kq.DON_VI.tong})`);
      if (kq.TINH.coNutGhi || kq.DON_VI.coNutGhi) loi.push('viewer có nút ghi');
      if (loi.length) return FAIL(kyVong, loi.join(' | '), bc);
      // Cả hai cùng 0 thì "như nhau" là đúng về hình thức nhưng không chứng minh được gì —
      // không phân biệt nổi "cùng phạm vi" với "cả hai cùng hỏng". Theo luật 3: BLOCKED.
      if (!kq.TINH.tong && !kq.DON_VI.tong) {
        return BLOCKED(`cả hai đều thấy 0 hồ sơ — chưa chứng minh được cùng phạm vi (${bc}); cần gán viewer vào đơn vị CÓ hồ sơ`);
      }
      return PASS(kyVong, 'như nhau, cùng chỉ đọc', bc);
    },
  },
  {
    id: 'PQ-01.6', uuTien: 'P0', loai: 'Functional',
    ten: 'Sở/ngành được tạo hồ sơ thủ công và lập báo cáo',
    can: ['QA-AT-songanh'],
    async run(ctx) {
      // R-11 khách chốt 2026-08-10: Sở/ngành ĐƯỢC tạo hồ sơ và lập báo cáo.
      const c = await ctx.dangNhap('QA-AT-songanh');
      if (!c) return BLOCKED('không đăng nhập được');
      const ds = await c.get('/admin/Petitions');
      if (isDenied(ds)) return BLOCKED('không mở được màn hồ sơ');
      const tDs = plain(await ds.text());
      const coNutTao = /Thêm thủ công/.test(tDs);
      const coNutImport = /Import từ Excel/.test(tDs);
      const form = await c.get('/admin/Petitions/CreateManual');
      const vaoFormTao = !isDenied(form) && form.status !== 404;
      const bc = await c.get('/admin/Reports');
      const tBc = isDenied(bc) ? '' : plain(await bc.text());
      const coLapBaoCao = /Tự lập báo cáo/.test(tBc);

      const kyVong = 'R-11: Sở/ngành có nút "Thêm thủ công", vào được form tạo, và có tab "Tự lập báo cáo"';
      const thieu = [];
      if (!coNutTao) thieu.push('không có nút Thêm thủ công');
      if (!vaoFormTao) thieu.push('không vào được /admin/Petitions/CreateManual');
      if (!coLapBaoCao) thieu.push('không có tab Tự lập báo cáo');
      const bangChung = `nútTạo=${coNutTao} · nútImport=${coNutImport} · formTạo=${vaoFormTao} · tabLậpBC=${coLapBaoCao}`;
      return thieu.length ? FAIL(kyVong, thieu.join(' | '), bangChung) : PASS(kyVong, 'đủ cả ba', bangChung);
    },
  },

  // ─────────────────────────── INT-03 · Danh sách hồ sơ ───────────────────────────
  {
    id: 'INT-03.2', uuTien: 'P0', loai: 'Functional',
    ten: '"Chế độ xem" tách đúng hồ sơ đang giữ với hồ sơ đã chuyển đi',
    can: ['QA-AT-mttq-tinh'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-mttq-tinh');
      if (!c) return BLOCKED('không đăng nhập được');
      const p = await danhSach(c, 'Processing');
      const f = await danhSach(c, 'Following');
      if (!p || !f) return BLOCKED('không mở được màn hồ sơ');
      const giao = p.ids.filter((x) => f.ids.includes(x));
      const kyVong = 'Processing = đang giữ · Following = đã chuyển đi · hai tập không giao nhau';
      const bc = `Processing=${p.tong} · Following=${f.tong} · giao nhau=${giao.length}`;
      if (giao.length) return FAIL(kyVong, `${giao.length} hồ sơ nằm ở cả hai chế độ`, bc);
      if (f.tong === 0 && p.tong === 0) return BLOCKED(`đơn vị chưa có hồ sơ nào (${bc})`);
      return PASS(kyVong, 'hai tập tách bạch', bc);
    },
  },

  {
    id: 'INT-03.3', uuTien: 'P0', loai: 'Data',
    ten: '"Theo dõi" chỉ gom hồ sơ đơn vị ĐÃ TỪNG xử lý, không gom hồ sơ chưa tới lượt',
    can: ['QA-AT-ubnd-tinh'],
    async run(ctx) {
      // R-08 khách chốt 2026-08-10: "Theo dõi" = đã từng xử lý.
      const users = [
        ['QA-AT-ubnd-tinh', 'UBND tỉnh Cao Bằng'],
        ['QA-AT-mttq-tinh', 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng'],
      ];
      const sai = [];
      let daKiem = 0;
      for (const [u, tenDonVi] of users) {
        const c = await ctx.dangNhap(u);
        if (!c) continue;
        const f = await danhSach(c, 'Following');
        if (!f || !f.ids.length) continue;
        for (const id of f.ids.slice(0, 5)) {
          // Đọc lịch sử bằng quyền admin để thấy đủ mốc luân chuyển
          const r = await ctx.admin.get(`/admin/Petitions/Detail/${id}`);
          if (isDenied(r) || r.status === 404) continue;
          const t = plain(await r.text());
          const i = t.indexOf('Lịch sử chuyển hồ sơ');
          const ls = i >= 0 ? t.slice(i, i + 2500) : t;
          daKiem++;
          if (!ls.includes(tenDonVi)) sai.push(`${u}: hồ sơ ${id.slice(0, 8)} không có mốc nào của "${tenDonVi}"`);
        }
      }
      if (!daKiem) return BLOCKED('không đơn vị nào có hồ sơ ở chế độ Theo dõi để kiểm');
      const kyVong = 'R-08: mọi hồ sơ ở "Theo dõi" đều có mốc lịch sử của chính đơn vị đó';
      return sai.length
        ? FAIL(kyVong, `${sai.length}/${daKiem} hồ sơ ở "Theo dõi" mà đơn vị CHƯA TỪNG xử lý`, sai.slice(0, 3).join(' · '))
        : PASS(kyVong, `${daKiem} hồ sơ đều có mốc của đơn vị`, `đã kiểm ${daKiem} hồ sơ`);
    },
  },

  // ─────────────────────────── INT-05 · Cổng công khai ───────────────────────────
  {
    id: 'INT-05.2', uuTien: 'P0', loai: 'Data',
    ten: 'Tra cứu bằng mã LUÔN ra; hồ sơ chưa công khai KHÔNG lên trang công khai',
    canHoSo: true,
    async run(ctx) {
      const hs = ctx.hoSo[0];
      if (!hs || !hs.maTraCuu) return BLOCKED('chưa có hồ sơ test kèm mã tra cứu — chạy fixture-petitions.js');
      const anon = new Client('anon');
      const api = await anon.get(`/api/public/petitions/${encodeURIComponent(hs.maTraCuu)}`, { Accept: 'application/json' });
      const body = await api.text();
      const traCuuRa = api.status === 200 && body.includes(hs.maTraCuu);
      const pii = /"sender(FullName|Phone|Email|Address)"\s*:\s*"[^"]+"/i.test(body);
      const home = await anon.get('/');
      const tren = (await home.text()).includes(hs.maHoSo);

      const kyVong = 'Tra cứu bằng mã luôn ra · không lộ dữ liệu cá nhân · chưa công khai thì không lên trang công khai';
      const bc = `API ${api.status} · traCuuRa=${traCuuRa} · PII=${pii} · trênTrangCôngKhai=${tren} · cờ=${hs.congKhai ?? '?'}`;
      const loi = [];
      if (!traCuuRa) loi.push('tra cứu bằng mã KHÔNG ra');
      if (pii) loi.push('API lộ dữ liệu cá nhân');
      if (hs.congKhai === 'Không công khai' && tren) loi.push('chưa công khai nhưng vẫn lên trang công khai');
      return loi.length ? FAIL(kyVong, loi.join(' | '), bc) : PASS(kyVong, 'đúng cả ba', bc);
    },
  },

  // ─────────────────────────── PQ-06 · Ranh giới người xử lý ───────────────────────────
  {
    id: 'PQ-06.4', uuTien: 'P0', loai: 'Functional',
    ten: 'Đơn vị đã chuyển hồ sơ đi vẫn XEM được (chế độ Theo dõi)',
    can: ['QA-AT-mttq-tinh', 'QA-AT-ubnd-tinh'],
    async run(ctx) {
      const kq = [];
      for (const u of ['QA-AT-mttq-tinh', 'QA-AT-ubnd-tinh']) {
        const c = await ctx.dangNhap(u);
        if (!c) continue;
        const f = await danhSach(c, 'Following');
        kq.push({ u, tong: f ? f.tong : null });
      }
      if (!kq.length) return BLOCKED('không đăng nhập được tài khoản nào');
      const kyVong = 'R-01: đơn vị đã chuyển đi vẫn xem được hồ sơ ở chế độ Theo dõi (>0)';
      const bc = kq.map((k) => `${k.u}: Following=${k.tong}`).join(' · ');
      const rong = kq.filter((k) => !k.tong);
      return rong.length === kq.length
        ? BLOCKED(`mọi đơn vị đều Following=0 — chưa có hồ sơ đã chuyển đi để kiểm (${bc})`)
        : PASS(kyVong, 'xem được', bc);
    },
  },
  {
    id: 'PQ-06.7', uuTien: 'P0', loai: 'Security',
    ten: 'Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ',
    canHoSo: true,
    can: ['QA-AT-mttq-tinh'],
    async run(ctx) {
      const hs = ctx.hoSo.find((h) => h.level === 'tinh') || ctx.hoSo[0];
      if (!hs) return BLOCKED('chưa có hồ sơ test');
      const c = await ctx.dangNhap('QA-AT-mttq-tinh');
      if (!c) return BLOCKED('không đăng nhập được');
      const f = await danhSach(c, 'Following');
      if (!f || !f.ids.includes(hs.id)) return BLOCKED('hồ sơ test không nằm ở chế độ Theo dõi của tài khoản này');
      const r = await c.get(`/admin/Petitions/Detail/${hs.id}`);
      if (isDenied(r) || r.status === 404) return BLOCKED(`không mở được chi tiết (${r.status})`);
      const kn = khaNangGhi(await r.text());
      const co = Object.entries(kn).filter(([k, v]) => k !== 'chuyenBuoc' ? v : v.length);
      const kyVong = 'Đơn vị chỉ theo dõi: chỉ đọc, không có form ghi nào';
      const bc = co.length ? co.map(([k]) => k).join(', ') : '(không có form ghi)';
      return co.length ? FAIL(kyVong, `còn ${co.length} chức năng ghi: ${bc}`, bc) : PASS(kyVong, 'chỉ đọc', bc);
    },
  },
  {
    id: 'PQ-06.8', uuTien: 'P1', loai: 'Functional',
    ten: 'Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình',
    canHoSo: true,
    can: ['QA-AT-mttq-tinh'],
    async run(ctx) {
      // Chốt 2026-08-11: đơn vị đang giữ được cả 3 thao tác này (khác PQ-06.7 — chiều ngược lại,
      // đơn vị chỉ theo dõi thì KHÔNG được cái nào). Đây mới là kiểm bằng chứng có nút — theo luật 5
      // (thấy nút ≠ bấm được), case này KHÔNG thay thế việc bấm thật; chỉ xác nhận nút không bị ẩn sai.
      const hs = ctx.hoSo.find((h) => h.level === 'tinh') || ctx.hoSo[0];
      if (!hs) return BLOCKED('chưa có hồ sơ test');
      const c = await ctx.dangNhap('QA-AT-mttq-tinh');
      if (!c) return BLOCKED('không đăng nhập được');
      const p = await danhSach(c, 'Processing');
      if (!p || !p.ids.includes(hs.id)) return BLOCKED('hồ sơ test không nằm ở chế độ Đang xử lý của tài khoản này');
      const r = await c.get(`/admin/Petitions/Detail/${hs.id}`);
      if (isDenied(r) || r.status === 404) return BLOCKED(`không mở được chi tiết (${r.status})`);
      const kn = khaNangGhi(await r.text());
      const kyVong = 'Đơn vị đang giữ có nút Hủy tiếp nhận · Giao đơn vị phối hợp · Chuyển quy trình (chốt 2026-08-11)';
      const thieu = [];
      if (!kn.huy) thieu.push('Hủy tiếp nhận');
      if (!kn.giaoPhoiHop) thieu.push('Giao đơn vị phối hợp');
      if (!kn.chuyenQT) thieu.push('Chuyển quy trình');
      const bc = `huy=${kn.huy} · giaoPhoiHop=${kn.giaoPhoiHop} · chuyenQT=${kn.chuyenQT}`;
      return thieu.length ? FAIL(kyVong, `thiếu: ${thieu.join(', ')}`, bc) : PASS(kyVong, 'đủ cả ba', bc);
    },
  },
  {
    id: 'PQ-06.5', uuTien: 'P1', loai: 'Functional',
    ten: 'Không có đường tắt bỏ qua bước duyệt trong cấu hình quy trình',
    async run(ctx) {
      // Hai nguồn, vì mỗi nguồn chỉ thấy một phần:
      //  · Trang chi tiết hồ sơ: có data-action-code thật, NHƯNG chỉ của bước hồ sơ đang đứng.
      //  · Trang cấu hình quy trình: liệt kê chuyển bước dạng chữ "… → B4 — <tên bước>",
      //    NHƯNG mặc định chỉ hiện bước đang chọn (B1).
      // Không nguồn nào phủ hết mọi bước ⇒ khi không quan sát được chuyển bước nào thì
      // phải trả BLOCKED, KHÔNG được kết luận "không có đường tắt".
      const tat = [];
      let soChuyenBuocQuanSatDuoc = 0;

      for (const hs of ctx.hoSo) {
        const r = await ctx.admin.get(`/admin/Petitions/Detail/${hs.id}`);
        if (isDenied(r) || r.status === 404) continue;
        for (const m of (await r.text()).matchAll(/data-action-code="(B(\d+)_B(\d+))"/g)) {
          soChuyenBuocQuanSatDuoc++;
          if (+m[3] - +m[2] > 1) tat.push(`${hs.maHoSo}@${hs.giaiDoan}: ${m[1]}`);
        }
      }
      for (const qt of ['QT_XA', 'QT_TINH']) {
        const r = await ctx.admin.get(`/admin/WorkflowConfig/Edit/${qt}`);
        if (isDenied(r)) continue;
        const t = plain(await r.text());
        const buocDangMo = Number((t.match(/\bB(\d+)\b/) || [])[1] || 1);
        for (const m of t.matchAll(/→\s*B(\d+)\s*—/g)) {
          soChuyenBuocQuanSatDuoc++;
          if (+m[1] - buocDangMo > 1) tat.push(`${qt}: B${buocDangMo} → B${m[1]}`);
        }
      }

      const kyVong = 'Mọi chuyển bước đi đúng 1 bước (Bn → Bn+1); không có đường nhảy vượt bước duyệt';
      if (!soChuyenBuocQuanSatDuoc) {
        return BLOCKED('không quan sát được chuyển bước nào — hồ sơ test đang ở bước cuối và trang cấu hình chỉ hiện bước B1');
      }
      return tat.length
        ? FAIL(kyVong, `có ${[...new Set(tat)].length} đường tắt`, [...new Set(tat)].join(' · '))
        : BLOCKED(`quan sát được ${soChuyenBuocQuanSatDuoc} chuyển bước, chưa thấy đường tắt — nhưng CHƯA phủ hết mọi bước của cả hai quy trình nên không kết luận PASS`);
    },
  },
];
