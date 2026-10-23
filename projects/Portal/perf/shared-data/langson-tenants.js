// 29 tenant Lạng Sơn dùng cho tải 300 CCU và 600 CCU.
// Mỗi VU gắn một tenant: (__VU - 1) % 29.
// 300 CCU: 10 tenant nhận 11 VU, 19 tenant nhận 10 VU.
// 600 CCU: 20 tenant nhận 21 VU, 9 tenant nhận 20 VU.
// Tài khoản dùng chung: quantri. Mật khẩu chỉ truyền qua QC_PASS.

export const LANGSON_USER = 'quantri';

export const LANGSON_TENANTS = [
  'https://th1910.qchub.vn',
  'https://th1910ph1.qchub.vn',
  'https://th1dinhlap.qchub.vn',
  'https://th1huulung.qchub.vn',
  'https://th1minhson.qchub.vn',
  'https://th1trile.qchub.vn',
  'https://th1vanquan.qchub.vn',
  'https://th2dinhlap.qchub.vn',
  'https://th2dongmo.qchub.vn',
  'https://th2huulung.qchub.vn',
  'https://th2minhson.qchub.vn',
  'https://th2trile.qchub.vn',
  'https://th2vanquan.qchub.vn',
  'https://thaiquoc.qchub.vn',
  'https://thbacquynh.qchub.vn',
  'https://thbangmac.qchub.vn',
  'https://thcaoloc.qchub.vn',
  'https://thdetham.qchub.vn',
  'https://thdongbanh.qchub.vn',
  'https://thdongy.qchub.vn',
  'https://thhoabinhcl.qchub.vn',
  'https://thhoangviet.qchub.vn',
  'https://thhoathamph1.qchub.vn',
  'https://thhopthanh.qchub.vn',
  'https://thhuukien.qchub.vn',
  'https://thhuukienph1.qchub.vn',
  'https://thhuulan.qchub.vn',
  'https://thkienmocph1.qchub.vn',
  'https://qc-sgddt-langson.qchub.vn',
];

export function tenantForVu() {
  return LANGSON_TENANTS[(__VU - 1) % LANGSON_TENANTS.length];
}
