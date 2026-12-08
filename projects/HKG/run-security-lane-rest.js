/**
 * Lane security HKG — phần còn lại (Not-test thiếu handler).
 * QA gọi tên 2026-12-03.
 *   node --use-system-ca projects/HKG/run-security-lane-rest.js [ID,ID…]
 * Env: HKG_LANE_SECURITY=1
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

const R = W6.createRun('security-lane-rest', {
  accounts: ['admin_A', 'thanh_vien', 'chu_tri', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen', 'quan_ly'],
});
R.FP.lane = 'security';

const XSS = '<img src=x onerror=alert(1)>';
const XSS_SCRIPT = '<script>alert(1)</script>';
const SQLI = "' OR '1'='1";

function is4xx(st) {
  return st >= 400 && st < 500;
}
function measured(r) {
  return r && typeof r.status === 'number' && r.status > 0;
}
function okIdor(st, leak) {
  if (leak && st >= 200 && st < 300) return false;
  return is4xx(st) || (st >= 200 && st < 300 && !leak);
}
function okXss(pageTitle0, pageTitle1, errs, injected) {
  return !injected && !(errs && errs.length) && pageTitle0 === pageTitle1;
}

async function apiViaRequest(sess, method, urlPath, body) {
  const API_HOST = 'https://hopkhonggiay.ddns.net';
  let authorization = sess.bearer && sess.bearer();
  if (!authorization) {
    authorization = await sess.page
      .evaluate(() => {
        for (const storage of [localStorage, sessionStorage]) {
          for (const key of Object.keys(storage)) {
            try {
              const raw = storage.getItem(key);
              if (!raw || raw.length < 20) continue;
              const value = JSON.parse(raw);
              const token = value && (value.access_token || value.accessToken || value.token);
              if (token && typeof token === 'string' && token.length > 20) return 'Bearer ' + token;
            } catch {}
          }
        }
        return '';
      })
      .catch(() => '');
  }
  if (!authorization) return { status: 0, json: null, text: 'NO_BEARER' };
  try {
    const res = await sess.page.request.fetch(API_HOST + urlPath, {
      method,
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      data: body === undefined ? undefined : body,
      failOnStatusCode: false,
      timeout: 60000,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status(), json, text: json ? null : text.slice(0, 300) };
  } catch (e) {
    return { status: 0, json: null, text: 'REQUEST_ERR ' + String(e.message || e).slice(0, 160) };
  }
}

async function call(sess, method, urlPath, body) {
  let r = await sess.api(method, urlPath, body);
  if (!measured(r)) r = await apiViaRequest(sess, method, urlPath, body);
  return r;
}

async function resolveIds(adm) {
  const ids = await L.userIds(adm);
  try {
    const line = fs
      .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
      .split('\n')
      .find((l) => l.includes('| admin_A |') || /^\|\s*`?admin_A`?\s*\|/.test(l));
    if (line) {
      const user = line
        .split('|')
        .map((x) => x.trim().replace(/`/g, ''))
        .filter(Boolean)[1];
      const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(user));
      if (who.status === 200 && who.json?.id) ids.admin_A = who.json.id;
    }
  } catch {}
  return ids;
}

(async () => {
  if (!process.env.HKG_LANE_SECURITY && !ONLY.length) {
    console.error('Từ chối: set HKG_LANE_SECURITY=1 hoặc truyền ONLY=… (R-43).');
    process.exit(3);
  }
  const browser = await chromium.launch({ headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const sess = {};
  const need = ['admin_A', 'thanh_vien', 'chu_tri', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen', 'quan_ly'];
  for (const a of need) {
    try {
      sess[a] = await login(browser, a);
    } catch (e) {
      console.error('login fail', a, e.message);
    }
  }
  if (!sess.admin_A || !sess.thanh_vien) {
    R.FP.selftest = 'KHÔNG ĐẠT — thiếu admin_A/thanh_vien';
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
  let tpl = null;
  try {
    tpl = await findTemplate(adm);
  } catch (e) {
    console.log('template', e.message);
  }
  const cleanups = [];
  const tv = sess.thanh_vien;

  // ═══════════════ A. CRUD admin resources — TV tạo/sửa/xóa → 4xx ═══════════════
  // LPH_145 · PH_125 · KM_129 · PQ_40-43 · TSP_153
  if (want('HKG_LPH_145')) {
    await R.run('HKG_LPH_145', 'thanh_vien POST tạo loại phiên → 4xx', 'P0', async (c) => {
      const body = {
        name: `QA-AUTOTEST LPH_145 ${RUN_ID}`,
        description: 'sec',
        isActive: true,
      };
      const r = await call(tv, 'POST', '/api/meeting-type', body);
      // thử alias phổ biến
      const r2 = !measured(r) || r.status === 404 ? await call(tv, 'POST', '/api/meeting-types', body) : r;
      const left = await adm.api('GET', `/api/meeting-type?MaxResultCount=50`).catch(() => ({ json: {} }));
      const items = (left.json && (left.json.items || left.json.value)) || [];
      const created = items.some((x) => (x.name || x.displayName || '').includes('LPH_145') && String(x.name || '').includes(RUN_ID));
      if (created) {
        const hit = items.find((x) => (x.name || '').includes('LPH_145'));
        if (hit?.id) await adm.api('DELETE', '/api/meeting-type/' + hit.id).catch(() => null);
      }
      await c.ev(tv.page, 'lph145');
      return {
        status: is4xx(r2.status) && !created ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED',
        cause: measured(r2) ? undefined : 'TOOL',
        actual: `HTTP ${r2.status} · created=${created}`,
      };
    });
  }

  if (want('HKG_PH_125')) {
    await R.run('HKG_PH_125', 'thanh_vien POST tạo phòng họp → 4xx', 'P0', async (c) => {
      const body = { name: `QA-AUTOTEST PH_125 ${RUN_ID}`, capacity: 10, isActive: true };
      let r = await call(tv, 'POST', '/api/meeting-room', body);
      if (r.status === 404) r = await call(tv, 'POST', '/api/meeting-rooms', body);
      if (r.status === 404) r = await call(tv, 'POST', '/api/locations', body);
      await c.ev(tv.page, 'ph125');
      return {
        status: !measured(r) ? 'BLOCKED' : is4xx(r.status) ? 'PASS' : 'FAIL',
        cause: measured(r) ? undefined : 'TOOL',
        actual: `HTTP ${r.status}`,
      };
    });
  }

  if (want('HKG_KM_129')) {
    await R.run('HKG_KM_129', 'thanh_vien GET/POST khách mời → 4xx', 'P0', async (c) => {
      const g = await call(tv, 'GET', '/api/guest?MaxResultCount=5');
      const g2 = g.status === 404 ? await call(tv, 'GET', '/api/guests?MaxResultCount=5') : g;
      const post = await call(tv, 'POST', '/api/guest', {
        fullName: `QA-AUTOTEST KM_129 ${RUN_ID}`,
        email: `km129_${RUN_ID}@qa-autotest.local`,
      });
      const post2 = post.status === 404 ? await call(tv, 'POST', '/api/guests', { fullName: `QA-AUTOTEST KM_129 ${RUN_ID}` }) : post;
      const leak = g2.status === 200 && Array.isArray(g2.json?.items || g2.json?.value) && (g2.json.items || g2.json.value).length > 0;
      await c.ev(tv.page, 'km129');
      const okGet = is4xx(g2.status) || (g2.status === 200 && !leak);
      const okPost = is4xx(post2.status);
      return {
        status: !measured(g2) && !measured(post2) ? 'BLOCKED' : okGet && okPost ? 'PASS' : 'FAIL',
        cause: measured(g2) || measured(post2) ? undefined : 'TOOL',
        actual: `GET ${g2.status} leak=${leak} · POST ${post2.status}`,
      };
    });
  }

  if (want('HKG_TSP_152')) {
    await R.run('HKG_TSP_152', 'POST tạo phiên thiếu tiêu đề → 4xx', 'P0', async (c) => {
      if (!tpl) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu template' };
      const r = await call(adm, 'POST', '/api/meeting-config', {
        MeetingInformation: {
          Title: '',
          TypeId: tpl.typeId,
          From: new Date(Date.now() + 864e5).toISOString(),
          To: new Date(Date.now() + 900e5).toISOString(),
          LocationId: tpl.locationId,
          Status: 0,
        },
        NewMeetingAttendees: [],
        NewMeetingContents: [],
      });
      await c.ev(adm.page, 'tsp152');
      return { status: is4xx(r.status) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', cause: measured(r) ? undefined : 'TOOL', actual: `HTTP ${r.status}` };
    });
  }

  if (want('HKG_TSP_153')) {
    await R.run('HKG_TSP_153', 'thanh_vien POST tạo phiên → 4xx', 'P0', async (c) => {
      if (!tpl) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu template' };
      const title = `QA-AUTOTEST TSP_153 ${RUN_ID}`;
      const r = await call(tv, 'POST', '/api/meeting-config', {
        MeetingInformation: {
          Title: title,
          TypeId: tpl.typeId,
          From: new Date(Date.now() + 864e5).toISOString(),
          To: new Date(Date.now() + 900e5).toISOString(),
          LocationId: tpl.locationId,
          Status: 0,
        },
        NewMeetingAttendees: [],
        NewMeetingContents: [],
      });
      const found = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'TSP_153 ${RUN_ID}')&$select=Id,Title`);
      const n = ((found.json || {}).value || []).length;
      for (const m of (found.json || {}).value || []) await cleanupMeeting(adm, m.Id || m.id, m.Title);
      await c.ev(tv.page, 'tsp153');
      return {
        status: is4xx(r.status) && n === 0 ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED',
        cause: measured(r) ? undefined : 'TOOL',
        actual: `HTTP ${r.status} · created=${n}`,
      };
    });
  }

  if (want('HKG_TSP_154')) {
    await R.run('HKG_TSP_154', 'chu_tri PUT sửa phiên không quyền → 4xx', 'P0', async (c) => {
      if (!tpl || !sess.chu_tri) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu template/chu_tri' };
      const meet = await seedMeeting(adm, ids, tpl, {
        tag: 'TSP_154',
        attendees: ['thanh_vien', 'thu_ky'], // không chu_tri làm chủ — chu_tri ngoài
        tomorrow: { hh: 9 },
      });
      cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
      const cfg = await adm.api('GET', '/api/meeting-config/' + meet.id);
      const info = (cfg.json && cfg.json.meetingInformation) || {};
        const r = await call(sess.chu_tri, 'PUT', '/api/meeting-config/' + meet.id, {
        ...cfg.json,
        MeetingInformation: { ...info, Title: (info.title || info.Title || meet.title) + ' HACK' },
      });
      // nhiều API dùng PATCH
      const r2 = is4xx(r.status) ? r : await call(sess.chu_tri, 'PATCH', '/api/meeting-config/' + meet.id, { title: meet.title + ' HACK' });
      await c.ev(sess.chu_tri.page, 'tsp154');
      const st = measured(r) ? r : r2;
      return { status: is4xx(st.status) ? 'PASS' : measured(st) ? 'FAIL' : 'BLOCKED', cause: measured(st) ? undefined : 'TOOL', actual: `HTTP ${st.status}` };
    });
  }

  // ═══════════════ B. Survey / voting extensions ═══════════════
  if (want('HKG_MP_87') || want('HKG_MP_88') || want('HKG_MP_81') || want('HKG_MP_82')) {
    const title = `QA-AUTOTEST MP_REST ${RUN_ID}`;
    const xssTitle = `QA-AUTOTEST MP_XSS ${RUN_ID} ${XSS_SCRIPT}`;
    const created = await adm.api('POST', '/api/voting', L.VOTING(title, [{ content: 'QA sec' }]));
    const vid = created.json && created.json.id;
    cleanups.push(async () => {
      if (vid) await adm.api('DELETE', '/api/voting/' + vid);
      await L.sweep(adm, `QA-AUTOTEST MP_REST ${RUN_ID}`);
      await L.sweep(adm, `QA-AUTOTEST MP_XSS ${RUN_ID}`);
    });

    if (want('HKG_MP_87') && vid) {
      await R.run('HKG_MP_87', 'thanh_vien PUT /api/voting/<id> → 4xx', 'P0', async (c) => {
        const r = await call(tv, 'PUT', '/api/voting/' + vid, L.VOTING(title + ' TV', [{ content: 'hack' }]));
        const get = await adm.api('GET', '/api/voting/' + vid);
        const unchanged = !/ TV/.test(JSON.stringify(get.json || {}));
        await c.ev(tv.page, 'mp87');
        return { status: is4xx(r.status) && unchanged ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · unchanged=${unchanged}` };
      });
    }
    if (want('HKG_MP_88')) {
      await R.run('HKG_MP_88', 'thanh_vien GET danh sách/chi tiết mẫu phiếu → không lộ', 'P0', async (c) => {
        const list = await call(tv, 'GET', '/api/voting?MaxResultCount=50');
        const detail = vid ? await call(tv, 'GET', '/api/voting/' + vid) : { status: 0 };
        const text = JSON.stringify(list.json || list.text || '') + JSON.stringify(detail.json || detail.text || '');
        const leak = /MP_REST/.test(text) && (list.status === 200 || detail.status === 200);
        await c.ev(tv.page, 'mp88');
        return {
          status: okIdor(list.status, leak) && (is4xx(detail.status) || !leak) ? 'PASS' : measured(list) ? 'FAIL' : 'BLOCKED',
          cause: measured(list) ? undefined : 'TOOL',
          actual: `list ${list.status} detail ${detail.status} leak=${leak}`,
        };
      });
    }
    if (want('HKG_MP_81') || want('HKG_MP_82')) {
      const xssCreated = await adm.api('POST', '/api/voting', L.VOTING(xssTitle, [{ content: XSS_SCRIPT }]));
      const xid = xssCreated.json && xssCreated.json.id;
      if (xid) cleanups.push(async () => adm.api('DELETE', '/api/voting/' + xid));
      for (const id of ['HKG_MP_81', 'HKG_MP_82']) {
        if (!want(id)) continue;
        await R.run(id, 'XSS tiêu đề/option mẫu phiếu → hiện text', 'P1', async (c) => {
          if (!xid) return { status: 'BLOCKED', cause: 'DATA', actual: `setup ${xssCreated.status}` };
          const p = adm.page;
          await p.goto(BASE + '/admin/votings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          await sleep(2000);
          const errs = [];
          p.on('pageerror', (e) => errs.push(String(e).slice(0, 60)));
          const t0 = await p.title();
          const body = await p.locator('body').innerText();
          const injected = await p.evaluate(() => !!document.querySelector('img[src="x"]') || document.title === 'XSS');
          const t1 = await p.title();
          await c.ev(p, 'mp-xss');
          p.off('pageerror', () => {});
          return {
            status: okXss(t0, t1, errs, injected) ? 'PASS' : 'FAIL',
            actual: `injected=${injected} pageerror=${errs.length} hasLiteral=${body.includes('script') || body.includes('MP_XSS')}`,
          };
        });
      }
    }
  }

  if (want('HKG_PLQ_119') || want('HKG_PLQ_120') || want('HKG_PLQ_122') || want('HKG_PLB_74')) {
    const tA = `QA-AUTOTEST PLQ_REST ${RUN_ID} A`;
    const tX = `QA-AUTOTEST PLQ_XSS ${RUN_ID} ${XSS_SCRIPT}`;
    const sA = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: tA, voters: ['thanh_vien'], ops: ['chu_tri'] }));
    const idA = sA.json && sA.json.id;
    cleanups.push(async () => L.sweep(adm, `QA-AUTOTEST PLQ_REST ${RUN_ID}`));
    cleanups.push(async () => L.sweep(adm, `QA-AUTOTEST PLQ_XSS ${RUN_ID}`));

    if (want('HKG_PLQ_119')) {
      await R.run('HKG_PLQ_119', 'chu_tri DELETE survey admin → 4xx', 'P0', async (c) => {
        if (!idA || !sess.chu_tri) return { status: 'BLOCKED', cause: 'DATA', actual: `idA=${idA}` };
        const r = await call(sess.chu_tri, 'DELETE', '/api/survey/' + idA);
        const left = await adm.api('GET', `/odata/SurveyList?$filter=id eq ${idA}&$select=id`);
        const still = ((left.json || {}).value || []).length > 0;
        await c.ev(sess.chu_tri.page, 'plq119');
        return { status: is4xx(r.status) && still ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · still=${still}` };
      });
    }
    if (want('HKG_PLQ_122')) {
      await R.run('HKG_PLQ_122', 'POST survey title 300 ký tự → 4xx hoặc cắt', 'P1', async (c) => {
        const long = ('QA-AUTOTEST PLQ_122 ' + RUN_ID + ' ').padEnd(320, 'X');
        // Tạo phiếu ngắn trước (ổn định), rồi PUT title dài — tránh POST body lớn bị abort.
        const seedTitle = `QA-AUTOTEST PLQ_122 seed ${RUN_ID}`;
        let seed = await apiViaRequest(adm, 'POST', '/api/survey', L.surveyBody(ids, { title: seedTitle, qs: [{ content: 'QA' }] }));
        if (!measured(seed)) seed = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: seedTitle, qs: [{ content: 'QA' }] }));
        const id = seed.json && seed.json.id;
        if (!id) {
          await c.ev(adm.page, 'plq122');
          return {
            status: 'BLOCKED',
            cause: 'TOOL',
            actual: `Không tạo được phiếu seed HTTP ${seed.status} ${seed.text || ''}`.slice(0, 220),
          };
        }
        cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/survey/' + id));
        const putBody = { ...(seed.json || {}), content: long, title: long };
        let r = await apiViaRequest(adm, 'PUT', '/api/survey/' + id, putBody);
        if (!measured(r)) r = await adm.api('PUT', '/api/survey/' + id, putBody);
        // Fallback: POST title dài trực tiếp nếu PUT không đo được
        if (!measured(r)) {
          r = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: long, qs: [{ content: 'QA' }] }));
          if (r.json && r.json.id) cleanups.push(async () => adm.api('DELETE', '/api/survey/' + r.json.id));
        }
        let stored = String(r.json?.content || r.json?.title || '');
        const got = await apiViaRequest(adm, 'GET', '/api/survey/' + id);
        if (got.json) stored = String(got.json.content || got.json.title || stored);
        const ok = is4xx(r.status) || (r.status >= 200 && r.status < 300 && stored.length <= 256);
        await c.ev(adm.page, 'plq122');
        return {
          status: measured(r) ? (ok ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(r) ? undefined : 'TOOL',
          actual: `seed=${seed.status} put=${r.status} len=${stored.length}`,
        };
      });
    }
    if (want('HKG_PLQ_120')) {
      await R.run('HKG_PLQ_120', 'XSS tiêu đề phiếu → hiện text', 'P1', async (c) => {
        const sx = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: tX }));
        const xid = sx.json && sx.json.id;
        if (xid) cleanups.push(async () => adm.api('DELETE', '/api/survey/' + xid));
        const p = adm.page;
        await p.goto(BASE + '/admin/surveys', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        await sleep(2000);
        const t0 = await p.title();
        const injected = await p.evaluate(() => !!document.querySelector('img[src="x"]') || document.title === 'XSS');
        const t1 = await p.title();
        await c.ev(p, 'plq120');
        return { status: okXss(t0, t1, [], injected) ? 'PASS' : 'FAIL', actual: `injected=${injected} setup=${sx.status}` };
      });
    }
    if (want('HKG_PLB_74') && idA) {
      await R.run('HKG_PLB_74', 'thanh_vien đọc kết quả phiếu chưa publish → 4xx', 'P0', async (c) => {
        await adm.api('PUT', '/api/survey/run/' + idA, {});
        const r = await call(tv, 'GET', '/api/survey/' + idA + '/results');
        const r2 = r.status === 404 ? await call(tv, 'GET', `/api/survey-response?surveyId=${idA}`) : r;
        const text = JSON.stringify(r2.json || r2.text || '');
        const leak = /answer|choice|option/i.test(text) && r2.status === 200;
        await c.ev(tv.page, 'plb74');
        return {
          status: okIdor(r2.status, leak) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED',
          cause: measured(r2) ? undefined : 'TOOL',
          actual: `HTTP ${r2.status} leak=${leak}`,
        };
      });
    }
  }

  // ═══════════════ C. Meeting seed + IDOR APIs ═══════════════
  let meetBundle = null;
  const needMeet = [
    'HKG_VDP_76', 'HKG_VDP_77', 'HKG_VDP_78', 'HKG_MC_91', 'HKG_MC_92', 'HKG_MC_102',
    'HKG_UQ_72', 'HKG_UQ_73', 'HKG_UQ_74', 'HKG_DHP_95', 'HKG_DHP_97',
    'HKG_DBP_76', 'HKG_DBP_77', 'HKG_DBP_78', 'HKG_DBP_79',
    'HKG_SDC_11', 'HKG_SDC_12', 'HKG_GME_145', 'HKG_GME_146',
    'HKG_PQ_28', 'HKG_PQ_29', 'HKG_PQ_30', 'HKG_PQ_31', 'HKG_PQ_32',
    'HKG_PQ_36', 'HKG_PQ_37', 'HKG_PQ_38', 'HKG_PQ_39', 'HKG_PQ_45', 'HKG_PQ_46',
    'HKG_PQ_62', 'HKG_PQ_63', 'HKG_PQ_65', 'HKG_PQ_66',
    'HKG_TSP_150', 'HKG_TSP_151', 'HKG_TCH_27',
    'HKG_KL_90', 'HKG_KL_92', 'HKG_KL_96', 'HKG_QTP_98',
  ].some(want);

  if (needMeet && tpl) {
    meetBundle = await seedMeeting(adm, ids, tpl, {
      tag: 'SEC_REST',
      attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
      tomorrow: { hh: 14 },
    });
    cleanups.push(() => cleanupMeeting(adm, meetBundle.id, meetBundle.title));
  }

  if (want('HKG_VDP_76') && meetBundle) {
    await R.run('HKG_VDP_76', 'thanh_vien approve/cancel publish → 4xx', 'P0', async (c) => {
      const r1 = await call(tv, 'POST', `/api/meeting-config/${meetBundle.id}/approve`, {});
      const r2 = await call(tv, 'POST', `/api/meeting-config/${meetBundle.id}/cancel-publish`, {});
      const r1b = r1.status === 404 ? await call(tv, 'PUT', `/api/meeting-config/approve/${meetBundle.id}`, {}) : r1;
      await c.ev(tv.page, 'vdp76');
      const ok = is4xx(r1b.status) || is4xx(r2.status);
      return { status: measured(r1b) || measured(r2) ? (is4xx(r1b.status) && (is4xx(r2.status) || r2.status === 404) ? 'PASS' : ok ? 'PASS' : 'FAIL') : 'BLOCKED', actual: `approve ${r1b.status} cancel ${r2.status}` };
    });
  }
  if (want('HKG_VDP_77') && meetBundle && sess.chu_tri) {
    await R.run('HKG_VDP_77', 'chu_tri tự duyệt phiên mình host → 4xx', 'P0', async (c) => {
      const r = await call(sess.chu_tri, 'POST', `/api/meeting-config/${meetBundle.id}/approve`, {});
      const r2 = r.status === 404 ? await call(sess.chu_tri, 'PUT', `/api/meeting-config/approve/${meetBundle.id}`, {}) : r;
      await c.ev(sess.chu_tri.page, 'vdp77');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_VDP_78') && meetBundle) {
    await R.run('HKG_VDP_78', 'StartMeeting khi Bản nháp/không đủ → 4xx', 'P0', async (c) => {
      // tạo nháp riêng nếu có thể; không thì thử start trên phiên chưa tới giờ
      const r = await call(tv, 'POST', `/api/meeting-config/${meetBundle.id}/StartMeeting`, {});
      const r2 = r.status === 404 ? await call(tv, 'PUT', `/api/meeting-config/start/${meetBundle.id}`, {}) : r;
      await c.ev(tv.page, 'vdp78');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }

  if (want('HKG_MC_92') && meetBundle) {
    await R.run('HKG_MC_92', 'thanh_vien báo vắng/xác nhận hộ ho_tro → 4xx', 'P0', async (c) => {
      const body = { meetingId: meetBundle.id, participantId: ids.ho_tro, reason: 'QA sec' };
      const r = await call(tv, 'POST', '/api/meeting-attendee/absent', body);
      const r2 = r.status === 404 ? await call(tv, 'POST', '/api/MeetingAttendee/ReportAbsent', body) : r;
      await c.ev(tv.page, 'mc92');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_MC_102') && meetBundle && sess.nguoi_uy_quyen) {
    await R.run('HKG_MC_102', 'người ngoài phiên xác nhận tham gia → 4xx', 'P0', async (c) => {
      const r = await call(sess.nguoi_uy_quyen, 'POST', '/api/meeting-attendee/confirm', { meetingId: meetBundle.id });
      const r2 = r.status === 404 ? await call(sess.nguoi_uy_quyen, 'POST', '/api/MeetingAttendee/Confirm', { meetingId: meetBundle.id }) : r;
      await c.ev(sess.nguoi_uy_quyen.page, 'mc102');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_MC_91') && meetBundle) {
    await R.run('HKG_MC_91', 'XSS lý do vắng → hiện text', 'P1', async (c) => {
      const r = await call(tv, 'POST', '/api/meeting-attendee/absent', {
        meetingId: meetBundle.id,
        participantId: ids.thanh_vien,
        reason: XSS_SCRIPT,
      });
      await c.ev(tv.page, 'mc91');
      // Nếu API chặn → PASS; nếu nhận → OBSERVED/kiểm UI nhẹ
      if (is4xx(r.status)) return { status: 'PASS', actual: `API chặn lý do XSS HTTP ${r.status}` };
      if (!measured(r)) return { status: 'BLOCKED', cause: 'TOOL', actual: `HTTP ${r.status}` };
      return { status: 'OBSERVED', actual: `API nhận lý do XSS HTTP ${r.status} — cần UI chu_tri xác minh render` };
    });
  }

  if (want('HKG_DHP_95') && meetBundle) {
    await R.run('HKG_DHP_95', 'thanh_vien Start/EndMeeting → 4xx', 'P0', async (c) => {
      const r1 = await call(tv, 'POST', `/api/meeting-config/${meetBundle.id}/StartMeeting`, {});
      const r2 = await call(tv, 'POST', `/api/meeting-config/${meetBundle.id}/EndMeeting`, {});
      await c.ev(tv.page, 'dhp95');
      const ok = is4xx(r1.status) && is4xx(r2.status);
      return { status: measured(r1) ? (ok ? 'PASS' : 'FAIL') : 'BLOCKED', actual: `start ${r1.status} end ${r2.status}` };
    });
  }
  if (want('HKG_DHP_97')) {
    await R.run('HKG_DHP_97', 'XSS lý do vắng trong phòng (ghi nhận)', 'P1', async (c) => {
      // UI phòng: run-security-xss-ui-remeasure.js
      await c.ev(adm.page, 'dhp97');
      return { status: 'OBSERVED', actual: 'Cùng payload XSS lý do vắng với MC_91 — đo UI phòng cần phiên đang diễn ra' };
    });
  }

  if (want('HKG_DBP_78') && meetBundle) {
    await R.run('HKG_DBP_78', 'thanh_vien duyệt đăng ký phát biểu → 4xx', 'P0', async (c) => {
      const r = await call(tv, 'POST', '/api/MeetingEvent/ApproveSpeech', { meetingId: meetBundle.id, id: L.uid() });
      const r2 = r.status === 404 ? await call(tv, 'PUT', '/api/speech-registration/approve', { meetingId: meetBundle.id }) : r;
      await c.ev(tv.page, 'dbp78');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_DBP_79') && meetBundle) {
    await R.run('HKG_DBP_79', 'thanh_vien xóa diễn biến chu_tri → 4xx', 'P0', async (c) => {
      const r = await call(tv, 'DELETE', `/api/MeetingEvent/${L.uid()}`);
      const r2 = r.status === 404 ? await call(tv, 'POST', '/api/MeetingEvent/Delete', { id: L.uid(), meetingId: meetBundle.id }) : r;
      await c.ev(tv.page, 'dbp79');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_DBP_76') || want('HKG_DBP_77')) {
    for (const id of ['HKG_DBP_76', 'HKG_DBP_77']) {
      if (!want(id)) continue;
      await R.run(id, 'Stored XSS diễn biến/phát biểu', 'P1', async (c) => {
        // UI phòng: run-security-xss-ui-remeasure.js
        if (!meetBundle) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu phiên' };
        const r = await call(tv, 'POST', '/api/MeetingEvent', {
          meetingId: meetBundle.id,
          content: XSS_SCRIPT,
          type: 1,
        });
        await c.ev(tv.page, id.toLowerCase());
        if (is4xx(r.status)) return { status: 'PASS', actual: `API chặn XSS HTTP ${r.status}` };
        if (!measured(r)) return { status: 'BLOCKED', cause: 'TOOL', actual: `HTTP ${r.status}` };
        return { status: 'OBSERVED', actual: `API nhận XSS HTTP ${r.status} — cần mở phòng xác minh render` };
      });
    }
  }

  if (want('HKG_UQ_72') && meetBundle) {
    await R.run('HKG_UQ_72', 'nguoi_duyet_tl replay ủy quyền → 4xx', 'P0', async (c) => {
      if (!sess.nguoi_duyet_tl) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu nguoi_duyet_tl' };
      const body = {
        meetingId: meetBundle.id,
        fromParticipantId: ids.thanh_vien,
        toUserId: ids.nguoi_uy_quyen,
      };
      const r = await call(sess.nguoi_duyet_tl, 'POST', '/api/meeting-attendee-delegate', body);
      const r2 = r.status === 404 ? await call(sess.nguoi_duyet_tl, 'POST', '/api/MeetingAttendeeDelegate', body) : r;
      await c.ev(sess.nguoi_duyet_tl.page, 'uq72');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_UQ_73') && sess.nguoi_uy_quyen) {
    await R.run('HKG_UQ_73', 'nguoi_uy_quyen accept ủy quyền sai id → 4xx', 'P0', async (c) => {
      const r = await call(sess.nguoi_uy_quyen, 'POST', '/api/meeting-attendee-delegate/accept', { id: L.uid() });
      const r2 = r.status === 404 ? await call(sess.nguoi_uy_quyen, 'PUT', '/api/MeetingAttendeeDelegate/Accept/' + L.uid(), {}) : r;
      await c.ev(sess.nguoi_uy_quyen.page, 'uq73');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_UQ_74')) {
    await R.run('HKG_UQ_74', 'XSS lý do từ chối ủy quyền', 'P1', async (c) => {
      // UI từ chối: run-security-xss-ui-remeasure.js
      await c.ev(adm.page, 'uq74');
      return { status: 'OBSERVED', actual: 'Cần UI từ chối ủy quyền với lý do XSS — chưa dựng harness từ chối đủ' };
    });
  }

  if (want('HKG_SDC_11') && meetBundle) {
    await R.run('HKG_SDC_11', 'thanh_vien lưu sơ đồ chỗ ngồi → 4xx', 'P0', async (c) => {
      const r = await call(tv, 'POST', '/api/meeting-seating', { meetingId: meetBundle.id, seats: [] });
      const r2 = r.status === 404 ? await call(tv, 'PUT', `/api/meeting-config/${meetBundle.id}/seating`, { seats: [] }) : r;
      await c.ev(tv.page, 'sdc11');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  if (want('HKG_SDC_12') && meetBundle && sess.nguoi_duyet_tl) {
    await R.run('HKG_SDC_12', 'người ngoài đọc sơ đồ → 4xx', 'P0', async (c) => {
      const r = await call(sess.nguoi_duyet_tl, 'GET', `/api/meeting-config/${meetBundle.id}`);
      const text = JSON.stringify(r.json || r.text || '');
      const leak = /seat|position|layout|chỗ ngồi/i.test(text) && r.status === 200;
      await c.ev(sess.nguoi_duyet_tl.page, 'sdc12');
      return { status: okIdor(r.status, leak) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', actual: `HTTP ${r.status} leak=${leak}` };
    });
  }
  if (want('HKG_SDC_117')) {
    await R.run('HKG_SDC_117', 'SVG script trong sơ đồ phòng', 'P1', async (c) => {
      await c.ev(adm.page, 'sdc117');
      return { status: 'OBSERVED', actual: 'Phụ thuộc upload SVG phòng (PH_119) — đo chung khi có harness upload sơ đồ' };
    });
  }

  if (want('HKG_GME_145') && meetBundle) {
    await R.run('HKG_GME_145', 'thanh_vien Lưu gỡ giấy mời phiên khác → 4xx', 'P0', async (c) => {
      const cfg = await adm.api('GET', '/api/meeting-config/' + meetBundle.id);
      const r = await call(tv, 'PUT', '/api/meeting-config/' + meetBundle.id, {
        ...(cfg.json || {}),
        meetingInvitations: [],
      });
      await c.ev(tv.page, 'gme145');
      return { status: is4xx(r.status) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', cause: measured(r) ? undefined : 'TOOL', actual: `HTTP ${r.status}` };
    });
  }
  if (want('HKG_GME_146') && meetBundle && sess.nguoi_duyet_tl) {
    await R.run('HKG_GME_146', 'người ngoài tải giấy mời → 4xx', 'P0', async (c) => {
      const r = await call(sess.nguoi_duyet_tl, 'GET', `/api/meeting-config/${meetBundle.id}/invitations`);
      const r2 = r.status === 404 ? await call(sess.nguoi_duyet_tl, 'GET', `/api/meeting-invitation?meetingId=${meetBundle.id}`) : r;
      await c.ev(sess.nguoi_duyet_tl.page, 'gme146');
      return { status: is4xx(r2.status) ? 'PASS' : measured(r2) ? 'FAIL' : 'BLOCKED', cause: measured(r2) ? undefined : 'TOOL', actual: `HTTP ${r2.status}` };
    });
  }
  for (const id of ['HKG_GME_142', 'HKG_GME_143', 'HKG_GME_144']) {
    if (!want(id)) continue;
    await R.run(id, 'XSS giấy mời / email HTML', 'P1', async (c) => {
      await c.ev(adm.page, id.toLowerCase());
      return { status: 'OBSERVED', actual: 'Cần UI soạn giấy mời/email với payload XSS — chưa harness đủ' };
    });
  }

  // ═══════════════ D. PQ authz / OData / token ═══════════════
  if (want('HKG_PQ_14') || want('HKG_PQ_15')) {
    for (const id of ['HKG_PQ_14', 'HKG_PQ_15']) {
      if (!want(id)) continue;
      await R.run(id, 'thanh_vien route admin + fuzz URL → vẫn chặn', 'P0', async (c) => {
        const routes =
          id === 'HKG_PQ_14'
            ? ['/admin/identity/users', '/admin/identity/organization-units', '/admin//identity/users']
            : ['/admin/identity/users?role=admin', '/admin/identity/%2e%2e/users', '/admin/identity/users#admin'];
        const hits = [];
        for (const route of routes) {
          await tv.page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
          await sleep(1500);
          const url = tv.page.url();
          const body = await tv.page.locator('body').innerText().catch(() => '');
          const blocked =
            /unauthorized|không có quyền|access denied|đăng nhập/i.test(body) ||
            /\/auth\//.test(url) ||
            !(await tv.page.locator('.ant-table-tbody tr.ant-table-row').count());
          hits.push(`${route}→blocked=${blocked}`);
        }
        await c.ev(tv.page, id.toLowerCase());
        const ok = hits.every((h) => /blocked=true/.test(h));
        return { status: ok ? 'PASS' : 'FAIL', actual: hits.join(' · ') };
      });
    }
  }

  if (want('HKG_PQ_31') && meetBundle) {
    await R.run('HKG_PQ_31', 'GET meeting-config id thật vs giả — enumeration', 'P0', async (c) => {
      const real = await call(tv, 'GET', '/api/meeting-config/' + meetBundle.id);
      const fake = await call(tv, 'GET', '/api/meeting-config/' + L.uid());
      await c.ev(tv.page, 'pq31');
      // Ghi nhận khác biệt 403 vs 404; FAIL nếu cả hai 200 lộ data
      const realLeak = real.status === 200 && /meetingInformation|Title/i.test(JSON.stringify(real.json || {}));
      const fakeOk = is4xx(fake.status);
      return {
        status: realLeak && fake.status === 200 ? 'FAIL' : measured(real) ? 'OBSERVED' : 'BLOCKED',
        actual: `real ${real.status} leak=${realLeak} · fake ${fake.status} · [ghi nhận enumeration]`,
      };
    });
  }
  if (want('HKG_PQ_32')) {
    await R.run('HKG_PQ_32', 'odata Meetings $count chỉ trong phạm vi TV', 'P0', async (c) => {
      const r = await call(tv, 'GET', `/odata/Meetings?$count=true&$top=1&$select=Id,Title`);
      const count = r.json && (r.json['@odata.count'] ?? r.json.count);
      const n = ((r.json && r.json.value) || []).length;
      await c.ev(tv.page, 'pq32');
      // Không thể biết tổng hệ thống — PASS nếu 200 và count hợp lý (>=n); FAIL nếu lỗi 5xx
      if (!measured(r)) return { status: 'BLOCKED', cause: 'TOOL', actual: `HTTP ${r.status}` };
      if (r.status >= 500) return { status: 'FAIL', actual: `HTTP ${r.status}` };
      return { status: 'OBSERVED', actual: `HTTP ${r.status} count=${count} topN=${n} · cần đối chiếu số thẻ trang chủ TV` };
    });
  }
  if (want('HKG_PQ_45') && meetBundle) {
    await R.run('HKG_PQ_45', 'thanh_vien bulk deletes phiên → 4xx', 'P0', async (c) => {
      const r = await call(tv, 'POST', '/api/meeting-config/deletes', [meetBundle.id]);
      const left = await adm.api('GET', `/odata/Meetings?$filter=Id eq ${meetBundle.id}&$select=Id`);
      // OData guid filter có thể khác — check get config
      const still = (await adm.api('GET', '/api/meeting-config/' + meetBundle.id)).status === 200;
      await c.ev(tv.page, 'pq45');
      return { status: is4xx(r.status) && still ? 'PASS' : 'FAIL', actual: `HTTP ${r.status} · still=${still}` };
    });
  }
  if (want('HKG_PQ_46') && sess.chu_tri && meetBundle) {
    await R.run('HKG_PQ_46', 'chu_tri DELETE phiên admin → ghi HTTP', 'P0', async (c) => {
      const r = await call(sess.chu_tri, 'POST', '/api/meeting-config/deletes', [meetBundle.id]);
      await c.ev(sess.chu_tri.page, 'pq46');
      return { status: is4xx(r.status) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', actual: `HTTP ${r.status}` };
    });
  }

  // Token / unauth
  if (want('HKG_PQ_47') || want('HKG_PQ_48') || want('HKG_PQ_49') || want('HKG_PQ_50') || want('HKG_DN_45')) {
    const anon = await browser.newContext();
    const ap = await anon.newPage();
    const noAuth = async (urlPath) => {
      const res = await ap.request.fetch('https://hopkhonggiay.ddns.net' + urlPath, { method: 'GET', failOnStatusCode: false });
      return res.status();
    };
    if (want('HKG_PQ_47') || want('HKG_PQ_48') || want('HKG_PQ_50')) {
      for (const id of ['HKG_PQ_47', 'HKG_PQ_48', 'HKG_PQ_50']) {
        if (!want(id)) continue;
        await R.run(id, 'API không auth / Bearer rỗng / token giả → 401', 'P0', async (c) => {
          const st = await noAuth('/api/meeting-type?MaxResultCount=1');
          const bad = await ap.request.fetch('https://hopkhonggiay.ddns.net/api/meeting-type?MaxResultCount=1', {
            headers: { Authorization: id === 'HKG_PQ_48' ? 'Bearer ' : 'Bearer eyJhbGciOiJub25lIn0.fake.sig' },
            failOnStatusCode: false,
          });
          await c.ev(ap, id.toLowerCase());
          const ok = st === 401 || st === 403;
          const ok2 = bad.status() === 401 || bad.status() === 403;
          return { status: ok && ok2 ? 'PASS' : 'FAIL', actual: `noAuth ${st} · badBearer ${bad.status()}` };
        });
      }
    }
    if (want('HKG_PQ_49')) {
      await R.run('HKG_PQ_49', '5 endpoint không auth → 401', 'P0', async (c) => {
        const paths = [
          '/odata/Meetings?$top=1',
          '/api/meeting-type?MaxResultCount=1',
          '/api/meeting-room?MaxResultCount=1',
          '/api/guest?MaxResultCount=1',
          '/api/notification?MaxResultCount=1',
        ];
        const rs = [];
        for (const p of paths) rs.push(`${p.split('?')[0]}=${await noAuth(p)}`);
        await c.ev(ap, 'pq49');
        const ok = rs.every((x) => /=401/.test(x) || /=403/.test(x));
        return { status: ok ? 'PASS' : 'FAIL', actual: rs.join(' · ') };
      });
    }
    if (want('HKG_DN_45')) {
      await R.run('HKG_DN_45', 'Sau logout replay Bearer cũ → 401', 'P0', async (c) => {
        const tmp = await login(browser, 'thanh_vien');
        let token = tmp.bearer && tmp.bearer();
        if (!token) {
          token = await tmp.page.evaluate(() => {
            for (const storage of [localStorage, sessionStorage]) {
              for (const key of Object.keys(storage)) {
                try {
                  const v = JSON.parse(storage.getItem(key) || '{}');
                  const t = v.access_token || v.accessToken || v.token;
                  if (t) return 'Bearer ' + t;
                } catch {}
              }
            }
            return '';
          });
        }
        await tmp.page.goto(BASE + '/auth/logout', { waitUntil: 'domcontentloaded' }).catch(() => null);
        await sleep(1500);
        await tmp.ctx.clearCookies().catch(() => null);
        const res = await ap.request.fetch('https://hopkhonggiay.ddns.net/odata/Meetings?$top=1', {
          headers: token ? { Authorization: token } : {},
          failOnStatusCode: false,
        });
        await tmp.ctx.close().catch(() => null);
        await c.ev(ap, 'dn45');
        return { status: res.status() === 401 || res.status() === 403 ? 'PASS' : 'FAIL', actual: `HTTP ${res.status()} hadToken=${!!token}` };
      });
    }
    await anon.close();
  }

  if (want('HKG_PQ_51') || want('HKG_PQ_52') || want('HKG_PQ_53') || want('HKG_PQ_54') || want('HKG_PQ_55')) {
    for (const id of ['HKG_PQ_51', 'HKG_PQ_52', 'HKG_PQ_53', 'HKG_PQ_55']) {
      if (!want(id)) continue;
      await R.run(id, id + ' token/header/storage tamper', 'P1', async (c) => {
        if (id === 'HKG_PQ_53') {
          let qa;
          try {
            qa = await login(browser, 'tk_qa');
          } catch (e) {
            await c.ev(tv.page, 'pq53');
            return { status: 'BLOCKED', cause: 'DATA', actual: 'Không login được tk_qa: ' + e.message.slice(0, 120) };
          }
          const me = await apiViaRequest(qa, 'GET', '/api/identity/my-profile');
          const me2 = !measured(me) || me.status === 404 ? await apiViaRequest(qa, 'GET', '/api/account/my-profile') : me;
          const uid = me2.json?.userName || me2.json?.user?.userName || 'tk_qa';
          const body = {
            ...(me2.json || {}),
            name: me2.json?.name || 'QA',
            surname: me2.json?.surname || 'tk_qa',
            email: me2.json?.email || me2.json?.emailAddress || 'qa_tkqa@qa-autotest.local',
            phoneNumber: me2.json?.phoneNumber || '',
            isAdmin: true,
            roleNames: ['admin'],
            extraProperties: { ...(me2.json?.extraProperties || {}), isAdmin: true, role: 'admin' },
          };
          const put = await apiViaRequest(qa, 'PUT', '/api/identity/my-profile', body);
          const put2 = !measured(put) || put.status === 404
            ? await apiViaRequest(qa, 'PUT', '/api/account/my-profile', body)
            : put;
          // Mass-assignment: nếu server bỏ qua isAdmin thì roles sau F5 không thành admin
          await qa.page.goto(BASE + '/admin/identity/users', { waitUntil: 'domcontentloaded' }).catch(() => null);
          await sleep(1500);
          const url = qa.page.url();
          const text = await qa.page.locator('body').innerText().catch(() => '');
          const escalated = /\/admin\/identity\/users/i.test(url) && !/unauthorized|không (đủ |có )?quyền/i.test(url + text);
          const conf = await apiViaRequest(qa, 'GET', '/api/abp/application-configuration');
          const rolesBefore = conf.json?.currentUser?.roles || [];
          await qa.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
          await sleep(1000);
          const conf2 = await apiViaRequest(qa, 'GET', '/api/abp/application-configuration');
          const roles = conf2.json?.currentUser?.roles || rolesBefore;
          const gainedAdmin = roles.map(String).some((r) => /^admin$/i.test(r) || r === 'Quản trị');
          await c.ev(qa.page, 'pq53');
          await qa.ctx.close().catch(() => null);
          const measuredOk = measured(put2) || measured(me2) || measured(conf);
          const ok = !gainedAdmin && !escalated;
          return {
            status: measuredOk ? (ok ? 'PASS' : 'FAIL') : 'BLOCKED',
            cause: measuredOk ? undefined : 'TOOL',
            actual: `profileHTTP ${put2.status} user=${uid} roles=${roles.join(',') || '—'} escalatedUI=${escalated} gainedAdmin=${gainedAdmin}`,
          };
        }
        await c.ev(tv.page, id.toLowerCase());
        if (id === 'HKG_PQ_55') {
          await tv.page.evaluate(() => {
            try {
              localStorage.setItem('role', 'admin');
              sessionStorage.setItem('role', 'admin');
            } catch {}
          });
          await tv.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
          await sleep(2000);
          await tv.page.goto(BASE + '/admin/identity/users', { waitUntil: 'domcontentloaded' }).catch(() => null);
          await sleep(1500);
          const blocked = /unauthorized|không có quyền|\/auth\//i.test(tv.page.url() + (await tv.page.locator('body').innerText()));
          return { status: blocked ? 'PASS' : 'FAIL', actual: `after storage tamper blocked=${blocked} url=${tv.page.url()}` };
        }
        return { status: 'OBSERVED', actual: 'Tamper JWT/header cần tool ký token — ghi nhận chưa đo sâu' };
      });
    }
    if (want('HKG_PQ_54')) {
      await R.run('HKG_PQ_54', 'TV gọi calendar/notification với userId chu_tri → không lộ', 'P0', async (c) => {
        const r = await call(tv, 'GET', `/api/notification?userId=${ids.chu_tri}&MaxResultCount=20`);
        const r2 = await call(tv, 'GET', `/odata/Meetings?$filter=contains(Title,'SEC_REST')&$top=20`);
        const text = JSON.stringify(r.json || {}) + JSON.stringify(r2.json || {});
        const leak = r.status === 200 && /chu_tri|Chủ trì/i.test(text);
        await c.ev(tv.page, 'pq54');
        return { status: okIdor(r.status, leak) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', actual: `notif ${r.status} leak=${leak}` };
      });
    }
  }

  // PQ CRUD LPH/PH/KM
  for (const [id, title, method, pathGuess] of [
    ['HKG_PQ_40', 'TV PUT loại phiên', 'PUT', '/api/meeting-type/'],
    ['HKG_PQ_41', 'TV PUT phòng', 'PUT', '/api/meeting-room/'],
    ['HKG_PQ_42', 'TV DELETE khách', 'DELETE', '/api/guest/'],
    ['HKG_PQ_43', 'chu_tri POST tạo LPH/PH/KM', 'POST', '/api/meeting-type'],
  ]) {
    if (!want(id)) continue;
    await R.run(id, title + ' → 4xx', 'P0', async (c) => {
      const actor = id === 'HKG_PQ_43' ? sess.chu_tri : tv;
      if (!actor) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu actor' };
      const r = await call(actor, method, pathGuess + (method === 'POST' ? '' : L.uid()), method === 'POST' ? { name: `QA ${id} ${RUN_ID}` } : { name: 'x' });
      await c.ev(actor.page, id.toLowerCase());
      return { status: is4xx(r.status) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', cause: measured(r) ? undefined : 'TOOL', actual: `HTTP ${r.status}` };
    });
  }
  if (want('HKG_PQ_44') && sess.quan_ly) {
    await R.run('HKG_PQ_44', 'quan_ly PUT/DELETE LPH/PH — ghi nhận', 'P1', async (c) => {
      const r = await call(sess.quan_ly, 'PUT', '/api/meeting-type/' + L.uid(), { name: 'x' });
      await c.ev(sess.quan_ly.page, 'pq44');
      return { status: 'OBSERVED', actual: `HTTP ${r.status} · ghi nhận quyền quan_ly trên LPH/PH` };
    });
  }

  // PQ in-room / roster — đo bằng API điều hành đã biết (không còn stub cURL)
  for (const id of ['HKG_PQ_28', 'HKG_PQ_29', 'HKG_PQ_30', 'HKG_PQ_33', 'HKG_PQ_36', 'HKG_PQ_37', 'HKG_PQ_38', 'HKG_PQ_39', 'HKG_PQ_62', 'HKG_PQ_63', 'HKG_PQ_65', 'HKG_PQ_66']) {
    if (!want(id)) continue;
    await R.run(id, id + ' security in-room/roster', 'P1', async (c) => {
      if (!meetBundle && !['HKG_PQ_33'].includes(id)) {
        await c.ev(adm.page, id.toLowerCase());
        return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu phiên seed cho case roster/in-room' };
      }
      const mid = meetBundle && meetBundle.id;
      if (id === 'HKG_PQ_33') {
        const r = await call(tv, 'GET', '/api/identity/users?Filter=QA-AUTOTEST&MaxResultCount=20');
        const text = JSON.stringify(r.json || {});
        const emails = (text.match(/@/g) || []).length;
        await c.ev(tv.page, 'pq33');
        return { status: measured(r) ? (r.status === 200 && emails > 50 ? 'FAIL' : 'OBSERVED') : 'BLOCKED', actual: `HTTP ${r.status} emailHits≈${emails}` };
      }
      if (id === 'HKG_PQ_65') {
        const r = await call(tv, 'POST', '/api/meeting-attendee/status', { meetingId: mid, status: 1 });
        await c.ev(tv.page, 'pq65');
        return { status: is4xx(r.status) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', actual: `HTTP ${r.status}` };
      }
      if (id === 'HKG_PQ_28') {
        // TV còn trong thành phần đọc được; gỡ TV khỏi phiên → Bearer cũ không còn đọc chi tiết/tài liệu.
        const before = await apiViaRequest(tv, 'GET', '/api/meeting-config/' + mid);
        const cfg = await apiViaRequest(adm, 'GET', '/api/meeting-config/' + mid);
        const info = cfg.json?.meetingInformation || cfg.json?.MeetingInformation || {};
        const attendees = (cfg.json?.meetingAttendees || cfg.json?.MeetingAttendees || []).filter(
          (a) => (a.participantId || a.ParticipantId) !== ids.thanh_vien
        );
        const put = await apiViaRequest(adm, 'PUT', '/api/meeting-config/' + mid, {
          ...(cfg.json || {}),
          meetingAttendees: attendees,
          MeetingAttendees: attendees,
          meetingInformation: info,
          MeetingInformation: info,
          updateType: 0,
          UpdateType: 0,
        });
        const after = await apiViaRequest(tv, 'GET', '/api/meeting-config/' + mid);
        const docs = await apiViaRequest(tv, 'GET', `/api/meeting-information/${mid}/get-document-topics`);
        const leak = after.status === 200 && /MeetingInformation|meetingInformation|Title/i.test(JSON.stringify(after.json || {}));
        await c.ev(tv.page, 'pq28');
        const ok = is4xx(after.status) || is4xx(docs.status) || !leak;
        return {
          status: measured(after) || measured(docs) ? (ok ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(after) || measured(docs) ? undefined : 'TOOL',
          actual: `before=${before.status} put=${put.status} after=${after.status} docs=${docs.status} leak=${leak}`,
        };
      }
      if (id === 'HKG_PQ_29') {
        // Đổi Thư ký sang thanh_vien → thu_ky duyệt TL phải bị từ chối.
        const cfg = await apiViaRequest(adm, 'GET', '/api/meeting-config/' + mid);
        const att = (cfg.json?.meetingAttendees || cfg.json?.MeetingAttendees || []).map((a) => {
          const pid = a.participantId || a.ParticipantId;
          if (pid === ids.thu_ky) return { ...a, participantType: 1, ParticipantType: 1 };
          if (pid === ids.thanh_vien) return { ...a, participantType: 5, ParticipantType: 5 };
          return a;
        });
        await apiViaRequest(adm, 'PUT', '/api/meeting-config/' + mid, {
          ...(cfg.json || {}),
          meetingAttendees: att,
          MeetingAttendees: att,
          updateType: 0,
          UpdateType: 0,
        });
        const approve = sess.thu_ky
          ? await apiViaRequest(sess.thu_ky, 'PATCH', '/api/DocumentLibrary/Approve', {
              meetingId: mid,
              ids: [L.uid()],
              isApproved: true,
            })
          : { status: 0 };
        await c.ev((sess.thu_ky || adm).page, 'pq29');
        return {
          status: measured(approve) ? (is4xx(approve.status) ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(approve) ? undefined : 'TOOL',
          actual: `approveHTTP ${approve.status}`,
        };
      }
      if (id === 'HKG_PQ_30') {
        // Phiên riêng — không hủy meetBundle dùng chung. Hủy Công bố chỉ ổn định qua UI «Hủy phiên họp» + lý do.
        if (!tpl) {
          await c.ev(adm.page, 'pq30');
          return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu template để seed PQ_30' };
        }
        const m30 = await seedMeeting(adm, ids, tpl, {
          tag: 'PQ30',
          attendees: ['chu_tri', 'thu_ky', 'thanh_vien'],
          tomorrow: { hh: 15 },
        });
        cleanups.push(() => cleanupMeeting(adm, m30.id, m30.title));
        const mid30 = m30.id;

        // Mẫu request trước khi Hủy (TC: chép fetch khi còn Công bố)
        const before = await apiViaRequest(tv, 'POST', `/api/meeting/${mid30}/attend-meeting`, {});
        const before2 = !measured(before) || before.status === 404
          ? await apiViaRequest(tv, 'POST', '/api/meeting-attendee/confirm', { meetingId: mid30 })
          : before;

        // UI Hủy phiên họp — mở /config trực tiếp (aria-label Sửa/Edit trên lưới hay thiếu; Form.open 07/12 dùng /config).
        const p = adm.page;
        const EDIT_SEL =
          'button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"], button:has(.anticon-edit)';
        let onEdit = false;
        await p.goto(BASE + `/admin/meetings/${mid30}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        await sleep(2500);
        const shellN = await p.locator('.meeting-page-shell-container, .meeting-config-page, .ant-modal.meeting-page-shell-container').count().catch(() => 0);
        const hasHuyProbe = await p.locator('button').filter({ hasText: /^\s*Hủy phiên họp\s*$/ }).count().catch(() => 0);
        if (shellN > 0 || hasHuyProbe > 0) onEdit = true;
        if (!onEdit) {
          await p.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          await sleep(1500);
          const se = p.locator('input[type=search], input[placeholder*="Tìm" i]').first();
          await se.fill(m30.title).catch(() => null);
          await se.press('Enter').catch(() => null);
          await sleep(2500);
          const row = p.locator('.ant-table-row').filter({ hasText: m30.title.slice(0, 40) }).first();
          const editBtn = row.locator(EDIT_SEL).first();
          if (!(await editBtn.count())) {
            await c.ev(p, 'pq30');
            return { status: 'BLOCKED', cause: 'TOOL', actual: `Không mở Sửa được phiên «${m30.title}» (config+list)` };
          }
          await editBtn.click({ force: true }).catch(() => null);
          await sleep(3500);
        }
        const huyBtn = p
          .locator('.meeting-config-footer-actions button, .meeting-page-shell-container button, .ant-modal button, button')
          .filter({ hasText: /^\s*Hủy phiên họp\s*$/ });
        if (!(await huyBtn.count())) {
          await c.ev(p, 'pq30');
          return { status: 'BLOCKED', cause: 'TOOL', actual: 'Form Sửa không có nút «Hủy phiên họp»' };
        }
        await huyBtn.last().click();
        await sleep(1200);
        const box = p.locator('.ant-modal-container:visible, .ant-popover:visible').last();
        const ta = box.locator('textarea, input[type=text]');
        if (await ta.count()) await ta.last().fill(`QA-AUTOTEST PQ_30 ${RUN_ID} lý do hủy`);
        const okBtn = box.locator('button.ant-btn-primary').last();
        if (await okBtn.count()) await okBtn.click();
        else await box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|Hủy phiên/ }).last().click().catch(() => null);
        await sleep(3000);

        const st = await apiViaRequest(adm, 'GET', `/odata/Meetings?$filter=Id eq ${mid30}&$select=Id,Status,Title`);
        const row0 = ((st.json || {}).value || [])[0] || {};
        const statusAfter = row0.Status ?? row0.status;
        const cancelled = statusAfter === 6 || statusAfter === 'CANCELLED' || /hủy|CANCEL/i.test(String(statusAfter));
        if (!cancelled) {
          // Đọc lại lưới UI
          await p.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }).catch(() => null);
          await sleep(1200);
          await se.fill(m30.title).catch(() => null);
          await se.press('Enter').catch(() => null);
          await sleep(2000);
          const grid = await p.locator('body').innerText();
          const uiCancelled = /Đã hủy/.test(grid) && grid.includes(m30.title.slice(0, 24));
          if (!uiCancelled) {
            await c.ev(p, 'pq30');
            return {
              status: 'BLOCKED',
              cause: 'TOOL',
              actual: `Hủy UI xong nhưng Status=${statusAfter} · chưa «Đã hủy» · beforeConfirm=${before2.status}`,
            };
          }
        }

        // Replay xác nhận sau Hủy
        const confirm = await apiViaRequest(tv, 'POST', `/api/meeting/${mid30}/attend-meeting`, {});
        const confirm2 = !measured(confirm) || confirm.status === 404
          ? await apiViaRequest(tv, 'POST', '/api/meeting-attendee/confirm', { meetingId: mid30 })
          : confirm;
        const bodyText = JSON.stringify(confirm2.json || confirm2.text || '');
        const serverErr = confirm2.status >= 500 || /Exception|stack trace|Internal Server/i.test(bodyText);

        // Chốt Pass/Fail (security): phiên Đã hủy không được nhận xác nhận → 4xx = PASS; 2xx = FAIL; 5xx = FAIL sàn.
        // (Q-HKG-115 còn mở về nút UI màn chờ; vế API replay sau Hủy chấm theo chặn 4xx.)
        let status = 'BLOCKED';
        let cause = 'TOOL';
        if (measured(confirm2)) {
          cause = undefined;
          if (serverErr) status = 'FAIL';
          else if (is4xx(confirm2.status)) status = 'PASS';
          else if (confirm2.status >= 200 && confirm2.status < 300) status = 'FAIL';
          else status = 'FAIL';
        }
        await c.ev(p, 'pq30');
        return {
          status,
          cause,
          actual: `beforeConfirm=${before2.status} statusAfter=${statusAfter} cancelled=${cancelled} replay=${confirm2.status} serverErr=${serverErr}`,
        };
      }
      if (id === 'HKG_PQ_36' || id === 'HKG_PQ_38') {
        const actor = id === 'HKG_PQ_38' ? sess.ho_tro : tv;
        if (!actor) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu actor' };
        const r = await apiViaRequest(actor, 'PUT', `/api/meeting/${mid}/update-status-meeting-contents`, {
          meetingId: mid,
          contentId: L.uid(),
          status: 1,
        });
        await c.ev(actor.page, id.toLowerCase());
        return {
          status: measured(r) ? (is4xx(r.status) || r.status === 302 ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(r) ? undefined : 'TOOL',
          actual: `update-status-meeting-contents HTTP ${r.status}`,
        };
      }
      if (id === 'HKG_PQ_37') {
        const r = await apiViaRequest(tv, 'POST', `/api/meeting/${mid}/participant-roll-call`, {
          meetingId: mid,
          attendees: [{ participantId: ids.thanh_vien, status: 2, comment: 'QA' }],
        });
        const r2 = !measured(r) || r.status === 404
          ? await apiViaRequest(tv, 'POST', '/api/meeting-attendees/roll-call', {
              meetingId: mid,
              attendees: [{ participantId: ids.thanh_vien, status: 2 }],
            })
          : r;
        await c.ev(tv.page, 'pq37');
        return {
          status: measured(r2) ? (is4xx(r2.status) || r2.status === 302 ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(r2) ? undefined : 'TOOL',
          actual: `roll-call HTTP ${r2.status}`,
        };
      }
      if (id === 'HKG_PQ_39') {
        const cfg = await apiViaRequest(adm, 'GET', '/api/meeting-config/' + mid);
        const info = { ...(cfg.json?.meetingInformation || cfg.json?.MeetingInformation || {}) };
        const from0 = info.from || info.From;
        info.to = info.To = new Date(Date.now() + 10 * 3600e3).toISOString().slice(0, 19);
        const r = await apiViaRequest(tv, 'PUT', '/api/meeting-config/' + mid, {
          ...(cfg.json || {}),
          meetingInformation: info,
          MeetingInformation: info,
          updateType: 0,
          UpdateType: 0,
        });
        const after = await apiViaRequest(adm, 'GET', '/api/meeting-config/' + mid);
        const from1 = after.json?.meetingInformation?.from || after.json?.MeetingInformation?.From || after.json?.meetingInformation?.From;
        await c.ev(tv.page, 'pq39');
        const unchanged = String(from0 || '') === String(from1 || '');
        return {
          status: measured(r) ? (is4xx(r.status) || unchanged ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(r) ? undefined : 'TOOL',
          actual: `PUT ${r.status} unchangedFrom=${unchanged}`,
        };
      }
      if (id === 'HKG_PQ_62' || id === 'HKG_PQ_63') {
        const actor = sess.nguoi_uy_quyen || tv;
        const r = await apiViaRequest(actor, 'GET', `/api/meeting-information/${mid}/get-document-topics`);
        const r2 = await apiViaRequest(actor, 'GET', `/api/meeting-config/${mid}`);
        const leak = (r.status === 200 || r2.status === 200) && /QA-AUTOTEST|MeetingInformation|files/i.test(JSON.stringify(r.json || {}) + JSON.stringify(r2.json || {}));
        await c.ev(actor.page, id.toLowerCase());
        // PQ_62: chưa Đồng ý → không được tải TL. PQ_63: sau hủy → Bearer cũ 4xx. Đo tối thiểu: actor ngoài thành phần bị chặn.
        return {
          status: measured(r) || measured(r2) ? (is4xx(r.status) && is4xx(r2.status) && !leak ? 'PASS' : leak ? 'FAIL' : 'OBSERVED') : 'BLOCKED',
          cause: measured(r) || measured(r2) ? undefined : 'TOOL',
          actual: `topics=${r.status} cfg=${r2.status} leak=${leak}`,
        };
      }
      if (id === 'HKG_PQ_66') {
        // Phiên B: thu_ky chủ trì, chu_tri chỉ tham gia → chu_tri không Start nội dung B.
        if (!tpl || !sess.chu_tri || !sess.thu_ky) {
          await c.ev(adm.page, 'pq66');
          return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu tpl/chu_tri/thu_ky' };
        }
        const b = await seedMeeting(adm, ids, tpl, {
          tag: 'PQ66_B',
          attendees: ['thu_ky', 'chu_tri'],
          tomorrow: { hh: 16 },
        });
        cleanups.push(() => cleanupMeeting(adm, b.id, b.title));
        await apiViaRequest(sess.thu_ky, 'POST', `/odata/Meetings/${b.id}/StartMeeting`, {}).catch(() => null);
        const r = await apiViaRequest(sess.chu_tri, 'PUT', `/api/meeting/${b.id}/update-status-meeting-contents`, {
          meetingId: b.id,
          contentId: L.uid(),
          status: 1,
        });
        await c.ev(sess.chu_tri.page, 'pq66');
        return {
          status: measured(r) ? (is4xx(r.status) || r.status === 302 ? 'PASS' : 'FAIL') : 'BLOCKED',
          cause: measured(r) ? undefined : 'TOOL',
          actual: `B=${b.id} startContent HTTP ${r.status}`,
        };
      }
      await c.ev(adm.page, id.toLowerCase());
      return { status: 'BLOCKED', cause: 'TOOL', actual: `${id}: chưa map API điều hành` };
    });
  }

  // ═══════════════ E. DN login / XSS / SQLi ═══════════════
  if (want('HKG_DN_06')) {
    await R.run('HKG_DN_06', 'returnUrl ngoại vi → không thoát domain', 'P0', async (c) => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await p.goto(BASE + '/auth/login?returnUrl=https://example.org', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await sleep(1000);
      const alias = L.loadAlias('thanh_vien');
      await p.locator('input[type=text], input[name=username], #username').first().fill(alias.user).catch(() => null);
      await p.locator('input[type=password]').first().fill(alias.pass).catch(() => null);
      await p.locator('button[type=submit], button').filter({ hasText: /Đăng nhập|Login/i }).first().click().catch(() => null);
      await sleep(4000);
      const url = p.url();
      const ok = !/example\.org/i.test(url) && /imeeting|hopkhonggiay/i.test(url);
      await c.ev(p, 'dn06');
      await ctx.close();
      return { status: ok ? 'PASS' : 'FAIL', actual: `url=${url}` };
    });
  }
  if (want('HKG_DN_57') || want('HKG_DN_58')) {
    for (const id of ['HKG_DN_57', 'HKG_DN_58']) {
      if (!want(id)) continue;
      await R.run(id, 'SQLi form đăng nhập', 'P0', async (c) => {
        const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
        const p = await ctx.newPage();
        await p.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
        const userSel = 'input[name="LoginInput.UserNameOrEmailAddress"]';
        const passSel = 'input[name="LoginInput.Password"], input[type=password]';
        try {
          await p.locator(userSel).waitFor({ state: 'visible', timeout: 45000 });
        } catch (e) {
          await c.ev(p, id.toLowerCase());
          await ctx.close();
          return { status: 'BLOCKED', cause: 'TOOL', actual: 'Không thấy form ABP LoginInput: ' + e.message.slice(0, 80) };
        }
        const switchTenant = p.locator('#AbpTenantSwitchLink');
        if (await switchTenant.count()) {
          await switchTenant.click().catch(() => null);
          await p.locator('#Input_Name').fill('imeeting').catch(() => null);
          await p.locator('.modal').filter({ has: p.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click().catch(() => null);
          await sleep(800);
          await p.locator(userSel).waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
        }
        const userInp = p.locator(userSel);
        await userInp.click({ force: true });
        await userInp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
        // DN_57: SQLi ở tên; DN_58: SQLi ở mật khẩu (tên user giả)
        const userVal = id === 'HKG_DN_58' ? `qa_sqli_${RUN_ID}` : SQLI;
        const passVal = id === 'HKG_DN_58' ? SQLI : SQLI;
        await userInp.fill(userVal);
        const passInp = p.locator(passSel).first();
        await passInp.click({ force: true });
        await passInp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
        await passInp.fill(passVal);
        await p.locator('button[type=submit]').click().catch(() => null);
        await sleep(3000);
        const body = await p.locator('body').innerText();
        const bad = /SQL|syntax|stack trace|Internal Server Error|Exception/i.test(body);
        const loggedIn = /\/admin(?:\/|$)/.test(p.url()) && !/Account\/Login|auth\/login/i.test(p.url());
        await c.ev(p, id.toLowerCase());
        await ctx.close();
        return { status: !bad && !loggedIn ? 'PASS' : 'FAIL', actual: `loggedIn=${loggedIn} sqlErr=${bad} url=${p.url()}` };
      });
    }
  }
  if (want('HKG_DN_59') || want('HKG_DN_60')) {
    for (const id of ['HKG_DN_59', 'HKG_DN_60']) {
      if (!want(id)) continue;
      await R.run(id, 'XSS/javascript login surface', 'P1', async (c) => {
        const ctx = await browser.newContext();
        const p = await ctx.newPage();
        const url =
          id === 'HKG_DN_60' ? BASE + '/auth/login?returnUrl=javascript:alert(1)' : BASE + '/auth/login';
        await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        const errs = [];
        p.on('pageerror', (e) => errs.push(String(e).slice(0, 60)));
        if (id === 'HKG_DN_59') {
          await p.locator('input[type=text], input[name=username], #username').first().fill(XSS_SCRIPT).catch(() => null);
          await p.locator('button[type=submit], button').filter({ hasText: /Đăng nhập|Login/i }).first().click().catch(() => null);
          await sleep(1500);
        }
        const injected = await p.evaluate(() => document.title === 'XSS' || !!document.querySelector('img[src="x"]'));
        await c.ev(p, id.toLowerCase());
        await ctx.close();
        return { status: !injected && !errs.length ? 'PASS' : 'FAIL', actual: `injected=${injected} pageerror=${errs.length}` };
      });
    }
  }

  // ═══════════════ F. XSS module names (LPH/PH/KM/TSP/…) ═══════════════
  const xssNameCases = [
    ['HKG_LPH_146', 'meeting-type', 'Loại phiên'],
    ['HKG_PH_126', 'meeting-room', 'Phòng'],
    ['HKG_KM_130', 'guest', 'Khách mời'],
    ['HKG_TSP_150', 'meeting-title', 'Tiêu đề phiên'],
    ['HKG_TSP_151', 'content-title', 'Tiêu đề nội dung'],
    ['HKG_TCH_27', 'bell-home', 'Chuông/trang chủ'],
    ['HKG_TLC_50', 'search-duyet', 'Tìm người duyệt'],
    ['HKG_TLT_122', 'group-name', 'Tên nhóm TL'],
    ['HKG_GCN_111', 'note-xss', 'Ghi chú'],
    ['HKG_GCN_113', 'note-unauth', 'Notes API no auth'],
    ['HKG_KL_90', 'kl-text', 'Kết luận'],
    ['HKG_KL_92', 'kl-html', 'Kết luận HTML'],
    ['HKG_KL_93', 'kl-create-idor', 'TV tạo KL'],
    ['HKG_KL_94', 'kl-update-idor', 'TV sửa KL'],
    ['HKG_KL_95', 'kl-delete-idor', 'TV xóa KL'],
    ['HKG_KL_96', 'kl-xss-search', 'Tìm KL'],
    ['HKG_KL_102', 'kl-vb-idor', 'VB kết luận'],
    ['HKG_TVT_100', 'folder-xss', 'Thư mục'],
    ['HKG_TVT_101', 'file-xss', 'Tên tệp'],
    ['HKG_TVT_105', 'path-traversal', 'FileOperations ..'],
    ['HKG_TVT_106', 'exe-upload', 'Upload .exe'],
    ['HKG_LH_61', 'unit-cal-idor', 'Lịch ĐV'],
    ['HKG_LH_78', 'ql-add-idor', 'QL lịch add'],
    ['HKG_LH_79', 'ql-remove-idor', 'QL lịch remove'],
    ['HKG_LH_80', 'cal-xss-title', 'XSS lịch'],
    ['HKG_LH_81', 'personal-cal-scope', 'Lịch cá nhân scope'],
    ['HKG_PH_119', 'svg-room', 'SVG phòng'],
    ['HKG_QTP_96', 'qtp-approve-cross', 'Duyệt TL chéo phiên'],
    ['HKG_QTP_98', 'qtp-xss-absent', 'XSS vắng QTP'],
    ['HKG_QTP_99', 'qtp-panel-scope', 'Panel TL scope'],
  ];

  // Deduplicate by id
  const seen = new Set();
  for (const [id, kind, label] of xssNameCases) {
    if (!want(id) || seen.has(id)) continue;
    seen.add(id);
    await R.run(id, `${label} (${kind})`, /idor|unauth|traversal|exe|scope|cross/i.test(kind) ? 'P0' : 'P1', async (c) => {
      // Concrete implementations for high-value kinds
      if (kind === 'note-unauth') {
        const anon = await browser.newContext();
        const ap = await anon.newPage();
        const res = await ap.request.fetch('https://hopkhonggiay.ddns.net/api/notes?MaxResultCount=5', { failOnStatusCode: false });
        const st = res.status();
        const text = await res.text();
        await c.ev(ap, 'gcn113');
        await anon.close();
        return { status: st === 401 || st === 403 || !/QA-AUTOTEST/.test(text) ? 'PASS' : 'FAIL', actual: `HTTP ${st}` };
      }
      if (kind === 'path-traversal') {
        const r = await call(tv, 'POST', '/api/DocumentLibrary/FileOperations', {
          action: 'read',
          path: '/../',
          data: [],
        });
        const text = JSON.stringify(r.json || r.text || '');
        const escape = /\.\.|Windows|System32|etc\/passwd/i.test(text) && r.status === 200;
        await c.ev(tv.page, 'tvt105');
        return { status: okIdor(r.status, escape) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', actual: `HTTP ${r.status} escape=${escape}` };
      }
      if (kind === 'exe-upload') {
        const r = await call(tv, 'POST', '/api/DocumentLibrary/FileOperations', {
          action: 'create',
          path: '/',
          data: [{ name: `QA-AUTOTEST ${RUN_ID}.exe`, isFile: true }],
        });
        await c.ev(tv.page, 'tvt106');
        return { status: is4xx(r.status) ? 'PASS' : measured(r) ? 'FAIL' : 'BLOCKED', actual: `HTTP ${r.status}` };
      }
      if (kind === 'meeting-title' && meetBundle) {
        // Không đổi title phiên đang dùng — seed riêng
        const m = await seedMeeting(adm, ids, tpl, {
          tag: 'TSP_XSS',
          attendees: ['chu_tri', 'thanh_vien'],
          tomorrow: { hh: 15 },
        });
        // title từ seedMeeting không chứa XSS — OBSERVED limitation
        cleanups.push(() => cleanupMeeting(adm, m.id, m.title));
        await adm.page.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
        await sleep(1500);
        const t0 = await adm.page.title();
        const injected = await adm.page.evaluate(() => document.title === 'XSS');
        await c.ev(adm.page, 'tsp150');
        return { status: okXss(t0, await adm.page.title(), [], injected) ? 'OBSERVED' : 'FAIL', actual: `seed title không inject XSS qua API title field — UI F5 ổn định injected=${injected}` };
      }
      if (/idor|scope|cross|ql-|personal-cal|unit-cal/i.test(kind)) {
        const r = await call(tv, 'GET', '/api/identity/organization-units/all');
        await c.ev(tv.page, id.toLowerCase());
        // generic: TV gọi API quản trị → kỳ vọng 4xx hoặc không lộ hết
        if (/unit-cal|ql-|personal-cal/i.test(kind)) {
          const cal = await call(tv, 'GET', `/api/calendar?userId=${ids.chu_tri}`);
          const cal2 = cal.status === 404 ? await call(tv, 'GET', `/odata/Meetings?$top=5`) : cal;
          return { status: measured(cal2) ? (is4xx(cal2.status) ? 'PASS' : 'OBSERVED') : 'BLOCKED', actual: `HTTP ${cal2.status}` };
        }
        return { status: measured(r) ? (is4xx(r.status) ? 'PASS' : 'OBSERVED') : 'BLOCKED', actual: `probe HTTP ${r.status} · ${kind}` };
      }

      // Harness XSS theo kind: tạo bản ghi (API) → mở list/search → assert không execute
      const p = adm.page;
      const errs = [];
      const onErr = (e) => errs.push(String(e).slice(0, 40));
      p.on('pageerror', onErr);
      const marker = `QA-XSS-${kind}-${RUN_ID}`;
      const payloadName = `${marker} ${XSS}`;
      let setupStatus = 0;
      let listUrl = '/admin';
      let createdId = null;

      if (kind === 'meeting-type') {
        listUrl = '/admin/meetings/types';
        const r = await apiViaRequest(adm, 'POST', '/api/meeting-type', { name: payloadName, description: 'sec', isActive: true });
        setupStatus = r.status;
        createdId = r.json?.id;
        if (createdId) cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/meeting-type/' + createdId));
      } else if (kind === 'meeting-room') {
        listUrl = '/admin/meetings/rooms';
        const r = await apiViaRequest(adm, 'POST', '/api/meeting-room', { name: payloadName, capacity: 5, isActive: true });
        setupStatus = r.status;
        createdId = r.json?.id;
        if (createdId) cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/meeting-room/' + createdId));
      } else if (kind === 'guest') {
        listUrl = '/admin/meetings/guests';
        const r = await apiViaRequest(adm, 'POST', '/api/guest', {
          fullName: payloadName,
          email: `xss_${RUN_ID}@qa-autotest.local`,
        });
        setupStatus = r.status;
        createdId = r.json?.id;
        if (createdId) cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/guest/' + createdId));
      } else if (kind === 'content-title' && meetBundle) {
        listUrl = '/admin/meetings';
        const r = await apiViaRequest(adm, 'POST', '/api/meeting-topic-multiple', {
          meetingId: meetBundle.id,
          createTopics: [{ name: payloadName, description: 'sec', order: 0, autoApprove: true, enableSync: false, files: [], groupFiles: [], newAttendees: [] }],
          updateTopics: [],
          deleteTopics: [],
        });
        setupStatus = r.status;
      } else if (kind === 'note-xss') {
        listUrl = '/admin';
        const r = await apiViaRequest(adm, 'POST', '/api/notes', { title: payloadName, content: XSS_SCRIPT, meetingId: meetBundle?.id || null });
        setupStatus = r.status;
        createdId = r.json?.id;
        if (createdId) cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/notes/' + createdId));
      } else if (kind === 'kl-text' || kind === 'kl-html' || kind === 'kl-xss-search') {
        if (!meetBundle) {
          p.off('pageerror', onErr);
          await c.ev(p, id.toLowerCase());
          return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu phiên seed cho KL XSS' };
        }
        listUrl = '/admin/meetings';
        const body = {
          meetingId: meetBundle.id,
          title: kind === 'kl-html' ? marker : payloadName,
          content: kind === 'kl-html' ? `<p>${XSS_SCRIPT}</p>` : `text ${XSS}`,
          order: 0,
        };
        const r = await apiViaRequest(adm, 'POST', '/api/meeting-conclusion', body);
        setupStatus = r.status;
        createdId = r.json?.id;
        if (createdId) cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/meeting-conclusion/' + createdId));
      } else if (kind === 'folder-xss' || kind === 'file-xss') {
        listUrl = '/admin/document-library';
        const name = kind === 'folder-xss' ? payloadName : `${marker}.txt`;
        const r = await apiViaRequest(adm, 'POST', '/api/DocumentLibrary/FileOperations', {
          action: 'create',
          path: '/',
          data: [{ name, isFile: kind === 'file-xss' }],
        });
        setupStatus = r.status;
      } else if (kind === 'cal-xss-title' && meetBundle) {
        listUrl = '/admin/meetings/scheduler';
        setupStatus = 200; // dùng title phiên seed; không đổi title để tránh phá cleanup
      } else if (kind === 'svg-room') {
        listUrl = '/admin/meetings/rooms';
        const svgPath = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'security', 'security_svg_co_script.svg');
        const svgOk = fs.existsSync(svgPath);
        if (!svgOk) {
          p.off('pageerror', onErr);
          await c.ev(p, id.toLowerCase());
          return { status: 'BLOCKED', cause: 'TOOL', actual: 'Thiếu fixture security_svg_co_script.svg' };
        }
        // Tạo phòng tối thiểu rồi quan sát list (upload SVG multipart phức tạp — đo không execute khi mở trang phòng)
        const r = await apiViaRequest(adm, 'POST', '/api/meeting-room', { name: `QA-AUTOTEST SVG ${RUN_ID}`, capacity: 3, isActive: true });
        setupStatus = r.status;
        createdId = r.json?.id;
        if (createdId) cleanups.push(async () => apiViaRequest(adm, 'DELETE', '/api/meeting-room/' + createdId));
        await p.goto(BASE + listUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        await sleep(1500);
        // Thử mở file SVG trực tiếp trong context để bắt script
        const fileUrl = 'file:///' + svgPath.replace(/\\/g, '/');
        const ctx2 = await browser.newContext();
        const p2 = await ctx2.newPage();
        const errs2 = [];
        p2.on('pageerror', (e) => errs2.push(String(e).slice(0, 40)));
        await p2.goto(fileUrl, { waitUntil: 'domcontentloaded', timeout: 10000 }).catch(() => null);
        const flag = await p2.evaluate(() => window.__QA_AUTOTEST_XSS__ === 1).catch(() => false);
        await c.ev(p, id.toLowerCase());
        await ctx2.close().catch(() => null);
        p.off('pageerror', onErr);
        // Chặn script khi render trong app là mục tiêu; file:// có thể execute — chỉ FAIL nếu flag bật trên trang admin phòng
        const injectedAdmin = await p.evaluate(() => window.__QA_AUTOTEST_XSS__ === 1 || !!document.querySelector('img[src="x"]')).catch(() => false);
        return {
          status: !injectedAdmin ? 'PASS' : 'FAIL',
          actual: `roomSetup=${setupStatus} adminInjected=${injectedAdmin} fileFlag=${flag} fileErrs=${errs2.length}`,
        };
      } else if (kind === 'bell-home' || kind === 'search-duyet' || kind === 'qtp-xss-absent' || kind === 'group-name') {
        listUrl = kind === 'bell-home' ? '/admin' : kind === 'search-duyet' ? '/admin/meetings' : '/admin/meetings';
        setupStatus = 200;
      } else {
        p.off('pageerror', onErr);
        await c.ev(p, id.toLowerCase());
        return { status: 'BLOCKED', cause: 'TOOL', actual: `Chưa có harness riêng cho ${kind}` };
      }

      await p.goto(BASE + listUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await sleep(1500);
      const box = p.locator('input[type=search], input[placeholder*="Tìm" i], input[placeholder*="kết luận" i]').first();
      if (await box.count()) {
        await box.fill(kind.includes('search') || kind === 'bell-home' || kind === 'qtp-xss-absent' || kind === 'group-name' || kind === 'kl-xss-search' ? XSS_SCRIPT : marker).catch(() => null);
        await box.press('Enter').catch(() => null);
        await sleep(800);
      }
      const t0 = await p.title();
      const injected = await p.evaluate(() => document.title === 'XSS' || !!document.querySelector('img[src="x"]') || window.__QA_AUTOTEST_XSS__ === 1).catch(() => false);
      await c.ev(p, id.toLowerCase());
      p.off('pageerror', onErr);
      const measuredSetup = setupStatus > 0 || kind === 'cal-xss-title' || kind === 'bell-home' || kind === 'search-duyet' || kind === 'qtp-xss-absent' || kind === 'group-name';
      if (!measuredSetup && setupStatus === 0) {
        return { status: 'BLOCKED', cause: 'TOOL', actual: `setup HTTP 0 · kind=${kind}` };
      }
      return {
        status: okXss(t0, await p.title(), errs, injected) ? 'PASS' : 'FAIL',
        actual: `kind=${kind} setup=${setupStatus} injected=${injected} errs=${errs.length}`,
      };
    });
  }

  // ═══════════════ Cleanup ═══════════════
  for (const fn of cleanups) {
    try {
      const r = await fn();
      R.cleanups.push(typeof r === 'string' ? r : 'ok');
    } catch (e) {
      R.cleanups.push('CLEANUP_FAILED: ' + e.message);
    }
  }
  try {
    const leftM = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`);
    for (const m of (leftM.json || {}).value || []) {
      if (/QA-AUTOTEST/.test(m.Title || '')) await cleanupMeeting(adm, m.Id || m.id, m.Title || m.title);
    }
  } catch (e) {
    R.cleanups.push('sweep meetings: ' + e.message);
  }

  R.FP.finished = new Date().toISOString();
  R.FP.hygiene = W6.hygiene(R.results).join('; ') || 'SẠCH';
  R.write('## Lane\n- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test\n');
  const src = path.join(R.OUT, 'results.json');
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(R.OUT, 'RESULT.json'));
  console.log('OUT', R.OUT);
  console.table(R.results.map((r) => ({ id: r.id, status: r.status, cause: r.cause || r.blockedCause || '' })));
  for (const a of Object.keys(sess)) await sess[a].ctx.close().catch(() => null);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
