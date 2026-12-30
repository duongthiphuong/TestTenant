// Đợt cập nhật R-97 / R-98 / R-99. Blueprint: ../blueprint_r97_r99_20261228.md
// QA duyệt `ok` 30/12/2026. 225 case mới. Không sinh ELR98_40–46.
// {T} = QA-AUTOTEST <ID> <RUN_ID>. Mỗi bước: ['hành động', 'kết quả'].

import { chuanHoaCase } from '../../dinh-dang-r100.mjs';

export const SHEETS = {
  ELR97: 'ELR97 Rời màn về mặc định',
  ELR99: 'ELR99 Trường bắt buộc dấu sao',
  ELR98: 'ELR98 Responsive',
};
export const CASES = [];

const NHANH = {
  EP: 'Lớp tương đương', BVA: 'Giá trị biên', ST: 'Chuyển trạng thái',
  EG: 'Đoán lỗi', CL: 'Đối chiếu',
};
let uc = '', ref0 = '', pre0 = [];
const U = (u, r, p = []) => { uc = u; ref0 = r; pre0 = p; };

const pad = (n) => String(n).padStart(n >= 100 ? 3 : 2, '0');

function C(prefix, n, pri, tech, cov, name, data, steps, o = {}) {
  const id = `${prefix}_${pad(n)}`;
  const f = (s) => String(s).replaceAll('{T}', `QA-AUTOTEST ${id} <RUN_ID>`);
  const all = steps.map((s) => (Array.isArray(s) ? s : [s, 'Ghi nhận kết quả bước này']));
  const pre = [...(o.pre0 ?? pre0), ...(o.pre ?? [])].filter(Boolean);
  if (!o.khongQ01) pre.push('Thiếu tài khoản theo alias → Blocked (Q-EL-01)');
  CASES.push(chuanHoaCase({
    group: o.group || `${uc} › [${tech}] ${NHANH[tech] || tech}`,
    id,
    ref: [ref0, o.ref].filter(Boolean).join('; '),
    caseName: f(name),
    priority: pri,
    technique: tech,
    coverage: cov,
    prerequisites: pre.map((p) => `- ${f(p)}`).join('\n'),
    testData: f(data),
    steps: all.map((s, i) => `${i + 1}. ${f(s[0])}`).join('\n'),
    expectedResult: all.map((s, i) => `${i + 1}. ${f(s[1])}`).join('\n'),
  }));
}

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const CB = 'Đăng nhập CB_A trên domain Trung tâm';
const XA = 'Đăng nhập XA_A (cán bộ UBND xã) trên domain Trung tâm (D-13)';
const TH = 'Đăng nhập THON_A trên domain Trung tâm';
const SO = 'Đăng nhập SO_A trên domain Sở';
const QT = 'Đăng nhập QTHT_A vào cổng quản trị hệ thống';
const DAN = 'Đăng nhập DAN_A trên portal Trung tâm';
const APP_DAN = 'App người dân đã cài trên điện thoại thật; chưa có bản dựng → Blocked (D-30)';
const APP_CB = 'Đăng nhập app cán bộ bằng BGD_A; chưa có bản dựng app → Blocked (D-30)';
const APP_SO = 'Đăng nhập app Sở bằng SO_A; chưa có bản dựng → Blocked (D-30)';
const BUILD = 'Màn chưa có trên bản dựng → Blocked, ghi Spec mismatch';
const Q01 = 'Thiếu tài khoản theo alias → Blocked (Q-EL-01)';
const SAN = 'Sàn chung: không 5xx, không stack trace, không lỗi JS mới';
const DO_R98 = (dk) => `[PENDING D-31] Ghi nhận kèm số đo tại ${dk}: innerWidth × innerHeight thực tế; scrollWidth và clientWidth; nút chính nằm trong viewport; chồng lấn; cắt chữ. ${SAN}`;
const EG_TRONG = (truong) => `Lỗi tại trường «${truong}», giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]`;
const DON = (dt) => [`Sau case (chạy dù đạt hay không): dọn ${dt} mang «{T}», tìm lại theo đúng chuỗi`, '0 bản ghi; không dọn được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi (D-31)'];
const RESP_META = (cat, extra) => [
  `[Responsive] Category: ${cat} · Tier: Mandatory`,
  ...extra,
];
const VP7 = ['1280×590', '320×568', '375×812', '430×932', '768×1024', '1024×768', '1920×1080'];
const ZOOM = ['100%', '110%', '125%', '150%', '200%'];

function tenMan(a) {
  return /^màn\s/i.test(a) ? a.replace(/^màn/i, 'Màn') : `Màn ${a}`;
}
function moMan(a) {
  return /^màn\s/i.test(a) ? `Mở ${a} bằng menu` : `Mở màn ${a} bằng menu`;
}
function quayMan(a) {
  return /^màn\s/i.test(a) ? `Quay lại ${a} bằng menu` : `Quay lại màn ${a} bằng menu`;
}
function sangMan(b) {
  return /^màn\s/i.test(b) ? `Sang ${b} bằng menu hoặc chức năng khác` : `Sang màn ${b} bằng menu hoặc chức năng khác`;
}
function manBMo(b) {
  return /^màn\s/i.test(b) ? `${b.replace(/^màn/i, 'Màn')} mở` : `Màn ${b} mở`;
}

function r97(n, name, o) {
  const loc = o.loc;
  const coTim = o.coTim ?? /ô tìm|từ khóa/.test(loc);
  const parts = loc.split(',').map((s) => s.trim()).filter(Boolean);
  const timParts = parts.filter((p) => /ô tìm|từ khóa/.test(p));
  const locKhac = parts.filter((p) => !/ô tìm|từ khóa/.test(p));
  const oTim = o.oTim || (timParts.join(', ') || (coTim ? loc : ''));
  const coLoc = o.coLoc ?? (locKhac.length > 0 || !coTim);
  const locDoi = o.locDoi || (locKhac.length ? locKhac.join(', ') : loc);
  const mo = moMan(o.a);
  const moKq = `${tenMan(o.a)} mở`;
  const veMac = o.veTab
    ? 'Tab về tab mặc định đã ghi; danh sách như lúc mới mở; trang 1'
    : (coTim
      ? (locKhac.length || o.coLoc
        ? 'Ô tìm trống; mọi bộ lọc về mặc định đã ghi; danh sách như lúc mới mở; trang 1'
        : 'Ô tìm trống; danh sách như lúc mới mở; trang 1')
      : 'Mọi bộ lọc về mặc định đã ghi; danh sách như lúc mới mở; trang 1');
  const steps = coTim
    ? [
        [mo, `${moKq}; có ${loc}. ${o.blocked || BUILD}`],
        [`Ghi mặc định của ô tìm${(locKhac.length || o.coLoc) ? ', từng bộ lọc' : ''} và số dòng danh sách`, `Chép mặc định ô tìm${(locKhac.length || o.coLoc) ? ', bộ lọc' : ''} và số dòng lúc mới mở`],
        (locKhac.length || o.locDoi)
          ? [`Nhập «R97KHONGCO» vào ${oTim}; đổi ${locDoi} sang giá trị khác mặc định`, `Ô tìm chứa «R97KHONGCO»; bộ lọc đã đổi. Bộ lọc không có giá trị khác mặc định → dựng dữ liệu QA-AUTOTEST hoặc Blocked riêng bộ lọc đó`]
          : [`Nhập «R97KHONGCO» vào ${oTim}`, `Ô tìm chứa «R97KHONGCO»`],
        [`Đọc danh sách sau khi lọc`, (locKhac.length || o.coLoc) ? `Danh sách đã lọc theo ô tìm và bộ lọc vừa đặt, hoặc 0 dòng vì «R97KHONGCO»` : `Danh sách đã lọc theo ô tìm vừa đặt, hoặc 0 dòng vì «R97KHONGCO»`],
        [sangMan(o.b), manBMo(o.b)],
        [quayMan(o.a), o.ve || veMac],
      ]
    : [
        [mo, `${moKq}; có ${loc}. ${o.blocked || BUILD}`],
        [`Ghi mặc định từng bộ lọc và số dòng danh sách`, `Chép mặc định bộ lọc và số dòng lúc mới mở`],
        [`Đổi ${loc} sang giá trị khác mặc định`, `Bộ lọc đã đổi. Bộ lọc không có giá trị khác mặc định → dựng dữ liệu QA-AUTOTEST hoặc Blocked riêng bộ lọc đó`],
        [`Đọc danh sách sau khi lọc`, `Danh sách đã lọc theo bộ lọc vừa đặt`],
        [sangMan(o.b), manBMo(o.b)],
        [quayMan(o.a), o.ve || veMac],
      ];
  C('ELR97', n, 'P1', 'CL', 'Positive', name,
    coTim ? `Từ khóa thăm dò «R97KHONGCO»; ${loc}` : `${loc} (không có từ khóa thăm dò)`,
    steps,
    { pre: [o.pre, BUILD, ...(o.preThem || [])].filter(Boolean), ref: o.ref, group: o.group });
}

// ───────── R-97 ─────────
const G97a = 'UC-R97 Rời màn danh sách rồi quay lại › [CL] Web Trung tâm — màn live đã có case';
const G97b = 'UC-R97 Rời màn danh sách rồi quay lại › [CL] Web Trung tâm và Sở — màn live thuộc nửa sau chưa sinh';
const G97c = 'UC-R97 Rời màn danh sách rồi quay lại › [CL] Web khác — theo design và danh mục chức năng';
const G97d = 'UC-R97 Rời màn danh sách rồi quay lại › [CL] App';

U('UC-R97 Rời màn danh sách rồi quay lại', 'R-97; checklist 13.2; mục 20 #16', [BGD]);
r97(1, 'Lớp học: tìm tên, trạng thái, phạm vi lớp rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Lớp học»', b: '«Tổng quan»', loc: 'ô tìm tên lớp, lọc trạng thái, phạm vi lớp', oTim: 'ô tìm tên lớp', locDoi: 'lọc trạng thái và phạm vi lớp', ref: 'nguồn LMLOP_15–17' });
r97(2, 'Chương trình, chủ đề: tìm tên, trạng thái rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Chương trình, chủ đề»', b: '«Tổng quan»', loc: 'ô tìm tên, lọc trạng thái', oTim: 'ô tìm tên', locDoi: 'lọc trạng thái', ref: 'nguồn LMCT_08, LMCT_12' });
r97(3, 'Điểm học tập: tìm tên điểm, trạng thái, thôn rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Điểm học tập»', b: '«Tổng quan»', loc: 'ô tìm tên điểm, lọc trạng thái, thôn', oTim: 'ô tìm tên điểm', locDoi: 'lọc trạng thái, thôn', ref: 'nguồn LMDH_08–11' });
r97(4, 'Lịch học: Từ ngày, Đến ngày, giáo viên, thôn rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Lịch học»', b: '«Tổng quan»', loc: '«Từ ngày», «Đến ngày», giáo viên, thôn', coTim: false, ref: 'nguồn LMLICH_09–10' });
r97(5, 'Đăng ký học: lọc theo lớp rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Đăng ký học»', b: '«Tổng quan»', loc: 'lọc theo lớp', coTim: false, ref: 'nguồn LMDK_07–09' });
r97(6, 'Điểm danh: ngày học, điểm học rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Điểm danh»', b: '«Tổng quan»', loc: 'ngày học, điểm học', coTim: false, ref: 'nguồn LMDD_08–09' });
r97(7, 'Sổ lớp và điểm danh: tìm tên lớp rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Sổ lớp và điểm danh»', b: '«Tổng quan»', loc: 'ô tìm tên lớp', oTim: 'ô tìm tên lớp', ref: 'nguồn LMSL_02–04' });
r97(8, 'Hồ sơ học viên: tìm họ tên, thôn rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Hồ sơ học viên»', b: '«Tổng quan»', loc: 'ô tìm họ tên, lọc thôn', oTim: 'ô tìm họ tên', locDoi: 'lọc thôn', ref: 'nguồn LMHV_03–07' });
r97(9, 'Hồ sơ tự đăng ký: tìm họ tên hoặc SĐT rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Hồ sơ tự đăng ký»', b: '«Tổng quan»', loc: 'ô tìm họ tên hoặc SĐT', oTim: 'ô tìm họ tên hoặc SĐT', ref: 'nguồn LMTDK_05–08' });
r97(10, 'Đơn vị phối hợp: tìm tên đơn vị, loại đơn vị rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Đơn vị phối hợp»', b: '«Tổng quan»', loc: 'ô tìm tên đơn vị, lọc loại đơn vị', oTim: 'ô tìm tên đơn vị', locDoi: 'lọc loại đơn vị', ref: 'nguồn LMDT_07–12' });
r97(11, 'Khảo sát: tìm tên đợt hoặc câu hỏi, trạng thái rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Khảo sát»', b: '«Tổng quan»', loc: 'ô tìm tên đợt hoặc câu hỏi, lọc trạng thái', oTim: 'ô tìm tên đợt hoặc câu hỏi', locDoi: 'lọc trạng thái', ref: 'nguồn LMKS_05–11' });
r97(12, 'Dữ liệu cá nhân: lọc trạng thái rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Dữ liệu cá nhân»', b: '«Tổng quan»', loc: 'lọc trạng thái', coTim: false, ref: 'nguồn LMPR_03–04' });
r97(13, 'Kinh phí: năm, kỳ, loại thu chi rồi sang Tổng quan thì về mặc định', { group: G97a, a: '«Kinh phí»', b: '«Tổng quan»', loc: 'năm, kỳ, loại thu chi', coTim: false, ref: 'nguồn LMKP_05–08' });

