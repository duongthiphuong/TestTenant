'use strict';
// ĐÂY LÀ CODE (tầng 2) — nhóm `TQ`: đúng đắn số liệu trên màn **Tổng quan** `/admin/Home`
// (menu gọi là "Quản trị"). Kịch bản tầng 1: ../../tongquan/testcase/testcase.md
// (chuyển ra khỏi CASE-LIST-pub-int-rpt.md §TQ ngày 2026-08-13; bên đó nay chỉ còn con trỏ).
// Mô tả màn + bẫy đo: ../../tongquan/tai-lieu/man-hinh-tong-quan.md · lỗi: ../../tongquan/ket-qua/.
//
// PHẠM VI: câu hỏi "số trên màn có đúng không", chạy trên **toàn bộ tài khoản** fixture.
// Không phải nhóm phân quyền (đó là ../../phanquyen/), dù TQ-01.4 có chạm tới phạm vi truy cập.
//
// ★ NGUYÊN TẮC ĐỐI CHIẾU. Đặc tả KHÔNG định nghĩa 4 thẻ KPI (đã tra `docs/`: chỉ có dashboard
//   CÔNG KHAI, không có màn quản trị này) — xem QUESTIONS §Q1. Nên mọi case dưới đây chỉ chấm
//   bằng hai loại căn cứ **không cần đặc tả**:
//     (a) NHẤT QUÁN NỘI BỘ — số này phải khớp số kia trên CHÍNH màn đó (thẻ ↔ bảng ↔ biểu đồ);
//     (b) BẤT BIẾN LOGIC   — hồ sơ tiếp nhận tháng 8 mà đã "Đã xử lý" thì không thể hoàn thành
//                            ở tháng khác, vì không có tháng nào sau tháng hiện tại.
//   Không suy diễn ý đồ thiết kế. Chỗ nào cần đặc tả mới chấm được → BLOCKED, không đoán.
//
// ★ DỮ LIỆU TRÔI GIỮA HAI REQUEST. UAT đang có người dùng thật: trong một lượt đo 2026-08-13,
//   tổng hồ sơ tụt 3.841 → 3.834. Case nào so hai con số lấy ở hai thời điểm PHẢI đọc lại thẻ KPI
//   sau khi đo xong; lệch mà KPI cũng đổi thì trả BLOCKED, không FAIL — không phân biệt được
//   "sản phẩm sai" với "dữ liệu vừa đổi" thì theo luật kho là không kết luận.

const { PASS, FAIL, BLOCKED } = require('../../lib/ket-luan');
const { decodeEntities } = require('../../lib/client');
const {
  moTongQuan, tongBang, demTheoTrangThai, apiHoSo, TRANG_THAI_HOP_LE, GIUA_LUONG,
} = require('./lib/tong-quan');

/** Mọi tài khoản fixture + `admin`. Nhóm TQ cố ý quét HẾT, không lấy mẫu. */
const moiTaiKhoan = (ctx) => ['admin', ...ctx.taiKhoan.map((t) => t.user)];

/** Đăng nhập theo tên, `admin` dùng phiên sẵn có của runner. */
const dangNhap = (ctx, u) => (u === 'admin' ? Promise.resolve(ctx.admin) : ctx.dangNhap(u));

/** Ảnh chụp thẻ KPI để phát hiện dữ liệu trôi giữa các phép đo. */
const chupKPI = (d) => JSON.stringify(d && d.stat);

const dau = new Date();
const THANG_NAY = { tu: `${dau.getFullYear()}-${String(dau.getMonth() + 1).padStart(2, '0')}-01`, nhan: `${dau.getMonth() + 1}/${dau.getFullYear()}` };

