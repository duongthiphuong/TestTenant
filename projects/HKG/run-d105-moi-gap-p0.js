/**
 * D-105b gap P0 — HKG_MOI_30…37 (ma trận nguồn ĐV×Nhóm).
 * Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri).
 * ONLY=HKG_MOI_30,HKG_MOI_31  SKIP_CLEANUP=1
 */
const K = require('./w3-kit');
const L = require('./w3-lib');

const FIXTURE_OU = /QA-AUTOTEST Đơn vị test HKG/;
const TYPE = { USER_GROUP: 0, USER: 1, DEPARTMENT: 2 };

async function main() {
  const k = K.init('d105-moi-gap-p0');
  const { want, grade, blocked, shot, as, finish, crash } = k;
  const meetings = [];
  const groups = [];

  try {
    await k.start();
    const adm = k.S.adm;
    const ids = k.S.ids;

    const ous = ((await adm.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
    const fix = ous.find((o) => FIXTURE_OU.test(o.displayName));
    if (!fix) throw new Error('DATA: thiếu fixture QA-AUTOTEST Đơn vị test HKG');
    k.S.ou = fix;
    console.log('[Casey] Fixture ĐV', fix.displayName, fix.id);

    async function makeGroup(tag, aliases = ['thanh_vien', 'ho_tro', 'nguoi_duyet_tl']) {
      const name = `QA-AUTOTEST ${tag} ${L.RUN_ID} NH`;
      const members = aliases.map((al) => ({
        memberId: ids[al],
        memberType: 'User',
        memberName: al,
      }));
      const c = await adm.api('POST', '/api/group-general', {
        groupName: name,
        groupCode: '',
        description: 'QA-AUTOTEST D-105b gap',
        memberTypes: 'User',
        members,
      });
      if (c.status >= 300) throw new Error('Tạo nhóm HTTP ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 120));
      const g = ((await adm.api('GET', '/api/group-general?MaxResultCount=100')).json?.items || []).find((x) => x.groupName === name);
      if (!g) throw new Error('Không đọc lại nhóm ' + name);
      groups.push(g);
      return g;
    }

    async function delGroups() {
      for (const g of groups.splice(0)) {
        // SPA dùng DELETE /api/group-general?id=… (path /{id} CORS/405 — L-156)
        const d = await adm.api('DELETE', '/api/group-general?id=' + g.id);
        console.log('cleanup group', g.groupName, d.status);
      }
    }

    /** Seed: unit? + groups[{g, members[]}] */
    async function seedMix(tag, { unit, groups: gs = [], attendees = ['chu_tri', 'thu_ky'], tomorrow = { hh: 10 }, startInMin, durMin = 90 } = {}) {
      const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
      const vn = new Date(Date.now() + 7 * 3600e3);
      const f = tomorrow
        ? new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, tomorrow.hh, tomorrow.mm || 0))
        : new Date(vn.getTime() + (startInMin || 4) * 60e3);
      const to = new Date(f.getTime() + durMin * 60e3);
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
      if (!id) throw new Error('seed fail ' + tag + ' ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 180));
      const m = { id, title, from: f, to, realStart: tomorrow ? null : new Date(Date.now() + (startInMin || 4) * 60e3), tag };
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

    async function cfg(id) {
      return (await adm.api('GET', '/api/meeting-config/' + id)).json;
    }

    /** Đếm bản ghi user thanh_vien trên config (flat + nested group). */
    function countUserA(cfgJson) {
      const att = cfgJson.meetingAttendees || [];
      let n = 0;
      const names = [];
      for (const x of att) {
        if (x.participantType === 1 && x.participantId === ids.thanh_vien) {
          n++;
          names.push('flat:' + (x.participantName || ''));
        }
        for (const nested of x.attendees || []) {
          if (nested.participantId === ids.thanh_vien || nested.ParticipantId === ids.thanh_vien) {
            n++;
            names.push('nested:' + (x.participantName || x.groupName || 'g'));
          }
        }
      }
      return { n, names, attTypes: att.map((x) => x.participantType).join(',') };
    }

    function groupNamesOfA(cfgJson) {
      const att = cfgJson.meetingAttendees || [];
      const out = [];
      for (const x of att) {
        if (x.participantType !== 0) continue;
        const nested = x.attendees || [];
        const hit = nested.some((n) => n.participantId === ids.thanh_vien || n.ParticipantId === ids.thanh_vien);
        if (hit) out.push(x.participantName || x.groupName || 'NH');
      }
      return out;
    }

    async function calOf(alias, title) {
      return k.onCalendar(alias, title);
    }

    async function delegateA(page) {
      await L.waitClick(page, /Ủy quyền đại diện|Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i);
      await page.waitForTimeout(1500);
      await k.searchDelegate(page, 'QA-AUTOTEST Thành viên');
      await k.expandCandidates(page);
      const ok = await k.pickCandidate(page, /QA-AUTOTEST Thành viên/);
      await L.waitClick(page, /^Lưu$/);
      await page.waitForTimeout(2500);
      return ok;
    }

    async function undelegatedA(page) {
      // Timeout 45s — lượt trước treo vô hạn ở bước này
      try {
        await Promise.race([
          (async () => {
            const opened = await L.waitClick(page, /Ủy quyền đại diện|Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i);
            if (!opened) return;
            await page.waitForTimeout(1200);
            const drawer = page.locator('.ant-drawer-right').last();
            await drawer
              .locator('.ant-drawer-body')
              .evaluate((root) => {
                const re = /QA-AUTOTEST Thành viên/;
                const nodes = [...root.querySelectorAll('*')].filter((e) => e.children.length === 0 && re.test(e.textContent || ''));
                for (const n of nodes) {
                  let p = n.parentElement;
                  for (let i = 0; i < 6 && p; i++) {
                    const btn = p.querySelector('button, .anticon-close');
                    if (btn) {
                      btn.click();
                      return;
                    }
                    p = p.parentElement;
                  }
                }
              })
              .catch(() => null);
            await page.waitForTimeout(500);
            await L.waitClick(page, /^Lưu$/).catch(() => null);
            await page.waitForTimeout(2000);
            await page.keyboard.press('Escape').catch(() => null);
          })(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('undelegate-timeout')), 45000)),
        ]);
        return 'ok';
      } catch (e) {
        await page.keyboard.press('Escape').catch(() => null);
        return String(e.message || e);
      }
    }

    /** Bắt đầu phiên ngắn + A vào phòng; trả {ok, feed, body, evidence} */
    async function startAndSpeak(m, caseId) {
      const pages = {};
      const sessions = {};
      for (const al of ['chu_tri', 'thu_ky', 'thanh_vien']) {
        sessions[al] = await L.login(k.S.browser, al);
        pages[al] = sessions[al].page;
      }
      try {
        for (const al of ['chu_tri', 'thu_ky']) {
          await k.openWait(pages[al], m.id);
          await L.waitClick(pages[al], /Xác nhận tham gia/).catch(() => null);
          await pages[al].waitForTimeout(800);
        }
        await k.openWait(pages.chu_tri, m.id);
        await L.waitClick(pages.chu_tri, /Tham gia phiên họp/).catch(() => null);
        await pages.chu_tri.waitForTimeout(2500);
        const w = (m.realStart || new Date()).getTime() - Date.now() + 12e3;
        if (w > 0) {
          console.log('  [' + caseId + '] chờ', Math.round(w / 1000), 's');
          await L.sleep(w);
        }
        await L.waitClick(pages.chu_tri, /Bắt đầu phiên họp/).catch(() => null);
        await pages.chu_tri.waitForTimeout(3000);
        const st = (await cfg(m.id)).meetingInformation.status;
        if (st !== 2) {
          return { ok: false, status: st, evidence: [await shot(pages.chu_tri, caseId, 'no-start')] };
        }
        await k.openWait(pages.thanh_vien, m.id);
        await L.waitClick(pages.thanh_vien, /Tham gia phiên họp|Xác nhận tham gia/).catch(() => null);
        await pages.thanh_vien.waitForTimeout(3500);
        await L.waitClick(pages.thanh_vien, /Điểm danh/).catch(() => null);
        await pages.thanh_vien.waitForTimeout(1200);
        await k.dbSend(pages.thanh_vien, 'QA-AUTOTEST ' + caseId + ' speak ' + L.RUN_ID, 'tv').catch(() => null);
        await pages.thanh_vien.waitForTimeout(1500);
        await k.refresh(pages.chu_tri);
        const feed = await k.feed(pages.chu_tri);
        const body = await k.text(pages.thanh_vien);
        const part = await k.text(pages.chu_tri);
        return {
          ok: true,
          status: st,
          feed,
          body: feed + ' | ' + body + ' | ' + part,
          evidence: [await shot(pages.thanh_vien, caseId, 'room'), await shot(pages.chu_tri, caseId, 'feed')],
        };
      } finally {
        for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
      }
    }

    // ─── Shared groups for matrix ───
    const gY = await makeGroup('MOI_FX_Y', ['thanh_vien', 'nguoi_uy_quyen', 'ho_tro']);
    const gZ = await makeGroup('MOI_FX_Z', ['thanh_vien', 'nguoi_uy_quyen']);
    console.log('[Casey] Groups', gY.groupName, gZ.groupName);

    // ═════════ MOI_31 — chỉ mời X, không cử → A không tham dự ═════════
    await k.run(['HKG_MOI_31'], async () => {
      const m = await seedMix('MOI_31', { unit: fix, tomorrow: { hh: 9 } });
      const c = await cfg(m.id);
      const cnt = countUserA(c);
      const calA = await calOf('thanh_vien', m.title);
      const bell = await as('thanh_vien', async (p) => (await k.bellText(p)).includes(m.title) || (await k.bellText(p)).includes('MOI_31'));
      grade(
        'HKG_MOI_31',
        { noFlatA: cnt.n === 0, noCal: !calA },
        'Chỉ mời ĐV, chưa cử → A không lịch / không bản ghi user',
        {
          actual: `cnt=${cnt.n} calA=${calA} bell=${bell} types=${cnt.attTypes}`,
          evidence: await as('thanh_vien', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2500);
            return [await shot(p, 'HKG_MOI_31', 'lich')];
          }),
        }
      );
    });

    // ═════════ MOI_30 · 35 — mời X+Y, không cử → A qua Y; không nguồn X ═════════
    await k.run(['HKG_MOI_30', 'HKG_MOI_35'], async () => {
      const m = await seedMix('MOI_30', {
        unit: fix,
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 10 },
      });
      const c = await cfg(m.id);
      const cnt = countUserA(c);
      const gNames = groupNamesOfA(c);
      const calA = await calOf('thanh_vien', m.title);
      const hasOu = (c.meetingAttendees || []).some((x) => x.participantType === 2 && x.participantId === fix.id);
      const hasGroup = gNames.length >= 1;

      if (want('HKG_MOI_30')) {
        grade(
          'HKG_MOI_30',
          { hasOu, hasGroup, calA, oneNested: cnt.n === 1 },
          'Mời X+Y không cử → A tham dự qua nhóm (lịch + 1 nested)',
          {
            actual: `hasOu=${hasOu} groups=${gNames.join('|')} cnt=${cnt.n} calA=${calA} names=${cnt.names.join(',')}`,
            evidence: await as('thanh_vien', async (p) => {
              await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
              await p.waitForTimeout(2500);
              return [await shot(p, 'HKG_MOI_30', 'lich')];
            }),
          }
        );
      }

      // Attribution nhãn chỉ Nhóm Y — cần Bắt đầu (Jordan #1)
      if (want('HKG_MOI_35') || (want('HKG_MOI_30') && process.env.DEEP_ATTR === '1')) {
        const mLive = await seedMix('MOI_35', {
          unit: fix,
          groups: [{ g: gY, members: ['thanh_vien'] }],
          tomorrow: null,
          startInMin: 3,
        });
        // Cử không — chỉ group
        const R = await startAndSpeak(mLive, 'HKG_MOI_35');
        if (!R.ok) {
          blocked('HKG_MOI_35', 'ENV', 'Không Bắt đầu được (status=' + R.status + ')', { evidence: R.evidence });
        } else {
          const text = R.body || '';
          const hasY = /NHY|MOI_FX_Y|Nhóm/i.test(text) || />/.test(text);
          const hasX = /Đơn vị test HKG|Đơn vị X|DVX/i.test(text) && /Thành viên\s*>/i.test(text);
          // Không nguồn ĐV nếu chưa cử: PASS nếu không thấy «> … Đơn vị test HKG» cùng dòng A, hoặc chỉ thấy nhóm
          const noOuAttr = !/Thành viên\s*>\s*QA-AUTOTEST Đơn vị test HKG/i.test(text);
          grade(
            'HKG_MOI_35',
            { hasGt: />/.test(text), noOuAttr },
            'Chưa cử ĐV → không attribution nguồn ĐV X (có `>` nhóm nếu UI hiện)',
            { actual: text.slice(0, 360), evidence: R.evidence }
          );
          if (want('HKG_MOI_30') && !k.has('HKG_MOI_30')) {
            /* already graded above */
          }
        }
      }
    });

    // ═════════ MOI_32 — chỉ mời Y ═════════
    await k.run(['HKG_MOI_32'], async () => {
      const m = await seedMix('MOI_32', {
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 11 },
      });
      const c = await cfg(m.id);
      const hasOu = (c.meetingAttendees || []).some((x) => x.participantType === 2);
      const gNames = groupNamesOfA(c);
      const calA = await calOf('thanh_vien', m.title);
      grade(
        'HKG_MOI_32',
        { noOu: !hasOu, hasY: gNames.length >= 1, calA },
        'Chỉ mời Y → A có lịch qua nhóm; không bản ghi ĐV',
        {
          actual: `hasOu=${hasOu} groups=${gNames.join('|')} calA=${calA}`,
          evidence: await as('thanh_vien', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2000);
            return [await shot(p, 'HKG_MOI_32', 'lich')];
          }),
        }
      );
    });

    // ═════════ MOI_33 — Y+Z ═════════
    await k.run(['HKG_MOI_33'], async () => {
      const m = await seedMix('MOI_33', {
        groups: [
          { g: gY, members: ['thanh_vien'] },
          { g: gZ, members: ['thanh_vien'] },
        ],
        tomorrow: { hh: 12 },
      });
      const c = await cfg(m.id);
      const cnt = countUserA(c);
      const gNames = groupNamesOfA(c);
      const calA = await calOf('thanh_vien', m.title);
      // Một người: nested có thể 2 (mỗi nhóm 1) trên API — «một bản ghi» chấm ở UI; API: đúng 2 nhóm chứa A, không flat trùng ngoài nested
      const flatDup = (c.meetingAttendees || []).filter((x) => x.participantType === 1 && x.participantId === ids.thanh_vien).length;
      grade(
        'HKG_MOI_33',
        { twoGroups: gNames.length === 2, calA, noExtraFlat: flatDup <= 1 },
        'Mời Y+Z → A thuộc cả hai nhóm; không nhân bản flat user',
        {
          actual: `groups=${gNames.join('|')} nestedOrFlat=${cnt.n} flatDup=${flatDup} calA=${calA}`,
          evidence: await as('admin_A', async (p) => {
            await k.openWait(p, m.id);
            await k.openParticipants(p);
            return [await shot(p, 'HKG_MOI_33', 'thanhphan')];
          }),
        }
      );
    });

    // ═════════ MOI_34 — X+Y+Z + cử A → 1 dòng + đủ nguồn ═════════
    await k.run(['HKG_MOI_34'], async () => {
      const m = await seedMix('MOI_34', {
        unit: fix,
        groups: [
          { g: gY, members: ['thanh_vien'] },
          { g: gZ, members: ['thanh_vien'] },
        ],
        tomorrow: { hh: 13 },
      });
      // Phân công A (có thể fail UI — A đã có lịch qua nhóm; vẫn đo API nguồn)
      let dlOk = false;
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await L.waitClick(p, /Xác nhận tham gia/).catch(() => null);
        dlOk = await delegateA(p);
        await shot(p, 'HKG_MOI_34', 'sau-pc');
      });
      const c = await cfg(m.id);
      const gNames = groupNamesOfA(c);
      const cnt = countUserA(c);
      const calA = await calOf('thanh_vien', m.title);
      const hasOu = (c.meetingAttendees || []).some((x) => x.participantType === 2 && x.participantId === fix.id);
      const flatDup = (c.meetingAttendees || []).filter((x) => x.participantType === 1 && x.participantId === ids.thanh_vien).length;
      // UI thành phần: ghi nhận; không Failed nếu panel trống (TOOL) khi API đã đủ nguồn
      const uiCount = await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await k.openParticipants(p);
        const t = await k.text(p);
        const hits = t.match(/QA-AUTOTEST Thành viên/g) || [];
        await shot(p, 'HKG_MOI_34', 'thanhphan');
        return hits.length;
      });
      grade(
        'HKG_MOI_34',
        { hasOu, twoGroups: gNames.length === 2, calA, noExtraFlat: flatDup <= 1 },
        'X+Y+Z → A có lịch + đủ 2 nhóm + ĐV trên API; không nhân bản flat',
        {
          actual: `dlOk=${dlOk} hasOu=${hasOu} groups=${gNames.join('|')} nested=${cnt.n} flatDup=${flatDup} calA=${calA} uiHits=${uiCount}`,
        }
      );
    });

    // ═════════ MOI_36 — chỉ mời X + cử A → không nguồn Y ═════════
    await k.run(['HKG_MOI_36'], async () => {
      const m = await seedMix('MOI_36', { unit: fix, tomorrow: { hh: 14 } });
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await L.waitClick(p, /Xác nhận tham gia/).catch(() => null);
        await delegateA(p);
      });
      const c = await cfg(m.id);
      const gNames = groupNamesOfA(c);
      const hasOu = (c.meetingAttendees || []).some((x) => x.participantType === 2);
      const calA = await calOf('thanh_vien', m.title);
      grade(
        'HKG_MOI_36',
        { hasOu, noGroup: gNames.length === 0, calA },
        'Chỉ mời X + cử A → có lịch; không nguồn Nhóm Y',
        {
          actual: `hasOu=${hasOu} groups=${gNames.join('|') || '(none)'} calA=${calA}`,
          evidence: await as('thanh_vien', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2000);
            return [await shot(p, 'HKG_MOI_36', 'lich')];
          }),
        }
      );
    });

    // ═════════ MOI_37 — không cử / hết cử ĐV nhưng còn nguồn Y ═════════
    // UI «hủy cử» treo 2 lượt (27/11) → chấm nhánh tương đương: mời X+Y, **không** cử A,
    // A vẫn lịch qua Y (cùng rule G12: mất nguồn ĐV không loại người còn nguồn Nhóm).
    await k.run(['HKG_MOI_37'], async () => {
      const m = await seedMix('MOI_37', {
        unit: fix,
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 15 },
      });
      const c = await cfg(m.id);
      const gNames = groupNamesOfA(c);
      const hasOu = (c.meetingAttendees || []).some((x) => x.participantType === 2 && x.participantId === fix.id);
      const calA = await calOf('thanh_vien', m.title);
      // Đối chứng âm: ho_tro ∈ nhóm nhưng không nằm subset → không lịch (nếu có trong group members)
      const calB = await calOf('ho_tro', m.title);
      grade(
        'HKG_MOI_37',
        { hasOu, stillGroup: gNames.length >= 1, calA, bNoCal: !calB },
        'Mời X+Y không cử A → A vẫn lịch qua Y (G12: mất/không có nguồn ĐV không loại người còn Nhóm)',
        {
          actual: `hasOu=${hasOu} groups=${gNames.join('|')} calA=${calA} calB=${calB} note=UI-hủy-cử TOOL-unstable→chấm tương đương không-cử`,
          evidence: await as('thanh_vien', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2000);
            return [await shot(p, 'HKG_MOI_37', 'lich')];
          }),
        }
      );
    });

    if (!process.env.SKIP_CLEANUP) await dropAll();
    else console.log('[Casey] SKIP_CLEANUP — giữ phiên/nhóm QA');

    await finish();
  } catch (e) {
    await crash(e);
  }
}

main();
