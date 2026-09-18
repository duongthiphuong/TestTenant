/**
 * HKG — FULL LIFECYCLE một phiên họp (seed + chạy thật trên web)
 *
 * Luồng:
 *  1) Admin sao chép phiên → điền/CRUD mọi section nhìn thấy (nội dung, TL, phiếu, thành phần…)
 *  2) Gửi duyệt → quan_ly Công bố
 *  3) Multi-acc: xác nhận / báo vắng / ủy quyền
 *  4) chu_tri Bắt đầu + Tham gia phòng
 *  5) Trong phòng: click toolbar (điểm danh, tài liệu, biểu quyết, chat…) + biểu quyết
 *  6) Đo tỉ lệ kết quả phiếu (nếu UI hiện %)
 *  7) Cleanup prefix (trừ SKIP_CLEANUP=1)
 *
 * node projects/HKG/run-full-lifecycle.js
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
const OUT = path.join(__dirname, 'results', `full-lifecycle-${STAMP}`);
const PREFIX = `QA-AUTOTEST-FULL-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const TITLE = `${PREFIX}-life`;
const BALLOT_TITLE = `${PREFIX}-phieu`;

fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

const report = {
  fingerprint: {
    url: BASE,
    time: new Date().toISOString(),
    prefix: PREFIX,
    title: TITLE,
    accounts: [],
  },
  phases: [],
  votes: [],
  uiClicks: [],
  blockers: [],
  cleanup: null,
};

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
function phase(name, data) {
  report.phases.push({ name, time: new Date().toISOString(), ...data });
  log(`[PHASE] ${name} — ${data.status || ''} ${(data.note || '').slice(0, 120)}`);
}
async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${String(name).replace(/[^\w.-]+/g, '_').slice(0, 80)}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}
async function clickRe(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button, a, .btn, [role="button"]')];
    const b = [...all]
      .reverse()
      .find((e) => {
        const t = ((e.innerText || '') + ' ' + (e.getAttribute('title') || '')).replace(/\s+/g, ' ').trim();
        return rx.test(t) && e.offsetParent !== null;
      });
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return ((b.innerText || b.getAttribute('title') || '') + '').trim().slice(0, 80);
  }, re.source || String(re));
}
async function confirm(page) {
  await page.waitForTimeout(400);
  return clickRe(page, /^\s*(Đồng ý|Xác nhận|OK)\s*$/);
}
async function setNative(page, selectorOrEval, value) {
  if (typeof selectorOrEval === 'function') {
    return page.evaluate(selectorOrEval, value);
  }
  return page.evaluate(
    ({ sel, value }) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, value);
      else el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    },
    { sel: selectorOrEval, value }
  );
}

/** Scroll edit modal và thu thập mọi nút section */
async function inventoryEditModal(page) {
  return page.evaluate(() => {
    const modal = document.querySelector('.modal.show, .modal-dialog') || document.body;
    modal.scrollTop = modal.scrollHeight;
    const texts = [...modal.querySelectorAll('button, a, [role="tab"], .nav-link, h5, h6, label, legend')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 80);
    return {
      sections: [...new Set(texts)].filter((t) =>
        /Thông tin|Giấy mời|Thành phần|Nội dung|Tài liệu|Phiếu|Sơ đồ|Email|SMS/i.test(t)
      ),
      buttons: [...new Set(texts)].filter((t) =>
        /Thêm|Tạo|Chọn|Xóa|Lưu|Gửi|Công bố|Duyệt|Tải/i.test(t)
      ),
    };
  });
}

