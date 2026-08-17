'use strict';
// PQ-01 · Đối chiếu ma trận quyền thật với quy tắc khách chốt
//
// Mô tả bằng lời của từng case: ../../testcase/testcase.md (cùng ID).
// Ba kết luận được phép và luật chấm: ../lib/ket-luan.js.

const { isDenied } = require('../../../lib/client');
const { plain } = require('../lib/dom');
const { PASS, FAIL, BLOCKED } = require('../../../lib/ket-luan');

module.exports = [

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
];
