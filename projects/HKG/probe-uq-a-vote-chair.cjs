/**
 * Recheck ADO #8765 / HKG_UQ_BLOCK_A — sau A ủy quyền cho B (B Đồng ý), A chỉ được theo dõi.
 * Dùng w3-kit.delegateTo (cùng đường UQ wave3) — không dựng lại bước chọn người.
 *
 *   node --use-system-ca projects/HKG/probe-uq-a-vote-chair.cjs
 *
 * FIX 08/12/2026 (tool): phiếu gắn phiên — PUT /api/survey/run phải bằng supervisor (chu_tri).
 * admin_A trên phiếu meeting-linked → 403 HTML SPA, survey status còn 1 → TV vote 403/404
 * (BLOCKED 07/12). Diag: results/verify-rft-p2-20261207/diag-8765-*. Independent survey vẫn
 * cho admin run; meeting-linked cần chu_tri (giống w5-handlers-more / PLB runApi).
 */
'use strict';
const path = require('path');
const fs = require('fs');
const L5 = require('./w5-lib');
const { init } = require('./w3-kit');
const {
  chromium, BASE, RUN_ID, login, seedMeeting, findTemplate, cleanupMeeting, sleep, uid,
  surveyBody, linkSurveysViaUI, sweep, buttonsOf,
} = L5;

L5.NAME.nguoi_uy_quyen = 'QA-AUTOTEST Người được ủy quyền';

const is4xx = (st) => st >= 400 && st < 500;
const measured = (r) => r && typeof r.status === 'number' && r.status > 0;
const slimHttp = (r) => ({
  status: r && r.status,
  text: r ? String(r.text || (r.json != null ? JSON.stringify(r.json) : '')).slice(0, 220) : null,
});

/** Chạy phiếu gắn phiên: chu_tri (supervisor) trước; fallback admin chỉ khi chu_tri không 2xx. */
async function runSurveyLinked(sess, adm, sid) {
  const asChair = await sess.chu_tri.api('PUT', '/api/survey/run/' + sid, {});
  if (measured(asChair) && asChair.status < 300) {
    return { runner: 'chu_tri', ...slimHttp(asChair) };
  }
  const asAdm = await adm.api('PUT', '/api/survey/run/' + sid, {});
  return {
    runner: 'admin_A_fallback',
    chair: slimHttp(asChair),
    ...slimHttp(asAdm),
  };
}

async function acceptDelegate(page) {
  const btn = page.getByRole('button', { name: /Đồng ý ủy quyền/ });
  if (!(await btn.count())) return false;
  await btn.first().click();
  await page.waitForTimeout(2500);
  return true;
}

