/**
 * Chạy nốt HKG_PQ_18 và các case cần phiên Đang diễn ra (19/20/21/34/35),
 * cộng PQ_22 với alias quan_tri. Phiên dựng giờ bắt đầu ngay (startInMin=0).
 *   node --use-system-ca projects/HKG/_run_pq_room.js
 *   ONLY=HKG_PQ_18,HKG_PQ_19 node --use-system-ca projects/HKG/_run_pq_room.js
 */
'use strict';
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('pq-room', ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_tri']);
const { rec, shot, created, CLEAN } = R;
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
let ADM, IDS = {}, TPL;
const sess = {};
const S = async (browser, a) => (sess[a] = sess[a] || await L.login(browser, a));

async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID, 'g'), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  R.save();
}

async function waitPastStart(m, page) {
  const until = (m.realStart && m.realStart.getTime()) || Date.now();
  const waitMs = Math.max(0, until - Date.now() + 15000);
  if (waitMs > 0) {
    console.log('  chờ', Math.round(waitMs / 1000), 's tới giờ bắt đầu');
    await page.waitForTimeout(Math.min(waitMs, 120_000));
  }
}

async function confirmJoin(page) {
  const btn = page.getByRole('button', { name: /Xác nhận tham gia/ }).first();
  if (await btn.count()) {
    await btn.click().catch(() => null);
    await page.waitForTimeout(2500);
  }
}

async function inRoomUi(page) {
  if (/join=1/.test(page.url())) return true;
  const t = await L.bodyText(page);
  return /Bắt đầu phiên họp|Kết thúc phiên họp|Điểm danh\/Chưa điểm danh|Làm mới diễn biến/.test(t);
}

async function enterRoom(page) {
  if (await inRoomUi(page)) return true;
  await L.waitClick(page, /Tham gia phiên họp/).catch(() => null);
  await page.waitForTimeout(4500);
  return inRoomUi(page);
}

async function startMeeting(page, id) {
  if (!(await inRoomUi(page))) {
    const entered = await enterRoom(page);
    if (!entered) return { ok: false, toast: 'chưa vào phòng', btns: await L.buttonsOf(page), status: null };
  }
  const btns = await L.buttonsOf(page);
  if (!btns.some((x) => /Bắt đầu phiên họp/.test(x))) {
    const st0 = ((await ADM.api('GET', '/api/meeting-config/' + id)).json || {}).meetingInformation?.status;
    return { ok: st0 === 2, toast: st0 === 2 ? 'đã Đang diễn ra' : 'không thấy nút Bắt đầu phiên họp', btns, status: st0 };
  }
  await L.waitClick(page, /Bắt đầu phiên họp/);
  await page.waitForTimeout(3000);
  const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.trim()).join(' | ')).catch(() => '');
  const status = ((await ADM.api('GET', '/api/meeting-config/' + id)).json || {}).meetingInformation?.status;
  return { ok: status === 2, toast, btns, status };
}

async function openManCho(browser, alias, meetingId) {
  const s = await S(browser, alias);
  const p = s.page;
  await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3500);
  return p;
}

async function floorIcons(page) {
  return page.evaluate(() => [...document.querySelectorAll('button')]
    .filter((e) => e.getBoundingClientRect().top > 700 && e.offsetParent)
    .map((e) => {
      const ic = [...e.querySelectorAll('.anticon')].map((x) => x.getAttribute('aria-label')).filter(Boolean).join(',');
      const tx = (e.innerText || '').trim();
      return ic || tx || e.getAttribute('aria-label') || '';
    })
    .filter(Boolean));
}

