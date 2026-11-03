import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { AppShellPage } from '../pages/app-shell.page';
import { DatasetsPage } from '../pages/datasets.page';
import { AssistantsPage } from '../pages/assistants.page';
import { ENV, assertDungHe, type AccountAlias } from './env';

type LuminaFixtures = {
  loginPage: LoginPage;
  appShell: AppShellPage;
  datasetsPage: DatasetsPage;
  assistantsPage: AssistantsPage;
  env: typeof ENV;
  loginAs: (alias: AccountAlias) => Promise<void>;
};

export const test = base.extend<LuminaFixtures>({
  env: async ({}, use) => {
    assertDungHe();
    await use(ENV);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  appShell: async ({ page }, use) => {
    await use(new AppShellPage(page));
  },
  datasetsPage: async ({ page }, use) => {
    await use(new DatasetsPage(page));
  },
  assistantsPage: async ({ page }, use) => {
    await use(new AssistantsPage(page));
  },
  loginAs: async ({ loginPage, appShell, page }, use) => {
    await use(async (alias: AccountAlias) => {
      const acc = ENV.accounts[alias];
      await page.context().clearCookies();
      await page
        .evaluate(() => {
          try {
            localStorage.clear();
          } catch {
            /* ignore */
          }
        })
        .catch(() => undefined);
      await loginPage.goto();
      await loginPage.login(acc.email(), acc.pass());
      await loginPage.expectLeftLogin(45_000);
      await appShell.gotoChatList().catch(() => undefined);
    });
  },
});

export { expect, ENV };
