/**
 * Targeted: Đối soát két + Loại hiện vật + các form Thêm/Lập trong Merit CongDuc
 * Detect required-without-* via empty submit validation + DOM dump
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(dir, 'probe-asterisk-shots');
fs.mkdirSync(OUT_DIR, { recursive: true });
const OUT = path.join(dir, 'probe-asterisk-targeted.json');

const BASE = 'https://congduc-qc.qchub.vn';
const USER = 'admin';
const PASS = 'Qc@06#286';

const findings = [];
const pages = [];

function addFinding(f) {
  const k = `${f.page}|${f.field}`;
  if (findings.some((x) => `${x.page}|${x.field}` === k)) return;
  findings.push(f);
}

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1000);
  if (await page.locator('input[type="password"]').count()) {
    const userSel = [
      '#LoginInput_UserNameOrEmailAddress',
      'input[name="LoginInput.UserNameOrEmailAddress"]',
      'input[name="UserName"]',
      'input[type="email"]',
      'input[placeholder*="email" i]',
      'input[placeholder*="đăng nhập" i]',
      'input:not([type="password"]):not([type="hidden"])',
    ];
    for (const s of userSel) {
      const el = page.locator(s).first();
      if (await el.count()) {
        await el.fill(USER);
        break;
      }
    }
    await page.locator('input[type="password"]').first().fill(PASS);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForTimeout(4000);
  }
}

async function analyzeOpenForm(page, pageName) {
  const data = await page.evaluate(() => {
    function starOnLabel(lab) {
      if (!lab) return { hasStarText: false, before: '', after: '', className: '' };
      const text = (lab.innerText || '').trim();
      const before = getComputedStyle(lab, '::before').content || '';
      const after = getComputedStyle(lab, '::after').content || '';
      const hasStarText = /\*/.test(text) || before.includes('*') || after.includes('*');
      return { hasStarText, before, after, className: lab.className, text };
    }

    const items = [...document.querySelectorAll('.ant-form-item, .form-group, .mb-3')].map((el, idx) => {
      const lab = el.querySelector('label');
      const star = starOnLabel(lab);
      const inputs = [...el.querySelectorAll('input, textarea, select')].map((i) => ({
        name: i.name || i.id || '',
        type: i.type || i.tagName,
        required: !!i.required,
        ariaRequired: i.getAttribute('aria-required'),
        placeholder: i.placeholder || '',
      }));
      return {
        idx,
        label: star.text || '',
        className: el.className,
        hasRequiredClass: /required/i.test(el.className + ' ' + (lab?.className || '')),
        star,
        inputs,
        explain: (el.querySelector('.ant-form-item-explain, .invalid-feedback, .field-validation-error')?.innerText || '').trim(),
      };
    });

    // also all labels in modal/body
    const labels = [...document.querySelectorAll('.ant-modal label, form label, .modal label')].map((lab) => {
      const star = starOnLabel(lab);
      return { ...star, html: lab.outerHTML.slice(0, 200) };
    });

    return {
      title: document.title,
      url: location.href,
      modalOpen: !!document.querySelector('.ant-modal-wrap:not([style*="display: none"]) .ant-modal, .modal.show'),
      items,
      labels,
      bodyTextSample: (document.querySelector('.ant-modal-body, main, .content')?.innerText || '').slice(0, 1500),
    };
  });

  pages.push({ pageName, ...data, itemsCount: data.items.length, labelsCount: data.labels.length });

  for (const it of data.items) {
    if (it.hasRequiredClass && !it.star.hasStarText) {
      addFinding({
        page: pageName,
        field: it.label || '(no label)',
        evidence: `class required nhưng không có * (before=${it.star.before})`,
        url: data.url,
      });
    }
  }
  return data;
}

async function clickFirstMatching(page, patterns) {
  for (const p of patterns) {
    const loc = page.locator(`button:visible:has-text("${p}"), a.btn:visible:has-text("${p}"), a:visible:has-text("${p}")`);
    const n = await loc.count();
    for (let i = 0; i < Math.min(n, 3); i++) {
      const el = loc.nth(i);
      const txt = ((await el.innerText()) || '').replace(/\s+/g, ' ').trim();
      // skip filter/search buttons
      if (/Tìm|Lọc|Xóa lọc|Refresh|Làm mới|Export|Xuất|In /i.test(txt) && !/Thêm|Tạo|Lập/i.test(txt)) continue;
      if (!/Thêm|Tạo|Lập|New|Add|Create/i.test(txt) && !patterns.some((x) => txt.includes(x))) continue;
      try {
        await el.click({ timeout: 2000 });
        await page.waitForTimeout(1000);
        return txt;
      } catch {}
    }
  }
  return null;
}

