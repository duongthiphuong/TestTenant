/**
 * Setup: lưu session admin + user vào .auth/*.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { AppShellPage } from '../pages/app-shell.page';
import { ENV, assertDungHe, type AccountAlias } from './env';

const AUTH_DIR = path.join(__dirname, '..', '.auth');

function ensureAuthDir() {
  if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true });
}

async function saveRole(page: import('@playwright/test').Page, alias: AccountAlias, file: string) {
  assertDungHe();
  const acc = ENV.accounts[alias];
  const login = new LoginPage(page);
  const shell = new AppShellPage(page);
  await login.goto();
  await login.login(acc.email(), acc.pass());
  await login.expectLeftLogin();
  const tok = await login.authToken();
  expect(tok, `token ${alias}`).toBeTruthy();
  await shell.gotoChatList();
  await shell.expectLoggedInShell();
  ensureAuthDir();
  await page.context().storageState({ path: path.join(AUTH_DIR, file) });
}

setup('auth admin', async ({ page }) => {
  await saveRole(page, 'admin', 'admin.json');
});

setup('auth user', async ({ page }) => {
  await saveRole(page, 'user', 'user.json');
});
