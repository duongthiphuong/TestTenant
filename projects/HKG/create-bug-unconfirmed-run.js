const path = require('path');
const { createBug } = require('../../.claude/skills/log-bug/scripts/ado-client');

const evidenceDir = path.join(__dirname, 'results', 'probe-survey-unconfirmed-similar-2026-12-21T06-35-50', 'evidence');
const shot1 = path.join(evidenceDir, '01-admin-panel-cong-bo.png');

const bundle = {
  project: 'HKG',
  projectKey: 'HKG',
  env: 'Staging · https://imeeting.ddns.net',
  feature: 'Phiếu biểu quyết trong phiên → panel Quản trị → tab Phiếu biểu quyết',
  testId: 'MANUAL-PLP-UNCONFIRMED-RUN',
  testName: 'Chưa xác nhận tham gia vẫn hiện nút Chạy phiếu và toast Rejected',
  automationNote: 'Manual + Playwright probe 2026-12-21',
  url: 'https://imeeting.ddns.net',
  evidenceNote: 'projects/HKG/results/probe-survey-unconfirmed-similar-2026-12-21T06-35-50/ · probe-survey-run-admin-unconfirmed-2026-12-21T06-25-56/',
  evidence: { screenshot: shot1 },
  steps: [
    'Đăng nhập admin_A. Tạo phiên, chủ trì là chu_tri, admin_A là người tham gia.',
    'Trên form phiên tạo phiếu biểu quyết, người điều hành và người được hỏi là admin. Lưu, Gửi duyệt, Công bố.',
    'admin_A không bấm Xác nhận tham gia.',
    'Mở panel Quản trị phiên → tab Phiếu biểu quyết. Quan sát nút Chạy phiếu rồi bấm.',
    'Lặp lại sau khi chu_tri bắt đầu phiên, admin_A vẫn chưa xác nhận tham gia.',
    'Đối chứng: admin_A xác nhận tham gia rồi bấm Chạy phiếu.',
  ],
  actual: 'Khi admin_A chưa xác nhận tham gia, panel Quản trị vẫn hiện nút Chạy phiếu ở cả lúc phiên Công bố và lúc Đang diễn ra. Bấm nút thì toast «Rejected», phiếu vẫn Hoạt động. Sau khi xác nhận tham gia thì chạy được, phiếu chuyển Đang biểu quyết.',
  expected: 'Chưa xác nhận tham gia thì không khởi chạy được phiếu gắn phiên (D-04). Theo R-13 / Q-HKG-184 nên ẩn nút Chạy phiếu. Nếu vẫn hiện nút thì thông báo phải nói rõ cần xác nhận tham gia, không chỉ «Rejected».',
};

(async () => {
  const created = await createBug({
    bundle,
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      proposedTitle: '[Phiếu biểu quyết] Chưa xác nhận tham gia vẫn hiện nút Chạy phiếu và toast «Rejected»',
    },
    guards: {
      CONFIRMED_BY_QA: true,
      CREATE_NEW_BUG: true,
      eligibleForAdo: true,
      project: 'HKG',
    },
    title: '[Phiếu biểu quyết] Chưa xác nhận tham gia vẫn hiện nút Chạy phiếu và toast «Rejected»',
  });

  console.log(JSON.stringify({
    workItemId: created.workItemId,
    workItemUrl: created.workItemUrl,
    taskboardUrl: created.taskboardUrl,
    editUrl: created.editUrl,
    iterationPath: created.iterationPath,
    areaPath: created.areaPath,
    attachWarnings: created.attachWarnings,
  }, null, 2));
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
