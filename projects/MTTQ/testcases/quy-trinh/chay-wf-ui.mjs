/**
 * Kiểm luồng WF-01 … WF-08 trên giao diện quản trị.
 * Mỗi nhánh dùng hồ sơ mới, tiền tố QA-AUTOTEST.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(repo, 'projects/MTTQ/results/quy-trinh/20261003-ui');
const MARK = 'QA-AUTOTEST';
fs.mkdirSync(OUT, { recursive: true });

const log = [];
function note(step, data) {
  const row = { step, ...data };
  log.push(row);
  console.log(step, JSON.stringify(data).slice(0, 400));
}

async function snap(page) {
  return page.evaluate(() => {
    const t = document.body.innerText.replace(/\s+/g, ' ');
    const pick = (re) => (t.match(re) || [])[1] || '';
    const buttons = [...document.querySelectorAll('[data-action-code]')]
      .map((el) => ({ code: el.getAttribute('data-action-code') || '', label: el.getAttribute('data-action-label') || '' }));
    const plainButtons = [...document.querySelectorAll('button, a.btn')]
      .filter((el) => el.offsetParent)
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const uniq = [...new Map(buttons.map((b) => [b.code + b.label, b])).values()];
    return {
      url: location.pathname,
      code: (t.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || '',
      donVi: pick(/Đơn vị đang xử lý\s+(.{3,90}?)\s+Giai đoạn/),
      giaiDoan: pick(/Giai đoạn\s+(.{3,160}?)\s+Trạng thái/),
      trangThai: pick(/Trạng thái\s+(.{2,70}?)\s+Hạn xử lý/),
      buttons: uniq,
      plainButtons,
      hasProgress: !!document.querySelector('[name="AssignmentProgressPercent"]'),
      hasResult: !!document.querySelector('[name="PetitionResultContent"]'),
      hasPublic: /công khai/i.test(t),
    };
  });
}

async function shot(page, name) {
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file, fullPage: false }).catch(() => {});
  return file;
}

async function confirmIfOpen(page, text) {
  const modal = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
  const open = await modal.isVisible().catch(() => false);
  if (!open) return false;
  const area = modal.locator('textarea:visible').first();
  if (await area.count()) await area.fill(text);
  const select = modal.locator('select:visible').first();
  if (await select.count()) {
    const value = await select.evaluate((el) => {
      const opt = [...el.options].find((o) => o.value && !/chọn|—|tất cả/i.test(o.text));
      return opt ? opt.value : '';
    });
    if (value) await select.selectOption(value);
  }
  const btn = modal.locator('button:visible').filter({ hasText: /xác nhận|lưu|chuyển|gửi|đồng ý|tiếp tục/i }).last();
  if (await btn.count()) await btn.click();
  else await modal.locator('button[type="submit"]:visible').last().click().catch(() => {});
  await page.waitForTimeout(1200);
  return true;
}

async function clickAction(page, re, reason) {
  const before = await snap(page);
  const coded = before.buttons.find((b) => re.test(`${b.code} ${b.label}`));
  let label = coded?.label || '';
  if (coded) {
    await page.locator(`[data-action-code="${coded.code}"]`).first().click({ force: true });
  } else {
    const btn = page.locator('button, a').filter({ hasText: re }).first();
    if (!(await btn.count())) return { ok: false, missing: true, before };
    label = (await btn.innerText()).replace(/\s+/g, ' ').trim();
    await btn.click({ force: true });
  }
  await page.waitForTimeout(700);
  await confirmIfOpen(page, `${MARK} ${reason}`);
  await page.waitForTimeout(1200);
  const after = await snap(page);
  const changed = before.giaiDoan !== after.giaiDoan || before.donVi !== after.donVi || before.trangThai !== after.trangThai;
  return { ok: changed, label, before, after };
}

async function createPetition(page, tag) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[name="Input.SenderFullName"]', { timeout: 20000 });
  const stamp = Date.now();
  async function chooseSf(id, text) {
    const wrap = page.locator(`#${id}`).locator('xpath=ancestor::*[contains(@class,"e-input-group") or contains(@class,"e-multiselect")][1]');
    await wrap.click();
    const item = page.locator('.e-popup-open .e-list-item').filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) }).first();
    await item.waitFor({ state: 'visible', timeout: 8000 });
    await item.click();
    await page.waitForTimeout(300);
  }
  const level = await (async () => {
    const wrap = page.locator('#HandlingLevel').locator('xpath=ancestor::span[contains(@class,"e-ddl")]');
    await wrap.click();
    await page.locator('.e-popup-open .e-list-item').nth(0).click({ force: true });
    await page.waitForTimeout(400);
    let shown = await wrap.locator('input.e-input').first().inputValue();
    if (!/Tỉnh/.test(shown)) {
      await page.locator('#HandlingLevel').evaluate((el) => {
        const ddl = el.ej2_instances && el.ej2_instances[0];
        if (!ddl) return;
        ddl.value = 'TINH';
        ddl.dataBind();
      });
      await page.waitForTimeout(300);
      shown = await wrap.locator('input.e-input').first().inputValue();
    }
    return shown;
  })();
  if (!/Tỉnh/.test(level)) throw new Error('Form tạo vẫn không đứng ở cấp Tỉnh. Đang hiện: ' + level);
  await chooseSf('CitizenAudienceIds', 'Nông dân');
  await page.fill('input[name="Input.SenderFullName"]', `${MARK} ${tag}`);
  await page.fill('input[name="Input.SenderPhone"]', '0912345678');
  const email = page.locator('input[name="Input.SenderEmail"]');
  if (await email.count()) await email.fill(`qa-ui-${stamp}@example.com`);
  const address = page.locator('input[name="Input.SenderAddress"], textarea[name="Input.SenderAddress"]');
  if (await address.count()) await address.fill(`${MARK} dia chi ${tag}`);
  await page.fill('textarea[name="Input.Content"]', `${MARK} noi dung luong ${tag} ${stamp}`);
  const proposal = page.locator('textarea[name="Input.Proposal"]');
  if (await proposal.count()) await proposal.fill(`${MARK} kien nghi ${tag}`);
  await Promise.all([
    page.waitForURL((u) => /Petitions\/Detail\/[a-f0-9-]{36}/i.test(u.pathname) || /Petitions/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.getByRole('button', { name: /Lưu/ }).first().click(),
  ]);
  await page.waitForTimeout(1500);
  if (!/Detail\/[a-f0-9-]{36}/i.test(page.url())) {
    const text = await page.locator('body').innerText().catch(() => '');
    fs.writeFileSync(path.join(OUT, 'tao-loi.txt'), page.url() + '\n' + text.slice(0, 2500));
    await shot(page, 'tao-loi');
    const err = await page.locator('.validation-summary-errors, .field-validation-error, .alert-danger, .text-danger').allInnerTexts().catch(() => []);
    throw new Error('Không tạo được hồ sơ trên UI. ' + (err.join(' | ') || text.slice(0, 400)));
  }
  return snap(page);
}

async function reach(page, steps) {
  const pathTaken = [];
  for (const step of steps) {
    const moved = await clickAction(page, step.re, step.note);
    pathTaken.push({ want: step.note, label: moved.label || '', ok: moved.ok, stage: moved.after?.giaiDoan, unit: moved.after?.donVi, status: moved.after?.trangThai, buttons: (moved.after || moved.before)?.buttons?.map((b) => b.label) });
    if (!moved.ok) break;
  }
  return { now: await snap(page), pathTaken };
}

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  page.setDefaultTimeout(60000);
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', process.env.MTTQ_ADMIN_USER);
  await page.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 30000 }),
    page.click('button[type="submit"]'),
  ]);

  const results = [];
  function add(id, wf, ok, detail) {
    results.push({ id, wf, ok, detail });
    note(id, { ok, detail: typeof detail === 'string' ? detail : detail });
  }

  const fresh = await createPetition(page, 'luong-chinh');
  await shot(page, '01-moi-tao');
  add('UI-00', 'Tạo mới', /Ban dân chủ/i.test(fresh.giaiDoan) && /Mới tiếp nhận/i.test(fresh.trangThai), `${fresh.code} ${fresh.donVi} | ${fresh.giaiDoan} | ${fresh.trangThai}`);

  const toMttq = await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  await shot(page, '02-mttq');
  const toHdnd = toMttq.ok ? await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd') : { ok: false };
  await shot(page, '03-hdnd');
  add('WF-01', 'MTTQ phân loại, chuyển HĐND', toMttq.ok && toHdnd.ok && /HĐND/i.test(toHdnd.after.donVi) && /Phân loại tại HĐND/i.test(toHdnd.after.giaiDoan), `${fresh.code}: ${toMttq.label} → ${toHdnd.label || 'không bấm được'}. Sau: ${toHdnd.after?.donVi || toMttq.after?.donVi} | ${toHdnd.after?.giaiDoan || toMttq.after?.giaiDoan} | ${toHdnd.after?.trangThai || ''}`);

  const toUbnd = await clickAction(page, /Chuyển UBND/, 'chuyen ubnd');
  await shot(page, '04-ubnd');
  add('WF-02', 'HĐND chuyển UBND', toUbnd.ok && /UBND/i.test(toUbnd.after.donVi) && /UBND/i.test(toUbnd.after.giaiDoan), `${fresh.code}: ${toUbnd.label || 'không có nút'}. Sau: ${toUbnd.after?.donVi} | ${toUbnd.after?.giaiDoan} | ${toUbnd.after?.trangThai}`);

  const giao = await clickAction(page, /Giao sở/, 'giao so');
  await shot(page, '05-giao');
  add('WF-03', 'UBND giao xử lý', giao.ok && /Sở/i.test(`${giao.after.donVi} ${giao.after.giaiDoan}`), `${fresh.code}: ${giao.label || 'không có nút'}. Sau: ${giao.after?.donVi} | ${giao.after?.giaiDoan} | ${giao.after?.trangThai}`);

  const nhan = page.getByRole('button', { name: 'Tiếp nhận', exact: true });
  if (await nhan.count()) {
    await nhan.click();
    await confirmIfOpen(page, `${MARK} tiep nhan`);
    await page.waitForTimeout(1000);
  }
  let progressOk = false;
  let progressDetail = 'Chưa thấy nút Cập nhật tiến độ sau Tiếp nhận.';
  const capNhat = page.getByRole('button', { name: /Cập nhật tiến độ/ }).first();
  if (await capNhat.count()) {
    await capNhat.click();
    await page.waitForTimeout(800);
    const dialog = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
    const scope = (await dialog.isVisible().catch(() => false)) ? dialog : page.locator('body');
    const percent = scope.locator('input:visible').first();
    const area = scope.locator('textarea:visible').first();
    if (await percent.count()) await percent.fill('40');
    if (await area.count()) await area.fill(`${MARK} tien do ui`);
    const save = scope.locator('button:visible').filter({ hasText: /lưu|cập nhật|ghi|xác nhận/i }).last();
    if (await save.count()) await save.click();
    await page.waitForTimeout(1500);
    const body = await page.locator('body').innerText();
    progressOk = body.includes(`${MARK} tien do ui`) || /40\s*%/.test(body);
    progressDetail = progressOk
      ? `${fresh.code}: Tiếp nhận rồi ghi 40% trên màn cập nhật trong bước.`
      : `${fresh.code}: đã mở Cập nhật tiến độ nhưng chưa thấy 40% sau khi lưu.`;
  }
  await shot(page, '06-tien-do');
  add('WF-04', 'Cập nhật tiến độ', progressOk, progressDetail);

  let resultOk = false;
  let resultDetail = 'Không thấy ô nộp kết quả trên màn.';
  const result = page.locator('[name="PetitionResultContent"]').first();
  if (await result.isVisible().catch(() => false)) {
    await result.fill(`${MARK} ket qua ui`);
    const save = page.locator('form').filter({ has: page.locator('[name="PetitionResultContent"]') }).getByRole('button', { name: /lưu|nộp|gửi/i }).first();
    if (await save.count()) await save.click();
    await confirmIfOpen(page, `${MARK} nop ket qua`);
    await page.waitForTimeout(1200);
    resultOk = (await page.locator('body').innerText()).includes(`${MARK} ket qua ui`);
    resultDetail = resultOk ? `${fresh.code}: nội dung kết quả hiện lại trên màn.` : `${fresh.code}: đã gửi form kết quả nhưng chưa thấy nội dung.`;
  } else {
    const danhGia = await clickAction(page, /Gửi đánh giá/, 'nop ket qua');
    resultOk = danhGia.ok;
    resultDetail = danhGia.ok
      ? `${fresh.code}: bấm «${danhGia.label}». Sau: ${danhGia.after.donVi} | ${danhGia.after.giaiDoan} | ${danhGia.after.trangThai}`
      : `${fresh.code}: chưa có ô kết quả và nút Gửi đánh giá không đổi bước.`;
  }
  await shot(page, '07-ket-qua');
  add('WF-05', 'Nộp kết quả', resultOk, resultDetail);

  let pubChanged = false;
  const pubLabel = page.locator('label').filter({ hasText: /^\s*Công khai\s*$/ }).first();
  if (await pubLabel.count()) {
    await pubLabel.scrollIntoViewIfNeeded();
    await pubLabel.click();
    await page.waitForTimeout(1000);
    pubChanged = await pubLabel.evaluate((el) => {
      const input = el.querySelector('input') || document.getElementById(el.htmlFor);
      return !!(input && input.checked);
    });
  }
  const noteFromSo = (await page.locator('body').innerText()).includes(`${MARK} nop ket qua`);
  await shot(page, '08-cong-khai');
  add('WF-06', 'Xem kết quả / công khai', noteFromSo && pubChanged, `${fresh.code}: ghi chú kết quả từ sở hiện=${noteFromSo}. Đã chọn Công khai=${pubChanged}.`);

  await createPetition(page, 'tra-ket-qua');
  await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  const tra = await clickAction(page, /Trả kết quả/, 'giai quyet ngay');
  await shot(page, '09-tra-ket-qua');
  add('WF-01b', 'Giải quyết ngay', tra.ok && !/Phân loại tại HĐND/i.test(tra.after.giaiDoan), `${tra.after?.code}: bấm «${tra.label || 'không có'}». Sau: ${tra.after?.donVi} | ${tra.after?.giaiDoan} | ${tra.after?.trangThai}`);

  await createPetition(page, 'tra-buoc');
  await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd');
  const back = await clickAction(page, /Quay lại phân loại MTTQ|trả lại/i, 'ly do tra buoc');
  const history = await page.locator('body').innerText();
  await shot(page, '10-tra-buoc');
  const reasonShown = /Ghi chú bước trước[\s\S]{0,180}(Hồ sơ chưa đủ thông tin|ly do tra buoc)/i.test(history);
  add('WF-07', 'Trả lại bước trước', back.ok && /MTTQ/i.test(back.after.donVi) && reasonShown, `${back.after?.code}: «${back.label}» về ${back.after?.donVi} | ${back.after?.giaiDoan}. Lý do hiện ở ghi chú bước trước=${reasonShown}.`);
  add('WF-02b', 'HĐND trả lại MTTQ', back.ok && /MTTQ/i.test(back.after.giaiDoan + back.after.donVi), `${back.after?.code}: sau khi trả, ${back.after?.donVi} | ${back.after?.giaiDoan}.`);

  await createPetition(page, 'trung-uong');
  await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd');
  const tw = await clickAction(page, /Trung ương/, 'chuyen trung uong');
  await shot(page, '11-trung-uong');
  add('WF-08', 'Chuyển Trung ương', tw.ok && /Trung ương/i.test(`${tw.after.giaiDoan} ${tw.after.trangThai}`), `${tw.after?.code}: «${tw.label || 'không có nút'}». Sau: ${tw.after?.donVi} | ${tw.after?.giaiDoan} | ${tw.after?.trangThai}`);

  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ at: new Date().toISOString(), results, log }, null, 2));
  const passed = results.filter((r) => r.ok).length;
  console.log(`UI ${passed}/${results.length}`);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
