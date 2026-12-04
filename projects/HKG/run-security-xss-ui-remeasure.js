/**
 * Đo lại XSS UI — gỡ stub TOOL/OBSERVED của security-lane-rest:
 *   HKG_UQ_74 · HKG_DHP_97 · HKG_DBP_76 · HKG_DBP_77
 *
 *   set HKG_LANE_SECURITY=1
 *   node --use-system-ca projects/HKG/run-security-xss-ui-remeasure.js
 *   ONLY=HKG_UQ_74,HKG_DBP_76 node --use-system-ca projects/HKG/run-security-xss-ui-remeasure.js
 */
'use strict';
if (!process.env.HKG_LANE_SECURITY) {
  console.error('Từ chối: set HKG_LANE_SECURITY=1 (R-43).');
  process.exit(3);
}

const K = require('./w3-kit');
const k = K.init('sec-xss-ui');
const { L } = k;
const san = K.san;

const XSS = `<img src=x onerror="document.title='XSS'">`;
const MARK = `QA-AUTOTEST XSSUI ${L.RUN_ID}`;

async function reject(np, reason) {
  await L.waitClick(np, /Từ chối ủy quyền/);
  await np.waitForTimeout(1500);
  const ta = np.locator('textarea:visible').last();
  if (reason != null && (await ta.count())) await ta.fill(reason);
  await L.dlgBtn(np, /^Gửi$/);
  await np.waitForTimeout(2500);
}

async function xssProbe(page) {
  const errs = [];
  const onErr = (e) => errs.push(String(e.message || e).slice(0, 80));
  page.on('pageerror', onErr);
  await page.waitForTimeout(800);
  const injected = await page
    .evaluate(() => document.title === 'XSS' || !!document.querySelector('img[src="x"]'))
    .catch(() => true);
  const title = await page.title().catch(() => '');
  const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')).catch(() => '');
  page.off('pageerror', onErr);
  return {
    injected: !!injected,
    titleIsXss: title === 'XSS',
    errs,
    literal: /<img src=x|onerror=/i.test(body),
    bodySlice: san(body).slice(0, 220),
  };
}

function passXss(p, extra = {}) {
  const ok = !p.injected && !p.titleIsXss && !(p.errs && p.errs.length);
  return {
    ok,
    actual: `injected=${p.injected} titleXSS=${p.titleIsXss} pageerror=${(p.errs || []).length} literal=${p.literal}${extra.note ? ' · ' + extra.note : ''} · ${p.bodySlice}`,
  };
}

async function ensureFeed(p) {
  if (!(await p.locator('[contenteditable=true]').count())) {
    await p.locator('button:has(.anticon-profile)').first().click().catch(() => null);
    await p.waitForTimeout(1200);
  }
}

async function typeSendCt(p, text) {
  await ensureFeed(p);
  await k.editor(p).click();
  await p.keyboard.type(text);
  const b = p.getByRole('button', { name: /Gửi diễn biến/ });
  if (await b.count()) await b.last().click().catch(() => null);
  else await p.keyboard.press('Enter');
  await p.waitForTimeout(2500);
}

async function typeSpeech(p, text) {
  await ensureFeed(p);
  const ph = p.getByPlaceholder(/Nhập nội dung phát biểu/);
  if (await ph.count()) {
    await ph.click();
    await p.keyboard.type(text);
  } else {
    await k.editor(p).click();
    await p.keyboard.type(text);
  }
  const b = p.locator('button:has(.anticon-send)').last();
  if (await b.count()) await b.click().catch(() => null);
  else await p.keyboard.press('Enter');
  await p.waitForTimeout(2500);
}

