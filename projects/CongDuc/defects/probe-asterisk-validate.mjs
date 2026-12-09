/**
 * Confirm required fields missing * by empty-submit on key CongDuc admin forms
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(dir, 'probe-asterisk-validate.json');
const BASE = 'https://congduc-qc.qchub.vn';
const USER = 'admin';
const PASS = 'Qc@06#286';
const confirmed = [];

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 90000 });
  if (await page.locator('input[type="password"]').count()) {
    await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill(USER);
    await page.locator('input[type="password"]').first().fill(PASS);
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(4000);
  }
}

function labelStarInfo(html, text) {
  const hasCdReq = /class="cd-req"[^>]*>\s*\*/.test(html || '');
  const hidden = /class="cd-req"[^>]*hidden/.test(html || '') || /hidden[^>]*class="cd-req"/.test(html || '');
  const starInText = /\*/.test(text || '');
  return { visible: (hasCdReq && !hidden) || (starInText && !hasCdReq), hasCdReq, hidden };
}

async function collectRequiredMissingStar(page, pageName) {
  const rows = await page.evaluate(() => {
    const out = [];
    // error nodes
    const errors = [...document.querySelectorAll('.ant-form-item-explain-error, .invalid-feedback, .field-validation-error, .text-danger, [class*="error"], .cd-error, .form-error')];
    for (const e of errors) {
      const msg = (e.innerText || '').trim();
      if (!/bắt buộc|required|không được để trống|phải nhập|vui lòng/i.test(msg) && msg.length > 0 && !/bắt buộc|required|trống/i.test(msg)) {
        // still keep short field-level messages near inputs
        if (msg.length > 80) continue;
      }
      if (!msg) continue;
      let root = e.closest('.cd-field, .form-group, .mb-3, .ant-form-item, label') || e.parentElement;
      // walk up to find label
      let lab = null;
      let cur = e;
      for (let i = 0; i < 6 && cur; i++) {
        lab = cur.querySelector?.('label') || (cur.previousElementSibling?.tagName === 'LABEL' ? cur.previousElementSibling : null);
        if (lab) break;
        // label wrapping pattern: label then input sibling structure
        const prev = cur.previousElementSibling;
        if (prev?.tagName === 'LABEL') {
          lab = prev;
          break;
        }
        cur = cur.parentElement;
      }
      const label = (lab?.innerText || '').replace(/\s+/g, ' ').trim();
      const html = lab?.outerHTML || '';
      out.push({ label, msg: msg.slice(0, 120), html: html.slice(0, 220) });
    }
    // also scan for aria-invalid
    for (const inp of document.querySelectorAll('[aria-invalid="true"], .is-invalid, input:invalid')) {
      const wrap = inp.closest('.cd-field, .form-group, .mb-3, .ant-form-item') || inp.parentElement;
      const lab = wrap?.querySelector('label') || wrap?.previousElementSibling;
      out.push({
        label: ((lab?.innerText || inp.getAttribute('aria-label') || inp.name || '') + '').replace(/\s+/g, ' ').trim(),
        msg: 'aria-invalid/is-invalid',
        html: lab?.outerHTML?.slice(0, 220) || '',
      });
    }
    return out;
  });

  for (const r of rows) {
    if (!r.label) continue;
    if (/tùy chọn|không bắt buộc/i.test(r.label)) continue;
    const star = labelStarInfo(r.html, r.label);
    if (!star.visible) {
      confirmed.push({
        page: pageName,
        field: r.label.replace(/\s*\*$/, '').trim(),
        msg: r.msg,
        url: page.url(),
        evidence: 'Validation bắt buộc / invalid khi submit trống + label thiếu * hiển thị',
      });
    }
  }
  return rows;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await login(page);

  // 1) Đối soát két — clear amount, click Ghi nhận
  await page.goto(`${BASE}/Admin/Merit/CongDuc/Quy/DoiSoatKet`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const amount = page.locator('label:has-text("Số tiền đếm trong két")').locator('..').locator('input').first();
  if (await amount.count()) {
    await amount.fill('');
  } else {
    // fallback first editable number-ish input in form card
    const inputs = page.locator('main input:visible, .content input:visible');
    const n = await inputs.count();
    for (let i = 0; i < n; i++) {
      const el = inputs.nth(i);
      const ph = ((await el.getAttribute('placeholder')) || '') + (await el.evaluate((e) => e.previousElementSibling?.textContent || ''));
      // clear cash count field - often value 0
      const v = await el.inputValue().catch(() => '');
      if (v === '0' || v === '') {
        await el.fill('');
        break;
      }
    }
  }
  await page.locator('button:has-text("Ghi nhận đối soát")').first().click();
  await page.waitForTimeout(1000);
  await collectRequiredMissingStar(page, 'Đối soát két / Lập biên bản đối soát');
  // also force finding if label lacks * (QA confirmed required)
  const labHtml = await page.locator('label:has-text("Số tiền đếm trong két")').first().evaluate((el) => el.outerHTML).catch(() => '');
  if (labHtml && !/cd-req/.test(labHtml) && !/\*>/.test(labHtml)) {
    confirmed.push({
      page: 'Đối soát két / Lập biên bản đối soát',
      field: 'Số tiền đếm trong két',
      msg: 'QA: bắt buộc; label không có *',
      url: page.url(),
      evidence: 'Label HTML không có span.cd-req / *',
    });
  }

  // 2) Loại hiện vật
  await page.goto(`${BASE}/Admin/Merit/CongDuc/HienVat`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.locator('button:has-text("Thêm loại"), a:has-text("Thêm loại")').first().click();
  await page.waitForTimeout(1000);
  // clear name
  const nameInput = page.locator('.ant-modal input[placeholder*="Lư hương"], .ant-modal label:has-text("Tên loại hiện vật") ~ input, .ant-modal label:has-text("TÊN LOẠI")').first();
  // better: find by label text proximity
  await page.evaluate(() => {
    const labs = [...document.querySelectorAll('.ant-modal label, label')];
    const lab = labs.find((l) => /Tên loại hiện vật/i.test(l.innerText || ''));
    if (!lab) return;
    const wrap = lab.closest('div') || lab.parentElement;
    const inp = wrap?.querySelector('input') || lab.parentElement?.querySelector('input');
    if (inp) {
      inp.value = '';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.locator('.ant-modal button:has-text("Lưu loại"), button:has-text("Lưu loại")').first().click();
  await page.waitForTimeout(1000);
  await collectRequiredMissingStar(page, 'Loại hiện vật / Thêm loại hiện vật');
  const tenHtml = await page.evaluate(() => {
    const lab = [...document.querySelectorAll('label')].find((l) => /Tên loại hiện vật/i.test(l.innerText || ''));
    return lab?.outerHTML || '';
  });
  if (tenHtml && !/cd-req/.test(tenHtml)) {
    confirmed.push({
      page: 'Loại hiện vật / Thêm loại hiện vật',
      field: 'Tên loại hiện vật',
      msg: 'QA: bắt buộc; label không có *',
      url: page.url(),
      evidence: 'Label HTML không có span.cd-req / *',
    });
  }

  // 3) Scan other opened create modals: clear all text inputs then save
  const more = [
    { url: `${BASE}/Admin/Merit/CongDuc/Chi`, open: 'Lập phiếu chi', save: 'Lưu', name: 'Quản lý chi / Lập phiếu chi' },
    { url: `${BASE}/Admin/Merit/CongDuc/Thu`, open: 'Lập phiếu thu', save: 'Lưu', name: 'Quản lý thu / Lập phiếu thu' },
    { url: `${BASE}/Admin/Merit/CongDuc/DiemTiepNhan`, open: 'Thêm điểm', save: 'Lưu', name: 'Điểm tiếp nhận / Thêm điểm' },
    { url: `${BASE}/Admin/Merit/CongDuc/Kho`, open: 'Thêm kho', save: 'Lưu', name: 'Kho hiện vật / Thêm kho' },
  ];

  for (const m of more) {
    await page.goto(m.url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const openBtn = page.locator(`button:visible:has-text("${m.open}"), a:visible:has-text("${m.open}")`).first();
    if (!(await openBtn.count())) continue;
    await openBtn.click();
    await page.waitForTimeout(900);
    // clear text inputs in modal
    await page.evaluate(() => {
      for (const inp of document.querySelectorAll('.ant-modal input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .ant-modal textarea')) {
        if (inp.disabled || inp.readOnly) continue;
        inp.focus();
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    const saveBtn = page.locator(`.ant-modal button:visible:has-text("${m.save}"), .ant-modal button:visible:has-text("Lưu"), .ant-modal button:visible:has-text("Gửi")`).first();
    if (await saveBtn.count()) {
      await saveBtn.click();
      await page.waitForTimeout(1000);
    }
    await collectRequiredMissingStar(page, m.name);
    // inventory labels without cd-req in modal
    const miss = await page.evaluate(() => {
      return [...document.querySelectorAll('.ant-modal label, dialog label')].map((lab) => {
        const text = (lab.innerText || '').replace(/\s+/g, ' ').trim();
        const html = lab.outerHTML;
        const has = /class="cd-req"/.test(html) && !/hidden/.test(html.match(/class="cd-req"[^>]*/)?.[0] || '');
        const starHidden = /cd-req[^>]*hidden|hidden[^>]*cd-req/.test(html);
        return { text, html: html.slice(0, 200), hasVisibleStar: has && !starHidden };
      });
    });
    for (const lab of miss) {
      if (!lab.text || /tùy chọn|không bắt buộc/i.test(lab.text)) continue;
      if (!lab.hasVisibleStar) {
        // only keep if we also saw validation for it OR known pattern - store as candidate
        confirmed.push({
          page: m.name,
          field: lab.text.replace(/\s*\*$/, ''),
          msg: 'label trong modal không có * hiển thị (ứng viên — cần đối chiếu validation)',
          url: page.url(),
          evidence: 'candidate-no-star',
          candidate: true,
        });
      }
    }
    await page.keyboard.press('Escape');
  }

  await browser.close();

  // dedupe
  const seen = new Set();
  const uniq = [];
  for (const c of confirmed) {
    const k = `${c.page}|${c.field}|${c.evidence}`;
    if (seen.has(k)) continue;
    seen.add(k);
    uniq.push(c);
  }

  fs.writeFileSync(OUT, JSON.stringify({ probedAt: new Date().toISOString(), confirmed: uniq }, null, 2));
  console.log(JSON.stringify(uniq, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
