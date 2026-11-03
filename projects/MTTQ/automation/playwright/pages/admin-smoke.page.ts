import { type Page, expect } from '@playwright/test';

/** Mở màn admin chỉ đọc — assert không Login/5xx/stack. */
export class AdminSmokePage {
  constructor(readonly page: Page) {}

  async open(
    path: string,
    opts?: { allowAccessDenied?: boolean; allowServerError?: boolean; hint?: RegExp },
  ) {
    const res = await this.page.goto(path, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    const status = res?.status() ?? 0;
    const url = this.page.url();
    const body = await this.page.locator('body').innerText();
    const serverError =
      status >= 500 || /SqlException|stack trace|NullReferenceException|500 - Internal Server Error/i.test(body);
    if (opts?.allowAccessDenied) {
      return {
        status,
        url,
        body,
        denied: /AccessDenied|Account\/Login|httpStatusCode=40[13]/i.test(url),
        serverError,
      };
    }
    expect(url, path).not.toMatch(/\/Account\/Login/i);
    if (opts?.allowServerError) {
      return { status, url, body, denied: false, serverError };
    }
    expect(serverError, `${path} không được 5xx/stack`).toBeFalsy();
    expect(status, `${path} HTTP`).toBeLessThan(500);
    if (opts?.hint) expect(body, path).toMatch(opts.hint);
    return { status, url, body, denied: false };
  }
}