U('UC-R97 Rời màn danh sách rồi quay lại', 'R-97; checklist 13.2; mục 20 #16');
r97(14, 'CS6 lớp trực tuyến, kết hợp: năm, hình thức rồi sang Tổng quan thì về mặc định', { group: G97b, pre: BGD, a: 'màn chỉ số CS6 lớp trực tuyến, kết hợp', b: '«Tổng quan»', loc: 'năm, hình thức', coTim: false, ref: 'nguồn CSTL_01' });
r97(15, 'Báo cáo hoạt động Trung tâm: kỳ, năm, chương trình, chủ đề, thôn, giới tính, hình thức, tuổi rồi sang Tổng quan thì về mặc định', { group: G97b, pre: BGD, a: '«Báo cáo hoạt động»', b: '«Tổng quan»', loc: 'kỳ, năm, chương trình, chủ đề, thôn, giới tính, hình thức, tuổi', coTim: false, ref: 'nguồn TTMC_11–13' });
r97(16, 'Thông báo: tìm tiêu đề, loại rồi sang Tổng quan thì về mặc định', { group: G97b, pre: BGD, a: '«Thông báo»', b: '«Tổng quan»', loc: 'ô tìm tiêu đề, lọc loại', oTim: 'ô tìm tiêu đề', locDoi: 'lọc loại', ref: 'nguồn HLT_08' });
r97(17, 'Kho tài liệu: ngày tính, tìm tên, lĩnh vực, bản số, ngôn ngữ, chương trình rồi sang Tổng quan thì về mặc định', { group: G97b, pre: BGD, a: '«Kho tài liệu»', b: '«Tổng quan»', loc: 'ngày tính, ô tìm tên, lĩnh vực, bản số, ngôn ngữ, chương trình', oTim: 'ô tìm tên', locDoi: 'ngày tính, lĩnh vực, bản số, ngôn ngữ, chương trình', ref: 'nguồn HLK_03' });
r97(18, 'Học liệu tỉnh phía Trung tâm: tìm tên, lĩnh vực, chủ đề, ngôn ngữ rồi sang Tổng quan thì về mặc định', { group: G97b, pre: BGD, a: 'màn học liệu tỉnh phía Trung tâm', b: '«Tổng quan»', loc: 'ô tìm tên, lĩnh vực, chủ đề, ngôn ngữ', oTim: 'ô tìm tên', locDoi: 'lĩnh vực, chủ đề, ngôn ngữ', ref: 'nguồn HLN_06' });
r97(19, 'Sở — Tổng quan toàn tỉnh: tìm xã, nhóm xã, khu vực, chip kết quả, sắp xếp rồi sang màn khác trên menu Sở thì về mặc định', { group: G97b, pre: SO, a: '«Tổng quan toàn tỉnh»', b: 'một màn khác trên menu Sở', loc: 'ô tìm xã, nhóm xã, khu vực, chip kết quả, sắp xếp', oTim: 'ô tìm xã', locDoi: 'nhóm xã, khu vực, chip kết quả, sắp xếp', ref: 'nguồn SOTD_02' });
r97(20, 'Sở — Học liệu toàn tỉnh: tìm kiếm rồi sang Tổng quan Sở thì về mặc định', { group: G97b, pre: SO, a: '«Học liệu toàn tỉnh»', b: '«Tổng quan Sở»', loc: 'ô tìm kiếm', oTim: 'ô tìm kiếm', ref: 'nguồn HLS_01' });
r97(21, 'Sở — Mẫu của tỉnh: tìm mẫu rồi sang Tổng quan Sở thì về mặc định', { group: G97b, pre: SO, a: '«Mẫu của tỉnh»', b: '«Tổng quan Sở»', loc: 'ô tìm mẫu', oTim: 'ô tìm mẫu', ref: 'nguồn HLS_13' });
r97(22, 'Sở — Giảng viên dùng chung: tìm lĩnh vực rồi sang Tổng quan Sở thì về mặc định', { group: G97b, pre: SO, a: '«Giảng viên dùng chung»', b: '«Tổng quan Sở»', loc: 'ô tìm lĩnh vực', oTim: 'ô tìm lĩnh vực', ref: 'nguồn SOBC_06' });

r97(23, 'Tài khoản đơn vị: tìm trong danh sách, đơn vị, vai trò, trạng thái, chip cấp rồi sang màn khác trên menu thì về mặc định', { group: G97c, pre: QT, a: '«Tài khoản đơn vị»', b: 'một màn khác trên menu', loc: 'ô tìm trong danh sách, đơn vị, vai trò, trạng thái, chip cấp', oTim: 'ô tìm trong danh sách', locDoi: 'đơn vị, vai trò, trạng thái, chip cấp', ref: 'nguồn UIWA_11' });
r97(24, 'AdminCenter — Nhánh tỉnh: tìm trong danh sách, giai đoạn, tình trạng rồi sang màn khác trên menu AdminCenter thì về mặc định', { group: G97c, pre: 'Đăng nhập tài khoản AdminCenter khi Q-EL-194 có domain và tài khoản', a: '«Nhánh tỉnh»', b: 'một màn khác trên menu AdminCenter', loc: 'ô tìm trong danh sách, giai đoạn, tình trạng', oTim: 'ô tìm trong danh sách', locDoi: 'giai đoạn, tình trạng', ref: 'nguồn UIWAC_01; Q-EL-194', blocked: 'Q-EL-194 chưa có domain và tài khoản → Blocked', preThem: ['Q-EL-194 chưa có domain → Blocked, không Failed'] });
r97(25, 'Portal Trung tâm — Khóa học: tìm khóa học, bộ lọc, sắp xếp rồi sang Tin tức thì về mặc định', { group: G97c, pre: 'Portal Trung tâm, chưa đăng nhập hoặc DAN_A', a: 'trang «Khóa học»', b: '«Tin tức»', loc: 'ô tìm khóa học, bộ lọc, sắp xếp', oTim: 'ô tìm khóa học', locDoi: 'bộ lọc, sắp xếp', ref: 'nguồn HLC_03, UIWKH_05' });
r97(26, 'Portal Trung tâm — Tin tức: tab loại tin rồi sang Khóa học thì về mặc định', { group: G97c, pre: 'Portal Trung tâm, chưa đăng nhập', a: 'trang «Tin tức»', b: '«Khóa học»', loc: 'tab loại tin (coi như bộ lọc)', coTim: false, veTab: true, ref: 'nguồn UIWTT_02' });
r97(27, 'Cổng Sở — Trang chủ: tab tin, tab khóa học rồi sang trang khác trên menu cổng thì về mặc định', { group: G97c, pre: 'Cổng Sở, chưa đăng nhập', a: 'Trang chủ cổng Sở', b: 'một trang khác trên menu cổng', loc: 'tab tin, tab khóa học', coTim: false, veTab: true, ref: 'nguồn UIWSO_06–07' });
r97(28, 'Người dân — Tra cứu tài liệu: từ khóa, lĩnh vực, khóa học, ngôn ngữ rồi sang Trang chủ portal thì về mặc định; ngôn ngữ ghi nhận theo STT 167', { group: G97c, pre: DAN, a: '«Tra cứu tài liệu»', b: '«Trang chủ» portal', loc: 'ô tìm từ khóa, lĩnh vực, khóa học, ngôn ngữ', oTim: 'ô tìm từ khóa', locDoi: 'lĩnh vực, khóa học, ngôn ngữ', ref: 'nguồn HLC_11; STT 167', ve: 'Ô tìm trống; lĩnh vực và khóa học về mặc định đã ghi; danh sách như lúc mới mở; trang 1. Riêng «Ngôn ngữ»: STT 167 hệ thống ghi nhớ ngôn ngữ đã chọn để ưu tiên giới thiệu học liệu — ghi nhận giá trị ngôn ngữ sau khi quay lại và ghi chỗ lệch theo STT 167' });
r97(29, 'Đánh giá của học viên: lớp, giáo viên, chuyên đề rồi sang Tổng quan thì về mặc định', { group: G97c, pre: BGD, a: '«Đánh giá của học viên»', b: '«Tổng quan»', loc: 'lọc lớp, giáo viên, chuyên đề', coTim: false, ref: 'nguồn TTKQ_26' });
r97(30, 'Mời giảng viên cấp tỉnh: lĩnh vực rồi sang Tổng quan thì về mặc định', { group: G97c, pre: BGD, a: '«Mời giảng viên cấp tỉnh»', b: '«Tổng quan»', loc: 'lọc lĩnh vực', coTim: false, ref: 'nguồn TTKH_18' });
r97(31, 'Tìm kiếm Trung tâm: từ khóa, loại kết quả rồi sang Tổng quan thì về mặc định', { group: G97c, pre: BGD, a: '«Tìm kiếm»', b: '«Tổng quan»', loc: 'ô tìm từ khóa, lọc loại kết quả', oTim: 'ô tìm từ khóa', locDoi: 'lọc loại kết quả', ref: 'nguồn TTTI_09' });
r97(32, 'Báo cáo hoạt động xã: chương trình, thôn, giới tính, độ tuổi, hình thức, thời gian rồi sang Tổng quan xã thì về mặc định', { group: G97c, pre: XA, a: '«Báo cáo hoạt động» xã', b: '«Tổng quan xã»', loc: 'chương trình, thôn, giới tính, độ tuổi, hình thức, thời gian', coTim: false, ref: 'nguồn UBBC_01' });
r97(33, 'Tìm kiếm xã: từ khóa, tiêu chí lọc rồi sang Tổng quan xã thì về mặc định', { group: G97c, pre: XA, a: '«Tìm kiếm» xã', b: '«Tổng quan xã»', loc: 'ô tìm từ khóa, tiêu chí lọc', oTim: 'ô tìm từ khóa', locDoi: 'tiêu chí lọc', ref: 'nguồn UBTI_09' });
r97(34, 'Tìm kiếm thôn: từ khóa, tiêu chí lọc rồi sang màn chính của thôn thì về mặc định', { group: G97c, pre: TH, a: '«Tìm kiếm» thôn', b: 'màn chính của thôn', loc: 'ô tìm từ khóa, tiêu chí lọc', oTim: 'ô tìm từ khóa', locDoi: 'tiêu chí lọc', ref: 'nguồn THTI_08' });
r97(35, 'Sở — Báo cáo toàn tỉnh: kỳ, xã, khu vực rồi sang Tổng quan Sở thì về mặc định', { group: G97c, pre: SO, a: '«Báo cáo toàn tỉnh»', b: '«Tổng quan Sở»', loc: 'kỳ, xã, khu vực', coTim: false, ref: 'nguồn SOBC_03' });
r97(36, 'Nhật ký hệ thống: thời gian, người thực hiện rồi sang màn khác trên menu quản trị thì về mặc định', { group: G97c, pre: QT, a: '«Nhật ký hệ thống»', b: 'một màn khác trên menu quản trị', loc: 'thời gian, người thực hiện', coTim: false, ref: 'nguồn QTDL_01' });

