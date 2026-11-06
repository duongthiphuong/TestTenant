import { defineConfig, devices } from '@playwright/test';
import { ENV } from './fixtures/env';

/**
 * Suite POM MTTQ (gen-test-script / WAVES).
 * retries=0 khớp E-05 kho. ignoreHTTPSErrors: UAT ddns.
 */
export default defineConfig({
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL: ENV.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    ignoreHTTPSErrors: true,
    locale: 'vi-VN',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      testDir: './tests',
      testIgnore: /tests[\\/](negative|edge|validate)[\\/]/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
    /**
     * Negative tự loginAs / clearCookies — không phụ thuộc .auth đủ 6 role
     * (tránh một MK Ban lệch làm BLOCKED cả batch toast).
     */
    {
      name: 'negative',
      testDir: './tests/negative',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'edge',
      testDir: './tests/edge',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'validate',
      testDir: './tests/validate',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
