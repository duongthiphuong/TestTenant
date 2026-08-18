import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // các case AUTH thao tác chung 1 tài khoản thật — chạy tuần tự để tránh đụng session nhau
  workers: 1,
  retries: 0, // không retry — 1 lần fail là ghi nhận fail thật, không che bằng retry (đúng nguyên tắc "không bịa kết quả")
  reporter: [
    ['list'],
    ['json', { outputFile: '../../results/full-suite/playwright-report.json' }],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  timeout: 15_000,
  expect: { timeout: 8_000 },
  use: {
    // Lấy từ môi trường, không ghi cứng: có nhiều hệ Lumina chạy song song và chúng khác nhau cả
    // dữ liệu lẫn sơ đồ route. Xem `../ocr-testdata/base-url.js` để biết lý do đầy đủ.
    baseURL: require('../ocr-testdata/base-url').layBaseUrl(),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
