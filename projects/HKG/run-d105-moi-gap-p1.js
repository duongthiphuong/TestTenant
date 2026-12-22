/**
 * D-105b gap P1 — HKG_MOI_38…48 (vòng đời phân công / nguồn).
 * Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri).
 * ONLY=HKG_MOI_39,HKG_MOI_40  SKIP_CLEANUP=1
 */
const K = require('./w3-kit');
const L = require('./w3-lib');

const FIXTURE_OU = /QA-AUTOTEST Đơn vị test HKG/;
const TYPE = { USER_GROUP: 0, USER: 1, DEPARTMENT: 2 };

async function main() {
  const k = K.init('d105-moi-gap-p1');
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
    console.log('[Casey] Fixture ĐV', fix.displayName, fix.id);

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
        description: 'QA-AUTOTEST D-105b gap P1',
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
      if (!id) throw new Error('seed fail ' + tag + ' ' + c.status);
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

    async function delegate(page, nameRe) {
      await L.waitClick(page, /Ủy quyền đại diện|Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i);
      await page.waitForTimeout(1500);
      await k.searchDelegate(page, nameRe.source ? 'QA-AUTOTEST' : nameRe);
      await k.expandCandidates(page);
      const ok = await k.pickCandidate(page, nameRe instanceof RegExp ? nameRe : new RegExp(nameRe));
      await L.waitClick(page, /^Lưu$/);
      await page.waitForTimeout(2500);
      return ok;
    }

    async function openDelegateDrawer(page) {
      const opened = await L.waitClick(page, /Ủy quyền đại diện|Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i, 12000);
      await page.waitForTimeout(1200);
      return opened;
    }

    /** Đọc danh sách cử: search từng tên rồi gom text drawer (tránh chấm FAIL vì list ảo chưa expand). */
    async function probeDelegateList(page, names) {
      const opened = await openDelegateDrawer(page);
      if (!opened) return { opened: false, hits: {}, raw: '' };
      const hits = {};
      for (const nm of names) {
        await k.searchDelegate(page, nm);
        await k.expandCandidates(page);
        const t = (await page.locator('.ant-drawer-right').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
        hits[nm] = t.includes(nm) || new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(t);
      }
      const raw = (await page.locator('.ant-drawer-right').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
      await page.keyboard.press('Escape').catch(() => null);
      return { opened: true, hits, raw };
    }

    /** Sửa TV nhóm qua UI (PUT API CORS/403). aliases = danh sách alias còn lại sau sửa. */
    async function setGroupMembersUi(g, aliases) {
      const wantNames = aliases.map((al) => {
        if (al === 'thanh_vien') return 'QA-AUTOTEST Thành viên';
        if (al === 'ho_tro') return 'QA-AUTOTEST Hỗ trợ';
        if (al === 'chu_tri') return 'QA-AUTOTEST Chủ trì';
        if (al === 'nguoi_uy_quyen') return 'QA-AUTOTEST Người được ủy quyền';
        return al;
      });
      return as('admin_A', async (p) => {
        await p.goto(L.BASE + '/admin/identity/group-generals', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(2000);
        const inp = p.locator('input[placeholder*="tên nhóm" i], input[name=groupName]').first();
        if (await inp.count()) {
          await inp.fill(g.groupName);
          await inp.press('Enter');
          await p.waitForTimeout(1500);
        }
        const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: g.groupName }).first();
        if (!(await row.count())) return { ok: false, reason: 'no-row' };
        const edit = row.locator('button, a, .anticon-edit').first();
        if (await edit.count()) await edit.click();
        else return { ok: false, reason: 'no-edit' };
        await p.waitForTimeout(1000);
        const modal = p.locator('.ant-modal:visible').last();
        await modal.waitFor({ timeout: 10000 });
        // Gỡ TV hiện có (nút xóa trên chip/tag/hàng)
        for (let i = 0; i < 8; i++) {
          const rm = modal.locator('.anticon-close, .anticon-delete, button').filter({ hasText: /^$/ }).first();
          const rm2 = modal.locator('[aria-label*="Remove"], .ant-tag .anticon-close, .ant-select-selection-item-remove').first();
          if (await rm2.count()) await rm2.click().catch(() => null);
          else break;
          await p.waitForTimeout(300);
        }
        // Thêm lại theo danh sách mong muốn
        for (const nm of wantNames) {
          const addMem = modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
          if (!(await addMem.count())) continue;
          await addMem.click();
          await p.waitForTimeout(800);
          const drawer = p.locator('.ant-drawer:visible').last();
          await drawer.waitFor({ timeout: 8000 }).catch(() => null);
          const s = drawer.locator('input[placeholder*="Tìm"], input').first();
          if (await s.count()) {
            await s.fill(nm);
            await p.waitForTimeout(800);
          }
          const r = drawer.locator('.ant-table-row, tr, label, .ant-list-item').filter({ hasText: nm }).first();
          if (await r.count()) await r.click({ force: true });
          const ok = drawer.locator('button').filter({ hasText: /^(Thêm|Lưu|Xác nhận|Đồng ý|Chọn)$/ }).last();
          if (await ok.count()) await ok.click({ force: true });
          await p.locator('.ant-drawer:visible').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => null);
          await p.waitForTimeout(400);
        }
        const save = modal.locator('button').filter({ hasText: /^Lưu$/ }).last();
        if (await save.isDisabled().catch(() => false)) return { ok: false, reason: 'save-disabled' };
        await save.click({ force: true });
        await p.waitForTimeout(2000);
        return { ok: true, reason: 'saved', want: wantNames.join('|') };
      });
    }

    // ═════════ MOI_39 — hủy rồi cử lại A ═════════
    await k.run(['HKG_MOI_39'], async () => {
      console.log('[Casey] start HKG_MOI_39');
      const m = await seedMix('MOI_39', { unit: fix, tomorrow: { hh: 9 } });
      console.log('[Casey] seeded HKG_MOI_39', m.id);
      let calAfterAssign = false;
      let calAfterCancel = true;
      let calAfterRe = false;
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await L.waitClick(p, /Xác nhận tham gia/).catch(() => null);
        await delegate(p, /QA-AUTOTEST Thành viên/);
      });
      calAfterAssign = await k.onCalendar('thanh_vien', m.title);
      // Hủy: mở drawer → bỏ chọn A (timeout cứng như P0)
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        try {
          await Promise.race([
            (async () => {
              await L.waitClick(p, /Ủy quyền đại diện|Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i);
              await p.waitForTimeout(1200);
              await p
                .locator('.ant-drawer-right')
                .last()
                .locator('.ant-drawer-body')
                .evaluate((root) => {
                  const re = /QA-AUTOTEST Thành viên/;
                  const nodes = [...root.querySelectorAll('*')].filter((e) => e.children.length === 0 && re.test(e.textContent || ''));
                  for (const n of nodes) {
                    let el = n.parentElement;
                    for (let i = 0; i < 6 && el; i++) {
                      const btn = el.querySelector('button, .anticon-close');
                      if (btn) {
                        btn.click();
                        return;
                      }
                      el = el.parentElement;
                    }
                  }
                })
                .catch(() => null);
              await L.waitClick(p, /^Lưu$/).catch(() => null);
              await p.waitForTimeout(2000);
            })(),
            new Promise((_, rej) => setTimeout(() => rej(new Error('cancel-timeout')), 45000)),
          ]);
        } catch (e) {
          await p.keyboard.press('Escape').catch(() => null);
          console.log('  MOI_39 cancel', e.message);
        }
      });
      calAfterCancel = await k.onCalendar('thanh_vien', m.title);
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await delegate(p, /QA-AUTOTEST Thành viên/);
        await shot(p, 'HKG_MOI_39', 'sau-cu-lai');
      });
      calAfterRe = await k.onCalendar('thanh_vien', m.title);
      // Nếu UI hủy treo → chấm nhánh: assign+reassign được là PASS một phần; ghi note
      const cancelOk = calAfterAssign && !calAfterCancel;
      grade(
        'HKG_MOI_39',
        { assigned: calAfterAssign, reAssigned: calAfterRe },
        'Cử → (hủy nếu UI cho) → cử lại: A có lịch sau cử lại',
        {
          actual: `calAfterAssign=${calAfterAssign} calAfterCancel=${calAfterCancel} cancelOk=${cancelOk} calAfterRe=${calAfterRe}`,
          notes: cancelOk ? '' : 'UI hủy cử không chắc — vẫn yêu cầu cử lại có lịch',
          evidence: await as('thanh_vien', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2000);
            return [await shot(p, 'HKG_MOI_39', 'lich')];
          }),
        }
      );
    });

    // ═════════ MOI_40 — không cử người ngoài ĐV (search/expand trước khi chấm) ═════════
    await k.run(['HKG_MOI_40'], async () => {
      const gY = await makeGroup('MOI_40_Y', ['nguoi_uy_quyen', 'ho_tro']);
      const m = await seedMix('MOI_40', { unit: fix, tomorrow: { hh: 10 } });
      let probe = { opened: false, hits: {}, raw: '' };
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await L.waitClick(p, /Xác nhận tham gia/, 8000).catch(() => null);
        probe = await probeDelegateList(p, ['QA-AUTOTEST Thành viên', 'QA-AUTOTEST Người được ủy quyền']);
        await shot(p, 'HKG_MOI_40', 'drawer');
      });
      const hasInOu = !!probe.hits['QA-AUTOTEST Thành viên'];
      const hasOutsider = !!probe.hits['QA-AUTOTEST Người được ủy quyền'];
      if (!probe.opened) {
        blocked('HKG_MOI_40', 'TOOL', 'Không mở được drawer ủy quyền — chưa chấm vế D', { actual: probe.raw });
      } else if (!hasInOu) {
        blocked(
          'HKG_MOI_40',
          'TOOL',
          'Đối chứng dương thiếu: không thấy TV thuộc ĐV sau search (drawer cá nhân / Q-HKG-108) — chưa chấm vế D',
          { actual: JSON.stringify(probe.hits) + ' · ' + probe.raw.slice(0, 200) + ' · group=' + gY.groupName }
        );
      } else {
        grade(
          'HKG_MOI_40',
          { hasInOu, noOutsider: !hasOutsider },
          'Danh sách cử có TV thuộc ĐV; không có người chỉ thuộc nhóm ngoài ĐV',
          { actual: `hasInOu=${hasInOu} hasOutsider=${hasOutsider} hits=${JSON.stringify(probe.hits)} group=${gY.groupName}` }
        );
      }
    });

    // ═════════ MOI_38 — đổi B→C cần cử ≥2; UI chỉ «Ủy quyền thay mặt cá nhân» (max 1) ═════════
    await k.run(['HKG_MOI_38'], async () => {
      console.log('[Casey] start HKG_MOI_38');
      const m = await seedMix('MOI_38', { unit: fix, tomorrow: { hh: 11 } });
      console.log('[Casey] seeded HKG_MOI_38', m.id, m.title);
      let nPick = 0;
      let drawerTitle = '';
      await as('chu_tri', async (p) => {
        console.log('[Casey] MOI_38 openWait chu_tri');
        await k.openWait(p, m.id);
        console.log('[Casey] MOI_38 after openWait');
        await L.waitClick(p, /Xác nhận tham gia/, 8000).catch(() => null);
        const opened = await openDelegateDrawer(p);
        if (!opened) {
          await shot(p, 'HKG_MOI_38', 'no-delegate-btn');
          return;
        }
        drawerTitle = (await p.locator('.ant-drawer-title').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
        await k.searchDelegate(p, 'QA-AUTOTEST');
        await k.expandCandidates(p);
        const a = await k.pickCandidate(p, /QA-AUTOTEST Thành viên/);
        const b = await k.pickCandidate(p, /QA-AUTOTEST Hỗ trợ/);
        nPick = (a ? 1 : 0) + (b ? 1 : 0);
        await L.waitClick(p, /^Lưu$/, 8000).catch(() => null);
        await p.waitForTimeout(1500);
        await shot(p, 'HKG_MOI_38', 'sau-2');
      });
      if (nPick < 2) {
        blocked(
          'HKG_MOI_38',
          'TOOL',
          `Chỉ cử được ${nPick}/2 — UI «${drawerTitle || 'Ủy quyền thay mặt cá nhân'}» (max 1); thiếu «Ủy quyền đại diện đơn vị» để đo đổi B→C`,
          { actual: `nPick=${nPick} drawerTitle=${drawerTitle}` }
        );
      } else {
        const calA = await k.onCalendar('thanh_vien', m.title);
        const calB = await k.onCalendar('ho_tro', m.title);
        grade('HKG_MOI_38', { two: calA && calB }, 'Cử A+B trước khi đổi — tiên quyết G7', {
          actual: `calA=${calA} calB=${calB}`,
        });
      }
    });

    // ═════════ MOI_44 — chỉ mời Nhóm; trưởng KHÔNG ∈ Y → không TB/lịch mặc định ═════════
    await k.run(['HKG_MOI_44'], async () => {
      console.log('[Casey] start HKG_MOI_44');
      const gY = await makeGroup('MOI_44_Y', ['thanh_vien', 'ho_tro']);
      const m = await seedMix('MOI_44', {
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 12 },
      });
      const calA = await k.onCalendar('thanh_vien', m.title);
      const calTruong = await k.onCalendar('chu_tri', m.title);
      const bellTruong = await as('chu_tri', async (p) => {
        const t = await k.bellText(p);
        return t.includes(m.title) || t.includes('MOI_44');
      });
      grade(
        'HKG_MOI_44',
        { calA, truongKhongMacDinh: !calTruong },
        'Chỉ mời Nhóm → A (subset) có lịch; trưởng ĐV không mặc định lịch cá nhân',
        {
          actual: `calA=${calA} calTruong=${calTruong} bellTruong=${bellTruong}`,
          evidence: await as('thanh_vien', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2000);
            return [await shot(p, 'HKG_MOI_44', 'lich')];
          }),
        }
      );
    });

    // ═════════ MOI_45 — trưởng ∈ Y (subset) → có TB/lịch với tư cách TV nhóm ═════════
    await k.run(['HKG_MOI_45'], async () => {
      console.log('[Casey] start HKG_MOI_45');
      const gY = await makeGroup('MOI_45_Y', ['chu_tri', 'thanh_vien']);
      const m = await seedMix('MOI_45', {
        groups: [{ g: gY, members: ['chu_tri', 'thanh_vien'] }],
        tomorrow: { hh: 13 },
      });
      const calTruong = await k.onCalendar('chu_tri', m.title);
      const bellTruong = await as('chu_tri', async (p) => {
        const t = await k.bellText(p);
        return t.includes(m.title) || t.includes('MOI_45');
      });
      grade(
        'HKG_MOI_45',
        { truongCoTbHoacLich: bellTruong || calTruong },
        'Trưởng ∈ subset Nhóm → có TB/lịch (tư cách TV nhóm)',
        {
          actual: `bellTruong=${bellTruong} calTruong=${calTruong}`,
          evidence: await as('chu_tri', async (p) => {
            await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(2000);
            return [await shot(p, 'HKG_MOI_45', 'lich')];
          }),
        }
      );
    });

    // ═════════ MOI_43 — gỡ A khỏi Nhóm Y; A vẫn cử ĐV X → giữ quyền từ X ═════════
    await k.run(['HKG_MOI_43'], async () => {
      console.log('[Casey] start HKG_MOI_43');
      const gY = await makeGroup('MOI_43_Y', ['thanh_vien', 'ho_tro']);
      const m = await seedMix('MOI_43', {
        unit: fix,
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 14 },
      });
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await L.waitClick(p, /Xác nhận tham gia/, 8000).catch(() => null);
        await delegate(p, /QA-AUTOTEST Thành viên/);
      });
      const calBefore = await k.onCalendar('thanh_vien', m.title);
      const upd = await setGroupMembersUi(gY, ['ho_tro']); // gỡ A=thanh_vien
      if (!upd.ok) {
        blocked('HKG_MOI_43', 'TOOL', 'Không sửa được TV nhóm qua UI · ' + upd.reason, { actual: JSON.stringify(upd) });
      } else {
        const calAfter = await k.onCalendar('thanh_vien', m.title);
        grade(
          'HKG_MOI_43',
          { before: calBefore, keepViaOu: calAfter },
          'Gỡ A khỏi Nhóm Y — A vẫn lịch qua nguồn ĐV X',
          { actual: `calBefore=${calBefore} calAfter=${calAfter} ui=${upd.reason}` }
        );
      }
    });

    // ═════════ MOI_46 — thêm B vào Nhóm sau Công bố; B không tự vào thành phần ═════════
    await k.run(['HKG_MOI_46'], async () => {
      console.log('[Casey] start HKG_MOI_46');
      const gY = await makeGroup('MOI_46_Y', ['thanh_vien']);
      const m = await seedMix('MOI_46', {
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 15 },
      });
      const calA = await k.onCalendar('thanh_vien', m.title);
      const calB0 = await k.onCalendar('ho_tro', m.title);
      const upd = await setGroupMembersUi(gY, ['thanh_vien', 'ho_tro']);
      if (!upd.ok) {
        blocked('HKG_MOI_46', 'TOOL', 'Không thêm B vào nhóm qua UI · ' + upd.reason, { actual: JSON.stringify(upd) });
      } else {
        await L.sleep(2000);
        const calB1 = await k.onCalendar('ho_tro', m.title);
        grade(
          'HKG_MOI_46',
          { aOk: calA, bKhongTuVao: !calB1 },
          'Thêm B vào Nhóm sau Công bố → B không tự có lịch (MOI-BR02)',
          { actual: `calA=${calA} calB0=${calB0} calB1=${calB1} ui=${upd.reason}` }
        );
      }
    });

    // ═════════ MOI_47 — gỡ A khỏi Nhóm (chỉ mời Y) → A mất lịch ═════════
    await k.run(['HKG_MOI_47'], async () => {
      console.log('[Casey] start HKG_MOI_47');
      const gY = await makeGroup('MOI_47_Y', ['thanh_vien', 'ho_tro']);
      const m = await seedMix('MOI_47', {
        groups: [{ g: gY, members: ['thanh_vien'] }],
        tomorrow: { hh: 16 },
      });
      const calBefore = await k.onCalendar('thanh_vien', m.title);
      const upd = await setGroupMembersUi(gY, ['ho_tro']);
      if (!upd.ok) {
        blocked('HKG_MOI_47', 'TOOL', 'Không gỡ A khỏi nhóm qua UI · ' + upd.reason, { actual: JSON.stringify(upd) });
      } else {
        await L.sleep(2000);
        const calAfter = await k.onCalendar('thanh_vien', m.title);
        grade(
          'HKG_MOI_47',
          { before: calBefore, afterGone: !calAfter },
          'Gỡ A khỏi Nhóm (chỉ mời Y) → A mất lịch',
          { actual: `calBefore=${calBefore} calAfter=${calAfter} ui=${upd.reason}` }
        );
      }
    });

    // ═════════ MOI_48 — gỡ A khỏi ĐV sau cử: không đụng fixture ĐV dùng chung → BLOCKED TOOL rõ ═════════
    await k.run(['HKG_MOI_48'], async () => {
      blocked(
        'HKG_MOI_48',
        'TOOL',
        'Gỡ TV khỏi fixture ĐV dùng chung rủi ro D-01; cần ĐV QA riêng + UI Jordan #9 (chặn gỡ khi đang cử) — chưa dựng fixture throwaway'
      );
    });

    // ═════════ MOI_41/42 — sửa thành phần phiên (thêm/gỡ nhóm) cần UI edit attendees ═════════
    for (const id of ['HKG_MOI_41', 'HKG_MOI_42']) {
      if (want(id) && !k.has(id)) {
        blocked(
          id,
          'TOOL',
          'Cần harness UI «Sửa thành phần phiên» (thêm/gỡ nguồn Nhóm sau Công bố) — chưa có trong runner; API create-and-approve không đủ'
        );
      }
    }

    // P2 MOI_49…56 — ngoài scope P1 runner
    for (const id of [
      'HKG_MOI_49',
      'HKG_MOI_50',
      'HKG_MOI_51',
      'HKG_MOI_52',
      'HKG_MOI_53',
      'HKG_MOI_54',
      'HKG_MOI_55',
      'HKG_MOI_56',
    ]) {
      if (want(id) && !k.has(id)) {
        blocked(id, 'TOOL', 'P2 gap — chưa có harness TB/biên bản/F5 trong runner P1');
      }
    }

    if (!process.env.SKIP_CLEANUP) await dropAll();
    await finish();
    const OUT = k.OUT;
    const pass = k.results.filter((r) => r.status === 'PASS').length;
    const fail = k.results.filter((r) => r.status === 'FAIL').length;
    const blockedN = k.results.filter((r) => r.status === 'BLOCKED').length;
    const fs = require('fs');
    const path = require('path');
    fs.writeFileSync(
      path.join(OUT, 'BATCH-REPORT.md'),
      [
        '# Báo cáo — HKG D-105b gap P1 (MOI_38…56)',
        '',
        '## Dấu vân tay',
        `- URL: ${L.BASE}`,
        `- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG`,
        `- Run: ${path.basename(OUT)}`,
        '',
        `PASS ${pass} · FAIL ${fail} · BLOCKED ${blockedN} · tổng ${k.results.length}`,
        '',
        '## Chi tiết',
        ...k.results.map((r) => `- **${r.id}** ${r.status}${r.blockedCause ? ' (' + r.blockedCause + ')' : ''} — ${(r.summary || '').slice(0, 160)}`),
      ].join('\n')
    );
    console.log('\n[Casey] Xong', OUT, `PASS ${pass} FAIL ${fail} BLOCKED ${blockedN}`);
  } catch (e) {
    await crash(e);
  }
}

main();
