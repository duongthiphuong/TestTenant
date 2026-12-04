/** Chỉ đo HKG_DSP_11 — seed API + Từ chối/Hủy theo pattern VDP.
 *  node --use-system-ca projects/HKG/probe-dsp11-only.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');

const OUT = W.startRun('probe-dsp11-only');
const R = [];
const TOKEN = `${W.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;

const rec = (id, status, actual, evidence, extra = {}) => {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 360));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
};

async function shot(p, id, n) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${n}.png`);
  await p.screenshot({ path: f }).catch(() => null);
  return path.relative(OUT, f);
}

function isoNoZ(d) {
  const p2 = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}T${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:00`;
}

async function dialog(p, reason) {
  await p.waitForTimeout(900);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible').last();
  const text = (await box.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const ta = box.locator('textarea, input[type=text]');
  if (reason && (await ta.count())) await ta.last().fill(reason);
  let b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|OK|Có|Từ chối|Bắt đầu|Kết thúc|Hủy phiên/ }).last();
  if (!(await b.count())) b = box.locator('button.ant-btn-primary').last();
  const w = W.watch(p);
  if (await b.count()) await b.click({ force: true }).catch(() => null);
  const toast = await w;
  await p.waitForTimeout(1500);
  return { text, toast };
}

async function template(adm) {
  const list = await adm.api('GET', `/odata/Meetings?$select=Id&$top=40&$orderby=CreationTime desc`);
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    const mi = c && c.meetingInformation;
    if (mi && mi.typeId && mi.locationId) return { typeId: mi.typeId, locationId: mi.locationId };
  }
  throw new Error('no template');
}

async function resolveIds(adm) {
  const ids = {};
  for (const alias of ['admin_A', 'chu_tri', 'thu_ky']) {
    const a = W.acc(alias);
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(a.user));
    if (who.json && who.json.id) ids[alias] = who.json.id;
  }
  return ids;
}

function meetBody(title, tpl, ids, from, to) {
  const typeOf = { chu_tri: 4, thu_ky: 5, admin_A: 1 };
  const att = ['admin_A', 'chu_tri', 'thu_ky'].filter((a) => ids[a]).map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  return {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{ MeetingContentInformation: { Title: title + ' ND1', From: isoNoZ(from), To: isoNoZ(to), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att, Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
}

async function findTitle(adm, title) {
  const found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title.replace(/'/g, "''")}')&$select=Id,Title,Status`);
  return ((found.json && found.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status ?? m.status }))[0];
}

async function seed(adm, tag, endpoint, soon = false) {
  const tpl = await template(adm);
  const ids = await resolveIds(adm);
  const title = `${PRE} ${tag}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  let from, to;
  if (soon) { from = new Date(vn.getTime() + 2 * 60e3); to = new Date(from.getTime() + 40 * 60e3); }
  else { from = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9 + Math.floor(Math.random() * 6), Math.floor(Math.random() * 50))); to = new Date(from.getTime() + 2 * 3600e3); }
  let last;
  for (let k = 0; k < 3; k++) {
    const c = await adm.api('POST', endpoint, meetBody(title + (k ? ` R${k}` : ''), tpl, ids, from, to));
    last = c;
    const want = title + (k ? ` R${k}` : '');
    await new Promise((r) => setTimeout(r, 800));
    const row = await findTitle(adm, want);
    if (row) return { ...row, title: want, createStatus: c.status };
    if (c.status !== 409) break;
    from = new Date(from.getTime() + 30 * 60e3);
    to = new Date(from.getTime() + 2 * 3600e3);
  }
  return { title, fail: `${endpoint} ${last && last.status} ${JSON.stringify((last && (last.json || last.text)) || '').slice(0, 140)}` };
}

async function labelOf(p, title) {
  await W.searchTitle(p, title);
  const st = await W.rowOf(p, title).first().innerText().catch(() => '');
  const m = st.replace(/\s+/g, ' ').match(/Bản nháp|Chờ duyệt|Đang diễn ra|Hoàn thành|Đã diễn ra|Công bố|Từ chối|Bị từ chối|Đã hủy/);
  return m ? m[0] : 'không đọc được';
}

async function panelAction(p, title, label) {
  await W.searchTitle(p, title);
  const row = W.rowOf(p, title).first();
  if (!(await row.count())) return 'không thấy dòng';
  await row.locator('button[aria-label="Quản trị"]').click();
  await p.waitForTimeout(2500);
  const btn = p.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') });
  if (!(await btn.count())) return 'không thấy «' + label + '»';
  const w = W.watch(p);
  await btn.first().click();
  await p.waitForTimeout(700);
  if (await p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible').count()) await dialog(p, null);
  return (await w) || ('đã bấm ' + label);
}

async function forceCleanup(adm, prefix) {
  for (let k = 0; k < 4; k++) {
    const left = await W.findLike(adm, prefix);
    if (!left.length) return 0;
    for (const m of left) {
      await adm.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, { comment: 'QA cleanup' }).catch(() => null);
    }
    await adm.api('POST', '/api/meeting-config/deletes', left.map((m) => m.id));
    await new Promise((r) => setTimeout(r, 800));
  }
  return (await W.findLike(adm, prefix)).length;
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined, args: ['--disable-gpu'] });
  try {
    const admin = await W.session(browser, 'admin_A');
    const quanly = await W.session(browser, 'quan_ly');
    const p = admin.page;
    const q = quanly.page;
    const built = [];

    built.push({ code: 'NHAP', ...(await seed(admin, 'DSP_11', '/api/meeting-config')) });
    built.push({ code: 'CD', ...(await seed(admin, 'DSP_60 CD', '/api/meeting-config/create-and-request-publish')) });
    built.push({ code: 'CB', ...(await seed(admin, 'DSP_60 CB', '/api/meeting-config/create-and-approve-publish')) });

    // TC — pattern VDP: openEdit + Từ chối + dialog reason
    {
      const m = await seed(admin, 'DSP_60 TC', '/api/meeting-config/create-and-request-publish');
      if (!m.fail) {
        await W.openEdit(q, m.title);
        const rej = q.locator(`${W.MODAL} button`).filter({ hasText: /^\s*Từ chối\s*$/ });
        console.log('TC Từ chối count', await rej.count(), 'url', q.url());
        if (await rej.count()) {
          await rej.last().click();
          const d = await dialog(q, 'QA-AUTOTEST từ chối DSP_11');
          console.log('TC dialog', d);
        } else {
          // fallback: footer trên trang shell
          const alt = q.locator('button').filter({ hasText: /^\s*Từ chối\s*$/ });
          console.log('TC alt count', await alt.count());
          if (await alt.count()) { await alt.last().click(); await dialog(q, 'QA-AUTOTEST từ chối DSP_11'); }
          else m.note = 'không thấy nút Từ chối';
        }
        await shot(q, 'HKG_DSP_11', 'tc-after');
        const again = await findTitle(admin, m.title);
        built.push({ code: 'TC', ...m, ...(again || {}) });
      } else built.push({ code: 'TC', ...m });
    }

    // DH — openEdit + Hủy phiên họp
    {
      const m = await seed(admin, 'DSP_60 DH', '/api/meeting-config/create-and-approve-publish');
      if (!m.fail) {
        await W.openEdit(p, m.title);
        const huy = p.locator(`${W.MODAL} button`).filter({ hasText: /Hủy phiên họp/ });
        console.log('DH Hủy count', await huy.count(), 'url', p.url());
        if (await huy.count()) {
          await huy.last().click();
          const d = await dialog(p, 'QA-AUTOTEST hủy DSP_11');
          console.log('DH dialog', d);
        } else {
          const alt = p.locator('button').filter({ hasText: /Hủy phiên họp/ });
          if (await alt.count()) { await alt.last().click(); await dialog(p, 'QA-AUTOTEST hủy DSP_11'); }
          else m.note = 'không thấy Hủy phiên họp';
        }
        await shot(p, 'HKG_DSP_11', 'dh-after');
        const again = await findTitle(admin, m.title);
        built.push({ code: 'DH', ...m, ...(again || {}) });
      } else built.push({ code: 'DH', ...m });
    }

    {
      const m = await seed(admin, 'DSP_60 DDR', '/api/meeting-config/create-and-approve-publish', true);
      if (!m.fail) {
        console.log('wait DDR…');
        await p.waitForTimeout(130000);
        const st = await panelAction(p, m.title, 'Bắt đầu phiên họp');
        const live = await findTitle(admin, m.title);
        built.push({ code: 'DDR', ...m, ...(live || {}), startToast: st });
      } else built.push({ code: 'DDR', ...m });
    }

    {
      const m = await seed(admin, 'DSP_60 HT', '/api/meeting-config/create-and-approve-publish', true);
      if (!m.fail) {
        console.log('wait HT…');
        await p.waitForTimeout(130000);
        await panelAction(p, m.title, 'Bắt đầu phiên họp');
        await p.waitForTimeout(2000);
        await panelAction(p, m.title, 'Kết thúc phiên họp');
        const done = await findTitle(admin, m.title);
        built.push({ code: 'HT', ...m, ...(done || {}) });
      } else built.push({ code: 'HT', ...m });
    }

    const labels = [];
    for (const b of built) {
      if (b.fail) { labels.push(`${b.code}:KHÔNG DỰNG`); continue; }
      labels.push(`${b.code}:${await labelOf(p, b.title)}`);
    }
    const text = labels.join(' · ');
    const ev = await shot(p, 'HKG_DSP_11', 'ket-qua');
    const missing = labels.filter((l) => /KHÔNG DỰNG|không đọc được/.test(l));
    if (missing.length) {
      rec('HKG_DSP_11', 'BLOCKED', `nhãn lưới=${text}`, ev, { blockedCause: 'TOOL' });
    } else {
      const ok = /NHAP:Bản nháp/.test(text) && /CD:Chờ duyệt/.test(text) && /CB:Công bố/.test(text)
        && /DDR:Đang diễn ra/.test(text) && /DH:Đã hủy/.test(text)
        && /TC:(Từ chối|Bị từ chối)/.test(text) && /HT:(Hoàn thành|Đã diễn ra)/.test(text);
      rec('HKG_DSP_11', ok ? 'PASS' : 'FAIL', `nhãn lưới=${text} (Q-HKG-98)`, ev);
    }

    console.log('cleanup', await forceCleanup(admin, PRE));
  } catch (e) {
    console.error('FATAL', e.stack || e.message);
    if (!R.length) rec('HKG_DSP_11', 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
  } finally {
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), ['# DSP_11', '', ...R.map((r) => `- **${r.id}** ${r.status}: ${r.actual}`)].join('\n'));
    console.log('OUT', OUT);
    await browser.close().catch(() => null);
  }
})();
