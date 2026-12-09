/**
 * Log 6 bug Trang Quản trị CongDuc (Product) → ADO Portal / Portal Merit
 * QA 2026-12-08 — tiếp đợt manual app
 *
 * node projects/CongDuc/defects/log-bugs-admin-20261208.mjs
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { createBug } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const ENV = 'Product';
const URL = 'https://congduc-qc.qchub.vn/';
const SOURCE = 'manual-app · 2026-12-08 · QA Phuong · Trang Quản trị';

const bugs = [
  {
    key: 'L-13',
    title: '[Quản trị / Quản lí công đức] UI che mất trạng thái «Chờ thanh toán»',
    feature: 'Quản trị › Quản lí công đức',
    steps: [
      'Đăng nhập Quản trị trên Product',
      'Vào Quản lí công đức',
      'Quan sát trạng thái / nhãn «Chờ thanh toán» trên danh sách hoặc chi tiết',
    ],
    actual: 'UI che mất nội dung «Chờ thanh toán» — không đọc được / bị overlap.',
    expected: 'Trạng thái «Chờ thanh toán» hiển thị đầy đủ, không bị che.',
  },
  {
    key: 'L-14',
    title: '[Quản trị / Quản lí công đức] Phần lọc và tìm kiếm lỗi UI',
    feature: 'Quản trị › Quản lí công đức › Lọc / tìm kiếm',
    steps: [
      'Vào Quản lí công đức',
      'Mở / thao tác vùng lọc và tìm kiếm',
      'Quan sát layout, control, trạng thái hiển thị',
    ],
    actual: 'Phần lọc, tìm kiếm bị lỗi UI (layout / hiển thị sai).',
    expected: 'Vùng lọc và tìm kiếm hiển thị đúng, dùng được bình thường.',
  },
  {
    key: 'L-15',
    title: '[Quản trị / Bảng vàng công đức] Bật/tắt toggle hiển thị trả về lỗi 500',
    feature: 'Quản trị › Bảng vàng công đức',
    steps: [
      'Vào Bảng vàng công đức',
      'Click toggle hiển thị',
    ],
    actual: 'Hệ thống báo lỗi 500.',
    expected: 'Toggle hiển thị thành công, không lỗi server; trạng thái cập nhật đúng.',
  },
  {
    key: 'L-16',
    title: '[Quản trị / Lập phiếu chi] Chế độ dark — chữ nội dung chi không nhìn thấy',
    feature: 'Quản trị › Lập phiếu chi',
    steps: [
      'Bật chế độ dark trên hệ thống',
      'Vào Lập phiếu chi',
      'Nhập / quan sát trường nội dung chi',
    ],
    actual: 'Chữ trong trường nội dung chi không nhìn thấy (tương phản / màu chữ sai trên dark).',
    expected: 'Chữ nội dung chi đọc được rõ trên dark mode.',
  },
  {
    key: 'L-17',
    title: '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa và còn nút Lưu & gửi duyệt',
    feature: 'Quản trị › Phiếu chi (đã duyệt / đã chốt)',
    steps: [
      'Tạo phiếu chi và duyệt / chốt thành công',
      'Mở xem phiếu chi đã duyệt, đã chốt',
      'Quan sát popup / form và các nút',
      'Thử click «Lưu» / «Lưu & gửi duyệt»',
    ],
    actual:
      'Mở xem vẫn hiện popup «sửa phiếu chi», cho phép sửa, còn nút «Lưu & gửi duyệt»; click Lưu không có gì thay đổi.',
    expected:
      'Phiếu đã duyệt không được sửa — chỉ có nút Xem. Click Xem: các trường và nút đều disable, không chỉnh sửa được.',
  },
  {
    key: 'L-18',
    title: '[Công khai thu – chi] Phiếu chi đã duyệt/đã chốt — Số tiền đã chi không hiển thị',
    feature: 'Trang công khai › Số tiền đã chi',
    steps: [
      'Có phiếu chi đã duyệt, đã chốt trên hệ thống',
      'Mở trang công khai thu – chi',
      'Kiểm tra hiển thị «Số tiền đã chi»',
    ],
    actual: 'Số tiền đã chi không hiển thị trên trang công khai.',
    expected: 'Số tiền đã chi của phiếu đã duyệt/đã chốt phải hiển thị đúng trên trang công khai.',
  },
];

const outPath = path.join(dir, '_created-admin-20261208.json');
const results = [];

for (const b of bugs) {
  const r = await createBug({
    bundle: {
      project: 'CongDuc',
      projectKey: 'CongDuc',
      env: ENV,
      feature: b.feature,
      testId: `MANUAL-${b.key}`,
      testName: b.title,
      url: URL,
      steps: b.steps,
      expected: b.expected,
      actual: b.actual,
      source: SOURCE,
      sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
      automationNote: 'Manual – test trên app Product (Trang Quản trị)',
      evidenceNote: 'QA manual 2026-12-08 (không có screenshot đính kèm lúc log)',
    },
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      proposedTitle: b.title,
      reason: 'QA xác nhận bug manual Trang Quản trị trên Product.',
    },
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title: b.title,
    iterationPath: ITER,
  });

  results.push({
    key: b.key,
    title: b.title,
    workItemId: r.workItemId,
    taskboardUrl: r.taskboardUrl,
  });
  console.log(`${b.key} → #${r.workItemId}`);
}

fs.writeFileSync(outPath, JSON.stringify({ createdAt: new Date().toISOString(), iteration: ITER, results }, null, 2), 'utf8');
console.log(JSON.stringify(results, null, 2));
