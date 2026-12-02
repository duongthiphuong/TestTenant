'use strict';
/**
 * Quay clip 1 — Hồ sơ kiến nghị (theo K-09/K-22/K-23).
 * Prerequisite: output/ho-so-kien-nghi-segments-meta.json (TTS hoặc placeholder có duration).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');
const { Client } = require('../../automation/lib/client.js');

const ROOT = path.join(__dirname, '../..');
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(__dirname, 'output');
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-segments-meta.json'), 'utf8'));
const byId = Object.fromEntries(META.map((m) => [m.id, m]));
const STAMP = Date.now();
const DEMO = `HDSD Minh Phu ${String(STAMP).slice(-6)}`;

function loadAdminPass() {
  if (process.env.MTTQ_ADMIN_PASS) return process.env.MTTQ_ADMIN_PASS;
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const m = raw.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/);
  if (!m) throw new Error('Không đọc được mk admin từ account.md');
  return m[1];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** K-09: overlay chuột rõ + ripple */
async function enableCursor(page) {
  await page.addInitScript(() => {
    if (window.__qaGuideCursorInstalled) return;
    window.__qaGuideCursorInstalled = true;
    const style = document.createElement('style');
    style.textContent = `
      #qa-guide-cursor{
        position:fixed;left:0;top:0;width:36px;height:36px;
        pointer-events:none!important;z-index:2147483647;
        transform:translate3d(960px,540px,0);
        filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));
        transition:none;
      }
      #qa-guide-ripple{
        position:fixed;width:48px;height:48px;margin-left:-24px;margin-top:-24px;
        border-radius:50%;border:3px solid #ef4444;background:rgba(239,68,68,.22);
        pointer-events:none!important;z-index:2147483646;opacity:0;
      }
      #qa-guide-ripple.pulse{animation:qaRipple .45s ease-out}
      @keyframes qaRipple{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(1.5)}}
    `;
    document.documentElement.appendChild(style);
    const cursor = document.createElement('div');
    cursor.id = 'qa-guide-cursor';
    cursor.innerHTML = `<svg width="36" height="36" viewBox="0 0 32 32"><path d="M4 3 L4 24 L10.5 18.5 L15 28 L18.5 26.5 L14 17 L22 17 Z" fill="#ffffff" stroke="#111827" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    document.documentElement.appendChild(cursor);
    const ripple = document.createElement('div');
    ripple.id = 'qa-guide-ripple';
    document.documentElement.appendChild(ripple);
    const moveTo = (x, y) => {
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
    window.addEventListener(
      'mousedown',
      (e) => {
        moveTo(e.clientX, e.clientY);
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        ripple.classList.remove('pulse');
        void ripple.offsetWidth;
        ripple.classList.add('pulse');
      },
      true,
    );
  });
}

/** K-22: chuột tới đích ~450–700ms (steps 14–18) */
async function pointTo(page, loc) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await loc.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
  const box = await loc.boundingBox().catch(() => null);
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 16 });
    await sleep(300);
  }
}

async function pointClick(page, loc) {
  await pointTo(page, loc);
  await loc.click({ timeout: 10000 });
  await sleep(400);
}

/** K-23: gõ từng ký tự */
async function typeInto(page, loc, text, delay = 55) {
  await pointClick(page, loc);
  await loc.fill(''); // xóa — ô trống trước khi gõ (nhanh, chưa demo nội dung)
  await sleep(200);
  await loc.pressSequentially
    ? await loc.pressSequentially(text, { delay })
    : await page.keyboard.type(text, { delay });
  await sleep(250);
}

async function sync(id, fn) {
  const seg = byId[id];
  if (!seg) throw new Error('missing meta ' + id);
  const audioMs = (Number(seg.duration) || 2) * 1000;
  const t0 = Date.now();
  await fn();
  const spent = Date.now() - t0;
  const pad = Math.max(0, audioMs - spent);
  if (pad) await sleep(pad);
  const over = Math.max(0, spent - audioMs);
  return { id, padSilenceSec: over / 1000, audioSec: seg.duration, wallSec: Math.max(audioMs, spent) / 1000 };
}

function mux(videoPath, audioPath, outPath, trimStartSec = 0) {
  const args = ['-y'];
  if (trimStartSec > 0.05) args.push('-ss', String(trimStartSec));
  args.push(
    '-i',
    videoPath,
    '-i',
    audioPath,
    '-c:v',
    'libx264',
    '-c:a',
    'aac',
    '-shortest',
    '-pix_fmt',
    'yuv420p',
    outPath,
  );
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
}

/** Syncfusion DDL: select ẩn → click wrapper visible, fallback ej2_instances */
async function ej2Pick(page, selectId, reSource) {
  try {
    return await page.evaluate(
      ({ selectId, reSource }) => {
        const el = document.getElementById(selectId);
        if (!el || !el.options) return { ok: false, reason: 'no-el' };
        const re = new RegExp(reSource, 'i');
        const hit = [...el.options].find((o) => re.test(o.textContent || '') && o.value);
        if (!hit) return { ok: false, reason: 'no-opt', sample: [...el.options].slice(0, 8).map((o) => (o.textContent || '').trim()) };
        const inst = el.ej2_instances && el.ej2_instances[0];
        if (inst) {
          const multi = !!(inst.getModuleName && /multi/i.test(inst.getModuleName())) || Array.isArray(inst.value);
          inst.value = multi ? [hit.value] : hit.value;
          try {
            inst.dataBind();
          } catch (_) {
            /* MultiSelect đôi khi ném splice — vẫn set được value */
          }
          return { ok: true, value: hit.value, text: (hit.textContent || '').trim(), via: multi ? 'ej2-multi' : 'ej2' };
        }
        hit.selected = true;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, value: hit.value, text: (hit.textContent || '').trim(), via: 'native' };
      },
      { selectId, reSource },
    );
  } catch (e) {
    return { ok: false, reason: String(e.message || e).slice(0, 120) };
  }
}

async function pointClickEj2(page, selectId, reSource) {
  const rect = await page.evaluate((selectId) => {
    const sel = document.getElementById(selectId);
    if (!sel) return null;
    const root = sel.closest('.form-group, .mb-3, .col, .e-float-input, div') || sel.parentElement;
    const group =
      (root && root.querySelector('.e-input-group, .e-control-wrapper.e-ddl, span.e-ddl')) ||
      sel.nextElementSibling?.querySelector?.('.e-input-group') ||
      sel.nextElementSibling;
    if (!group || !group.getBoundingClientRect) return null;
    const r = group.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return null;
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, selectId);
  if (rect) {
    await page.mouse.move(rect.x, rect.y, { steps: 16 });
    await sleep(280);
    await page.mouse.click(rect.x, rect.y);
    await sleep(450);
    const item = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: new RegExp(reSource, 'i') }).first();
    if (await item.count()) {
      await pointClick(page, item);
      await sleep(300);
      return { ok: true, via: 'ui' };
    }
    await page.keyboard.press('Escape').catch(() => {});
  }
  return ej2Pick(page, selectId, reSource);
}

async function pickHandlingLevelTinh(page) {
  const r = await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh');
  console.log('HandlingLevel', r);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, `_raw-ho-so-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });

  const browser = await chromium.launch({ headless: false, slowMo: 30, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    recordVideo: { dir: videoDir, size: { width: 1920, height: 1080 } },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  await enableCursor(page);

  const timings = [];
  let petitionId = null;
  let trimStart = 0;
  let fatal = null;

  try {
    const tLogin = Date.now();
    await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
    await page.fill('input[name="LoginInput.Password"]', ADMIN_PASS);
    await page.click('button[type=submit]');
    await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => {});
    await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
    await sleep(1200);
    await page.mouse.move(960, 500, { steps: 14 });
    await sleep(1000);
    trimStart = (Date.now() - tLogin) / 1000;

    timings.push(await sync('01', async () => sleep(300)));

    timings.push(
      await sync('02', async () => {
        const link = page.locator('a[href*="/admin/Petitions"]').filter({ hasText: /Hồ sơ|kiến nghị/i }).first();
        if (await link.count()) await pointClick(page, link);
        else await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded' });
        await sleep(1600);
      }),
    );

    timings.push(
      await sync('03', async () => {
        const btn = page
          .getByRole('link', { name: /Tạo mới|Nhập.*thủ công|CreateManual/i })
          .or(page.getByRole('button', { name: /Tạo mới|Nhập.*thủ công/i }))
          .first();
        if (await btn.count()) await pointClick(page, btn);
        else await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
        await sleep(1000);
      }),
    );

    timings.push(
      await sync('04', async () => {
        const name = page.locator('#SenderFullName, #Input_SenderFullName, input[name="Input.SenderFullName"]').first();
        const phone = page.locator('#SenderPhone, #Input_SenderPhone, input[name="Input.SenderPhone"]').first();
        const email = page.locator('#SenderEmail, #Input_SenderEmail, input[name="Input.SenderEmail"]').first();
        const addr = page.locator('#SenderAddress, #Input_SenderAddress, input[name="Input.SenderAddress"]').first();
        const content = page.locator('#Content, #Input_Content, textarea[name="Input.Content"]').first();
        const proposal = page.locator('#Proposal, #Input_Proposal, textarea[name="Input.Proposal"]').first();
        if (await name.count()) await typeInto(page, name, `Cong dan ${DEMO}`);
        if (await phone.count()) await typeInto(page, phone, `0988${String(STAMP).slice(-6)}`);
        if (await email.count()) await typeInto(page, email, `hdsd.${STAMP}@example.com`);
        if (await addr.count()) await typeInto(page, addr, 'UBND xa Minh Phu');
        await pickHandlingLevelTinh(page);
        await sleep(500);
        for (const [id, re, ui] of [
          ['AreaWardId', 'thục phán|đình phong|.', true],
          ['CategoryId', 'LV00|.', true],
          ['SituationStatus', 'mới tiếp nhận|.', false],
          ['CitizenAudienceIds', 'nông dân|.', false],
          ['ReceptionSource', 'tiếp xúc cử tri|.', false],
        ]) {
          const r = ui ? await pointClickEj2(page, id, re) : await ej2Pick(page, id, re);
          console.log(id, r);
          await sleep(200);
        }
        await page.evaluate(() => {
          const h = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt');
          const i = h?.ej2_instances?.[0];
          if (i) {
            i.value = new Date(2026, 9, 1, 8, 0);
            try {
              i.dataBind?.();
            } catch (_) {}
          }
        });
        if (await content.count()) await typeInto(page, content, `Kien nghi ${DEMO} ve ha tang giao thong.`);
        if (await proposal.count()) await typeInto(page, proposal, `De nghi xem xet ${DEMO}.`);
      }),
    );

    timings.push(
      await sync('05', async () => {
        const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu|Tạo hồ sơ|Tạo mới/i })).first();
        await pointClick(page, save);
        await sleep(2800);
        const dup = page.locator('#PetitionDuplicateForceCreateBtn');
        if (await dup.isVisible().catch(() => false)) {
          await pointClick(page, dup);
          await sleep(2800);
        }
        const m = page.url().match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
        if (m) petitionId = m[1];
        if (!petitionId) {
          // tìm theo nội dung DEMO trên danh sách
          await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded' });
          await sleep(1500);
          const mark = DEMO.slice(-6);
          const row = page.locator('tr, .card, a').filter({ hasText: new RegExp(mark) }).locator('a[href*="/Petitions/Detail/"], a[href*="/Petitions/Workspace/"]').first();
          if (await row.count()) {
            const href = await row.getAttribute('href');
            const m2 = (href || '').match(/([a-f0-9-]{36})/i);
            if (m2) petitionId = m2[1];
            await pointClick(page, row);
          } else {
            // API search fallback
            try {
              const admin = new Client('hdsd-find');
              if ((await admin.login('admin', ADMIN_PASS)).ok) {
                const q = await admin.json('GET', `/api/app/petition?Filter=${encodeURIComponent(mark)}&MaxResultCount=5`);
                const items = q.json?.items || q.json?.Items || [];
                const hit = items.find((it) => JSON.stringify(it).includes(mark)) || items[0];
                if (hit?.id) {
                  petitionId = hit.id;
                  await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
                }
              }
            } catch (e) {
              console.warn('find warn', e.message);
            }
          }
        }
        console.log('petitionId', petitionId, 'url', page.url());
        if (!petitionId) throw new Error('Không tạo được hồ sơ — dừng quay');
      }),
    );

    timings.push(
      await sync('06', async () => {
        if (petitionId && !/Detail|Workspace/i.test(page.url())) {
          await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        }
        await sleep(1200);
        await page.mouse.move(900, 420, { steps: 14 });
      }),
    );

    const forwardLabels = [/Gửi MTTQ phân loại/i, /Chuyển HĐND/i, /Chuyển UBND/i, /Giao/i, /Gửi đánh giá/i, /Tiếp nhận/i, /Chuyển/i];
    for (const id of ['07', '08', '09', '10', '11']) {
      timings.push(
        await sync(id, async () => {
          let clicked = false;
          for (const re of forwardLabels) {
            const b = page.getByRole('button', { name: re }).or(page.locator('button.btn, a.btn').filter({ hasText: re })).first();
            if (!(await b.count())) continue;
            if (!(await b.isVisible().catch(() => false))) continue;
            await pointClick(page, b);
            const ok = page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Có/i }).first();
            if (await ok.isVisible().catch(() => false)) await pointClick(page, ok);
            await sleep(2200);
            clicked = true;
            break;
          }
          if (!clicked) {
            console.warn(id, 'không thấy nút — giữ màn');
            await page.mouse.move(880 + Math.random() * 40, 500, { steps: 12 });
            await sleep(600);
          }
        }),
      );
    }

    timings.push(
      await sync('12', async () => {
        const b = page.getByRole('button', { name: /Nhập kết quả|Kết quả giải quyết/i }).first();
        if (await b.count()) await pointClick(page, b);
        else await sleep(500);
      }),
    );

    timings.push(
      await sync('13', async () => {
        const ta = page.locator('textarea:visible').first();
        if (await ta.count()) await typeInto(page, ta, `Ket qua xu ly ${DEMO}: da kiem tra hien truong.`);
        const save = page.getByRole('button', { name: /Lưu|Lưu nháp|Xác nhận/i }).first();
        if (await save.count()) await pointClick(page, save);
        await sleep(800);
      }),
    );

    timings.push(
      await sync('14', async () => {
        const btn = page.getByRole('button', { name: /Công khai hồ sơ/i }).first();
        if ((await btn.count()) && (await btn.isVisible().catch(() => false))) {
          await pointClick(page, btn);
          const ok = page.getByRole('button', { name: /Đồng ý|Xác nhận/i }).first();
          if (await ok.isVisible().catch(() => false)) await pointClick(page, ok);
        } else {
          console.warn('14 không thấy nút Công khai hồ sơ');
          await sleep(600);
        }
        await sleep(800);
      }),
    );

    timings.push(
      await sync('15', async () => {
        const btn = page.getByRole('button', { name: /Công khai kết quả/i }).first();
        if ((await btn.count()) && (await btn.isVisible().catch(() => false))) {
          await pointClick(page, btn);
          const ok = page.getByRole('button', { name: /Đồng ý|Xác nhận/i }).first();
          if (await ok.isVisible().catch(() => false)) await pointClick(page, ok);
        } else {
          console.warn('15 không thấy nút Công khai kết quả');
          await sleep(600);
        }
        await sleep(800);
      }),
    );

    timings.push(
      await sync('16', async () => {
        await page.mouse.move(960, 700, { steps: 16 });
        await page.mouse.wheel(0, 450);
        await sleep(900);
      }),
    );

    timings.push(await sync('17', async () => sleep(500)));
  } catch (e) {
    fatal = e;
    console.error('RECORD_FAIL', e.message || e);
  } finally {
    await page.video().path().catch(() => null);
    await context.close();
    await browser.close();

    const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
    const okEnough = !fatal && timings.length >= 10 && petitionId;
    if (!okEnough) {
      console.error('Bỏ mux — take hỏng', { fatal: fatal && String(fatal.message || fatal).slice(0, 160), timings: timings.length, petitionId });
      if (petitionId) {
        try {
          const admin = new Client('cleanup-hdsd');
          if ((await admin.login('admin', ADMIN_PASS)).ok) {
            const del = await admin.json('DELETE', `/api/app/petition/${petitionId}`);
            console.log('cleanup', del.status);
          }
        } catch (e) {
          console.warn('cleanup warn', e.message);
        }
      }
      process.exitCode = 1;
      return;
    }

    const narr = path.join(OUT, `ho-so-kien-nghi-padded-${STAMP}.mp3`);
    const lines = [];
    for (const seg of META) {
      const file = path.isAbsolute(seg.file) ? seg.file : path.join(OUT, path.basename(seg.file));
      if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
      lines.push(`file '${file.replace(/\\/g, '/')}'`);
      const t = timings.find((x) => x.id === seg.id);
      const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
      if (pad > 0.05) {
        const sil = path.join(OUT, `_sil_${seg.id}_${Math.round(pad * 1000)}.mp3`);
        execFileSync(
          'ffmpeg',
          ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil],
          { stdio: 'pipe' },
        );
        lines.push(`file '${sil.replace(/\\/g, '/')}'`);
      }
    }
    const list = path.join(OUT, `ho-so-pad-concat-${STAMP}.txt`);
    fs.writeFileSync(list, lines.join('\n'));
    execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });

    if (!webm) throw new Error('Không có video raw');
    const outMp4 = path.join(OUT, 'Huong-dan-ho-so-kien-nghi-v1.mp4');
    mux(path.join(videoDir, webm), narr, outMp4, Math.max(0, trimStart - 0.2));
    console.log('OUT', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));
    console.log('trimStart', trimStart.toFixed(2), 'petitionId', petitionId);

    try {
      const admin = new Client('cleanup-hdsd');
      if ((await admin.login('admin', ADMIN_PASS)).ok) {
        const del = await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        console.log('cleanup', del.status);
      }
    } catch (e) {
      console.warn('cleanup warn', e.message);
    }

    fs.writeFileSync(
      path.join(OUT, 'ho-so-kien-nghi.status.json'),
      JSON.stringify(
        {
          clipId: 'ho-so-kien-nghi',
          tts: 'done',
          record: 'done',
          qa: 'pending',
          outputFile: 'Huong-dan-ho-so-kien-nghi-v1.mp4',
          updatedAt: new Date().toISOString(),
          notes: 'Retake K-09/K-22/K-23; TTS Google vi (EverAI 429)',
          petitionId,
        },
        null,
        2,
      ),
    );
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
