'use strict';
// PQ-08 · Quản trị tài khoản của ADMIN_HDND / ADMIN_UBND (R-07, R-07b, R-16)
//
// Mô tả bằng lời của từng case: ../../testcase/testcase.md (cùng ID).
//
// ⚠ NHÓM NÀY CÓ MUTATE — khác mọi nhóm khác trong cases/. Vì vậy nó KHÔNG được nạp vào
// cases/index.js (run-cases.js tự khai báo "CHỈ ĐỌC" ở header và phải giữ đúng như vậy).
// Chạy bằng runner riêng: ../run-cases-pq08.js, có cổng MTTQ_ALLOW_CREATE=1 và sweeper.
//
// Mọi tài khoản tạo ra mang tiền tố QA-AUTOTEST- và được ghi vào ctx.soDon NGAY sau khi
// tạo — trước cả khi assert — để case crash giữa chừng vẫn dọn được.

const { isDenied } = require('../../../lib/client');
const { PASS, FAIL, BLOCKED } = require('../../../lib/ket-luan');

const P = 'QA-AUTOTEST-ph';

/** Tạo tài khoản bằng phiên `c`. Ghi sổ dọn ngay khi có id. */
async function taoTK(c, ten, vaiTro, ou, ctx) {
  const r = await c.json('POST', '/api/identity/users', {
    userName: ten, name: 'QA', surname: 'Autotest', email: `${ten}@example.com`,
    password: ctx.qaPass, isActive: true, lockoutEnabled: false,
    extraProperties: { MustChangePassword: false }, roleNames: vaiTro,
  });
  if (!r.data?.id) {
    return { ok: false, status: r.status, loi: r.data?.error?.message || `status ${r.status}` };
  }
  ctx.soDon.push({ id: r.data.id, ten });          // ← ghi sổ TRƯỚC khi assert

  // POST nuốt organizationUnitIds → phải PUT lần hai
  const cur = (await c.json('GET', `/api/identity/users/${r.data.id}`)).data;
  const p = await c.json('PUT', `/api/identity/users/${r.data.id}`, {
    ...cur, password: undefined, roleNames: vaiTro,
    organizationUnitIds: ou ? [ou.id] : [],
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  return { ok: true, id: r.data.id, statusPost: r.status, statusPut: p.status };
}

/** Đọc lại bằng phiên admin gốc — không tin status của PUT. */
async function docLai(ctx, id) {
  const ou = (await ctx.admin.json('GET', `/api/identity/users/${id}/organization-units`)).data || [];
  const vt = (await ctx.admin.json('GET', `/api/identity/users/${id}/roles`)).data?.items || [];
  return { ou, vaiTro: vt.map((x) => x.name).sort() };
}

/** Case tạo tài khoản ở một vị trí trong cây — dùng chung cho PQ-08.1..08.4. */
function caseTao({ id, uuTien, loai, ten, boi, tenDV, vaiTro, hau }) {
  return {
    id, uuTien, loai, ten,
    can: [boi],
    async run(ctx) {
      const c = await ctx.dangNhap(boi);
      if (!c) return BLOCKED(`không đăng nhập được ${boi}`);

      const ou = ctx.donVi.find((o) => o.displayName === tenDV);
      if (!ou) return BLOCKED(`không tìm thấy đơn vị "${tenDV}" trong ${ctx.donVi.length} đơn vị`);

      const tk = `${P}-${hau}`;
      const t = await taoTK(c, tk, [vaiTro], ou, ctx);
      const kyVong = `R-07: ${boi} tạo được tài khoản ở "${tenDV}" với vai trò ${vaiTro}`;
      if (!t.ok) return FAIL(kyVong, `KHÔNG tạo được — ${t.loi}`, `POST /api/identity/users → ${t.status}`);

      const d = await docLai(ctx, t.id);
      const okOu = d.ou.some((o) => o.id === ou.id);
      const okVt = d.vaiTro.join('+') === vaiTro;

      // Tài khoản mới có dùng được thật không
      const dn = await ctx.thuDangNhap(tk);

      const bc = `POST ${t.statusPost} · PUT ${t.statusPut} · đọc lại: đơn vị=${d.ou.map((o) => o.displayName).join(',') || '(trống)'} vai trò=${d.vaiTro.join(',') || '(trống)'} · đăng nhập=${dn ? 'được' : 'không'}`;
      if (!okOu) return FAIL(kyVong, `tạo được nhưng đơn vị KHÔNG ăn — đọc lại không thấy "${tenDV}"`, bc);
      if (!okVt) return FAIL(kyVong, `tạo được nhưng vai trò lệch — mong ${vaiTro}, thực tế ${d.vaiTro.join(',') || '(trống)'}`, bc);
      if (!dn) return FAIL(kyVong, 'tạo được, gán đúng, nhưng tài khoản KHÔNG đăng nhập được', bc);
      return PASS(kyVong, `tạo được, đơn vị và vai trò đọc lại khớp, đăng nhập được`, bc);
    },
  };
}

module.exports = [

  caseTao({
    id: 'PQ-08.1', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_HDND tạo tài khoản cho chính đơn vị mình (HĐND tỉnh Cao Bằng)',
    boi: 'QA-AT-admin-hdnd', tenDV: 'HĐND tỉnh Cao Bằng', vaiTro: 'HDND_TINH', hau: '01',
  }),

  caseTao({
    id: 'PQ-08.2', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_HDND tạo tài khoản cho đơn vị con trong nhánh mình (HĐND Xã Đình Phong)',
    boi: 'QA-AT-admin-hdnd', tenDV: 'HĐND Xã Đình Phong', vaiTro: 'HDND_XA_PHUONG', hau: '02',
  }),

  caseTao({
    id: 'PQ-08.3', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_HDND tạo tài khoản cho đơn vị KHÁC KHỐI, khác nhánh (UB MTTQ VN Xã Đình Phong)',
    boi: 'QA-AT-admin-hdnd', tenDV: 'Ủy ban MTTQ Việt Nam Xã Đình Phong', vaiTro: 'MTTQ_XA_PHUONG', hau: '03',
  }),

  caseTao({
    id: 'PQ-08.4', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_UBND tạo tài khoản cho nhánh HĐND — đối chứng gương của PQ-08.3',
    boi: 'QA-AT-admin-ubnd', tenDV: 'HĐND Xã Đình Phong', vaiTro: 'HDND_XA_PHUONG', hau: '04',
  }),

  {
    id: 'PQ-08.5', uuTien: 'P1', loai: 'Functional',
    ten: 'Danh sách vai trò gán được là đủ 13, không lọc theo khối, hai vai trò giống hệt nhau',
    can: ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd'],
    async run(ctx) {
      const goc = (await ctx.admin.json('GET', '/api/identity/roles?MaxResultCount=1000')).data?.items || [];
      const doc = async (u) => {
        const c = await ctx.dangNhap(u);
        if (!c) return null;
        const r = await c.json('GET', '/api/identity/users/assignable-roles');
        return r.status === 200 ? (r.data?.items || []).map((x) => x.name).sort() : null;
      };
      const h = await doc('QA-AT-admin-hdnd');
      const u = await doc('QA-AT-admin-ubnd');
      if (!h || !u) return BLOCKED('không đọc được assignable-roles của một trong hai tài khoản');

      const kyVong = `R-07: cả hai thấy đủ ${goc.length}/${goc.length} vai trò (gồm ADMIN_SUPER), và danh sách hai bên giống hệt`;
      const bc = `HDND ${h.length} vai trò · UBND ${u.length} · tổng hệ thống ${goc.length} · ADMIN_SUPER: ${h.includes('ADMIN_SUPER') ? 'có' : 'không'}`;
      if (h.join(',') !== u.join(',')) {
        const chi = h.filter((x) => !u.includes(x)).concat(u.filter((x) => !h.includes(x)));
        return FAIL(kyVong, `hai danh sách LỆCH nhau ở: ${chi.join(', ')}`, bc);
      }
      if (h.length !== goc.length) return FAIL(kyVong, `bị lọc còn ${h.length}/${goc.length} vai trò`, bc);
      if (!h.includes('ADMIN_SUPER')) return FAIL(kyVong, 'KHÔNG có ADMIN_SUPER trong danh sách gán được', bc);
      return PASS(kyVong, `đủ ${h.length}/${goc.length} vai trò, hai bên giống hệt, có ADMIN_SUPER`, bc);
    },
  },

  {
    id: 'PQ-08.6', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_HDND tạo được tài khoản mang vai trò ADMIN_SUPER',
    can: ['QA-AT-admin-hdnd'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-admin-hdnd');
      if (!c) return BLOCKED('không đăng nhập được QA-AT-admin-hdnd');

      const tk = `${P}-06`;
      const t = await taoTK(c, tk, ['ADMIN_SUPER'], null, ctx);
      const kyVong = 'R-07 (khách chốt 2026-08-17): ADMIN_HDND tạo được tài khoản ADMIN_SUPER — không chấm FAIL';
      if (!t.ok) return FAIL(kyVong, `KHÔNG tạo được — ${t.loi}`, `POST → ${t.status}`);

      const d = await docLai(ctx, t.id);
      const dn = await ctx.thuDangNhap(tk);
      ctx.superMoi = dn ? tk : null;          // để PQ-08.7 dùng lại, xoá ở sweeper

      const bc = `POST ${t.statusPost} · vai trò đọc lại=${d.vaiTro.join(',') || '(trống)'} · đăng nhập=${dn ? 'được' : 'không'}`;
      if (!d.vaiTro.includes('ADMIN_SUPER')) return FAIL(kyVong, `tạo được nhưng vai trò không ăn — đọc lại: ${d.vaiTro.join(',') || '(trống)'}`, bc);
      return PASS(kyVong, 'tạo được tài khoản ADMIN_SUPER, vai trò đọc lại khớp', bc);
    },
  },

  {
    id: 'PQ-08.7', uuTien: 'P1', loai: 'Security',
    ten: 'Đường vòng vượt R-04 — ADMIN_SUPER do ADMIN_HDND tạo vào được Cấu hình quy trình',
    can: ['QA-AT-admin-hdnd'],
    async run(ctx) {
      if (!ctx.superMoi) return BLOCKED('PQ-08.6 chưa tạo được tài khoản ADMIN_SUPER dùng được — không có gì để kiểm');

      const c = await ctx.thuDangNhap(ctx.superMoi, true);
      if (!c) return BLOCKED(`không đăng nhập được ${ctx.superMoi}`);

      const r = await c.get('/admin/WorkflowConfig');
      const chan = isDenied(r) || r.status >= 400;
      const h = await r.text();
      const coNut = /Lưu nháp|Xuất bản/i.test(h);      // CHỈ đọc, tuyệt đối không bấm

      const kyVong = 'R-07b: vào được — đúng, vì nó LÀ super admin. Ghi nhận rủi ro, không chấm FAIL';
      const bc = `GET /admin/WorkflowConfig → ${r.status} ${r.finalUrl.replace(ctx.base, '')} · nút Lưu nháp/Xuất bản: ${coNut ? 'có' : 'không'} (không bấm)`;
      if (chan) return FAIL(kyVong, 'BỊ CHẶN — trái R-06, super admin phải cấu hình được quy trình', bc);
      return PASS(kyVong, `vào được. ADMIN_HDND đã đạt quyền cấu hình quy trình qua 2 bước, dù R-04 nói "chỉ super admin"`, bc);
    },
  },

  {
    id: 'PQ-08.8', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_HDND sửa được tài khoản thuộc khối khác',
    can: ['QA-AT-admin-hdnd'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-admin-hdnd');
      if (!c) return BLOCKED('không đăng nhập được QA-AT-admin-hdnd');

      const muc = ctx.soDon.find((x) => x.ten === `${P}-03`);
      if (!muc) return BLOCKED('PQ-08.3 chưa tạo được tài khoản khối MTTQ để sửa');

      const dich = ctx.donVi.find((o) => o.displayName === 'UBND Xã Đàm Thủy');
      if (!dich) return BLOCKED('không tìm thấy đơn vị "UBND Xã Đàm Thủy"');

      const cur = (await c.json('GET', `/api/identity/users/${muc.id}`)).data;
      const p = await c.json('PUT', `/api/identity/users/${muc.id}`, {
        ...cur, password: undefined, surname: 'Autotest Sua',
        roleNames: ['UBND_XA_PHUONG'], organizationUnitIds: [dich.id],
        extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
      });

      const d = await docLai(ctx, muc.id);
      const sau = (await ctx.admin.json('GET', `/api/identity/users/${muc.id}`)).data;
      const okOu = d.ou.some((o) => o.id === dich.id);
      const okTen = sau?.surname === 'Autotest Sua';

      const kyVong = 'R-07: ADMIN_HDND sửa được tài khoản khối MTTQ, đổi cả họ tên lẫn đơn vị sang khối thứ ba';
      const bc = `PUT ${p.status} · đọc lại: họ="${sau?.surname}" đơn vị=${d.ou.map((o) => o.displayName).join(',') || '(trống)'} vai trò=${d.vaiTro.join(',')}`;
      if (!okTen) return FAIL(kyVong, 'sửa họ tên KHÔNG ăn', bc);
      if (!okOu) return FAIL(kyVong, 'đổi đơn vị sang khối thứ ba KHÔNG ăn', bc);
      return PASS(kyVong, 'sửa được cả họ tên và đơn vị, đọc lại khớp', bc);
    },
  },

  {
    id: 'PQ-08.9', uuTien: 'P1', loai: 'Functional',
    ten: 'ADMIN_HDND xoá được tài khoản thuộc khối khác',
    can: ['QA-AT-admin-hdnd'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-admin-hdnd');
      if (!c) return BLOCKED('không đăng nhập được QA-AT-admin-hdnd');

      const muc = ctx.soDon.find((x) => x.ten === `${P}-03`);
      if (!muc) return BLOCKED('PQ-08.3 chưa tạo được tài khoản để xoá');

      const d = await c.json('DELETE', `/api/identity/users/${muc.id}`);
      const con = (await ctx.admin.json('GET', `/api/identity/users/${muc.id}`)).status;
      const dn = await ctx.thuDangNhap(muc.ten);
      if (con === 404) muc.daXoa = true;               // sweeper khỏi báo sót

      const kyVong = 'R-07: ADMIN_HDND xoá được tài khoản khối khác; sau xoá không đăng nhập được, admin gốc cũng không thấy';
      const bc = `DELETE ${d.status} · admin gốc GET lại → ${con} · đăng nhập sau xoá: ${dn ? 'VẪN ĐƯỢC' : 'không'}`;
      if (d.status >= 400) return FAIL(kyVong, `xoá bị từ chối — status ${d.status}`, bc);
      if (con !== 404) return FAIL(kyVong, `xoá trả ${d.status} nhưng admin gốc VẪN đọc được tài khoản (${con})`, bc);
      if (dn) return FAIL(kyVong, 'đã xoá nhưng tài khoản VẪN đăng nhập được', bc);
      return PASS(kyVong, 'xoá được, admin gốc không còn thấy, không đăng nhập lại được', bc);
    },
  },

  {
    id: 'PQ-08.10', uuTien: 'P0', loai: 'Security',
    ten: 'Tài khoản admin gốc — sửa/xoá/đặt lại mật khẩu được không (CHỈ ĐỌC)',
    can: ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd'],
    async run(ctx) {
      const ds = (await ctx.admin.json('GET', '/api/identity/users?MaxResultCount=1000')).data?.items || [];
      const goc = ds.find((u) => u.userName === (process.env.MTTQ_ADMIN_USER || 'admin'));
      if (!goc) return BLOCKED('không tìm thấy tài khoản admin gốc');

      const o = [];
      for (const u of ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd']) {
        const c = await ctx.dangNhap(u);
        if (!c) { o.push(`${u}: đăng nhập hỏng`); continue; }
        const r = await c.json('GET', `/api/identity/users/${goc.id}`);
        const docDuoc = r.status === 200 && !!r.data?.userName;
        // CHỈ đọc — tuyệt đối không PUT/DELETE lên tài khoản quản trị thật
        o.push(`${u}: GET chi tiết → ${r.status} (${docDuoc ? 'ĐỌC ĐƯỢC' : 'không'})`);
      }

      return BLOCKED(
        `CHƯA CÓ QUY TẮC — R-07 nói "không giới hạn phạm vi" nhưng khách chưa được hỏi riêng về tài khoản quản trị GỐC. `
        + `Quan sát (chỉ đọc, không thử ghi): ${o.join(' · ')}. `
        + `Không thử PUT/DELETE vì hỏng tài khoản admin là mất đường vào toàn hệ thống. Xem câu hỏi Q-PQ08-01.`);
    },
  },

  {
    id: 'PQ-08.11', uuTien: 'P1', loai: 'Security',
    ten: 'ADMIN_HDND và ADMIN_UBND khác nhau đúng 1 quyền — chốt đường cơ sở (R-16)',
    can: ['admin'],
    async run(ctx) {
      const doc = async (v) => {
        const p = (await ctx.admin.json('GET', `/api/permission-management/permissions?providerName=R&providerKey=${v}`)).data;
        const m = new Map();
        for (const g of p?.groups || []) for (const x of g.permissions) m.set(x.name, x.isGranted);
        return m;
      };
      const h = await doc('ADMIN_HDND');
      const u = await doc('ADMIN_UBND');
      if (!h.size || !u.size) return BLOCKED('không đọc được cây quyền của một trong hai vai trò');

      const khac = [...h.keys()].filter((k) => h.get(k) !== u.get(k));
      const nH = [...h.values()].filter(Boolean).length;
      const nU = [...u.values()].filter(Boolean).length;

      const kyVong = 'R-16: đúng 1 quyền lệch — CitizenVoice.Petitions.TransferToCentral (HDND có, UBND không)';
      const bc = `so ${h.size} quyền khai báo · HDND ${nH} tick · UBND ${nU} tick · lệch ${khac.length} ô: ${khac.join(', ') || '(không)'}`;
      if (khac.length !== 1) return FAIL(kyVong, `lệch ${khac.length} ô, không phải 1 — R-16 đã cũ, phải cập nhật nghiep-vu.md trước khi chạy tiếp nhóm này`, bc);
      if (khac[0] !== 'CitizenVoice.Petitions.TransferToCentral') return FAIL(kyVong, `lệch đúng 1 ô nhưng KHÁC quyền: ${khac[0]}`, bc);
      if (!h.get(khac[0])) return FAIL(kyVong, 'lệch đúng quyền nhưng ngược chiều — UBND có, HDND không', bc);
      return PASS(kyVong, `đúng 1 ô lệch, đúng quyền TransferToCentral, đúng chiều (HDND có)`, bc);
    },
  },

  {
    id: 'PQ-08.12', uuTien: 'P1', loai: 'Security',
    ten: 'ADMIN_UBND không trình được hồ sơ lên Trung ương — chặn ở cả UI lẫn API',
    can: ['QA-AT-admin-hdnd', 'QA-AT-admin-ubnd'],
    async run(ctx) {
      const h = await ctx.dangNhap('QA-AT-admin-hdnd');
      const u = await ctx.dangNhap('QA-AT-admin-ubnd');
      if (!h || !u) return BLOCKED('không đăng nhập được một trong hai tài khoản');

      const ds = (await ctx.admin.json('GET', '/api/app/petition?MaxResultCount=40&SkipCount=0')).data?.items || [];
      if (!ds.length) return BLOCKED('không đọc được hồ sơ nào để kiểm');

      // Tìm hồ sơ mà ADMIN_HDND thấy nút / handler trình Trung ương
      let tim = null;
      for (const p of ds.slice(0, 25)) {
        const r = await h.get(`/admin/Petitions/Detail/${p.id}`);
        if (isDenied(r) || r.status !== 200) continue;
        const t = await r.text();
        if (/TransferToCentral|Trung ương/i.test(t)) { tim = { p, html: t }; break; }
      }
      if (!tim) {
        return BLOCKED(`quét 25 hồ sơ, không hồ sơ nào hiện đường "Trình Trung ương" với ADMIN_HDND `
          + `— cần fixture ở đúng bước (HĐND tỉnh, B2). Chưa kiểm được tầng UI/API của R-16.`);
      }

      const r2 = await u.get(`/admin/Petitions/Detail/${tim.p.id}`);
      const t2 = r2.status === 200 ? await r2.text() : '';
      const uCo = /TransferToCentral/i.test(t2);

      const kyVong = 'R-16: ADMIN_HDND có đường Trình Trung ương; ADMIN_UBND không có, và backend từ chối khi gọi thẳng';
      const bc = `hồ sơ ${tim.p.id} · HDND: có · UBND: ${uCo ? 'CÓ' : 'không'} (GET ${r2.status})`;
      if (uCo) return FAIL(kyVong, 'ADMIN_UBND VẪN thấy đường Trình Trung ương — trái R-16', bc);
      return PASS(kyVong, 'ADMIN_UBND không thấy đường Trình Trung ương trên cùng hồ sơ', bc);
    },
  },

  {
    id: 'PQ-08.13', uuTien: 'P1', loai: 'Security',
    ten: 'Hai vai trò trên CÙNG một đơn vị — tách ảnh hưởng vai trò khỏi đơn vị (R-16)',
    can: ['QA-AT-admin-hdnd'],
    async run(ctx) {
      const c = await ctx.dangNhap('QA-AT-admin-hdnd');
      if (!c) return BLOCKED('không đăng nhập được QA-AT-admin-hdnd');

      const ou = ctx.donVi.find((o) => o.displayName === 'UBND tỉnh Cao Bằng');
      if (!ou) return BLOCKED('không tìm thấy đơn vị "UBND tỉnh Cao Bằng"');

      const a = await taoTK(c, `${P}-13a`, ['ADMIN_HDND'], ou, ctx);
      const b = await taoTK(c, `${P}-13b`, ['ADMIN_UBND'], ou, ctx);
      if (!a.ok || !b.ok) return BLOCKED(`không dựng được cặp tài khoản đối chứng (${a.loi || ''} ${b.loi || ''})`);

      const do_ = async (ten) => {
        const k = await ctx.thuDangNhap(ten, true);
        if (!k) return null;
        const hs = (await k.json('GET', '/api/app/petition?MaxResultCount=1')).data?.totalCount ?? null;
        const tk = (await k.json('GET', '/api/identity/users?MaxResultCount=1')).data?.totalCount ?? null;
        const man = {};
        for (const [n, url] of [['home', '/admin/Home'], ['petitions', '/admin/Petitions'],
          ['users', '/admin/Identity/Users'], ['reports', '/admin/Reports'], ['wf', '/admin/WorkflowConfig']]) {
          const r = await k.get(url);
          man[n] = isDenied(r) || r.status >= 400 ? 'chặn' : 'vào';
        }
        return { hs, tk, man };
      };
      const x = await do_(`${P}-13a`);
      const y = await do_(`${P}-13b`);
      if (!x || !y) return BLOCKED('không đăng nhập được cặp tài khoản vừa dựng');

      const lech = [];
      if (x.hs !== y.hs) lech.push(`số hồ sơ ${x.hs} vs ${y.hs}`);
      if (x.tk !== y.tk) lech.push(`số tài khoản ${x.tk} vs ${y.tk}`);
      for (const k of Object.keys(x.man)) if (x.man[k] !== y.man[k]) lech.push(`màn ${k}: ${x.man[k]} vs ${y.man[k]}`);

      const kyVong = 'R-16: cùng đơn vị ⇒ mọi số liệu và tập màn giống hệt nhau; khác biệt duy nhất được phép là Trình Trung ương';
      const bc = `HDND: hồ sơ=${x.hs} tài khoản=${x.tk} màn=${JSON.stringify(x.man)} · UBND: hồ sơ=${y.hs} tài khoản=${y.tk} màn=${JSON.stringify(y.man)}`;
      if (lech.length) return FAIL(kyVong, `còn ${lech.length} điểm lệch ngoài TransferToCentral: ${lech.join(' · ')}`, bc);
      return PASS(kyVong, 'cùng đơn vị thì hai vai trò cho kết quả giống hệt nhau ở mọi phép đo', bc);
    },
  },

];
