import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ENV } from './env';
import { LoginPage } from '../pages/login.page';

const AUTH_DIR = path.resolve(__dirname, '../.auth');
const AUTH_FILE = path.join(AUTH_DIR, 'quantri.json');

setup('authenticate quantri', async ({ page }) => {
  // eslint-disable-next-line no-console
  console.log(`[E-02] auth setup · BASE=${ENV.BASE_URL} · TARGET=${ENV.TARGET_DU_KIEN}`);
  fs.mkdirSync(AUTH_DIR, { recursive: true });

  const login = new LoginPage(page);
  await login.gotoHome(ENV.BASE_URL);
  await login.openSignIn(ENV.BASE_URL);
  await login.login(ENV.accounts.quantri.username(), ENV.accounts.quantri.password());
  await login.expectLoggedInShell();
  await expect(page).not.toHaveURL(/SignIn/i);

  await page.context().storageState({ path: AUTH_FILE });
});
