'use strict';
// Đọc màn Tổng quan `/admin/Home` (menu gọi là "Quản trị") — tầng đo dùng chung cho nhóm case TQ.
//
// VÌ SAO LÀ FILE RIÊNG, KHÔNG NHÉT VÀO lib/dom.js. `lib/` ở đây là BẢN SAO của
// `phanquyen/script/lib/` (xem chú thích đầu `cases.js`): thêm hàm vào một bên mà quên bên kia là
// đúng kiểu trôi bản đã từng xảy ra với `khaNangGhi()`. File này chỉ nhóm TQ dùng, nên để riêng —
// không có bản sao thì không có gì để trôi.
//
// ★ MÀN NÀY RENDER Ở SERVER. Khác `/admin/Petitions` (đã chuyển sang JS + `/api/app/petition`,
//   xem chú thích `danhSach()` trong lib/dom.js): mọi con số của `/admin/Home` — 4 thẻ KPI, 2 biểu
//   đồ, bảng — đều nằm sẵn trong HTML server trả về. Đọc thẳng HTML là đúng, KHÔNG phải phép đo mù.
//   Đã kiểm chứng 2026-08-13: `admin` đọc ra 3.834 khớp `totalCount` của API.

const { isDenied, decodeEntities } = require('../../../lib/client');

/** "3.185" → 3185. Trả `null` khi không phải số — KHÔNG quy về 0 (hai kết luận khác nhau). */
const so = (s) => {
  if (s == null) return null;
  const t = String(s).replace(/[.\s]/g, '');
  return /^\d+$/.test(t) ? Number(t) : null;
};

/** 8 trạng thái hợp lệ của quy trình, đọc từ `<select name="Status">` ngày 2026-08-13. */
const TRANG_THAI_HOP_LE = [
  ['NEW', 'Mới tiếp nhận'],
  ['CLASSIFIED_MTTQ', 'MTTQ đã phân loại'],
  ['CLASSIFIED_HDND', 'HĐND đã phân loại'],
  ['ASSIGNED_UBND', 'UBND tiếp nhận/giao xử lý'],
  ['IN_PROGRESS', 'Đang xử lý'],
  ['PUBLIC_DONE', 'Đã xử lý'],
  ['CANCELLED', 'Đã hủy tiếp nhận'],
  ['CENTRAL_FOLLOWING', 'Theo dõi Trung ương'],
];

/** Trạng thái "giữa luồng" — đã tiếp nhận, chưa kết thúc. Dùng để đối chiếu thẻ "Đang xử lý". */
const GIUA_LUONG = ['CLASSIFIED_MTTQ', 'CLASSIFIED_HDND', 'ASSIGNED_UBND', 'IN_PROGRESS'];

const MOI_TRANG = 10; // bảng của màn Tổng quan cố định 10 dòng/trang

/**
 * Đọc toàn bộ số liệu một lần tải trang.
 * Trả `null` khi bị chặn — caller phải phân biệt "bị chặn" với "thấy 0 hồ sơ".
 */
