/**
 * `E-01b` — assertion vệ sinh trên DỮ LIỆU THU ĐƯỢC (không phải kiểm sản phẩm).
 *
 * Lớp này tồn tại vì một dạng hỏng mà PASS/FAIL không bắt được: script chạy trơn tru,
 * chụp ảnh đầy đủ, xuất báo cáo đẹp — và toàn bộ số liệu là rác vì nó đọc lại màn hình cũ,
 * bắt nhầm phần tử, hoặc app chưa vẽ xong.
 *
 * Không sạch → lượt chạy là `INVALIDATED`, KHÔNG phải FAIL của sản phẩm.
 */

/**
 * Chuỗi mẫu đã biết. Đây là **tài sản tích luỹ** — phát hiện chuỗi mới lọt lưới thì
 * thêm vào đây KÈM LÝ DO, đừng thêm trống.
 */
export const CHUOI_MAU_XAU = [
  { chuoi: 'Đang tải', lyDo: 'app chưa vẽ xong, bắt được placeholder' },
  { chuoi: 'Đang tìm kiếm', lyDo: 'kết quả chưa về' },
  { chuoi: 'Vui lòng chờ', lyDo: 'màn hình chờ' },
  { chuoi: 'Không có kết nối', lyDo: 'mất mạng — kết quả không phản ánh sản phẩm' },
  { chuoi: 'Đã xảy ra lỗi', lyDo: 'lỗi hệ thống chung, không phải nội dung màn hình' },
  { chuoi: "Isn't responding", lyDo: 'ANR dialog của Android che app' },
  { chuoi: 'keeps stopping', lyDo: 'crash dialog của Android' },
];

/** Số node tối thiểu của một màn hình Flutter có nội dung. Dưới ngưỡng = màn trắng/chưa vẽ. */
const NODE_TOI_THIEU = 5;

export class KiemVeSinh {
  constructor() {
    this.lichSu = []; // { nhan, chuKy, soNode }
  }

  /**
   * @param {string} nhan     tên case / bước, để báo lỗi chỉ đúng chỗ
   * @param {string} pageSource  XML lấy từ driver.getPageSource()
   * @param {string} focus    package đang ở foreground
   * @param {string} pkgMongDoi package lẽ ra phải đang chạy
   * @returns {{sach: boolean, viPham: string[]}}
   */
  kiem(nhan, pageSource, focus, pkgMongDoi) {
    const viPham = [];
    const soNode = (pageSource.match(/<android\./g) || []).length;

    // 1. Đúng app? Assert trúng màn hình app khác là dạng sai nguy hiểm nhất vì nó vẫn PASS.
    if (pkgMongDoi && focus && !focus.startsWith(pkgMongDoi)) {
      viPham.push(`foreground là "${focus}", không phải "${pkgMongDoi}" — đang đo nhầm app`);
    }

    // 2. Màn hình có nội dung không?
    if (soNode < NODE_TOI_THIEU) {
      viPham.push(`chỉ ${soNode} node (ngưỡng ${NODE_TOI_THIEU}) — màn trắng hoặc chưa vẽ xong`);
    }

    // 3. Dính chuỗi mẫu đã biết?
    for (const { chuoi, lyDo } of CHUOI_MAU_XAU) {
      if (pageSource.includes(chuoi)) viPham.push(`dính chuỗi mẫu "${chuoi}" — ${lyDo}`);
    }

    // 4. Giống hệt lần chụp trước từng byte → dấu hiệu đọc lại kết quả cũ.
    const chuKy = hash(pageSource);
    const truoc = this.lichSu.at(-1);
    if (truoc && truoc.chuKy === chuKy) {
      viPham.push(`giống hệt "${truoc.nhan}" từng byte — nghi đọc lại màn hình cũ, chưa chuyển màn`);
    }

    this.lichSu.push({ nhan, chuKy, soNode });
    return { sach: viPham.length === 0, viPham, soNode };
  }

  /** Chạy cuối batch: node count lệch mạnh so với phân bố chung → nghi bắt nhầm phần tử. */
  kiemPhanBo() {
    if (this.lichSu.length < 3) return { sach: true, viPham: [] };
    const nodes = this.lichSu.map((x) => x.soNode);
    const trungBinh = nodes.reduce((a, b) => a + b, 0) / nodes.length;
    const viPham = this.lichSu
      .filter((x) => x.soNode < trungBinh * 0.25)
      .map((x) => `"${x.nhan}": ${x.soNode} node, dưới 25% trung bình batch (${trungBinh.toFixed(0)})`);
    return { sach: viPham.length === 0, viPham };
  }
}

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return `${h}:${s.length}`;
}
