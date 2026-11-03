/**
 * Setup: session admin / nghiệp vụ cho W0–W4.
 * Citizen không lưu storageState (form công khai tự login trong case).
 */
import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { LayoutPage } from '../pages/layout.page';
import { ENV, type AccountAlias } from './env';

const AUTH_DIR = path.join(__dirname, '..', '.auth');

function ensureAuthDir() {
  if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true });
}

async function saveRole(page: import('@playwright/test').Page, alias: AccountAlias, file: string) {
  const acc = ENV.accounts[alias];
  const login = new LoginPage(page);
  const layout = new LayoutPage(page);
  await login.goto();
  await login.login(acc.user, acc.pass());
  await login.expectLeftLogin();
  await layout.gotoHome();
  await layout.expectAdminShell();
  const me = await layout.currentUserFromApi();
  expect(me.userName, `session ${alias}`).toBeTruthy();
  ensureAuthDir();
  await page.context().storageState({ path: path.join(AUTH_DIR, file) });
}

const roles: { alias: AccountAlias; file: string }[] = [
  { alias: 'admin', file: 'admin.json' },
  { alias: 'mttqTinh', file: 'mttq-tinh.json' },
  { alias: 'banTinh', file: 'ban-tinh.json' },
  { alias: 'hdndTinh', file: 'hdnd-tinh.json' },
  { alias: 'ubndTinh', file: 'ubnd-tinh.json' },
  { alias: 'viewerTinh', file: 'viewer-tinh.json' },
];

for (const r of roles) {
  setup(`auth ${r.file.replace('.json', '')}`, async ({ page }) => {
    await saveRole(page, r.alias, r.file);
  });
}