function docBangDieuKhien(html) {
  if (!/cv-ah-stats/.test(String(html))) return null;

  const stat = {};
  for (const m of html.matchAll(/cv-ah-stat__label">([^<]+)<\/p>\s*<p class="cv-ah-stat__value">([^<]+)</g)) {
    stat[decodeEntities(m[1]).trim()] = so(m[2]);
  }

  // Biểu đồ cột: nhãn tháng + tổng + các phân đoạn (title="Quá hạn: 545")
  const thang = [...html.matchAll(/cv-ah-bar__value">([^<]*)<\/p>([\s\S]*?)<p class="cv-ah-bar__label">([^<]+)</g)]
    .map((m) => ({ ten: m[3].trim(), tong: so(m[1]), phan: docPhan(m[2]) }));

  // Biểu đồ ngang "Theo lĩnh vực". Cắt theo block: `<div class="cv-ah-hbar">` có div lồng nhau
  // nên regex `[\s\S]*?</div>` sẽ dừng ở </div> con đầu tiên và nuốt mất phân đoạn phía sau.
  const khoi = html.indexOf('cv-ah-hbar-list');
  const linhVuc = khoi < 0 ? [] : html.slice(khoi).split('class="cv-ah-hbar"').slice(1).map((b) => ({
    ten: decodeEntities((b.match(/cv-ah-hbar__name">([^<]+)/) || [])[1] || '').trim(),
    tong: so((b.match(/cv-ah-hbar__meta">\s*([\d.]+)/) || [])[1]),
    quaHan: Number((b.match(/\((\d+) qu[^)]*\)/) || [])[1] || 0),
    phan: docPhan(b),
  }));

  const p = html.match(/cv-ah-pager__info">Trang\s*([\d.]+)\s*\/\s*([\d.]+)</);
  return {
    stat,
    thang,
    linhVuc,
    soTrang: p ? so(p[2]) : null,
    trang: p ? so(p[1]) : null,
    soDong: (html.match(/cv-ah-row-action/g) || []).length,
    khan: [...html.matchAll(/cv-ah-urgent-row__code">([^<]+)</g)].map((m) => decodeEntities(m[1]).trim()),
    trangThaiTrongBoLoc: docBoLocTrangThai(html),
  };
}

/** Các phân đoạn của một cột/thanh: `title="Quá hạn: 545"` → { 'Quá hạn': 545 }. */
function docPhan(s) {
  const r = {};
  for (const m of s.matchAll(/title="([^"]*?):\s*(\d+)"/g)) r[decodeEntities(m[1]).trim()] = Number(m[2]);
  return r;
}

/** Mọi option của `<select name="Status">` → [{ gia_tri, nhan }]. */
function docBoLocTrangThai(html) {
  const i = html.indexOf('name="Status"');
  if (i < 0) return null;
  const j = html.slice(i).indexOf('</select>');
  if (j < 0) return null;
  return [...html.slice(i, i + j).matchAll(/<option value="([^"]*)">([\s\S]*?)<\/option>/g)]
    .map((m) => ({ giaTri: decodeEntities(m[1]), nhan: decodeEntities(m[2]).trim() }))
    .filter((o) => o.giaTri !== '');
}

/** Tải màn Tổng quan với query tuỳ ý. `null` = bị chặn / không phải màn Tổng quan. */
async function moTongQuan(c, qs = '') {
  const r = await c.get('/admin/Home' + (qs ? '?' + qs : ''));
  if (isDenied(r)) return null;
  return docBangDieuKhien(await r.text());
}

/**
 * Tổng CHÍNH XÁC của bảng dưới màn Tổng quan, theo bộ lọc `qs`.
 *
 * Pager chỉ cho biết số TRANG, nên phải tải thêm trang cuối để đếm nốt phần dư — lấy
 * `soTrang * 10` sẽ dôi tối đa 9 hồ sơ và làm mọi phép đối chiếu lệch.
 */
async function tongBang(c, qs = '') {
  const d = await moTongQuan(c, qs);
  if (!d) return null;
  if (!d.soTrang || d.soTrang <= 1) return d.soDong;
  const cuoi = await moTongQuan(c, (qs ? qs + '&' : '') + 'CurrentPage=' + d.soTrang);
  if (!cuoi) return null;
  return (d.soTrang - 1) * MOI_TRANG + cuoi.soDong;
}

/** Đếm hồ sơ theo TỪNG trạng thái hợp lệ, dùng chính bộ lọc của màn Tổng quan. */
async function demTheoTrangThai(c) {
  const r = {};
  for (const [ma] of TRANG_THAI_HOP_LE) r[ma] = await tongBang(c, 'Status=' + encodeURIComponent(ma));
  return r;
}

/** Gọi `/api/app/petition` — nguồn đối chiếu độc lập với HTML của màn Tổng quan. */
async function apiHoSo(c, o = {}) {
  const qs = new URLSearchParams({
    accessMode: 'Processing', filter: '', status: '', categoryId: '', handlingLevel: '',
    assignedOrganizationUnitId: '', fromDate: '', toDate: '', overdueOnly: 'false',
    includeDeleted: 'false', sorting: 'CreationTime DESC', skipCount: '0', maxResultCount: '1', ...o,
  }).toString();
  const r = await c.json('GET', '/api/app/petition?' + qs);
  // Tài khoản không đủ quyền bị từ chối bằng 200 + HTML AccessDenied (lỗi L-05) nên `status`
  // không phân biệt được. Mốc tin cậy duy nhất: đọc được `totalCount` hay không.
  if (!r.data || r.data.totalCount === undefined) return null;
  return r.data;
}

module.exports = {
  docBangDieuKhien, moTongQuan, tongBang, demTheoTrangThai, apiHoSo,
  TRANG_THAI_HOP_LE, GIUA_LUONG, MOI_TRANG,
};