async function submitAndCollectRequired(page, pageName) {
  const btns = [
    'Lưu',
    'OK',
    'Xác nhận',
    'Gửi duyệt',
    'Lưu & gửi duyệt',
    'Tạo',
    'Hoàn tất',
  ];
  for (const t of btns) {
    const b = page.locator(`.ant-modal button:visible:has-text("${t}"), form button:visible:has-text("${t}"), button[type="submit"]:visible`).first();
    if (!(await b.count())) continue;
    try {
      await b.click({ timeout: 1500 });
      await page.waitForTimeout(900);
      break;
    } catch {}
  }

  const errs = await page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll('.ant-form-item-explain-error, .invalid-feedback, .field-validation-error, .validation-summary-errors li, .text-danger')) {
      const msg = (e.innerText || '').trim();
      if (!msg) continue;
      const item = e.closest('.ant-form-item, .form-group, .mb-3');
      const lab = item?.querySelector('label') || e.closest('div')?.querySelector('label');
      let label = (lab?.innerText || '').replace(/\s+/g, ' ').trim();
      let hasStar = false;
      if (lab) {
        const before = getComputedStyle(lab, '::before').content || '';
        const after = getComputedStyle(lab, '::after').content || '';
        hasStar = /\*/.test(label) || before.includes('*') || after.includes('*');
      }
      // if no label, try previous sibling text
      if (!label) {
        const prev = e.parentElement?.previousElementSibling;
        label = (prev?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      }
      out.push({ label, msg, hasStar, requiredMsg: /bắt buộc|required|không được để trống|is required|phải nhập/i.test(msg) });
    }
    // toast / alert
    for (const t of document.querySelectorAll('.Toastify, .ant-message, .alert, .ant-notification')) {
      const msg = (t.innerText || '').trim();
      if (msg) out.push({ label: '', msg: msg.slice(0, 200), hasStar: true, requiredMsg: false, toast: true });
    }
    return out;
  });

  for (const e of errs) {
    if (e.requiredMsg && e.label && !e.hasStar) {
      addFinding({
        page: pageName,
        field: e.label.replace(/\*$/, '').trim(),
        evidence: `Submit trống → «${e.msg}» nhưng label thiếu *`,
        url: page.url(),
      });
    }
  }
  return errs;
}

async function closeModal(page) {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const c = page.locator('.ant-modal-close:visible, button:has-text("Hủy"):visible, button:has-text("Đóng"):visible').first();
  if (await c.count()) await c.click().catch(() => {});
  await page.waitForTimeout(400);
}

async function probeUrl(page, url, name, clickPatterns) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT_DIR, `${name}-list.png`), fullPage: true });

  const clicked = await clickFirstMatching(page, clickPatterns);
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT_DIR, `${name}-form.png`), fullPage: true });

  const dump = await analyzeOpenForm(page, `${name}${clicked ? ' / ' + clicked : ''}`);
  const errs = await submitAndCollectRequired(page, `${name}${clicked ? ' / ' + clicked : ''}`);
  await page.screenshot({ path: path.join(OUT_DIR, `${name}-after-submit.png`), fullPage: true });

  // dump HTML of modal for offline
  const html = await page.locator('.ant-modal-content, form').first().innerHTML().catch(() => '');
  fs.writeFileSync(path.join(OUT_DIR, `${name}-form.html`), html || '', 'utf8');

  await closeModal(page);
  return { clicked, errs, items: dump.items?.length, labels: dump.labels };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
  page.setDefaultTimeout(20000);
  await login(page);

  const targets = [
    {
      url: `${BASE}/Admin/Merit/CongDuc/Quy/DoiSoatKet`,
      name: 'doi-soat-ket',
      clicks: ['Lập biên bản', 'Lập', 'Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/HienVat`,
      name: 'loai-hien-vat',
      clicks: ['Thêm loại', 'Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/Chi`,
      name: 'quan-ly-chi',
      clicks: ['Lập phiếu', 'Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/Thu`,
      name: 'quan-ly-thu',
      clicks: ['Thêm', 'Tạo mới', 'Lập', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/CongDuc`,
      name: 'quan-ly-cong-duc',
      clicks: ['Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/DiemTiepNhan`,
      name: 'diem-tiep-nhan',
      clicks: ['Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/TaiKhoan`,
      name: 'tai-khoan-nhan',
      clicks: ['Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/KyTaiChinh`,
      name: 'ky-tai-chinh',
      clicks: ['Thêm', 'Tạo mới', 'Tạo', 'Mở kỳ'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/Quy`,
      name: 'quy',
      clicks: ['Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/Kho`,
      name: 'kho-hien-vat',
      clicks: ['Thêm', 'Tạo mới', 'Nhập', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/BangVang`,
      name: 'bang-vang',
      clicks: ['Thêm', 'Tạo mới', 'Tạo'],
    },
    {
      url: `${BASE}/Admin/Merit/CongDuc/QrConfig`,
      name: 'qr-config',
      clicks: ['Lưu', 'Thêm', 'Tạo'],
    },
  ];

  const results = [];
  for (const t of targets) {
    try {
      const r = await probeUrl(page, t.url, t.name, t.clicks);
      results.push({ ...t, ...r, ok: true });
      console.log(t.name, 'clicked=', r.clicked, 'errs=', (r.errs || []).length, 'findingsSoFar=', findings.length);
    } catch (e) {
      results.push({ ...t, ok: false, error: String(e.message || e) });
      console.log(t.name, 'ERROR', e.message || e);
    }
  }

  await browser.close();
  const out = { probedAt: new Date().toISOString(), findings, results, pages: pages.map((p) => ({
    pageName: p.pageName,
    url: p.url,
    modalOpen: p.modalOpen,
    labels: p.labels,
    items: p.items?.map((i) => ({
      label: i.label,
      hasRequiredClass: i.hasRequiredClass,
      star: i.star,
      explain: i.explain,
      inputs: i.inputs,
    })),
    bodyTextSample: p.bodyTextSample,
  })) };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');
  console.log('\n=== FINDINGS ===');
  for (const f of findings) console.log('-', f.page, '|', f.field, '|', f.evidence);
  console.log('Wrote', OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