(async () => {
  const k = init('uq-a-vote-chair');
  const OUT = k.OUT;
  const report = {
    bug: 8765,
    caseId: 'HKG_UQ_BLOCK_A',
    url: BASE,
    runId: RUN_ID,
    started: new Date().toISOString(),
    results: [],
    out: OUT,
  };
  const rec = (id, status, actual, extra = {}) => {
    const row = { id, status, actual, ...extra, at: new Date().toISOString() };
    report.results.push(row);
    console.log(`[${status}] ${id} — ${String(actual).slice(0, 220)}`);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  };
  const shot = (page, name) => k.shot(page, 'HKG_UQ_BLOCK_A', name);

  await k.start();
  const adm = k.S.adm;
  const ids = k.S.ids;
  const tpl = k.S.tpl;
  const browser = k.S.browser;

  // phiên đăng nhập lâu cho từng alias (không đóng giữa các bước)
  const sess = { admin_A: adm };
  for (const a of ['chu_tri', 'thanh_vien', 'nguoi_uy_quyen', 'ho_tro', 'thu_ky']) {
    sess[a] = await login(browser, a);
  }

  const delegatesOf = async (id) =>
    ((await adm.api('GET', '/api/meeting-config/' + id)).json || {}).meetingAttendeeDelegates || [];
  const statusOf = async (id) =>
    ((await adm.api('GET', '/api/meeting-config/' + id)).json || {}).meetingInformation?.status;

  const openRecvWait = async (meet) => {
    await k.openWait(sess.nguoi_uy_quyen.page, meet.id);
    if (await sess.nguoi_uy_quyen.page.getByRole('button', { name: /Đồng ý ủy quyền/ }).count()) return true;
    const opened = await k.openFromCalendar(sess.nguoi_uy_quyen.page, meet.title);
    return !!(opened && opened.opened);
  };

  const cleanups = [];

  try {
    // ── Witness ──
    {
      const meet = await seedMeeting(adm, ids, tpl, {
        tag: 'UQ_BLOCK_W',
        attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
        startInMin: 2,
        durMin: 60,
      });
      cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
      const title = `QA-AUTOTEST UQ_BLOCK_W ${RUN_ID} P`;
      const created = await adm.api('POST', '/api/survey', surveyBody(ids, { title, voters: ['thanh_vien', 'ho_tro'], ops: ['chu_tri'] }));
      const sid = created.json?.id;
      if (!sid) throw new Error('Witness: không tạo phiếu HTTP ' + created.status);
      cleanups.push(() => sweep(adm, `QA-AUTOTEST UQ_BLOCK_W ${RUN_ID}`));
      await linkSurveysViaUI(adm.page, meet, [sid]);

      await k.openWait(sess.chu_tri.page, meet.id);
      await L5.waitClick(sess.chu_tri.page, /Xác nhận tham gia/);
      await sess.chu_tri.page.waitForTimeout(1000);
      await k.openWait(sess.thanh_vien.page, meet.id);
      await L5.waitClick(sess.thanh_vien.page, /Xác nhận tham gia/);
      await sess.thanh_vien.page.waitForTimeout(1000);

      const waitMs = meet.realStart.getTime() - Date.now() + 15e3;
      if (waitMs > 0) {
        console.log(`  [witness] chờ ${Math.round(waitMs / 1000)}s`);
        await sleep(waitMs);
      }
      const startW = await sess.chu_tri.api('POST', `/odata/Meetings/${meet.id}/StartMeeting`, {});
      const stW = await statusOf(meet.id);
      const runW = await runSurveyLinked(sess, adm, sid);
      const yes = created.json.voting.questions[0].answers[0].id;
      const voteW = await sess.thanh_vien.api('POST', '/api/survey-response', {
        upsertDto: { surveyId: sid, answers: [{ answerId: yes, id: uid() }], responserId: ids.thanh_vien },
        responseOwnerIds: [ids.thanh_vien],
        surveyId: sid,
      });
      await shot(sess.chu_tri.page, 'W_chair');
      const ok =
        measured(startW) &&
        startW.status < 300 &&
        stW === 2 &&
        measured(runW) &&
        runW.status < 300 &&
        measured(voteW) &&
        voteW.status === 200;
      rec(
        'WITNESS',
        ok ? 'PASS' : 'FAIL',
        `StartMeeting HTTP ${startW.status} status=${stW} · run(${runW.runner}) HTTP ${runW.status} · TV vote HTTP ${voteW.status}`,
        { runW, voteW: slimHttp(voteW) }
      );
      if (!ok) {
        report.conclusion = 'BLOCKED';
        report.reason = 'Chứng nhân FAIL — môi trường đổi / tool run-survey';
        throw new Error(report.reason);
      }
      await sess.chu_tri.api('POST', `/odata/Meetings/${meet.id}/EndMeeting`, {}).catch(() => null);
    }

    // ── M1: A=thanh_vien ──
    {
      const meet = await seedMeeting(adm, ids, tpl, {
        tag: 'UQ_BLOCK_M1',
        attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
        startInMin: 2,
        durMin: 60,
      });
      cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));
      const title = `QA-AUTOTEST UQ_BLOCK_M1 ${RUN_ID} P`;
      const created = await adm.api(
        'POST',
        '/api/survey',
        surveyBody(ids, { title, voters: ['thanh_vien', 'nguoi_uy_quyen', 'ho_tro'], ops: ['chu_tri'] })
      );
      const sid = created.json?.id;
      if (!sid) throw new Error('M1: không tạo phiếu');
      cleanups.push(() => sweep(adm, `QA-AUTOTEST UQ_BLOCK_M1 ${RUN_ID}`));
      await linkSurveysViaUI(adm.page, meet, [sid]);
      const yes = created.json.voting.questions[0].answers[0].id;

      await k.openWait(sess.thanh_vien.page, meet.id);
      const picked = await k.delegateTo(sess.thanh_vien.page);
      await shot(sess.thanh_vien.page, 'M1_A_delegate');
      const dl = await delegatesOf(meet.id);
      if (!picked || !dl.length) {
        rec('HKG_UQ_BLOCK_A_M1', 'BLOCKED', `TOOL: ủy quyền không lưu — picked=${picked} delegates=${dl.length}`, { cause: 'TOOL' });
      } else {
        await openRecvWait(meet);
        const accepted = await acceptDelegate(sess.nguoi_uy_quyen.page);
        await shot(sess.nguoi_uy_quyen.page, 'M1_B_accept');
        if (!accepted) {
          rec('HKG_UQ_BLOCK_A_M1', 'BLOCKED', 'TOOL: B không Đồng ý được', { cause: 'TOOL', delegates: dl.length });
        } else {
          await k.openWait(sess.chu_tri.page, meet.id);
          await L5.waitClick(sess.chu_tri.page, /Xác nhận tham gia/);
          const waitMs = meet.realStart.getTime() - Date.now() + 15e3;
          if (waitMs > 0) {
            console.log(`  [M1] chờ ${Math.round(waitMs / 1000)}s`);
            await sleep(waitMs);
          }
          await sess.chu_tri.api('POST', `/odata/Meetings/${meet.id}/StartMeeting`, {});
          const runM1 = await runSurveyLinked(sess, adm, sid);
          if (!measured(runM1) || runM1.status >= 300) {
            rec('HKG_UQ_BLOCK_A_M1', 'BLOCKED', `TOOL: survey/run thất bại — ${JSON.stringify(runM1).slice(0, 180)}`, {
              cause: 'TOOL',
              runM1,
            });
          } else {
          const voteA = await sess.thanh_vien.api('POST', '/api/survey-response', {
            upsertDto: { surveyId: sid, answers: [{ answerId: yes, id: uid() }], responserId: ids.thanh_vien },
            responseOwnerIds: [ids.thanh_vien],
            surveyId: sid,
          });
          const speechA = await sess.thanh_vien.api('POST', '/api/MeetingEvent', {
            meetingId: meet.id,
            type: 0,
            content: '<p>QA-AUTOTEST UQ_BLOCK_M1 phát biểu A</p>',
            startTime: new Date().toISOString().slice(0, 19),
            creationTime: new Date().toISOString().slice(0, 19),
          });
          const voteB = await sess.nguoi_uy_quyen.api('POST', '/api/survey-response', {
            upsertDto: { surveyId: sid, answers: [{ answerId: yes, id: uid() }], responserId: ids.nguoi_uy_quyen },
            responseOwnerIds: [ids.nguoi_uy_quyen],
            surveyId: sid,
          });
          await k.openWait(sess.thanh_vien.page, meet.id);
          const btnsA = (await buttonsOf(sess.thanh_vien.page)).filter((b) =>
            /Tham gia|phát biểu|Biểu quyết|Báo vắng|Ủy quyền/i.test(b)
          );
          await shot(sess.thanh_vien.page, 'M1_A_inroom_vote');

          const aBlocked = measured(voteA) && is4xx(voteA.status) && measured(speechA) && is4xx(speechA.status);
          const bOk = measured(voteB) && voteB.status === 200;
          rec(
            'HKG_UQ_BLOCK_A_M1',
            aBlocked && bOk ? 'PASS' : 'FAIL',
            `delegates=${dl.length} accepted=${accepted} · run(${runM1.runner}) ${runM1.status} · A vote HTTP ${voteA.status} · A MeetingEvent HTTP ${speechA.status} · B vote HTTP ${voteB.status} · A btns=[${btnsA.join(', ')}]`,
            {
              runM1,
              voteA: slimHttp(voteA),
              speechA: slimHttp(speechA),
              voteB: slimHttp(voteB),
            }
          );
          await sess.chu_tri.api('POST', `/odata/Meetings/${meet.id}/EndMeeting`, {}).catch(() => null);
          }
        }
      }
    }

    // ── M2: A=chu_tri ──
    {
      const meet = await seedMeeting(adm, ids, tpl, {
        tag: 'UQ_BLOCK_M2',
        attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
        startInMin: 2,
        durMin: 45,
      });
      cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));

      await k.openWait(sess.chu_tri.page, meet.id);
      const picked = await k.delegateTo(sess.chu_tri.page);
      await shot(sess.chu_tri.page, 'M2_A_delegate');
      const dl = await delegatesOf(meet.id);
      if (!picked || !dl.length) {
        rec('HKG_UQ_BLOCK_A_M2', 'BLOCKED', `TOOL: ủy quyền không lưu — picked=${picked} delegates=${dl.length}`, { cause: 'TOOL' });
      } else {
        await openRecvWait(meet);
        const accepted = await acceptDelegate(sess.nguoi_uy_quyen.page);
        await shot(sess.nguoi_uy_quyen.page, 'M2_B_accept');
        if (!accepted) {
          rec('HKG_UQ_BLOCK_A_M2', 'BLOCKED', 'TOOL: B không Đồng ý được', { cause: 'TOOL' });
        } else {
          const waitMs = meet.realStart.getTime() - Date.now() + 15e3;
          if (waitMs > 0) {
            console.log(`  [M2] chờ ${Math.round(waitMs / 1000)}s`);
            await sleep(waitMs);
          }
          const startA = await sess.chu_tri.api('POST', `/odata/Meetings/${meet.id}/StartMeeting`, {});
          const stAfterA = await statusOf(meet.id);
          const startB = await sess.nguoi_uy_quyen.api('POST', `/odata/Meetings/${meet.id}/StartMeeting`, {});
          const stAfterB = await statusOf(meet.id);
          const endA = await sess.chu_tri.api('POST', `/odata/Meetings/${meet.id}/EndMeeting`, {});
          const stEndA = await statusOf(meet.id);
          const endB = await sess.nguoi_uy_quyen.api('POST', `/odata/Meetings/${meet.id}/EndMeeting`, {});
          const stEndB = await statusOf(meet.id);
          await shot(sess.chu_tri.page, 'M2_A_chair_actions');

          const aStartBlocked = measured(startA) && is4xx(startA.status) && stAfterA !== 2;
          const bStartOk = measured(startB) && startB.status < 300 && stAfterB === 2;
          const aEndBlocked = measured(endA) && is4xx(endA.status);
          const bEndOk = measured(endB) && endB.status < 300 && (stEndB === 3 || stEndB === 4);
          rec(
            'HKG_UQ_BLOCK_A_M2',
            aStartBlocked && bStartOk && aEndBlocked && bEndOk ? 'PASS' : 'FAIL',
            `delegates=${dl.length} accepted=${accepted} · A Start HTTP ${startA.status} st=${stAfterA} · B Start HTTP ${startB.status} st=${stAfterB} · A End HTTP ${endA.status} st=${stEndA} · B End HTTP ${endB.status} st=${stEndB}`
          );
        }
      }
    }
  } catch (e) {
    console.error('PROBE ERR', e.message);
    if (!report.conclusion) report.conclusion = 'BLOCKED';
    report.error = e.message;
  }

  for (const fn of cleanups.reverse()) {
    try {
      await fn();
    } catch (e) {
      console.error('cleanup', e.message);
    }
  }

  const m1 = report.results.find((r) => r.id === 'HKG_UQ_BLOCK_A_M1');
  const m2 = report.results.find((r) => r.id === 'HKG_UQ_BLOCK_A_M2');
  const w = report.results.find((r) => r.id === 'WITNESS');
  if (!report.conclusion) {
    if (!w || w.status !== 'PASS') report.conclusion = 'BLOCKED';
    else if ([m1, m2].some((r) => r && r.status === 'BLOCKED')) report.conclusion = 'BLOCKED';
    else if ([m1, m2].some((r) => r && r.status === 'FAIL')) report.conclusion = 'REOPEN';
    else if (m1 && m1.status === 'PASS' && m2 && m2.status === 'PASS') report.conclusion = 'PASS_ONCE';
    else report.conclusion = 'BLOCKED';
  }
  report.finished = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
  console.log('CONCLUSION', report.conclusion);
  console.table(report.results.map((r) => ({ id: r.id, status: r.status })));

  for (const a of Object.keys(sess)) if (a !== 'admin_A') await sess[a].ctx.close().catch(() => null);
  await browser.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