r97(37, 'App dân — Tin tức: từ khóa, chip chuyên mục rồi sang Trang chủ thì về mặc định', { group: G97d, pre: APP_DAN, a: '«Tin tức»', b: '«Trang chủ»', loc: 'ô tìm từ khóa, chip chuyên mục', oTim: 'ô tìm từ khóa', locDoi: 'chip chuyên mục', ref: 'nguồn UIDTC_36' });
r97(38, 'App dân — Lớp học: tìm và lọc theo STT 157 rồi sang Trang chủ thì về mặc định', { group: G97d, pre: APP_DAN, a: '«Lớp học»', b: '«Trang chủ»', loc: 'ô tìm và bộ lọc theo STT 157', oTim: 'ô tìm', locDoi: 'bộ lọc theo STT 157', coLoc: true, ref: 'nguồn UIDLP_15; STT 157', blocked: 'Design chưa vẽ ô tìm. Không có ô tìm và bộ lọc → Blocked, Spec mismatch (STT 157)', preThem: ['Không có ô tìm và bộ lọc → Blocked Spec mismatch STT 157'] });
r97(39, 'App dân — Khóa học của tôi: tìm khóa học của tôi rồi sang Cá nhân thì về mặc định', { group: G97d, pre: APP_DAN, a: '«Khóa học của tôi»', b: '«Cá nhân»', loc: 'ô tìm khóa học của tôi', oTim: 'ô tìm khóa học của tôi', ref: 'nguồn UIDHT_01' });
r97(40, 'App dân — Lịch sử học tập: tìm khóa học đã tham gia rồi sang Cá nhân thì về mặc định', { group: G97d, pre: APP_DAN, a: '«Lịch sử học tập»', b: '«Cá nhân»', loc: 'ô tìm khóa học đã tham gia', oTim: 'ô tìm khóa học đã tham gia', ref: 'nguồn UIDKQ_22' });
r97(41, 'App Trung tâm — Khoá học: từ khóa, chip trạng thái rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: '«Khoá học»', b: '«Quản lý»', loc: 'ô tìm từ khóa, chip trạng thái', oTim: 'ô tìm từ khóa', locDoi: 'chip trạng thái', ref: 'nguồn UITKH_01' });
r97(42, 'App Trung tâm — Lớp trong chi tiết khoá: tìm lớp rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: 'tab lớp trong chi tiết khoá', b: '«Quản lý»', loc: 'ô tìm lớp', oTim: 'ô tìm lớp', ref: 'nguồn UITKH_43' });
r97(43, 'App Trung tâm — Học viên trong chi tiết lớp: ô tìm tab Học viên rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: 'tab «Học viên» trong chi tiết lớp', b: '«Quản lý»', loc: 'ô tìm kiếm tab Học viên', oTim: 'ô tìm kiếm tab Học viên', ref: 'nguồn UITLH_03' });
r97(44, 'App Trung tâm — Điểm danh: ba bộ lọc trạng thái rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: '«Điểm danh»', b: '«Quản lý»', loc: 'ba bộ lọc trạng thái', coTim: false, ref: 'nguồn UITDD_08' });
r97(45, 'App Trung tâm — Thẻ QR: ô tìm thẻ rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: '«Thẻ QR»', b: '«Quản lý»', loc: 'ô tìm thẻ', oTim: 'ô tìm thẻ', ref: 'nguồn UITDD_25' });
r97(46, 'App Trung tâm — Đăng ký học: tìm, lọc lớp rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: '«Đăng ký học»', b: '«Quản lý»', loc: 'ô tìm, lọc lớp', oTim: 'ô tìm', locDoi: 'lọc lớp', ref: 'nguồn UITDK_03' });
r97(47, 'App Trung tâm — Hồ sơ học viên: tìm, chip thôn, không có điện thoại thông minh rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: '«Hồ sơ học viên»', b: '«Quản lý»', loc: 'ô tìm, chip thôn, ô «Không có điện thoại thông minh»', oTim: 'ô tìm', locDoi: 'chip thôn, ô «Không có điện thoại thông minh»', ref: 'nguồn UITHV_01' });
r97(48, 'App Trung tâm — Khảo sát: tìm, tab trạng thái rồi sang Quản lý thì về mặc định', { group: G97d, pre: APP_CB, a: '«Khảo sát»', b: '«Quản lý»', loc: 'ô tìm, tab trạng thái', oTim: 'ô tìm', locDoi: 'tab trạng thái', ref: 'nguồn UITKS_01' });
r97(49, 'App Sở — Tổng quan: chip khu vực, nhóm xã rồi sang Lớp liên xã thì về mặc định', { group: G97d, pre: APP_SO, a: '«Tổng quan» Sở', b: '«Lớp liên xã»', loc: 'chip khu vực, nhóm xã', coTim: false, ref: 'nguồn UISTQ_04' });
r97(50, 'App Sở — Danh sách xã: tìm xã, chip trạng thái, khu vực, nhóm, sắp xếp rồi sang Tổng quan thì về mặc định', { group: G97d, pre: APP_SO, a: '«Danh sách xã»', b: '«Tổng quan»', loc: 'ô tìm xã, chip trạng thái, khu vực, nhóm, sắp xếp', oTim: 'ô tìm xã', locDoi: 'chip trạng thái, khu vực, nhóm, sắp xếp', ref: 'nguồn UISXA_05' });
r97(51, 'App Sở — Lớp liên xã: tìm tên lớp hoặc giảng viên rồi sang Tổng quan thì về mặc định', { group: G97d, pre: APP_SO, a: '«Lớp liên xã»', b: '«Tổng quan»', loc: 'ô tìm tên lớp hoặc giảng viên', oTim: 'ô tìm tên lớp hoặc giảng viên', ref: 'nguồn UISLL_04' });

// ───────── R-99 ─────────
const formTen = (f) => String(f).replace(/^form\s+/i, '');
const LOP_MO = 'BGD_A tạo và công bố lớp «{T}» hình thức Trực tiếp, sĩ số 20, khai giảng ngày mai; lớp đang mở đăng ký. Không tạo được lớp → Blocked, chép lý do';
const SDT_THU = 'Số điện thoại: số điện thoại giả do QA cấp cho đợt test (không phải số của người thật), chưa dùng';
const GF99 = (ten) => `UC-R99 Trường bắt buộc và dấu * › [CL/EG] ${ten}`;

function doiChieu(n, pri, name, o) {
  const steps = [
    [`Mở form ${formTen(o.form)}`, `Form mở. ${o.blocked || BUILD}`],
    [`Liệt kê mọi trường có dấu * trên giao diện`, `Chép đủ danh sách trường có *`],
    [`So danh sách * với tài liệu: ${o.taiLieu}`, `Trường tài liệu ghi bắt buộc mà thiếu * → Failed. Trường tài liệu ghi không bắt buộc mà có * → Failed. Trường * mới xuất hiện mà chưa có case bỏ trống → ghi lại để bổ sung. ${o.ghiChu || ''}`],
  ];
  if (o.don) steps.push(DON(o.don));
  C('ELR99', n, pri, 'CL', 'Output conformance', name,
    'Chỉ đọc form; không lưu',
    steps,
    { pre: [o.pre, BUILD, ...(o.preThem || [])].filter(Boolean), ref: o.ref, group: o.group });
}

function boTrong(n, pri, name, o) {
  const luu = o.luu || '«Lưu»';
  const chon = !!o.chon;
  const sdt = !!o.sdt;
  const dien2 = chon
    ? `Để trống riêng «${o.truong}» nếu control cho xóa; điền hợp lệ mọi trường * còn lại ${sdt ? ': số điện thoại thử chưa dùng, các ô chữ dùng «{T}»' : 'bằng «{T}»'}`
    : `Để trống riêng «${o.truong}»; điền hợp lệ mọi trường * còn lại ${sdt ? ': số điện thoại thử chưa dùng, các ô chữ dùng «{T}»' : 'bằng dữ liệu «{T}»'}`;
  const kq2 = chon
    ? `Chỉ «${o.truong}» trống. Nếu droplist có giá trị sẵn và không xóa trống được: chép giá trị đang hiện, chỉ kiểm dấu *, ghi nhận, dừng case ở bước này, không bấm ${luu}`
    : `Chỉ «${o.truong}» trống; các trường khác đã có giá trị hợp lệ`;
  const buoc3 = chon
    ? [`Chỉ chạy khi bước 2 đã để trống được «${o.truong}»: bấm ${luu}`, EG_TRONG(o.truong)]
    : [`Bấm ${luu}`, EG_TRONG(o.truong)];
  const data = sdt
    ? `Bỏ trống riêng «${o.truong}»; ${SDT_THU}\nHọ tên / địa chỉ nếu có: «{T}»\nTạo mới trong case, tiền tố «{T}», không dùng bản ghi có sẵn`
    : `Bỏ trống riêng «${o.truong}»; các trường khác hợp lệ, tiền tố «{T}»\nTạo mới trong case, tiền tố «{T}», không dùng bản ghi có sẵn`;
  C('ELR99', n, pri, 'EG', 'Validation', name, data,
    [
      [`Mở form ${formTen(o.form)}`, `Form mở. ${o.blocked || BUILD}`],
      [dien2, kq2],
      buoc3,
      [`Đối chứng: điền đủ «${o.truong}» hợp lệ rồi bấm ${luu}`, `Lưu hoặc gửi được (đối chứng). Không lưu được vì lý do khác trường đang kiểm → Blocked, chép nguyên văn`],
      DON(o.don || 'bản ghi do case tạo'),
    ],
    { pre: [o.pre, BUILD, ...(o.preThem || [])].filter(Boolean), ref: o.ref, group: o.group });
}

function formAn(n, name, o) {
  C('ELR99', n, 'P2', 'CL', 'Output conformance', name,
    'Dữ liệu «{T}» khi bỏ trống từng trường *\nTạo mới trong case, tiền tố «{T}», không dùng bản ghi có sẵn',
    [
      [`Mở form ${formTen(o.form)}`, `Form mở. ${o.blocked || BUILD}`],
      [`Liệt kê mọi trường có dấu * trên giao diện và so với tài liệu (${o.nguon})`, `Chép danh sách *. Trường tài liệu ghi bắt buộc mà thiếu * → Failed. Trường tài liệu ghi không bắt buộc mà có * → Failed. ${o.ghiChu || ''}`],
      [`Bỏ trống lần lượt từng trường * chưa có case bỏ trống; mỗi lần chỉ một trường, các trường khác hợp lệ «{T}»; bấm lưu hoặc gửi`, `Mỗi lần: lỗi tại đúng trường đang trống, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Câu chữ [PENDING Q-EL-197]. Trường * đã có case riêng thì bỏ qua`],
      DON(o.don || 'bản ghi do case tạo'),
    ],
    { pre: [o.pre, BUILD, ...(o.preThem || [])].filter(Boolean), ref: o.ref, group: o.group });
}

const G99a = 'UC-R99 Trường bắt buộc và dấu * › [CL] Web live đã có case';
const G99bCL = 'UC-R99 Trường bắt buộc và dấu * › [CL] Web live nửa sau — trường * đã biết';
const G99bEG = 'UC-R99 Trường bắt buộc và dấu * › [EG] Web live nửa sau — trường * đã biết';
const G99cCL = 'UC-R99 Trường bắt buộc và dấu * › [CL] Portal và đăng nhập web';
const G99cEG = 'UC-R99 Trường bắt buộc và dấu * › [EG] Portal và đăng nhập web';
const G99dCL = 'UC-R99 Trường bắt buộc và dấu * › [CL] App người dân';
const G99dEG = 'UC-R99 Trường bắt buộc và dấu * › [EG] App người dân';
const G99eCL = 'UC-R99 Trường bắt buộc và dấu * › [CL] App Trung tâm';
const G99eEG = 'UC-R99 Trường bắt buộc và dấu * › [EG] App Trung tâm';
const G99f = 'UC-R99 Trường bắt buộc và dấu * › [CL] Form chưa biết danh sách trường *';

U('UC-R99 Trường bắt buộc và dấu *', 'R-99; checklist mục 1, mục 20 #17', [BGD]);
doiChieu(1, 'P2', 'Đối chiếu dấu * — Tạo lớp: 7 trường *; Hình thức bắt buộc theo STT 12', { group: G99a, form: '«Tạo lớp»', taiLieu: 'Tên lớp, Chương trình, Thôn tổ chức, Ngày khai giảng, Ngày kết thúc, Sĩ số tối đa và Hình thức. Hình thức bắt buộc theo STT 12 dù form live đang chọn sẵn', ref: 'LMLOP_02; STT 12; D-31 Q-EL-63' });
doiChieu(2, 'P2', 'Đối chiếu dấu * — Thêm chương trình: Tên chương trình *', { group: G99a, form: '«Thêm chương trình»', taiLieu: '«Tên chương trình» bắt buộc', ref: 'LMCT' });
doiChieu(3, 'P2', 'Đối chiếu dấu * — Thêm đơn vị phối hợp: Tên đơn vị *, Loại đơn vị *; 4 ô Tùy chọn không có *', { group: G99a, form: '«Thêm đơn vị»', taiLieu: '«Tên đơn vị», «Loại đơn vị» bắt buộc; 4 ô Tùy chọn không có *', ref: 'LMDT' });
doiChieu(4, 'P2', 'Đối chiếu dấu * — Lập kế hoạch: 7 trường *', { group: G99a, form: '«Lập kế hoạch»', taiLieu: 'Tên kế hoạch, Chuyên đề, Thời gian dự kiến, Điểm học tập, Kinh phí dự kiến, Số học viên dự kiến, Năm', ref: 'LMKH_08–14' });
doiChieu(5, 'P2', 'Đối chiếu dấu * — Tạo khảo sát: 5 trường *', { group: G99a, form: '«Tạo khảo sát»', taiLieu: 'Tên đợt, Câu hỏi, Từ ngày, Đến ngày, Thôn tham gia', ref: 'LMKS' });
doiChieu(6, 'P2', 'Đối chiếu dấu * — Thêm khoản kinh phí: 4 trường * ở Khoản thu và các trường tương ứng ở Khoản chi', { group: G99a, form: '«Thêm khoản»', taiLieu: 'Khoản thu: Nguồn thu, Số tiền, Ngày, Nội dung. Khoản chi: các trường tương ứng cũng có *', ref: 'LMKP' });
doiChieu(7, 'P2', 'Đối chiếu dấu * — Hồ sơ Trung tâm: ba ô liên hệ bắt buộc có điều kiện', { group: G99a, form: '«Hồ sơ Trung tâm»', taiLieu: 'Họ tên, Chức vụ, SĐT công khai: bắt buộc có điều kiện (điền cả ba hoặc trống cả ba theo câu live)', ref: 'LMHS_09, LMHS_52' });

U('UC-R99 Trường bắt buộc và dấu *', 'R-99');
const G99_HT = GF99('Hỗ trợ');
const G99_TH = GF99('Tự học');
const G99_KT = GF99('Kho tài liệu');
const G99_BC = GF99('Báo cáo hoạt động');
const G99_HK = GF99('Yêu cầu hậu kiểm');
const G99_HL = GF99('Học liệu Sở');
const G99_NN = GF99('Ngôn ngữ');
const G99_MAU = GF99('Mẫu của tỉnh');
const G99_GV = GF99('Giảng viên');
const G99_DKTK = GF99('Portal đăng ký tài khoản');
const G99_DKL = GF99('Portal đăng ký lớp');
const G99_DN = GF99('Portal đăng nhập');
const G99_SSO = GF99('SSO cán bộ');
const G99_TKAPP = GF99('App dân tạo tài khoản');
const G99_DKAPP = GF99('App dân đăng ký lớp');
const G99_DNAPP = GF99('App đăng nhập');
const G99_KH = GF99('Tạo khoá học');
const G99_BG = GF99('Soạn bài giảng');
const G99_LOP = GF99('Form lớp');
const G99_BUOI = GF99('Chỉnh sửa buổi học');
const G99_HV = GF99('Thêm học viên');
const G99_EX = GF99('Nhập Excel');
const G99_DIEM = GF99('Nhập điểm kiểm tra');
const G99_BT = GF99('Tạo bài kiểm tra');
const G99_KS = GF99('Tạo đợt khảo sát');
const PRE_LOP_PORTAL = [LOP_MO, 'DAN_A đã đăng nhập; mở phiếu đăng ký đúng lớp «{T}»'];
const PRE_LOP_APP = [LOP_MO, 'DAN_A đã đăng nhập app; mở phiếu đăng ký đúng lớp «{T}»'];
const DON_DKL = 'đăng ký (nếu lỡ gửi) rồi lớp rồi dữ liệu lớp';

doiChieu(8, 'P2', 'Đối chiếu dấu * — Hỗ trợ: Tiêu đề *, Mô tả *', { group: G99_HT, pre: BGD, form: '«Hỗ trợ» (Trung tâm; form dùng chung với xã, thôn)', taiLieu: '«Tiêu đề», «Mô tả» bắt buộc', ref: 'STT 63, 86; D-33 Q-EL-143' });
boTrong(9, 'P1', 'Hỗ trợ: bỏ trống riêng «Tiêu đề» → lỗi tại trường, không lưu', { group: G99_HT, pre: BGD, form: '«Hỗ trợ»', truong: 'Tiêu đề', luu: '«Gửi»', don: 'yêu cầu hỗ trợ', ref: 'R-99' });
boTrong(10, 'P1', 'Hỗ trợ: bỏ trống riêng «Mô tả» → lỗi tại trường, không lưu', { group: G99_HT, pre: BGD, form: '«Hỗ trợ»', truong: 'Mô tả', luu: '«Gửi»', don: 'yêu cầu hỗ trợ', ref: 'R-99' });
doiChieu(11, 'P2', 'Đối chiếu dấu * — Tự học: Tên khóa học mới *', { group: G99_TH, pre: BGD, form: 'tạo «Tên khóa học mới»', taiLieu: '«Tên khóa học mới» bắt buộc', ref: 'TTTI' });
boTrong(12, 'P1', 'Tự học: bỏ trống riêng «Tên khóa học mới» → lỗi tại trường, không lưu', { group: G99_TH, pre: BGD, form: 'tạo khóa tự học', truong: 'Tên khóa học mới', don: 'khóa tự học', ref: 'R-99' });
doiChieu(13, 'P2', 'Đối chiếu dấu * — Kho tài liệu: Tên *, Lĩnh vực *, Ngôn ngữ *', { group: G99_KT, pre: CB, form: 'thêm tài liệu «Kho tài liệu»', taiLieu: '«Tên», «Lĩnh vực», «Ngôn ngữ» bắt buộc', ref: 'HLK; STT 31' });
boTrong(14, 'P1', 'Kho tài liệu: bỏ trống riêng «Tên» → lỗi tại trường, không lưu', { group: G99_KT, pre: CB, form: '«Kho tài liệu»', truong: 'Tên', don: 'tài liệu', ref: 'R-99' });
boTrong(15, 'P1', 'Kho tài liệu: bỏ trống riêng «Lĩnh vực» → lỗi tại trường, không lưu', { group: G99_KT, pre: CB, form: '«Kho tài liệu»', truong: 'Lĩnh vực', don: 'tài liệu', chon: true, ref: 'R-99' });
boTrong(16, 'P1', 'Kho tài liệu: bỏ trống riêng «Ngôn ngữ» → lỗi tại trường, không lưu', { group: G99_KT, pre: CB, form: '«Kho tài liệu»', truong: 'Ngôn ngữ', don: 'tài liệu', chon: true, ref: 'R-99' });
doiChieu(17, 'P2', 'Đối chiếu dấu * — Báo cáo hoạt động: Năm *', { group: G99_BC, pre: BGD, form: '«Báo cáo hoạt động»', taiLieu: '«Năm» bắt buộc', ref: 'TTMC' });
C('ELR99', 18, 'P2', 'EG', 'Validation', 'Báo cáo hoạt động: bỏ trống riêng «Năm» → lỗi tại trường, không xem/xuất được',
  'Bỏ trống riêng «Năm»; các bộ lọc khác giữ mặc định hoặc giá trị hợp lệ đang hiện',
  [
    ['Mở form «Báo cáo hoạt động»', `Form mở. ${BUILD}`],
    ['Để trống riêng «Năm» nếu control cho xóa; các bộ lọc khác giữ mặc định hoặc giá trị hợp lệ đang hiện', 'Chỉ «Năm» trống. Nếu droplist có giá trị sẵn và không xóa trống được: chép giá trị đang hiện, chỉ kiểm dấu *, ghi nhận, dừng case ở bước này, không bấm xem/xuất'],
    ['Chỉ chạy khi bước 2 đã để trống được «Năm»: bấm nút xem hoặc xuất báo cáo', 'Lỗi tại trường «Năm», giữ nguyên form, không mở báo cáo và không tải tệp. Không hiện lỗi hoặc vẫn xem/xuất được → Failed. Chỉ câu chữ là [PENDING Q-EL-197]. Nếu «Năm» có giá trị sẵn và không xóa trống được: chỉ kiểm dấu *, ghi nhận, không bấm xem/xuất'],
    ['Đối chứng: chọn «Năm» hợp lệ đang có trên list rồi bấm xem hoặc xuất', 'Báo cáo hiện hoặc tệp tải được. Không xem được vì lý do khác trường đang kiểm → Blocked, chép nguyên văn'],
    ['Sau case: không tạo bản ghi. Nếu lỡ sinh tệp xuất, xóa tệp mang «{T}»', 'Không tạo bản ghi; tệp xuất mang «{T}» đã xóa nếu lỡ sinh'],
  ],
  { pre: [BGD, BUILD], ref: 'R-99', group: G99_BC });
doiChieu(19, 'P2', 'Đối chiếu dấu * — Sở — Yêu cầu hậu kiểm: 4 trường *', { group: G99_HK, pre: SO, form: 'tạo yêu cầu hậu kiểm', taiLieu: '«Xã và Trung tâm», «Chỉ số», «Năm học bắt đầu», «Nội dung yêu cầu»', ref: 'STT 66' });
boTrong(20, 'P1', 'Sở — Yêu cầu hậu kiểm: bỏ trống riêng «Xã và Trung tâm» → lỗi tại trường, không lưu', { group: G99_HK, pre: SO, form: 'yêu cầu hậu kiểm', truong: 'Xã và Trung tâm', luu: '«Gửi»', don: 'yêu cầu hậu kiểm', chon: true, ref: 'R-99' });
boTrong(21, 'P1', 'Sở — Yêu cầu hậu kiểm: bỏ trống riêng «Chỉ số» → lỗi tại trường, không lưu', { group: G99_HK, pre: SO, form: 'yêu cầu hậu kiểm', truong: 'Chỉ số', luu: '«Gửi»', don: 'yêu cầu hậu kiểm', chon: true, ref: 'R-99' });
boTrong(22, 'P1', 'Sở — Yêu cầu hậu kiểm: bỏ trống riêng «Năm học bắt đầu» → lỗi tại trường, không lưu', { group: G99_HK, pre: SO, form: 'yêu cầu hậu kiểm', truong: 'Năm học bắt đầu', luu: '«Gửi»', don: 'yêu cầu hậu kiểm', chon: true, ref: 'R-99' });
boTrong(23, 'P1', 'Sở — Yêu cầu hậu kiểm: bỏ trống riêng «Nội dung yêu cầu» → lỗi tại trường, không lưu', { group: G99_HK, pre: SO, form: 'yêu cầu hậu kiểm', truong: 'Nội dung yêu cầu', luu: '«Gửi»', don: 'yêu cầu hậu kiểm', ref: 'R-99' });
doiChieu(24, 'P2', 'Đối chiếu dấu * — Sở — Học liệu: 6 trường *', { group: G99_HL, pre: SO, form: 'thêm học liệu Sở', taiLieu: '«Tên», «Nguồn», «Lĩnh vực», «Chủ đề», «Ngôn ngữ», «Địa chỉ HTTPS»', ref: 'HLS; STT 69' });
boTrong(25, 'P1', 'Sở — Học liệu: bỏ trống riêng «Tên» → lỗi tại trường, không lưu', { group: G99_HL, pre: SO, form: 'học liệu Sở', truong: 'Tên', don: 'học liệu', ref: 'R-99' });
boTrong(26, 'P1', 'Sở — Học liệu: bỏ trống riêng «Nguồn» → lỗi tại trường, không lưu', { group: G99_HL, pre: SO, form: 'học liệu Sở', truong: 'Nguồn', don: 'học liệu', chon: true, ref: 'R-99' });
boTrong(27, 'P1', 'Sở — Học liệu: bỏ trống riêng «Lĩnh vực» → lỗi tại trường, không lưu', { group: G99_HL, pre: SO, form: 'học liệu Sở', truong: 'Lĩnh vực', don: 'học liệu', chon: true, ref: 'R-99' });
boTrong(28, 'P1', 'Sở — Học liệu: bỏ trống riêng «Chủ đề» → lỗi tại trường, không lưu', { group: G99_HL, pre: SO, form: 'học liệu Sở', truong: 'Chủ đề', don: 'học liệu', chon: true, ref: 'R-99' });
boTrong(29, 'P1', 'Sở — Học liệu: bỏ trống riêng «Ngôn ngữ» → lỗi tại trường, không lưu', { group: G99_HL, pre: SO, form: 'học liệu Sở', truong: 'Ngôn ngữ', don: 'học liệu', chon: true, ref: 'R-99' });
boTrong(30, 'P1', 'Sở — Học liệu: bỏ trống riêng «Địa chỉ HTTPS» → lỗi tại trường, không lưu', { group: G99_HL, pre: SO, form: 'học liệu Sở', truong: 'Địa chỉ HTTPS', don: 'học liệu', ref: 'R-99' });
doiChieu(31, 'P2', 'Đối chiếu dấu * — Sở — Ngôn ngữ: Mã *, Tên *', { group: G99_NN, pre: SO, form: 'thêm ngôn ngữ', taiLieu: '«Mã», «Tên» bắt buộc', ref: 'D-31 Q-EL-111' });
boTrong(32, 'P1', 'Sở — Ngôn ngữ: bỏ trống riêng «Mã» → lỗi tại trường, không lưu', { group: G99_NN, pre: SO, form: 'ngôn ngữ', truong: 'Mã', don: 'ngôn ngữ', ref: 'R-99' });
boTrong(33, 'P1', 'Sở — Ngôn ngữ: bỏ trống riêng «Tên» → lỗi tại trường, không lưu', { group: G99_NN, pre: SO, form: 'ngôn ngữ', truong: 'Tên', don: 'ngôn ngữ', ref: 'R-99' });
doiChieu(34, 'P2', 'Đối chiếu dấu * — Sở — Mẫu của tỉnh: Tên *, Chuyên đề *', { group: G99_MAU, pre: SO, form: '«Ban hành mẫu»', taiLieu: '«Tên», «Chuyên đề» bắt buộc', ref: 'HLS_17; STT 71' });
boTrong(35, 'P1', 'Sở — Mẫu của tỉnh: bỏ trống riêng «Tên» → lỗi tại trường, không lưu', { group: G99_MAU, pre: SO, form: '«Ban hành mẫu»', truong: 'Tên', luu: '«Ban hành»', don: 'mẫu', ref: 'R-99' });
boTrong(36, 'P1', 'Sở — Mẫu của tỉnh: bỏ trống riêng «Chuyên đề» → lỗi tại trường, không lưu', { group: G99_MAU, pre: SO, form: '«Ban hành mẫu»', truong: 'Chuyên đề', luu: '«Ban hành»', don: 'mẫu', chon: true, ref: 'R-99' });
doiChieu(37, 'P2', 'Đối chiếu dấu * — Sở — Giảng viên: Họ tên *, Đơn vị *, Lĩnh vực *', { group: G99_GV, pre: SO, form: 'thêm giảng viên dùng chung', taiLieu: '«Họ tên», «Đơn vị», «Lĩnh vực» bắt buộc', ref: 'SOBC' });
boTrong(38, 'P1', 'Sở — Giảng viên: bỏ trống riêng «Họ tên» → lỗi tại trường, không lưu', { group: G99_GV, pre: SO, form: 'giảng viên dùng chung', truong: 'Họ tên', don: 'giảng viên', ref: 'R-99' });
boTrong(39, 'P1', 'Sở — Giảng viên: bỏ trống riêng «Đơn vị» → lỗi tại trường, không lưu', { group: G99_GV, pre: SO, form: 'giảng viên dùng chung', truong: 'Đơn vị', don: 'giảng viên', chon: true, ref: 'R-99' });
boTrong(40, 'P1', 'Sở — Giảng viên: bỏ trống riêng «Lĩnh vực» → lỗi tại trường, không lưu', { group: G99_GV, pre: SO, form: 'giảng viên dùng chung', truong: 'Lĩnh vực', don: 'giảng viên', chon: true, ref: 'R-99' });

boTrong(41, 'P1', 'Portal — Đăng ký tài khoản: bỏ trống riêng «Tỉnh, thành phố» → lỗi tại trường, không lưu', { group: G99_DKTK, pre: 'Portal Trung tâm, chưa đăng nhập', form: 'đăng ký tài khoản portal', truong: 'Tỉnh, thành phố', luu: '«Đăng ký»', don: 'tài khoản nếu lỡ tạo', chon: true, sdt: true, ref: 'STT 87; R-99' });
boTrong(42, 'P1', 'Portal — Đăng ký tài khoản: bỏ trống riêng «Thôn, bản, tổ dân phố» → lỗi tại trường, không lưu', { group: G99_DKTK, pre: 'Portal Trung tâm, chưa đăng nhập', form: 'đăng ký tài khoản portal', truong: 'Thôn, bản, tổ dân phố', luu: '«Đăng ký»', don: 'tài khoản nếu lỡ tạo', chon: true, sdt: true, ref: 'STT 87; R-99' });
doiChieu(43, 'P2', 'Đối chiếu dấu * — Portal — Đăng ký lớp học: Họ và tên, Số điện thoại, Xã, Thôn, ô đồng ý', { group: G99_DKL, pre: DAN, form: 'phiếu «Đăng ký lớp học» portal', taiLieu: '«Họ và tên», «Số điện thoại», «Xã, phường», «Thôn, bản, tổ dân phố» và ô đồng ý xử lý dữ liệu có *. Số điện thoại chỉ đọc: chỉ kiểm dấu *, không bỏ trống', ref: 'D-33 Q-EL-73; UIWCH', preThem: PRE_LOP_PORTAL, don: DON_DKL });
boTrong(44, 'P1', 'Portal — Đăng ký lớp học: bỏ trống riêng «Họ và tên» → lỗi tại trường, không lưu', { group: G99_DKL, pre: DAN, form: 'phiếu đăng ký lớp học portal', truong: 'Họ và tên', luu: '«Gửi đăng ký»', don: DON_DKL, sdt: true, preThem: PRE_LOP_PORTAL, ref: 'R-99' });
boTrong(45, 'P1', 'Portal — Đăng ký lớp học: bỏ trống riêng «Xã, phường» → lỗi tại trường, không lưu', { group: G99_DKL, pre: DAN, form: 'phiếu đăng ký lớp học portal', truong: 'Xã, phường', luu: '«Gửi đăng ký»', don: DON_DKL, chon: true, sdt: true, preThem: PRE_LOP_PORTAL, ref: 'R-99' });
boTrong(46, 'P1', 'Portal — Đăng ký lớp học: bỏ trống riêng «Thôn, bản, tổ dân phố» → lỗi tại trường, không lưu', { group: G99_DKL, pre: DAN, form: 'phiếu đăng ký lớp học portal', truong: 'Thôn, bản, tổ dân phố', luu: '«Gửi đăng ký»', don: DON_DKL, chon: true, sdt: true, preThem: PRE_LOP_PORTAL, ref: 'R-99' });
doiChieu(47, 'P2', 'Đối chiếu dấu * — Portal — Đăng nhập người dân: Số điện thoại có * (checklist 21)', { group: G99_DN, pre: 'Portal Trung tâm, chưa đăng nhập', form: 'đăng nhập người dân', taiLieu: 'checklist 21 yêu cầu dấu * thống nhất trên «Số điện thoại»', ghiChu: 'Prototype/design không vẽ *; chấm theo checklist 21, không theo design.', ref: 'checklist 21' });
doiChieu(48, 'P2', 'Đối chiếu dấu * — SSO cán bộ: Tên đăng nhập và Mật khẩu có * thống nhất (checklist 21)', { group: G99_SSO, pre: 'Mở trang SSO cán bộ, chưa đăng nhập', form: 'SSO cán bộ', taiLieu: 'checklist 21 yêu cầu «Tên đăng nhập» và «Mật khẩu» có * thống nhất', ghiChu: 'Design không vẽ *; chấm theo checklist 21.', ref: 'checklist 21' });
C('ELR99', 49, 'P1', 'EG', 'Validation', 'SSO cán bộ: bỏ trống riêng «Tên đăng nhập» → lỗi tại trường, không vào hệ thống',
  'Tên đăng nhập để trống; Mật khẩu của alias BGD_A theo account.md (không ghi mật khẩu trần)',
  [
    ['Mở form SSO cán bộ', `Form mở. ${BUILD}`],
    ['Để trống riêng «Tên đăng nhập»; nhập mật khẩu của BGD_A', 'Chỉ «Tên đăng nhập» trống'],
    ['Bấm «Đăng nhập»', 'Lỗi tại trường «Tên đăng nhập», giữ form, không vào được hệ thống. Không hiện lỗi hoặc vẫn vào được → Failed. Câu chữ [PENDING Q-EL-197]'],
    ['Đối chứng: nhập tên đăng nhập BGD_A và mật khẩu BGD_A, bấm «Đăng nhập»', 'Vào được trang sau đăng nhập của BGD_A'],
    ['Sau case: đăng xuất. Không tạo bản ghi', 'Đã đăng xuất; không tạo bản ghi'],
  ],
  { pre: ['Mở trang SSO, chưa đăng nhập', BUILD], ref: 'checklist 21; R-99', group: G99_SSO });
C('ELR99', 50, 'P1', 'EG', 'Validation', 'SSO cán bộ: bỏ trống riêng «Mật khẩu» → lỗi tại trường, không vào hệ thống',
  'Mật khẩu để trống; tên đăng nhập alias BGD_A theo account.md',
  [
    ['Mở form SSO cán bộ', `Form mở. ${BUILD}`],
    ['Nhập tên đăng nhập BGD_A; để trống riêng «Mật khẩu»', 'Chỉ «Mật khẩu» trống'],
    ['Bấm «Đăng nhập»', 'Lỗi tại trường «Mật khẩu», giữ form, không vào được hệ thống. Không hiện lỗi hoặc vẫn vào được → Failed. Câu chữ [PENDING Q-EL-197]'],
    ['Đối chứng: nhập tên đăng nhập BGD_A và mật khẩu BGD_A, bấm «Đăng nhập»', 'Vào được trang sau đăng nhập của BGD_A'],
    ['Sau case: đăng xuất. Không tạo bản ghi', 'Đã đăng xuất; không tạo bản ghi'],
  ],
  { pre: ['Mở trang SSO, chưa đăng nhập', BUILD], ref: 'checklist 21; R-99', group: G99_SSO });

boTrong(51, 'P1', 'App dân — Tạo tài khoản: bỏ trống riêng «Số điện thoại» → lỗi tại trường, không lưu', { group: G99_TKAPP, pre: APP_DAN, form: '«Tạo tài khoản» app dân', truong: 'Số điện thoại', luu: '«Đăng ký»', don: 'tài khoản nếu lỡ tạo', sdt: true, ref: 'R-99' });
doiChieu(52, 'P2', 'Đối chiếu dấu * — App dân — Đăng ký lớp học: 5 trường * và ô đồng ý; Q-EL-162', { group: G99_DKAPP, pre: APP_DAN, form: '«Đăng ký lớp học» app dân', taiLieu: '«Họ và tên», «Ngày sinh», «Số điện thoại», «Xã, phường», «Thôn, bản, tổ dân phố» và ô đồng ý xử lý dữ liệu có *. «Số điện thoại» chỉ đọc: chỉ kiểm dấu *, không bỏ trống. Địa chỉ / Ghi chú không có *', ghiChu: 'Q-EL-162: màn form đăng ký lớp có còn dùng; không mở được form → Blocked.', preThem: ['Chạy khi Q-EL-162 xác nhận màn còn dùng; không mở được form → Blocked', ...PRE_LOP_APP], ref: 'Q-EL-162; D-33 Q-EL-73', don: DON_DKL });
boTrong(53, 'P1', 'App dân — Đăng ký lớp học: bỏ trống riêng «Họ và tên» → lỗi tại trường, không lưu', { group: G99_DKAPP, pre: APP_DAN, form: 'đăng ký lớp app dân', truong: 'Họ và tên', luu: '«Gửi đăng ký»', don: DON_DKL, preThem: ['Q-EL-162: không mở được form → Blocked', ...PRE_LOP_APP], ref: 'R-99' });
boTrong(54, 'P1', 'App dân — Đăng ký lớp học: bỏ trống riêng «Ngày sinh» → lỗi tại trường, không lưu', { group: G99_DKAPP, pre: APP_DAN, form: 'đăng ký lớp app dân', truong: 'Ngày sinh', luu: '«Gửi đăng ký»', don: DON_DKL, preThem: ['Q-EL-162: không mở được form → Blocked', ...PRE_LOP_APP], ref: 'R-99' });
boTrong(55, 'P1', 'App dân — Đăng ký lớp học: bỏ trống riêng «Xã, phường» → lỗi tại trường, không lưu', { group: G99_DKAPP, pre: APP_DAN, form: 'đăng ký lớp app dân', truong: 'Xã, phường', luu: '«Gửi đăng ký»', don: DON_DKL, chon: true, preThem: ['Q-EL-162: không mở được form → Blocked', ...PRE_LOP_APP], ref: 'R-99' });
boTrong(56, 'P1', 'App dân — Đăng ký lớp học: bỏ trống riêng «Thôn, bản, tổ dân phố» → lỗi tại trường, không lưu', { group: G99_DKAPP, pre: APP_DAN, form: 'đăng ký lớp app dân', truong: 'Thôn, bản, tổ dân phố', luu: '«Gửi đăng ký»', don: DON_DKL, chon: true, preThem: ['Q-EL-162: không mở được form → Blocked', ...PRE_LOP_APP], ref: 'R-99' });
doiChieu(57, 'P2', 'Đối chiếu dấu * — App — Đăng nhập: Số điện thoại hoặc Tên đăng nhập và Mật khẩu có * (checklist 21)', { group: G99_DNAPP, pre: APP_DAN, form: 'đăng nhập app', taiLieu: 'checklist 21: «Số điện thoại» hoặc «Tên đăng nhập» và «Mật khẩu» có * thống nhất', ghiChu: 'Design không vẽ *; chấm theo checklist 21.', ref: 'checklist 21' });

doiChieu(58, 'P2', 'Đối chiếu dấu * — Tạo khoá học: theo từng hình thức; Hình thức tổ chức *', { group: G99_KH, pre: APP_CB, form: '«Tạo khoá học» app Trung tâm, lần lượt từng hình thức', taiLieu: 'lần lượt từng hình thức. Chung: «Tên khoá học», «Chương trình», «Hình thức tổ chức», «Giới thiệu», «Đối tượng», «Học phí» (khi tắt Miễn phí), «Điều kiện hoàn thành». Trực tiếp/Kết hợp: «Số buổi mỗi lớp», «Số giờ mỗi buổi». Trực tuyến/Kết hợp: «Nền tảng học trực tuyến». Video: «Thời hạn học». Hình thức chọn sẵn: chỉ kiểm dấu *', ghiChu: 'Hình thức tổ chức chọn sẵn: chỉ kiểm dấu *, không bỏ trống.', ref: 'UITKH' });
doiChieu(59, 'P2', 'Đối chiếu dấu * — Soạn bài giảng: Tên bài giảng *, Video bài giảng *', { group: G99_BG, pre: APP_CB, form: 'soạn bài giảng', taiLieu: '«Tên bài giảng», «Video bài giảng» bắt buộc', ref: 'UITKH' });
doiChieu(60, 'P2', 'Đối chiếu dấu * — Form lớp: theo biến thể Trực tiếp/Kết hợp, Trực tuyến, Video', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm, lần lượt Trực tiếp/Kết hợp, Trực tuyến, Video', taiLieu: 'Trực tiếp/Kết hợp: «Tên lớp», «Đơn vị tổ chức», «Giáo viên», «Điểm học tập», «Ngày bắt đầu», «Ngày kết thúc», «Học viên dự kiến», thứ, «Giờ bắt đầu», «Giờ kết thúc» khi bật «Cùng khung giờ»; «Khung giờ từng ngày» khi tắt. Trực tuyến: thêm URL phòng. Video: «Ngày mở», «Ngày đóng», «Điều kiện hoàn thành»; giáo viên hỗ trợ không bắt buộc theo design', ref: 'UITLH' });
boTrong(61, 'P1', 'Form lớp: bỏ trống riêng «Tên lớp» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm', truong: 'Tên lớp', don: 'lớp', ref: 'R-99' });
boTrong(62, 'P1', 'Form lớp: bỏ trống riêng «Đơn vị tổ chức» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm', truong: 'Đơn vị tổ chức', don: 'lớp', chon: true, ref: 'R-99' });
boTrong(63, 'P1', 'Form lớp: bỏ trống riêng «Giáo viên» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm', truong: 'Giáo viên', don: 'lớp', chon: true, ref: 'R-99' });
boTrong(64, 'P1', 'Form lớp: bỏ trống riêng «Điểm học tập» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp Trực tiếp hoặc Kết hợp', truong: 'Điểm học tập', don: 'lớp', chon: true, preThem: ['Chạy khi hình thức Trực tiếp hoặc Kết hợp (Điểm học tập đang bắt buộc)'], ref: 'R-99' });
boTrong(65, 'P1', 'Form lớp: bỏ trống riêng «Ngày bắt đầu» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm', truong: 'Ngày bắt đầu', don: 'lớp', ref: 'R-99' });
boTrong(66, 'P1', 'Form lớp: bỏ trống riêng «Ngày kết thúc» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm', truong: 'Ngày kết thúc', don: 'lớp', ref: 'R-99' });
boTrong(67, 'P1', 'Form lớp: bỏ trống riêng «Học viên dự kiến» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp app Trung tâm', truong: 'Học viên dự kiến', don: 'lớp', ref: 'R-99' });
boTrong(68, 'P1', 'Form lớp: bỏ trống riêng «Giờ bắt đầu» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp, bật «Cùng khung giờ»', truong: 'Giờ bắt đầu', don: 'lớp', preThem: ['Bật «Cùng khung giờ» để «Giờ bắt đầu» đang bắt buộc'], ref: 'R-99' });
boTrong(69, 'P1', 'Form lớp: bỏ trống riêng «Giờ kết thúc» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp, bật «Cùng khung giờ»', truong: 'Giờ kết thúc', don: 'lớp', preThem: ['Bật «Cùng khung giờ» để «Giờ kết thúc» đang bắt buộc'], ref: 'R-99' });
boTrong(70, 'P1', 'Form lớp: bỏ trống riêng «Khung giờ từng ngày» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp, tắt «Cùng khung giờ»', truong: 'Khung giờ từng ngày', don: 'lớp', chon: true, preThem: ['Tắt «Cùng khung giờ» để «Khung giờ từng ngày» đang bắt buộc'], ref: 'R-99' });
boTrong(71, 'P1', 'Form lớp video: bỏ trống riêng «Ngày mở» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp hình thức Video', truong: 'Ngày mở', don: 'lớp', ref: 'R-99' });
boTrong(72, 'P1', 'Form lớp video: bỏ trống riêng «Ngày đóng» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp hình thức Video', truong: 'Ngày đóng', don: 'lớp', ref: 'R-99' });
boTrong(73, 'P1', 'Form lớp video: bỏ trống riêng «Điều kiện hoàn thành» → lỗi tại trường, không lưu', { group: G99_LOP, pre: APP_CB, form: 'lớp hình thức Video', truong: 'Điều kiện hoàn thành', don: 'lớp', chon: true, ref: 'R-99' });
doiChieu(74, 'P2', 'Đối chiếu dấu * — Chỉnh sửa buổi học: Ngày học, Bắt đầu, Kết thúc; Địa điểm khi trực tiếp; Link khi trực tuyến', { group: G99_BUOI, pre: APP_CB, form: '«Chỉnh sửa buổi học»', taiLieu: '«Ngày học», «Bắt đầu», «Kết thúc» luôn *; «Địa điểm» khi buổi trực tiếp; «Link học trực tuyến» khi buổi trực tuyến', ref: 'UITBH; Q-EL-178 không áp: case này không kiểm lưu nháp' });

