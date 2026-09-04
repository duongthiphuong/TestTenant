/** Dig SM_78 (EN/VI) + SM_79 (theme) — mở đúng LeptonX settings, quan sát DOM thật */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-shell-i18n-theme-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const CHROME =
  'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe';

function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(OUT, p);
}

async function snapshotShell(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    const body = document.body;
    const menu = [...document.querySelectorAll('.lpx-nav, .lpx-menu, aside, .lpx-sidebar, .lpx-nav-menu')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 3);
    const topbar = (document.querySelector('.lpx-topbar, .lpx-header, header') || {}).innerText || '';
    return {
      lang: html.getAttribute('lang'),
      dir: html.getAttribute('dir'),
      classHtml: html.className,
      classBody: body.className,
      url: location.href,
      title: document.title,
      menuSample: menu.map((t) => t.slice(0, 200)),
      topbarSample: topbar.replace(/\s+/g, ' ').trim().slice(0, 250),
      hasDark: /lpx-theme-dark|theme-dark|dark/i.test(html.className + ' ' + body.className),
      hasLight: /lpx-theme-light|theme-light|light/i.test(html.className + ' ' + body.className),
      themeLinkIds: [...document.querySelectorAll('link[id*="theme"], link[href*="Themes"]')]
        .map((l) => ({ id: l.id, href: (l.getAttribute('href') || '').slice(0, 120), disabled: l.disabled }))
        .slice(0, 12),
    };
  });
}

async function dumpSettingsDom(page) {
  return page.evaluate(() => {
    const panel =
      document.querySelector('.lpx-settings, .lpx-settings-context-menu, [class*="lpx-setting"]') ||
      document.querySelector('.lpx-context-menu, .dropdown-menu.show');
    const links = [...document.querySelectorAll('a[data-lpx-setting], a[href*="Languages/Switch"], a[href*="culture="]')].map(
      (a) => ({
        text: (a.innerText || '').trim().slice(0, 80),
        href: (a.getAttribute('href') || '').slice(0, 160),
        setting: a.getAttribute('data-lpx-setting'),
        visible: !!(a.offsetWidth || a.offsetHeight),
        display: getComputedStyle(a).display,
        opacity: getComputedStyle(a).opacity,
      })
    );
    const themeBtns = [...document.querySelectorAll('button, a, span, div')]
      .filter((e) => /^\s*(Sáng|Tối|Nửa tối|Light|Dark|Dim|Semi)\s*$/i.test((e.innerText || '').trim()))
      .slice(0, 20)
      .map((e) => ({
        tag: e.tagName,
        text: (e.innerText || '').trim(),
        visible: !!(e.offsetWidth || e.offsetHeight),
        cls: (e.className || '').toString().slice(0, 80),
      }));
    return {
      panelText: panel ? (panel.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 800) : null,
      links,
      themeBtns,
      gearCandidates: [...document.querySelectorAll('button, a')]
        .filter((e) => {
          const t = (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.className || '');
          return /setting|gear|cog|giao diện|appearance|theme|lpx-toolbar/i.test(t);
        })
        .slice(0, 15)
        .map((e) => ({
          text: (e.innerText || '').trim().slice(0, 40),
          title: e.getAttribute('title'),
          aria: e.getAttribute('aria-label'),
          cls: (e.className || '').toString().slice(0, 100),
          visible: !!(e.offsetWidth || e.offsetHeight),
        })),
    };
  });
}

async function openSettings(page) {
  // LeptonX: thường là nút bánh răng góc phải / data-lpx-setting toggle
  const tries = [
    () => page.locator('.lpx-toolbar-btn[data-lpx-setting], button.lpx-settings-toggle, .lpx-settings-icon').first().click({ force: true, timeout: 2000 }),
    () => page.locator('[data-lpx-setting="general"]').first().click({ force: true, timeout: 2000 }),
    () => page.locator('.lpx-toolbar button').last().click({ force: true, timeout: 2000 }),
    () =>
      page.evaluate(() => {
        const btns = [...document.querySelectorAll('button, a, i, span')];
        const gear = btns.find((e) => {
          const c = (e.className || '').toString();
          const t = (e.getAttribute('title') || '') + (e.getAttribute('aria-label') || '');
          return /lpx.*setting|bi-gear|fa-cog|settings|appearance/i.test(c + t);
        });
        if (!gear) return false;
        (gear.closest('button,a') || gear).click();
        return true;
      }),
  ];
  for (const t of tries) {
    try {
      const r = await t();
      await page.waitForTimeout(800);
      const dump = await dumpSettingsDom(page);
      if ((dump.links && dump.links.length) || (dump.themeBtns && dump.themeBtns.length) || dump.panelText) {
        return { opened: true, via: String(t).slice(0, 80), dump };
      }
      if (r === true) return { opened: true, via: 'evaluate-gear', dump };
    } catch (_) {}
  }
  return { opened: false, dump: await dumpSettingsDom(page) };
}

