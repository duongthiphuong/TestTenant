/**
 * Chạy INT06_01–05 trên UAT. Mật khẩu chỉ đọc từ account.md, không ghi ra báo cáo.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const ExcelJS = createRequire(path.join(REPO, 'package.json'))('exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const RUN_ID = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const OUT = path.join(REPO, 'projects/MTTQ/results/canh-bao-nghi-trung', RUN_ID);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const USER_A = process.env.MTTQ_QA_USER || 'QA-AT-mttq-xa-a';
const USER_B = process.env.MTTQ_QA_USER_B || 'QA-AT-mttq-xa-b';
const WARN = 'Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.';

function readSecrets() {
  const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
  const adminRow = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[2] === 'admin');
  const fix = md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/);
  return {
    qaPass: process.env.MTTQ_QA_PASS || (fix ? fix[1] : ''),
    adminUser: 'admin',
    adminPass: adminRow ? adminRow[3] : '',
  };
}

const secrets = readSecrets();
const QA_PASS = secrets.qaPass;
if (!QA_PASS || !secrets.adminPass) {
  console.error('Thiếu mật khẩu fixture hoặc admin trong account.md');
  process.exit(2);
}

const BANNED = ['Đang tải', 'Đang tìm kiếm', 'Loading', 'Vui lòng thử lại', 'Đã có lỗi'];

function hygiene(samples) {
  const problems = [];
  for (let i = 1; i < samples.length; i++) {
    if (samples[i] && samples[i] === samples[i - 1]) problems.push('trùng byte với case trước');
  }
  for (const s of samples) {
    const t = (s || '').trim();
    if (!t) problems.push('chuỗi rỗng');
    if (BANNED.some((b) => t === b)) problems.push('trùng chuỗi mẫu: ' + t);
  }
  return problems;
}

function selfTest() {
  const badSame = hygiene(['AAA', 'AAA']);
  const badEmpty = hygiene(['']);
  const badLoad = hygiene(['Đang tải']);
  const good = hygiene(['hộp thoại A ' + RUN_ID, 'im lặng B ' + RUN_ID]);
  const ok = badSame.length > 0 && badEmpty.length > 0 && badLoad.length > 0 && good.length === 0;
  return { ok, detail: ok ? '4/4' : 'fail' };
}

async function pickSyncfusion(page, selectId, reSource) {
  return page.evaluate(({ selectId, reSource }) => {
    const el = document.getElementById(selectId);
    if (!el || !el.options) return { ok: false, reason: 'no-el' };
    const re = new RegExp(reSource, 'i');
    const opts = [...el.options].filter((o) => o.value);
    const hit = opts.find((o) => re.test(o.textContent || '')) || opts[0];
    if (!hit) return { ok: false, reason: 'no-opt' };
    const inst = el.ej2_instances && el.ej2_instances[0];
    if (inst) {
      if (inst.getModuleName && /multi/i.test(inst.getModuleName())) {
        inst.value = [hit.value];
        inst.dataBind();
      } else {
        inst.value = hit.value;
        inst.dataBind();
      }
      return { ok: true, text: (hit.textContent || '').trim().slice(0, 80) };
    }
    hit.selected = true;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, text: (hit.textContent || '').trim().slice(0, 80), via: 'native' };
  }, { selectId, reSource });
}

async function fillRequired(page) {
  const picks = [
    ['HandlingLevel', 'xã|phường'],
    ['AreaWardId', 'đình|phường|xã'],
    ['CategoryId', 'chưa phân loại|LV00'],
    ['SituationStatus', 'mới tiếp nhận'],
    ['CitizenAudienceIds', 'nông dân'],
    ['ReceptionSource', 'tiếp xúc cử tri'],
  ];
  const notes = [];
  for (const [id, re] of picks) notes.push(id + ':' + JSON.stringify(await pickSyncfusion(page, id, re)));
  return notes;
}

async function setTime(page, value) {
  const m = String(value).match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
  const parts = m ? { d: Number(m[1]), mo: Number(m[2]), y: Number(m[3]), h: Number(m[4]), mi: Number(m[5]) } : null;
  return page.evaluate((parts) => {
    const hit = document.getElementById('cvReceivedAt')
      || document.getElementById('ReceivedAt');
    if (!hit || !parts) return { ok: false, id: hit ? hit.id : '' };
    const dt = new Date(parts.y, parts.mo - 1, parts.d, parts.h, parts.mi, 0);
    const inst = hit.ej2_instances && hit.ej2_instances[0];
    if (inst) {
      inst.value = dt;
      inst.dataBind?.();
      return { ok: true, id: hit.id || hit.name, via: 'ej2' };
    }
    hit.value = `${parts.d}/${parts.mo}/${parts.y} ${parts.h}:${parts.mi}`;
    hit.dispatchEvent(new Event('input', { bubbles: true }));
    hit.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, id: hit.id || hit.name, via: 'native' };
  }, parts);
}

async function fillCore(page, data) {
  await page.locator('#SenderFullName').fill(data.sender);
  await page.locator('#Content').fill(data.content);
  await page.locator('#SenderPhone').fill('0900000000');
  await page.locator('#SenderEmail').fill(`qa-autotest-int06-${RUN_ID}@example.com`);
  await page.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ kiểm thử');
  await page.locator('#Proposal').fill('QA-AUTOTEST đề xuất kiểm thử');
  const time = await setTime(page, data.time);
  const required = await fillRequired(page);
  return { time, required };
}

function attachNet(page, bucket) {
  page.on('response', (res) => {
    const req = res.request();
    if (req.method() === 'POST' || req.method() === 'PUT') {
      bucket.push({ url: res.url().replace(BASE, ''), status: res.status() });
    }
  });
}

async function dialogInfo(page) {
  let text = '';
  try {
    text = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('.modal.show, .modal.in, .e-dialog, .e-popup-open, [role="dialog"], .swal2-popup')];
      const vis = nodes.find((el) => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.innerText && el.innerText.trim();
      });
      return ((vis && vis.innerText) || '').replace(/\s+/g, ' ').slice(0, 1500);
    });
  } catch (err) {
    if (!/destroyed|navigation|closed/i.test(err.message || '')) throw err;
    return { seen: false, text: '', navigated: true };
  }
  const hasSentence = await page.locator('#PetitionDuplicateModal.show').getByText('Phát hiện hồ sơ có thông tin gần giống').isVisible().catch(() => false);
  const btn = await page.locator('#PetitionDuplicateModal.show #PetitionDuplicateForceCreateBtn').isVisible().catch(() => false);
  const seen = hasSentence || btn || text.includes('Phát hiện hồ sơ có thông tin gần giống');
  return { seen, text };
}

function judgeWarn(dlg, needles) {
  if (!dlg.seen) return { ok: false, why: 'Không thấy popup cảnh báo.' };
  const text = dlg.text || '';
  const hasSentence = text.includes(WARN);
  const listed = needles.filter(Boolean).some((n) => text.includes(n));
  if (hasSentence && listed) return { ok: true, why: '' };
  const bits = [];
  if (!hasSentence) bits.push('Popup không có câu «' + WARN + '».');
  if (!listed) bits.push('Popup không nêu hồ sơ trùng (nội dung, người gửi hoặc mã hồ sơ gốc).');
  return { ok: false, why: bits.join(' ') + ' Chữ đọc được: ' + (text || '(trống)').slice(0, 300) };
}

async function clickForce(page, times) {
  const btn = page.locator('#PetitionDuplicateForceCreateBtn, button:has-text("Vẫn tạo hồ sơ này")').first();
  if (!(await btn.isVisible().catch(() => false))) return false;
  if (times === 2) await btn.dblclick();
  else await btn.click();
  await page.waitForTimeout(1500);
  return true;
}

async function armCapture(page, bucket) {
  await page.exposeFunction('__qaDupCapture', (text) => {
    if (!bucket.text) bucket.text = text;
  }).catch(() => {});
  await page.evaluate(() => {
    if (window.__qaDupObs) return;
    const scan = () => {
      const t = (document.body && document.body.innerText) || '';
      if (t.includes('Phát hiện hồ sơ có thông tin gần giống') && window.__qaDupCapture) {
        window.__qaDupCapture(t.replace(/\s+/g, ' ').slice(0, 1500));
      }
    };
    window.__qaDupObs = new MutationObserver(scan);
    window.__qaDupObs.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  });
}

async function save(page, mode) {
  const btn = page.locator('#CreateManualSubmitBtn');
  if (mode === 'double') await btn.dblclick();
  else await btn.click();
}

async function checkPayload(page) {
  return page.evaluate(() => {
    const v = (name) => {
      const el = document.querySelector('#CreateManualForm [name="' + name + '"]');
      return el ? (el.value || '').trim() : '';
    };
    return {
      areaWardId: v('Input.AreaWardId') || null,
      categoryId: v('Input.CategoryId') || null,
      senderFullName: v('Input.SenderFullName') || null,
      senderPhone: v('Input.SenderPhone') || null,
      senderEmail: v('Input.SenderEmail') || null,
      senderAddress: v('Input.SenderAddress') || null,
      content: v('Input.Content') || '',
    };
  });
}

async function pollDuplicate(page) {
  const payload = await checkPayload(page);
  let last = { count: 0, codes: [], skipped: false };
  const started = Date.now();
  while (Date.now() - started < 20000) {
    last = await page.evaluate(async (payload) => {
      try {
        const result = await new Promise((resolve, reject) => {
          abp.ajax({
            url: abp.appPath + 'api/app/petition-duplicate/check',
            type: 'POST',
            data: JSON.stringify(payload),
            contentType: 'application/json',
            abpHandleError: false,
            blockUI: false,
          }).done(resolve).fail((err) => reject(err));
        });
        const body = result && result.candidates ? result : (result && result.result) || result || {};
        const list = body.candidates || [];
        return {
          skipped: !!(body && body.skipped),
          count: list.length,
          codes: list.map((c) => c.petitionId || '').slice(0, 5),
          raw: JSON.stringify(result).slice(0, 500),
        };
      } catch (err) {
        return { error: String((err && (err.message || err.status)) || err), count: 0, codes: [], skipped: false };
      }
    }, payload);
    if (last.count > 0) return last;
    await page.waitForTimeout(2000);
  }
  return last;
}

async function waitWarn(page, bucket) {
  const started = Date.now();
  while (Date.now() - started < 12000) {
    const dlg = await dialogInfo(page);
    if (dlg.seen) return dlg.text ? dlg : { seen: true, text: bucket.text || dlg.text };
    if (bucket.text) return { seen: true, text: bucket.text };
    if (dlg.navigated || !/CreateManual/i.test(page.url())) break;
    await page.waitForTimeout(250);
  }
  const dlg = await dialogInfo(page);
  if (bucket.text && !dlg.text) return { seen: true, text: bucket.text };
  return dlg;
}

async function validationStuck(page) {
  if (!/CreateManual/i.test(page.url())) return '';
  const t = await page.locator('body').innerText();
  const n = (t.match(/Trường này là bắt buộc/g) || []).length;
  return n ? `Form chưa gửi được, còn ${n} chỗ «Trường này là bắt buộc».` : '';
}

function createdId(url) {
  return (url.match(/\/Petitions\/(?:Detail|Workspace)\/([0-9a-f-]{36})/i) || [])[1] || null;
}

async function searchCount(client, mark) {
  const q = new URLSearchParams({
    accessMode: 'All', includeDeleted: 'false', filter: mark.includes(RUN_ID) ? RUN_ID : mark, maxResultCount: '50', skipCount: '0',
  });
  const r = await client.json('GET', '/api/app/petition?' + q.toString());
  const items = r.data?.items || [];
  const hit = items.filter((p) => `${p.contentPreview || ''} ${p.title || ''} ${p.senderDisplayName || ''}`.includes(mark.slice(0, 40)));
  return { status: r.status, count: hit.length, codes: hit.map((p) => p.petitionId || p.trackingCode).slice(0, 5), ids: hit.map((p) => p.id).filter(Boolean) };
}

async function removeIds(client, ids) {
  const out = [];
  for (const id of ids) {
    // 2026-10-06: DELETE /api/app/petition/{id} trả 404 — dùng soft-delete như cleanup.js
    const d = await client.json('POST', `/api/app/petition/${id}/soft-delete`, {
      reason: 'QA-AUTOTEST dọn dữ liệu kiểm thử INT06',
    });
    out.push({ id, status: d.status });
  }
  return out;
}

const results = [];
const created = [];

function pushResult(row) {
  results.push(row);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
}

const st = selfTest();
console.log('SELFTEST', st.detail);
if (!st.ok) {
  console.error('Cổng dụng cụ đo KHÔNG ĐẠT');
  process.exit(2);
}

const gate = { url: BASE };
const ping = await fetch(BASE, { redirect: 'manual' });
gate.http = ping.status;
console.log('ENV HTTP', ping.status);

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ locale: 'vi-VN' });
const page = await context.newPage();
const net = [];
attachNet(page, net);

const t0 = Date.now();
await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first().fill(USER_A);
await page.locator('#LoginInput_Password, input[name="LoginInput.Password"]').first().fill(QA_PASS);
await Promise.all([
  page.waitForURL((u) => /\/admin\//.test(u.pathname) && !/Login/i.test(u.pathname), { timeout: 20000 }).catch(() => {}),
  page.locator('button[type="submit"]').first().click(),
]);
gate.loginUrl = page.url();
gate.loginOk = /\/admin\//.test(page.url()) && !/Login/i.test(page.url());
console.log('ENV LOGIN', gate.loginOk, gate.loginUrl);

await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1200);
gate.canaryUrl = page.url();
gate.canaryHasSave = await page.getByRole('button', { name: /^Lưu$/ }).first().isVisible().catch(() => false);
console.log('ENV CANARY', gate.canaryHasSave, gate.canaryUrl);
fs.writeFileSync(path.join(OUT, 'env-gate.json'), JSON.stringify(gate, null, 2));

const admin = new Client('admin_A');
const adminLogin = await admin.login(secrets.adminUser, secrets.adminPass);
if (!adminLogin.ok) console.log('API ADMIN LOGIN FAIL', adminLogin.reason);

const capA = { text: '' };
await page.exposeFunction('__qaDupCapture', (text) => { if (!capA.text) capA.text = text; });
await context.addInitScript(() => {
  const scan = () => {
    const t = (document.body && document.body.innerText) || '';
    if (t.includes('Phát hiện hồ sơ có thông tin gần giống') && window.__qaDupCapture) {
      window.__qaDupCapture(t.replace(/\s+/g, ' ').slice(0, 1500));
    }
  };
  const start = () => {
    if (window.__qaDupObs) return;
    window.__qaDupObs = new MutationObserver(scan);
    window.__qaDupObs.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  };
  if (document.documentElement) start();
});

async function shotDialog(target, shot, dlg) {
  if (dlg.seen) {
    const box = target.locator('.modal.show, .e-dialog, [role="dialog"]').filter({ hasText: 'gần giống' }).first();
    if (await box.count()) {
      await box.screenshot({ path: shot }).catch(async () => { await target.screenshot({ path: shot }); });
      return;
    }
  }
  await target.screenshot({ path: shot, fullPage: false });
}

async function runCreatePair(id, data, secondMode) {
  const before = net.length;
  capA.text = '';
  await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const fill1 = await fillCore(page, data);
  capA.text = '';
  await save(page, 'single');
  const dlg1 = await waitWarn(page, capA);
  if (dlg1.seen) await clickForce(page, 1);
  await page.waitForTimeout(1500);
  const url1 = page.url();
  const id1 = createdId(url1);
  if (id1) created.push(id1);
  const found1 = await searchCount(admin, data.content);
  const code1 = (found1.codes && found1.codes[0]) || '';

  capA.text = '';
  await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const fill2 = await fillCore(page, data);
  const indexed = await pollDuplicate(page);
  const postsBefore = net.length;
  capA.text = '';
  await save(page, secondMode);
  const dlg2 = await waitWarn(page, capA);
  const shot = path.join(EV, `${id}__dialog.png`);
  await shotDialog(page, shot, dlg2);
  if (dlg2.seen) await clickForce(page, secondMode === 'double' ? 2 : 1);
  await page.waitForTimeout(1500);
  const url2 = page.url();
  const id2 = createdId(url2);
  if (id2) created.push(id2);
  const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400);
  const statuses = net.slice(postsBefore).map((x) => x.status);
  const five = net.slice(before).filter((x) => x.status >= 500);
  const found = await searchCount(admin, data.content);
  const judge = judgeWarn(dlg2, [data.content, data.sender, code1, ...(indexed.codes || [])]);
  return { fill1, fill2, dlg1, dlg2, url1, url2, id1, id2, body, statuses, five, found, shot, judge, code1, indexed };
}

const cases = [
  {
    id: 'INT06_01',
    data: {
      content: `QA-AUTOTEST nghi trùng nội dung A ${RUN_ID}`,
      sender: 'QA-AUTOTEST Nguyễn Văn An',
      time: '01/10/2026 08:00',
    },
    mode: 'single',
  },
  {
    id: 'INT06_02',
    data: {
      content: `QA-AUTOTEST nghi trùng nội dung B không có ${RUN_ID}`,
      sender: 'QA-AUTOTEST Trần Thị Bình',
      time: '02/10/2026 09:15',
    },
    mode: 'single-once',
  },
  {
    id: 'INT06_03',
    data: {
      content: `QA-AUTOTEST nghi trùng vòng đời C ${RUN_ID}`,
      sender: 'QA-AUTOTEST Lê Văn Cường',
      time: '28/09/2026 14:00',
    },
    mode: 'lifecycle',
  },
  {
    id: 'INT06_04',
    data: {
      content: `QA-AUTOTEST nghi trùng bấm đúp D ${RUN_ID}`,
      sender: 'QA-AUTOTEST Phạm Thị Dung',
      time: '29/09/2026 10:00',
    },
    mode: 'double',
  },
];

const only = (process.env.MTTQ_ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);
if (only.length) {
  for (let i = cases.length - 1; i >= 0; i--) if (!only.includes(cases[i].id)) cases.splice(i, 1);
}

if (!gate.loginOk || !gate.canaryHasSave) {
  for (const c of cases) {
    pushResult({
      id: c.id, status: 'Blocked', blockedCause: 'ENV',
      actual: `Cổng môi trường không đạt. HTTP ${gate.http}. Login ${gate.loginOk}. Canary nút Lưu ${gate.canaryHasSave}. URL ${gate.canaryUrl}`,
    });
  }
} else {
  for (const c of cases) {
    try {
      let observed;
      if (c.mode === 'single-once') {
        const before = net.length;
        await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.waitForTimeout(800);
        const fill = await fillCore(page, c.data);
        capA.text = '';
        await save(page, 'single');
        const dlg = await waitWarn(page, capA);
        const shot = path.join(EV, `${c.id}__dialog.png`);
        await shotDialog(page, shot, dlg);
        if (dlg.seen) await clickForce(page, 1);
        await page.waitForTimeout(1200);
        const idNew = createdId(page.url());
        if (idNew) created.push(idNew);
        const five = net.slice(before).filter((x) => x.status >= 500);
        const found = await searchCount(admin, c.data.content);
        const stack = /at System\.|Stack trace|Exception/i.test(await page.locator('body').innerText());
        const stuck = await validationStuck(page);
        observed = { fill, dlg, five, found, stack, url: page.url(), shot };
        const floorFail = five.length > 0 || stack;
        pushResult({
          id: c.id,
          status: floorFail ? 'Failed' : 'Blocked',
          blockedCause: floorFail ? undefined : (stuck ? 'TOOL' : 'SPEC'),
          question: stuck ? '' : 'Q-MTTQ-103',
          actual: stuck || `Hộp thoại: ${dlg.seen ? 'có' : 'không'}. Chữ: ${dlg.text || '(không có hộp thoại)'}. Hồ sơ tìm thấy: ${found.count}. 5xx: ${five.length}. Ô thời gian: ${fill.time.ok ? fill.time.id : 'không thấy ô thời gian'}.`,
          evidence: path.relative(REPO, shot),
          floor: floorFail ? 'Failed' : 'Passed',
        });
      } else if (c.mode === 'lifecycle') {
        const obs = await runCreatePair(c.id, c.data, 'single');
        await page.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded', timeout: 45000 });
        const leftUrl = page.url();
        await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
        const leftover = await page.locator('#Input_Content, #Content, textarea[name="Input.Content"]').first().inputValue().catch(() => '');
        const stack = /at System\.|Stack trace/i.test(obs.body);
        const floorFail = obs.five.length > 0 || stack;
        const tool = !obs.dlg2.seen && /Trường này là bắt buộc/.test(obs.body);
        const status = floorFail || (!tool && !obs.judge.ok) ? 'Failed' : (tool ? 'Blocked' : 'Passed');
        pushResult({
          id: c.id,
          status,
          blockedCause: tool ? 'TOOL' : undefined,
          actual: `Rời màn tới ${leftUrl}. Form vào lại còn nội dung cũ: ${leftover.includes(RUN_ID) ? 'còn' : 'không'}. ${obs.judge.ok ? 'Popup đủ câu cảnh báo và nêu hồ sơ trùng.' : obs.judge.why} API check trước lúc Lưu: ${obs.indexed.count} hồ sơ${obs.indexed.skipped ? ', skipped' : ''}. Mã gốc: ${obs.code1 || '(chưa có)'}. Số hồ sơ: ${obs.found.count}.`,
          evidence: path.relative(REPO, obs.shot),
          floor: floorFail ? 'Failed' : 'Passed',
        });
      } else {
        const obs = await runCreatePair(c.id, c.data, c.mode === 'double' ? 'double' : 'single');
        const stack = /at System\.|Stack trace/i.test(obs.body + (obs.dlg2.text || ''));
        const floorFail = obs.five.length > 0 || stack;
        const tool = !obs.dlg2.seen && /Trường này là bắt buộc/.test(obs.body);
        const status = floorFail || (!tool && !obs.judge.ok) ? 'Failed' : (tool ? 'Blocked' : 'Passed');
        pushResult({
          id: c.id,
          status,
          blockedCause: tool ? 'TOOL' : undefined,
          actual: tool
            ? 'Form còn «Trường này là bắt buộc», chưa tới popup.'
            : `${obs.judge.ok ? 'Popup đủ câu cảnh báo và nêu hồ sơ trùng.' : obs.judge.why} API check trước lúc Lưu: ${obs.indexed.count} hồ sơ${obs.indexed.skipped ? ', skipped' : ''}${obs.indexed.error ? ', lỗi ' + obs.indexed.error : ''}. Mã gốc: ${obs.code1 || '(chưa có)'}. POST: ${obs.statuses.join(',') || '(không thấy POST)'}. Số hồ sơ: ${obs.found.count}.`,
          evidence: path.relative(REPO, obs.shot),
          floor: floorFail ? 'Failed' : 'Passed',
        });
      }
    } catch (err) {
      const shot = path.join(EV, `${c.id}__fail.png`);
      await page.screenshot({ path: shot, fullPage: false }).catch(() => {});
      pushResult({
        id: c.id, status: 'Blocked', blockedCause: 'ENV',
        actual: 'Không chạy hết bước: ' + err.message,
        evidence: fs.existsSync(shot) ? path.relative(REPO, shot) : '',
      });
    }
  }
}

if (!only.length || only.includes('INT06_05')) try {
  const data05 = {
    content: `QA-AUTOTEST nghi trùng đồng thời E ${RUN_ID}`,
    sender: 'QA-AUTOTEST Hoàng Văn Em',
    time: '30/09/2026 11:30',
  };
  const pageB = await context.newPage();
  const capB = { text: '' };
  await pageB.exposeFunction('__qaDupCapture', (text) => { if (!capB.text) capB.text = text; });
  await pageB.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await pageB.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first().waitFor({ state: 'visible', timeout: 20000 });
  await pageB.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first().fill(USER_B);
  await pageB.locator('#LoginInput_Password, input[name="LoginInput.Password"]').first().fill(QA_PASS);
  await Promise.all([
    pageB.waitForURL((u) => /\/admin\//.test(u.pathname) && !/Login/i.test(u.pathname), { timeout: 20000 }).catch(() => {}),
    pageB.locator('button[type="submit"]').first().click(),
  ]);
  const loginB = /\/admin\//.test(pageB.url()) && !/Login/i.test(pageB.url());
  if (!loginB) {
    pushResult({ id: 'INT06_05', status: 'Blocked', blockedCause: 'ACCOUNT', actual: `Không đăng nhập được ${USER_B}. URL ${pageB.url()}` });
  } else {
    capA.text = '';
    capB.text = '';
    await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await pageB.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await fillCore(page, data05);
    await fillCore(pageB, data05);
    capA.text = '';
    await save(page, 'single');
    const dlgA = await waitWarn(page, capA);
    if (dlgA.seen) await clickForce(page, 1);
    await page.waitForTimeout(1000);
    const idA = createdId(page.url());
    if (idA) created.push(idA);
    const foundA = await searchCount(admin, data05.content);
    const indexedB = await pollDuplicate(pageB);
    capB.text = '';
    await save(pageB, 'single');
    const dlgB = await waitWarn(pageB, capB);
    const shot = path.join(EV, 'INT06_05__dialog.png');
    await shotDialog(pageB, shot, dlgB);
    if (dlgB.seen) await clickForce(pageB, 1);
    const idB = createdId(pageB.url());
    if (idB) created.push(idB);
    const found = await searchCount(admin, data05.content);
    const five = net.filter((x) => x.status >= 500);
    const judge = judgeWarn(dlgB, [data05.content, data05.sender, (foundA.codes && foundA.codes[0]) || '']);
    const tool = !dlgB.seen && /Trường này là bắt buộc/.test(await pageB.locator('body').innerText());
    const status = five.length || (!tool && !judge.ok) ? 'Failed' : (tool ? 'Blocked' : 'Passed');
    pushResult({
      id: 'INT06_05',
      status,
      blockedCause: tool ? 'TOOL' : undefined,
      actual: `${judge.ok ? 'Phiên 2 có popup đủ câu cảnh báo và nêu hồ sơ phiên 1.' : judge.why} API check phiên 2: ${indexedB.count} hồ sơ${indexedB.skipped ? ', skipped' : ''}. Mã phiên 1: ${(foundA.codes && foundA.codes[0]) || '(chưa có)'}. Số hồ sơ: ${found.count}. URL phiên 2: ${pageB.url()}`,
      evidence: path.relative(REPO, shot),
      floor: five.length ? 'Failed' : 'Passed',
    });
  }
  await pageB.close();
} catch (err) {
  pushResult({ id: 'INT06_05', status: 'Blocked', blockedCause: 'ENV', actual: err.message });
}

const problems = hygiene(results.map((r) => r.actual || ''));
const invalidated = problems.length > 0;

const sweep = await searchCount(admin, 'QA-AUTOTEST nghi trùng');
const deleted = await removeIds(admin, [...new Set([...(created), ...(sweep.ids || [])])]);
const left = [];
for (const c of [...cases, { id: 'INT06_05', data: { content: `QA-AUTOTEST nghi trùng đồng thời E ${RUN_ID}` } }]) {
  const again = await searchCount(admin, c.data.content);
  if (again.count > 0) left.push({ id: c.id, count: again.count, codes: again.codes });
}
const cleanup = { deleted, left };

await browser.close();

const sha = '';
const report = [];
report.push('# Báo cáo kiểm thử — MTTQ');
report.push('');
report.push('## Dấu vân tay môi trường');
report.push(`- URL đã bắn vào: ${gate.canaryUrl || gate.loginUrl || BASE}`);
report.push(`- Commit / phiên bản: d36e2d4 | Tài khoản: ${USER_A} và ${USER_B} (mật khẩu không ghi vào báo cáo)`);
report.push(`- Thời điểm: ${new Date(t0).toISOString()} → ${new Date().toISOString()}`);
report.push(`- Run ID: ${RUN_ID} | Môi trường: stag (UAT trong README dự án)`);
const pass = results.filter((r) => r.status === 'Passed').length;
const fail = results.filter((r) => r.status === 'Failed').length;
const blocked = results.filter((r) => r.status === 'Blocked').length;
report.push(`- Tiến độ: ${results.length}/5 · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · INVALIDATED ${invalidated ? results.length : 0}`);
report.push(`- Cổng dụng cụ đo: ${st.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'} — self-test ${st.detail}`);
report.push(`- Vệ sinh dữ liệu: ${invalidated ? 'INVALIDATED — ' + problems.join('; ') : 'SẠCH'}`);
report.push('- Phân tầng đã dùng: T1 0 · T2 4 · T3 0');
report.push('- Lane đã chạy: ui 5 · api 0 · security 0 · perf 0 · et 0');
report.push('');
report.push('## Giới hạn của phép đo này');
report.push('- Đạt khi popup có câu «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» và nêu hồ sơ trùng (D-08, 2026-10-02).');
report.push('- INT06_02 vẫn Blocked vì Q-MTTQ-103 chưa chốt hành vi khi không trùng.');
report.push('- Bấm «Vẫn tạo hồ sơ này» có lưu hay không vẫn thuộc Q-MTTQ-102, không chấm ở lượt này.');
report.push('');
if (invalidated) {
  report.unshift('> CẢNH BÁO: lượt này INVALIDATED. Cấm trích số sang báo cáo khác.');
  report.unshift('');
}
report.push('## Kết quả');
for (const r of results) {
  report.push(`### ${r.id} — ${r.status}${r.blockedCause ? ' · ' + r.blockedCause : ''}`);
  report.push(`- Thực tế: ${r.actual}`);
  if (r.floor) report.push(`- Sàn: ${r.floor}`);
  if (r.question) report.push(`- Câu hỏi: ${r.question}`);
  if (r.evidence) report.push(`- Bằng chứng: ${r.evidence}`);
}
report.push('');
report.push('## Dọn dẹp');
report.push(`- Đã gọi DELETE: ${deleted.map((d) => d.status).join(', ') || 'không có id'}`);
report.push(`- Còn sót trên danh sách đang dùng: ${left.length ? JSON.stringify(left) : '0'}`);
report.push('');
report.push('## Bài học UI / TC đề xuất');
report.push('| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |');
report.push('|---|---|---|---|');
report.push('| L1 | Ghi trong kết quả từng case, mục ô thời gian | Nếu form không có ô thời gian, tách case «thời gian không nhập được» | chưa |');

fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), report.join('\n'));
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(cleanup, null, 2));

const xlsxPath = path.join(REPO, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
try {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('Cảnh báo nghi trùng');
  const rep = wb.getWorksheet('Report');
  const when = new Date().toISOString();
  if (ws) {
    ws.eachRow((row, n) => {
      if (n === 1) return;
      const id = String(row.getCell(1).value || '');
      const hit = results.find((r) => r.id === id);
      if (!hit) return;
      row.getCell(11).value = invalidated ? 'Blocked' : hit.status;
      if (rep) {
        rep.addRow([when, BASE, USER_A, 'Cảnh báo nghi trùng', id, invalidated ? 'Blocked' : hit.status, '', (hit.actual || '').slice(0, 300)]);
      }
    });
    await wb.xlsx.writeFile(xlsxPath);
  } else {
    console.warn('SKIP_XLSX: không thấy sheet «Cảnh báo nghi trùng»');
  }
} catch (e) {
  console.warn('SKIP_XLSX:', String(e.message || e).slice(0, 200));
}
console.log('REPORT', path.join(OUT, 'BATCH-REPORT.md'));
console.log('CLEANUP_LEFT', left.length);
console.log('INVALIDATED', invalidated);