function buoiSua(n, truong, o = {}) {
  C('ELR99', n, 'P1', 'EG', 'Validation', `Chỉnh sửa buổi học: bỏ trống riêng «${truong}» → lỗi tại trường, không lưu`,
    `Bỏ trống riêng «${truong}»; buổi mang «{T}»`,
    [
      [`Mở form chỉnh sửa đúng buổi «{T}»; chép Ngày học, Bắt đầu, Kết thúc, Địa điểm/Link hiện có`, `Form mở; đã chép giá trị hiện có. ${BUILD}`],
      [`Để trống riêng «${truong}»${o.chon ? ' nếu control cho xóa' : ''}; giữ các trường còn lại như đã chép`, o.chon ? `Chỉ «${truong}» trống. Nếu droplist có giá trị sẵn và không xóa trống được: chép giá trị đang hiện, chỉ kiểm dấu *, ghi nhận, dừng case ở bước này, không bấm Lưu` : `Chỉ «${truong}» trống`],
      [o.chon ? `Chỉ chạy khi bước 2 đã để trống được «${truong}»: bấm «Lưu»` : 'Bấm «Lưu»', EG_TRONG(truong)],
      [`Đối chứng: điền lại «${truong}» đã chép rồi bấm «Lưu»`, 'Lưu được (đối chứng). Không lưu được vì lý do khác trường đang kiểm → Blocked, chép nguyên văn'],
      ['Sau case: hoàn nguyên buổi đúng bản đã chép; xóa lớp/buổi do case tạo. Còn lệch thì CLEANUP_FAILED kèm tên ô lệch. Không tìm «0 bản ghi» nếu buổi dùng chung phải giữ', 'Buổi khớp bản đã chép hoặc đã xóa lớp/buổi do case tạo; còn lệch thì CLEANUP_FAILED'],
    ],
    { pre: [APP_CB, BUILD, 'BGD_A tạo lớp và một buổi «{T}»; không tạo được → Blocked (D-30 nếu chưa có app)', ...(o.preThem || [])], ref: o.ref || 'R-99', group: G99_BUOI });
}
buoiSua(75, 'Ngày học');
buoiSua(76, 'Bắt đầu');
buoiSua(77, 'Kết thúc');
buoiSua(78, 'Địa điểm', { preThem: ['Buổi đang là trực tiếp để «Địa điểm» bắt buộc'] });
buoiSua(79, 'Link học trực tuyến', { preThem: ['Buổi đang là trực tuyến để «Link học trực tuyến» bắt buộc; Q-EL-178 nếu hệ tự tạo link thì ghi nhận'], ref: 'R-99; Q-EL-178' });

