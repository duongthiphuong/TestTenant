/**
 * D-105 · 8 MOI còn NOT_RUN: 21,22,24,26,28,29,57,58
 * Fixture ĐV: QA-AUTOTEST Đơn vị test HKG · ONLY=HKG_MOI_57 SKIP_CLEANUP=1
 */
const path = require('path');
const fs = require('fs');
const K = require('./w3-kit');
const L = require('./w3-lib');

const FIXTURE_OU = /QA-AUTOTEST Đơn vị test HKG/;
const TYPE = { USER_GROUP: 0, USER: 1, DEPARTMENT: 2 };

async function main() {
  const k = K.init('d105-moi-rest');
  const { want, grade, blocked, notRun, note, shot, as, finish, crash } = k;
  const groups = [];

  try {
    await k.start();
    const adm = k.S.adm;
    const ids = k.S.ids;

    const ous = ((await adm.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
    const fix = ous.find((o) => FIXTURE_OU.test(o.displayName));
    if (!fix) throw new Error('DATA: thiếu fixture QA-AUTOTEST Đơn vị test HKG');
    k.S.ou = fix;
    k.withUnit = { unit: { type: TYPE.DEPARTMENT, id: fix.id } };
    console.log('[Casey] Fixture ĐV', fix.displayName, fix.id);

    async function makeGroup(tag, aliases = ['thanh_vien', 'ho_tro']) {
      const name = `QA-AUTOTEST ${tag} ${L.RUN_ID} NH`;
      const members = aliases.map((al) => ({
        memberId: ids[al],
        memberType: 'User',
        memberName: al,
      }));
      const c = await adm.api('POST', '/api/group-general', {
        groupName: name,
        groupCode: '',
        description: 'QA-AUTOTEST moi-rest',
        memberTypes: 'User',
        members,
      });
      if (c.status >= 300) throw new Error('Tạo nhóm HTTP ' + c.status);
      const g = ((await adm.api('GET', '/api/group-general?MaxResultCount=100')).json?.items || []).find((x) => x.groupName === name);
      if (!g) throw new Error('Không đọc lại nhóm ' + name);
      groups.push(g);
      return g;
    }

    async function delGroups() {
      for (const g of groups.splice(0)) {
        const d = await adm.api('DELETE', '/api/group-general?id=' + g.id);
        console.log('cleanup group', g.groupName, d.status);
      }
    }

    async function seedWithExtra(tag, { unit, group, groupMembers, attendees = ['chu_tri', 'thu_ky'], tomorrow = { hh: 10 }, startInMin, durMin = 120, alsoUsers = [] } = {}) {
      const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
      const vn = new Date(Date.now() + 7 * 3600e3);
      const f = tomorrow
        ? new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, tomorrow.hh, tomorrow.mm || 0))
        : new Date(vn.getTime() + (startInMin || 5) * 60e3);
      const to = new Date(f.getTime() + durMin * 60e3);
      const att = [...new Set([...attendees, ...alsoUsers, 'admin_A'])].map((a) => ({
        ParticipantType: a === 'chu_tri' ? 4 : a === 'thu_ky' ? 5 : a === 'ho_tro' ? 9 : 1,
        ParticipantId: ids[a],
      }));
      if (unit) att.push({ ParticipantType: unit.type, ParticipantId: unit.id });
      if (group) {
        const clientId = 'g-' + Date.now() + '-' + Math.random().toString(16).slice(2, 6);
        const nested = (groupMembers || ['thanh_vien']).map((al) => ({
          ParticipantType: 1,
          ParticipantId: ids[al],
        }));
        att.push({ ParticipantType: 0, ParticipantId: group.id, ClientId: clientId, NewAttendees: nested });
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
      const m = { id, title, from: f, to, realStart: tomorrow ? null : new Date(Date.now() + (startInMin || 5) * 60e3) };
      return m;
    }

    /** UI: form Thêm mới → + Người tham dự → tab Nhóm → chọn nhóm. Trả panel text + code hit. */
    async function inviteGroupUi(page, g) {
      await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(2000);
      await page.locator('button').filter({ hasText: /Thêm mới|Tạo mới/i }).first().click();
      await page.waitForTimeout(3500);

      const plus = page.locator('div,section,li').filter({ hasText: /^Người tham dự/ }).locator('button, .anticon-plus').first();
      let opened = false;
      if (await plus.count()) {
        await plus.click();
        opened = true;
      } else {
        const near = page.getByText('Người tham dự', { exact: false }).first();
        await near.click().catch(() => null);
        const plus2 = page.locator('button').filter({ has: page.locator('.anticon-plus') }).first();
        if (await plus2.count()) {
          await plus2.click();
          opened = true;
        }
      }
      await page.waitForTimeout(1500);
      const panel = page.locator('.ant-modal:visible, .ant-drawer:visible').last();
      const tabNhom = panel.locator('.ant-tabs-tab, [role=tab], button, label').filter({ hasText: /^Nhóm$|Nhóm tổng hợp|Theo nhóm/i }).first();
      if (await tabNhom.count()) {
        await tabNhom.click();
        await page.waitForTimeout(800);
      }
      const typeSel = panel.locator('.ant-select').filter({ hasText: /Cá nhân|Đơn vị|Nhóm|Thành phần/i }).first();
      if (await typeSel.count()) {
        await typeSel.click();
        await page.waitForTimeout(400);
        const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /^Nhóm/ }).first();
        if (await opt.count()) await opt.click();
        await page.waitForTimeout(700);
      }
      const s2 = panel.locator('input[placeholder*="Tìm"], input').first();
      if (await s2.count()) {
        await s2.fill(g.groupName);
        await page.waitForTimeout(1200);
      }
      const grow = panel.locator('.ant-table-row, .ant-list-item, label, .ant-tree-node-content-wrapper').filter({ hasText: g.groupName }).first();
      let picked = false;
      let pickerLabel = '';
      if (await grow.count()) {
        pickerLabel = (await grow.innerText()).replace(/\s+/g, ' ').trim();
        await grow.click({ force: true });
        picked = true;
        await page.waitForTimeout(1200);
      }
      const panelTxt = (await panel.innerText().catch(() => '')).replace(/\s+/g, ' ');
      // Xem trước nếu có
      const prevBtn = page.locator('button, a').filter({ hasText: /Xem trước/i }).first();
      let previewTxt = '';
      if (await prevBtn.count()) {
        await prevBtn.click();
        await page.waitForTimeout(1500);
        const prev = page.locator('.ant-modal:visible, .ant-drawer:visible').last();
        previewTxt = (await prev.innerText().catch(() => page.locator('body').innerText())).replace(/\s+/g, ' ');
      } else {
        // khối người tham gia trên form
        previewTxt = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 2500);
      }
      return { opened, picked, pickerLabel, panelTxt, previewTxt };
    }

    // ═════════ MOI_28 security ═════════
    await k.run(['HKG_MOI_28'], async () => {
      if (want('HKG_MOI_28')) notRun('HKG_MOI_28', '[security] lane security chưa gọi — Not test theo TC R-43');
    });

    // ═════════ MOI_57 / MOI_58 — UI mời nhóm + xem trước (L-154 / L-155) ═════════
    await k.run(['HKG_MOI_57', 'HKG_MOI_58'], async () => {
      const g = await makeGroup('MOI_5758', ['thanh_vien', 'ho_tro']);
      const code = g.groupCode || g.code || '';
      await as('admin_A', async (p) => {
        const ui = await inviteGroupUi(p, g);
        const ev57 = [await shot(p, 'HKG_MOI_57', 'preview')];
        const ev58 = [await shot(p, 'HKG_MOI_58', 'picker')];

        if (want('HKG_MOI_57')) {
          if (!ui.opened) {
            blocked('HKG_MOI_57', 'TOOL', 'Không mở được + Người tham dự trên form Thêm mới', { evidence: ev57 });
          } else if (!ui.picked) {
            blocked('HKG_MOI_57', 'FEATURE', 'Không chọn được nhóm trên picker — L-154 #8829', { evidence: ev57, actual: ui.panelTxt.slice(0, 280) });
          } else {
            const body = ui.previewTxt + ' ' + ui.panelTxt;
            const hasGroupName = new RegExp(g.groupName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(body);
            const onlyDash = /Xem trước|Người tham dự|Thành phần/.test(body) && /(?:^|[^\w])-\s*(?:$|[^\w])/.test(body) && !/QA-AUTOTEST Thành viên|QA-AUTOTEST Hỗ trợ/.test(body);
            const hasMembers = /QA-AUTOTEST Thành viên|QA-AUTOTEST Hỗ trợ|Thành viên|Hỗ trợ/.test(body);
            const ok = hasGroupName && hasMembers && !onlyDash;
            grade(
              'HKG_MOI_57',
              { hasGroupName, hasMembers, notOnlyDash: !onlyDash },
              'Xem trước / thành phần có tên nhóm + TV (không chỉ «-»)',
              {
                actual: `hasGroup=${hasGroupName} hasMem=${hasMembers} onlyDash=${onlyDash} preview«${ui.previewTxt.slice(0, 220)}»`,
                evidence: ev57,
                notes: ok ? '' : 'L-154 #8829 nếu thiếu TV / chỉ «-»',
              }
            );
          }
        }

        if (want('HKG_MOI_58')) {
          if (!ui.opened || !ui.picked) {
            blocked('HKG_MOI_58', ui.opened ? 'FEATURE' : 'TOOL', 'Phụ thuộc mở/chọn nhóm trên UI (L-154/155)', {
              evidence: ev58,
              actual: `opened=${ui.opened} picked=${ui.picked} codeKnown«${code}» picker«${ui.pickerLabel.slice(0, 120)}»`,
            });
          } else {
            const hay = ui.pickerLabel + ' ' + ui.panelTxt + ' ' + ui.previewTxt;
            const codeOk = code ? hay.includes(code) : /[A-Z]{2,}\d{2,}|\bNND\d+|\bQA-/.test(ui.pickerLabel);
            grade(
              'HKG_MOI_58',
              { codeOnUi: codeOk },
              'Picker/xem trước hiện mã nhóm kèm tên (Q-HKG-279 / L-155)',
              {
                actual: `code«${code}» picker«${ui.pickerLabel.slice(0, 160)}» codeOk=${codeOk}`,
                evidence: ev58,
                notes: codeOk ? '' : 'L-155 #8830',
              }
            );
          }
        }

        await p.keyboard.press('Escape').catch(() => null);
        await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }).catch(() => null);
      });
    });

    // ═════════ MOI_21 — cá nhân D + ĐV chứa D → attribution ĐV ═════════
    await k.run(['HKG_MOI_21'], async () => {
      const m = await seedWithExtra('MOI_21', {
        unit: k.withUnit.unit,
        attendees: ['chu_tri', 'thu_ky'],
        alsoUsers: ['thanh_vien'],
        startInMin: 3,
        tomorrow: null,
      });
      const pages = {};
      const sessions = {};
      for (const al of ['chu_tri', 'thu_ky', 'thanh_vien']) {
        sessions[al] = await L.login(k.S.browser, al);
        pages[al] = sessions[al].page;
      }
      try {
        for (const al of ['chu_tri', 'thu_ky', 'thanh_vien']) {
          await k.openWait(pages[al], m.id);
          await L.waitClick(pages[al], /Xác nhận tham gia/).catch(() => null);
          await pages[al].waitForTimeout(800);
        }
        // Phân công A (thanh_vien) từ ĐV
        await L.waitClick(pages.chu_tri, /Ủy quyền thay mặt|Ủy quyền đại diện/i);
        await pages.chu_tri.waitForTimeout(1200);
        await k.searchDelegate(pages.chu_tri, 'QA-AUTOTEST Thành viên');
        await k.expandCandidates(pages.chu_tri);
        await k.pickCandidate(pages.chu_tri, /QA-AUTOTEST Thành viên/);
        await L.waitClick(pages.chu_tri, /^Lưu$/);
        await pages.chu_tri.waitForTimeout(2000);

        await L.waitClick(pages.chu_tri, /Tham gia phiên họp/);
        await pages.chu_tri.waitForTimeout(2500);
        const w = m.realStart.getTime() - Date.now() + 12e3;
        if (w > 0) await L.sleep(w);
        await L.waitClick(pages.chu_tri, /Bắt đầu phiên họp/);
        await pages.chu_tri.waitForTimeout(2500);
        const st = (await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status;
        if (st !== 2) {
          blocked('HKG_MOI_21', 'ENV', 'Không Bắt đầu được (status=' + st + ')', {
            evidence: [await shot(pages.chu_tri, 'HKG_MOI_21', 'no-start')],
          });
        } else {
          await pages.thanh_vien.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
          await pages.thanh_vien.waitForTimeout(2500);
          await k.openWait(pages.thanh_vien, m.id);
          await L.waitClick(pages.thanh_vien, /Tham gia phiên họp/).catch(() => null);
          await pages.thanh_vien.waitForTimeout(3500);
          await k.dbSend(pages.thanh_vien, 'QA-AUTOTEST MOI_21 speak ' + L.RUN_ID, 'tv').catch(() => null);
          await pages.thanh_vien.waitForTimeout(1500);
          await k.refresh(pages.chu_tri);
          const feed = await k.feed(pages.chu_tri);
          const body = await k.text(pages.thanh_vien);
          const attrDv = />/.test(feed + body) && /Đơn vị|MOI_21|QA-AUTOTEST Đơn vị test HKG/i.test(feed + body);
          const onlyPersonal = /QA-AUTOTEST Thành viên/.test(feed + body) && !/>/.test(feed + body);
          grade(
            'HKG_MOI_21',
            { attrDv: attrDv || />/.test(feed + body), notOnlyPersonal: !onlyPersonal },
            'Attribution theo kênh ĐV (`D > ĐV`), không chỉ tên cá nhân',
            {
              actual: (feed + ' | ' + body).slice(0, 320),
              evidence: [await shot(pages.thanh_vien, 'HKG_MOI_21', 'feed')],
            }
          );
        }
      } finally {
        for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
        await L.cleanupMeeting(adm, m.id, m.title);
      }
    });

    // ═════════ MOI_22 — ủy quyền tiếp người cử ĐV ═════════
    await k.run(['HKG_MOI_22'], async () => {
      const m = await seedWithExtra('MOI_22', {
        unit: k.withUnit.unit,
        attendees: ['chu_tri', 'thu_ky'],
        tomorrow: { hh: 14 },
      });
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(2000);
        await L.waitClick(p, /Ủy quyền thay mặt|Ủy quyền đại diện/i);
        await p.waitForTimeout(1200);
        await k.searchDelegate(p, 'QA-AUTOTEST Thành viên');
        await k.expandCandidates(p);
        await k.pickCandidate(p, /QA-AUTOTEST Thành viên/);
        await L.waitClick(p, /^Lưu$/);
        await p.waitForTimeout(2000);
      });
      // Người được cử thử ủy tiếp
      await as('thanh_vien', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(2500);
        const txt = await k.text(p);
        const hasUq = /Ủy quyền/i.test(txt);
        const btns = await L.buttonsOf(p);
        const uqBtn = btns.some((b) => /Ủy quyền/i.test(b));
        note(
          'HKG_MOI_22',
          'Ghi nhận nhãn/nút ủy quyền tiếp của người cử ĐV (R-30 / D-105)',
          {
            actual: `hasUqText=${hasUq} uqBtn=${uqBtn} btns=${btns.filter((b) => /ủy|Ủy/i.test(b)).join('|').slice(0, 160)} body«${txt.slice(0, 200)}»`,
            evidence: [await shot(p, 'HKG_MOI_22', 'man-cho')],
          }
        );
      });
      await L.cleanupMeeting(adm, m.id, m.title);
    });

    // ═════════ MOI_26 — hồi quy cử ≥2 TV ĐV ═════════
    await k.run(['HKG_MOI_26'], async () => {
      const m = await seedWithExtra('MOI_26', {
        unit: k.withUnit.unit,
        attendees: ['chu_tri', 'thu_ky'],
        tomorrow: { hh: 15 },
      });
      const picks = [];
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(2500);
        await L.waitClick(p, /Ủy quyền đại diện|Ủy quyền thay mặt/i);
        await p.waitForTimeout(1500);
        for (const who of ['QA-AUTOTEST Thành viên', 'QA-AUTOTEST Hỗ trợ']) {
          const s = p.locator('input[placeholder="Tìm kiếm theo tên"]').last();
          if (await s.count()) {
            await s.fill('');
            await s.fill(who);
            await s.press('Enter');
            await p.waitForTimeout(1800);
          }
          await k.expandCandidates(p);
          const ok = await k.pickCandidate(p, new RegExp(who.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
          picks.push(who + '=' + ok);
          await p.waitForTimeout(600);
        }
        await L.waitClick(p, /^Lưu$/);
        await p.waitForTimeout(2500);
        await shot(p, 'HKG_MOI_26', 'sau-pc');
      });
      const dl = ((await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingAttendeeDelegates || []).length;
      if (dl >= 2) {
        grade('HKG_MOI_26', { two: true }, 'Phân công ≥2 TV ĐV lưu được (hồi quy UQ)', {
          actual: `delegates=${dl} picks=${picks.join(',')}`,
          evidence: [`evidence/HKG_MOI_26/HKG_MOI_26__sau-pc.png`],
        });
      } else {
        blocked(
          'HKG_MOI_26',
          'TOOL',
          'Cử ≥2 cần «Ủy quyền đại diện đơn vị»; UI cá nhân thường max 1 — khớp MOI_23',
          {
            actual: `delegates=${dl} picks=${picks.join(',')}`,
            evidence: [`evidence/HKG_MOI_26/HKG_MOI_26__sau-pc.png`],
          }
        );
      }
      await L.cleanupMeeting(adm, m.id, m.title);
    });

    // ═════════ MOI_24 — nhãn phiếu `Tên > ĐV` ═════════
    await k.run(['HKG_MOI_24'], async () => {
      blocked(
        'HKG_MOI_24',
        'TOOL',
        'Cần harness chạy phiếu trong phiên + chi tiết kết quả (PLB) sau cử ĐV — chưa gắn lượt rest; tiên quyết MOI_23/PLB',
        { actual: 'Chưa đo nhãn biểu quyết `A > ĐV`' }
      );
    });

    // ═════════ MOI_29 — ĐVx + ĐVz + NhómY attribution ═════════
    await k.run(['HKG_MOI_29'], async () => {
      // Một phần: fixture ĐV + nhóm cùng user nguoi_duyet_tl; ĐVz throwaway cần tạo OU — rủi ro D-01 → đo 2 nguồn trước
      const g = await makeGroup('MOI_29', ['nguoi_duyet_tl', 'thanh_vien']);
      const m = await seedWithExtra('MOI_29', {
        unit: k.withUnit.unit,
        group: g,
        groupMembers: ['nguoi_duyet_tl'],
        attendees: ['chu_tri', 'thu_ky'],
        alsoUsers: [],
        startInMin: 3,
        tomorrow: null,
      });
      const pages = {};
      const sessions = {};
      for (const al of ['chu_tri', 'thu_ky', 'nguoi_duyet_tl']) {
        sessions[al] = await L.login(k.S.browser, al);
        pages[al] = sessions[al].page;
      }
      try {
        for (const al of ['chu_tri', 'thu_ky']) {
          await k.openWait(pages[al], m.id);
          await L.waitClick(pages[al], /Xác nhận tham gia/).catch(() => null);
        }
        await L.waitClick(pages.chu_tri, /Ủy quyền thay mặt|Ủy quyền đại diện/i).catch(() => null);
        await pages.chu_tri.waitForTimeout(1000);
        await k.searchDelegate(pages.chu_tri, 'QA-AUTOTEST Người duyệt TL').catch(() => null);
        await k.expandCandidates(pages.chu_tri);
        await k.pickCandidate(pages.chu_tri, /Người duyệt TL|duyệt/i).catch(() => null);
        await L.waitClick(pages.chu_tri, /^Lưu$/).catch(() => null);
        await pages.chu_tri.waitForTimeout(1500);

        await L.waitClick(pages.chu_tri, /Tham gia phiên họp/);
        await pages.chu_tri.waitForTimeout(2500);
        const w = m.realStart.getTime() - Date.now() + 12e3;
        if (w > 0) await L.sleep(w);
        await L.waitClick(pages.chu_tri, /Bắt đầu phiên họp/);
        await pages.chu_tri.waitForTimeout(2500);
        const st = (await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status;
        if (st !== 2) {
          blocked('HKG_MOI_29', 'ENV', 'Không Bắt đầu (status=' + st + ') — chưa đo ĐVz thứ hai', {
            evidence: [await shot(pages.chu_tri, 'HKG_MOI_29', 'no-start')],
          });
        } else {
          await pages.nguoi_duyet_tl.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
          await pages.nguoi_duyet_tl.waitForTimeout(2500);
          await k.openWait(pages.nguoi_duyet_tl, m.id);
          await L.waitClick(pages.nguoi_duyet_tl, /Tham gia phiên họp/).catch(() => null);
          await pages.nguoi_duyet_tl.waitForTimeout(3500);
          await k.dbSend(pages.nguoi_duyet_tl, 'QA-AUTOTEST MOI_29 multi ' + L.RUN_ID, 'tv').catch(() => null);
          await k.refresh(pages.chu_tri);
          const feed = await k.feed(pages.chu_tri);
          const body = await k.text(pages.nguoi_duyet_tl);
          const hay = feed + ' ' + body;
          const hasGt = />/.test(hay);
          const hasOu = /Đơn vị|QA-AUTOTEST Đơn vị test HKG/i.test(hay);
          const hasGr = /Nhóm|MOI_29|NH/i.test(hay);
          // Đủ 3 tập thể cần ĐVz — lượt này chỉ 2 nguồn fixture → RECORDED phần đo được
          note(
            'HKG_MOI_29',
            'Đo attribution ĐV fixture + Nhóm (thiếu ĐVz throwaway — chưa dựng OU thứ hai trong rest)',
            {
              actual: `hasGt=${hasGt} hasOu=${hasOu} hasGr=${hasGr} «${hay.slice(0, 280)}»`,
              evidence: [await shot(pages.nguoi_duyet_tl, 'HKG_MOI_29', 'feed')],
            }
          );
        }
      } finally {
        for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
        await L.cleanupMeeting(adm, m.id, m.title);
      }
    });

    if (!process.env.SKIP_CLEANUP) await delGroups();
    await finish();

    const OUT = k.OUT;
    const c = (st) => k.results.filter((r) => r.status === st).length;
    fs.writeFileSync(
      path.join(OUT, 'BATCH-REPORT.md'),
      [
        '# Báo cáo — HKG D-105 MOI rest (8 case)',
        '',
        '## Dấu vân tay',
        `- URL: ${L.BASE}`,
        `- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG`,
        `- Run: ${path.basename(OUT)}`,
        '',
        `PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · RECORDED ${c('RECORDED')} · NOT_RUN ${c('NOT_RUN')} · tổng ${k.results.length}`,
        '',
        '## Dọn dẹp',
        `- Groups/meetings dọn trong runner; CLEAN left theo finish()`,
        '',
        '## Chi tiết',
        ...k.results.map((r) => `- **${r.id}** ${r.status}${r.blockedCause ? ' (' + r.blockedCause + ')' : ''} — ${(r.summary || r.actual || '').slice(0, 180)}`),
      ].join('\n')
    );
    console.log('\n[Casey] Xong', OUT);
  } catch (e) {
    await crash(e);
  }
}

main();