(async () => {
  const acc = loadAlias('chu_tri');
  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), account: 'chu_tri', cases: ['HKG_SM_78', 'HKG_SM_79'] },
    before: null,
    settingsOpen: null,
    sm78: null,
    sm79: null,
  };

  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  const page = await (
    await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2F', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(2000);
  report.before = await snapshotShell(page);
  report.before.shot = await shot(page, '00-before');

  report.settingsOpen = await openSettings(page);
  report.settingsOpen.shot = await shot(page, '01-settings');

  // ---- SM_78 ----
  const enLink = page.locator('a[href*="culture=en"], a[data-lpx-setting][href*="en"], a:has-text("English")').first();
  let enClicked = false;
  let enHref = null;
  if ((await enLink.count()) > 0) {
    enHref = await enLink.getAttribute('href');
    try {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null),
        enLink.click({ force: true }),
      ]);
      enClicked = true;
    } catch (e) {
      // fallback navigate
      if (enHref) {
        await page.goto(enHref.startsWith('http') ? enHref : BASE + enHref, { waitUntil: 'domcontentloaded' });
        enClicked = true;
      }
      report.sm78 = { ...(report.sm78 || {}), clickError: String(e.message || e).slice(0, 200) };
    }
  } else if (enHref || true) {
    // try direct ABP switch URL pattern from dump
    const href = (report.settingsOpen.dump.links || []).find((l) => /culture=en/i.test(l.href || ''));
    if (href) {
      await page.goto(href.href.startsWith('http') ? href.href : BASE + href.href, { waitUntil: 'domcontentloaded' });
      enClicked = true;
      enHref = href.href;
    }
  }
  await page.waitForTimeout(1500);
  const afterEn = await snapshotShell(page);
  afterEn.shot = await shot(page, '02-after-en');

  // switch back VI
  await openSettings(page);
  const viLink = page.locator('a[href*="culture=vi"], a:has-text("Tiếng Việt"), a:has-text("Vietnamese")').first();
  let viClicked = false;
  if ((await viLink.count()) > 0) {
    const vh = await viLink.getAttribute('href');
    try {
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null),
        viLink.click({ force: true }),
      ]);
      viClicked = true;
    } catch (_) {
      if (vh) {
        await page.goto(vh.startsWith('http') ? vh : BASE + vh, { waitUntil: 'domcontentloaded' });
        viClicked = true;
      }
    }
  } else {
    const href = (await dumpSettingsDom(page)).links.find((l) => /culture=vi/i.test(l.href || ''));
    if (href) {
      await page.goto(href.href.startsWith('http') ? href.href : BASE + href.href, { waitUntil: 'domcontentloaded' });
      viClicked = true;
    }
  }
  await page.waitForTimeout(1500);
  const afterVi = await snapshotShell(page);
  afterVi.shot = await shot(page, '03-after-vi');

  const menuChangedEn =
    JSON.stringify(report.before.menuSample) !== JSON.stringify(afterEn.menuSample) ||
    report.before.lang !== afterEn.lang ||
    report.before.title !== afterEn.title ||
    /Home|Logout|Meetings|Dashboard/i.test(JSON.stringify(afterEn));

  report.sm78 = {
    status: enClicked && menuChangedEn ? 'PASS' : enClicked ? 'FAIL_OR_SHALLOW' : 'FAIL',
    note: !enClicked
      ? 'Không click/navigate được EN'
      : menuChangedEn
        ? 'EN áp dụng (lang/menu/title đổi)'
        : 'Click EN được nhưng không thấy nhãn khung đổi — nghi i18n nông hoặc chỉ cookie',
    enClicked,
    viClicked,
    enHref,
    before: report.before,
    afterEn,
    afterVi,
    classificationHint: !enClicked
      ? 'Automation Issue hoặc control ẩn — cần ảnh settings'
      : menuChangedEn
        ? 'Product OK / TC PASS'
        : 'Possible Application Bug (i18n không dịch) hoặc Q-HKG-21 phạm vi chỉ một phần',
  };

  // ---- SM_79 ----
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const beforeTheme = await snapshotShell(page);
  beforeTheme.shot = await shot(page, '04-theme-before');
  const open2 = await openSettings(page);
  await shot(page, '05-theme-settings');

  async function clickTheme(label) {
    return page.evaluate((lab) => {
      const rx = new RegExp('^\\s*' + lab + '\\s*$', 'i');
      const els = [...document.querySelectorAll('button, a, span, div, label')];
      const el = els.find((e) => rx.test((e.innerText || '').trim()) && (e.offsetWidth || e.offsetHeight || e.closest('[class*=theme]')));
      if (!el) {
        // broader
        const el2 = els.find((e) => rx.test((e.innerText || '').trim()));
        if (!el2) return { ok: false };
        el2.click();
        return { ok: true, text: (el2.innerText || '').trim(), visible: !!(el2.offsetWidth || el2.offsetHeight) };
      }
      el.click();
      return { ok: true, text: (el.innerText || '').trim(), visible: !!(el.offsetWidth || el.offsetHeight) };
    }, label);
  }

  const clickDark = await clickTheme('Tối');
  if (!clickDark.ok) Object.assign(clickDark, await clickTheme('Dark'));
  await page.waitForTimeout(1200);
  const afterDark = await snapshotShell(page);
  afterDark.shot = await shot(page, '06-after-dark');

  await openSettings(page);
  const clickLight = await clickTheme('Sáng');
  if (!clickLight.ok) Object.assign(clickLight, await clickTheme('Light'));
  await page.waitForTimeout(1200);
  const afterLight = await snapshotShell(page);
  afterLight.shot = await shot(page, '07-after-light');

  await openSettings(page);
  const clickDim = await clickTheme('Nửa tối');
  if (!clickDim.ok) Object.assign(clickDim, await clickTheme('Dim'));
  await page.waitForTimeout(800);
  const afterDim = clickDim.ok ? await snapshotShell(page) : null;
  if (afterDim) afterDim.shot = await shot(page, '08-after-dim');

  const themeApplied =
    beforeTheme.classHtml !== afterDark.classHtml ||
    beforeTheme.classBody !== afterDark.classBody ||
    beforeTheme.hasDark !== afterDark.hasDark ||
    JSON.stringify(beforeTheme.themeLinkIds) !== JSON.stringify(afterDark.themeLinkIds);

  report.sm79 = {
    status: clickDark.ok && themeApplied ? 'PASS' : clickDark.ok ? 'FAIL_OR_SHALLOW' : 'FAIL',
    note: !clickDark.ok
      ? 'Không tìm thấy control Tối/Dark trong settings'
      : themeApplied
        ? 'Theme Tối áp dụng (class/link đổi)'
        : 'Click Tối được nhưng class/theme link không đổi — nghi bug hoặc UI không phản hồi',
    clickDark,
    clickLight,
    clickDim,
    beforeTheme,
    afterDark,
    afterLight,
    afterDim,
    settingsDump: open2.dump,
    classificationHint: !clickDark.ok
      ? 'Automation Issue — selector/menu'
      : themeApplied
        ? 'Product OK / TC PASS'
        : 'Possible Application Bug — theme click no effect',
  };

  // restore VI + light best-effort
  try {
    await openSettings(page);
    await clickTheme('Sáng');
    const vi = (await dumpSettingsDom(page)).links.find((l) => /culture=vi/i.test(l.href || ''));
    if (vi) await page.goto(vi.href.startsWith('http') ? vi.href : BASE + vi.href, { waitUntil: 'domcontentloaded' });
  } catch (_) {}

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  const md = [
    `# Probe Shell i18n/theme — ${STAMP}`,
    '',
    `URL: ${BASE} · account: chu_tri`,
    '',
    '## SM_78 EN/VI',
    `- **status:** ${report.sm78.status}`,
    `- **note:** ${report.sm78.note}`,
    `- classificationHint: ${report.sm78.classificationHint}`,
    `- enClicked=${report.sm78.enClicked} viClicked=${report.sm78.viClicked}`,
    `- lang before=${report.before.lang} afterEn=${afterEn.lang} afterVi=${afterVi.lang}`,
    '',
    '## SM_79 Theme',
    `- **status:** ${report.sm79.status}`,
    `- **note:** ${report.sm79.note}`,
    `- classificationHint: ${report.sm79.classificationHint}`,
    `- clickDark=${JSON.stringify(report.sm79.clickDark)}`,
    `- hasDark before=${beforeTheme.hasDark} afterDark=${afterDark.hasDark}`,
    '',
    '## Settings dump (open)',
    '```json',
    JSON.stringify(report.settingsOpen.dump, null, 2).slice(0, 4000),
    '```',
    '',
    `Shots: ${OUT}/shots`,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), md, 'utf8');
  console.log(JSON.stringify({ out: OUT, sm78: report.sm78.status, sm79: report.sm79.status }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
