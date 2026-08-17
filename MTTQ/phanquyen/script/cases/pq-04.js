'use strict';
// PQ-04 · Tổ hợp nhiều vai trò / nhiều đơn vị
//
// Mô tả bằng lời của từng case: ../../testcase/testcase.md (cùng ID).
// Ba kết luận được phép và luật chấm: ../lib/ket-luan.js.

const { isDenied } = require('../../../lib/client');
const { PASS, FAIL, BLOCKED } = require('../../../lib/ket-luan');

module.exports = [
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
];
