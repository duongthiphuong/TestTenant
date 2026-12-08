/**
 * Verify ADO #8832 — L-158 · HKG_MOI_40
 * Chứng nhân: HKG_MOI_45 (PASS batch 27/11)
 * Case gốc: HKG_MOI_40 × N (PASS 3 lần mới VERIFIED)
 *
 * Usage:
 *   node probe-8832-moi40.js              # witness + MOI_40 ×1
 *   ONLY=HKG_MOI_40 REPEAT=3 node …       # chỉ gốc ×3
 *   ONLY=HKG_MOI_45 node …                # chỉ chứng nhân
 */
const K = require('./w3-kit');
const L = require('./w3-lib');
const fs = require('fs');
const path = require('path');

const FIXTURE_OU = /QA-AUTOTEST Đơn vị test HKG/;
const TYPE = { USER_GROUP: 0, USER: 1, DEPARTMENT: 2 };
const REPEAT = Math.max(1, Number(process.env.REPEAT || 1));
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-8832-moi40-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

async function main() {
  const k = K.init('probe-8832-moi40');
  // Redirect kit OUT by patching after init is hard — copy screenshots manually via shot below.
  const { want, grade, blocked, as, finish, crash } = k;
  const meetings = [];
  const groups = [];
  const report = {
    bug: 8832,
    caseGoc: 'HKG_MOI_40',
    witness: 'HKG_MOI_45',
    fixCommit: '2a84a2e55',
    url: L.BASE,
    started: new Date().toISOString(),
    results: [],
  };

  const shot = async (p, id, tag) => {
    const f = path.join(OUT, 'evidence', `${id}-${tag}-${Date.now()}.png`);
    await p.screenshot({ path: f, fullPage: true }).catch(() => null);
    return f;
  };

  try {
    await k.start();
    const adm = k.S.adm;
    const ids = k.S.ids;
    console.log('[probe-8832] OUT', OUT);

    const ous = ((await adm.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
    const fix = ous.find((o) => FIXTURE_OU.test(o.displayName));
    if (!fix) throw new Error('DATA: thiếu fixture QA-AUTOTEST Đơn vị test HKG');
    const adminId =
      ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias('admin_A').user))).json || {})
        .id || null;
    if (!adminId) throw new Error('DATA: thiếu admin_A');
    ids.admin_A = adminId;
    // D ngoài ĐV: QA_uyquyen hiện ∈ fixture ĐV → dùng QA_khach (ngoài ĐV) làm outsider
    const guest =
      ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent('QA_khach'))).json || {}) || {};
    if (!guest.id) throw new Error('DATA: thiếu QA_khach (outsider)');
    const OUTSIDER_NAME = guest.name || 'QA-AUTOTEST Khách mời';
    const IN_OU_NAME = 'QA-AUTOTEST Thành viên';
    console.log('[Casey] Fixture ĐV', fix.displayName, fix.id, 'code=', fix.code);
    console.log('[Casey] outsider', guest.userName, OUTSIDER_NAME, guest.id);

    async function makeGroup(tag, aliases) {
      const name = `QA-AUTOTEST ${tag} ${L.RUN_ID} NH`;
      const members = aliases.map((al) => ({
        memberId: ids[al],
        memberType: 'User',
        memberName: al,
      }));
      const c = await adm.api('POST', '/api/group-general', {
        groupName: name,
        groupCode: '',
        description: 'QA-AUTOTEST probe-8832',
        memberTypes: 'User',
        members,
      });
      if (c.status >= 300) throw new Error('Tạo nhóm HTTP ' + c.status);
      const fromCreate = c.json && (c.json.id || c.json.Id) ? { ...c.json, id: c.json.id || c.json.Id, groupName: c.json.groupName || name } : null;
      let g = fromCreate;
      if (!g || !g.id) {
        const kw = await adm.api('GET', '/api/group-general?Keyword=' + encodeURIComponent(name) + '&MaxResultCount=50');
        g = ((kw.json && kw.json.items) || []).find((x) => x.groupName === name) || null;
      }
      if (!g || !g.id) {
        const list = await adm.api('GET', '/api/group-general?MaxResultCount=1000');
        g = ((list.json && list.json.items) || []).find((x) => x.groupName === name) || null;
      }
      if (!g || !g.id) throw new Error('Không đọc lại nhóm ' + name + ' create=' + c.status + ' ' + JSON.stringify(c.json || {}).slice(0, 180));
      groups.push(g);
      return g;
    }

    async function delGroups() {
      for (const g of groups.splice(0)) {
        const d = await adm.api('DELETE', '/api/group-general?id=' + g.id);
        console.log('cleanup group', g.groupName, d.status);
      }
    }

    async function seedMix(tag, { unit, groups: gs = [], attendees = ['chu_tri', 'thu_ky'], tomorrow = { hh: 10 } } = {}) {
      const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
      const vn = new Date(Date.now() + 7 * 3600e3);
      const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, tomorrow.hh, tomorrow.mm || 0));
      const to = new Date(f.getTime() + 90 * 60e3);
      const att = [...new Set([...attendees, 'admin_A'])].map((a) => ({
        ParticipantType: a === 'chu_tri' ? 4 : a === 'thu_ky' ? 5 : a === 'ho_tro' ? 9 : 1,
        ParticipantId: ids[a],
      }));
      if (unit) att.push({ ParticipantType: TYPE.DEPARTMENT, ParticipantId: unit.id });
      for (const { g, members } of gs) {
        const clientId = 'g-' + Date.now() + '-' + Math.random().toString(16).slice(2, 6);
        const nested = (members || ['thanh_vien']).map((al) => ({
          ParticipantType: 1,
          ParticipantId: ids[al],
        }));
        att.push({ ParticipantType: 0, ParticipantId: g.id, ClientId: clientId, NewAttendees: nested });
      }
      const body = {
        MeetingInformation: {
          Title: title,
          TypeId: k.S.tpl.typeId,
          From: L.isoNoZ(f),
          To: L.isoNoZ(to),
          LocationId: k.S.tpl.locationId,
          Status: 0,
          RemindTime: 15,
          PrepareDocumentStatus: 1,
          NotificationSetting: {
            EnableSendEmail: false,
            EnableSendSMS: false,
            EnableAutoComposeContent: false,
            EnableSendToAll: false,
          },
        },
        NewMeetingContents: [
          {
            MeetingContentInformation: {
              Title: `QA-AUTOTEST ND ${tag}`,
              From: L.isoNoZ(f),
              To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)),
              ProgramContent: '<p>QA-AUTOTEST</p>',
              IsSendNotification: false,
              Order: 0,
              Status: 0,
            },
            NewMeetingAttendees: att.map((x) => ({ ...x })),
            Order: 0,
          },
        ],
        NewMeetingAttendees: att,
        UpdateType: 0,
      };
      const c = await adm.api('POST', '/api/meeting-config/create-and-approve-publish', body);
      const found = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${tag} ${L.RUN_ID}')&$select=Id,Status,Title`);
      const v = (found.json && found.json.value && found.json.value[0]) || null;
      const id = (v && (v.Id || v.id)) || (c.json && c.json.id);
      if (!id) throw new Error('seed fail ' + tag + ' HTTP ' + c.status + ' ' + JSON.stringify(c.json).slice(0, 200));
      const m = { id, title, from: f, to };
      meetings.push(m);
      return m;
    }

    async function dropAll() {
      for (const m of meetings.splice(0)) {
        const r = await L.cleanupMeeting(adm, m.id, m.title);
        console.log('drop', m.title.slice(0, 48), r.left === 0 ? 'sạch' : 'LEFT ' + r.left);
      }
      await delGroups();
    }

    /**
     * Mở drawer cử đúng case gốc (BUG-LIST L-158 / harness 27/11):
     * «Ủy quyền thay mặt» — KHÔNG bấm Xác nhận trước (xác nhận làm mất nút ủy quyền).
     * Ưu tiên «Ủy quyền đại diện…» nếu có (scope fix 2a84a2e55).
     */
    async function openDelegateDrawer(page) {
      let opened = await L.waitClick(page, /Ủy quyền đại diện đơn vị|Ủy quyền đại diện/i, 5000).catch(() => false);
      if (!opened) opened = await L.waitClick(page, /Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i, 10000).catch(() => false);
      await page.waitForTimeout(1500);
      const title = (await page.locator('.ant-drawer-title').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
      return { opened: !!opened, title };
    }

    async function probeDelegateList(page, names) {
      const { opened, title } = await openDelegateDrawer(page);
      if (!opened) return { opened: false, hits: {}, raw: '', drawerTitle: title };
      const hits = {};
      for (const nm of names) {
        await k.searchDelegate(page, nm);
        await k.expandCandidates(page);
        const t = (await page.locator('.ant-drawer-right').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
        hits[nm] = t.includes(nm) || new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(t);
      }
      const raw = (await page.locator('.ant-drawer-right').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500);
      await page.keyboard.press('Escape').catch(() => null);
      return { opened: true, hits, raw, drawerTitle: title };
    }

    // ── Chứng nhân MOI_45 ──
    await k.run(['HKG_MOI_45'], async () => {
      console.log('[probe] WITNESS HKG_MOI_45 start');
      const gY = await makeGroup('MOI_45_Y', ['chu_tri', 'thanh_vien']);
      const m = await seedMix('MOI_45', {
        groups: [{ g: gY, members: ['chu_tri', 'thanh_vien'] }],
        tomorrow: { hh: 13 },
      });
      console.log('[probe] MOI_45 seeded', m.id);
      const calTruong = await k.onCalendar('chu_tri', m.title);
      const bellTruong = await as('chu_tri', async (p) => {
        const t = await k.bellText(p);
        return t.includes(m.title) || t.includes('MOI_45');
      });
      const ev = await as('chu_tri', async (p) => {
        await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(2000);
        return [await shot(p, 'HKG_MOI_45', 'lich')];
      });
      grade(
        'HKG_MOI_45',
        { truongCoTbHoacLich: bellTruong || calTruong },
        'Trưởng ∈ subset Nhóm → có TB/lịch (tư cách TV nhóm)',
        { actual: `bellTruong=${bellTruong} calTruong=${calTruong}`, evidence: ev }
      );
      const last = k.results[k.results.length - 1];
      report.results.push({ id: 'WITNESS_HKG_MOI_45', status: last.status, actual: last.actual || last.summary });
      console.log('[probe] WITNESS', last.status, last.summary || last.actual);
    });

    // ── Case gốc MOI_40 × REPEAT ──
    for (let i = 1; i <= REPEAT; i++) {
      if (!want('HKG_MOI_40')) break;
      const runId = REPEAT > 1 ? `HKG_MOI_40_R${i}` : 'HKG_MOI_40';
      console.log(`[probe] CASE GỐC ${runId} start`);
      // Nhóm Y chứa outsider (không ∈ ĐV X) + ho_tro (nhiễu)
      const gY = await makeGroup(`MOI_40_Y_R${i}`, ['ho_tro']);
      // gắn QA_khach vào nhóm qua UI/API nếu endpoint cho — tối thiểu seed meeting chỉ mời ĐV
      const addMem = await adm.api('PUT', '/api/group-general/' + gY.id, {
        id: gY.id,
        groupName: gY.groupName,
        groupCode: gY.groupCode || '',
        description: gY.description || 'QA-AUTOTEST probe-8832',
        memberTypes: 'User',
        members: [
          { memberId: ids.ho_tro, memberType: 'User', memberName: 'ho_tro' },
          { memberId: guest.id, memberType: 'User', memberName: 'khach' },
        ],
      });
      console.log('[probe] group add outsider', addMem.status);
      const m = await seedMix(`MOI_40_R${i}`, { unit: fix, tomorrow: { hh: 10 + i } });
      const cfg = await adm.api('GET', '/api/meeting-config/' + m.id);
      const st = cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.status;
      console.log('[probe] MOI_40 seeded', m.id, 'status=', st, 'group', gY.groupName);
      if (st !== 4 && st !== 'ANNOUNCED' && st !== 1) {
        // 4=ANNOUNCED trên API diag; 1 đôi khi = chờ diễn ra tùy map
        console.log('[probe] WARN meeting status unexpected', st, JSON.stringify(cfg.json && cfg.json.meetingInformation).slice(0, 200));
      }
      let probe = { opened: false, hits: {}, raw: '', drawerTitle: '' };
      let pageUrl = '';
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(1500);
        pageUrl = p.url();
        const btns = await k.btnsOf(p);
        console.log('[probe] wait url', pageUrl.replace(L.BASE, ''));
        console.log('[probe] wait btns', btns.join(' | ') || '(none)');
        // Không Xác nhận trước — giữ nút Ủy quyền (đối chứng UI-diag 02/12)
        probe = await probeDelegateList(p, [IN_OU_NAME, OUTSIDER_NAME]);
        await shot(p, runId, 'drawer');
      });
      const hasInOu = !!probe.hits[IN_OU_NAME];
      const hasOutsider = !!probe.hits[OUTSIDER_NAME];
      const actual = `status=${st} hasInOu=${hasInOu} hasOutsider=${hasOutsider} drawer="${probe.drawerTitle}" hits=${JSON.stringify(probe.hits)} raw=${(probe.raw || '').slice(0, 180)} group=${gY.groupName} outsider=${OUTSIDER_NAME}`;
      console.log('[probe]', runId, actual);

      if (!probe.opened) {
        blocked(runId, 'TOOL', 'Không mở được drawer ủy quyền — chưa chấm vế D', { actual });
      } else if (!hasInOu) {
        blocked(runId, 'TOOL', 'Đối chứng dương thiếu: không thấy TV thuộc ĐV sau search — chưa chấm vế D', { actual });
      } else {
        grade(
          runId,
          { hasInOu, noOutsider: !hasOutsider },
          'Danh sách cử có TV thuộc ĐV; không có người ngoài ĐV (vd khách mời / chỉ ∈ nhóm ngoài)',
          { actual }
        );
      }
      const last = k.results[k.results.length - 1];
      report.results.push({
        id: runId,
        status: last.status,
        summary: last.summary,
        actual: last.actual || actual,
        drawerTitle: probe.drawerTitle,
      });
      console.log('[probe] GỐC', runId, last.status, last.summary);
    }

    await dropAll();
    report.finished = new Date().toISOString();
    report.kitResults = k.results;
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(OUT, 'REPORT.md'), [
      '# Probe #8832 · HKG_MOI_40',
      '',
      `- OUT: \`${OUT}\``,
      `- Fix: \`2a84a2e55\``,
      `- Started: ${report.started}`,
      '',
      '| ID | Status | Actual |',
      '|---|---|---|',
      ...report.results.map((r) => `| ${r.id} | **${r.status}** | ${(r.actual || r.summary || '').replace(/\|/g, '/')} |`),
      '',
    ].join('\n'));
    console.log(JSON.stringify(report.results, null, 2));
    await finish();
  } catch (e) {
    report.error = String(e && e.stack || e);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
    await crash(e);
  }
}

main();
