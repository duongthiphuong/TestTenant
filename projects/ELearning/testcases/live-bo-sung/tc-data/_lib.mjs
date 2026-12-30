// Bộ dựng case bổ sung live 24/12. Mỗi bước: «hành động => kết quả». {N} = QA-AUTOTEST <ID> <RUN_ID>
import { chuanHoaCase } from '../../dinh-dang-r100.mjs';
export const LOGIN = 'Đăng nhập alias admin_dongkinh trên https://elearning-dongkinh.ddns.net';
export const LOGIN_SO = 'Đăng nhập alias so_admin_A trên https://elearning-so-gddt.ddns.net';
export const KHONG_LOGIN = 'Không đăng nhập, hoặc đã đăng xuất khỏi https://elearning-dongkinh.ddns.net. Không dùng phiên admin_dongkinh.';
export const KHONG_LOGIN_SO = 'Không đăng nhập, hoặc đã đăng xuất khỏi https://elearning-so-gddt.ddns.net. Không dùng phiên so_admin_A.';
export const KHONG_LOGIN_CONG = 'Không đăng nhập tài khoản cán bộ. Mở cổng công khai khi chưa có phiên đăng nhập.';
export const PTR = (id, truong) => `Chạy theo ${id}; case này chỉ xác nhận form live còn trường «${truong}», không chấm lại`;
export const LOI_TRONG = (o) => `Báo lỗi tại trường «${o}»; giữ nguyên form; không lưu. Câu chữ [PENDING Q-EL-197]`;
export const PEND = (q, t) => `[PENDING ${q}] ghi nhận hành vi live, chưa chấm — ${t}`;
export const DO = (t) => `Đo và chép giá trị UI; không chấm đạt/không đạt (D-31) — ${t}`;
export const CHEP_HS = 'Chép đủ Họ tên, Chức vụ, SĐT, Số QĐ, Ngày QĐ, tên tệp PDF, Tên/URL phần mềm, Tên/URL trang vào biên bản chạy; thiếu ô nào thì ghi tên ô';
export const HOAN_HS = 'Form khớp bản đã chép trước khi sửa (mọi ô và tên tệp PDF). Còn lệch thì ghi CLEANUP_FAILED kèm tên ô lệch. Không tìm 0 dòng trên lưới hồ sơ.';
export const EG_LUU = 'Không lưu được; chép nguyên văn thông báo trên form hoặc ô; tìm tên QA-AUTOTEST của case được 0 dòng. Nếu UI không có câu lỗi: chép trạng thái nút Lưu và giá trị ô';
export const EG_BAT_BUOC = 'Báo lỗi tại đúng trường, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]';
export const EG_BAT_BUOC_LOP = `${EG_BAT_BUOC}. Banner thiếu điểm học còn chặn cả form → Blocked`;
export const EG_NGAY = 'Chép nguyên văn thông báo trên ô hoặc form; không nhận im lặng thành ngày khác. Nếu trình duyệt chặn mà không có câu app: ghi «trình duyệt chặn»';

export function make() {
  const CASES = [];
  let prefix = '';
  let sheet = '';
  let group = '';
  let defPre = LOGIN;
  const SHEETS = {};

  const S = (p, name, pre = LOGIN) => {
    prefix = p;
    sheet = name;
    SHEETS[p] = name;
    defPre = pre;
  };
  const G = (g) => { group = g; };

  function C(id, priority, technique, coverage, caseName, buoc, o = {}) {
    if (!id.startsWith(prefix + '_')) throw new Error(`ID ${id} không thuộc prefix ${prefix}`);
    const ten = `QA-AUTOTEST ${id} <RUN_ID>`;
    const dong = [...buoc];
    if (o.hoanNguyen) {
      dong.push(`Sau case (chạy dù đạt hay không): hoàn nguyên form hồ sơ đúng bản đã chép trước khi sửa => ${HOAN_HS}`);
    } else if (o.donLuuTru) {
      dong.push(`Sau case (chạy dù đạt hay không): lọc Đã lưu trữ và Đang dùng; tìm «{N}»; xóa hoặc giữ lưu trữ theo UI cho phép; cả hai bộ lọc đều 0 dòng mới kết luận sạch => 0 dòng trên cả hai bộ lọc; không xóa được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi`);
    } else if (o.don) {
      dong.push(`Sau case (chạy dù đạt hay không): dọn ${o.don} mang «{N}», tìm lại theo đúng chuỗi; nếu case validation mà UI vẫn lưu thì dọn dòng mới so với trước case => 0 dòng; không xóa được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi`);
    }
    const thay = (s) => String(s).replaceAll('{N}', ten);
    const thieu = dong.filter((d) => !String(d).includes(' => '));
    if (thieu.length) throw new Error(`${id}: bước thiếu kết quả: ${thieu.join(' | ')}`);
    const cap = dong.map((d) => {
      const i = d.indexOf(' => ');
      return [thay(d.slice(0, i)), thay(d.slice(i + 4))];
    });
    const data = o.data
      ? thay(o.data)
      : ((o.don || o.donLuuTru || o.hoanNguyen) ? `Tạo mới trong case, tiền tố «${ten}», không dùng bản ghi có sẵn` : 'Chỉ đọc màn live; không dùng bản ghi mẫu làm oracle (D-14, R-38)');
    const chuaDn = technique === 'AUTHZ' || o.khongLogin;
    const pre0 = o.preThay
      ? o.preThay
      : chuaDn
        ? (o.cong === 'so' ? KHONG_LOGIN_SO : o.cong === 'portal' ? KHONG_LOGIN_CONG : KHONG_LOGIN)
        : defPre;
    CASES.push(chuanHoaCase({
      group,
      id,
      ref: o.ref || `Live 24/12 · ${prefix} · ${thay(caseName)}`,
      caseName: thay(caseName),
      priority,
      technique,
      coverage,
      prerequisites: [pre0, ...(o.pre || [])].filter(Boolean).map((x) => `- ${thay(x)}`).join('\n'),
      testData: data,
      steps: cap.map((c, i) => `${i + 1}. ${c[0]}`).join('\n'),
      expectedResult: cap.map((c, i) => `${i + 1}. ${c[1]}`).join('\n'),
    }));
  }

  return { CASES, SHEETS, S, G, C };
}

export function idsLienTuc(cases, prefix, n) {
  const got = cases.filter((c) => c.id.startsWith(prefix + '_')).map((c) => c.id);
  if (got.length !== n) throw new Error(`${prefix}: có ${got.length}, cần ${n}`);
  for (let i = 1; i <= n; i++) {
    const id = `${prefix}_${String(i).padStart(2, '0')}`;
    if (got[i - 1] !== id) throw new Error(`${prefix}: lệch ID tại ${got[i - 1]}, cần ${id}`);
  }
}
