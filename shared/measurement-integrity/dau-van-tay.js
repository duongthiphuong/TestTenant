'use strict';
/**
 * DẤU VÂN TAY MÔI TRƯỜNG — luật `E-02` của QA Workflow v1.1.
 *
 * Mọi báo cáo phải mở đầu bằng: đã bắn vào ĐÂU · bằng phiên bản NÀO · LÚC NÀO · tài khoản NÀO.
 *
 * VÌ SAO: khi một sản phẩm có nhiều hệ chạy song song (cùng mã nguồn, khác dữ liệu, đôi khi khác cả
 * sơ đồ route), chạy nhầm hệ KHÔNG làm script chết. Cổng môi trường vẫn ĐẠT — site phản hồi, đăng
 * nhập được, role đúng, API sống. Bạn nhận về một báo cáo sạch sẽ, hợp lý, và sai. Ba tuần sau
 * không ai xác định được số liệu đó thuộc hệ nào.
 *
 * Ca thật: Lumina có `lumina.qctechnology.vn` và `ai.quanglam.gov.vn` cùng sống, cùng mã nguồn,
 * khác dữ liệu, và khác sơ đồ route (`/portal/thu-muc` vs `/thu-muc`).
 *
 * DÙNG:
 *   const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('<repo>/shared/measurement-integrity/dau-van-tay');
 *   xacNhanDungHe(BASE, duKien);          // ném lỗi nếu lệch — gọi TRƯỚC khi chạy
 *   const vt = dauVanTay({ baseUrl: BASE, taiKhoan: email });
 *   fs.writeFileSync(f, khoiMarkdown(vt) + noiDungBaoCao);
 */
const { execSync } = require('child_process');

/** Che PII: giữ đủ để nhận ra tài khoản nào, không đủ để dùng lại. */
function cheTaiKhoan(s) {
  const t = String(s || '').trim();
  if (!t) return '(không rõ)';
  const at = t.indexOf('@');
  if (at > 0) return t.slice(0, Math.min(3, at)) + '***' + t.slice(at);
  return t.slice(0, 3) + '***';
}

function layGit() {
  const chay = (c) => {
    try {
      return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      return null;
    }
  };
  return {
    sha: chay('git rev-parse --short HEAD'),
    nhanh: chay('git rev-parse --abbrev-ref HEAD'),
    // Cây bẩn nghĩa là mã đang chạy KHÁC mã đã commit — số liệu không tái lập được từ sha đó.
    banCay: chay('git status --porcelain') ? true : false,
  };
}

function dauVanTay({ baseUrl, taiKhoan, runId, ghiChu } = {}) {
  const g = layGit();
  return {
    urlThucTe: baseUrl || '(không rõ)',
    commit: g.sha || '(không rõ)',
    nhanh: g.nhanh || '(không rõ)',
    banCay: g.banCay,
    taiKhoan: cheTaiKhoan(taiKhoan),
    thoiDiem: new Date().toISOString(),
    runId: runId || null,
    ghiChu: ghiChu || null,
  };
}

/** Khối markdown đặt ở ĐẦU báo cáo. Không đặt ở cuối — cuối file thì không ai đọc trước khi trích số. */
function khoiMarkdown(vt) {
  const d = [
    '## Dấu vân tay môi trường',
    '',
    `- **URL đã bắn vào:** \`${vt.urlThucTe}\``,
    `- **Commit:** \`${vt.commit}\` (nhánh \`${vt.nhanh}\`)${vt.banCay ? ' — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit' : ''}`,
    `- **Thời điểm:** ${vt.thoiDiem}`,
    `- **Tài khoản:** ${vt.taiKhoan}`,
  ];
  if (vt.runId) d.push(`- **Run ID:** \`${vt.runId}\``);
  if (vt.ghiChu) d.push(`- **Ghi chú:** ${vt.ghiChu}`);
  d.push('', '');
  return d.join('\n');
}

/** Dòng in ra log ngay khi khởi động — để nhìn thấy đang bắn vào đâu TRƯỚC khi tốn thời gian chạy. */
function dongLog(vt) {
  return `[môi trường] ${vt.urlThucTe} · ${vt.commit}${vt.banCay ? '+bẩn' : ''} · ${vt.taiKhoan}`;
}

/**
 * Đối chiếu target thực tế với target dự kiến. Gọi TRƯỚC khi chạy.
 * `duKien` bỏ trống thì bỏ qua — không phải dự án nào cũng khai báo, và ép cứng sẽ làm luật bị vô hiệu
 * hoá bằng cách người ta ngừng gọi hàm này.
 */
function xacNhanDungHe(thucTe, duKien) {
  if (!duKien) return { khop: null, ghiChu: 'không khai báo target dự kiến — bỏ qua đối chiếu' };
  const chuan = (u) => String(u || '').trim().replace(/\/+$/, '').toLowerCase();
  if (chuan(thucTe) !== chuan(duKien)) {
    throw new Error(
      `SAI HỆ: đang bắn vào "${thucTe}" nhưng dự kiến "${duKien}".\n` +
        '  Chạy nhầm hệ KHÔNG làm script chết — nó cho ra một báo cáo hợp lý và sai.\n' +
        '  Sửa biến môi trường base URL, hoặc sửa target dự kiến nếu đổi hệ là có chủ đích.'
    );
  }
  return { khop: true };
}

module.exports = { dauVanTay, khoiMarkdown, dongLog, xacNhanDungHe, cheTaiKhoan };
