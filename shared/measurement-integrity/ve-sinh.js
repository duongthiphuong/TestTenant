'use strict';
/**
 * ASSERTION VỆ SINH — luật `E-01b` của QA Workflow v1.1.
 *
 * Kiểm **chính dữ liệu vừa thu về**, KHÔNG kiểm sản phẩm. Đây là hai việc khác hẳn nhau và hay bị
 * lẫn: assert sản phẩm trả lời câu hỏi *"hệ thống có đúng không"*; assert vệ sinh trả lời câu hỏi
 * *"cái mình vừa đo có phải là thứ mình tưởng không"*.
 *
 * VÌ SAO CẦN — dạng hỏng mà mọi cổng khác đều không bắt được:
 *   Script chạy trơn tru, không ném lỗi, xuất báo cáo đầy đủ kèm ảnh chụp, và toàn bộ số liệu là rác.
 *   Nó không phải FAIL (không có gì "sai"), không phải BLOCKED (có đủ dữ liệu), và nó qua sạch luật
 *   "PASS phải có bằng chứng" — vì bằng chứng chính là ảnh chụp cái dụng cụ đang đọc nhầm chỗ.
 *
 * Sự cố gốc (Lumina A/B, run 20260817-175514): 27/96 lượt đọc trúng lời chào mở đầu của trợ lý thay
 * vì câu trả lời. Báo cáo tự kết luận "FAIL — 16 câu lệch, khớp dữ kiện 64,58%". Con số thật sau khi
 * sửa dụng cụ: 5 câu lệch, 77,50%. Suýt log thành bug sản phẩm.
 *
 * DÙNG:
 *   const { kiemVeSinh } = require('<repo>/shared/measurement-integrity/ve-sinh');
 *   const vs = kiemVeSinh(mau);            // mau = [{ id, text }, ...] theo ĐÚNG thứ tự đã chạy
 *   if (!vs.sach) { ...ghi INVALIDATED, không chấm... }
 */

/**
 * Chuỗi mẫu = trạng thái trung gian của UI, KHÔNG phải kết quả.
 *
 * ĐÂY LÀ TÀI SẢN TÍCH LUỸ. Mỗi lần một chuỗi mới lọt lưới đo, thêm vào đây kèm lý do và lượt chạy
 * phát hiện — đó là phần có giá trị nhất của cả module này. Danh sách càng dày thì lưới càng kín.
 *
 * Chúng nguy hiểm vì cùng lúc thoả cả ba điều kiện: ĐỨNG YÊN (qua mọi phép kiểm độ ổn định),
 * CÓ NỘI DUNG (qua mọi phép kiểm rỗng), và TRÔNG NHƯ VĂN BẢN THẬT (qua mắt người đọc lướt).
 */
