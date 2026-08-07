import { defineConfig, devices } from '@playwright/test';
import { ENV } from './tests/env';

export default defineConfig({
  // Toàn suite dùng CHUNG 1 tài khoản admin (UAT chỉ có 1 tài khoản tính đến 2026-08-06) và thao tác
  // trên dữ liệu thật → chạy tuần tự, 1 worker. Song song sẽ đụng session và làm nhiễu case đếm bản ghi.
  fullyParallel: false,
  workers: 1,

  // Không retry: 1 lần fail là ghi nhận fail thật, không che bằng retry.
  retries: 0,

  reporter: [
    ['list'],
    ['json', { outputFile: '../../results/mttq-caobang/playwright-report.json' }],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  timeout: 60_000, // case duyệt nhiều trang / nhiều viewport cần dài hơn mặc định
  expect: { timeout: 10_000 },

  use: {
    baseURL: ENV.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    ignoreHTTPSErrors: true, // UAT chạy trên ddns.net, chứng chỉ có thể không khớp
    locale: 'vi-VN',
  },

  projects: [
    {
      // §0.3 — dựng FIX-01…FIX-10. TẠO DỮ LIỆU THẬT: chỉ chạy khi MTTQ_ALLOW_CREATE=1.
      name: 'seed',
      testDir: './seed',
      testMatch: /.*\.setup\.ts/, // mặc định của Playwright chỉ nhận *.spec.ts/*.test.ts
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'pub',
      testDir: './tests',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
