'use strict';
// ĐÂY LÀ CODE (tầng 2) — không phải kịch bản. Mỗi ID dưới đây (vd `INT-03.2`) là bản DỊCH SANG CODE
// của đúng case cùng ID trong tầng 1 (văn bản, người đọc): ../../hoso/testcase/testcase.md (INT) và ../../baocao/testcase/testcase.md (RPT)
// KHÔNG PHẢI mọi case ở file đó đều có mặt ở đây — thiếu thì phải test tay theo file gốc.
// Xem sơ đồ đầy đủ: ../../README.md §"Hai tầng".
//
// ★ Nhóm PQ (phân quyền) KHÔNG còn ở đây. Bộ của nó — case, script chạy, fixture, kết quả —
//   đã gom về ../../phanquyen/ (xem ../../phanquyen/README.md). File này chỉ còn INT/RPT.
//
// Ba kết luận được phép + luật chấm: lib/ket-luan.js. Helper đọc HTML: lib/dom.js.
//
// ★ lib/ ở đây là BẢN SAO của ../../phanquyen/script/lib/ — hệ quả của việc tách hai bộ script.
//   Sửa một bên thì phải chép sang bên kia, nếu không hai bản sẽ trôi khỏi nhau (đã xảy ra một
//   lần với khaNangGhi, xem chú thích đầu lib/dom.js).

const { Client, isDenied } = require('../../lib/client');
const { plain, danhSach } = require('./lib/dom');
const { PASS, FAIL, BLOCKED } = require('../../lib/ket-luan');

// Nhóm TQ (đúng đắn số liệu màn Tổng quan `/admin/Home`) để ở file riêng vì nó có tầng đo riêng
// (`lib/tong-quan.js`) và quét TOÀN BỘ tài khoản — trộn vào đây thì file này phình và khó review.
const TQ = require('./cases-tq');

module.exports = [
  ...TQ,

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

];
