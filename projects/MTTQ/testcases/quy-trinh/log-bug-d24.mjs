// Log bug Cấu hình quy trình (QA xác nhận 07/10, D-24) lên ADO. Iteration: Sprint 34.
// node log-bug-d24.mjs --tim-trung
// node log-bug-d24.mjs L-39 [L-42 ...]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { createBug, searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const R = (run, f) => path.join(repo, 'projects/MTTQ/results/quy-trinh', run, 'evidence', f);
const URL_XA = 'https://ubmattran-caobang.ddns.net/admin/WorkflowConfig/Edit/QT_XA';
const URL_TINH = 'https://ubmattran-caobang.ddns.net/admin/WorkflowConfig/Edit/QT_TINH';
const MO = (code, buoc) => `đăng nhập quản trị → Cấu hình quy trình → Sửa ${code} → chọn bước ${buoc}`;
const P = '[Lắng nghe dân nói][Admin][Cấu hình quy trình]';

const BUGS = {
  'L-39': {
    title: `${P} Lưu nháp bỏ header antiforgery token Lỗi: server vẫn nhận (HTTP 200) và ghi dữ liệu`,
    tim: ['antiforgery', 'CSRF'],
    run: '202610071616',
    b: {
      testId: 'QT168', testName: 'Yêu cầu Lưu nháp thiếu antiforgery token bị từ chối', url: URL_XA,
      expected: 'Thiếu token antiforgery thì server từ chối (400 hoặc 403), không ghi dữ liệu.',
      actual: `Bước: ${MO('QT_XA', 'B4')}, đổi tên «QA-AUTOTEST csrf mẫu», Lưu nháp (HTTP 200) → gửi lại request PUT /admin/api/app/process-definition/draft giữ cookie đăng nhập, bỏ header RequestVerificationToken, tên «QA-AUTOTEST csrf». Kết quả: HTTP 200, tên B4 trên server đổi thành «QA-AUTOTEST csrf». Cookie gửi kèm có .AspNetCore.Antiforgery.*, XSRF-TOKEN nhưng không có header token. Đã khôi phục bản nháp sau case. Ghi chú: cookie SameSite=Lax và request JSON cross-site bị CORS preflight nên khai thác thực tế khó; lỗi là thiếu một lớp bảo vệ.`,
      evidence: { screenshot: R('202610071616', 'QT168/QT168__luu.png') },
    },
  },
  'L-42': {
    title: `${P} Double-click «Xuất bản QT» trong hộp xác nhận Lỗi: hiện «Có một lỗi nội bộ…» (lần lưu nháp ngầm thứ hai trả HTTP 500)`,
    tim: ['Xuất bản', 'double-click'],
    b: {
      testId: 'QT143', testName: 'Double-click Xuất bản chỉ tạo một phiên bản', url: URL_XA,
      expected: 'Double-click không gây lỗi 5xx: nút xác nhận khoá sau lần bấm đầu, hoặc lần lưu trùng bị bỏ qua / báo lỗi nghiệp vụ; không hiện «lỗi nội bộ».',
      actual: `Bước: ${MO('QT_XA', 'B4')}, đổi tên, Lưu nháp → bấm «Xuất bản QT», nhập ghi chú, double-click nút «Xuất bản QT» trong hộp. Kết quả: UI gửi PUT /draft hai lần — lần 1 HTTP 200, lần 2 HTTP 500 «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!»; POST /publish 1 lần → 200, lịch sử tăng đúng 1 phiên bản. Màn hiện cùng lúc toast «Đã xuất bản.» và popup lỗi nội bộ. Tái hiện 06/10 (2/2) và 07/10. Bấm một lần không lỗi. Đã xuất bản lại nội dung cũ sau case.`,
      evidence: { screenshot: R('202610071620', 'QT143/QT143__sau-xuat-ban.png') },
    },
  },
  'L-52': {
    title: `${P} Lưu nháp khi Tên bước để trống hoặc chỉ gồm khoảng trắng Lỗi: HTTP 500 «Có một lỗi nội bộ…»`,
    tim: ['Tên bước', 'lỗi nội bộ'],
    b: {
      testId: 'QT16, QT17', testName: 'Để trống Tên bước / Tên bước chỉ gồm 5 khoảng trắng rồi Lưu nháp', url: URL_TINH,
      expected: 'Không lỗi 5xx. Không lưu và báo lỗi nghiệp vụ tiếng Việt tại ô Tên bước (hoặc giữ tên cũ), không hiện «lỗi nội bộ».',
      actual: `Bước: ${MO('QT_TINH', 'B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn»')} → xoá hết Tên bước (QT16) hoặc nhập 5 khoảng trắng (QT17) → Lưu nháp. Kết quả: HTTP 500, popup «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô Tên không viền lỗi, không focus. Server giữ tên cũ. Đo lại 07/10 vẫn vậy.`,
      evidence: { screenshot: R('202610071616', 'QT16/QT16__luu.png') },
    },
  },
  'L-53': {
    title: `${P} Lưu nháp Tên bước dài 10.000 ký tự Lỗi: HTTP 500 «Có một lỗi nội bộ…», ô không giới hạn độ dài`,
    tim: ['Tên bước dài', 'độ dài'],
    b: {
      testId: 'QT27', testName: 'Tên bước dài 10.000 ký tự', url: URL_TINH,
      expected: 'Không lỗi 5xx: ô giới hạn độ dài (maxlength) hoặc báo vượt độ dài bằng tiếng Việt.',
      actual: `Bước: ${MO('QT_TINH', 'B4')} → dán 10.000 ký tự vào Tên bước → Lưu nháp. Kết quả: ô nhận đủ 10.000 ký tự (không có maxlength); HTTP 500 «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!»; server giữ tên cũ 37 ký tự.`,
      evidence: { screenshot: R('202610071616', 'QT27/QT27__luu.png') },
    },
  },
  'L-54': {
    title: `${P} Double-click «Lưu nháp» Lỗi: request thứ hai trả HTTP 500 «Có một lỗi nội bộ…»`,
    tim: ['Lưu nháp double', 'double-click'],
    b: {
      testId: 'QT134', testName: 'Double-click Lưu nháp chỉ lưu một lần', url: URL_XA,
      expected: 'Double-click chỉ lưu một lần, không lỗi 5xx (nút khoá sau lần bấm đầu hoặc bỏ qua request trùng).',
      actual: `Bước: ${MO('QT_XA', 'bất kỳ')}, đổi một giá trị → double-click «Lưu nháp». Kết quả: gửi 2 request PUT /draft — lần 1 HTTP 200, lần 2 HTTP 500. Màn hiện cùng lúc «Đã lưu bản nháp…» và «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!».`,
      evidence: { screenshot: R('202610071616', 'QT134/QT134__double.png') },
    },
  },
  'L-55': {
    title: `${P} Ô Số ngày SLA / Cảnh báo trước Lỗi: tự sửa giá trị nhập sai (2.5→2, 1e5→1, trống→1) và lưu, không báo`,
    tim: ['SLA', 'Số ngày SLA'],
    b: {
      testId: 'QT114, QT126, QT117, QT116, QT115, QT139', testName: 'Số ngày SLA / Cảnh báo trước — giá trị không hợp lệ', url: URL_XA,
      expected: 'Giá trị không hợp lệ bị chặn hoặc báo lỗi tại ô, không lặng lẽ sửa rồi lưu (D-12): số thập phân, «1e5» không được lưu thành số khác; đang tích Áp dụng SLA mà để trống / toàn khoảng trắng phải báo bắt buộc.',
      actual: `Bước: ${MO('QT_XA', 'B2 «MTTQ xã tiếp nhận và phân loại»')}, tích Áp dụng SLA → nhập rồi Lưu nháp. Kết quả (đều HTTP 200 «Đã lưu bản nháp…», không báo lỗi, không viền đỏ): Số ngày «2.5» → lưu 2 · Cảnh báo trước «1.5» → lưu 1 · «1e5» → lưu 1 · để trống → lưu 1 · toàn khoảng trắng → lưu 1. Khi có dữ liệu SLA sai cùng thay đổi khác trên form, form vẫn lưu và ô SLA không có thông báo.`,
      evidence: { screenshot: R('202610071623', 'QT114/QT114__luu.png') },
    },
  },
  'L-56': {
    title: `${P} Lưu nháp không kiểm ràng buộc cấu hình Lỗi: lưu được bước đầu «Xử lý chính của bước trước», nút trùng, chuyển quy trình không có đích, tên bước vô hình`,
    tim: ['Xử lý chính của bước trước', 'chuyển quy trình', 'nút trùng'],
    b: {
      testId: 'QT43, QT71, QT101, QT25', testName: 'Ràng buộc cấu hình khi Lưu nháp', url: URL_XA,
      expected: 'Không cho lưu cấu hình vô nghĩa (D-12): bước đầu không được chọn «Xử lý chính của bước trước»; không có hai nút cùng nhãn và cùng đích trong một bước; bật «Cho phép chuyển quy trình» phải có ít nhất một đích; tên bước chỉ gồm ký tự vô hình (zero-width, NBSP) coi như rỗng.',
      actual: 'Bước: đăng nhập quản trị → Cấu hình quy trình → Sửa QT_XA / QT_TINH → Lưu nháp sau mỗi thay đổi. Kết quả (đều HTTP 200 «Đã lưu bản nháp…»): (1) B1 (bước đầu) chọn «Xử lý chính của bước trước» → server lưu PREVIOUS_PRIMARY · (2) B1 thêm hai nút «QA-AUTOTEST trùng» cùng đích B2 → server có 2 nút (B1_B2_2, B1_B2_3) · (3) B2P bật «Cho phép chuyển quy trình», không thêm đích → allowsCrossHandoff=true, 0 đích · (4) QT_TINH B4 tên chỉ gồm ký tự zero-width → lưu tên vô hình.',
      evidence: { screenshot: R('202610071623', 'QT71/QT71__mo-lai.png') },
    },
  },
  'L-57': {
    title: `${P} Rời màn cấu hình khi chưa Lưu nháp Lỗi: không cảnh báo, mất thay đổi`,
    tim: ['Rời màn', 'chưa lưu'],
    b: {
      testId: 'QT137', testName: 'Rời màn cấu hình khi chưa Lưu nháp', url: URL_XA,
      expected: 'Có thay đổi chưa Lưu nháp mà rời màn thì cảnh báo, cho chọn ở lại hoặc bỏ thay đổi.',
      actual: `Bước: ${MO('QT_XA', 'B4 «HĐND xã phân loại»')}, đổi tên thành «QA-AUTOTEST chưa lưu», không Lưu nháp → bấm menu «Hồ sơ kiến nghị». Kết quả: rời màn ngay, không có hộp thoại trình duyệt hay popup. Quay lại: tên B4 vẫn tên cũ, thay đổi mất.`,
      evidence: { screenshot: R('202610071623', 'QT137/QT137__quay-lai.png') },
    },
  },
  'L-58': {
    title: `${P} Đổi Số ngày SLA Lỗi: không có nhật ký thay đổi (người, trước/sau, thời gian, lý do)`,
    tim: ['nhật ký SLA', 'lịch sử SLA'],
    b: {
      testId: 'QT131', testName: 'Đổi Số ngày SLA rồi tìm nhật ký thay đổi SLA', url: URL_XA,
      expected: 'Đổi SLA ghi nhật ký có người sửa, giá trị trước/sau, thời gian, lý do (khách trả lời STT 2, D-12).',
      actual: `Bước: ${MO('QT_XA', 'B2')}, Số ngày SLA 5 → Lưu nháp → đổi 6 → Lưu nháp. Kết quả: màn không có ô lý do; popup «Lịch sử thay đổi» chỉ liệt kê phiên bản xuất bản (không có dòng đổi SLA 5→6); /admin/AuditLogs bị chặn với admin. Không tìm thấy nơi nào ghi lần đổi SLA.`,
      evidence: { screenshot: R('202610071623', 'QT131/QT131__lich-su.png') },
    },
  },
  'L-59': {
    title: `${P} Mở URL cấu hình với mã quy trình không tồn tại Lỗi: tự quay về danh sách, không báo «không tìm thấy»`,
    tim: ['không tồn tại', 'không tìm thấy'],
    b: {
      testId: 'QT05', testName: 'Mở cấu hình với mã quy trình không tồn tại', url: 'https://ubmattran-caobang.ddns.net/admin/WorkflowConfig/Edit/KHONG_TON_TAI',
      expected: 'Báo rõ bằng tiếng Việt quy trình không tồn tại / không tìm thấy (có thể kèm nút về danh sách), không lộ stack trace.',
      actual: 'Bước: đăng nhập quản trị → mở thẳng https://ubmattran-caobang.ddns.net/admin/WorkflowConfig/Edit/KHONG_TON_TAI. Kết quả: trang tự chuyển về danh sách /admin/WorkflowConfig, không có thông báo nào cho biết mã không tồn tại. Không lộ stack trace. Đo lại 07/10 vẫn vậy.',
      evidence: { screenshot: R('202610071616', 'QT05/QT05__khong-ton-tai.png') },
    },
  },
  'L-60': {
    title: `${P} Xuất bản quy trình xong Lỗi: hệ thống tự sinh ngay bản nháp mới vX.1, màn sửa vẫn hiện «Bản nháp»`,
    tim: ['bản nháp', 'xuất bản'],
    b: {
      testId: 'QT144', testName: 'Sau khi xuất bản, bản nháp còn hay mất và màn cấu hình sửa bản nào', url: 'https://ubmattran-caobang.ddns.net/admin/WorkflowConfig',
      expected: 'Sau khi xuất bản không còn bản nháp riêng: danh sách không hiện nhãn nháp mới, màn sửa không hiện «Bản nháp vX.1» trùng nội dung bản vừa xuất bản (QA chốt thay khách 07/10, Q-MTTQ-123).',
      actual: 'Bước (trên quy trình QA tự tạo QT_QAAT, không phải quy trình chính): xuất bản lần đầu → danh sách hiện nháp v1.1, XB v1. Mở Sửa, đổi tên bước 4, Lưu nháp (HTTP 200) → bấm «Xuất bản QT», ghi chú, xác nhận: POST …/publish → 200. Kết quả: dòng danh sách «Bản nháp v2.1 · Đã xuất bản v2»; mở lại màn sửa hiện «Đã xuất bản v2 · Bản nháp v2.1», nội dung giống hệt bản vừa xuất bản; API danh sách draftStatus=DRAFT, nháp 2.1, XB 2.0. Quy trình hệ thống QT_XA cũng đang ở trạng thái này (nháp 6.1, XB 6.0).',
      evidence: { screenshot: R('202610071725-qtqa', 'QT144/QT144__man-sua-sau-xuat-ban.png') },
    },
  },
  'L-61': {
    title: `${P} Trạng thái đang gán cho bước bị chuyển «Ngưng dùng» ở Danh mục Lỗi: ô Trạng thái hồ sơ của bước hiện «— Không gán —» dù server vẫn giữ`,
    tim: ['Không gán', 'Ngưng dùng'],
    b: {
      testId: 'QT49', testName: 'Trạng thái đang được bước dùng bị xoá ở Danh mục Trạng thái', url: 'https://ubmattran-caobang.ddns.net/admin/Catalog/StatusConfigs',
      expected: 'Danh mục cho «Xóa»: trạng thái chuyển «Ngưng dùng», không xoá hẳn, không 5xx. Bước đang dùng trạng thái đó vẫn hiện trạng thái đã gán trên màn cấu hình, ô không lỗi (QA chốt thay khách 07/10, Q-MTTQ-129).',
      actual: 'Bước (trên quy trình QA tự tạo QT_QAAT): trạng thái QA_AUTOTEST_TT đang dùng → mở cấu hình, bước 3 chọn «QA_AUTOTEST_TT», Lưu nháp HTTP 200 (API bước 3 statusCode=QA_AUTOTEST_TT) → Danh mục › Trạng thái, lọc mã, bấm «Xóa», hộp hỏi «…sẽ chuyển sang trạng thái Ngưng dùng (không xóa dữ liệu)…», Đồng ý: DELETE /api/app/status-config/{id} → 204, dòng thành «Ngưng dùng» (đúng). Mở lại cấu hình bước 3: ô Trạng thái hồ sơ hiện «— Không gán —», trong khi API bản nháp vẫn trả bước 3 statusCode=QA_AUTOTEST_TT. Màn hình hiển thị sai dữ liệu; nếu admin bấm Lưu nháp lúc này nhiều khả năng bước mất trạng thái mà không biết.',
      evidence: { screenshot: R('202610071724-qtqa', 'QT49/QT49__mo-lai-b3.png') },
    },
  },
};

