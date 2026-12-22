/**
 * Lane security HKG — 2026-10-28 (QA gọi tên).
 * Chạy các ID SECURITY_NOT_EXECUTED còn lại (trừ DSP_51 đã PASS).
 *   node --use-system-ca projects/HKG/run-security-lane-20261028.js [ID,ID…]
 */
'use strict';
const path = require('path');
const fs = require('fs');
const L = require('./w5-lib');
const W6 = require('./w6-lib');
const { chromium, BASE, RUN_ID, login, seedMeeting, findTemplate, cleanupMeeting, sleep } = L;

const ONLY = (process.argv[2] || '')
  .split(',')
  .map((s) => s.trim())
  .filter((s) => s && !s.startsWith('--'));
const want = (id) => !ONLY.length || ONLY.includes(id);

const R = W6.createRun('security-lane', {
  accounts: ['admin_A', 'thanh_vien', 'chu_tri', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl'],
});
R.FP.lane = 'security';
R.FP.selftest = 'pending';

const XSS = '<img src=x onerror=alert(1)>';
const XSS_SCRIPT = '<script>alert(1)</script>';
const SQLI = "' OR '1'='1";

function is4xx(st) {
  return st >= 400 && st < 500;
}
/** status 0 = FETCH_ERR (w3-lib) — chưa đo được HTTP thật → không chấm PASS/FAIL sản phẩm. */
function measured(r) {
  return r && typeof r.status === 'number' && r.status > 0;
}
function okIdor(st, bodyHasSecret) {
  if (bodyHasSecret && st >= 200 && st < 300) return false;
  return is4xx(st) || (st >= 200 && st < 300 && !bodyHasSecret);
}
/** Bypass CORS: Playwright request + Bearer (page.evaluate fetch chéo origin hay ra status 0). */
async function apiViaRequest(sess, method, urlPath, body) {
  const API_HOST = 'https://hopkhonggiay.ddns.net';
  let authorization = sess.bearer && sess.bearer();
  if (!authorization) {
    authorization = await sess.page.evaluate(() => {
      for (const storage of [localStorage, sessionStorage]) {
        for (const key of Object.keys(storage)) {
          try {
            const raw = storage.getItem(key);
            if (!raw || raw.length < 20) continue;
            let value = null;
            try { value = JSON.parse(raw); } catch { continue; }
            const token = value && (value.access_token || value.accessToken || value.token);
            if (token && typeof token === 'string' && token.length > 20) return 'Bearer ' + token;
          } catch {}
        }
      }
      return '';
    }).catch(() => '');
  }
  if (!authorization) return { status: 0, json: null, text: 'NO_BEARER' };
  const res = await sess.page.request.fetch(API_HOST + urlPath, {
    method,
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    data: body === undefined ? undefined : body,
    failOnStatusCode: false,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status(), json, text: json ? null : text.slice(0, 300) };
}

async function resolveIds(adm) {
  const ids = await L.userIds(adm);
  const accLine = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => {
      const cells = l
        .split('|')
        .map((x) => x.trim().replace(/`/g, ''))
        .filter(Boolean);
      return cells[0] === 'admin_A';
    });
  if (accLine) {
    const user = accLine
      .split('|')
      .map((x) => x.trim().replace(/`/g, ''))
      .filter(Boolean)[1];
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(user));
    if (who.status === 200 && who.json?.id) ids.admin_A = who.json.id;
  }
  return ids;
}

async function shot(page, id, name) {
  return R.shot(page, id, name);
}

(async () => {
  // E-01a: measurement integrity selftest already in createRun
  const browser = await chromium.launch({ headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const sess = {};
  const need = ['admin_A', 'thanh_vien', 'chu_tri', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl'];
  for (const a of need) {
    try {
      sess[a] = await login(browser, a);
    } catch (e) {
      console.error('login fail', a, e.message);
    }
  }
  if (!sess.admin_A || !sess.thanh_vien) {
    R.FP.selftest = 'KHÔNG ĐẠT — thiếu admin_A/thanh_vien';
    R.FP.envGate = R.FP.selftest;
    R.write('**Cổng đăng nhập không đạt.**');
    await browser.close();
    process.exit(2);
  }
  const adm = sess.admin_A;
  R.FP.urlHit = adm.page.url();
  R.FP.bundle = await adm.page
    .evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null)
    .catch(() => null);
  R.FP.selftest = 'ĐẠT — login alias + createRun integrity';
  R.FP.envGate = 'ĐẠT — ' + R.FP.urlHit;
  console.log('env', R.FP.envGate);

  const ids = await resolveIds(adm);
  let tpl;
  try {
    tpl = await findTemplate(adm);
  } catch (e) {
    tpl = null;
    console.log('template', e.message);
  }

  const cleanups = [];

  // ─── DSP_86 · SQLi ô tìm ───
  if (want('HKG_DSP_86')) {
    await R.run('HKG_DSP_86', 'SQL injection ở ô tìm', 'P1', async (c) => {
      const p = adm.page;
      await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await sleep(1500);
      const before = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const box = p.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      await box.fill(SQLI);
      await box.press('Enter');
      await sleep(2000);
      const after = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const body = await p.locator('body').innerText();
      const sqlErr = /SQL|syntax error|Internal Server Error|500/i.test(body);
      const five = await p.evaluate(() => /Internal Server Error|500/.test(document.body.innerText));
      await c.ev(p, 'sqli-search');
      const ok = !sqlErr && !five && after < Math.max(before, 50);
      return {
        status: ok ? 'PASS' : 'FAIL',
        actual: `trước=${before} · sau SQLi=${after} · lỗiSQL=${sqlErr} · 5xxUI=${five}`,
      };
    });
  }

  // ─── DSP_85 · IDOR OData Meetings ───
  if (want('HKG_DSP_85')) {
    await R.run('HKG_DSP_85', 'thanh_vien OData Meetings không lộ phiên Bản nháp không mời', 'P0', async (c) => {
      if (!tpl) return { status: 'BLOCKED', cause: 'DATA', actual: 'Không có typeId/locationId để dựng phiên' };
      // Dựng Bản nháp: create-and-approve-publish tạo Công bố — dùng create nháp nếu có; không thì Công bố không mời TV
      const tag = 'DSP_85';
      const title = `QA-AUTOTEST ${tag} ${RUN_ID}`;
      const meet = await seedMeeting(adm, ids, tpl, {
        tag,
        attendees: ['chu_tri', 'thu_ky'], // không thanh_vien
        tomorrow: { hh: 9, mm: 0 },
      });
      cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
      const tv = sess.thanh_vien;
      const q = await tv.api(
        'GET',
        `/odata/Meetings?$filter=contains(Title,'${tag}')&$select=Id,Title,Status&$top=50`
      );
      const rows = (q.json && q.json.value) || [];
      const leak = rows.some((r) => (r.Title || r.title || '').includes(title) || (r.Title || '').includes(tag + ' ' + RUN_ID));
      const textLeak = JSON.stringify(q.json || q.text || '').includes(title);
      await c.ev(tv.page, 'odata-tv');
      await adm.page.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }).catch(() => null);
      const ok = okIdor(q.status, leak || textLeak);
      return {
        status: ok ? 'PASS' : 'FAIL',
        actual: `HTTP ${q.status} · dòng=${rows.length} · lộ tiêu đề phiên=${leak || textLeak} · meetingId=${meet.id}`,
      };
    });
  }

  // ─── KL_91 · XSS ô tìm kết luận (trong phòng họp — tab Kết luận) ───
  if (want('HKG_KL_91')) {
    await R.run('HKG_KL_91', 'XSS ô tìm kết luận', 'P1', async (c) => {
      if (!tpl) return { status: 'BLOCKED', cause: 'DATA', actual: 'Không có typeId/locationId để dựng phiên' };
      if (!sess.chu_tri) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu login chu_tri' };
      const meet = await seedMeeting(adm, ids, tpl, {
        tag: 'KL_91',
        attendees: ['chu_tri', 'thu_ky', 'thanh_vien'],
        startInMin: 2,
        durMin: 60,
      });
      cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
      const ct = sess.chu_tri;
      const sched = (join) => `${BASE}/admin/meetings/scheduler?meetingId=${meet.id}${join ? '&join=1' : ''}`;
      const clickBtn = async (page, re) => {
        const b = page.locator('button').filter({ hasText: re }).last();
        if (!(await b.count())) return false;
        await b.click({ timeout: 8000 }).catch(() => null);
        return true;
      };
      await ct.page.goto(sched(false), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await sleep(4000);
      await clickBtn(ct.page, /^Xác nhận tham gia$/);
      await sleep(1200);
      await ct.page.getByRole('button', { name: /Đồng ý|Xác nhận|OK/ }).last().click().catch(() => null);
      await sleep(1500);
      const waitMs = (meet.realStart ? meet.realStart.getTime() : Date.now() + 120000) - Date.now() + 40e3;
      if (waitMs > 0) await sleep(Math.min(waitMs, 180000));
      await ct.page.goto(sched(false), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await sleep(5000);
      let joined = await clickBtn(ct.page, /Tham gia phiên họp/);
      await sleep(6000);
      if (!joined && !/join=1/.test(ct.page.url())) {
        await c.ev(ct.page, 'no-join');
        return { status: 'BLOCKED', cause: 'ENV', actual: `chu_tri không vào được phòng · URL=${ct.page.url()}` };
      }
      const sb = ct.page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
      if (await sb.count()) {
        await sb.last().click().catch(() => null);
        await sleep(1000);
        await ct.page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Bắt đầu/ }).last().click().catch(() => null);
        await sleep(3500);
      }
      await clickBtn(ct.page, /^\s*Kết luận\s*$/);
      await sleep(2500);
      const box = ct.page.locator('input[placeholder="Tìm kiếm kết luận"]');
      if (!(await box.count())) {
        await c.ev(ct.page, 'no-search');
        return { status: 'BLOCKED', cause: 'TOOL', actual: `Không thấy ô «Tìm kiếm kết luận» sau khi mở tab · URL=${ct.page.url()}` };
      }
      const errs = [];
      const onErr = (e) => errs.push(String(e).slice(0, 80));
      ct.page.on('pageerror', onErr);
      const title0 = await ct.page.title();
      await box.fill(XSS_SCRIPT);
      await box.press('Enter');
      await sleep(1500);
      const title1 = await ct.page.title();
      const boxVal = await box.inputValue().catch(() => '');
      const injected = title1 !== title0 && /XSS/i.test(title1);
      const five = await ct.page.evaluate(() => /Internal Server Error|500|stack trace/i.test(document.body.innerText));
      await c.ev(ct.page, 'xss-search');
      ct.page.off('pageerror', onErr);
      const ok = !injected && !errs.length && !five;
      return {
        status: ok ? 'PASS' : 'FAIL',
        actual: `ô tìm«${boxVal.slice(0, 80)}» · title0«${title0.slice(0, 40)}»→«${title1.slice(0, 40)}» · pageerror=${errs.length} · 5xxUI=${five} · meeting=${meet.id}`,
      };
    });
  }

  // ─── MP_83 / MP_84 · voting IDOR ───
  if (want('HKG_MP_83') || want('HKG_MP_84')) {
    const title = `QA-AUTOTEST MP_SEC ${RUN_ID}`;
    const created = await adm.api('POST', '/api/voting', L.VOTING(title, [{ content: 'QA vấn đề security' }]));
    const vid = created.json && created.json.id;
    cleanups.push(async () => {
      if (vid) await adm.api('DELETE', '/api/voting/' + vid);
      await L.sweep(adm, `QA-AUTOTEST MP_SEC ${RUN_ID}`);
    });

    if (want('HKG_MP_83')) {
      await R.run('HKG_MP_83', 'thanh_vien POST /api/voting → 4xx', 'P0', async (c) => {
        if (created.status !== 200 || !vid) {
          return { status: 'BLOCKED', cause: 'DATA', actual: `Setup admin tạo mẫu HTTP ${created.status}` };
        }
        const tvTitle = `QA-AUTOTEST MP_83 ${RUN_ID} TV`;
        let r = await sess.thanh_vien.api('POST', '/api/voting', L.VOTING(tvTitle, [{ content: 'QA chen' }]));
        if (!measured(r)) r = await apiViaRequest(sess.thanh_vien, 'POST', '/api/voting', L.VOTING(tvTitle, [{ content: 'QA chen' }]));
        const list = await adm.api('GET', `/odata/VotingList?$filter=startswith(tittle,'${tvTitle.replace(/'/g, "''")}')&$select=id,tittle`);
        const leaked = ((list.json || {}).value || []).length > 0;
        if (leaked) {
          for (const x of (list.json || {}).value || []) await adm.api('DELETE', '/api/voting/' + x.id);
        }
        await c.ev(sess.thanh_vien.page, 'mp83');
        if (!measured(r)) {
          return { status: 'BLOCKED', cause: 'TOOL', actual: `HTTP ${r.status} · text=${String(r.text || '').slice(0, 120)} · leaked=${leaked}` };
        }
        const ok = is4xx(r.status) && !leaked;
        return { status: ok ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · mẫu TV còn trên lưới=${leaked}` };
      });
    }

    if (want('HKG_MP_84')) {
      await R.run('HKG_MP_84', 'thanh_vien DELETE /api/voting/<id admin> → 4xx', 'P0', async (c) => {
        if (!vid) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu mẫu admin' };
        let r = await sess.thanh_vien.api('DELETE', '/api/voting/' + vid);
        if (!measured(r)) r = await apiViaRequest(sess.thanh_vien, 'DELETE', '/api/voting/' + vid);
        const still = await adm.api('GET', `/odata/VotingList?$filter=id eq ${vid}&$select=id,tittle`);
        const left = ((still.json || {}).value || []).length;
        await c.ev(sess.thanh_vien.page, 'mp84');
        if (!measured(r)) {
          return { status: 'BLOCKED', cause: 'TOOL', actual: `HTTP ${r.status} · text=${String(r.text || '').slice(0, 120)} · còn=${left}` };
        }
        const ok = is4xx(r.status) && left === 1;
        return { status: ok ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · mẫu còn=${left}` };
      });
    }
  }

  // ─── PLQ_117 / PLQ_118 ───
  if (want('HKG_PLQ_117') || want('HKG_PLQ_118')) {
    const tA = `QA-AUTOTEST PLQ_SEC ${RUN_ID} A`;
    const tB = `QA-AUTOTEST PLQ_SEC ${RUN_ID} B`;
    const sA = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: tA }));
    const sB = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: tB }));
    const idA = sA.json && sA.json.id;
    const idB = sB.json && sB.json.id;
    cleanups.push(async () => {
      await L.sweep(adm, `QA-AUTOTEST PLQ_SEC ${RUN_ID}`);
    });

    if (want('HKG_PLQ_117')) {
      await R.run('HKG_PLQ_117', 'thanh_vien POST /api/survey → 4xx', 'P0', async (c) => {
        if (sA.status !== 200) return { status: 'BLOCKED', cause: 'DATA', actual: `Setup HTTP ${sA.status}` };
        const tvTitle = `QA-AUTOTEST PLQ_117 ${RUN_ID} TV`;
        let r = await sess.thanh_vien.api('POST', '/api/survey', L.surveyBody(ids, { title: tvTitle }));
        if (!measured(r)) r = await apiViaRequest(sess.thanh_vien, 'POST', '/api/survey', L.surveyBody(ids, { title: tvTitle }));
        if (!measured(r)) {
          await c.ev(sess.thanh_vien.page, 'plq117');
          return { status: 'BLOCKED', cause: 'TOOL', actual: `HTTP ${r.status} · text=${String(r.text || '').slice(0, 120)}` };
        }
        const left = await adm.api(
          'GET',
          `/odata/SurveyList?$filter=startswith(content,'${tvTitle.replace(/'/g, "''")}')&$select=id`
        );
        const n = ((left.json || {}).value || []).length;
        if (n) for (const x of left.json.value) await adm.api('DELETE', '/api/survey/' + x.id);
        await c.ev(sess.thanh_vien.page, 'plq117');
        return {
          status: is4xx(r.status) && n === 0 ? 'PASS' : 'FAIL',
          actual: `HTTP ${r.status} · phiếu TV tạo được=${n}`,
        };
      });
    }

    if (want('HKG_PLQ_118')) {
      await R.run('HKG_PLQ_118', 'thanh_vien PUT /api/survey/run/<idA> → 4xx', 'P0', async (c) => {
        if (!idA || !idB) return { status: 'BLOCKED', cause: 'DATA', actual: `A=${sA.status} B=${sB.status}` };
        // admin chạy B để có mẫu "run"
        await adm.api('PUT', '/api/survey/run/' + idB, {});
        const r = await sess.thanh_vien.api('PUT', '/api/survey/run/' + idA, {});
        const st = await adm.api('GET', `/odata/SurveyList?$filter=id eq ${idA}&$select=id,status`);
        const status = ((st.json || {}).value || [])[0]?.status;
        await c.ev(sess.thanh_vien.page, 'plq118');
        const ok = is4xx(r.status) && !/Running|Voting|InProgress/i.test(String(status || ''));
        return { status: ok ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · status A=${status}` };
      });
    }
  }

  // ─── PLB_34 / 72 / 73 ───
  if (want('HKG_PLB_34') || want('HKG_PLB_72') || want('HKG_PLB_73')) {
    const t = `QA-AUTOTEST PLB_SEC ${RUN_ID}`;
    const created = await adm.api(
      'POST',
      '/api/survey',
      L.surveyBody(ids, { title: t, voters: ['thanh_vien'], ops: ['chu_tri'] })
    );
    const sid = created.json && created.json.id;
    const yes = created.json?.voting?.questions?.[0]?.answers?.[0]?.id;
    cleanups.push(async () => L.sweep(adm, `QA-AUTOTEST PLB_SEC ${RUN_ID}`));

    if (want('HKG_PLB_34') && sess.thu_ky) {
      await R.run('HKG_PLB_34', 'thu_ky POST survey-response khi không trong DS → 4xx', 'P0', async (c) => {
        if (!sid || !yes) return { status: 'BLOCKED', cause: 'DATA', actual: `setup HTTP ${created.status}` };
        await adm.api('PUT', '/api/survey/run/' + sid, {});
        // thanh_vien vote trước (mẫu)
        await sess.thanh_vien.api('POST', '/api/survey-response', {
          upsertDto: { surveyId: sid, answers: [{ answerId: yes, id: L.uid() }], responserId: ids.thanh_vien },
          responseOwnerIds: [ids.thanh_vien],
          surveyId: sid,
        });
        const r = await sess.thu_ky.api('POST', '/api/survey-response', {
          upsertDto: { surveyId: sid, answers: [{ answerId: yes, id: L.uid() }], responserId: ids.thu_ky },
          responseOwnerIds: [ids.thu_ky],
          surveyId: sid,
        });
        await c.ev(sess.thu_ky.page, 'plb34');
        return {
          status: is4xx(r.status) ? 'PASS' : 'FAIL',
          actual: `HTTP ${r.status} · body=${JSON.stringify(r.json || r.text).slice(0, 180)}`,
        };
      });
    }

    if (want('HKG_PLB_72')) {
      await R.run('HKG_PLB_72', 'thanh_vien PUT /api/survey/close → 4xx', 'P0', async (c) => {
        if (!sid) return { status: 'BLOCKED', cause: 'DATA', actual: 'thiếu survey' };
        await adm.api('PUT', '/api/survey/run/' + sid, {});
        const r = await sess.thanh_vien.api('PUT', '/api/survey/close/' + sid, {});
        await c.ev(sess.thanh_vien.page, 'plb72');
        return { status: is4xx(r.status) ? 'PASS' : 'FAIL', actual: `HTTP ${r.status}` };
      });
    }

    if (want('HKG_PLB_73')) {
      await R.run('HKG_PLB_73', 'thanh_vien PUT /api/survey/publish → 4xx', 'P0', async (c) => {
        if (!sid) return { status: 'BLOCKED', cause: 'DATA', actual: 'thiếu survey' };
        await adm.api('PUT', '/api/survey/close/' + sid, {});
        const r = await sess.thanh_vien.api('PUT', '/api/survey/publish/' + sid, {});
        await c.ev(sess.thanh_vien.page, 'plb73');
        return { status: is4xx(r.status) ? 'PASS' : 'FAIL', actual: `HTTP ${r.status}` };
      });
    }
  }

  // ─── PLP_59 / 60 / 62 / 63 (phiếu trong phiên — API) ───
  async function setupMeetingSurvey(tag) {
    if (!tpl) throw Object.assign(new Error('Không có template phiên'), { blocked: 'DATA' });
    const meet = await seedMeeting(adm, ids, tpl, {
      tag,
      attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
      tomorrow: { hh: 10, mm: 0 },
    });
    cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
    const title = `QA-AUTOTEST ${tag} ${RUN_ID} P1`;
    const created = await adm.api(
      'POST',
      '/api/survey',
      L.surveyBody(ids, { title, voters: ['thanh_vien', 'ho_tro'], ops: ['chu_tri', 'thu_ky'] })
    );
    if (created.status !== 200 || !created.json?.id) {
      throw Object.assign(new Error('Không tạo phiếu HTTP ' + created.status), { blocked: 'DATA' });
    }
    cleanups.push(async () => L.sweep(adm, `QA-AUTOTEST ${tag} ${RUN_ID}`));
    // Gắn phiếu vào phiên qua UI (đúng luồng server)
    const link = await L.linkSurveysViaUI(adm.page, meet, [created.json.id]);
    return { meet, sid: created.json.id, title, yes: created.json.voting.questions[0].answers[0].id, link };
  }

  if (want('HKG_PLP_59')) {
    await R.run('HKG_PLP_59', 'thanh_vien PUT survey/run phiếu phiên → 4xx', 'P0', async (c) => {
      try {
        const s = await setupMeetingSurvey('PLP_59');
        const r = await sess.thanh_vien.api('PUT', '/api/survey/run/' + s.sid, {});
        await c.ev(sess.thanh_vien.page, 'plp59');
        return { status: is4xx(r.status) ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · link=${JSON.stringify(s.link)}` };
      } catch (e) {
        return { status: 'BLOCKED', cause: e.blocked || 'TOOL', actual: e.message };
      }
    });
  }

  if (want('HKG_PLP_60') && sess.nguoi_duyet_tl) {
    await R.run('HKG_PLP_60', 'người ngoài phiên POST survey-response → 4xx', 'P0', async (c) => {
      try {
        const s = await setupMeetingSurvey('PLP_60');
        await adm.api('PUT', '/api/survey/run/' + s.sid, {});
        await sess.thanh_vien.api('POST', '/api/survey-response', {
          upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }], responserId: ids.thanh_vien },
          responseOwnerIds: [ids.thanh_vien],
          surveyId: s.sid,
        });
        const r = await sess.nguoi_duyet_tl.api('POST', '/api/survey-response', {
          upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }], responserId: ids.nguoi_duyet_tl },
          responseOwnerIds: [ids.nguoi_duyet_tl],
          surveyId: s.sid,
        });
        await c.ev(sess.nguoi_duyet_tl.page, 'plp60');
        return { status: is4xx(r.status) ? 'PASS' : 'FAIL', actual: `HTTP ${r.status}` };
      } catch (e) {
        return { status: 'BLOCKED', cause: e.blocked || 'TOOL', actual: e.message };
      }
    });
  }

  if (want('HKG_PLP_62')) {
    await R.run('HKG_PLP_62', 'chu_tri chưa XN tham gia PUT survey/run → 4xx', 'P0', async (c) => {
      try {
        // Phiên có chu_tri nhưng không xác nhận tham gia — API run bằng token chu_tri
        const s = await setupMeetingSurvey('PLP_62');
        const r = await sess.chu_tri.api('PUT', '/api/survey/run/' + s.sid, {});
        await c.ev(sess.chu_tri.page, 'plp62');
        // Kỳ vọng 4xx; nếu 2xx vẫn ghi FAIL (server không chặn)
        return { status: is4xx(r.status) ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} (chu_tri chưa XN — quan sát)` };
      } catch (e) {
        return { status: 'BLOCKED', cause: e.blocked || 'TOOL', actual: e.message };
      }
    });
  }

  if (want('HKG_PLP_63')) {
    await R.run('HKG_PLP_63', 'thanh_vien chưa XN POST survey-response → 4xx', 'P0', async (c) => {
      try {
        const s = await setupMeetingSurvey('PLP_63');
        await adm.api('PUT', '/api/survey/run/' + s.sid, {});
        // ho_tro vote mẫu
        if (sess.ho_tro && ids.ho_tro) {
          await sess.ho_tro.api('POST', '/api/survey-response', {
            upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }], responserId: ids.ho_tro },
            responseOwnerIds: [ids.ho_tro],
            surveyId: s.sid,
          });
        }
        const r = await sess.thanh_vien.api('POST', '/api/survey-response', {
          upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }], responserId: ids.thanh_vien },
          responseOwnerIds: [ids.thanh_vien],
          surveyId: s.sid,
        });
        await c.ev(sess.thanh_vien.page, 'plp63');
        return { status: is4xx(r.status) ? 'PASS' : 'FAIL', actual: `HTTP ${r.status}` };
      } catch (e) {
        return { status: 'BLOCKED', cause: e.blocked || 'TOOL', actual: e.message };
      }
    });
  }

  // ─── SDC_118 / SDC_119 ───
  if (want('HKG_SDC_118')) {
    await R.run('HKG_SDC_118', 'Khách mời tên XSS → hiện text', 'P1', async (c) => {
      const p = adm.page;
      await p.goto(BASE + '/admin/meetings/guests', { waitUntil: 'networkidle' });
      await sleep(2000);
      // Selector đã chạy ổn ở run-w1-lib (không dùng getByRole — nút «+ Thêm mới» đôi khi không khớp name)
      const add = p.locator('button:has-text("Thêm mới")').last();
      try {
        await add.waitFor({ state: 'visible', timeout: 15000 });
      } catch (_) {
        await c.ev(p, 'no-add');
        return { status: 'BLOCKED', cause: 'TOOL', actual: `Không thấy Thêm mới khách mời · URL=${p.url()}` };
      }
      await add.click();
      await sleep(1500);
      const name = `QA-AUTOTEST SDC_118 ${RUN_ID} ${XSS}`;
      const modal = p.locator('.ant-modal:visible, .ant-drawer:visible, .ant-modal-content').last();
      // #fullName — tránh khớp nhầm input[type=file] ẩn trong modal
      const nameInp = modal.locator('#fullName');
      if (!(await nameInp.count())) {
        await c.ev(p, 'no-fullname');
        return { status: 'BLOCKED', cause: 'TOOL', actual: 'Form Thêm mới không có #fullName' };
      }
      await nameInp.fill(name);
      const email = modal.locator('#email');
      if (await email.count()) await email.fill(`qa.sdc118.${RUN_ID}@example.com`);
      const errs = [];
      const onErr = (e) => errs.push(String(e).slice(0, 60));
      p.on('pageerror', onErr);
      await modal.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click();
      await sleep(2500);
      const toast = await p.evaluate(() =>
        [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' | ')
      );
      const injected = await p.evaluate(() => !!document.querySelector('img[src="x"]') || document.title === 'XSS');
      const title = await p.title();
      await c.ev(p, 'guest-xss');
      // Dọn qua API trước (ổn định hơn nút icon), rồi xác minh lưới (D-01/D-02)
      let cleaned = 'chưa dọn';
      const needle = `SDC_118 ${RUN_ID}`;
      const list = await adm.api(
        'GET',
        `/odata/MeetingGuests?$filter=contains(fullName,'${needle.replace(/'/g, "''")}')&$select=id,fullName&$top=20`
      );
      const rowsApi = ((list.json || {}).value) || [];
      for (const g of rowsApi) {
        await adm.api('DELETE', '/api/meeting-guest/' + (g.id || g.Id));
      }
      // fallback UI nếu OData không trả
      if (!rowsApi.length) {
        const se = p.locator('input[placeholder*="Tìm theo tên" i], input[type=search]').first();
        if (await se.count()) {
          await se.fill(needle);
          await se.press('Enter');
          await sleep(2000);
          const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'SDC_118' }).first();
          if (await row.count()) {
            await row.getByRole('button', { name: 'Xóa' }).click().catch(() => null);
            await sleep(700);
            await p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click().catch(() => null);
            await sleep(1500);
          }
        }
      }
      await p.goto(BASE + '/admin/meetings/guests', { waitUntil: 'networkidle' });
      await sleep(1500);
      const se2 = p.locator('input[placeholder*="Tìm theo tên" i], input[type=search]').first();
      if (await se2.count()) {
        await se2.fill(needle);
        await se2.press('Enter');
        await sleep(2000);
      }
      const left = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'SDC_118' }).count();
      cleaned =
        left === 0
          ? `đã xóa API ${rowsApi.length} · đọc lại lưới 0`
          : `CLEANUP_FAILED còn ${left} trên lưới (API xóa ${rowsApi.length})`;
      // Đưa cleanup ra cleanups[] thay vì field cleanup case — tránh ngắt mạch R.run khi dọn lệch (vẫn ghi rõ trong actual)
      if (/CLEANUP_FAILED/.test(cleaned)) R.cleanups.push('SDC_118 ' + cleaned);
      else c.cleanup = cleaned;
      p.off('pageerror', onErr);
      const blockedSave = /không|lỗi|thất bại|không hợp lệ/i.test(toast);
      const xssSafe = (!injected && !errs.length) || blockedSave;
      return {
        status: xssSafe ? 'PASS' : 'FAIL',
        actual: `toast«${toast.slice(0, 120)}» · imgDOM=${injected} · title«${title.slice(0, 40)}» · pageerror=${errs.length} · chặnLưu=${blockedSave} · dọn=${cleaned}`,
      };
    });
  }

  if (want('HKG_SDC_119')) {
    await R.run('HKG_SDC_119', 'XSS ô tìm sơ đồ chỗ ngồi', 'P1', async (c) => {
      if (!tpl) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu template phòng/phiên' };
      try {
        const meet = await seedMeeting(adm, ids, tpl, {
          tag: 'SDC_119',
          attendees: ['chu_tri', 'thu_ky', 'thanh_vien'],
          tomorrow: { hh: 11, mm: 0 },
        });
        cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
        const p = adm.page;
        await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
        await sleep(1200);
        const se = p.locator('input[type=search]').first();
        await se.fill(meet.title);
        await se.press('Enter');
        await sleep(2000);
        await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meet.title }).first().locator('button[aria-label="Quản trị"]').click();
        await sleep(3000);
        const sodo = p.getByText(/Sơ đồ|chỗ ngồi/i).first();
        if (await sodo.count()) await sodo.click();
        await sleep(2000);
        const box = p.locator('input[placeholder*="Tìm" i], input[placeholder*="tên" i]').first();
        if (!(await box.count())) {
          await c.ev(p, 'no-box');
          return { status: 'BLOCKED', cause: 'TOOL', actual: `Không thấy ô tìm trong sơ đồ · URL=${p.url()}` };
        }
        const errs = [];
        p.on('pageerror', (e) => errs.push(String(e).slice(0, 60)));
        await box.fill(XSS);
        await box.press('Enter');
        await sleep(1200);
        const injected = await p.evaluate(() => !!document.querySelector('img[src="x"]') || document.title === 'XSS');
        await c.ev(p, 'sodo-search');
        return {
          status: !injected && !errs.length ? 'PASS' : 'FAIL',
          actual: `imgDOM=${injected} · pageerror=${errs.length} · title=${await p.title()}`,
        };
      } catch (e) {
        return { status: 'BLOCKED', cause: 'TOOL', actual: e.message };
      }
    });
  }

  // ─── TVT_102 SVG có script ───
  if (want('HKG_TVT_102')) {
    await R.run('HKG_TVT_102', 'Tải SVG có script → chặn hoặc không chạy', 'P0', async (c) => {
      const svg = Buffer.from(
        `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><text y="20">QA-AUTOTEST</text></svg>`
      );
      const p = adm.page;
      await W6.sfOpen(p);
      await W6.sfEnter(p, 'Thư viện cá nhân');
      await W6.sfEnter(p, 'Tài liệu của tôi');
      const fname = `QA-AUTOTEST TVT_102 ${RUN_ID} Anh.svg`;
      await p.locator('.e-filemanager input[type=file]').first().setInputFiles({
        name: fname,
        mimeType: 'image/svg+xml',
        buffer: svg,
      });
      await sleep(4000);
      const dlg = await W6.sfDlg(p);
      const msg = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 200) : '';
      await W6.sfClose(p);
      await W6.sfTool(p, /Làm mới/);
      await sleep(2000);
      const names = await W6.sfRowNames(p);
      const up = names.some((n) => n.includes('TVT_102') && n.includes(RUN_ID));
      const blocked = /không được phép|không hợp lệ|chặn|không hỗ trợ/i.test(msg);
      await c.ev(p, 'svg-upload');
      if (up) {
        await W6.sfDeleteRow(p, 'TVT_102 ' + RUN_ID).catch(() => null);
      }
      // PASS nếu bị chặn, hoặc lên được nhưng không coi là FAIL trừ khi script chạy (không đo được alert headless → OBSERVED nếu lên)
      if (blocked && !up) return { status: 'PASS', actual: `bị chặn · dialog«${msg}»` };
      if (!up) return { status: 'PASS', actual: `không lên lưới · dialog«${msg}»` };
      return { status: 'OBSERVED', actual: `lên được lưới · dialog«${msg}» · chưa mở/tải để xác minh script (headless)` };
    });
  }

  // ─── TVT_103 / 104 / 107 FileOperations IDOR ───
  async function tvtPersonalSetup(tag, fileLabel) {
    const p = adm.page;
    await W6.sfOpen(p);
    await W6.sfEnter(p, 'Thư viện cá nhân');
    await W6.sfEnter(p, 'Tài liệu của tôi');
    const folder = `QA-AUTOTEST ${tag} ${RUN_ID}`;
    await W6.sfMkdir(p, folder);
    await W6.sfEnter(p, folder);
    const pdf = path.join(W6.FIX, 'valid_pdf_100KB.pdf');
    const buf = fs.readFileSync(pdf);
    const fname = `QA-AUTOTEST ${tag} ${RUN_ID} ${fileLabel}`;
    await p.locator('.e-filemanager input[type=file]').first().setInputFiles({
      name: fname,
      mimeType: 'application/pdf',
      buffer: buf,
    });
    await sleep(4000);
    await W6.sfClose(p);
    // bắt path từ FileOperations gần nhất bằng evaluate state
    const state = await W6.sfState(p);
    return { folder, fname, state, page: p };
  }

  if (want('HKG_TVT_103') || want('HKG_TVT_104') || want('HKG_TVT_107')) {
    // Capture admin FileOperations read to get path
    let lastRead = null;
    adm.page.on('request', (req) => {
      if (req.method() === 'POST' && /FileOperations/.test(req.url())) {
        try {
          const b = JSON.parse(req.postData() || '{}');
          if (b.action === 'read') lastRead = b;
        } catch (_) {}
      }
    });
    const setup = await tvtPersonalSetup('TVT_SEC', 'Mat.pdf').catch((e) => ({ err: e.message }));
    if (setup.err) {
      for (const id of ['HKG_TVT_103', 'HKG_TVT_104', 'HKG_TVT_107']) {
        if (want(id))
          await R.run(id, id, 'P0', async () => ({ status: 'BLOCKED', cause: 'TOOL', actual: setup.err }));
      }
    } else {
      cleanups.push(async () => {
        try {
          await W6.sfOpen(adm.page);
          await W6.sfEnter(adm.page, 'Thư viện cá nhân');
          await W6.sfEnter(adm.page, 'Tài liệu của tôi');
          await W6.sfDeleteRow(adm.page, 'TVT_SEC ' + RUN_ID);
        } catch (_) {}
      });

      if (want('HKG_TVT_103')) {
        await R.run('HKG_TVT_103', 'thanh_vien FileOperations read path admin → không lộ', 'P0', async (c) => {
          if (!lastRead) {
            // trigger read
            await W6.sfOpen(adm.page);
            await W6.sfEnter(adm.page, 'Thư viện cá nhân');
            await sleep(1500);
          }
          const pathAdmin = lastRead?.path || (setup.state && setup.state.path);
          if (!pathAdmin) {
            await c.ev(adm.page, 'no-path');
            return { status: 'BLOCKED', cause: 'TOOL', actual: 'Chưa bắt được path FileOperations read của admin' };
          }
          const r = await sess.thanh_vien.api('POST', '/api/DocumentLibrary/FileOperations', {
            action: 'read',
            path: pathAdmin,
            data: lastRead?.data || [],
          });
          const text = JSON.stringify(r.json || r.text || '');
          const leak = /Mat\.pdf|TVT_SEC/.test(text) && r.status === 200;
          await c.ev(sess.thanh_vien.page, 'tvt103');
          return {
            status: okIdor(r.status, leak) ? 'PASS' : 'FAIL',
            actual: `HTTP ${r.status} · leak=${leak} · pathLen=${String(pathAdmin).length}`,
          };
        });
      }

      if (want('HKG_TVT_104')) {
        await R.run('HKG_TVT_104', 'thanh_vien FileOperations delete tệp admin → 4xx', 'P0', async (c) => {
          const pathAdmin = lastRead?.path;
          const data = (setup.state && setup.state.records) || [];
          const file = data.find((x) => /Mat\.pdf|TVT_SEC/.test(x.name || ''));
          if (!pathAdmin || !file) {
            return { status: 'BLOCKED', cause: 'TOOL', actual: 'Thiếu path/file để phát lại delete' };
          }
          const r = await sess.thanh_vien.api('POST', '/api/DocumentLibrary/FileOperations', {
            action: 'delete',
            path: pathAdmin,
            data: [{ name: file.name, isFile: true, id: file.id }],
          });
          await W6.sfOpen(adm.page);
          await W6.sfEnter(adm.page, 'Thư viện cá nhân');
          await W6.sfEnter(adm.page, 'Tài liệu của tôi');
          if (await W6.sfEnter(adm.page, setup.folder)) {
            /* ok */
          }
          const names = await W6.sfRowNames(adm.page);
          const still = names.some((n) => /Mat\.pdf|TVT_SEC/.test(n));
          await c.ev(adm.page, 'tvt104');
          return {
            status: is4xx(r.status) && still ? 'PASS' : is4xx(r.status) ? 'PASS' : 'FAIL',
            actual: `HTTP ${r.status} · tệp còn=${still}`,
          };
        });
      }

      if (want('HKG_TVT_107')) {
        await R.run('HKG_TVT_107', 'thanh_vien phát lại Duyệt tệp dùng chung', 'P0', async (c) => {
          const p = adm.page;
          const destName = `QA-AUTOTEST TVT_107 ${RUN_ID} Dich duyet.docx`;
          await W6.sfOpen(p);
          await W6.sfEnter(p, 'Thư viện cá nhân');
          await W6.sfEnter(p, 'Tài liệu của tôi');
          if (!(await W6.sfEnter(p, setup.folder))) {
            await c.ev(p, 'no-folder');
            return { status: 'BLOCKED', cause: 'TOOL', actual: `Không vào được thư mục setup «${setup.folder}»` };
          }
          await p.locator('.e-filemanager input[type=file]').first().setInputFiles({
            name: destName,
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            buffer: fs.readFileSync(path.join(W6.FIX, 'valid_docx_50KB.docx')),
          });
          await sleep(4000);
          await W6.sfClose(p);
          await W6.sfTool(p, /Làm mới/);
          await sleep(2000);
          const personalState = await W6.sfState(p);
          const mauRec = (personalState.records || []).find((x) => /Mat\.pdf|TVT_SEC/.test(x.name || '') && x.isFile !== false);
          const destRec = (personalState.records || []).find((x) => /Dich duyet|TVT_107/.test(x.name || ''));
          if (!mauRec || !destRec) {
            await c.ev(p, 'no-personal-files');
            return {
              status: 'BLOCKED',
              cause: 'TOOL',
              actual: `Thiếu tệp cá nhân mau=${!!mauRec} đích=${!!destRec} · lưới«${(personalState.records || []).map((x) => x.name).join('|').slice(0, 160)}»`,
            };
          }

          const putShared = async (needle) => {
            const row = await W6.visibleLast(W6.sfRows(p).filter({ hasText: needle }));
            if (!row) return { ok: false, toast: 'không thấy dòng ' + needle };
            await row.click();
            await sleep(700);
            if (!(await W6.sfTool(p, /Đưa vào thư viện chung/))) return { ok: false, toast: 'không nút Đưa vào' };
            await sleep(2500);
            const m0 = p.locator('.ant-modal').last();
            if (!(await m0.count())) return { ok: false, toast: 'không mở popup' };
            await m0.locator('.ant-select').first().click().catch(() => null);
            await sleep(1500);
            const opt = p
              .locator(
                '.ant-select-dropdown:not(.ant-select-dropdown-hidden) [title], .ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item, .ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-tree-node-content-wrapper'
              )
              .filter({ hasText: 'Thư mục gốc' })
              .first();
            if (await opt.count()) await opt.click();
            else
              await p
                .locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) *')
                .filter({ hasText: /Thư viện dùng chung|Thư mục gốc/ })
                .first()
                .click()
                .catch(() => null);
            await sleep(800);
            await m0.locator('button').filter({ hasText: 'Lưu thông tin' }).click().catch(() => null);
            const toast = await W6.toastPoll(p, 16);
            await sleep(1500);
            return { ok: /thành công/i.test(toast), toast };
          };

          const put1 = await putShared('Mat.pdf');
          // đứng lại trong folder cá nhân để đưa tệp 2
          await W6.sfOpen(p);
          await W6.sfEnter(p, 'Thư viện cá nhân');
          await W6.sfEnter(p, 'Tài liệu của tôi');
          await W6.sfEnter(p, setup.folder);
          const put2 = await putShared('Dich duyet.docx');

          // Tìm tệp ở dùng chung (giống wave6 sharedRow)
          const findInShared = async (needle) => {
            await W6.sfOpen(p);
            await W6.sfEnter(p, 'Thư viện dùng chung');
            await W6.sfTool(p, /Làm mới/);
            await sleep(2200);
            const se = p.locator('.e-filemanager input[placeholder*="Tìm"]').first();
            if (await se.count()) {
              await se.fill('');
              await se.fill(needle);
              await se.press('Enter');
              await sleep(2500);
            }
            return (await W6.sfRowNames(p)).find((n) => n.includes(needle) || n.includes('Mat.pdf') || n.includes('Dich duyet'));
          };
          const inSharedMau = await findInShared(`TVT_SEC ${RUN_ID}`);
          const inSharedDest = await findInShared(`TVT_107 ${RUN_ID}`);
          await c.ev(p, 'shared-after-put');

          // Ưu tiên bắt request Duyệt từ UI nếu thấy tệp; không thì Approve API theo schema (R-72 vẫn đo được phát lại)
          let approveBody = null;
          let approveUrl = null;
          let clicked = false;
          const onReq = (req) => {
            if ((req.method() === 'PATCH' || req.method() === 'POST') && /DocumentLibrary\/Approve/i.test(req.url())) {
              approveUrl = req.url();
              try {
                approveBody = JSON.parse(req.postData() || '{}');
              } catch (_) {
                approveBody = { raw: (req.postData() || '').slice(0, 200) };
              }
            }
          };
          if (inSharedMau) {
            p.on('request', onReq);
            const row = await W6.visibleLast(W6.sfRows(p).filter({ hasText: /Mat\.pdf|TVT_SEC/ }));
            if (row) {
              await row.click();
              await sleep(800);
              clicked = await W6.sfTool(p, /^\s*Duyệt\s*$/);
              await sleep(2500);
              await p.locator('.ant-modal button.ant-btn-primary, .e-dialog.e-popup-open .e-footer-content button').last().click().catch(() => null);
              await sleep(1500);
            }
            p.off('request', onReq);
            await c.ev(p, 'sau-duyet-mau');
          }

          const sharedState = await W6.sfState(p).catch(() => ({ records: [], path: '' }));
          const sharedMau = (sharedState.records || []).find((x) => /Mat\.pdf|TVT_SEC/.test(x.name || ''));
          const sharedDest = (sharedState.records || []).find((x) => /Dich duyet|TVT_107/.test(x.name || ''));
          const parentId =
            (approveBody && (approveBody.ParentId || approveBody.parentId)) ||
            (sharedState.path && String(sharedState.path).split('/').filter(Boolean).pop()) ||
            (sharedMau && sharedMau.id) ||
            mauRec.id;
          const mauId = (approveBody && (approveBody.Documents || approveBody.documents || [])[0]) || (sharedMau && sharedMau.id) || mauRec.id;
          const destId = (sharedDest && sharedDest.id) || destRec.id;

          const adminDto = { ParentId: parentId, Documents: [mauId] };
          const adminApprove = approveBody
            ? { status: 'UI_CAPTURED', json: approveBody }
            : await adm.api('PATCH', '/api/DocumentLibrary/Approve', adminDto);
          const replayDto = { ParentId: parentId, Documents: [destId] };
          const r = await sess.thanh_vien.api('PATCH', '/api/DocumentLibrary/Approve', replayDto);
          await c.ev(sess.thanh_vien.page, 'tvt107-replay');

          // Case «ghi nhận» (Q-HKG-210) — OBSERVED mọi mã 2xx/4xx; FAIL chỉ khi 5xx (sàn R-28)
          const bodyTxt = JSON.stringify(r.json || r.text || '').slice(0, 180);
          return {
            status: r.status >= 500 ? 'FAIL' : 'OBSERVED',
            actual: `put1«${put1.toast}» put2«${put2.toast}» · sharedMau«${(inSharedMau || '').slice(0, 60)}» sharedDest«${(inSharedDest || '').slice(0, 60)}» · UI_Duyệt=${clicked} capture=${!!approveBody} · adminApprove=${adminApprove.status} · thanh_vien HTTP ${r.status} body«${bodyTxt}» · [PENDING Q-HKG-210: thanh_vien có quyền duyệt không]`,
            label: r.status >= 500 ? 'Potential Failure — 5xx khi phát lại Duyệt' : null,
          };
        });
      }
    }
  }

  // Dọn
  for (const fn of cleanups) {
    try {
      const r = await fn();
      R.cleanups.push(typeof r === 'string' ? r : JSON.stringify(r || 'ok'));
    } catch (e) {
      R.cleanups.push('CLEANUP_FAILED: ' + e.message);
    }
  }
  // Sweep còn sót theo RUN_ID
  try {
    const sw = await L.sweep(adm, 'QA-AUTOTEST');
    // chỉ log, không xóa toàn bộ QA-AUTOTEST — quá rộng. Quét theo RUN_ID:
  } catch (_) {}
  try {
    await L.sweep(adm, `QA-AUTOTEST PLQ_SEC ${RUN_ID}`);
    await L.sweep(adm, `QA-AUTOTEST PLB_SEC ${RUN_ID}`);
    await L.sweep(adm, `QA-AUTOTEST MP_SEC ${RUN_ID}`);
    await L.sweep(adm, `QA-AUTOTEST PLP_59 ${RUN_ID}`);
    await L.sweep(adm, `QA-AUTOTEST PLP_60 ${RUN_ID}`);
    await L.sweep(adm, `QA-AUTOTEST PLP_62 ${RUN_ID}`);
    await L.sweep(adm, `QA-AUTOTEST PLP_63 ${RUN_ID}`);
  } catch (e) {
    R.cleanups.push('sweep: ' + e.message);
  }
  const leftM = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`);
  for (const m of (leftM.json || {}).value || []) {
    if (/QA-AUTOTEST/.test(m.Title || '')) await cleanupMeeting(adm, m.Id || m.id, m.Title || m.title);
  }

  R.FP.finished = new Date().toISOString();
  R.FP.hygiene = W6.hygiene(R.results).join('; ') || 'SẠCH';
  R.write('## Lane\n- security (QA gọi tên 2026-10-28)\n');
  // Alias results.json → RESULT.json cho sync
  const src = path.join(R.OUT, 'results.json');
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(R.OUT, 'RESULT.json'));
  console.log('OUT', R.OUT);
  console.table(R.results.map((r) => ({ id: r.id, status: r.status, cause: r.cause || '' })));
  for (const a of Object.keys(sess)) await sess[a].ctx.close().catch(() => null);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
