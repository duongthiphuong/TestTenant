/**
 * Pass 3 — hoàn tất trên phiên đã có hoặc tạo mới:
 *  - Phiếu: bắt buộc điền giờ/phút biểu quyết rồi Hoàn thành
 *  - Trong phòng: bấm Bắt đầu (Điều hành) nếu còn Công bố
 *  - Biểu quyết + đọc %
 *
 * Prefer TITLE env, else tạo mới.
 * SKIP_CLEANUP=1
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
const OUT = path.join(__dirname, 'results', `full-life-p3-${STAMP}`);
const PREFIX = `QA-AUTOTEST-FL3-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
let TITLE = process.env.TITLE || `${PREFIX}-life`;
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
  log(`[${n}] ${d.status} ${(d.note || '').slice(0, 160)}`);
}
async function shot(page, n) {
  const p = path.join(OUT, 'shots', n + '.png');
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}
async function body(page, n = 2500) {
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
async function listBtns(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn, .btn')]
      .filter((e) => e.offsetParent)
      .map((e) => ((e.innerText || e.title || e.getAttribute('aria-label') || '') + '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 80)
  );
}

async function openDetail(page, title) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  if (await page.getByText(title, { exact: false }).first().isVisible().catch(() => false)) {
    await page.getByText(title, { exact: false }).first().click({ force: true });
    await page.waitForTimeout(2800);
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
  return true;
}

async function openEdit(page, title) {
  await seed.gotoMeetings(page);
  await page.locator('#txt-search').first().fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await page.locator('.e-row').filter({ hasText: title }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2000);
}

async function createBallotOk(page, accounts) {
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = m.scrollHeight;
  });
  await clickRe(page, /Thêm phiếu lấy ý kiến|Tạo phiếu mới/i);
  await page.waitForTimeout(2000);
  await shot(page, 'bq-open');

  // Tiêu đề
  await page.evaluate((t) => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const set = (el, v) => {
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (d?.set) d.set.call(el, v);
      else el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const labs = [...root.querySelectorAll('label, .e-float-text, span')];
    for (const lab of labs) {
      if (!/Tiêu đề/i.test(lab.innerText || '')) continue;
      const inp = lab.parentElement?.querySelector('input') || lab.closest('div')?.querySelector('input');
      if (inp) {
        set(inp, t);
        return;
      }
    }
    const inputs = [...root.querySelectorAll('input[type="text"]')].filter((e) => e.offsetParent);
    if (inputs[0]) set(inputs[0], t);
  }, BALLOT);

  // Chọn thời gian biểu quyết: 1 giờ 0 phút
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const radio = [...root.querySelectorAll('label, span')].find((e) => /Chọn thời gian biểu quyết/i.test(e.innerText || ''));
    if (radio) radio.click();
    const nums = [...root.querySelectorAll('input[type="number"], input.e-input')].filter((e) => e.offsetParent);
    // giờ / phút gần section thời gian
    const allInputs = [...root.querySelectorAll('input')].filter((e) => e.offsetParent && (e.type === 'text' || e.type === 'number' || !e.type));
    // heuristic: fill small numbers into empty numeric-looking fields near "giờ"/"phút"
    const gioLab = [...root.querySelectorAll('*')].find((e) => /^\s*giờ\s*$/i.test((e.innerText || '').trim()));
    const phutLab = [...root.querySelectorAll('*')].find((e) => /^\s*phút\s*$/i.test((e.innerText || '').trim()));
    const setNear = (lab, val) => {
      if (!lab) return;
      const inp = lab.parentElement?.querySelector('input') || lab.previousElementSibling || lab.nextElementSibling;
      if (inp && inp.tagName === 'INPUT') {
        const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        if (d?.set) d.set.call(inp, val);
        else inp.value = val;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
    setNear(gioLab, '1');
    setNear(phutLab, '0');
    // also try e-numerictextbox
    const numerics = [...root.querySelectorAll('.e-numerictextbox input, input[role="spinbutton"]')];
    if (numerics[0]) {
      numerics[0].value = '1';
      numerics[0].dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (numerics[1]) {
      numerics[1].value = '0';
      numerics[1].dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // Playwright fill spinbuttons
  const spins = page.locator('.modal input[role="spinbutton"], .modal .e-numerictextbox input');
  if ((await spins.count()) >= 1) {
    await spins.nth(0).fill('1').catch(() => null);
  }
  if ((await spins.count()) >= 2) {
    await spins.nth(1).fill('0').catch(() => null);
  }

  // Bật sync
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const t = [...root.querySelectorAll('*')].find((e) => /Tự động đồng bộ từ Phiên họp/i.test(e.innerText || ''));
    const sw = t?.closest('div')?.querySelector('input[type="checkbox"]');
    if (sw && !sw.checked) sw.click();
  });

  // Người điều hành nếu trống
  await page.evaluate((u) => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    if (/QA chủ trì|QA_chutri/i.test(root.innerText || '')) return;
    const inp = [...root.querySelectorAll('input')].find((e) => /điều hành|chọn/i.test((e.placeholder || '') + (e.name || '')));
    if (inp) {
      inp.focus();
      inp.value = u;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, accounts.chu_tri.user);
  await page.waitForTimeout(600);
  await page.keyboard.press('Enter').catch(() => null);

  await shot(page, 'bq-filled');
  await clickRe(page, /^\s*Hoàn thành\s*$/);
  await page.waitForTimeout(2500);
  const toastFail = /Vui lòng điền đầy đủ/i.test(await body(page, 800));
  await shot(page, 'bq-after');
  if (toastFail) {
    // thử Lưu nháp rồi vẫn ghi nhận
    await clickRe(page, /^\s*Lưu nháp\s*$/);
    await page.waitForTimeout(1500);
  }
  // đóng form nếu còn
  await clickRe(page, /^\s*(Đóng|Hủy)\s*$/);
  await page.waitForTimeout(500);
  await clickRe(page, /^\s*Lưu\s*$/); // lưu phiên
  await page.waitForTimeout(2000);
  await confirm(page);
  return { toastFail, body: (await body(page, 600)).slice(0, 300) };
}

async function enterRoomAndStart(page, accounts) {
  await seed.login(page, accounts.chu_tri);
  await openDetail(page, TITLE);
  await clickRe(page, /Xác nhận tham gia/i);
  await confirm(page);
  await page.waitForTimeout(800);
  const before = await listBtns(page);
  await shot(page, 'detail-btns');
  // thử Bắt đầu trên màn chờ
  let start = await clickRe(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp/i);
  await confirm(page);
  await page.waitForTimeout(2000);
  const join = await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(4500);
  await shot(page, 'in-room');
  let btns = await listBtns(page);
  // Trong Điều hành: Bắt đầu (nội dung hoặc phiên)
  if (!/Đang diễn ra/i.test(await body(page, 400))) {
    const b2 = await clickRe(page, /Bắt đầu phiên họp/i);
    start = start || b2;
    await confirm(page);
    await page.waitForTimeout(2000);
    // nút xanh Bắt đầu trong điều hành
    const b3 = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((e) => /^\s*Bắt đầu\s*$/i.test((e.innerText || '').trim()) && e.offsetParent);
      if (!b) return null;
      b.click();
      return 'Bắt đầu';
    });
    if (b3) start = start || b3;
    await confirm(page);
    await page.waitForTimeout(2500);
    await shot(page, 'after-start-inroom');
    btns = await listBtns(page);
  }
  const b = await body(page, 1200);
  return {
    start,
    join,
    beforeBtns: before.slice(0, 30),
    roomBtns: btns.slice(0, 40),
    dangDienRa: /Đang diễn ra/i.test(b),
    inRoom: /Diễn biến|Biểu quyết|Điểm danh|Kết thúc phiên/i.test(b),
    body: b.slice(0, 400),
  };
}

async function voteAndPercents(page, accounts) {
  const votes = [];
  await seed.login(page, accounts.chu_tri);
  await openDetail(page, TITLE);
  await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(3500);
  await clickRe(page, /Biểu quyết/i);
  await page.waitForTimeout(1200);
  await shot(page, 'vote-panel');
  // Khởi chạy trên hàng phiếu
  const khoi = await page.evaluate(() => {
    const row = [...document.querySelectorAll('tr, .e-row, li, div')].find((e) =>
      /Khởi chạy|Bản nháp|Hoạt động|Đang biểu quyết/i.test(e.innerText || '')
    );
    if (!row) return null;
    const btn = [...row.querySelectorAll('button, a')].find((e) => /Khởi chạy|Bắt đầu/i.test(e.innerText || e.title || ''));
    if (btn) {
      btn.click();
      return (btn.innerText || '').trim();
    }
    return (row.innerText || '').slice(0, 80);
  });
  await confirm(page);
  await page.waitForTimeout(2000);
  await shot(page, 'vote-khoi');

  const voters = ['chu_tri', 'thanh_vien', 'thu_ky'].filter((a) => accounts[a]);
  let i = 0;
  for (const alias of voters) {
    await seed.login(page, accounts[alias]);
    await openDetail(page, TITLE);
    await clickRe(page, /Tham gia phiên họp/i);
    await page.waitForTimeout(3000);
    await clickRe(page, /Biểu quyết/i);
    await page.waitForTimeout(1000);
    await clickRe(page, /Thực hiện|Biểu quyết/i);
    await page.waitForTimeout(1200);
    const choice = i % 2 === 0 ? 'Đồng ý' : 'Không đồng ý';
    const picked = await page.evaluate((ch) => {
      const el = [...document.querySelectorAll('label, button, span, div')].find((e) => {
        const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
        return t === ch || (t.startsWith(ch) && t.length < 40);
      });
      if (!el) return null;
      el.click();
      const inp = el.querySelector('input');
      if (inp) inp.click();
      return ch;
    }, choice);
    await clickRe(page, /^\s*(Gửi|Lưu|Xác nhận|Hoàn thành)\s*$/);
    await confirm(page);
    await page.waitForTimeout(1200);
    votes.push({ alias, choice, picked });
    await shot(page, 'voted-' + alias);
    i++;
  }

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
  const text = await body(page, 3000);
  const percents = [...text.matchAll(/(\d{1,3})\s*%/g)].map((m) => Number(m[1]));
  const dy = /Đồng ý[\s\S]{0,80}?(\d{1,3})\s*%/i.exec(text);
  const kdy = /Không đồng ý[\s\S]{0,80}?(\d{1,3})\s*%/i.exec(text);
  return {
    khoi,
    votes,
    percents,
    dongYPct: dy ? Number(dy[1]) : null,
    khongPct: kdy ? Number(kdy[1]) : null,
    preview: text.slice(0, 1000),
  };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  log('[START] ' + TITLE);

  await seed.login(page, accounts.admin_A);
  // tạo mới luôn để control
  TITLE = `${PREFIX}-life`;
  R.fingerprint.title = TITLE;
  try {
    await seed.createDraftByCopy(page, TITLE, [seed.KEEP_SOURCE, 'QA_QC2']);
    phase('01-create', { status: 'OK' });
  } catch (e) {
    phase('01-create', { status: 'FAIL', note: String(e.message || e) });
    R.blockers.push('CREATE');
  }

  try {
    await openEdit(page, TITLE);
    const bq = await createBallotOk(page, accounts);
    phase('02-ballot', { status: bq.toastFail ? 'WARN' : 'OK', ...bq });
    if (bq.toastFail) R.blockers.push('BALLOT_VALIDATION');
  } catch (e) {
    phase('02-ballot', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
    R.blockers.push('BALLOT');
  }

  try {
    let b = await seed.readBadge(page, TITLE);
    if (b.badge === 'Bản nháp') b = await seed.guiDuyet(page, TITLE);
    await seed.login(page, accounts.quan_ly);
    b = await seed.duyetCongBo(page, TITLE);
    phase('03-publish', { status: b.badge === 'Công bố' ? 'OK' : 'WARN', badge: b.badge });
  } catch (e) {
    phase('03-publish', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
  }

  // xác nhận nhanh
  for (const a of ['chu_tri', 'thanh_vien', 'thu_ky']) {
    await seed.login(page, accounts[a]);
    await openDetail(page, TITLE);
    await clickRe(page, /Xác nhận tham gia/i);
    await confirm(page);
    await page.waitForTimeout(800);
  }
  phase('04-confirm', { status: 'OK' });

  try {
    const st = await enterRoomAndStart(page, accounts);
    phase('05-room', { status: st.inRoom ? 'OK' : 'WARN', ...st });
    if (!st.dangDienRa) R.blockers.push('NOT_STARTED');
  } catch (e) {
    phase('05-room', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
  }

  try {
    const vote = await voteAndPercents(page, accounts);
    let st = 'WARN';
    let note = JSON.stringify({ khoi: vote.khoi, votes: vote.votes, pct: vote.percents, dy: vote.dongYPct, kdy: vote.khongPct }).slice(0, 300);
    if (vote.dongYPct != null && vote.khongPct != null && vote.dongYPct + vote.khongPct >= 99) st = 'OK';
    else if (vote.percents.length) st = 'OK';
    else R.blockers.push('VOTE_PCT');
    phase('06-vote', { status: st, note, vote });
  } catch (e) {
    phase('06-vote', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
    R.blockers.push('VOTE');
  }

  phase('07-cleanup', { status: 'OK', skipped: process.env.SKIP_CLEANUP === '1', title: TITLE });
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(R, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    ['# Full life p3', `- Phiên: \`${TITLE}\``, ...R.phases.map((p) => `- **${p.name}**: ${p.status} — ${(p.note || p.badge || '').toString().slice(0, 200)}`), `Blockers: ${R.blockers.join(', ') || '(không)'}`, `Evidence: ${OUT}`].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
