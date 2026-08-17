'use strict';
// PQ-06 · Ranh giới của người được giao xử lý (R-02)
//
// Mô tả bằng lời của từng case: ../../testcase/testcase.md (cùng ID).
// Ba kết luận được phép và luật chấm: ../lib/ket-luan.js.

const { isDenied, decodeEntities } = require('../../../lib/client');
const { plain, danhSach, khaNangGhi, docTrangThaiHoSo } = require('../lib/dom');
const { PASS, FAIL, BLOCKED } = require('../../../lib/ket-luan');

module.exports = [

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
        const s = docTrangThaiHoSo(await ad.text());
        const giu = s.donViDangGiu;
        const trangThai = s.trangThai || '?';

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
    ten: 'Đường tắt bỏ bước chỉ được là "Trả kết quả" theo R-15',
    async run(ctx) {
      // ★ KỲ VỌNG ĐÃ ĐẢO CHIỀU 2026-08-12 (R-15). Bản trước chấm "mọi đường tắt đều là lỗi"
      // và vì thế FAIL oan: khách đã chốt **đi tắt các bước là ĐƯỢC PHÉP** với nút "Trả kết quả"
      // (xã `B1_B4`/`B2_B4`, tỉnh `B1_B6`/`B2_B6`), đóng câu hỏi H-01.
      //
      // Nhưng R-15 chỉ hợp thức hoá đúng nút "Trả kết quả" — KHÔNG nói gì về các cú nhảy khác.
      // Nên case này chia ba, thay vì gộp tất cả thành "đường tắt":
      //   · đi 1 bước (Bn → Bn+1)          → bình thường
      //   · nhảy bước nhưng nhãn "Trả kết quả" → hợp lệ theo R-15
      //   · nhảy bước với nhãn KHÁC        → ngoài phạm vi R-15, KHÔNG tự chấm.
      //     Không có quy tắc nào phủ thì không được suy diễn thành lỗi, cũng không được coi
      //     là hợp lệ — trả BLOCKED và đẩy thành câu hỏi cho khách (luật chấm 2).
      //
      // Hai nguồn, vì mỗi nguồn chỉ thấy một phần:
      //  · Trang chi tiết hồ sơ: có data-action-code THẬT kèm nhãn, nhưng chỉ của bước đang đứng.
      //  · Trang cấu hình quy trình: liệt kê dạng chữ "… → B4 — <tên bước>", mặc định chỉ hiện B1.
      // Không nguồn nào phủ hết mọi bước ⇒ không quan sát được thì BLOCKED, không kết luận.
      const hopLe = [];      // nhảy bước, nhãn "Trả kết quả" — R-15 cho phép
      const chuaRo = [];     // nhảy bước, nhãn khác — chưa có quy tắc
      let soChuyenBuocQuanSatDuoc = 0;

      for (const hs of ctx.hoSo) {
        const r = await ctx.admin.get(`/admin/Petitions/Detail/${hs.id}`);
        if (isDenied(r) || r.status === 404) continue;
        const html = await r.text();
        const nhan = new Map([...html.matchAll(/data-action-code="([^"]+)"[^>]*data-action-label="([^"]+)"/g)]
          .map((m) => [m[1], decodeEntities(m[2])]));
        for (const m of html.matchAll(/data-action-code="(B(\d+)_B(\d+))"/g)) {
          soChuyenBuocQuanSatDuoc++;
          if (+m[3] - +m[2] <= 1) continue;
          const label = nhan.get(m[1]) || '(không đọc được nhãn)';
          const dong = `${m[1]} "${label}" @${hs.giaiDoan}`;
          (/trả kết quả/i.test(label) ? hopLe : chuaRo).push(dong);
        }
      }
      for (const qt of ['QT_XA', 'QT_TINH']) {
        const r = await ctx.admin.get(`/admin/WorkflowConfig/Edit/${qt}`);
        if (isDenied(r)) continue;
        const t = plain(await r.text());
        const buocDangMo = Number((t.match(/\bB(\d+)\b/) || [])[1] || 1);
        for (const m of t.matchAll(/→\s*B(\d+)\s*—/g)) {
          soChuyenBuocQuanSatDuoc++;
          // Nguồn này không kèm nhãn hành động nên không phân loại được theo R-15 — chỉ đếm.
          if (+m[1] - buocDangMo > 1) chuaRo.push(`${qt}: B${buocDangMo} → B${m[1]} (trang cấu hình, không có nhãn)`);
        }
      }

      const kyVong = 'R-15: nhảy bước chỉ hợp lệ khi là nút "Trả kết quả"; cú nhảy mang nhãn khác chưa có quy tắc';
      if (!soChuyenBuocQuanSatDuoc) {
        return BLOCKED('không quan sát được chuyển bước nào — hồ sơ test đang ở bước cuối và trang cấu hình chỉ hiện bước B1');
      }
      const bc = `quan sát ${soChuyenBuocQuanSatDuoc} chuyển bước · hợp lệ theo R-15: ${[...new Set(hopLe)].join(', ') || 'không có'}`;
      if (chuaRo.length) {
        return BLOCKED(`${[...new Set(chuaRo)].length} cú nhảy bước KHÔNG mang nhãn "Trả kết quả" nên R-15 không phủ`
          + ` — cần khách chốt có hợp lệ không: ${[...new Set(chuaRo)].join(' · ')} · (${bc})`);
      }
      return PASS(kyVong, `mọi cú nhảy quan sát được đều là "Trả kết quả"`, bc);
    },
  },
];