const CHUOI_MAU = [
  // Lời chào mở đầu (prologue) — hội thoại mới nào cũng hiện sẵn.
  // Phát hiện: Lumina A/B run 20260817-175514, 27/96 lượt.
  { re: /^xin chào[!,.\s].{0,20}tôi là trợ lý/i, ten: 'lời chào trợ lý (tiếng Việt)' },
  { re: /^hi[!,.\s].{0,20}i'?m your assistant/i, ten: 'lời chào trợ lý (tiếng Anh)' },

  // Trạng thái đang xử lý — đứng yên theo đúng nghĩa đen.
  // Phát hiện: Lumina A/B run 20260813-145856, cả A lẫn B = "Đang tìm kiếm" sau 5,6 giây.
  { re: /^đang\s/i, ten: 'trạng thái "Đang …"' },
  { re: /^(thinking|searching|loading|generating)\b/i, ten: 'trạng thái xử lý (tiếng Anh)' },
  { re: /^\.{1,3}$/, ten: 'chỉ dấu chấm' },

  // Thông báo lỗi hệ thống — có nội dung, đứng yên, dễ bị chấm như câu trả lời thật.
  // Phát hiện: Lumina A/B run 20260814-114902, cả 8 câu đầu.
  { re: /đã có lỗi khi sinh câu trả lời/i, ten: 'lỗi sinh câu trả lời' },
  { re: /vui lòng thử lại/i, ten: 'thông báo thử lại' },
  { re: /^(error|something went wrong)\b/i, ten: 'thông báo lỗi (tiếng Anh)' },
];

/**
 * GIỚI HẠN ĐÃ BIẾT: các mẫu trên khớp tiếng Việt **có dấu**. Chuỗi không dấu ("Dang tim kiem")
 * lọt qua phép kiểm này. Chấp nhận có chủ đích, vì hai lý do: sản phẩm luôn render có dấu, và mẫu
 * không dấu dễ đụng từ thật ("dang" là một từ hợp lệ) — thêm vào sẽ đổi lấy báo động giả. Trường
 * hợp đó vẫn còn hai lưới sau đỡ: kiểm độ dài và kiểm trùng liền kề.
 */

/** Chuỗi này có phải trạng thái trung gian không? Trả về tên dạng đã khớp, hoặc null. */
function laChuoiMau(s) {
  const t = String(s == null ? '' : s).trim();
  if (!t) return 'chuỗi rỗng';
  for (const m of CHUOI_MAU) if (m.re.test(t)) return m.ten;
  return null;
}

/**
 * Ba phép kiểm vệ sinh trên toàn bộ mẫu của một lượt chạy.
 *
 * @param {Array<{id: string, text: string}>} mau  ĐÚNG thứ tự đã chạy — phép kiểm "trùng liền kề"
 *                                                 phụ thuộc thứ tự, xáo trộn là mất tác dụng.
 * @param {object} [opts]
 * @param {number} [opts.nguongNgan=0.2]  Ngắn hơn ngần này lần trung vị thì coi là bất thường.
 * @param {number} [opts.toiThieu=5]      Dưới ngần này mẫu thì bỏ qua phép kiểm độ dài (trung vị vô nghĩa).
 */
function kiemVeSinh(mau, opts = {}) {
  const nguongNgan = opts.nguongNgan == null ? 0.2 : opts.nguongNgan;
  const toiThieu = opts.toiThieu == null ? 5 : opts.toiThieu;
  const ds = Array.isArray(mau) ? mau : [];
  const canhBao = [];

  // ── 1. Trùng liền kề ──────────────────────────────────────────────────────
  // Hai case liên tiếp cho kết quả giống hệt nhau từng byte = đọc lại kết quả của case TRƯỚC,
  // không phải hai kết quả giống nhau. Dấu vết ở run 20260817-175514: TBL-15-Q2 và Q3 cùng 831 ký
  // tự nội dung y hệt, và Q3 được chấm ĐÚNG bằng chính câu trả lời của Q2.
  for (let i = 1; i < ds.length; i++) {
    const a = String(ds[i - 1].text || '');
    const b = String(ds[i].text || '');
    if (a && a === b) {
      canhBao.push({
        loai: 'TRUNG_LIEN_KE',
        id: ds[i].id,
        chiTiet: `giống hệt "${ds[i - 1].id}" (${a.length} ký tự)`,
      });
    }
  }

  // ── 2. Chuỗi mẫu ──────────────────────────────────────────────────────────
  for (const m of ds) {
    const ten = laChuoiMau(m.text);
    if (ten) canhBao.push({ loai: 'CHUOI_MAU', id: m.id, chiTiet: ten });
  }

  // ── 3. Ngắn bất thường ────────────────────────────────────────────────────
  // So với TRUNG VỊ chứ không phải trung bình: trung bình bị chính các mẫu hỏng kéo tụt xuống, làm
  // ngưỡng tự nới ra đúng lúc cần nó chặt lại.
  const dai = ds.map((m) => String(m.text || '').length).filter((n) => n > 0).sort((a, b) => a - b);
  if (dai.length >= toiThieu) {
    const trungVi = dai[Math.floor(dai.length / 2)];
    const nguong = trungVi * nguongNgan;
    for (const m of ds) {
      const n = String(m.text || '').length;
      if (n > 0 && n < nguong && !laChuoiMau(m.text)) {
        canhBao.push({
          loai: 'NGAN_BAT_THUONG',
          id: m.id,
          chiTiet: `${n} ký tự, trung vị batch ${trungVi}`,
        });
      }
    }
  }

  return {
    sach: canhBao.length === 0,
    tongMau: ds.length,
    soCanhBao: canhBao.length,
    canhBao,
    /** Dòng tóm tắt in ra log — luôn in, kể cả khi sạch, để có dấu vết đã kiểm. */
    tomTat() {
      if (!canhBao.length) return `vệ sinh dữ liệu: SẠCH (${ds.length} mẫu)`;
      const nhom = {};
      for (const c of canhBao) nhom[c.loai] = (nhom[c.loai] || 0) + 1;
      const ke = Object.entries(nhom).map(([k, v]) => `${k}=${v}`).join(' · ');
      return `vệ sinh dữ liệu: INVALIDATED — ${canhBao.length}/${ds.length} mẫu (${ke})`;
    },
  };
}

module.exports = { kiemVeSinh, laChuoiMau, CHUOI_MAU };