doiChieu(80, 'P2', 'Đối chiếu dấu * — Thêm học viên: 5 trường *; CCCD từ 14 tuổi theo Q-EL-159', { group: G99_HV, pre: APP_CB, form: '«Thêm học viên»', taiLieu: '«Họ và tên», «Ngày sinh», «Giới tính», «Thôn», «Số điện thoại»; CCCD từ 14 tuổi theo D-33 và Q-EL-159 (design không vẽ CCCD → ghi Spec mismatch, vẫn chấm * nếu form live/app hiện CCCD khi từ 14 tuổi)', ref: 'UITHV; D-33 Q-EL-11; Q-EL-159' });
C('ELR99', 81, 'P2', 'CL', 'Output conformance', 'Đối chiếu dấu * — Nhập Excel — Chỉnh sửa hồ sơ: 5 trường *',
  'Chỉ đọc form; không lưu',
  [
    ['Nhập file, mở popup «Sửa» đúng dòng «{T}»', `Form mở. ${BUILD}`],
    ['Liệt kê mọi trường có dấu * trên giao diện', 'Chép đủ danh sách trường có *'],
    ['So danh sách * với tài liệu: «Họ và tên», «Ngày sinh», «Thôn/bản/tổ», «Số điện thoại». Trường * thứ năm nếu UI hiện thêm: chép tên, không Failed chỉ vì design không đặt tên sẵn; nếu tài liệu không ghi bắt buộc mà có * → Failed', 'Trường tài liệu ghi bắt buộc mà thiếu * → Failed. Trường tài liệu ghi không bắt buộc mà có * → Failed. Trường * mới xuất hiện mà chưa có case bỏ trống → ghi lại để bổ sung.'],
  ],
  { pre: [APP_CB, BUILD, 'Tải mẫu Excel từ hệ thống; điền 1 dòng «{T}» đủ cột bắt buộc rồi sửa đúng một cột thành trống nếu mẫu cho; hoặc nhập dòng hợp lệ rồi mở «Sửa» trên dòng đó. Không tải được mẫu → Blocked'], ref: 'D-31 Q-EL-69', group: G99_EX });

