'use strict';
// PQ-05 · Quản trị vai trò, menu, màn hình
//
// Mô tả bằng lời của từng case: ../../testcase/testcase.md (cùng ID).
// Ba kết luận được phép và luật chấm: ../lib/ket-luan.js.

const { Client, decodeEntities, isDenied } = require('../../../lib/client');
const { plain } = require('../lib/dom');
const { PASS, FAIL, BLOCKED } = require('../../../lib/ket-luan');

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
    ten: 'Trang Cài đặt hệ thống chỉ super admin — quét TOÀN BỘ tài khoản',
    can: ['*'],
    async run(ctx) {
      // Lỗi gốc là "mở cho MỌI tài khoản" nên phép kiểm cũng phải quét mọi tài khoản.
      // Bản trước chỉ thử QA-AT-norole — chặn được một tài khoản không chứng minh
      // chặn được cả nhóm vai trò nghiệp vụ.
      // Kiểm HAI lớp, không chỉ một: (a) vào được trang không, (b) MENU có hiện mục đó không.
      // Chặn được trang mà menu vẫn hiện thì người dùng vẫn bấm vào rồi ăn "Từ chối truy cập" —
      // vẫn là lỗi, và phép đo chỉ nhìn status code sẽ bỏ sót.
      const lot = [];
      const lotMenu = [];
      let daKiem = 0;
      for (const a of ctx.taiKhoan) {
        if (/ADMIN_SUPER/.test(a.role || '')) continue;
        const c = await ctx.dangNhap(a.user);
        if (!c) continue;
        daKiem++;

        const home = await c.get('/admin/Home');
        if (!isDenied(home) && home.status < 400) {
          const html = await home.text();
          const menu = [...html.matchAll(/<a[^>]*class="[^"]*lpx-menu-item-link[^"]*"[^>]*href="([^"]*)"/g)].map((m) => m[1]);
          // Chỉ tính link tới trang cài đặt hệ thống. "Cài đặt chung" của theme LeptonX
          // (Giao diện / Sáng / Chiều rộng bố cục) có href rỗng — không phải mục này.
          if (menu.some((h) => /SettingManagement/i.test(h))) lotMenu.push(a.user);
        }

        const r = await c.get('/admin/SettingManagement');
        if (!isDenied(r) && r.status !== 404) {
          const tabs = [...new Set([...(await r.text()).matchAll(/nav-link[^>]*>([^<]{2,40})</g)]
            .map((m) => decodeEntities(m[1]).trim()))];
          lot.push(`${a.user} (tab: ${tabs.join(' | ') || 'không rõ'})`);
        }
      }
      if (!daKiem) return BLOCKED('không đăng nhập được tài khoản nào để kiểm');
      const kyVong = 'Ngoài ADMIN_SUPER: không tài khoản nào VÀO ĐƯỢC /admin/SettingManagement, và menu cũng KHÔNG hiện mục đó';
      if (lot.length) return FAIL(kyVong, `${lot.length}/${daKiem} tài khoản vào được trang`, lot.slice(0, 4).join(' · '));
      if (lotMenu.length) return FAIL(kyVong, `trang đã chặn nhưng ${lotMenu.length}/${daKiem} tài khoản VẪN THẤY mục trên menu`, lotMenu.slice(0, 6).join(', '));
      return PASS(kyVong, `${daKiem} tài khoản: trang chặn + menu không hiện`, `đã quét ${daKiem} tài khoản không phải super admin, kiểm cả 2 lớp (trang + menu)`);
    },
  },

  {
    id: 'PQ-05.9', uuTien: 'P0', loai: 'Security',
    ten: 'CHỈ super admin quản lý được người dùng — quét TOÀN BỘ tài khoản',
    can: ['*'],
    async run(ctx) {
      // R-07: chỉ super admin được tạo tài khoản.
      // Quét MỌI tài khoản thay vì nhắm đích cứng vào ADMIN_HDND/ADMIN_UBND — hai vai trò đó
      // đã bị xoá khỏi hệ thống 2026-08-11, case nhắm cứng vào chúng sẽ thành vô nghĩa
      // (không đăng nhập được ⇒ BLOCKED mãi, hoặc tệ hơn: PASS giả vì "không ai vào được").
      const trang = ['/admin/Identity/Users', '/admin/Identity/Roles'];
      const lot = [];
      let daKiem = 0;
      for (const a of ctx.taiKhoan) {
        if (/ADMIN_SUPER/.test(a.role || '')) continue;
        const c = await ctx.dangNhap(a.user);
        if (!c) continue;
        daKiem++;
        for (const u of trang) {
          const r = await c.get(u);
          if (!isDenied(r) && r.status !== 404) { lot.push(`${a.user} → ${u}`); break; }
        }
      }
      if (!daKiem) return BLOCKED('không đăng nhập được tài khoản nào để kiểm');
      const kyVong = 'R-07: không tài khoản nào ngoài ADMIN_SUPER vào được màn Người dùng / Vai trò';
      return lot.length
        ? FAIL(kyVong, `${lot.length}/${daKiem} tài khoản vào được`, lot.slice(0, 5).join(' · '))
        : PASS(kyVong, `${daKiem} tài khoản đều bị chặn`, `đã quét ${daKiem} tài khoản không phải super admin`);
    },
  },


  {
    id: 'PQ-05.11', uuTien: 'P0', loai: 'Functional',
    ten: 'Mọi vai trò nghiệp vụ thấy CÙNG một bộ màn hình (không phân biệt cấp)',
    can: ['*'],
    async run(ctx) {
      // R-12 khách chốt 2026-08-10: màn hình không phân biệt cấp, chỉ phân biệt admin / nghiệp vụ.
      // "Tạo thủ công" CỐ Ý không nằm trong danh sách: theo R-11 (sửa 2026-08-11) chỉ MTTQ được
      // tạo hồ sơ, nên màn đó khác nhau giữa các vai trò nghiệp vụ là ĐÚNG. Case riêng: PQ-01.6.
      const man = [
        ['Tổng quan', '/admin/Home'], ['Hồ sơ kiến nghị', '/admin/Petitions'],
        ['Báo cáo', '/admin/Reports'],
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

        // Menu nhận diện qua class `lpx-menu-item-link` của từng mục — KHÔNG cố khớp khối
        // <div id="lpx-sidebar"> bằng regex: div lồng nhau, regex non-greedy dừng ở </div>
        // đầu tiên nên bắt được gần như rỗng → case trả BLOCKED oan suốt mấy lượt chạy.
        const menu = [...new Set([...html.matchAll(
          /class="[^"]*lpx-menu-item-link[^"]*"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*class="[^"]*lpx-menu-item-link[^"]*"/g,
        )].map((m) => m[1] || m[2]).filter((h) => h && h.startsWith('/admin/')))];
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
];