module.exports = [
  // ───────────────── TQ-01.1 · Thẻ KPI đối chiếu với bảng trên CHÍNH màn đó ─────────────────
  {
    id: 'TQ-01.1', uuTien: 'P0', loai: 'Data',
    ten: 'Thẻ KPI và danh sách trên màn Tổng quan phải cùng một phạm vi (quét TOÀN BỘ tài khoản)',
    async run(ctx) {
      const kyVong = 'Trên cùng một màn: "Chờ xử lý" = số hồ sơ trạng thái NEW của bảng · '
        + '"Đang xử lý" = số hồ sơ 4 trạng thái giữa luồng · tổng hai thẻ ≤ tổng bảng';
      const sai = []; const bc = []; const troi = [];
      let daKiem = 0;

      for (const u of moiTaiKhoan(ctx)) {
        const c = await dangNhap(ctx, u);
        if (!c) continue;
        const d = await moTongQuan(c);
        if (!d) continue; // không vào được màn — thuộc nhóm PQ, không phải case này
        daKiem++;

        const tong = await tongBang(c);
        const theo = await demTheoTrangThai(c);
        if (tong === null || Object.values(theo).some((v) => v === null)) continue;

        // Đọc lại KPI sau khi đo: dữ liệu trôi thì không kết luận (xem chú thích đầu file)
        const lai = await moTongQuan(c);
        if (chupKPI(lai) !== chupKPI(d)) { troi.push(u); continue; }

        const cho = d.stat['Chờ xử lý'];
        const dang = d.stat['Đang xử lý'];
        const giuaLuong = GIUA_LUONG.reduce((a, k) => a + (theo[k] || 0), 0);
        const loi = [];
        if (cho !== theo.NEW) loi.push(`thẻ "Chờ xử lý"=${cho} ≠ bảng lọc NEW=${theo.NEW}`);
        if (dang !== giuaLuong) loi.push(`thẻ "Đang xử lý"=${dang} ≠ bảng lọc 4 trạng thái giữa luồng=${giuaLuong}`);
        if (cho + dang > tong) loi.push(`"Chờ+Đang"=${cho + dang} VƯỢT tổng bảng=${tong} (+${cho + dang - tong})`);

        bc.push(`${u}: bảng=${tong} · KPI=${cho}/${dang} · lọc NEW=${theo.NEW} giữaLuồng=${giuaLuong}`);
        if (loi.length) sai.push(`${u} → ${loi.join(' ; ')}`);
      }

      if (!daKiem) return BLOCKED('không tài khoản nào mở được màn Tổng quan');
      if (sai.length) {
        return FAIL(kyVong, `${sai.length}/${daKiem} tài khoản có số không khớp nhau trên cùng màn: ${sai.join(' | ')}`,
          bc.join(' · ') + (troi.length ? ` · (bỏ qua vì dữ liệu trôi: ${troi.join(', ')})` : ''));
      }
      if (troi.length === daKiem) return BLOCKED(`dữ liệu trôi ở toàn bộ ${daKiem} tài khoản — không kết luận`);
      return PASS(kyVong, `${daKiem - troi.length} tài khoản đều khớp`, bc.join(' · '));
    },
  },

  // ───────────────── TQ-01.2 · Thẻ "Hoàn thành tháng này" ─────────────────
  {
    id: 'TQ-01.2', uuTien: 'P0', loai: 'Data',
    ten: 'Thẻ "Hoàn thành tháng này" đếm được hồ sơ đã hoàn thành trong tháng hiện tại',
    async run(ctx) {
      // BẤT BIẾN LOGIC, không cần đặc tả: hồ sơ TIẾP NHẬN trong tháng này mà nay đã ở trạng thái
      // kết thúc (PUBLIC_DONE) thì thời điểm hoàn thành nằm giữa ngày tiếp nhận và hôm nay —
      // tức là TRONG tháng này. Vậy số đó là CẬN DƯỚI của thẻ. Thẻ nhỏ hơn cận dưới ⇒ sai.
      //
      // ★ PHẢI ĐỌC `receivedAt` CỦA TỪNG HỒ SƠ, KHÔNG DÙNG BỘ LỌC `FromDate`. Đã kiểm 2026-08-13:
      //   `FromDate/ToDate` lọc theo **ngày tạo bản ghi**, không theo ngày tiếp nhận (hồ sơ
      //   `KN-20260810-*` có `slaDueAt` 21/5 vẫn lọt khoảng 01/08–31/08 — xem `Q-MTTQ-58`).
      //   Dùng nó làm cận dưới thì hồ sơ nhập liệu lịch sử (tiếp nhận 5/2026, nhập 8/2026,
      //   hoàn thành 5/2026) sẽ bị đếm nhầm và case tự sinh ra FAIL giả.
      const kyVong = `Thẻ "Hoàn thành tháng này" ≥ số hồ sơ có ngày TIẾP NHẬN trong tháng ${THANG_NAY.nhan} và nay đã "Đã xử lý"`;
      const sai = []; const bc = [];
      let daKiem = 0;

      for (const u of moiTaiKhoan(ctx)) {
        const c = await dangNhap(ctx, u);
        if (!c) continue;
        const d = await moTongQuan(c);
        if (!d) continue;
        daKiem++;

        const the = d.stat['Hoàn thành tháng này'];
        if (the === null) continue;

        // Lấy hồ sơ đã kết thúc rồi tự lọc theo `receivedAt` — chỉ giữ hồ sơ chắc chắn
        // được tiếp nhận trong tháng này.
        const r = await apiHoSo(c, { status: 'PUBLIC_DONE', maxResultCount: '100' });
        if (!r) continue;
        const trongThang = (r.items || []).filter((p) => String(p.receivedAt || '').slice(0, 7) === THANG_NAY.tu.slice(0, 7));
        if (!trongThang.length) continue; // không có hồ sơ nào để chứng minh — không kết luận

        const canDuoi = trongThang.length;
        const vd = trongThang.slice(0, 2).map((p) => `${p.petitionId}@${String(p.receivedAt).slice(0, 10)}`).join(', ');
        bc.push(`${u}: thẻ=${the} · "Đã xử lý" + tiếp nhận trong ${THANG_NAY.nhan} = ${canDuoi} (${vd})`);
        if (the < canDuoi) sai.push(`${u} → thẻ=${the} nhưng có ${canDuoi} hồ sơ hoàn thành trong tháng`);
      }

      if (!daKiem) return BLOCKED('không tài khoản nào mở được màn Tổng quan');
      if (!bc.length) return BLOCKED('không tài khoản nào có hồ sơ hoàn thành trong tháng này — chưa chứng minh được');
      return sai.length
        ? FAIL(kyVong, `${sai.length} tài khoản: ${sai.join(' | ')}`, bc.join(' · '))
        : PASS(kyVong, 'thẻ khớp hoặc lớn hơn cận dưới', bc.join(' · '));
    },
  },

  // ───────────────── TQ-01.3 · Bộ lọc "Trạng thái" ─────────────────
  {
    id: 'TQ-01.3', uuTien: 'P1', loai: 'Data',
    ten: 'Bộ lọc "Trạng thái" chỉ liệt kê trạng thái hợp lệ của quy trình',
    async run(ctx) {
      const hopLe = new Set(TRANG_THAI_HOP_LE.map(([m]) => m));
      const kyVong = `Dropdown "Trạng thái" chỉ gồm ${hopLe.size} trạng thái quy trình (${[...hopLe].join(', ')})`;
      const sai = []; const bc = [];
      let daKiem = 0;

      for (const u of moiTaiKhoan(ctx)) {
        const c = await dangNhap(ctx, u);
        if (!c) continue;
        const d = await moTongQuan(c);
        if (!d || !d.trangThaiTrongBoLoc) continue;
        daKiem++;
        const la = d.trangThaiTrongBoLoc.filter((o) => !hopLe.has(o.giaTri));
        bc.push(`${u}: ${d.trangThaiTrongBoLoc.length} option (${la.length} lạ)`);
        if (la.length) {
          const vd = la.slice(0, 3).map((o) => `"${o.giaTri.slice(0, 34)}"→nhãn "${o.nhan}"`).join(' ; ');
          sai.push(`${u} → ${la.length} option lạ, vd ${vd}`);
        }
      }

      if (!daKiem) return BLOCKED('không đọc được dropdown "Trạng thái" ở tài khoản nào');
      return sai.length
        ? FAIL(kyVong, `${sai.length}/${daKiem} tài khoản thấy option rác: ${sai[0]}`, bc.join(' · '))
        : PASS(kyVong, `${daKiem} tài khoản đều chỉ thấy trạng thái hợp lệ`, bc.join(' · '));
    },
  },

  // ───────────────── TQ-01.4 · Phạm vi số liệu theo tài khoản ─────────────────
  {
    id: 'TQ-01.4', uuTien: 'P0', loai: 'Security',
    ten: 'Số liệu màn Tổng quan không vượt phạm vi hồ sơ tài khoản được thấy (quét TOÀN BỘ tài khoản)',
    async run(ctx) {
      const kyVong = 'Bảng màn Tổng quan = đúng tập hồ sơ tài khoản truy cập được (API `Processing`); '
        + 'không thẻ nào đếm quá tập `Processing` ∪ `Following`';
      const sai = []; const bc = [];
      let daKiem = 0;

      for (const u of moiTaiKhoan(ctx)) {
        const c = await dangNhap(ctx, u);
        if (!c) continue;
        const d = await moTongQuan(c);
        if (!d) continue;
        daKiem++;

        const tong = await tongBang(c);
        const pr = await apiHoSo(c, { accessMode: 'Processing' });
        const fo = await apiHoSo(c, { accessMode: 'Following' });
        if (tong === null || !pr || !fo) continue;

        const lai = await moTongQuan(c);
        if (chupKPI(lai) !== chupKPI(d)) continue; // dữ liệu trôi — bỏ qua tài khoản này

        const tran = pr.totalCount + fo.totalCount;
        const loi = [];
        if (tong !== pr.totalCount) loi.push(`bảng=${tong} ≠ phạm vi Processing=${pr.totalCount}`);
        for (const [nhan, v] of Object.entries(d.stat)) {
          if (v !== null && v > tran) loi.push(`thẻ "${nhan}"=${v} vượt trần ${tran}`);
        }
        bc.push(`${u}: bảng=${tong} · Processing=${pr.totalCount} · Following=${fo.totalCount}`);
        if (loi.length) sai.push(`${u} → ${loi.join(' ; ')}`);
      }

      if (!daKiem) return BLOCKED('không tài khoản nào mở được màn Tổng quan');
      return sai.length
        ? FAIL(kyVong, `${sai.length}/${daKiem} tài khoản sai phạm vi: ${sai.join(' | ')}`, bc.join(' · '))
        : PASS(kyVong, `${daKiem} tài khoản đều đúng phạm vi`, bc.join(' · '));
    },
  },

  // ───────────────── TQ-01.5 · Biểu đồ "Theo lĩnh vực" ─────────────────
  {
    id: 'TQ-01.5', uuTien: 'P1', loai: 'Data',
    ten: 'Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó',
    async run(ctx) {
      const kyVong = 'Mỗi cột của biểu đồ "Theo lĩnh vực" = số hồ sơ bảng trả về khi lọc CategoryId tương ứng';
      const sai = []; const bc = [];
      let daKiem = 0; let daSoSanh = 0;

      for (const u of moiTaiKhoan(ctx)) {
        const c = await dangNhap(ctx, u);
        if (!c) continue;
        const d = await moTongQuan(c);
        if (!d || !d.linhVuc.length) continue;
        daKiem++;

        // Ánh xạ tên lĩnh vực → id, đọc từ chính dropdown của màn
        const r = await c.get('/admin/Home');
        const html = await r.text();
        const opt = new Map([...html.matchAll(/<option value="([0-9a-f-]{36})">([^<]+)<\/option>/g)]
          .map((m) => [decodeEntities(m[2]).trim(), m[1]]));

        for (const lv of d.linhVuc) {
          const id = opt.get(lv.ten);
          if (!id) continue;
          const n = await tongBang(c, 'CategoryId=' + id);
          if (n === null) continue;
          daSoSanh++;
          if (n !== lv.tong) sai.push(`${u}/"${lv.ten.slice(0, 30)}" biểu đồ=${lv.tong} bảng=${n}`);
        }
        bc.push(`${u}: đối chiếu ${d.linhVuc.length} lĩnh vực`);
      }

      if (!daKiem) return BLOCKED('không tài khoản nào có biểu đồ "Theo lĩnh vực"');
      if (!daSoSanh) return BLOCKED('không ánh xạ được lĩnh vực nào sang bộ lọc — chưa đối chiếu được');
      return sai.length
        ? FAIL(kyVong, `${sai.length}/${daSoSanh} phép so lệch: ${sai.slice(0, 4).join(' | ')}`, bc.join(' · '))
        : PASS(kyVong, `${daSoSanh} phép so đều khớp`, bc.join(' · '));
    },
  },

  // ───────────────── TQ-01.6 · Biểu đồ theo tháng ─────────────────
  {
    id: 'TQ-01.6', uuTien: 'P1', loai: 'Data',
    ten: 'Biểu đồ "Số hồ sơ tiếp nhận theo tháng" cộng lại bằng tổng bảng',
    async run(ctx) {
      const kyVong = 'Tổng các cột của biểu đồ theo tháng = tổng hồ sơ bảng liệt kê (cùng phạm vi, cùng màn)';
      const sai = []; const bc = [];
      let daKiem = 0;

      for (const u of moiTaiKhoan(ctx)) {
        const c = await dangNhap(ctx, u);
        if (!c) continue;
        const d = await moTongQuan(c);
        if (!d || !d.thang.length) continue;
        daKiem++;

        const tong = await tongBang(c);
        if (tong === null) continue;
        const lai = await moTongQuan(c);
        if (chupKPI(lai) !== chupKPI(d)) continue;

        const sum = d.thang.reduce((a, t) => a + (t.tong || 0), 0);
        bc.push(`${u}: SUM tháng=${sum} · bảng=${tong}`);
        if (sum !== tong) sai.push(`${u} → SUM tháng=${sum} ≠ bảng=${tong}`);
      }

      if (!daKiem) return BLOCKED('không tài khoản nào có biểu đồ theo tháng');
      return sai.length
        ? FAIL(kyVong, `${sai.length}/${daKiem} tài khoản lệch: ${sai.join(' | ')}`, bc.join(' · '))
        : PASS(kyVong, `${daKiem} tài khoản đều khớp`, bc.join(' · '));
    },
  },
];