function excelSua(n, truong, o = {}) {
  C('ELR99', n, 'P2', 'EG', 'Validation', `Nhập Excel — Chỉnh sửa hồ sơ: bỏ trống riêng «${truong}» → lỗi tại trường, không lưu`,
    `Bỏ trống riêng «${truong}»; dòng «{T}»`,
    [
      [`Nhập file, mở popup «Sửa» đúng dòng «{T}»`, `Popup «Sửa» mở. ${BUILD}`],
      [`Để trống riêng «${truong}»${o.chon ? ' nếu control cho xóa' : ''}; điền hợp lệ mọi trường * còn lại bằng «{T}»`, o.chon ? `Chỉ «${truong}» trống. Nếu droplist có giá trị sẵn và không xóa trống được: chép giá trị đang hiện, chỉ kiểm dấu *, ghi nhận, dừng case ở bước này, không bấm Lưu` : `Chỉ «${truong}» trống`],
      [o.chon ? `Chỉ chạy khi bước 2 đã để trống được «${truong}»: bấm «Lưu»` : 'Bấm «Lưu»', EG_TRONG(truong)],
      [`Đối chứng: điền đủ «${truong}» hợp lệ rồi bấm «Lưu»`, 'Lưu được trên dòng nhập (đối chứng). Không lưu được vì lý do khác trường đang kiểm → Blocked, chép nguyên văn'],
      ['Sau case: bỏ dòng nhập / không bấm «Lưu N học viên»; nếu lỡ lưu thì xóa hồ sơ mang «{T}»', 'Không còn dòng nhập của case; nếu lỡ lưu thì hồ sơ mang «{T}» đã xóa'],
    ],
    { pre: [APP_CB, BUILD, 'Tải mẫu Excel từ hệ thống; điền 1 dòng «{T}» đủ cột bắt buộc rồi sửa đúng một cột thành trống nếu mẫu cho; hoặc nhập dòng hợp lệ rồi mở «Sửa» trên dòng đó. Không tải được mẫu → Blocked'], ref: 'R-99', group: G99_EX });
}
excelSua(82, 'Họ và tên');
excelSua(83, 'Ngày sinh');
excelSua(84, 'Thôn/bản/tổ', { chon: true });
excelSua(85, 'Số điện thoại');

C('ELR99', 86, 'P2', 'CL', 'Output conformance', 'Đối chiếu dấu * — Nhập điểm kiểm tra: Điểm bài kiểm tra *',
  'Chỉ đọc form; không lưu',
  [
    ['Mở hộp «Nhập điểm kiểm tra» của học viên «{T} HV»', `Form mở. ${BUILD}`],
    ['Liệt kê mọi trường có dấu * trên giao diện', 'Chép đủ danh sách trường có *'],
    ['So danh sách * với tài liệu: «Điểm bài kiểm tra» bắt buộc', 'Trường tài liệu ghi bắt buộc mà thiếu * → Failed. Trường tài liệu ghi không bắt buộc mà có * → Failed. Trường * mới xuất hiện mà chưa có case bỏ trống → ghi lại để bổ sung.'],
  ],
  { pre: [APP_CB, BUILD, 'Lớp «{T}» đã kết thúc hoặc đang cho nhập điểm; có bài kiểm tra; học viên «{T} HV» đã có mặt. Không dựng được → Blocked (D-30 nếu chưa có app)'], ref: 'UITKQ', group: G99_DIEM });
C('ELR99', 87, 'P1', 'EG', 'Validation', 'Nhập điểm kiểm tra: bỏ trống riêng «Điểm bài kiểm tra» → lỗi tại trường, không lưu',
  'Bỏ trống riêng «Điểm bài kiểm tra»; học viên «{T} HV»',
  [
    ['Mở hộp «Nhập điểm kiểm tra» của học viên đó', `Form mở. ${BUILD}`],
    ['Để trống riêng «Điểm bài kiểm tra»; điền hợp lệ mọi trường * còn lại nếu có', 'Chỉ «Điểm bài kiểm tra» trống'],
    ['Bấm «Lưu điểm»', EG_TRONG('Điểm bài kiểm tra')],
    ['Đối chứng: nhập 7,5 rồi «Lưu điểm»', 'Lưu điểm được (đối chứng). Không lưu được vì lý do khác trường đang kiểm → Blocked, chép nguyên văn'],
    ['Sau case: xóa điểm nếu lỡ lưu, rồi dọn lớp/học viên do case tạo', 'Điểm đã xóa nếu lỡ lưu; lớp/học viên do case tạo đã dọn'],
  ],
  { pre: [APP_CB, BUILD, 'Lớp «{T}» đã kết thúc hoặc đang cho nhập điểm; có bài kiểm tra; học viên «{T} HV» đã có mặt. Không dựng được → Blocked (D-30 nếu chưa có app)'], ref: 'R-99', group: G99_DIEM });
doiChieu(88, 'P2', 'Đối chiếu dấu * — Tạo bài kiểm tra: Tên bài kiểm tra *', { group: G99_BT, pre: APP_CB, form: '«Tạo bài kiểm tra»', taiLieu: '«Tên bài kiểm tra» bắt buộc', ref: 'UITKQ' });
doiChieu(89, 'P2', 'Đối chiếu dấu * — Tạo đợt khảo sát: 5 trường *', { group: G99_KS, pre: APP_CB, form: '«Tạo đợt khảo sát» app Trung tâm', taiLieu: '«Tên đợt», «Ngày mở», «Ngày đóng», «Phạm vi». Design đọc được 4 trường *; UI hiện trường * thứ năm thì chép tên và ghi để bổ sung case bỏ trống', ref: 'UITKS' });

