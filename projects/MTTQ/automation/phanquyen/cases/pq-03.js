'use strict';
// PQ-03 · Phạm vi dữ liệu theo đơn vị
//
// Mô tả bằng lời của từng case: ../../testcase/testcase.md (cùng ID).
// Ba kết luận được phép và luật chấm: ../lib/ket-luan.js.

const { plain, danhSach } = require('../lib/dom');
const { PASS, FAIL, BLOCKED } = require('../../../lib/ket-luan');

module.exports = [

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
        // Trần cao: đây là case chứng minh HAI PHẠM VI RỜI NHAU, mà kết luận đó chỉ đứng vững
        // khi đối chiếu ĐỦ cả hai tập. Tài khoản Phường Thục Phán đang thấy ~2.700 hồ sơ nên
        // trần mặc định 300 chỉ cho ra một mẫu, và mẫu thì không kết luận được (luật 4).
        const da = await danhSach(a, 'Processing', 5000);
        const db = await danhSach(b, 'Processing', 5000);
        if (!da || !db) continue;
        daThu.push(`${ua.replace('QA-AT-', '')}=${da.tong}/${ub.replace('QA-AT-', '')}=${db.tong}`);
        if (!da.tong && !db.tong) continue;                      // cặp này không có dữ liệu, thử cặp sau
        const chung = da.ids.filter((x) => db.ids.includes(x));
        const kyVong = 'Cùng vai trò, khác đơn vị → không thấy chung hồ sơ nào ở chế độ Đang xử lý';
        // Nói rõ phép đo phủ được bao nhiêu: bên nào vượt trần phân trang thì `ids` chỉ là MẪU.
        // Tìm thấy hồ sơ trùng ⇒ chứng minh được sai; không tìm thấy trên mẫu ⇒ CHƯA chứng minh
        // được hai phạm vi rời nhau, nên không được ghi PASS (luật 3: đo mơ hồ thì BLOCKED).
        const du = da.duIds && db.duIds;
        const bc = `${ua}=${da.tong} hồ sơ · ${ub}=${db.tong} hồ sơ`
          + ` · đối chiếu ${da.ids.length}×${db.ids.length} ID${du ? ' (toàn bộ)' : ' (MẪU, chưa phủ hết)'}`;
        if (chung.length) return FAIL(kyVong, `${chung.length} hồ sơ trùng`, `${bc} · trùng: ${chung.slice(0, 3).join(', ')}`);
        return du
          ? PASS(kyVong, 'giao nhau 0 hồ sơ', bc)
          : BLOCKED(`giao nhau 0 hồ sơ trên mẫu, nhưng mẫu chưa phủ hết phạm vi — chưa kết luận được (${bc})`);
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
        // Phải qua danhSach(): màn danh sách render bằng JS nên đếm link Detail trong HTML
        // server luôn ra 0, kể cả khi Sở thật sự được giao hồ sơ. Xem ghi chú ../lib/dom.js.
        const ds = await danhSach(c, 'Processing');
        if (!ds) { loi.push(`${a.user}: màn hồ sơ bị chặn`); continue; }
        const ids = ds.ids;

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
];