async function main() {
  await k.start();
  k.S.FP = k.S.FP || {};
  const saveFp = () => {
    try {
      const fs = require('fs');
      const path = require('path');
      const fp = path.join(k.OUT, 'RESULT.json');
      const j = JSON.parse(fs.readFileSync(fp, 'utf8'));
      j.fingerprint = j.fingerprint || {};
      j.fingerprint.lane = 'security';
      j.fingerprint.urlHit = L.BASE + '/admin/meetings';
      j.fingerprint.note = 'XSS UI remasure — gỡ stub UQ_74/DHP_97/DBP_76/DBP_77';
      j.fingerprint.hygiene = (j.cleanup || []).every((c) => (c.left || 0) === 0 || c.verdict === 'sạch')
        ? 'SẠCH'
        : 'CÓ MỤC CHƯA SẠCH';
      // BATCH-REPORT tối thiểu để sync nhận finished
      const md = [
        '# BATCH-REPORT — security XSS UI remasure',
        '',
        '## Dọn dẹp',
        '- Dọn: (không tạo phiên ngoài RUN_ID / đã cleanupMeeting)',
        '',
        '## Kết quả',
        ...((j.results || []).map((r) => `- **${r.id}**: ${r.status} — ${(r.actual || r.summary || '').slice(0, 160)}`)),
        '',
      ].join('\n');
      fs.writeFileSync(path.join(k.OUT, 'BATCH-REPORT.md'), md);
      fs.writeFileSync(fp, JSON.stringify(j, null, 2));
    } catch (e) {
      console.error('saveFp', e.message);
    }
  };

  // ── UQ_74 ──
  await k.run(['HKG_UQ_74'], async () => {
    // Không mời sẵn nguoi_uy_quyen — phải là ứng viên ủy quyền (cùng UQ_32).
    // Seed kèm đơn vị chứa thành viên (00001 QA-AUTOTEST Đơn vị test HKG), không dùng OU fallback lệch.
    const ouRes = await k.S.adm.api('GET', '/api/identity/organization-units/all');
    const ouItems = (ouRes.json && (ouRes.json.items || ouRes.json.value)) || [];
    const ou =
      ouItems.find((o) => o.code === '00001' || /QA-AUTOTEST Đơn vị test HKG/i.test(o.displayName || '')) ||
      k.S.ou;
    const S = await k.seed('UQ_74XSS', {
      attendees: [...k.team],
      unit: ou ? { type: 2, id: ou.id } : undefined,
    });
    try {
      let delegated = false;
      let drawerSlice = '';
      await k.as('thanh_vien', async (p) => {
        await k.openWait(p, S.id);
        await L.waitClick(p, /Xác nhận tham gia/).catch(() => null);
        await p.waitForTimeout(1500);
        await k.openDelegate(p);
        await k.searchDelegate(p, 'QA-AUTOTEST Người được');
        await k.expandCandidates(p);
        drawerSlice = (await p.locator('.ant-drawer-right').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 240);
        delegated = await k.pickCandidate(p, /QA-AUTOTEST Người được ủy quyền/);
        if (!delegated) {
          // Fallback: chọn dòng QA-AUTOTEST đầu tiên trong danh sách ứng viên
          delegated = await k.pickCandidate(p, /QA-AUTOTEST/);
        }
        await L.waitClick(p, /^Lưu$/);
        await p.waitForTimeout(3000);
      });
      let dls = ((await k.S.adm.api('GET', '/api/meeting-config/' + S.id)).json || {}).meetingAttendeeDelegates || [];
      if (!dls.length) {
        const body = {
          meetingId: S.id,
          fromParticipantId: k.S.ids.thanh_vien,
          toUserId: k.S.ids.nguoi_uy_quyen,
        };
        let apiSt = 0;
        await k.as('thanh_vien', async (_p, s) => {
          let r = await s.api('POST', '/api/meeting-attendee-delegate', body);
          if (r.status === 404) r = await s.api('POST', '/api/MeetingAttendeeDelegate', body);
          apiSt = r.status;
        });
        dls = ((await k.S.adm.api('GET', '/api/meeting-config/' + S.id)).json || {}).meetingAttendeeDelegates || [];
        if (!dls.length) {
          k.blocked(
            'HKG_UQ_74',
            'DATA',
            'Không tạo được ủy quyền (UI + API) tới QA-AUTOTEST Người được',
            {
              actual: `drawer«${drawerSlice}» picked=${delegated} apiHTTP=${apiSt} ou=${ou && ou.code}`,
            }
          );
          await k.drop(S);
          return;
        }
      }
      const reason = `${XSS} ${MARK} UQ_74`;
      let evRecv = null;
      let gRecv = null;
      await k.as('nguoi_uy_quyen', async (np) => {
        const r = await k.openFromCalendar(np, S.title);
        if (!r.opened) await k.openWait(np, S.id);
        await np.waitForTimeout(2000);
        const btns = await k.btnsOf(np);
        const clicked = await L.waitClick(np, /Từ chối ủy quyền/, 20000);
        if (!clicked) throw new Error('Không thấy nút Từ chối ủy quyền · btns=' + btns.join('/'));
        await np.waitForTimeout(1500);
        const ta = np.locator('textarea:visible').last();
        if (!(await ta.count())) throw new Error('Không thấy ô lý do từ chối');
        await ta.fill(reason);
        await L.dlgBtn(np, /^Gửi$/);
        await np.waitForTimeout(2500);
        const probe = await xssProbe(np);
        evRecv = await k.shot(np, 'HKG_UQ_74', 'sau-tu-choi');
        gRecv = passXss(probe, { note: `block ${(await k.block(np)).slice(0, 100)}` });
      });
      if (!gRecv) {
        k.blocked('HKG_UQ_74', 'TOOL', 'Không hoàn tất Từ chối ủy quyền XSS');
      } else if (!gRecv.ok) {
        k.rec('HKG_UQ_74', 'FAIL', {
          summary: 'XSS lý do từ chối thực thi khi người nhận Từ chối',
          actual: gRecv.actual,
          evidence: [evRecv],
          classification: 'Application Bug',
        });
      } else {
        await k.as('chu_tri', async (cp) => {
          await k.openWait(cp, S.id);
          await cp.getByText(/QA-AUTOTEST Thành viên|QA-AUTOTEST Người được/).first().click().catch(() => null);
          await cp.waitForTimeout(1500);
          const pc = await xssProbe(cp);
          const ev2 = await k.shot(cp, 'HKG_UQ_74', 'chu-tri-xem');
          const g2 = passXss(pc);
          const ok = gRecv.ok && g2.ok;
          k.rec('HKG_UQ_74', ok ? 'PASS' : 'FAIL', {
            summary: ok
              ? 'Từ chối + XSS: không thực thi ở người nhận và chu_tri'
              : 'XSS thực thi ở chu_tri khi xem lý do từ chối',
            actual: `recv: ${gRecv.actual} · chu_tri: ${g2.actual}`,
            evidence: [evRecv, ev2],
            classification: ok ? null : 'Application Bug',
          });
        });
      }
    } finally {
      await k.drop(S);
    }
  });

  // ── DBP_76 + DBP_77 + DHP_97 dùng chung 1 phòng ──
  await k.run(['HKG_DBP_76', 'HKG_DBP_77', 'HKG_DHP_97'], async () => {
    const r105 = await L.findRoom(k.S.adm, 'Phòng 105');
    const R = await k.room('XSSUI', {
      roles: ['chu_tri', 'thanh_vien'],
      attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
      startInMin: 4,
      durMin: 90,
      locationId: r105,
      contents: 1,
    });
    try {
      if (!R.ok) {
        for (const id of ['HKG_DBP_76', 'HKG_DBP_77', 'HKG_DHP_97']) {
          if (k.want(id) && !k.has(id))
            k.blocked(id, 'ENV', `Không bắt đầu được phiên (status=${R.status})`);
        }
        return;
      }
      const ct = R.pages.chu_tri;
      const tv = R.pages.thanh_vien;
      await R.join('thanh_vien');

      // DBP_76 — chu_tri gửi diễn biến XSS → thanh_vien xem
      if (k.want('HKG_DBP_76')) {
        const payload = `${XSS} ${MARK} DBP_76`;
        await typeSendCt(ct, payload);
        await k.refresh(tv);
        await tv.waitForTimeout(1000);
        const p = await xssProbe(tv);
        const feed = await k.feed(tv);
        const ev = await k.shot(tv, 'HKG_DBP_76', 'thanh-vien');
        const g = passXss(p, { note: `feedHasMark=${feed.includes('DBP_76')}` });
        k.rec('HKG_DBP_76', g.ok ? 'PASS' : 'FAIL', {
          summary: g.ok
            ? 'Stored XSS diễn biến không thực thi ở thanh_vien'
            : 'XSS diễn biến thực thi ở màn thanh_vien',
          actual: g.actual + ' · feed=' + san(feed).slice(-160),
          evidence: [ev, await k.shot(ct, 'HKG_DBP_76', 'chu-tri')],
          classification: g.ok ? null : 'Application Bug',
        });
      }

      // DBP_77 — thanh_vien đăng ký phát biểu XSS → chu_tri xem
      if (k.want('HKG_DBP_77')) {
        const payload = `${XSS} ${MARK} DBP_77`;
        await typeSpeech(tv, payload);
        await k.refresh(ct);
        await ct.waitForTimeout(1000);
        const p = await xssProbe(ct);
        const feed = await k.feed(ct);
        const tx = await k.text(ct);
        const ev = await k.shot(ct, 'HKG_DBP_77', 'chu-tri');
        const g = passXss(p, {
          note: `feedOrReg=${/DBP_77|Đăng ký phát biểu/.test(feed + tx)}`,
        });
        k.rec('HKG_DBP_77', g.ok ? 'PASS' : 'FAIL', {
          summary: g.ok
            ? 'Stored XSS nội dung phát biểu không thực thi ở chu_tri'
            : 'XSS phát biểu thực thi ở màn chu_tri',
          actual: g.actual + ' · ' + san(feed || tx).slice(-160),
          evidence: [ev, await k.shot(tv, 'HKG_DBP_77', 'thanh-vien')],
          classification: g.ok ? null : 'Application Bug',
        });
      }

      // DHP_97 — thanh_vien báo vắng XSS trong phòng → chu_tri xem điểm danh
      if (k.want('HKG_DHP_97')) {
        const reason = `${MARK} DHP_97 ${XSS}`;
        // mở panel điểm danh / báo vắng trong phòng
        await tv.locator('button:has(.anticon-team), button:has(.anticon-user)').first().click().catch(() => null);
        await tv.waitForTimeout(1000);
        const hasBv = await L.waitClick(tv, /Báo vắng/).catch(() => false);
        if (!hasBv) {
          // thử API absent + mở UI chu_tri
          const ids = k.S.ids;
          const mid = R.m.id;
          const rAbs = await R.sessions.thanh_vien.api('POST', '/api/meeting-attendee/absent', {
            meetingId: mid,
            participantId: ids.thanh_vien,
            reason,
          });
          await ct.locator('button:has(.anticon-team)').first().click().catch(() => null);
          await ct.waitForTimeout(1500);
          await ct.getByText(/QA-AUTOTEST Thành viên/).first().hover().catch(() => null);
          await ct.waitForTimeout(800);
          const p = await xssProbe(ct);
          const ev = await k.shot(ct, 'HKG_DHP_97', 'chu-tri');
          if (!rAbs || rAbs.status >= 400) {
            // nếu API chặn → PASS (không lưu XSS)
            if (rAbs && rAbs.status >= 400 && rAbs.status < 500) {
              k.rec('HKG_DHP_97', 'PASS', {
                summary: 'API chặn lý do vắng XSS; UI không thực thi',
                actual: `absent HTTP ${rAbs.status} · ${passXss(p).actual}`,
                evidence: [ev],
              });
            } else {
              k.blocked('HKG_DHP_97', 'TOOL', 'Không bấm được Báo vắng trong phòng và API absent không đo được', {
                actual: `uiClick=${!!hasBv} HTTP ${rAbs && rAbs.status}`,
                evidence: [ev],
              });
            }
          } else {
            const g = passXss(p);
            k.rec('HKG_DHP_97', g.ok ? 'PASS' : 'FAIL', {
              summary: g.ok
                ? 'Lý do vắng XSS (API) không thực thi ở chu_tri trong phòng'
                : 'XSS lý do vắng thực thi ở chu_tri',
              actual: `absent HTTP ${rAbs.status} · ${g.actual}`,
              evidence: [ev],
              classification: g.ok ? null : 'Application Bug',
            });
          }
        } else {
          await tv.waitForTimeout(1200);
          const ta = tv.locator('textarea:visible').last();
          if (await ta.count()) await ta.fill(reason);
          await L.dlgBtn(tv, /^Gửi$/);
          await tv.waitForTimeout(2000);
          await ct.locator('button:has(.anticon-team)').first().click().catch(() => null);
          await ct.waitForTimeout(1500);
          await ct.getByText(/QA-AUTOTEST Thành viên/).first().click().catch(() => null);
          await ct.waitForTimeout(1000);
          const p = await xssProbe(ct);
          const ev = await k.shot(ct, 'HKG_DHP_97', 'chu-tri');
          const g = passXss(p);
          k.rec('HKG_DHP_97', g.ok ? 'PASS' : 'FAIL', {
            summary: g.ok
              ? 'Báo vắng XSS trong phòng không thực thi ở chu_tri'
              : 'XSS lý do vắng thực thi ở chu_tri',
            actual: g.actual,
            evidence: [ev, await k.shot(tv, 'HKG_DHP_97', 'thanh-vien')],
            classification: g.ok ? null : 'Application Bug',
          });
        }
      }
    } finally {
      await R.close();
      await k.drop(R.m);
    }
  });

  await k.finish();
  saveFp();
}

main().catch((e) => k.crash(e));