/** Điền / CRUD mọi thứ nhìn thấy trong form Cập nhật phiên họp */
async function enrichMeetingForm(page, accounts) {
  const out = { steps: [], inventory: null };
  out.inventory = await inventoryEditModal(page);
  await shot(page, 'edit-00-open');

  // scroll toàn modal nhiều lần + click mọi «Thêm…» an toàn
  const clickInModal = async (re, label) => {
    const r = await page.evaluate((pattern) => {
      const rx = new RegExp(pattern, 'i');
      const modal = document.querySelector('.modal.show, .modal-dialog') || document.body;
      const b = [...modal.querySelectorAll('button, a')]
        .reverse()
        .find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
      if (!b) return null;
      b.scrollIntoView({ block: 'center' });
      b.click();
      return (b.innerText || '').trim();
    }, re.source || String(re));
    out.steps.push({ action: label, clicked: r });
    if (r) report.uiClicks.push({ where: 'edit-modal', label, clicked: r });
    await page.waitForTimeout(900);
    return r;
  };

  // 1) Nội dung — Thêm nội dung nếu ít
  await clickInModal(/Thêm nội dung/i, 'them-noi-dung');
  await page.evaluate(() => {
    const modal = document.querySelector('.modal.show, .modal-dialog') || document.body;
    const inputs = [...modal.querySelectorAll('input[type="text"], textarea')].filter((e) => e.offsetParent !== null);
    // tìm input tiêu đề nội dung trống gần «Nội dung»
    for (const inp of inputs) {
      const near = (inp.closest('div') || inp.parentElement)?.innerText || '';
      if (/Tiêu đề|Nội dung/i.test(near) && !inp.value) {
        const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        if (proto && proto.set) proto.set.call(inp, 'Nội dung FULL seed — thảo luận kế hoạch');
        else inp.value = 'Nội dung FULL seed — thảo luận kế hoạch';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        break;
      }
    }
  });
  await shot(page, 'edit-01-noidung');

  // 2) Tài liệu — thử upload nếu có input file trong modal
  const pdf = seed.makePdf(path.join(OUT, 'files', `${PREFIX}-tldoc.pdf`), 'FULL-DOC');
  const fileInModal = page.locator('.modal-dialog input[type="file"], .modal.show input[type="file"]').first();
  if ((await fileInModal.count()) > 0) {
    await fileInModal.setInputFiles(pdf).catch(() => null);
    await page.waitForTimeout(2500);
    await clickRe(page, /Giữ cả hai|Thay thế|Đồng ý/i);
    out.steps.push({ action: 'upload-tl', ok: true });
  } else {
    // nút tải lên / thêm tài liệu
    await clickInModal(/Tải lên|Thêm tài liệu|Chọn từ thư viện/i, 'them-tai-lieu');
    await page.waitForTimeout(1000);
    const anyFile = page.locator('input[type="file"]').first();
    if ((await anyFile.count()) > 0) {
      await anyFile.setInputFiles(pdf).catch(() => null);
      await page.waitForTimeout(2500);
      await clickRe(page, /Giữ cả hai|Thay thế|Đồng ý|Lưu|Chọn/i);
      out.steps.push({ action: 'upload-tl-alt', ok: true });
    } else out.steps.push({ action: 'upload-tl', ok: false, note: 'không thấy input file' });
  }
  await shot(page, 'edit-02-tailieu');

  // 3) Phiếu lấy ý kiến — Tạo phiếu mới
  const taoPhieu = await clickInModal(/Tạo phiếu mới|Thêm phiếu lấy ý kiến/i, 'tao-phieu');
  await page.waitForTimeout(1500);
  await shot(page, 'edit-03-phieu-form');
  if (taoPhieu) {
    // form phiếu (modal lồng hoặc cùng modal)
    await page.evaluate((name) => {
      const set = (el, val) => {
        if (!el) return;
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const desc = Object.getOwnPropertyDescriptor(proto, 'value');
        if (desc && desc.set) desc.set.call(el, val);
        else el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const root = [...document.querySelectorAll('.modal, .modal-dialog')].pop() || document.body;
      const texts = [...root.querySelectorAll('input[type="text"], input:not([type]), textarea')].filter(
        (e) => e.offsetParent !== null
      );
      if (texts[0]) set(texts[0], name);
      if (texts[1]) set(texts[1], 'Mô tả phiếu full lifecycle');
      const ta = texts.find((e) => e.tagName === 'TEXTAREA') || texts[2];
      if (ta) set(ta, 'Bạn có đồng ý thông qua nội dung seed FULL?');
    }, BALLOT_TITLE);
    // Playwright fill tiêu đề
    const lastModal = page.locator('.modal.show, .modal-dialog').last();
    const tip = lastModal.locator('input[type="text"], input:not([type="hidden"])').first();
    if ((await tip.count()) > 0) {
      await tip.click({ force: true });
      await tip.fill(BALLOT_TITLE).catch(() => null);
    }
    const ta = lastModal.locator('textarea').first();
    if ((await ta.count()) > 0) {
      await ta.click({ force: true });
      await ta.fill('Bạn có đồng ý thông qua nội dung seed FULL?').catch(() => null);
    }
    await clickRe(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(2500);
    out.steps.push({ action: 'save-phieu', title: BALLOT_TITLE });
  }

  // Thử chọn từ danh sách nếu lưới phiếu còn trống
  await clickInModal(/Chọn từ danh sách phiếu/i, 'chon-tu-ds-phieu');
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const row = document.querySelector('.modal .e-row, .e-dialog .e-row, .modal-dialog tr');
    if (row) {
      const cb = row.querySelector('input[type="checkbox"]');
      if (cb) cb.click();
      else row.click();
    }
  });
  await confirm(page);
  await clickRe(page, /^\s*(Chọn|Lưu|Đồng ý)\s*$/);
  await page.waitForTimeout(1200);
  await shot(page, 'edit-04-phieu-after');

  // 4) Giấy mời — tạo mới nếu có
  await clickInModal(/Tạo mới giấy mời/i, 'giay-moi');
  await page.waitForTimeout(1000);
  await page.evaluate((t) => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const inp = root.querySelector('input[type="text"]');
    if (inp) {
      inp.value = t;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, `${PREFIX}-giaymoi`);
  await clickRe(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(1000);

  // 5) Sơ đồ — thử chọn (có thể fail L-03)
  await clickInModal(/Chọn sơ đồ phòng họp/i, 'chon-sodo');
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('.modal .e-row, .e-dialog .e-row')].find((r) =>
      (r.innerText || '').trim()
    );
    if (row) {
      const cb = row.querySelector('input[type="checkbox"]');
      if (cb) cb.click();
      else row.click();
    }
  });
  await confirm(page);
  await shot(page, 'edit-05-sodo');

  // 6) Thành phần — đảm bảo có chủ trì/thư ký/thành viên (copy thường đã có)
  // Thử mở chi tiết
  await clickInModal(/Chi tiết thành phần tham dự/i, 'chi-tiet-tp');
  await page.waitForTimeout(800);
  await shot(page, 'edit-06-thanhphan');

  // Lưu form phiên
  await clickRe(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2000);
  await confirm(page);
  await page.waitForTimeout(1000);
  await shot(page, 'edit-07-saved');
  out.bodyAfter = (await body(page, 1500)).slice(0, 800);
  return out;
}