const AN = [
  [90, 'Buổi học (Trung tâm)', BGD, 'form buổi học Trung tâm', 'LIC_01', ''],
  [91, 'Hồ sơ học viên (web)', BGD, 'form hồ sơ học viên web', 'HVHS_01', 'CCCD từ 14 tuổi có * (D-33); phiếu đồng ý không có *'],
  [92, 'Hồ sơ học viên (thôn)', TH, 'form hồ sơ học viên thôn', 'HVHST_01', ''],
  [93, 'Nhập hộ khảo sát', TH, 'form nhập hộ khảo sát', 'HVKS_01', ''],
  [94, 'Yêu cầu dữ liệu cá nhân của người dân', DAN, 'form yêu cầu dữ liệu cá nhân', 'HVDL_02', ''],
  [95, 'Xử lý yêu cầu dữ liệu cá nhân', BGD, 'form xử lý yêu cầu dữ liệu cá nhân', 'TTKQ_05', ''],
  [96, 'Số liệu gốc — lượt lịch sử', BGD, 'form số liệu gốc lượt lịch sử', 'CSSL_01', 'Minh chứng không có * (D-21)'],
  [97, 'Số liệu gốc — dân số 15–60', BGD, 'form số liệu gốc dân số 15–60', 'CSSL_02', 'Minh chứng không có * (D-21)'],
  [98, 'Cấu hình nhóm xã và ngưỡng', QT, 'form cấu hình nhóm xã và ngưỡng', 'CSCH_02', ''],
  [99, 'Lớp liên xã (web Sở)', SO, 'form lớp liên xã web Sở', 'ONLX_04', ''],
  [100, 'Kết nối điểm bằng mã lớp', TH, 'form kết nối điểm bằng mã lớp', 'ONKN_01', ''],
  [101, 'Số hóa tài liệu', CB, 'form số hóa tài liệu', 'HLK_10', ''],
  [102, 'Liên kết nguồn chính thống', CB, 'form liên kết nguồn chính thống', 'HLN_01', ''],
  [103, 'Trang thông tin Trung tâm', BGD, 'form trang thông tin Trung tâm', 'HLT_01', ''],
  [104, 'Tin, thông báo', BGD, 'form tin, thông báo', 'HLT_07, HLT_08', ''],
  [105, 'Từ chối tin', BGD, 'form từ chối tin', 'HLT_16', ''],
  [106, 'Từ chối kiểm duyệt học liệu', SO, 'form từ chối kiểm duyệt học liệu', 'HLS_03', ''],
  [107, 'Đánh giá khóa học (web)', DAN, 'form đánh giá khóa học web', 'HLH_15', ''],
  [108, 'Cán bộ, giáo viên, cộng tác viên / Thêm phân công', BGD, 'form cán bộ, giáo viên, cộng tác viên và thêm phân công', 'TTHS_12, LMHS_35', ''],
  [109, 'Đề xuất mở lớp của đơn vị phối hợp', BGD, 'form đề xuất mở lớp đơn vị phối hợp', 'TTHS_17', ''],
  [110, 'Điểm học tập', BGD, 'form điểm học tập', 'TTHS_20', ''],
  [111, 'Đề nghị mời giảng', BGD, 'form đề nghị mời giảng', 'TTKH_19', ''],
  [112, 'Từ chối đề nghị mời giảng', SO, 'form từ chối đề nghị mời giảng', 'SOBC_11', ''],
  [113, 'Ảnh minh chứng buổi học', BGD, 'form ảnh minh chứng buổi học', 'TTKQ_10', ''],
  [114, 'Bài kiểm tra và điều kiện hoàn thành (web)', BGD, 'form bài kiểm tra và điều kiện hoàn thành web', 'TTKQ_15', ''],
  [115, 'Thu hồi giấy chứng nhận', BGD, 'form thu hồi giấy chứng nhận', 'TTKQ_24', ''],
  [116, 'Trả lại hồ sơ minh chứng', BGD, 'form trả lại hồ sơ minh chứng (Trung tâm và xã dùng chung)', 'TTMC_08, UBCS_16', 'Form dùng chung: một case'],
  [117, 'Giải trình hậu kiểm', BGD, 'form giải trình hậu kiểm', 'TTMC_17', ''],
  [118, 'Bài học trong khóa tự học', BGD, 'form bài học trong khóa tự học', 'TTTI_01', ''],
  [119, 'Yêu cầu điều chỉnh kế hoạch', 'Đăng nhập LDXA_A (lãnh đạo xã) trên domain Trung tâm', 'form yêu cầu điều chỉnh kế hoạch', 'UBDH_07', ''],
  [120, 'Giao chỉ tiêu thôn', XA, 'form giao chỉ tiêu thôn', 'UBDH_11', ''],
  [121, 'Cấp quyền thẩm định (xã, Trung tâm, Sở)', XA, 'form cấp quyền thẩm định', 'UBBC_08, SOBC_01', 'Form dùng chung xã, Trung tâm, Sở: một case'],
  [122, 'Tài khoản người dùng của xã', XA, 'form tài khoản người dùng của xã', 'UBTI_01', ''],
  [123, 'Nhắc việc xã chậm', SO, 'form nhắc việc xã chậm', 'SOTD_07', ''],
  [124, 'Kết quả hậu kiểm của Sở', SO, 'form kết quả hậu kiểm của Sở', 'SOTD_13', ''],
  [125, 'Điểm học tập của thôn', TH, 'form điểm học tập của thôn', 'THLH_01', ''],
  [126, 'Buổi học của thôn', TH, 'form buổi học của thôn', 'THLH_05', ''],
  [127, 'Thông báo của thôn', TH, 'form thông báo của thôn', 'THTI_01', ''],
  [128, 'Đề xuất nhu cầu học', DAN, 'form đề xuất nhu cầu học', 'DNKS_01', ''],
  [129, 'Phiếu khảo sát (web)', DAN, 'form phiếu khảo sát web', 'DNKS_02', ''],
  [130, 'Khởi tạo xã, Trung tâm', QT, 'form khởi tạo xã, Trung tâm', 'QTDV_01', ''],
  [131, 'Sáp nhập đơn vị', QT, 'form sáp nhập đơn vị', 'QTDV_03', ''],
  [132, 'Người dùng, phân quyền', QT, 'form người dùng, phân quyền', 'QTDV_08', ''],
  [133, 'Danh mục dùng chung', QT, 'form danh mục dùng chung', 'QTCH_01', ''],
  [134, 'Biểu mẫu', QT, 'form biểu mẫu', 'QTCH_05', ''],
  [135, 'Kênh gửi tin và hạn mức', QT, 'form kênh gửi tin và hạn mức', 'QTCH_07, QTCH_08', ''],
];
for (const [n, ten, pre, form, nguon, ghiChu] of AN) {
  formAn(n, `${ten}: liệt kê trường *, đối chiếu tài liệu, bỏ trống lần lượt từng trường * chưa có case (${nguon})`, { group: G99f, pre, form, nguon, ghiChu, ref: nguon, don: 'bản ghi do case tạo' });
}

// ───────── R-98 ─────────
function vpCase(n, pri, name, group, o) {
  const steps = VP7.map((vp, i) => [
    i === 0
      ? `Đặt viewport ${vp}; ghi innerWidth × innerHeight thực tế; mở ${o.man}`
      : `Đặt viewport ${vp}; mở ${o.man}`,
    DO_R98(`viewport ${vp}`),
  ]);
  C('ELR98', n, pri, 'EP', 'AUDIT-BU-PHU', name,
    `Viewport theo Test Data: ${VP7.join(' · ')}`,
    steps,
    { pre: [o.pre, ...RESP_META('Viewport', [
      `Platform: ${o.platform || 'Windows'} · Access Type: ${o.access || 'Desktop Web'} · Device Profile: laptop 13 inch, mobile, tablet, desktop`,
      `Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: theo viewport`,
    ]), 'Không có máy thật khi case yêu cầu thiết bị thật → Blocked', BUILD], ref: 'nguồn: responsive-audit', group, khongQ01: o.khongQ01 });
}

function zoomCase(n, name, group, o) {
  const steps = [
    [`Đặt cửa sổ 1280×590, zoom trình duyệt 100%; ghi innerWidth × innerHeight và devicePixelRatio; mở ${o.man}`, DO_R98('1280×590, Zoom 100%')],
    ...ZOOM.slice(1).map((z) => [`Đặt zoom thật của trình duyệt ${z} (giữ cửa sổ 1280×590); mở ${o.man}`, DO_R98(`1280×590, Zoom ${z}`)]),
  ];
  C('ELR98', n, 'P2', 'BVA', 'AUDIT-BU-PHU', name,
    `Zoom theo Test Data: ${ZOOM.join(' / ')}; cửa sổ 1280×590`,
    steps,
    { pre: [o.pre, ...RESP_META('Zoom & Scaling', [
      'Platform: Windows · Access Type: Desktop Web · Device Profile: Laptop 13 inch (1920×1080)',
      'Viewport: 1280×590 · Browser: Chrome · Zoom: theo Test Data · OS Scaling: 150% · Orientation: Landscape',
      'Zoom dùng zoom thật của trình duyệt, không dùng deviceScaleFactor',
    ])], ref: 'nguồn: responsive-audit', group, khongQ01: o.khongQ01 });
}

function xoayCase(n, name, group, o) {
  C('ELR98', n, 'P2', 'ST', 'AUDIT-BU-PHU', name,
    'Mobile 390×844 ↔ 844×390; Tablet 768×1024 ↔ 1024×768; dữ liệu nhập «{T}» nếu form',
    [
      [`Đặt 390×844; mở ${o.man}; nhập dữ liệu nhận diện «{T}» nếu có ô`, DO_R98('390×844 portrait') + '; giá trị ô trước khi xoay'],
      [`Xoay sang 844×390`, DO_R98('844×390 landscape') + '; dữ liệu đã nhập còn sau xoay'],
      [`Xoay lại 390×844`, DO_R98('390×844') + '; dữ liệu còn sau xoay lại'],
      [`Đặt 768×1024; mở ${o.man}`, DO_R98('768×1024 tablet portrait')],
      [`Xoay sang 1024×768`, DO_R98('1024×768 tablet landscape')],
      [`Xoay lại 768×1024`, DO_R98('768×1024') + '; dữ liệu đã nhập còn sau xoay lại'],
    ],
    { pre: [o.pre, ...RESP_META('Orientation', [
      `Platform: ${o.platform || 'Windows / thiết bị'} · Access Type: ${o.access || 'Mobile Web'} · Device Profile: mobile và tablet`,
      'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: Portrait ↔ Landscape',
    ]), 'Không có máy thật khi cần xoay trên thiết bị → Blocked'], ref: 'nguồn: responsive-audit', group, khongQ01: o.khongQ01 });
}

const flows = [
  [1, 'Đăng nhập cán bộ SSO', 'màn SSO cán bộ', 'Mở trang SSO, chưa đăng nhập', 'Desktop Web'],
  [4, 'Đăng nhập và đăng ký người dân (portal)', 'màn đăng nhập và đăng ký portal', 'Portal Trung tâm, chưa đăng nhập', 'Mobile Web'],
  [7, 'Tìm khóa học và đăng ký lớp (portal)', 'trang Khóa học và phiếu đăng ký lớp portal', DAN, 'Mobile Web'],
  [10, 'Lớp học: danh sách và tạo lớp', 'màn «Lớp học» và form «Tạo lớp»', BGD, 'Desktop Web'],
  [13, 'Điểm danh và lịch học', 'màn «Điểm danh» và «Lịch học»', BGD, 'Desktop Web'],
  [16, 'Hồ sơ học viên', 'màn «Hồ sơ học viên» và form thêm', BGD, 'Desktop Web'],
  [19, 'Phòng học trực tuyến', 'phòng học trực tuyến của lớp', BGD, 'Desktop Web'],
  [22, 'Sở tổng quan và duyệt kế hoạch', 'Tổng quan Sở và màn duyệt kế hoạch', SO, 'Desktop Web'],
];

U('UC-R98 Responsive', 'R-98');
for (const [n, ten, man, pre, access] of flows) {
  const gEP = `UC-R98 Responsive › [EP] ${ten}`;
  const gBVA = `UC-R98 Responsive › [BVA] ${ten}`;
  const gST = `UC-R98 Responsive › [ST] ${ten}`;
  const khongQ01 = n === 1;
  vpCase(n, 'P1', `[Responsive] ${ten} thao tác được tại laptop 13 inch, mobile, tablet và desktop`, gEP, { man, pre, access, khongQ01 });
  zoomCase(n + 1, `[Responsive] ${ten} giữ nút và nội dung tại zoom 100–200%`, gBVA, { man, pre, khongQ01 });
  xoayCase(n + 2, `[Responsive] ${ten} giữ dữ liệu và bố cục khi xoay màn`, gST, { man, pre, access, khongQ01 });
}

const G98CL = 'UC-R98 Responsive › [CL] Dùng chung và app native';
const G98EP = 'UC-R98 Responsive › [EP] Dùng chung và app native';
const G98ST = 'UC-R98 Responsive › [ST] Dùng chung và app native';

