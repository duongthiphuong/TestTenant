/**
 * Full lifecycle PASS 2 — sửa theo UI thật:
 *  - Form phiếu trong phiên: Mẫu + Tiêu đề + Người điều hành + người BQ → Hoàn thành
 *  - Chủ trì: Xác nhận tham gia → Bắt đầu phiên → Tham gia phòng
 *  - Multi-acc biểu quyết → đọc %
 *  - Một acc Báo vắng (trước khi xác nhận)
 *
 * SKIP_CLEANUP=1 giữ phiên để xem trên web.
 * node projects/HKG/run-full-lifecycle-pass2.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');

const BASE = seed.BASE;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `full-life-p2-${STAMP}`);
const PREFIX = `QA-AUTOTEST-FL2-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const TITLE = `${PREFIX}-life`;
const BALLOT = `${PREFIX}-bq`;

fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

const R = { fingerprint: { url: BASE, time: new Date().toISOString(), title: TITLE }, phases: [], blockers: [] };
function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
function phase(n, d) {
  R.phases.push({ name: n, ...d });
  log(`[${n}] ${d.status} ${(d.note || '').slice(0, 140)}`);
}
async function shot(page, n) {
  const p = path.join(OUT, 'shots', n + '.png');
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}
async function clickRe(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const b = [...document.querySelectorAll('button, a, .btn')]
      .reverse()
      .find((e) => rx.test(((e.innerText || '') + ' ' + (e.title || '')).replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return ((b.innerText || b.title || '') + '').trim().slice(0, 80);
  }, re.source || String(re));
}
async function confirm(page) {
  await page.waitForTimeout(400);
  return clickRe(page, /^\s*(Đồng ý|Xác nhận|OK)\s*$/);
}

async function openEdit(page, title) {
  await seed.gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await page.locator('.e-row').filter({ hasText: title }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2000);
}

async function fillBallotInMeeting(page, accounts) {
  // scroll tới phiếu + click Thêm phiếu / Tạo phiếu mới
  await page.evaluate(() => {
    const modal = document.querySelector('.modal.show, .modal-dialog') || document.body;
    modal.scrollTop = modal.scrollHeight;
  });
  await page.waitForTimeout(500);
  const opened =
    (await clickRe(page, /Thêm phiếu lấy ý kiến/i)) || (await clickRe(page, /Tạo phiếu mới/i));
  await page.waitForTimeout(2000);
  await shot(page, 'bq-form-open');
  if (!opened) return { ok: false, note: 'không mở form phiếu' };

  const modal = page.locator('.modal').last();

  // Chọn mẫu phiếu — mở dropdown đầu
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const dd = root.querySelector('.e-ddl, .e-dropdownbase, .e-input-group, select');
    if (dd) dd.click();
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const opt = [...document.querySelectorAll('li, .e-list-item, option')].find((e) =>
      (e.innerText || '').trim()
    );
    if (opt) opt.click();
  });
  await page.waitForTimeout(500);

  // Tiêu đề — input gần label Tiêu đề
  await page.evaluate((t) => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const labels = [...root.querySelectorAll('label, .e-float-text, span')];
    for (const lab of labels) {
      if (!/^\s*Tiêu đề/i.test((lab.innerText || '').trim())) continue;
      let inp = lab.parentElement?.querySelector('input') || lab.nextElementSibling?.querySelector?.('input');
      if (!inp && lab.nextElementSibling?.tagName === 'INPUT') inp = lab.nextElementSibling;
      if (!inp) continue;
      const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (desc?.set) desc.set.call(inp, t);
      else inp.value = t;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    // fallback: input text visible đầu tiên sau mẫu
    const inputs = [...root.querySelectorAll('input[type="text"]')].filter((e) => e.offsetParent);
    if (inputs[1]) {
      inputs[1].value = t;
      inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    } else if (inputs[0]) {
      inputs[0].value = t;
      inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, BALLOT);

  // Bật sync từ phiên nếu có
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const lab = [...root.querySelectorAll('*')].find((e) => /Tự động đồng bộ từ Phiên họp/i.test(e.innerText || ''));
    if (!lab) return;
    const sw = lab.closest('div')?.querySelector('input[type="checkbox"], .e-switch-input, .form-check-input');
    if (sw && !sw.checked) sw.click();
  });

  // Người điều hành
  await pickPerson(page, /Người điều hành/i, accounts.chu_tri.user);
  // Người biểu quyết — thêm vài user
  for (const u of [accounts.chu_tri.user, accounts.thanh_vien.user, accounts.thu_ky.user, accounts.ho_tro.user]) {
    await pickPerson(page, /Cá nhân|Đơn vị|Nhóm biểu quyết|biểu quyết/i, u);
  }

  await shot(page, 'bq-form-filled');
  // Hoàn thành (không chỉ Lưu nháp)
  const done = (await clickRe(page, /^\s*Hoàn thành\s*$/)) || (await clickRe(page, /^\s*Lưu nháp\s*$/));
  await page.waitForTimeout(2500);
  await confirm(page);
  await shot(page, 'bq-form-after');
  const b = await body(page, 1200);
  return { ok: /Hoàn thành|thành công|Bản nháp|Hoạt động|Đang/i.test(b) || !!done, clicked: done, hasTitle: b.includes(BALLOT) };
}

async function pickPerson(page, labelRe, userHint) {
  await page.evaluate(
    ({ labelRe, userHint }) => {
      const rx = new RegExp(labelRe, 'i');
      const root = [...document.querySelectorAll('.modal')].pop() || document.body;
      const lab = [...root.querySelectorAll('label, span, div')].find((e) => rx.test((e.innerText || '').trim().slice(0, 40)));
      let inp =
        lab?.parentElement?.querySelector('input') ||
        lab?.closest('div')?.querySelector('input[type="text"]') ||
        null;
      if (!inp) {
        // tìm input placeholder chứa chọn/tìm
        inp = [...root.querySelectorAll('input')].find((e) =>
          /chọn|tìm|người|điều hành/i.test((e.placeholder || '') + (e.name || ''))
        );
      }
      if (!inp) return false;
      inp.focus();
      inp.click();
      inp.value = userHint;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    },
    { labelRe: labelRe.source || String(labelRe), userHint }
  );
  await page.waitForTimeout(900);
  await page.keyboard.press('ArrowDown').catch(() => null);
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(400);
  // click suggestion
  await page.evaluate((hint) => {
    const item = [...document.querySelectorAll('li, .e-list-item, .dropdown-item, .e-popup li')].find((e) =>
      (e.innerText || '').includes(hint)
    );
    if (item) item.click();
  }, userHint);
  await page.waitForTimeout(400);
}

async function openDetail(page, title) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const card = page.getByText(title, { exact: false }).first();
  if (await card.isVisible().catch(() => false)) {
    await card.click({ force: true });
    await page.waitForTimeout(3000);
    return true;
  }
  await seed.gotoMeetings(page);
  await page.locator('#txt-search').first().fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  const row = page.locator('.e-row').filter({ hasText: title }).first();
  if ((await row.count()) === 0) return false;
  await row.click({ force: true });
  await page.waitForTimeout(2000);
  // mở chi tiết nếu có
  await clickRe(page, /Chi tiết|Xem/i);
  await page.waitForTimeout(1500);
  return true;
}

async function participantFlow(page, accounts) {
  const acts = [];
  // báo vắng trước — dùng quan_ly nếu thấy phiên; không thì skip
  // thanh_vien xác nhận
  for (const [alias, action] of [
    ['thanh_vien', 'xac_nhan'],
    ['thu_ky', 'xac_nhan'],
    ['ho_tro', 'bao_vang'], // một người báo vắng
    ['chu_tri', 'xac_nhan'], // chủ trì cũng xác nhận rồi mới start
  ]) {
    if (!accounts[alias]) continue;
    await seed.login(page, accounts[alias]);
    const found = await openDetail(page, TITLE);
    await shot(page, `p-${alias}-before`);
    if (!found) {
      acts.push({ alias, action, ok: false, note: 'not found' });
      continue;
    }
    let clicked = null;
    if (action === 'xac_nhan') clicked = await clickRe(page, /Xác nhận tham gia/i);
    if (action === 'bao_vang') {
      clicked = await clickRe(page, /Báo vắng/i);
      await page.waitForTimeout(600);
      // lý do nếu có
      await page.evaluate(() => {
        const ta = document.querySelector('textarea');
        if (ta) {
          ta.value = 'QA báo vắng full lifecycle';
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
      await confirm(page);
    }
    await page.waitForTimeout(500);
    await confirm(page);
    await page.waitForTimeout(1200);
    acts.push({ alias, action, clicked, ok: !!clicked, body: (await body(page, 400)).slice(0, 200) });
    await shot(page, `p-${alias}-after`);
  }
  // ủy quyền từ thanh_vien (đã xác nhận — có thể đổi trạng thái)
  await seed.login(page, accounts.thanh_vien);
  await openDetail(page, TITLE);
  const uy = await clickRe(page, /Ủy quyền thay mặt|Ủy quyền/i);
  await page.waitForTimeout(1200);
  await shot(page, 'p-uyquyen-form');
  if (uy) {
    await pickPerson(page, /Người nhận|Ủy quyền|Chọn người/i, accounts.nguoi_uy_quyen?.user || accounts.ho_tro.user);
    await clickRe(page, /^\s*(Gửi|Lưu|Ủy quyền|Đồng ý)\s*$/);
    await confirm(page);
    await page.waitForTimeout(1500);
    // người nhận đồng ý
    if (accounts.nguoi_uy_quyen) {
      await seed.login(page, accounts.nguoi_uy_quyen);
      await openDetail(page, TITLE);
      const dongy = await clickRe(page, /Đồng ý ủy quyền|Đồng ý/i);
      await confirm(page);
      acts.push({ alias: 'nguoi_uy_quyen', action: 'dong_y_uy_quyen', clicked: dongy, ok: !!dongy });
      await shot(page, 'p-uyquyen-accept');
    }
  }
  acts.push({ alias: 'thanh_vien', action: 'uy_quyen', clicked: uy, ok: !!uy });
  return acts;
}

async function startAndEnter(page, accounts) {
  await seed.login(page, accounts.chu_tri);
  await openDetail(page, TITLE);
  await shot(page, 'start-detail');
  // xác nhận nếu còn
  await clickRe(page, /Xác nhận tham gia/i);
  await confirm(page);
  await page.waitForTimeout(1000);
  let start = await clickRe(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp/i);
  await confirm(page);
  await page.waitForTimeout(3000);
  await shot(page, 'start-after-btn');
  let join = await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(4500);
  await shot(page, 'start-room');
  let b = await body(page, 1500);
  let inRoom = /Diễn biến|Điều hành|Kết thúc phiên/i.test(b);
  // nếu chưa vào phòng — thử lại join
  if (!inRoom) {
    await openDetail(page, TITLE);
    start = start || (await clickRe(page, /Bắt đầu phiên họp/i));
    await confirm(page);
    await page.waitForTimeout(2000);
    join = await clickRe(page, /Tham gia phiên họp/i);
    await page.waitForTimeout(4500);
    b = await body(page, 1500);
    inRoom = /Diễn biến|Điều hành|Kết thúc phiên/i.test(b);
    await shot(page, 'start-room-retry');
  }
  return { start, join, inRoom, dangDienRa: /Đang diễn ra/i.test(b), url: page.url(), body: b.slice(0, 500) };
}

async function exploreRoom(page) {
  const clicks = [];
  // toolbar icons by aria/title
  const titles = ['Tài liệu', 'Ghi chú', 'Biểu quyết', 'Thành phần', 'Trò chuyện', 'Hỗ trợ', 'Diễn biến', 'Kết luận', 'Điều hành', 'Trình chiếu'];
  for (const t of titles) {
    const c = await page.evaluate((title) => {
      const el = [...document.querySelectorAll('button, a, [title], .btn')].find((e) => {
        const s = ((e.getAttribute('title') || '') + ' ' + (e.innerText || '') + ' ' + (e.getAttribute('aria-label') || '')).trim();
        return new RegExp(title, 'i').test(s) && e.offsetParent !== null;
      });
      if (!el) return null;
      el.click();
      return title;
    }, t);
    clicks.push({ t, c });
    if (c) {
      await page.waitForTimeout(1000);
      await shot(page, 'room-' + t.replace(/\s+/g, ''));
      await clickRe(page, /^\s*(Đóng|Close)\s*$/);
      await page.keyboard.press('Escape').catch(() => null);
    }
  }
  // điểm danh + bắt đầu nội dung
  await clickRe(page, /Có mặt|Xác nhận/i);
  await confirm(page);
  await clickRe(page, /Bắt đầu nội dung|Bắt đầu/i);
  await confirm(page);
  await shot(page, 'room-after-ops');
  return clicks;
}

async function voteAll(page, accounts) {
  const voters = ['chu_tri', 'thanh_vien', 'thu_ky'].filter((a) => accounts[a]);
  const votes = [];
  // khởi chạy nếu chủ trì thấy
  await seed.login(page, accounts.chu_tri);
  await openDetail(page, TITLE);
  await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(3500);
  await clickRe(page, /Biểu quyết/i);
  await page.waitForTimeout(1200);
  await shot(page, 'vote-list');
  // click tab phiếu lấy ý kiến trên detail nếu đang ở waiting
  await clickRe(page, /Phiếu lấy ý kiến/i);
  await page.waitForTimeout(1000);
  const khoi = await clickRe(page, /Khởi chạy|Bắt đầu biểu quyết/i);
  await confirm(page);
  await page.waitForTimeout(2000);
  await shot(page, 'vote-khoi');

  let i = 0;
  for (const alias of voters) {
    await seed.login(page, accounts[alias]);
    await openDetail(page, TITLE);
    await clickRe(page, /Tham gia phiên họp/i);
    await page.waitForTimeout(3000);
    await clickRe(page, /Biểu quyết/i);
    await page.waitForTimeout(1000);
    await clickRe(page, /Thực hiện biểu quyết|Biểu quyết|Phiếu/i);
    await page.waitForTimeout(1500);
    await shot(page, `vote-form-${alias}`);
    // radio Đồng ý / Không
    const choice = i % 2 === 0 ? 'Đồng ý' : 'Không đồng ý';
    const picked = await page.evaluate((ch) => {
      const lab = [...document.querySelectorAll('label, span, div, button')].find((e) => {
        const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
        return t === ch || t.startsWith(ch);
      });
      if (!lab) return null;
      const inp = lab.querySelector('input') || lab.previousElementSibling || lab;
      (inp.tagName === 'INPUT' ? inp : lab).click();
      return ch;
    }, choice);
    await clickRe(page, /^\s*(Gửi|Lưu|Xác nhận|Hoàn thành)\s*$/);
    await confirm(page);
    await page.waitForTimeout(1500);
    votes.push({ alias, choice, picked, shot: await shot(page, `vote-done-${alias}`) });
    i++;
  }

  // kết quả
  await seed.login(page, accounts.chu_tri);
  await openDetail(page, TITLE);
  await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(3000);
  await clickRe(page, /Biểu quyết/i);
  await page.waitForTimeout(1000);
  await clickRe(page, /Kết thúc|Xem kết quả|Kết quả|Công bố|Công khai/i);
  await confirm(page);
  await page.waitForTimeout(2000);
  await shot(page, 'vote-result');
  const text = await body(page, 2500);
  const percents = [...text.matchAll(/(\d{1,3})\s*%/g)].map((m) => Number(m[1]));
  const dongY = /Đồng ý[\s\S]{0,60}?(\d{1,3})\s*%/i.exec(text);
  const khong = /Không đồng ý[\s\S]{0,60}?(\d{1,3})\s*%/i.exec(text);
  return {
    khoi,
    votes,
    percents,
    dongYPct: dongY ? Number(dongY[1]) : null,
    khongPct: khong ? Number(khong[1]) : null,
    preview: text.slice(0, 900),
  };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  log('[START] ' + TITLE);

  // 1 create
  await seed.login(page, accounts.admin_A);
  try {
    const c = await seed.createDraftByCopy(page, TITLE, [seed.KEEP_SOURCE, 'QA_QC2']);
    phase('01-create', { status: 'OK', badge: c.badge, shot: await shot(page, '01') });
  } catch (e) {
    phase('01-create', { status: 'FAIL', note: String(e.message || e) });
    R.blockers.push('CREATE');
  }

  // 2 enrich: nội dung + TL + phiếu form đúng
  try {
    await openEdit(page, TITLE);
    await clickRe(page, /Thêm nội dung/i);
    await page.evaluate(() => {
      const modal = document.querySelector('.modal-dialog') || document.body;
      const inputs = [...modal.querySelectorAll('input[type="text"]')].filter((e) => e.offsetParent);
      const empty = inputs.find((e) => !e.value);
      if (empty) {
        empty.value = 'Nội dung FL2 — báo cáo tiến độ';
        empty.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    const pdf = seed.makePdf(path.join(OUT, 'files', `${PREFIX}.pdf`), 'FL2');
    const fi = page.locator('.modal-dialog input[type="file"]').first();
    if ((await fi.count()) > 0) {
      await fi.setInputFiles(pdf);
      await page.waitForTimeout(2000);
      await clickRe(page, /Giữ cả hai|Thay thế|Đồng ý/i);
    }
    const bq = await fillBallotInMeeting(page, accounts);
    await clickRe(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(2000);
    await confirm(page);
    phase('02-enrich', { status: bq.ok ? 'OK' : 'WARN', bq, shot: await shot(page, '02') });
    if (!bq.ok) R.blockers.push('BALLOT_FORM');
  } catch (e) {
    phase('02-enrich', { status: 'FAIL', note: String(e.message || e).slice(0, 200), shot: await shot(page, '02-err') });
    R.blockers.push('ENRICH');
  }

  // 3 publish
  try {
    let b = await seed.readBadge(page, TITLE);
    if (b.badge === 'Bản nháp') b = await seed.guiDuyet(page, TITLE);
    await seed.login(page, accounts.quan_ly);
    b = await seed.duyetCongBo(page, TITLE);
    phase('03-publish', { status: b.badge === 'Công bố' ? 'OK' : 'WARN', badge: b.badge, shot: await shot(page, '03') });
  } catch (e) {
    phase('03-publish', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
    R.blockers.push('PUBLISH');
  }

  // 4 participants
  try {
    const acts = await participantFlow(page, accounts);
    phase('04-participants', { status: 'OK', acts });
  } catch (e) {
    phase('04-participants', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
  }

  // 5 start
  try {
    const st = await startAndEnter(page, accounts);
    phase('05-start', { status: st.inRoom ? 'OK' : 'WARN', ...st });
    if (!st.inRoom) R.blockers.push('IN_ROOM');
  } catch (e) {
    phase('05-start', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
    R.blockers.push('START');
  }

  // 6 explore
  try {
    const clicks = await exploreRoom(page);
    phase('06-explore', { status: 'OK', clicks: clicks.filter((c) => c.c) });
  } catch (e) {
    phase('06-explore', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
  }

  // 7 vote
  try {
    const vote = await voteAll(page, accounts);
    let st = 'WARN';
    let note = `khoi=${vote.khoi}; picked=${vote.votes.map((v) => v.alias + ':' + v.picked).join(',')}; %=${JSON.stringify(vote.percents)} DY=${vote.dongYPct} KDY=${vote.khongPct}`;
    if (vote.dongYPct != null && vote.khongPct != null) {
      const sum = vote.dongYPct + vote.khongPct;
      st = sum >= 99 && sum <= 101 ? 'OK' : 'WARN';
      note += ` sum=${sum}`;
    } else if (vote.percents.length) st = 'OK';
    else R.blockers.push('VOTE_PCT');
    phase('07-vote', { status: st, note, vote });
  } catch (e) {
    phase('07-vote', { status: 'FAIL', note: String(e.message || e).slice(0, 250), shot: await shot(page, '07-err') });
    R.blockers.push('VOTE');
  }

  // cleanup optional
  if (process.env.SKIP_CLEANUP === '1') {
    phase('08-cleanup', { status: 'OK', skipped: true, keepTitle: TITLE });
  } else {
    await seed.login(page, accounts.admin_A);
    await seed.gotoMeetings(page);
    let deleted = 0;
    for (let i = 0; i < 8; i++) {
      await seed.clearSearch(page);
      await page.locator('#txt-search').first().fill(PREFIX);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
      const row = page.locator('.e-row').filter({ hasText: PREFIX }).first();
      if ((await row.count()) === 0) break;
      await row.locator('button[title="Xóa"], button[title="Hủy"]').first().click({ force: true }).catch(() => null);
      await confirm(page);
      await page.waitForTimeout(1200);
      deleted++;
    }
    phase('08-cleanup', { status: 'OK', deleted });
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(R, null, 2));
  const md = [
    '# Full lifecycle pass 2',
    `- Phiên giữ trên web: \`${TITLE}\` (SKIP_CLEANUP=${process.env.SKIP_CLEANUP || '0'})`,
    `- URL: ${BASE}`,
    '',
    ...R.phases.map((p) => `- **${p.name}**: ${p.status} — ${(p.note || p.badge || '').toString().slice(0, 180)}`),
    '',
    `Blockers: ${R.blockers.join(', ') || '(không)'}`,
    `Evidence: ${OUT}`,
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  console.log(md.join('\n'));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