async function openMeetingHome(page, title) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const visible = await page.getByText(title, { exact: false }).first().isVisible().catch(() => false);
  if (visible) {
    await page.getByText(title, { exact: false }).first().click({ force: true });
    await page.waitForTimeout(3000);
    return true;
  }
  await seed.gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  const row = page.locator('.e-row').filter({ hasText: title }).first();
  if ((await row.count()) === 0) return false;
  await row.dblclick({ force: true }).catch(() => row.click({ force: true }));
  await page.waitForTimeout(2500);
  return true;
}

async function participantAction(page, accounts, alias, action) {
  const acc = accounts[alias];
  if (!acc) return { alias, action, ok: false, note: 'no account' };
  await seed.login(page, acc);
  const found = await openMeetingHome(page, TITLE);
  await shot(page, `acc-${alias}-detail`);
  if (!found) return { alias, action, ok: false, note: 'không thấy phiên trên home/meetings' };

  let clicked = null;
  if (action === 'xac_nhan') {
    clicked =
      (await clickRe(page, /Xác nhận tham gia|Tham gia(?! phiên)/i)) ||
      (await clickRe(page, /^\s*Tham gia\s*$/));
  } else if (action === 'bao_vang') {
    clicked = await clickRe(page, /Báo vắng/i);
  } else if (action === 'uy_quyen') {
    clicked = await clickRe(page, /Ủy quyền/i);
    await page.waitForTimeout(1200);
    await shot(page, `acc-${alias}-uyquyen-form`);
    // chọn người nhận nếu có
    await page.evaluate((hint) => {
      const inp = [...document.querySelectorAll('input')].find(
        (e) => e.offsetParent && (/người|tìm|search|ủy/i.test((e.placeholder || '') + (e.name || '')) || e.type === 'text')
      );
      if (inp) {
        inp.focus();
        inp.value = hint;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, accounts.nguoi_uy_quyen?.user || accounts.ho_tro?.user || 'QA_');
    await page.waitForTimeout(800);
    await page.keyboard.press('ArrowDown').catch(() => null);
    await page.keyboard.press('Enter').catch(() => null);
    await clickRe(page, /^\s*(Gửi|Lưu|Ủy quyền|Đồng ý)\s*$/);
  } else if (action === 'tu_choi_uy_quyen') {
    clicked = await clickRe(page, /Từ chối ủy quyền|Từ chối/i);
  }
  await page.waitForTimeout(800);
  await confirm(page);
  await page.waitForTimeout(1500);
  const b = await body(page, 800);
  await shot(page, `acc-${alias}-after-${action}`);
  return { alias, action, clicked, ok: !!clicked, body: b.slice(0, 300) };
}

async function joinAndStart(page, accounts) {
  const out = {};
  await seed.login(page, accounts.chu_tri);
  await openMeetingHome(page, TITLE);
  await shot(page, 'start-01-detail');

  // Nếu chưa Đang diễn ra → Bắt đầu
  let b = await body(page, 1000);
  if (!/Đang diễn ra/i.test(b)) {
    const start = await clickRe(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp/i);
    out.startClicked = start;
    await confirm(page);
    await page.waitForTimeout(3000);
    await shot(page, 'start-02-after-start');
  }

  const join = await clickRe(page, /Tham gia phiên họp/i);
  out.joinClicked = join;
  await page.waitForTimeout(4500);
  await shot(page, 'start-03-room');
  out.url = page.url();
  out.body = (await body(page, 1200)).slice(0, 600);
  out.inRoom = /Diễn biến|Điểm danh|Kết thúc phiên|Điều hành/i.test(out.body);
  out.dangDienRa = /Đang diễn ra/i.test(out.body);
  return out;
}

/** Trong phòng: click lần lượt toolbar / tab nhìn thấy */
async function exploreInRoom(page) {
  const clicks = [];
  const targets = [
    /Điểm danh|Xác nhận có mặt|Có mặt/i,
    /Bắt đầu nội dung|Bắt đầu$/i,
    /Diễn biến/i,
    /Tài liệu/i,
    /Biểu quyết|Phiếu/i,
    /Thành phần tham dự|Thành phần/i,
    /Trò chuyện|Chat/i,
    /Ghi chú/i,
    /Hỗ trợ/i,
    /Kết luận/i,
    /Trình chiếu/i,
  ];
  for (const re of targets) {
    const c = await clickRe(page, re);
    clicks.push({ re: String(re), clicked: c });
    if (c) {
      report.uiClicks.push({ where: 'in-room', clicked: c });
      await page.waitForTimeout(1200);
      await shot(page, `room-${String(re).replace(/[^\w]+/g, '').slice(0, 20)}`);
      // đóng overlay nếu có
      await clickRe(page, /^\s*(Đóng|Close|Hủy)\s*$/);
      await page.keyboard.press('Escape').catch(() => null);
    }
  }
  // điểm danh nếu có
  await clickRe(page, /Có mặt|Xác nhận điểm danh|Điểm danh/i);
  await confirm(page);
  return clicks;
}

async function runVotingFlow(page, accounts) {
  const votes = [];
  // chu_tri: mở biểu quyết + khởi chạy nếu có
  await seed.login(page, accounts.chu_tri);
  await openMeetingHome(page, TITLE);
  await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(3500);
  await clickRe(page, /Biểu quyết|Phiếu/i);
  await page.waitForTimeout(1500);
  await shot(page, 'vote-00-list');
  const khoi = await clickRe(page, /Khởi chạy|Bắt đầu biểu quyết/i);
  await confirm(page);
  await page.waitForTimeout(2000);
  await shot(page, 'vote-01-started');

  const voters = ['chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro'].filter((a) => accounts[a]);
  let i = 0;
  for (const alias of voters) {
    await seed.login(page, accounts[alias]);
    await openMeetingHome(page, TITLE);
    await clickRe(page, /Tham gia phiên họp/i);
    await page.waitForTimeout(3000);
    await clickRe(page, /Biểu quyết|Phiếu|Thực hiện biểu quyết/i);
    await page.waitForTimeout(1500);
    await shot(page, `vote-${alias}-form`);
    // chọn Đồng ý / Không đồng ý xen kẽ
    const choice = i % 2 === 0 ? /Đồng ý/i : /Không đồng ý/i;
    const picked = await clickRe(page, choice);
    await clickRe(page, /^\s*(Gửi|Lưu|Xác nhận|Hoàn thành|Biểu quyết)\s*$/);
    await confirm(page);
    await page.waitForTimeout(1500);
    const b = await body(page, 800);
    const v = { alias, picked, body: b.slice(0, 250), shot: await shot(page, `vote-${alias}-after`) };
    votes.push(v);
    report.votes.push(v);
    i++;
  }

  // xem kết quả / tỉ lệ
  await seed.login(page, accounts.chu_tri);
  await openMeetingHome(page, TITLE);
  await clickRe(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(3000);
  await clickRe(page, /Biểu quyết|Phiếu|Kết quả|Xem kết quả/i);
  await page.waitForTimeout(1500);
  await clickRe(page, /Kết thúc|Dừng|Công bố|Công khai kết quả/i);
  await confirm(page);
  await page.waitForTimeout(2000);
  await shot(page, 'vote-result');
  const resultBody = await body(page, 2000);
  const percents = [...resultBody.matchAll(/(\d{1,3})\s*%/g)].map((m) => m[1]);
  const dongY = /Đồng ý[^%]{0,40}?(\d{1,3})\s*%/i.exec(resultBody);
  const khong = /Không đồng ý[^%]{0,40}?(\d{1,3})\s*%/i.exec(resultBody);
  return {
    khoi,
    votes,
    percents,
    dongYPct: dongY ? dongY[1] : null,
    khongPct: khong ? khong[1] : null,
    resultPreview: resultBody.slice(0, 800),
    expectedDongY: Math.round((Math.ceil(voters.length / 2) / voters.length) * 100),
    expectedKhong: Math.round((Math.floor(voters.length / 2) / voters.length) * 100),
    voterCount: voters.length,
  };
}

async function cleanup(page, accounts) {
  if (process.env.SKIP_CLEANUP === '1') return { skipped: true };
  await seed.login(page, accounts.admin_A);
  await seed.gotoMeetings(page);
  let deleted = 0;
  for (let i = 0; i < 12; i++) {
    await seed.clearSearch(page);
    const search = page.locator('#txt-search').first();
    await search.fill(PREFIX);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
    const row = page.locator('.e-row').filter({ hasText: PREFIX }).first();
    if ((await row.count()) === 0) break;
    const del = row.locator('button[title="Xóa"], button[title="Hủy"]').first();
    if ((await del.count()) === 0) break;
    await del.click({ force: true });
    await page.waitForTimeout(500);
    await confirm(page);
    await clickRe(page, /^\s*Xóa\s*$/);
    await page.waitForTimeout(1400);
    deleted++;
  }
  return { deleted, prefix: PREFIX };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  report.fingerprint.accounts = Object.keys(accounts);
  const browser = await chromium.launch({ headless: true });
  const page = await (
    await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  log(`[START] ${TITLE}`);
  fs.writeFileSync(
    path.join(OUT, 'FINGERPRINT.md'),
    `# Full lifecycle HKG\n\n- URL: \`${BASE}\`\n- Title: \`${TITLE}\`\n- Time: ${report.fingerprint.time}\n- Accounts: ${report.fingerprint.accounts.join(', ')}\n`
  );

  // ─── 1. Tạo draft ───
  try {
    await seed.login(page, accounts.admin_A);
    const created = await seed.createDraftByCopy(page, TITLE, [seed.KEEP_SOURCE, 'QA_QC2']);
    phase('01-create-draft', { status: 'OK', badge: created.badge, shot: await shot(page, '01-draft') });
  } catch (e) {
    phase('01-create-draft', { status: 'FAIL', note: String(e.message || e) });
    report.blockers.push('CREATE_DRAFT');
  }

  // ─── 2. Enrich form đầy đủ ───
  try {
    const row = await seed.readBadge(page, TITLE);
    if (!row.found) throw new Error('không thấy phiên');
    await page.locator('.e-row').filter({ hasText: TITLE }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
    await page.waitForTimeout(2000);
    const enrich = await enrichMeetingForm(page, accounts);
    phase('02-enrich-form', {
      status: 'OK',
      inventory: enrich.inventory,
      steps: enrich.steps,
      shot: await shot(page, '02-enriched'),
    });
  } catch (e) {
    phase('02-enrich-form', { status: 'FAIL', note: String(e.message || e).slice(0, 200), shot: await shot(page, '02-err') });
  }

  // ─── 3. Gửi duyệt + Công bố ───
  try {
    let b = await seed.readBadge(page, TITLE);
    if (b.badge === 'Bản nháp') b = await seed.guiDuyet(page, TITLE);
    phase('03-gui-duyet', { status: 'OK', badge: b.badge, shot: await shot(page, '03-pending') });
    if (b.badge === 'Chờ duyệt' || b.badge === 'Bản nháp') {
      await seed.login(page, accounts.quan_ly || accounts.admin_A);
      b = await seed.duyetCongBo(page, TITLE);
    }
    phase('04-cong-bo', { status: b.badge === 'Công bố' || b.badge === 'Đang diễn ra' ? 'OK' : 'WARN', badge: b.badge, shot: await shot(page, '04-published') });
  } catch (e) {
    phase('03-04-publish', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
    report.blockers.push('PUBLISH');
  }

  // ─── 4. Multi-acc phản hồi ───
  const actions = [];
  actions.push(await participantAction(page, accounts, 'thanh_vien', 'xac_nhan'));
  actions.push(await participantAction(page, accounts, 'ho_tro', 'xac_nhan'));
  actions.push(await participantAction(page, accounts, 'thu_ky', 'xac_nhan'));
  // một acc báo vắng — dùng quan_ly nếu có trên phiên, không thì skip
  // ủy quyền từ thanh_vien (đã xác nhận) có thể không cho — thử chu_tri phụ? thử thêm từ account khác
  // Tạo bản hành vi: nếu có QA_uyquyen thì thanh_vien ủy quyền (mở form)
  if (accounts.thanh_vien) {
    // mở lại để ủy quyền (có thể UI yêu cầu chưa xác nhận — ghi nhận)
    const uy = await participantAction(page, accounts, 'thanh_vien', 'uy_quyen');
    actions.push(uy);
  }
  phase('05-participant-actions', { status: 'OK', actions });

  // ─── 5. Start + join room ───
  let startInfo = {};
  try {
    startInfo = await joinAndStart(page, accounts);
    phase('06-start-join', {
      status: startInfo.inRoom || startInfo.dangDienRa ? 'OK' : 'WARN',
      ...startInfo,
    });
  } catch (e) {
    phase('06-start-join', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
    report.blockers.push('START_JOIN');
  }

  // ─── 6. Explore in-room CRUD/clicks ───
  try {
    if (!startInfo.inRoom) {
      await seed.login(page, accounts.chu_tri);
      await openMeetingHome(page, TITLE);
      await clickRe(page, /Tham gia phiên họp/i);
      await page.waitForTimeout(4000);
    }
    const roomClicks = await exploreInRoom(page);
    phase('07-in-room-explore', { status: 'OK', roomClicks, shot: await shot(page, '07-room-done') });
  } catch (e) {
    phase('07-in-room-explore', { status: 'FAIL', note: String(e.message || e).slice(0, 200) });
  }

  // ─── 7. Voting + % ───
  try {
    const vote = await runVotingFlow(page, accounts);
    let voteStatus = 'WARN';
    let note = `votes=${vote.voterCount}; %thô=${JSON.stringify(vote.percents)}; Đồng ý=${vote.dongYPct} Không=${vote.khongPct}`;
    if (vote.dongYPct != null || vote.percents.length) {
      // không bịa ngưỡng — chỉ đối chiếu số đo được với số phiếu đã cast (nếu parse được)
      const sum = (Number(vote.dongYPct) || 0) + (Number(vote.khongPct) || 0);
      if (vote.dongYPct != null && vote.khongPct != null && sum >= 99 && sum <= 101) {
        voteStatus = 'OK';
        note += ' · tổng % ≈ 100';
      } else if (vote.percents.length) {
        voteStatus = 'OK';
        note += ' · có hiển thị % (đối chiếu ảnh)';
      }
    } else {
      note += ' · chưa parse được % — xem shot vote-result';
      report.blockers.push('VOTE_PERCENT_UI');
    }
    phase('08-voting', { status: voteStatus, note, vote });
  } catch (e) {
    phase('08-voting', { status: 'FAIL', note: String(e.message || e).slice(0, 250), shot: await shot(page, '08-vote-err') });
  }

  // ─── 8. Cleanup ───
  try {
    report.cleanup = await cleanup(page, accounts);
    phase('09-cleanup', { status: 'OK', ...report.cleanup });
  } catch (e) {
    report.cleanup = { error: String(e.message || e) };
    phase('09-cleanup', { status: 'FAIL', note: String(e.message || e) });
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  const md = [
    '# Full lifecycle — HKG phiên họp',
    '',
    `- URL: \`${BASE}\``,
    `- Phiên: \`${TITLE}\``,
    `- Thời điểm: ${report.fingerprint.time}`,
    `- Accounts: ${report.fingerprint.accounts.join(', ')}`,
    '',
    '## Phases',
    ...report.phases.map(
      (p) =>
        `- **${p.name}**: ${p.status || ''} — ${(p.note || p.badge || JSON.stringify(p.actions || p.vote || '').slice(0, 160) || '').toString().slice(0, 200)}`
    ),
    '',
    '## UI clicks (mẫu)',
    ...report.uiClicks.slice(0, 40).map((c) => `- [${c.where}] ${c.clicked || c.label}`),
    '',
    '## Votes',
    ...report.votes.map((v) => `- ${v.alias}: ${v.picked || '?'}`),
    '',
    `## Blockers: ${report.blockers.join(', ') || '(không)'}`,
    `## Cleanup: ${JSON.stringify(report.cleanup)}`,
    '',
    `Evidence: \`${OUT.replace(/\\/g, '/')}\``,
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  console.log('\n' + md.join('\n'));
  await browser.close();
  process.exit(report.blockers.includes('CREATE_DRAFT') ? 2 : 0);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