if (process.argv.includes('--tim-trung')) {
  const seen = new Map();
  for (const [l, x] of Object.entries(BUGS)) {
    for (const t of x.tim) {
      const r = await searchDuplicates({ projectKey: 'MTTQ', title: t, testId: x.b.testId.split(',')[0] });
      const hits = r.matches.filter((m) => /Lắng nghe dân nói/i.test(m.title) && /quy trình|Lưu nháp|Xuất bản|SLA|bước/i.test(m.title));
      for (const m of hits) seen.set(m.id, `${l} · #${m.id} [${m.state}] ${m.title}`);
    }
  }
  console.log([...seen.values()].join('\n') || '(không có ứng viên trùng)');
  process.exit(0);
}

for (const l of process.argv.slice(2)) {
  const x = BUGS[l];
  if (!x) throw new Error('Không có ' + l);
  const r = await createBug({
    bundle: { project: 'MTTQ', projectKey: 'MTTQ', env: 'UAT', source: 'run-tc', sourcePath: `projects/MTTQ/results/quy-trinh · BUG-LIST.md ${l}`, ...x.b },
    analysis: { classification: 'PRODUCT_BUG', evidenceStrength: 'strong', eligibleForAdo: true, reason: `QA xác nhận bug 07/10/2026 (decisions.md D-24). Sổ gốc: BUG-LIST.md ${l}.` },
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title: x.title,
    iterationPath: ITER,
  });
  console.log(JSON.stringify({ l, id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
}
