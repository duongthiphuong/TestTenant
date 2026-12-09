/** Dump labels + required validation inside CongDuc create modals */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduc-qc.qchub.vn';
const OUT = path.join(dir, 'probe-asterisk-modals.json');

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 90000 });
  if (await page.locator('input[type="password"]').count()) {
    await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill('admin');
    await page.locator('input[type="password"]').first().fill('Qc@06#286');
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(4000);
  }
}

async function dumpModal(page, name) {
  return page.evaluate((pageName) => {
    const root = document.querySelector('.ant-modal-wrap:not([style*="display: none"]) .ant-modal, .modal.show, [role="dialog"]') || document.querySelector('.ant-modal');
    if (!root) return { pageName, open: false };
    const labels = [...root.querySelectorAll('label')].map((lab) => {
      const text = (lab.innerText || '').replace(/\s+/g, ' ').trim();
      const html = lab.outerHTML;
      const hasCdReq = /cd-req/.test(html);
      const hidden = /cd-req[^>]*\bhidden\b|\bhidden\b[^>]*cd-req/.test(html);
      const starChar = /\*/.test(text);
      return {
        text,
        hasVisibleStar: (hasCdReq && !hidden) || (starChar && !/tùy chọn/i.test(text)),
        html: html.slice(0, 240),
      };
    });
    const errors = [...root.querySelectorAll('.text-danger, .invalid-feedback, .ant-form-item-explain-error, [class*="error"], .cd-field-error, .field-error')].map((e) => (e.innerText || '').trim()).filter(Boolean);
    return {
      pageName,
      open: true,
      title: (root.querySelector('.ant-modal-title, .modal-title, h1, h2, h3')?.innerText || '').trim(),
      labels,
      errors,
      text: (root.innerText || '').slice(0, 2500),
    };
  }, name);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await login(page);
  const results = [];

  const jobs = [
    {
      name: 'doi-soat-ket',
      url: `${BASE}/Admin/Merit/CongDuc/Quy/DoiSoatKet`,
      open: null,
      save: 'Ghi nhận đối soát',
      clear: async () => {
        await page.evaluate(() => {
          const lab = [...document.querySelectorAll('label')].find((l) => /Số tiền đếm trong két/i.test(l.innerText || ''));
          const wrap = lab?.parentElement;
          const inp = wrap?.querySelector('input');
          if (inp) {
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
      },
    },
    {
      name: 'them-loai-hien-vat',
      url: `${BASE}/Admin/Merit/CongDuc/HienVat`,
      open: 'Thêm loại hiện vật',
      save: 'Lưu loại',
      clear: async () => {
        await page.evaluate(() => {
          for (const lab of document.querySelectorAll('.ant-modal label')) {
            if (!/Tên loại hiện vật|Mã loại/i.test(lab.innerText || '')) continue;
            const wrap = lab.parentElement;
            const inp = wrap?.querySelector('input');
            if (inp && !inp.readOnly) {
              inp.value = '';
              inp.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }
        });
      },
    },
    {
      name: 'lap-phieu-chi',
      url: `${BASE}/Admin/Merit/CongDuc/Chi`,
      open: 'Lập phiếu chi',
      save: 'Lưu',
      clear: async () => {
        await page.evaluate(() => {
          for (const inp of document.querySelectorAll('.ant-modal input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .ant-modal textarea')) {
            if (inp.disabled || inp.readOnly) continue;
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
      },
    },
    {
      name: 'lap-phieu-thu',
      url: `${BASE}/Admin/Merit/CongDuc/Thu`,
      open: 'Lập phiếu thu',
      save: 'Lưu',
      clear: async () => {
        await page.evaluate(() => {
          for (const inp of document.querySelectorAll('.ant-modal input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .ant-modal textarea')) {
            if (inp.disabled || inp.readOnly) continue;
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
      },
    },
    {
      name: 'them-diem',
      url: `${BASE}/Admin/Merit/CongDuc/DiemTiepNhan`,
      open: 'Thêm điểm',
      save: 'Lưu',
      clear: async () => {
        await page.evaluate(() => {
          for (const inp of document.querySelectorAll('.ant-modal input:not([type=hidden]), .ant-modal textarea')) {
            if (inp.disabled || inp.readOnly) continue;
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
      },
    },
    {
      name: 'them-kho',
      url: `${BASE}/Admin/Merit/CongDuc/Kho`,
      open: 'Thêm kho',
      save: 'Lưu',
      clear: async () => {
        await page.evaluate(() => {
          for (const inp of document.querySelectorAll('.ant-modal input:not([type=hidden]), .ant-modal textarea')) {
            if (inp.disabled || inp.readOnly) continue;
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
      },
    },
  ];

  for (const job of jobs) {
    await page.goto(job.url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    if (job.open) {
      const btn = page.locator(`button:visible:has-text("${job.open}"), a:visible:has-text("${job.open}")`).first();
      if (!(await btn.count())) {
        results.push({ name: job.name, error: 'open button not found' });
        continue;
      }
      await btn.click();
      await page.waitForTimeout(1000);
    }
    const before = await dumpModal(page, job.name);
    // for doi-soat the form is page card not modal
    if (!before.open && job.name === 'doi-soat-ket') {
      const pageLabels = await page.evaluate(() => {
        const card = [...document.querySelectorAll('h1,h2,h3,h4,.card,.panel')].find((el) => /Lập biên bản đối soát/i.test(el.innerText || ''))?.closest('.card, .panel, section, div');
        const root = card || document.querySelector('main') || document.body;
        return [...root.querySelectorAll('label')].map((lab) => {
          const text = (lab.innerText || '').replace(/\s+/g, ' ').trim();
          const html = lab.outerHTML;
          const hasCdReq = /cd-req/.test(html);
          const hidden = /cd-req[^>]*\bhidden\b/.test(html);
          return { text, hasVisibleStar: hasCdReq && !hidden || (/\*/.test(text) && !/tùy chọn/i.test(text)), html: html.slice(0, 240) };
        });
      });
      await job.clear();
      await page.locator(`button:has-text("${job.save}")`).first().click();
      await page.waitForTimeout(1000);
      const errors = await page.evaluate(() => [...document.querySelectorAll('.text-danger, .invalid-feedback, [class*="error"]')].map((e) => (e.innerText || '').trim()).filter(Boolean));
      results.push({ name: job.name, mode: 'page-form', labels: pageLabels, errors, missingStar: pageLabels.filter((l) => l.text && !l.hasVisibleStar && !/tùy chọn|tuỳ chọn/i.test(l.text)) });
      continue;
    }

    await job.clear?.();
    // click save - may be multiple; prefer primary
    const save = page.locator(`.ant-modal button:visible:has-text("${job.save}"), .ant-modal button.btn-primary:visible, .ant-modal button:visible:has-text("Lưu")`).first();
    if (await save.count()) {
      await save.click();
      await page.waitForTimeout(1200);
    }
    const after = await dumpModal(page, job.name + '-after');
    const missingStar = (after.labels || before.labels || []).filter((l) => l.text && !l.hasVisibleStar && !/tùy chọn|tuỳ chọn|không bắt buộc/i.test(l.text));
    results.push({
      name: job.name,
      title: after.title || before.title,
      labels: after.labels || before.labels,
      errors: after.errors || [],
      missingStar,
      textSample: (after.text || before.text || '').slice(0, 1200),
    });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  await browser.close();
  fs.writeFileSync(OUT, JSON.stringify({ probedAt: new Date().toISOString(), results }, null, 2));
  for (const r of results) {
    console.log('\n##', r.name, r.title || '');
    console.log('errors:', r.errors);
    console.log('missingStar:', (r.missingStar || []).map((x) => x.text));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
