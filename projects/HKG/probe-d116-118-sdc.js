/**
 * D-117/D-118 SDC bổ sung UI khi runner chỉ nr() BLOCKED/NOT-RUN.
 * Không PASS giả. Chỉ chạy ID được argv truyền.
 *
 *   cd TestTenant
 *   node --use-system-ca projects/HKG/probe-d116-118-sdc.js HKG_SDC_105,HKG_SDC_111,HKG_SDC_112
 *
 * Các ID ACCOUNT/DATA thuần (06/10/60/62/82) giữ kết quả từ run-w6-sdc-rest.js.
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);

(async () => {
  const R = W.createRun('probe-d116-118-sdc', { accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const adm = await W.login(browser, 'admin_A');
  const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  }
  const tpl = await W.findTemplate(adm);
  const V = (ok, actual) => ({ status: ok ? 'PASS' : 'FAIL', actual });
  const B = (cause, actual) => ({ status: 'BLOCKED', cause, actual });
  const obs = (actual) => ({ status: 'OBSERVED', actual });

  const run = (id, title, fn) => want(id) && R.run(id, title, 'P3', fn);

  // ── HKG_SDC_105: sao chép + sửa sơ đồ bản sao (ghi nhận nguồn không đổi) ──
  await run('HKG_SDC_105', 'Sửa sơ đồ bản sao → nguồn không đổi', async (c) => {
    // Không dựng đủ phòng+xếp chỗ trong probe mỏng → thử control Sao chép trên phiên có sẵn / seed tối thiểu
    const m = await W.seedMeeting(adm, ids, tpl, { tag: 'SDC_105', tomorrow: { hh: 10 }, durMin: 60 }).catch((e) => null);
    if (!m) return B('DATA', 'Không seed được phiên SDC_105.');
    try {
      await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(2500);
      const search = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (await search.count()) { await search.fill(m.title); await search.press('Enter'); await page.waitForTimeout(2500); }
      const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
      const cp = row.locator('button[aria-label="Sao chép"]');
      if (!(await cp.count())) { await c.ev(page, 'khong-sao-chep'); return B('FEATURE', 'Không thấy nút Sao chép — chưa đo được vế sửa sơ đồ bản sao.'); }
      await cp.click();
      await page.waitForTimeout(2500);
      await c.ev(page, 'form-sao-chep');
      const copyTitle = m.title + ' Bản sao';
      const title = page.locator('[role=dialog] input[id^="title"], .ant-modal input').first();
      if (await title.count()) await title.fill(copyTitle);
      await page.locator('[role=dialog], .ant-modal').last().getByRole('button', { name: /^Lưu$/ }).last().click().catch(() => null);
      const toast = await W.toastPoll(page, 12);
      const q = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${W.RUN_ID}')&$select=Id,Title&$top=100`);
      const copies = ((q.json && q.json.value) || []).filter((x) => (x.Title || x.title) === copyTitle);
      await c.ev(page, 'sau-luu');
      // Probe mỏng: xác nhận Sao chép chạy; so khớp sơ đồ cần runner full (room ảnh) — không PASS
      return obs(`Sao chép toast=«${toast}»; bản sao tạo=${copies.length > 0}. Chưa xếp sơ đồ nguồn/đích trong probe này (cần phòng+ảnh như SDC_104) → không chấm PASS vế «nguồn không đổi».`);
    } finally {
      const q = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${W.RUN_ID}')&$select=Id,Title&$top=100`).catch(() => ({}));
      const extras = ((q.json && q.json.value) || []).filter((x) => /SDC_105|Bản sao/.test(x.Title || x.title || ''));
      const logs = [];
      for (const x of extras) logs.push((await W.cleanupMeeting(adm, x.Id || x.id, x.Title || x.title)).left);
      c.cleanup = `cleanup left=${logs.join(',')}`;
    }
  });

  // ── HKG_SDC_111..116: dò control «Chỉ định phát biểu» trên form/phòng không bắt đầu phiên ──
  const speechIds = ['HKG_SDC_111', 'HKG_SDC_112', 'HKG_SDC_113', 'HKG_SDC_114', 'HKG_SDC_115', 'HKG_SDC_116'];
  if (speechIds.some(want)) {
    const m = await W.seedMeeting(adm, ids, tpl, { tag: 'SDC_SPEECH', tomorrow: { hh: 11 }, durMin: 60 }).catch(() => null);
    let found = false;
    let where = '';
    let shot = null;
    try {
      if (m) {
        await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(2000);
        const search = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
        if (await search.count()) { await search.fill(m.title); await search.press('Enter'); await page.waitForTimeout(2000); }
        const edit = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]');
        if (await edit.count()) {
          await edit.click();
          await page.waitForTimeout(3500);
          const tab = page.locator('.ant-tabs-tab').filter({ hasText: /Sơ đồ|chỗ ngồi/i });
          if (await tab.count()) { await tab.first().click().catch(() => null); await page.waitForTimeout(1000); }
          const t = await W.bodyText(page);
          found = /Chỉ định phát biểu/i.test(t);
          where = 'form phiên';
          shot = 'form';
        }
      }
      // chu_tri vào phòng phiên Công bố ngày mai — thường chưa «Đang diễn ra»
      if (!found) {
        const ct = await W.login(browser, 'chu_tri');
        try {
          await ct.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
          await ct.page.waitForTimeout(2500);
          if (m) {
            const s = ct.page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
            if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await ct.page.waitForTimeout(2000); }
            await ct.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().click().catch(() => null);
            await ct.page.waitForTimeout(1500);
            await W.waitClick(ct.page, /Tham gia phiên họp|Vào phòng|Chi tiết/i).catch(() => null);
            await ct.page.waitForTimeout(4000);
            const t2 = await W.bodyText(ct.page);
            const hasBtn = /Chỉ định phát biểu|Sơ đồ chỗ ngồi/i.test(t2);
            where = (where ? where + ' + ' : '') + 'cửa sổ chu_tri';
            if (/Chỉ định phát biểu/i.test(t2)) found = true;
            const dir = path.join(R.OUT, 'evidence', 'HKG_SDC_111');
            fs.mkdirSync(dir, { recursive: true });
            await ct.page.screenshot({ path: path.join(dir, 'HKG_SDC_111__phong.png'), fullPage: true }).catch(() => null);
            shot = 'phong';
            if (!hasBtn) where += ' (không thấy nút sơ đồ/chỉ định — phiên chưa Đang diễn ra)';
          }
        } finally {
          await ct.ctx.close().catch(() => null);
        }
      }
    } finally {
      if (m) await W.cleanupMeeting(adm, m.id, m.title).catch(() => null);
    }

    const actual = found
      ? `Thấy «Chỉ định phát biểu» tại ${where} (shot=${shot}). Nhóm 111–116 vẫn cần phiên Đang diễn ra + điểm danh (Q-HKG-106: không bấm Bắt đầu phiên) → không chấm PASS các bước chức năng.`
      : `Không thấy «Chỉ định phát biểu» trên UI khảo sát (${where || 'không vào được'}; shot=${shot}). Theo TC/D-19 + Q-HKG-106: Blocked ENV — không bấm Bắt đầu phiên để tránh phiên không dọn được.`;

    for (const id of speechIds) {
      if (!want(id)) continue;
      R.results.push({
        id,
        title: id === 'HKG_SDC_111' ? 'Chỉ định phát biểu — nút theo vai/điểm danh' : 'Chỉ định phát biểu — ' + id,
        priority: 'P3',
        status: 'BLOCKED',
        cause: 'ENV',
        actual,
        evidence: shot === 'phong' ? [`evidence/HKG_SDC_111/HKG_SDC_111__phong.png`] : [],
        cleanup: m ? 'đã dọn phiên SDC_SPEECH' : '',
      });
    }
  }

  // ── HKG_SDC_97 / 99 / 120: dò control trên form (ghi nhận) ──
  for (const [id, title, re, tip] of [
    ['HKG_SDC_97', 'Gỡ thành phần đã xếp — dò control Người hỗ trợ', /Người hỗ trợ|Hỗ trợ/i, 'gỡ thành phần'],
    ['HKG_SDC_99', 'Đồng bộ từ phiên họp — dò nút', /Đồng bộ từ phiên họp/i, 'đồng bộ ND'],
    ['HKG_SDC_120', 'Đổi Địa điểm — dò select phòng', /Địa điểm|Location/i, 'đổi địa điểm'],
  ]) {
    if (!want(id)) continue;
    await R.run(id, title, 'P3', async (c) => {
      const m = await W.seedMeeting(adm, ids, tpl, { tag: id.replace('HKG_', ''), tomorrow: { hh: 12 }, durMin: 45 }).catch(() => null);
      if (!m) return B('DATA', 'Không seed phiên.');
      try {
        await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(2000);
        const search = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
        if (await search.count()) { await search.fill(m.title); await search.press('Enter'); await page.waitForTimeout(2000); }
        const edit = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]');
        if (!(await edit.count())) return B('TOOL', 'Không mở Sửa.');
        await edit.click();
        await page.waitForTimeout(3500);
        // thử tab sơ đồ / nội dung
        for (const tabRe of [/Sơ đồ|chỗ ngồi/i, /Nội dung/i, /Thông tin/i]) {
          const tab = page.locator('.ant-tabs-tab').filter({ hasText: tabRe });
          if (await tab.count()) { await tab.first().click().catch(() => null); await page.waitForTimeout(800); }
        }
        const t = await W.bodyText(page);
        const hit = re.test(t);
        await c.ev(page, 'form');
        return obs(`Dò «${tip}»: khớp text=${hit}; slice=«${t.replace(/\s+/g, ' ').slice(0, 180)}». Chưa có sơ đồ đã lưu + thao tác đầy đủ → không PASS (R-35 ghi hành vi thật khi đủ dữ liệu).`);
      } finally {
        c.cleanup = (await W.cleanupMeeting(adm, m.id, m.title).catch((e) => 'CLEANUP_FAILED ' + e.message));
      }
    });
  }

  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.FP.finished = new Date().toISOString();
  R.write();
  await browser.close();
  console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