C('ELR98', 25, 'P2', 'CL', 'AUDIT-BU-PHU', '[Responsive] Form và modal thao tác được tại OS scaling 125% và 150%',
  'OS 125% → viewport 1536×730; OS 150% → 1280×590; laptop 1920×1080',
  [
    ['Đặt laptop 1920×1080, OS scaling 100%, zoom 100%; mở form «Tạo lớp» và một modal', DO_R98('1920×1080, OS 100%')],
    ['Đặt OS scaling 125% trong hệ điều hành (viewport gợi ý 1536×730); mở lại form và modal', DO_R98('OS 125%, 1536×730')],
    ['Đặt OS scaling 150% trong hệ điều hành (viewport gợi ý 1280×590); mở lại form và modal', DO_R98('OS 150%, 1280×590')],
  ],
  { pre: [BGD, ...RESP_META('Zoom & Scaling', ['Platform: Windows · Access Type: Desktop Web · Device Profile: Laptop 1920×1080', 'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: theo Test Data · Orientation: Landscape', 'OS scaling đặt trong hệ điều hành'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 26, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] Luồng trọng yếu thao tác được trên Chrome Android',
  'Chrome Android trên máy thật hoặc emulator; luồng đăng nhập, tìm khóa, tạo lớp',
  [
    ['Mở Chrome Android trên máy thật hoặc emulator; ghi model, hệ điều hành, phiên bản Chrome', 'Ghi model, OS, Chrome. Không có máy → Blocked'],
    ['Chưa đăng nhập, mở SSO cán bộ, đăng nhập BGD_A; mở form «Tạo lớp»; focus ô tên lớp để mở bàn phím ảo', DO_R98('Chrome Android') + '; bàn phím ảo không che ô đang nhập và nút gửi; Back hệ thống dùng được; safe area không che nút'],
    ['Đăng xuất. Chưa đăng nhập, mở portal Trung tâm, tìm khóa học, mở một lớp đang hiện; nếu vào được phiếu đăng ký thì focus một ô nhập', DO_R98('Chrome Android portal')],
  ],
  { pre: ['Chrome Android trên máy thật hoặc emulator. Không có máy → Blocked. Thiếu alias → Blocked (Q-EL-01)', ...RESP_META('Mobile Platform', ['Platform: Android · Access Type: Mobile Web · Device Profile: điện thoại Android', 'Viewport: máy thật · Browser: Chrome Android · Zoom: 100% · OS Scaling: N/A · Orientation: Portrait', 'Chạy trên máy thật hoặc emulator; không có máy → Blocked'])], ref: 'nguồn: responsive-audit', group: G98CL, khongQ01: true });

C('ELR98', 27, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] Luồng trọng yếu thao tác được trên Safari iOS',
  'Safari iOS trên máy thật hoặc simulator; luồng đăng nhập, tìm khóa, tạo lớp',
  [
    ['Mở Safari iOS trên máy thật hoặc simulator; ghi model, iOS, phiên bản Safari', 'Ghi model, iOS, Safari. Không có máy → Blocked'],
    ['Chưa đăng nhập, mở SSO cán bộ, đăng nhập BGD_A; mở form «Tạo lớp»; focus ô tên lớp để mở bàn phím ảo', DO_R98('Safari iOS') + '; bàn phím ảo không che ô đang nhập và nút gửi; Back hệ thống dùng được; safe area không che nút'],
    ['Đăng xuất. Chưa đăng nhập, mở portal Trung tâm, tìm khóa học, mở một lớp đang hiện; nếu vào được phiếu đăng ký thì focus một ô nhập', DO_R98('Safari iOS portal')],
  ],
  { pre: ['Safari iOS trên máy thật hoặc emulator. Không có máy → Blocked. Thiếu alias → Blocked (Q-EL-01)', ...RESP_META('Mobile Platform', ['Platform: iOS · Access Type: Mobile Web · Device Profile: iPhone', 'Viewport: máy thật · Browser: Safari iOS · Zoom: 100% · OS Scaling: N/A · Orientation: Portrait', 'Không có máy → Blocked'])], ref: 'nguồn: responsive-audit', group: G98CL, khongQ01: true });

C('ELR98', 28, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] Modal và form dài tới được nút lưu tại laptop 13 inch zoom 150%',
  'Cửa sổ 1280×590, zoom 150%; form «Tạo lớp» và modal',
  [
    ['Đặt 1280×590, zoom thật 150%; ghi innerWidth × innerHeight; mở form «Tạo lớp»', DO_R98('1280×590, Zoom 150%') + '; nút «Lưu» hoặc «Tạo lớp» nằm trong viewport hoặc cuộn tới được'],
    ['Mở một modal xác nhận trên cùng điều kiện', DO_R98('modal') + '; nút hành động chính tới được'],
  ],
  { pre: [BGD, ...RESP_META('Layout & Content', ['Platform: Windows · Access Type: Desktop Web · Device Profile: Laptop 13 inch (1920×1080)', 'Viewport: 1280×590 · Browser: Chrome · Zoom: 150% · OS Scaling: 150% · Orientation: Landscape'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 29, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] Droplist và date picker mở đủ lựa chọn tại mép màn hẹp',
  '1280×590 và 320×568; droplist và date picker sát mép',
  [
    ['Đặt 1280×590; mở droplist và date picker sát mép phải hoặc đáy', DO_R98('1280×590') + '; danh sách lựa chọn không bị cắt mất, chọn được'],
    ['Đặt 320×568; mở lại droplist và date picker sát mép', DO_R98('320×568') + '; đủ lựa chọn, không tràn khỏi màn'],
  ],
  { pre: [BGD, ...RESP_META('Interaction', ['Platform: Windows · Access Type: Desktop Web và Mobile Web · Device Profile: laptop và mobile 320', 'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: theo viewport'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 30, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] Form giữ ô đang nhập và nút gửi khi bàn phím ảo mở tại 320',
  '320×568; bàn phím ảo; form đăng ký tài khoản portal',
  [
    ['Đặt 320×568; ghi innerWidth × innerHeight; mở form đăng ký tài khoản portal', DO_R98('320×568')],
    ['Focus ô «Họ và tên»; gõ «{T}»', 'Ô đang nhập còn thấy; nút «Đăng ký» tới được khi bàn phím mở. ' + SAN],
  ],
  { pre: ['Portal Trung tâm, chưa đăng nhập; thiết bị hoặc emulator có bàn phím ảo', ...RESP_META('Interaction', ['Platform: Android hoặc iOS · Access Type: Mobile Web · Device Profile: mobile 320', 'Viewport: 320×568 · Browser: Chrome hoặc Safari · Zoom: 100% · OS Scaling: N/A · Orientation: Portrait', 'Không có máy → Blocked'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 31, 'P2', 'CL', 'AUDIT-BU-PHU', '[Responsive] Popup và menu tới được nút đóng tại mobile ngang',
  '667×375; màn «Lớp học», form «Tạo lớp», nút Hủy hoặc drawer menu quản trị',
  [
    ['Đặt 667×375; mở màn «Lớp học»; bấm «Tạo lớp»; trên form bấm «Hủy» hoặc nút đóng form nếu có; nếu không có form thì mở drawer menu quản trị', DO_R98('667×375') + '; nút đóng / Hủy nằm trong viewport hoặc cuộn tới được'],
    ['Bấm nút đóng hoặc «Hủy»', 'Popup, form hoặc drawer đóng; không kẹt lớp phủ'],
  ],
  { pre: [BGD, ...RESP_META('Interaction', ['Platform: thiết bị hoặc DevTools · Access Type: Mobile Web · Device Profile: mobile ngang thấp', 'Viewport: 667×375 · Browser: Chrome · Zoom: 100% · OS Scaling: N/A · Orientation: Landscape'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 32, 'P2', 'CL', 'AUDIT-BU-PHU', '[Responsive] Bảng nhiều cột và phân trang tới được cột thao tác tại tablet và mobile',
  '768×1024 và 375×812; lưới «Lớp học»',
  [
    ['Đặt 768×1024; mở lưới «Lớp học»', DO_R98('768×1024') + '; cột thao tác và phân trang tới được'],
    ['Đặt 375×812; mở lại lưới', DO_R98('375×812') + '; cột thao tác và phân trang tới được'],
  ],
  { pre: [BGD, ...RESP_META('Layout & Content', ['Platform: Windows · Access Type: Desktop Web và Mobile Web · Device Profile: tablet và mobile', 'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: theo viewport'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 33, 'P2', 'CL', 'AUDIT-BU-PHU', '[Responsive] Header, sidebar, footer của cổng Sở và cổng công khai sắp lại tại các viewport',
  '1280×590 · 768×1024 · 375×812; cổng Sở và cổng công khai',
  [
    ['Đặt 1280×590; mở trang chủ cổng Sở và cổng công khai', DO_R98('1280×590') + '; header, menu, footer không chồng, không che nội dung'],
    ['Đặt 768×1024; mở lại hai cổng', DO_R98('768×1024') + '; bố cục sắp lại, mục đang chọn nhận ra được'],
    ['Đặt 375×812; mở lại hai cổng', DO_R98('375×812') + '; menu thu gọn dùng được; footer không đè nội dung'],
  ],
  { pre: ['Portal Trung tâm và cổng Sở, chưa đăng nhập', ...RESP_META('Layout & Content', ['Platform: Windows · Access Type: Desktop Web và Mobile Web · Device Profile: laptop, tablet, mobile', 'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: theo viewport'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 34, 'P2', 'CL', 'AUDIT-BU-PHU', '[Responsive] Các màn và modal web chưa có nền 1366 và 390 không tràn ngang',
  '1366×768 · 390×844; Các màn/modal web chưa có trong UIWBP_09/10, UIWCH_15–18, 38 case viewport LM: liệt kê từng URL hoặc tên menu lúc chạy; không có danh sách sẵn thì bước 1 lập danh sách từ menu đang hiện của BGD_A, SO_A, QT, portal, rồi mới đo',
  [
    ['Đặt 1366×768; lập danh sách màn/modal web chưa có nền 1366 nếu chưa có sẵn; lần lượt mở từng màn và modal', DO_R98('1366×768')],
    ['Đặt 390×844; lặp cùng danh sách màn và modal', DO_R98('390×844')],
  ],
  { pre: [BGD, ...RESP_META('Viewport', ['Platform: Windows · Access Type: Desktop Web và Mobile Web · Device Profile: desktop 1366 và mobile 390', 'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: theo viewport'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 35, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] 23 màn app Trung tâm không tràn ngang tại 390 và 1366',
  '390 · 1366; 23 màn: Quản lý; Danh sách khoá học; Tạo khoá học; Chi tiết khoá học; Soạn bài giảng; Chi tiết lớp; Form lớp; Buổi học; Lịch học; Điểm danh; Thẻ QR; Đăng ký học; Danh sách học viên; Chi tiết học viên; Thêm học viên; Nhập Excel; Kết quả học tập; Tạo bài kiểm tra; Xem bài kiểm tra; Danh sách khảo sát; Chi tiết đợt đang mở; Kết quả khảo sát; Tạo đợt khảo sát',
  [
    [APP_CB + '; đặt 390; đi lần lượt 23 màn: Quản lý; Danh sách khoá học; Tạo khoá học; Chi tiết khoá học; Soạn bài giảng; Chi tiết lớp; Form lớp; Buổi học; Lịch học; Điểm danh; Thẻ QR; Đăng ký học; Danh sách học viên; Chi tiết học viên; Thêm học viên; Nhập Excel; Kết quả học tập; Tạo bài kiểm tra; Xem bài kiểm tra; Danh sách khảo sát; Chi tiết đợt đang mở; Kết quả khảo sát; Tạo đợt khảo sát', DO_R98('390') + '. ' + APP_CB],
    ['Đặt 1366; đi lại 23 màn. Viewport 1366 trên app: dùng máy/emulator rộng 1366 hoặc Blocked nếu không có', DO_R98('1366')],
  ],
  { pre: [APP_CB, ...RESP_META('Viewport', ['Platform: thiết bị · Access Type: Native App · Device Profile: điện thoại 390 và tablet/desktop 1366', 'Viewport: theo Test Data · Browser: N/A · Zoom: N/A · OS Scaling: N/A · Orientation: Portrait', 'Chưa có bản dựng → Blocked (D-30); không có máy → Blocked'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 36, 'P2', 'CL', 'AUDIT-BU-PHU', '[Responsive] 27 màn app người dân không tràn ngang tại 390',
  '390×844; 27 màn: Chào mừng; Chọn trung tâm/đơn vị; Đăng nhập mật khẩu; Đăng nhập OTP; Nhập mã; Xác thực SĐT; Tạo tài khoản; Tạo tài khoản thành công; Trang chủ; Tin tức; Lịch học; Lớp học; Chi tiết lớp; Đăng ký lớp; Cá nhân dân; Cá nhân cán bộ; Đổi tài khoản; Xem lại khảo sát; Khóa học của tôi; Video bài giảng; Chi tiết bài giảng; Trực tiếp/trực tuyến; Chi tiết buổi; Kết quả; Giấy chứng nhận; Lịch sử học tập; Làm khảo sát',
  [
    [APP_DAN + '; đặt 390×844; đi lần lượt 27 màn: Chào mừng; Chọn trung tâm/đơn vị; Đăng nhập mật khẩu; Đăng nhập OTP; Nhập mã; Xác thực SĐT; Tạo tài khoản; Tạo tài khoản thành công; Trang chủ; Tin tức; Lịch học; Lớp học; Chi tiết lớp; Đăng ký lớp; Cá nhân dân; Cá nhân cán bộ; Đổi tài khoản; Xem lại khảo sát; Khóa học của tôi; Video bài giảng; Chi tiết bài giảng; Trực tiếp/trực tuyến; Chi tiết buổi; Kết quả; Giấy chứng nhận; Lịch sử học tập; Làm khảo sát', DO_R98('390×844') + '. ' + APP_DAN],
    ['Ghi màn nào tràn hoặc cắt chữ', 'Danh sách màn lệch kèm số đo; sàn không 5xx trên webview nếu có'],
  ],
  { pre: [APP_DAN, ...RESP_META('Viewport', ['Platform: thiết bị · Access Type: Native App · Device Profile: điện thoại 390×844', 'Viewport: 390×844 · Browser: N/A · Zoom: N/A · OS Scaling: N/A · Orientation: Portrait', 'Chưa có bản dựng → Blocked (D-30)'])], ref: 'nguồn: responsive-audit', group: G98CL });

C('ELR98', 37, 'P1', 'EP', 'AUDIT-BU-PHU', '[Responsive] Luồng chính app thao tác được tại 320 và 375',
  '320×568 · 375×812; luồng đăng nhập, lịch, đăng ký',
  [
    ['Đặt hoặc dùng máy 320×568; đi luồng chính app', DO_R98('320×568') + '. Không có máy hoặc bản dựng → Blocked (D-30)'],
    ['Đặt hoặc dùng máy 375×812; đi lại luồng chính', DO_R98('375×812')],
  ],
  { pre: [APP_DAN, ...RESP_META('Viewport', ['Platform: thiết bị · Access Type: Native App · Device Profile: mobile 320 và 375', 'Viewport: theo Test Data · Browser: N/A · Zoom: N/A · OS Scaling: N/A · Orientation: Portrait'])], ref: 'nguồn: responsive-audit', group: G98EP });

C('ELR98', 38, 'P2', 'ST', 'AUDIT-BU-PHU', '[Responsive] Popup và menu app giữ trạng thái khi xoay màn',
  'Portrait → Landscape → Portrait; popup và menu app đang mở',
  [
    ['Mở popup hoặc menu trên app; ghi trạng thái và dữ liệu đang hiện', 'Popup hoặc menu đang mở. Không có máy hoặc bản dựng → Blocked (D-30)'],
    ['Xoay Portrait → Landscape', DO_R98('landscape') + '; popup còn trong màn; trạng thái giữ'],
    ['Xoay Landscape → Portrait', DO_R98('portrait') + '; popup hoặc menu còn; dữ liệu không mất. App khóa hướng theo Q-EL-199 thì ghi nhận, không tự đặt rule'],
  ],
  { pre: [APP_DAN, ...RESP_META('Orientation', ['Platform: thiết bị · Access Type: Native App · Device Profile: điện thoại', 'Viewport: máy thật · Browser: N/A · Zoom: N/A · OS Scaling: N/A · Orientation: Portrait → Landscape → Portrait', 'Q-EL-199: hướng màn app chưa chốt → ghi nhận'])], ref: 'nguồn: responsive-audit; Q-EL-199', group: G98ST });

C('ELR98', 39, 'P1', 'CL', 'AUDIT-BU-PHU', '[Responsive] Luồng trọng yếu app cán bộ chạy được trên Android và iOS',
  'Android và iOS máy thật; luồng đăng nhập, lớp, điểm danh',
  [
    ['Cài app cán bộ trên Android máy thật; đi luồng đăng nhập, lớp, điểm danh', '[PENDING D-31] Ghi nhận kèm số đo: chạy được; model, OS, bản build. Không có máy hoặc bản dựng → Blocked (D-30). ' + SAN],
    ['Cài app cán bộ trên iOS máy thật; đi cùng luồng', '[PENDING D-31] Ghi nhận kèm số đo: chạy được như Android; chưa có bản iOS hoặc máy → Blocked, ghi lý do'],
  ],
  { pre: [APP_CB, ...RESP_META('Mobile Platform', ['Platform: Android và iOS · Access Type: Native App · Device Profile: điện thoại Android và iPhone', 'Viewport: máy thật · Browser: N/A · Zoom: N/A · OS Scaling: N/A · Orientation: Portrait', 'Flutter; chạy tay; chưa có công cụ tự động'])], ref: 'nguồn: responsive-audit', group: 'UC-R98 Responsive › [CL] App native nền tảng' });
