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
// Đo CHỨC NĂNG GHI = có form/nút gửi được lên server hay không.
//
// Kiểm chứng bằng trình duyệt 2026-08-11 (tài khoản QA-AT-mttq-phuong-thuc-phan, hồ sơ đã
// chuyển đi): khi không còn `handler=SetVisibilityPublic` thì trên UI thật cũng KHÔNG còn
// toggle nào — chỗ đó chỉ còn dòng thông tin chỉ đọc `<div class="cv-detail-kv">` ghi
// "Công khai hồ sơ | Không công khai". Cả trang chỉ còn 1 nút "Xem thêm" (đang ẩn) của ô địa chỉ.
// Vì vậy vắng handler ⇒ vắng control, không phải "control có mà mình không thấy".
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

  // ─────────────────────────── PQ-03 · Phạm vi dữ liệu ───────────────────────────
  {
    id: 'PQ-03.1', uuTien: 'P0', loai: 'Security',
    ten: 'Cùng vai trò khác đơn vị → tập hồ sơ không giao nhau',
    can: ['QA-AT-mttq-phuong-thuc-phan', 'QA-AT-ubnd-phuong-thuc-phan'],
    async run(ctx) {
      // Cặp đối chứng phải CÙNG vai trò, KHÁC đơn vị, và ít nhất một bên đang thực sự giữ hồ sơ —
      // hai bên cùng 0 thì không chứng minh được gì (luật 2). Bản trước bám cứng
      // xa-a vs xa-b: cả hai địa bàn đều không có hồ sơ test nên case BLOCKED vĩnh viễn.
      // Hồ sơ test trôi bước theo thời gian nên đơn vị nào "đang giữ" cũng đổi — vì thế thử
      // lần lượt các cặp và dùng cặp đầu tiên có dữ liệu, thay vì cố định một cặp.
      const capUngVien = [
        ['QA-AT-mttq-phuong-thuc-phan', 'QA-AT-mttq-xa-a'],
        ['QA-AT-ubnd-phuong-thuc-phan', 'QA-AT-ubnd-xa-a'],
        ['QA-AT-hdnd-phuong-thuc-phan', 'QA-AT-hdnd-xa-a'],
        ['QA-AT-mttq-xa-a', 'QA-AT-mttq-xa-b'],
      ];
      const daThu = [];
      for (const [ua, ub] of capUngVien) {
        const a = await ctx.dangNhap(ua);
        const b = await ctx.dangNhap(ub);
        if (!a || !b) continue;
        const da = await danhSach(a, 'Processing');
        const db = await danhSach(b, 'Processing');
        if (!da || !db) continue;
        daThu.push(`${ua.replace('QA-AT-', '')}=${da.tong}/${ub.replace('QA-AT-', '')}=${db.tong}`);
        if (!da.tong && !db.tong) continue;                      // cặp này không có dữ liệu, thử cặp sau
        const chung = da.ids.filter((x) => db.ids.includes(x));
        const kyVong = 'Cùng vai trò, khác đơn vị → không thấy chung hồ sơ nào ở chế độ Đang xử lý';
        const bc = `${ua}=${da.tong} hồ sơ · ${ub}=${db.tong} hồ sơ`;
        return chung.length
          ? FAIL(kyVong, `${chung.length} hồ sơ trùng`, `${bc} · trùng: ${chung.slice(0, 3).join(', ')}`)
          : PASS(kyVong, `giao nhau 0 hồ sơ`, bc);
      }
      return BLOCKED(`không cặp đối chứng nào có bên nào giữ hồ sơ — đã thử: ${daThu.join(' · ') || 'không cặp nào đăng nhập được'}`);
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
    id: 'PQ-03.5', uuTien: 'P1', loai: 'Functional',
    ten: 'Sở/ngành THẤY được hồ sơ được giao cho mình (không phải màn trắng)',
    can: ['QA-AT-songanh', 'QA-AT-so-congthuong', 'QA-AT-so-giaoduc'],
    async run(ctx) {
      // Nghi vấn 2026-08-11: "tài khoản Sở/ngành không có hồ sơ kiến nghị". Cần phân biệt
      // MÀN TRẮNG DO LỖI với KHÔNG CÓ VIỆC ĐƯỢC GIAO — hai thứ nhìn giống hệt nhau trên UI.
      // Chỉ kết luận lỗi khi admin thấy hồ sơ đã giao cho Sở mà chính Sở lại không thấy.
      const so = ctx.taiKhoan.filter((a) => /^QA-AT-so/.test(a.user));
      if (!so.length) return BLOCKED('không có tài khoản Sở/ngành trong fixture');

      const dong = [];
      const loi = [];
      for (const a of so) {
        const c = await ctx.dangNhap(a.user);
        if (!c) continue;
        const r = await c.get('/admin/Petitions?AccessMode=Processing');
        if (isDenied(r) || r.status >= 400) { loi.push(`${a.user}: màn hồ sơ bị chặn (${r.status})`); continue; }
        const html = await r.text();
        const ids = [...new Set([...html.matchAll(/\/admin\/Petitions\/Detail\/([0-9a-f-]{36})/g)].map((m) => m[1]))];

        // Đối chứng bằng quyền admin: hồ sơ Sở nhìn thấy có thật sự liên quan tới đơn vị đó không
        let ghiChu = '0 hồ sơ';
        if (ids.length) {
          const d = await ctx.admin.get(`/admin/Petitions/Detail/${ids[0]}`);
          const t = plain(await d.text());
          const i = t.indexOf('Mã tra cứu');
          const b = i >= 0 ? t.slice(i, i + 1200) : t;
          const giu = (b.match(/Đơn vị đang giữ\s+(.{3,60}?)\s+Giai đoạn/) || [])[1] || '?';
          ghiChu = `${ids.length} hồ sơ, vd ${(t.match(/KN-\d{8}-[A-F0-9]+/) || ['?'])[0]} (đang giữ: ${giu})`;
        }
        dong.push(`${a.user.replace('QA-AT-', '')}=${ghiChu}`);
      }
      if (!dong.length) return BLOCKED('không đăng nhập được tài khoản Sở nào');

      const kyVong = 'Tài khoản Sở/ngành mở được màn hồ sơ và thấy hồ sơ được giao cho đơn vị mình';
      const bc = dong.join(' · ');
      if (loi.length) return FAIL(kyVong, loi.join(' · '), bc);
      // Tất cả cùng 0 → không phân biệt được "chưa được giao việc" với "lỗi phạm vi" (luật 2)
      if (dong.every((d) => d.endsWith('0 hồ sơ'))) {
        return BLOCKED(`mọi tài khoản Sở đều thấy 0 hồ sơ — chưa phân biệt được "chưa được giao" với lỗi phạm vi; giao phối hợp cho một Sở rồi chạy lại (${bc})`);
      }
      return PASS(kyVong, 'Sở thấy đúng hồ sơ liên quan tới đơn vị mình', bc);
    },
  },
  {
    id: 'PQ-01.6', uuTien: 'P0', loai: 'Security',
    ten: 'CHỈ MTTQ tạo được hồ sơ kiến nghị — HĐND/UBND/Sở-ngành bị chặn',
    can: ['QA-AT-mttq-tinh', 'QA-AT-songanh', 'QA-AT-hdnd-tinh', 'QA-AT-ubnd-tinh'],
    async run(ctx) {
      // R-11 SỬA 2026-08-11: đảo kỳ vọng. Bản trước ghi "Sở/ngành ĐƯỢC tạo hồ sơ";
      // khách chốt lại: CHỈ MTTQ được tạo hồ sơ kiến nghị. Quyền lập báo cáo tách riêng → PQ-01.7.
      const doTao = async (user) => {
        const c = await ctx.dangNhap(user);
        if (!c) return null;
        const ds = await c.get('/admin/Petitions');
        const coNut = isDenied(ds) ? false : /Thêm thủ công/.test(plain(await ds.text()));
        const form = await c.get('/admin/Petitions/CreateManual');
        return { coNut, vaoForm: !isDenied(form) && form.status !== 404 };
      };
      const mttq = await doTao('QA-AT-mttq-tinh');
      const khac = [];
      for (const u of ['QA-AT-songanh', 'QA-AT-hdnd-tinh', 'QA-AT-ubnd-tinh']) {
        const k = await doTao(u);
        if (k) khac.push({ u, ...k });
      }
      if (!mttq || !khac.length) return BLOCKED('thiếu tài khoản đối chứng');

      const kyVong = 'R-11: MTTQ tạo được hồ sơ; HĐND · UBND · Sở/ngành đều KHÔNG tạo được';
      const bc = `MTTQ: nút=${mttq.coNut} form=${mttq.vaoForm} · `
        + khac.map((k) => `${k.u.replace('QA-AT-', '')}: nút=${k.coNut} form=${k.vaoForm}`).join(' · ');
      const loi = [];
      if (!mttq.coNut || !mttq.vaoForm) loi.push('MTTQ KHÔNG tạo được hồ sơ (lẽ ra phải được)');
      const lot = khac.filter((k) => k.coNut || k.vaoForm);
      if (lot.length) loi.push(`${lot.map((k) => k.u).join(', ')} tạo được hồ sơ (lẽ ra bị chặn)`);
      return loi.length ? FAIL(kyVong, loi.join(' | '), bc) : PASS(kyVong, 'đúng — chỉ MTTQ tạo được', bc);
    },
  },
  {
    id: 'PQ-01.7', uuTien: 'P0', loai: 'Functional',
    ten: 'Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ)',
    can: ['QA-AT-songanh'],
    async run(ctx) {
      // R-11 chốt 2026-08-11: hai quyền TÁCH BẠCH — Sở/ngành không tạo hồ sơ nhưng vẫn lập
      // báo cáo. Bản trước gộp làm một nên kết luận sai cả cụm.
      const c = await ctx.dangNhap('QA-AT-songanh');
      if (!c) return BLOCKED('không đăng nhập được');
      const r = await c.get('/admin/Reports');
      const kyVong = 'R-11: Sở/ngành vào được màn Báo cáo và có tab "Tự lập báo cáo"';
      if (isDenied(r)) return FAIL(kyVong, 'bị chặn khỏi cả màn Báo cáo', `GET /admin/Reports → ${r.status}`);
      const t = plain(await r.text());
      const tabs = ['Báo cáo đến', 'Tự lập báo cáo', 'Báo cáo đi', 'Tra cứu báo cáo'].filter((x) => t.includes(x));
      return /Tự lập báo cáo/.test(t)
        ? PASS(kyVong, 'có tab Tự lập báo cáo', `tab thấy được: ${tabs.join(' · ')}`)
        : FAIL(kyVong, 'KHÔNG có tab "Tự lập báo cáo" — thiếu quyền 45 Lập/sinh báo cáo',
            `tab thấy được: ${tabs.join(' · ') || '(không tab nào)'}`);
    },
  },

  {
    id: 'PQ-06.9', uuTien: 'P0', loai: 'Security',
    ten: 'Đơn vị phối hợp chỉ cập nhật tiến độ + thêm file — KHÔNG công khai/hủy/chuyển QT',
    can: ['QA-AT-so-congthuong'],
    async run(ctx) {
      // R-02c (chốt 2026-08-11): đơn vị phối hợp làm đúng hai việc — cập nhật tiến độ và
      // thêm file đính kèm. Tuyệt đối KHÔNG công khai, KHÔNG hủy, KHÔNG chuyển quy trình.
      // Tiền điều kiện: hồ sơ test phải ĐANG có đơn vị phối hợp là đơn vị của tài khoản này.
      // Dựng bằng: MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --assign=QA-AT-so-congthuong
      if (!ctx.hoSo.length) return BLOCKED('chưa có hồ sơ test — chạy fixture-petitions.js');

      // Xác nhận hồ sơ THỰC SỰ đang giao phối hợp, đọc trong đúng khối, không tìm cả trang
      // (dropdown "Giao đơn vị phối hợp" chứa đủ 186 tên đơn vị → tìm cả trang là dương tính giả).
      // Quét mọi hồ sơ test chứ không bám cứng hồ sơ cấp tỉnh đầu danh sách.
      let hs = null; let khoi = '';
      for (const h of ctx.hoSo) {
        const ad = await ctx.admin.get(`/admin/Petitions/Detail/${h.id}`);
        if (isDenied(ad) || ad.status === 404) continue;
        const tAdmin = plain(await ad.text());
        const i = tAdmin.indexOf('Đơn vị phối hợp trong bước này');
        if (i < 0) continue;
        const seg = tAdmin.slice(i, i + 400);
        if (/Chưa giao đơn vị phối hợp/i.test(seg)) continue;
        hs = h; khoi = seg; break;
      }
      if (!hs) return BLOCKED(`không hồ sơ test nào đang giao đơn vị phối hợp (đã soi ${ctx.hoSo.length}) — chạy fixture-coordinator.js --assign=…`);

      const c = await ctx.dangNhap('QA-AT-so-congthuong');
      if (!c) return BLOCKED('không đăng nhập được tài khoản phối hợp');
      const r = await c.get(`/admin/Petitions/Detail/${hs.id}`);
      if (isDenied(r) || r.status === 404) {
        return FAIL('R-02c: đơn vị phối hợp mở được hồ sơ để cập nhật tiến độ',
          `không mở được (status ${r.status}) — được giao phối hợp mà không xem được hồ sơ`,
          `khối phối hợp: ${khoi.slice(0, 90)}`);
      }
      const kn = khaNangGhi(await r.text());

      const kyVong = 'R-02c: có tiến độ (+file); KHÔNG công khai hồ sơ · KHÔNG hủy · KHÔNG chuyển quy trình · KHÔNG chuyển bước';
      const cam = [
        ['công khai hồ sơ', kn.congKhaiHoSo], ['hủy tiếp nhận', kn.huy],
        ['chuyển quy trình', kn.chuyenQT], ['chuyển bước', kn.chuyenBuoc.length > 0],
      ].filter(([, co]) => co).map(([n]) => n);
      const bc = `tiến độ=${kn.tienDo} · công khai=${kn.congKhaiHoSo} · hủy=${kn.huy} · chuyểnQT=${kn.chuyenQT} · chuyểnBước=${kn.chuyenBuoc.join('/') || 'không'}`;

      if (cam.length) return FAIL(kyVong, `còn ${cam.length} chức năng bị cấm: ${cam.join(', ')}`, bc);
      if (!kn.tienDo) return FAIL(kyVong, 'KHÔNG có chức năng tiếp nhận/cập nhật tiến độ (lẽ ra phải có)', bc);
      return PASS(kyVong, 'đúng ranh giới — chỉ tiến độ, không quyền cấm nào', bc);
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
      // Tiêu chí đúng là "KHÔNG phải đơn vị đang giữ hồ sơ" — KHÔNG phải "có mặt trong danh
      // sách Theo dõi trang 1". Bản trước đòi hồ sơ nằm trong Following list nên BLOCKED oan
      // mỗi khi danh sách phân trang hoặc hồ sơ trôi bước. Nay: mở được chi tiết + không phải
      // đơn vị đang giữ ⇒ đủ điều kiện kiểm.
      const hs = ctx.hoSo.find((h) => h.level === 'tinh') || ctx.hoSo[0];
      if (!hs) return BLOCKED('chưa có hồ sơ test');

      const ad = await ctx.admin.get(`/admin/Petitions/Detail/${hs.id}`);
      if (isDenied(ad) || ad.status === 404) return BLOCKED('admin không mở được hồ sơ test');
      const tAd = plain(await ad.text());
      const iAd = tAd.indexOf('Mã tra cứu');
      const donViGiu = ((iAd >= 0 ? tAd.slice(iAd, iAd + 1200) : tAd)
        .match(/Đơn vị đang giữ\s+(.{3,70}?)\s+Giai đoạn/) || [])[1] || null;

      // Đơn vị PHỐI HỢP không phải "chỉ theo dõi": theo R-02c nó ĐƯỢC cập nhật tiến độ và thêm
      // file. Không loại nó ra thì case này báo FAIL oan ngay khi hồ sơ có giao phối hợp — đã
      // xảy ra thật ngày 2026-08-11. Ranh giới của phối hợp do PQ-06.9 kiểm riêng.
      const iPh = tAd.indexOf('Đơn vị phối hợp trong bước này');
      const khoiPh = iPh >= 0 ? tAd.slice(iPh, iPh + 400) : '';
      const coPhoiHop = khoiPh && !/Chưa giao đơn vị phối hợp/i.test(khoiPh);
      const boQuaPh = [];

      const ketQua = [];
      for (const a of ctx.taiKhoan) {
        if (/ADMIN_SUPER/.test(a.role || '')) continue;          // super admin thao tác mọi hồ sơ (R-06)
        if (donViGiu && a.unit && a.unit.includes(donViGiu)) continue; // bỏ chính đơn vị đang giữ
        if (coPhoiHop && a.unit && khoiPh.includes(a.unit)) { boQuaPh.push(a.user); continue; }
        const c = await ctx.dangNhap(a.user);
        if (!c) continue;
        const r = await c.get(`/admin/Petitions/Detail/${hs.id}`);
        if (isDenied(r) || r.status === 404) continue;            // ngoài phạm vi — không thuộc case này
        const kn = khaNangGhi(await r.text());
        const co = Object.entries(kn).filter(([k, v]) => (k === 'chuyenBuoc' ? v.length : v)).map(([k]) => k);
        ketQua.push({ u: a.user, co });
      }
      if (!ketQua.length) {
        return BLOCKED(`không tài khoản nào (ngoài đơn vị đang giữ "${donViGiu}") mở được hồ sơ test — chưa có đối tượng để kiểm`);
      }
      const kyVong = 'Đơn vị KHÔNG đang giữ hồ sơ: chỉ đọc, không còn form ghi nào';
      const loi = ketQua.filter((k) => k.co.length);
      const bc = `hồ sơ ${hs.maHoSo} do "${donViGiu}" giữ · kiểm ${ketQua.length} tài khoản khác: `
        + ketQua.map((k) => `${k.u.replace('QA-AT-', '')}=${k.co.join('/') || 'chỉ đọc'}`).join(' · ')
        + (boQuaPh.length ? ` · (bỏ qua đơn vị phối hợp: ${boQuaPh.map((u) => u.replace('QA-AT-', '')).join(', ')} — thuộc PQ-06.9)` : '');
      return loi.length
        ? FAIL(kyVong, `${loi.length}/${ketQua.length} tài khoản còn chức năng ghi`, bc)
        : PASS(kyVong, `${ketQua.length} tài khoản đều chỉ đọc`, bc);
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
      if (!ctx.hoSo.length) return BLOCKED('chưa có hồ sơ test');
      const c = await ctx.dangNhap('QA-AT-mttq-tinh');
      if (!c) return BLOCKED('không đăng nhập được');
      const p = await danhSach(c, 'Processing');
      if (!p) return BLOCKED('không mở được màn hồ sơ');
      // Quét MỌI hồ sơ test tìm cái tài khoản này đang giữ, thay vì bám cứng hồ sơ cấp tỉnh
      // đầu danh sách: hồ sơ đó có thể đã đi qua bước của MTTQ tỉnh, và khi đó case BLOCKED
      // mãi dù fixture hợp lệ vẫn tồn tại ở chỗ khác.
      const hs = ctx.hoSo.find((h) => p.ids.includes(h.id));
      if (!hs) return BLOCKED(`không hồ sơ test nào đang ở chế độ Đang xử lý của QA-AT-mttq-tinh (đã soi ${ctx.hoSo.length} hồ sơ)`);

      // Hồ sơ chưa được TIẾP NHẬN (trạng thái "Mới tiếp nhận") thì Hủy tiếp nhận / Chuyển quy
      // trình chưa áp dụng — vắng nút là ĐÚNG, không phải lỗi. Chấm FAIL ở đây là dương tính
      // giả (đã xảy ra 2026-08-11). Luật 2: không quan sát được thì BLOCKED.
      const ad = await ctx.admin.get(`/admin/Petitions/Detail/${hs.id}`);
      const tAd = plain(await ad.text());
      const iAd = tAd.indexOf('Mã tra cứu');
      const trangThai = ((iAd >= 0 ? tAd.slice(iAd, iAd + 1200) : tAd)
        .match(/Trạng thái\s+(.{3,30}?)\s+(Hạn|Lĩnh)/) || [])[1] || '?';
      if (/Mới tiếp nhận/i.test(trangThai)) {
        return BLOCKED(`hồ sơ ${hs.maHoSo} đang ở "${trangThai}" — chưa tiếp nhận thì chưa có Hủy/Chuyển quy trình;`
          + ' cần fixture đã bấm Tiếp nhận (StartAssignment)');
      }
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
    id: 'PQ-06.10', uuTien: 'P0', loai: 'Security',
    ten: 'Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có',
    canHoSo: true,
    can: ['QA-AT-admin-super'],
    async run(ctx) {
      // Luật do khách chốt 2026-08-11:
      //   A. Đơn vị KHÔNG trực tiếp giữ và xử lý hồ sơ  → KHÔNG có toggle công khai
      //   B. Đơn vị ĐANG GIỮ → LUÔN có toggle, bật/tắt được ở cả hai trạng thái công khai và
      //      không công khai. Điều kiện duy nhất là đang giữ hồ sơ, không phụ thuộc bước.
      //   C. Super admin → LUÔN có toggle, "dù hồ sơ ở trạng thái nào thuộc đơn vị nào"
      if (!ctx.hoSo.length) return BLOCKED('chưa có hồ sơ test');

      const viPhamA = []; const viPhamB = []; const viPhamC = [];
      let daDo = 0;
      for (const h of ctx.hoSo) {
        const ad = await ctx.admin.get(`/admin/Petitions/Detail/${h.id}`);
        if (isDenied(ad) || ad.status === 404) continue;
        const t = plain(await ad.text());
        const i = t.indexOf('Mã tra cứu');
        const b = i >= 0 ? t.slice(i, i + 1200) : t;
        const giu = (b.match(/Đơn vị đang giữ\s+(.{3,60}?)\s+(Giai đoạn|Trạng thái)/) || [])[1];
        const trangThai = (b.match(/Trạng thái\s+(.{3,30}?)\s+(Hạn|Lĩnh)/) || [])[1] || '?';

        for (const a of ctx.taiKhoan) {
          const c = await ctx.dangNhap(a.user);
          if (!c) continue;
          const r = await c.get(`/admin/Petitions/Detail/${h.id}`);
          if (isDenied(r) || r.status === 404) continue;
          daDo++;
          const co = (await r.text()).includes('VisibilityPublicToggle');
          const laSuper = /ADMIN_SUPER/.test(a.role || '');
          // "Đang giữ" = đúng đơn vị VÀ là vai trò xử lý. Vai trò VIEWER tuy gán cùng đơn vị
          // nhưng chỉ để xem — tính nó là "đang giữ" sẽ ra dương tính giả.
          const laGiu = !!(giu && a.unit && a.unit.includes(giu)) && !/VIEWER/.test(a.role || '') && !laSuper;

          if (laSuper && !co) viPhamC.push(`${h.maHoSo}[${trangThai}]`);
          else if (!laGiu && !laSuper && co) viPhamA.push(`${h.maHoSo}: ${a.user}`);
          else if (laGiu && !co) viPhamB.push(`${h.maHoSo}[${trangThai}] ${a.user.replace('QA-AT-', '')}`);
        }
      }
      if (!daDo) return BLOCKED('không mở được hồ sơ test bằng tài khoản nào');

      const kyVong = 'A: đơn vị không giữ KHÔNG có toggle · B: đơn vị đang giữ LUÔN có · C: super admin LUÔN có';
      const bc = `đã đo ${daDo} lượt (tài khoản × hồ sơ)`;
      const loi = [];
      if (viPhamA.length) loi.push(`A: ${viPhamA.length} lượt đơn vị KHÔNG giữ vẫn có toggle (${viPhamA.join(', ')})`);
      if (viPhamB.length) loi.push(`B: ${viPhamB.length} lượt đơn vị ĐANG GIỮ lại thiếu toggle (${viPhamB.join(', ')})`);
      if (viPhamC.length) loi.push(`C: super admin thiếu toggle trên ${viPhamC.length} hồ sơ (${viPhamC.join(', ')})`);
      return loi.length
        ? FAIL(kyVong, loi.join(' · '), bc)
        : PASS(kyVong, 'đúng cả ba luật A, B, C', bc);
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
