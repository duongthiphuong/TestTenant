import { test as base, expect } from '@playwright/test';
import { ENV } from './env';
import { LoginPage } from '../pages/login.page';
import { AdminPage } from '../pages/admin.page';
import { ContentListPage } from '../pages/content-list.page';
import { TinTucPage } from '../pages/tin-tuc.page';

type Fixtures = {
  env: typeof ENV;
  loginPage: LoginPage;
  adminPage: AdminPage;
  contentListPage: ContentListPage;
  tinTucPage: TinTucPage;
};

export const test = base.extend<Fixtures>({
  env: async ({}, use) => {
    await use(ENV);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  adminPage: async ({ page }, use) => {
    await use(new AdminPage(page));
  },
  contentListPage: async ({ page }, use) => {
    await use(new ContentListPage(page));
  },
  tinTucPage: async ({ page }, use) => {
    await use(new TinTucPage(page));
  },
});

export { expect, ENV };