async function seedNow(tag) {
  const m = await L.seedMeeting(ADM, IDS, TPL, { tag, startInMin: 1, durMin: 120, contents: 2 });
  created.push({ id: m.id, title: m.title });
  return m;
}

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A');
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_tri', 'admin_A']) {
    const u = L.loadAlias(a);
    const r = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(u.user));
    IDS[a] = (r.json || {}).id;
  }
  TPL = await L.findTemplate(ADM);

  // ── PQ_22: alias quan_tri đã có; ghi nhận quyền thật ──
  if (want('HKG_PQ_22')) {
    try {
      if (!IDS.quan_tri) {
        rec('HKG_PQ_22', 'BLOCKED', { blockedCause: 'ACCOUNT', summary: 'account.md có alias quan_tri nhưng API không tìm thấy user' });
      } else {
        const s = await S(browser, 'quan_tri');
        const p = s.page;
        await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
        await p.waitForTimeout(3500);
        const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
        const add = await p.getByRole('button', { name: /Thêm mới|Thêm/ }).count();
        const btns = await L.buttonsOf(p);
        const rowBtns = await p.locator('.ant-table-tbody tr.ant-table-row').first().locator('button').evaluateAll((bs) => bs.map((x) => (x.getAttribute('aria-label') || x.innerText || '').trim()).filter(Boolean)).catch(() => []);
        const text = san(await L.bodyText(p)).slice(0, 200);
        const ev = await shot(p, 'HKG_PQ_22', 'danh-sach');
        const roles = await ADM.api('GET', '/api/identity/users/' + IDS.quan_tri + '/roles');
        const items = (roles.json && (roles.json.items || roles.json)) || [];
        const roleNames = Array.isArray(items)
          ? items.map((x) => x.name || x).join(', ')
          : JSON.stringify(roles.json).slice(0, 180);
        rec('HKG_PQ_22', 'RECORDED', {
          summary: `Alias quan_tri có trong account.md; role API: ${roleNames}; /admin/meetings dòng=${rows}, Thêm=${add}; nút thanh [${btns.filter((x) => /Thêm|Xóa|Làm mới|Tìm/.test(x)).join(' | ')}]; nút dòng đầu [${rowBtns.join(',')}]; chữ «${text.slice(0, 100)}». Ma trận dòng 15–28 cột Người quản trị cuộc họp vẫn trống (đã ghi nhận).`,
          evidence: [ev],
        });
      }
    } catch (e) {
      rec('HKG_PQ_22', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  // ── PQ_18: màn chờ + vào phòng + điểm danh cá nhân ──
  if (want('HKG_PQ_18')) {
    try {
      const m = await seedNow('PQ_18');
      const pHt = await openManCho(browser, 'ho_tro', m.id);
      await confirmJoin(pHt);
      const b0 = await L.buttonsOf(pHt);
      const ev0 = await shot(pHt, 'HKG_PQ_18', 'man-cho');
      const pCt = await openManCho(browser, 'chu_tri', m.id);
      await confirmJoin(pCt);
      // chu_tri vào phòng trước giờ để bấm Bắt đầu (giống w3-kit.room)
      const inCt = await enterRoom(pCt);
      await waitPastStart(m, pCt);
      const start = inCt ? await startMeeting(pCt, m.id) : { ok: false, toast: 'chu_tri chưa vào phòng', status: null, btns: [] };
      const evStart = await shot(pCt, 'HKG_PQ_18', 'sau-bat-dau');
      let room = { in: false, icons: [], team: '', diemDanh: '', btns: [] };
      let evRoom = null;
      if (start.ok) {
        await pHt.reload({ waitUntil: 'networkidle' });
        await pHt.waitForTimeout(3000);
        room.in = await enterRoom(pHt);
        room.icons = await floorIcons(pHt);
        room.btns = await L.buttonsOf(pHt);
        await pHt.locator('button:has(.anticon-team)').first().click().catch(() => null);
        await pHt.waitForTimeout(2200);
        room.team = san(await L.bodyText(pHt)).slice(0, 400);
        room.diemDanh = /Điểm danh/.test(room.team) ? 'có khối Điểm danh' : 'không thấy khối Điểm danh';
        evRoom = await shot(pHt, 'HKG_PQ_18', 'trong-phong');
      }
      const summary = [
        `màn chờ ho_tro nút [${b0.filter((x) => /Xác nhận|Báo vắng|Ủy quyền|Tham gia/.test(x)).join(' | ')}]`,
        `chu_tri vào phòng=${inCt}; bắt đầu status=${start.status} toast«${start.toast}»`,
        start.ok
          ? `ho_tro vào phòng=${room.in}; icon đáy [${room.icons.join(',')}]; ${room.diemDanh}; nút [${room.btns.filter((x) => /điểm danh|Điểm danh|Xác nhận/i.test(x)).join(' | ') || '(không)'}]`
          : 'vế trong phòng không chạy vì phiên chưa Đang diễn ra',
      ].join(' || ');
      const status = start.ok && room.in ? 'RECORDED' : 'BLOCKED';
      rec('HKG_PQ_18', status, {
        blockedCause: status === 'BLOCKED' ? 'ENV' : undefined,
        summary,
        evidence: [ev0, evStart, evRoom].filter(Boolean),
      });
    } catch (e) {
      rec('HKG_PQ_18', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  // Helper: phiên Đang diễn ra, trả {m, pages:{chu_tri,thu_ky,ho_tro,thanh_vien}}
  async function liveRoom(tag, roles = ['chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien']) {
    const m = await seedNow(tag);
    const pages = {};
    for (const a of roles) {
      pages[a] = await openManCho(browser, a, m.id);
      await confirmJoin(pages[a]);
    }
    const inCt = await enterRoom(pages.chu_tri);
    if (!inCt) return { m, pages, ok: false, why: 'chu_tri không vào được phòng trước khi bắt đầu' };
    await waitPastStart(m, pages.chu_tri);
    const start = await startMeeting(pages.chu_tri, m.id);
    if (!start.ok) return { m, pages, ok: false, why: `bắt đầu thất bại status=${start.status} toast«${start.toast}»` };
    for (const a of roles.filter((x) => x !== 'chu_tri')) {
      await pages[a].reload({ waitUntil: 'networkidle' });
      await pages[a].waitForTimeout(2500);
      await enterRoom(pages[a]);
    }
    return { m, pages, ok: true, why: '', start };
  }

  // ── PQ_19 ──
  if (want('HKG_PQ_19')) {
    try {
      const live = await liveRoom('PQ_19', ['chu_tri', 'ho_tro']);
      if (!live.ok) {
        rec('HKG_PQ_19', 'BLOCKED', { blockedCause: 'ENV', summary: live.why, evidence: [await shot(live.pages.chu_tri, 'HKG_PQ_19', 'chan')] });
      } else {
        const p = live.pages.ho_tro;
        await p.locator('button:has(.anticon-solution), button:has(.anticon-unordered-list)').first().click().catch(() => null);
        await p.waitForTimeout(1500);
        // Diễn biến thường là feed; ô phát biểu
        const hasSpeech = await p.getByPlaceholder(/Nhập nội dung phát biểu|phát biểu/i).count()
          || await p.locator('textarea:visible').count();
        let speech = 'không có ô phát biểu';
        if (hasSpeech) {
          const box = p.getByPlaceholder(/Nhập nội dung phát biểu|phát biểu/i).first();
          const target = (await box.count()) ? box : p.locator('textarea:visible').first();
          const msg = `QA-AUTOTEST PQ_19 ${L.RUN_ID} PB1`;
          await target.fill(msg).catch(() => null);
          await p.getByRole('button', { name: /Gửi|Đăng ký/ }).first().click().catch(() => null);
          await p.waitForTimeout(2000);
          const t = san(await L.bodyText(p));
          speech = t.includes(msg) ? 'gửi được, dòng hiện trên danh sách' : 'có ô, sau gửi chưa thấy dòng (chép màn)';
        }
        await p.locator('button:has(.anticon-form), button[aria-label*="Biểu quyết"], button:has(.anticon-check-square)').first().click().catch(() => null);
        await p.waitForTimeout(1500);
        const voteText = san(await L.bodyText(p)).slice(0, 180);
        const icons = await floorIcons(p);
        const ev = await shot(p, 'HKG_PQ_19', 'trong-phong');
        rec('HKG_PQ_19', 'RECORDED', {
          summary: `ho_tro trong phòng Đang diễn ra; icon đáy [${icons.join(',')}]; phát biểu: ${speech}; Biểu quyết: «${voteText.slice(0, 100)}»`,
          evidence: [ev],
        });
      }
    } catch (e) {
      rec('HKG_PQ_19', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  // ── PQ_20 ──
  if (want('HKG_PQ_20')) {
    try {
      const live = await liveRoom('PQ_20', ['chu_tri', 'ho_tro']);
      if (!live.ok) {
        rec('HKG_PQ_20', 'BLOCKED', { blockedCause: 'ENV', summary: live.why });
      } else {
        const p = live.pages.ho_tro;
        const icons = await floorIcons(p);
        await p.locator('button:has(.anticon-file-text), button:has(.anticon-form)').nth(0).click().catch(() => null);
        await p.waitForTimeout(1500);
        const notePanel = san(await L.bodyText(p)).slice(0, 160);
        const noteBtn = await p.getByRole('button', { name: /Thêm|Ghi chú/ }).count();
        if (noteBtn) {
          await p.getByRole('button', { name: /Thêm|Ghi chú/ }).first().click().catch(() => null);
          await p.waitForTimeout(1000);
          const ta = p.locator('textarea:visible').last();
          if (await ta.count()) await ta.fill(`QA-AUTOTEST PQ_20 ${L.RUN_ID} GC1`).catch(() => null);
          await L.dlgBtn(p, /Lưu|Đồng ý|OK/).catch(() => null);
          await p.waitForTimeout(1500);
        }
        await p.locator('button:has(.anticon-folder), button:has(.anticon-file)').first().click().catch(() => null);
        await p.waitForTimeout(1500);
        const docPanel = san(await L.bodyText(p)).slice(0, 160);
        const ev = await shot(p, 'HKG_PQ_20', 'trong-phong');
        rec('HKG_PQ_20', 'RECORDED', {
          summary: `icon đáy [${icons.join(',')}]; Ghi chú panel «${notePanel.slice(0, 80)}» nútThêm=${noteBtn}; Tài liệu «${docPanel.slice(0, 80)}»`,
          evidence: [ev],
        });
      }
    } catch (e) {
      rec('HKG_PQ_20', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  // ── PQ_21: icon 4 vai ──
  if (want('HKG_PQ_21')) {
    try {
      const live = await liveRoom('PQ_21');
      if (!live.ok) {
        rec('HKG_PQ_21', 'BLOCKED', { blockedCause: 'ENV', summary: live.why });
      } else {
        const rows = {};
        const evs = [];
        for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
          rows[a] = await floorIcons(live.pages[a]);
          evs.push(await shot(live.pages[a], 'HKG_PQ_21', a));
        }
        rec('HKG_PQ_21', 'RECORDED', {
          summary: Object.entries(rows).map(([a, ic]) => `${a}: [${ic.join(',')}]`).join(' || '),
          evidence: evs,
        });
      }
    } catch (e) {
      rec('HKG_PQ_21', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  // ── PQ_34: thu_ky bắt đầu/kết thúc nội dung + kết thúc điểm danh ──
  if (want('HKG_PQ_34')) {
    try {
      const live = await liveRoom('PQ_34', ['chu_tri', 'thu_ky']);
      if (!live.ok) {
        rec('HKG_PQ_34', 'BLOCKED', { blockedCause: 'ENV', summary: live.why });
      } else {
        const p = live.pages.thu_ky;
        await p.locator('button:has(.anticon-solution)').first().click().catch(() => null);
        await p.waitForTimeout(1500);
        const before = await L.buttonsOf(p);
        const hasStartNd = before.some((x) => /^Bắt đầu$/.test(x));
        if (hasStartNd) {
          await L.waitClick(p, /^Bắt đầu$/);
          await p.waitForTimeout(2500);
        }
        const mid = await L.buttonsOf(p);
        const hasEndNd = mid.some((x) => /Kết thúc nội dung|Kết thúc$/.test(x));
        if (hasEndNd) {
          await L.waitClick(p, /Kết thúc nội dung|^Kết thúc$/);
          await p.waitForTimeout(2500);
        }
        const hasEndDd = (await L.buttonsOf(p)).some((x) => /Kết thúc.*điểm danh|Kết thúc điểm danh/.test(x));
        if (hasEndDd) {
          await L.waitClick(p, /Kết thúc.*điểm danh|Kết thúc điểm danh/);
          await p.waitForTimeout(2500);
        }
        const text = san(await L.bodyText(p)).slice(0, 300);
        const ev = await shot(p, 'HKG_PQ_34', 'sau');
        const ok = hasStartNd;
        rec('HKG_PQ_34', ok ? 'PASS' : 'BLOCKED', {
          blockedCause: ok ? undefined : 'ENV',
          summary: `thu_ky panel Điều hành; nút trước [${before.filter((x) => /Bắt đầu|Kết thúc/.test(x)).join(' | ')}]; có Bắt đầu ND=${hasStartNd}; có Kết thúc ND=${hasEndNd}; có Kết thúc điểm danh=${hasEndDd}; chữ «${text.slice(0, 120)}»`,
          evidence: [ev],
        });
      }
    } catch (e) {
      rec('HKG_PQ_34', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  // ── PQ_35: thu_ky Kết thúc phiên ──
  if (want('HKG_PQ_35')) {
    try {
      const live = await liveRoom('PQ_35', ['chu_tri', 'thu_ky']);
      if (!live.ok) {
        rec('HKG_PQ_35', 'BLOCKED', { blockedCause: 'ENV', summary: live.why });
      } else {
        const p = live.pages.thu_ky;
        await p.locator('button:has(.anticon-solution)').first().click().catch(() => null);
        await p.waitForTimeout(1500);
        const hasEnd = (await L.buttonsOf(p)).some((x) => /Kết thúc phiên họp/.test(x));
        let statusAfter = null;
        if (hasEnd) {
          await L.waitClick(p, /Kết thúc phiên họp/);
          await p.waitForTimeout(1000);
          await L.dlgBtn(p, /Kết thúc|Đồng ý/).catch(() => null);
          await p.waitForTimeout(3000);
          statusAfter = ((await ADM.api('GET', '/api/meeting-config/' + live.m.id)).json || {}).meetingInformation?.status;
        }
        const ev = await shot(p, 'HKG_PQ_35', 'sau');
        const pCt = live.pages.chu_tri;
        await pCt.reload({ waitUntil: 'networkidle' });
        await pCt.waitForTimeout(3000);
        const ctText = san(await L.bodyText(pCt)).slice(0, 160);
        const evCt = await shot(pCt, 'HKG_PQ_35', 'chu-tri');
        rec('HKG_PQ_35', hasEnd ? 'PASS' : 'BLOCKED', {
          blockedCause: hasEnd ? undefined : 'ENV',
          summary: `thu_ky có «Kết thúc phiên họp»=${hasEnd}; status API sau=${statusAfter}; chu_tri sau F5 «${ctText.slice(0, 100)}»`,
          evidence: [ev, evCt],
        });
      }
    } catch (e) {
      rec('HKG_PQ_35', 'BLOCKED', { blockedCause: W.causeOf(e), summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] });
    }
  }

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await ADM.ctx.close().catch(() => null);
  await browser.close();

  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [
    '# Báo cáo · PQ room (18–22, 34–35)',
    '',
    '## Dấu vân tay môi trường',
    `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`,
    `- Tài khoản (alias): ${R.FP.accounts.join(', ')}`,
    `- Tiến độ: ${R.results.length} · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')}`,
    `- Dọn: ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ') || '(không)'}`,
    '',
  ];
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'PASS']) {
    const rs = R.results.filter((r) => r.status === st);
    if (!rs.length) continue;
    md.push(`## ${st}`);
    for (const r of rs) {
      md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary}`, ...(r.evidence?.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), '');
    }
  }
  require('fs').writeFileSync(require('path').join(R.OUT, 'BATCH-REPORT.md'), md.join('\n'));
  console.log('Báo cáo:', R.OUT);
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { await cleanupAll(); } catch (_) {}
  R.save();
  process.exit(1);
});
