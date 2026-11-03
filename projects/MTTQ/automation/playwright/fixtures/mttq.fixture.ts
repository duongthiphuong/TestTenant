import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { LayoutPage } from '../pages/layout.page';
import { PetitionsListPage } from '../pages/petitions-list.page';
import { CreateManualPage } from '../pages/create-manual.page';
import { PetitionDetailPage } from '../pages/petition-detail.page';
import { WorkflowConfigPage } from '../pages/workflow-config.page';
import { PublicHomePage } from '../pages/public-home.page';
import { PublicSubmitPage } from '../pages/public-submit.page';
import { PublicLookupPage } from '../pages/public-lookup.page';
import { PublicStaticPage } from '../pages/public-static.page';
import { AdminSmokePage } from '../pages/admin-smoke.page';
import { ENV, type AccountAlias } from './env';

type MttqFixtures = {
  loginPage: LoginPage;
  layoutPage: LayoutPage;
  petitionsListPage: PetitionsListPage;
  createManualPage: CreateManualPage;
  petitionDetailPage: PetitionDetailPage;
  workflowConfigPage: WorkflowConfigPage;
  publicHomePage: PublicHomePage;
  publicSubmitPage: PublicSubmitPage;
  publicLookupPage: PublicLookupPage;
  publicStaticPage: PublicStaticPage;
  adminSmokePage: AdminSmokePage;
  env: typeof ENV;
  loginAs: (alias: AccountAlias) => Promise<void>;
};

export const test = base.extend<MttqFixtures>({
  env: async ({}, use) => {
    await use(ENV);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  layoutPage: async ({ page }, use) => {
    await use(new LayoutPage(page));
  },
  petitionsListPage: async ({ page }, use) => {
    await use(new PetitionsListPage(page));
  },
  createManualPage: async ({ page }, use) => {
    await use(new CreateManualPage(page));
  },
  petitionDetailPage: async ({ page }, use) => {
    await use(new PetitionDetailPage(page));
  },
  workflowConfigPage: async ({ page }, use) => {
    await use(new WorkflowConfigPage(page));
  },
  publicHomePage: async ({ page }, use) => {
    await use(new PublicHomePage(page));
  },
  publicSubmitPage: async ({ page }, use) => {
    await use(new PublicSubmitPage(page));
  },
  publicLookupPage: async ({ page }, use) => {
    await use(new PublicLookupPage(page));
  },
  publicStaticPage: async ({ page }, use) => {
    await use(new PublicStaticPage(page));
  },
  adminSmokePage: async ({ page }, use) => {
    await use(new AdminSmokePage(page));
  },
  loginAs: async ({ loginPage, layoutPage, page }, use) => {
    await use(async (alias: AccountAlias) => {
      const acc = ENV.accounts[alias];
      await page.context().clearCookies();
      await loginPage.goto();
      await loginPage.login(acc.user, acc.pass());
      await loginPage.expectLeftLogin(30_000);
      if (alias !== 'citizen') {
        await layoutPage.gotoHome().catch(() => undefined);
      }
    });
  },
});

export { expect, ENV };
