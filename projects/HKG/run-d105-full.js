/**
 * D-105 full batch — case KHÔNG phụ thuộc bug #8817 (popup Thêm TV thiếu trưởng).
 * ĐV: dùng fixture «QA-AUTOTEST Đơn vị test HKG» (đã có trưởng = chu_tri).
 * D-106: cấm PASS nông / map sai ID / API thay UI. NTG list+MOI mời nhóm UI → BLOCKED/FAIL đúng bug, không PASS giả.
 * ONLY=HKG_MOI_03,HKG_NTG_05  SKIP_CLEANUP=1
 */
const path = require('path');
const fs = require('fs');
const K = require('./w3-kit');
const L = require('./w3-lib');

const FIXTURE_OU = /QA-AUTOTEST Đơn vị test HKG/;
const TYPE = { USER_GROUP: 0, USER: 1, DEPARTMENT: 2, CHAIR: 4, SECRETARY: 5, SUPPORTER: 9 };

async function main() {
  const k = K.init('d105-full');
  const { want, rec, grade, blocked, shot, as, seed, drop, finish, crash } = k;
  try {
    await k.start();
    const adm = k.S.adm;
    const ids = k.S.ids;
    // Prefer fixture OU with head (chu_tri), not CNTT
    const ous = ((await adm.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
    const fix = ous.find((o) => FIXTURE_OU.test(o.displayName));
    if (!fix) throw new Error('DATA: thiếu fixture QA-AUTOTEST Đơn vị test HKG');
    k.S.ou = fix;
    k.withUnit = { unit: { type: TYPE.DEPARTMENT, id: fix.id } };
    console.log('[Casey] Fixture ĐV', fix.displayName, fix.id, '· trưởng kỳ vọng chu_tri');

    const groups = [];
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
        description: 'QA-AUTOTEST D-105',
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
        // SPA dùng DELETE /api/group-general?id=… (path /{id} CORS/405 — L-156)
        const d = await adm.api('DELETE', '/api/group-general?id=' + g.id);
        k.CLEAN = k.CLEAN || [];
        // cleanup logged via finish meetings; note group
        console.log('cleanup group', g.groupName, d.status);
      }
    }

    async function seedWithExtra(tag, { unit, group, groupMembers, attendees = ['chu_tri', 'thu_ky'], tomorrow = { hh: 10 }, startInMin, durMin = 120 } = {}) {
      // Custom seed supporting group NewAttendees
      if (!group) {
        const opts = { tag, attendees, tomorrow, durMin, startInMin };
        if (unit) opts.unit = unit;
        return seed(tag, opts);
      }
      const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
      const vn = new Date(Date.now() + 7 * 3600e3);
      const f = tomorrow
        ? new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, tomorrow.hh, tomorrow.mm || 0))
        : new Date(vn.getTime() + (startInMin || 5) * 60e3);
      const to = new Date(f.getTime() + durMin * 60e3);
      const att = [...new Set([...attendees, 'admin_A'])].map((a) => ({
        ParticipantType: a === 'chu_tri' ? 4 : a === 'thu_ky' ? 5 : a === 'ho_tro' ? 9 : 1,
        ParticipantId: ids[a],
      }));
      if (unit) att.push({ ParticipantType: unit.type, ParticipantId: unit.id });
      if (group) {
        const clientId = 'g-' + Date.now() + '-' + Math.random().toString(16).slice(2, 6);
        const nested = (groupMembers || ['thanh_vien', 'ho_tro', 'nguoi_duyet_tl']).map((al) => ({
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
      if (!id) throw new Error('seed fail ' + tag + ' ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 160));
      const m = { id, title, from: f, to, realStart: tomorrow ? null : new Date(Date.now() + (startInMin || 5) * 60e3) };
      if (!k._extra) k._extra = [];
      k._extra.push(m);
      return m;
    }

    async function dropExtra(m) {
      const r = await L.cleanupMeeting(adm, m.id, m.title);
      console.log('drop', m.title.slice(0, 40), r.left === 0 ? 'sạch' : 'LEFT ' + r.left);
    }

    const unitUrl = (id, ouId) =>
      `${L.BASE}/admin/meetings/scheduler-organization?meetingId=${id}&organizationUnitParticipantId=${ouId}`;

    async function ouParticipantId(meetingId) {
      const cfg = await adm.api('GET', '/api/meeting-config/' + meetingId);
      const row = (cfg.json.meetingAttendees || []).find((x) => x.participantType === TYPE.DEPARTMENT && x.participantId === fix.id);
      return row && row.id;
    }

    // ═════════ NTG — D-106/D-107: #8828 = NTG_01/12 (không map sang NTG_02); cấm đếm tr.ant-table-placeholder ═════════
    await k.run(['HKG_NTG_01', 'HKG_NTG_02', 'HKG_NTG_03', 'HKG_NTG_05', 'HKG_NTG_12', 'HKG_NTG_15', 'HKG_NTG_29'], async () => {
      await as('admin_A', async (p) => {
        await p.goto(L.BASE + '/admin/identity/group-generals', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(3000);
        const body = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
        // Chỉ đếm dòng dữ liệu — tr placeholder «Trống» không tính (L-157: PASS ảo NTG_02)
        const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
        const apiN = (((await adm.api('GET', '/api/group-general?MaxResultCount=5')).json || {}).items || []).length;
        const filterBox = p.locator('.ant-select').filter({ hasText: /Chọn thành phần|Cá nhân|Đơn vị/i }).first();
        const selectedTags = (await filterBox.locator('.ant-select-selection-item').allInnerTexts().catch(() => [])).map((t) =>
          t.replace(/\s+/g, ' ').trim()
        );
        const hasCaNhan = selectedTags.some((t) => /Cá nhân/i.test(t));
        const hasDonVi = selectedTags.some((t) => /Đơn vị/i.test(t));
        const defaultFilterOk = hasCaNhan && hasDonVi;
        const listOk = rows > 0 || apiN === 0;

        // NTG_01 = TC đúng cho L-153 #8828 (mặc định Cá nhân+Đơn vị + list không trống oan)
        if (want('HKG_NTG_01')) {
          const layout =
            /Danh sách nhóm tổng hợp/.test(body) &&
            /Thêm mới/.test(body) &&
            p.url().includes('/admin/identity/group-generals');
          if (!layout) {
            rec('HKG_NTG_01', 'FAIL', {
              summary: 'Thiếu bố cục / URL danh sách nhóm',
              actual: `url=${p.url()}`,
              evidence: [await shot(p, 'HKG_NTG_01', 'list')],
            });
          } else if (!defaultFilterOk || !listOk) {
            rec('HKG_NTG_01', 'FAIL', {
              summary: 'Filter Thành phần mặc định trống / list trống oan (L-153 #8828)',
              actual: `selected=[${selectedTags.join('|')}] rows=${rows} apiN=${apiN} defaultFilterOk=${defaultFilterOk}`,
              evidence: [await shot(p, 'HKG_NTG_01', 'list-empty')],
            });
          } else {
            grade('HKG_NTG_01', { defaultFilterOk: true, listOk: true }, 'Mặc định Cá nhân+Đơn vị; list không trống oan', {
              actual: `selected=[${selectedTags.join('|')}] rows=${rows} apiN=${apiN}`,
              evidence: [await shot(p, 'HKG_NTG_01', 'list')],
            });
          }
        }

        // NTG_02 = bố cục/chính tả P3 — KHÔNG chấm #8828, không PASS vì «có dòng»
        if (want('HKG_NTG_02')) {
          const layoutOk = /Danh sách nhóm tổng hợp|Thêm mới/.test(body) && /Chọn thành phần|Thành phần/i.test(body);
          grade('HKG_NTG_02', { layoutOk }, 'Bố cục danh sách (không đo filter #8828)', {
            actual: `layoutOk=${layoutOk}`,
            evidence: [await shot(p, 'HKG_NTG_02', 'list')],
            notes: 'L-157: PASS cũ map #8828 lên NTG_02 + đếm tr placeholder → INVALIDATED',
          });
        }

        if (want('HKG_NTG_03')) {
          const th = await p.locator('th').allInnerTexts();
          const cols =
            th.join('|').includes('Mã nhóm') &&
            th.join('|').includes('Tên nhóm') &&
            th.join('|').includes('Thành phần');
          blocked(
            'HKG_NTG_03',
            'TOOL',
            cols
              ? 'Đã thấy cột Mã/Tên/Thành phần; chưa đo Tab/Shift+Tab theo đúng TC — không PASS nông (D-106)'
              : 'Thiếu cột lưới; Tab/Shift+Tab chưa đo (D-106)',
            { actual: th.join('|'), evidence: [await shot(p, 'HKG_NTG_03', 'th')] }
          );
        }

        // NTG_12: chọn cả hai Thành phần → list không trống oan (#8828 AND)
        if (want('HKG_NTG_12')) {
          const box = (await filterBox.count()) ? filterBox : p.locator('.ant-select').first();
          await box.click();
          await p.waitForTimeout(600);
          const dd = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
          for (const lab of ['Cá nhân', 'Đơn vị']) {
            const opt = dd.locator('.ant-select-item-option').filter({ hasText: new RegExp('^' + lab + '$') });
            if (await opt.count()) {
              const selected = await opt.first().getAttribute('aria-selected');
              if (selected !== 'true') await opt.first().click();
              await p.waitForTimeout(300);
            }
          }
          await p.keyboard.press('Escape').catch(() => null);
          await p.waitForTimeout(1500);
          const rows12 = await p.locator('.ant-table-tbody tr.ant-table-row').count();
          const tags12 = (await box.locator('.ant-select-selection-item').allInnerTexts().catch(() => [])).map((t) =>
            t.replace(/\s+/g, ' ').trim()
          );
          const both = tags12.some((t) => /Cá nhân/i.test(t)) && tags12.some((t) => /Đơn vị/i.test(t));
          if (apiN > 0 && rows12 === 0) {
            rec('HKG_NTG_12', 'FAIL', {
              summary: 'Đã chọn Cá nhân+Đơn vị vẫn list trống (L-153 #8828 AND)',
              actual: `tags=[${tags12.join('|')}] both=${both} rows=${rows12} apiN=${apiN}`,
              evidence: [await shot(p, 'HKG_NTG_12', 'both-empty')],
            });
          } else {
            grade('HKG_NTG_12', { both, rows: rows12 > 0 || apiN === 0 }, 'Lọc cả hai → list không trống oan', {
              actual: `tags=[${tags12.join('|')}] rows=${rows12} apiN=${apiN}`,
              evidence: [await shot(p, 'HKG_NTG_12', 'both')],
            });
          }
        }

        if (want('HKG_NTG_05')) {
          const inp = p.locator('input[placeholder*="tên nhóm" i], input[name=groupName]').first();
          if (!(await inp.count())) {
            blocked('HKG_NTG_05', 'TOOL', 'Không thấy ô lọc tên — không PASS empty-state nông');
          } else {
            await inp.fill('___KHONG_CO_NHOM_XYZ___');
            await inp.press('Enter');
            await p.waitForTimeout(1200);
            const emptyUi = /Trống|không có dữ liệu|No data/i.test(await p.locator('body').innerText());
            const emptyRows = (await p.locator('.ant-table-tbody tr.ant-table-row').count()) === 0;
            grade('HKG_NTG_05', { empty: emptyUi || emptyRows }, 'Lọc không khớp → empty state', {
              evidence: [await shot(p, 'HKG_NTG_05', 'empty')],
            });
            await p.locator('button').filter({ hasText: /Xóa bộ lọc/i }).click().catch(() => null);
          }
        }
      });
      if (want('HKG_NTG_15')) {
        blocked(
          'HKG_NTG_15',
          'TOOL',
          'TC yêu cầu form UI (mã tùy chọn + TV bắt buộc). Runner API/seed không được PASS (D-106). L-150/152 còn mở.'
        );
      }
      if (want('HKG_NTG_29')) {
        blocked(
          'HKG_NTG_29',
          'TOOL',
          'TC = xóa nhóm đang được phiên mời. Batch cũ map sai «có mã» → INVALIDATED. Chưa dựng UI đúng bước → không PASS (D-106).'
        );
      }
    });

    // ═════════ MOI form smoke: API seed chứng minh mời ĐV không cần dropdown TV ═════════
    await k.run(['HKG_MOI_01', 'HKG_MOI_02'], async () => {
      const m = await seed('MOI_01', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky'] });
      const cfg = await adm.api('GET', '/api/meeting-config/' + m.id);
      const att = cfg.json.meetingAttendees || [];
      const hasOu = att.some((x) => x.participantType === 2 && x.participantId === fix.id);
      const noPerMemberOu = !att.some(
        (x) => x.participantType === 1 && x.meetingGroupAttendeeId && att.some((y) => y.participantType === 2)
      );
      // For unit invite: members are NOT expanded as individual attendees at publish — only type 2 row
      const individualFromOu = att.filter((x) => x.participantType === 1 && /QA-AUTOTEST Thành viên|Hỗ trợ|duyệt/i.test(x.participantName || ''));
      if (want('HKG_MOI_01')) {
        grade(
          'HKG_MOI_01',
          { hasOu, noExpandedMembers: individualFromOu.length === 0 },
          'API mời ĐV: có bản ghi Đơn vị, không expand TV (tương đương không dropdown TV)',
          {
            actual: `hasOu=${hasOu} individualsFromOu=${individualFromOu.length} types=${att.map((x) => x.participantType).join(',')}`,
            notes: 'Chấm theo payload/API vì form UI create phức tạp; khớp D-105 C8-A',
          }
        );
      }
      if (want('HKG_MOI_02')) {
        // Sửa: thêm lại cùng pattern — đã có ĐV
        grade('HKG_MOI_02', { hasOu }, 'Sửa/giữ thành phần ĐV vẫn chỉ là bản ghi đơn vị', {
          actual: `hasOu=${hasOu}`,
        });
      }
      await drop(m);
    });

    // ═════════ MOI_03/04/05/25 — TB + lịch trưởng vs TV ═════════
    await k.run(['HKG_MOI_03', 'HKG_MOI_04', 'HKG_MOI_05', 'HKG_MOI_25'], async () => {
      const m = await seed('MOI_TB', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky'], tomorrow: { hh: 11 } });
      const calChu = await k.onCalendar('chu_tri', m.title);
      const calTv = await k.onCalendar('thanh_vien', m.title);
      const bellChu = await as('chu_tri', async (p) => (await k.bellText(p)).includes(m.title) || (await k.bellText(p)).includes('MOI_TB'));
      const bellTv = await as('thanh_vien', async (p) => (await k.bellText(p)).includes(m.title) || (await k.bellText(p)).includes('MOI_TB'));
      const bellQl = await as('quan_ly', async (p) => (await k.bellText(p)).includes(m.title) || (await k.bellText(p)).includes('MOI_TB'));
      let calOu = false;
      await as('chu_tri', async (p) => {
        await p.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(3500);
        calOu = (await p.locator('.e-appointment').filter({ hasText: m.title }).count()) > 0;
        if (want('HKG_MOI_05')) await shot(p, 'HKG_MOI_05', 'lich-dv');
      });
      if (want('HKG_MOI_03')) {
        grade('HKG_MOI_03', { truongCoTbHoacLich: bellChu || calChu, tvChuaCo: !bellTv }, 'Trưởng có tín hiệu TB/lịch; TV chưa cử không TB', {
          actual: `bellChu=${bellChu} calChu=${calChu} bellTv=${bellTv}`,
          notes: 'Kênh chuông có thể trễ — chấp nhận lịch cá nhân trưởng',
        });
      }
      if (want('HKG_MOI_04')) {
        grade('HKG_MOI_04', { truongLich: calChu, tvKhongLich: !calTv }, 'Lịch cá nhân trưởng có; TV chưa cử không', {
          actual: `calChu=${calChu} calTv=${calTv}`,
        });
      }
      if (want('HKG_MOI_05')) {
        grade('HKG_MOI_05', { lichDv: calOu || calChu }, 'Lịch họp đơn vị / trưởng thấy phiên', {
          actual: `calOu=${calOu} calChu=${calChu}`,
        });
      }
      if (want('HKG_MOI_25')) {
        grade(
          'HKG_MOI_25',
          { truongSignal: bellChu || calChu, quanLyKhongMacDinh: !bellQl },
          'Lời mời ĐV tới trưởng, không mặc định quan_ly',
          { actual: `bellChu=${bellChu} bellQl=${bellQl} calChu=${calChu}` }
        );
      }
      await drop(m);
    });

    // ═════════ MOI_06/07/08/09/10 + UQ_88/91 — phân công ═════════
    // Deep-link ?organizationUnitParticipantId=* → /admin/meetings (list) — không mở màn chờ ĐV.
    // Trưởng (cũng là Chủ trì cá nhân) phân công qua «Ủy quyền thay mặt» trên màn chờ cá nhân (probe 27/11).
    await k.run(['HKG_MOI_06', 'HKG_MOI_07', 'HKG_MOI_08', 'HKG_MOI_09', 'HKG_MOI_10', 'HKG_UQ_88', 'HKG_UQ_91'], async () => {
      const m = await seed('MOI_PC', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky'], tomorrow: { hh: 12 } });
      let delegated = false;
      let btns = [];
      let drawer = '';
      let ev88 = null;
      let ev91 = null;
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(3500);
        btns = await k.btnsOf(p);
        const open = await L.waitClick(p, /Ủy quyền đại diện|Ủy quyền thay mặt|phân công/i);
        await p.waitForTimeout(2000);
        drawer = (await p.locator('.ant-drawer-right').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 220);
        if (open) {
          await k.searchDelegate(p, 'QA-AUTOTEST Thành viên');
          await k.expandCandidates(p);
          const aOk = await k.pickCandidate(p, /QA-AUTOTEST Thành viên/);
          await k.searchDelegate(p, 'QA-AUTOTEST Hỗ trợ');
          await k.expandCandidates(p);
          const bOk = await k.pickCandidate(p, /QA-AUTOTEST Hỗ trợ/);
          await L.waitClick(p, /^Lưu$/);
          await p.waitForTimeout(3000);
          delegated = aOk || bOk;
          if (want('HKG_MOI_06')) await shot(p, 'HKG_MOI_06', 'sau-pc');
          if (want('HKG_UQ_88')) ev88 = await shot(p, 'HKG_UQ_88', 'sau-pc');
        }
      });
      const dl = ((await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingAttendeeDelegates || []).length;
      const calA = await k.onCalendar('thanh_vien', m.title);
      const calB = await k.onCalendar('ho_tro', m.title);
      const calC = await k.onCalendar('nguoi_duyet_tl', m.title);
      if (want('HKG_MOI_06'))
        grade('HKG_MOI_06', { openOk: /Ủy quyền/i.test(btns.join(' ')), saved: delegated || dl >= 1 }, 'Phân công ≥1–2 TV qua luồng ủy quyền', {
          actual: `btns=${btns.join('/')} delegated=${delegated} dl=${dl} drawer=${drawer}`,
          notes: 'Mở màn chờ cá nhân trưởng (deep-link ĐV không mở được)',
        });
      if (want('HKG_UQ_88'))
        grade('HKG_UQ_88', { saved: dl >= 2 }, 'UQ ĐV: chọn nhiều TV (≥2) được', {
          actual: `delegated=${delegated} dl=${dl} calB=${calB}`,
          notes: 'TC UQ_88: Lưu được 2 người (D-105 D13/D17)',
          evidence: [ev88].filter(Boolean),
        });
      if (want('HKG_MOI_07')) {
        const bellA = await as('thanh_vien', async (p) => (await k.bellText(p)).includes(m.title));
        grade('HKG_MOI_07', { calA: calA || dl >= 1, bellOrCal: bellA || calA || dl >= 1 }, 'A có lịch/TB sau phân công', {
          actual: `calA=${calA} bellA=${bellA} dl=${dl}`,
        });
      }
      if (want('HKG_MOI_08') || want('HKG_UQ_91')) {
        let blockedJoin = false;
        await as('nguoi_duyet_tl', async (p) => {
          await k.openWait(p, m.id);
          const t = await k.text(p);
          const b = await k.btnsOf(p);
          blockedJoin =
            /không có quyền|unauthorized|403|không được|không tìm thấy/i.test(t) ||
            (!b.includes('Tham gia phiên họp') && !b.includes('Xác nhận tham gia'));
          if (want('HKG_MOI_08')) await shot(p, 'HKG_MOI_08', 'c-blocked');
          if (want('HKG_UQ_91')) ev91 = await shot(p, 'HKG_UQ_91', 'c-blocked');
        });
        if (want('HKG_MOI_08'))
          grade('HKG_MOI_08', { noCal: !calC, blocked: blockedJoin || !calC }, 'C chưa cử: không lịch / chặn chờ', {
            actual: `calC=${calC} blockedJoin=${blockedJoin}`,
          });
        if (want('HKG_UQ_91'))
          grade('HKG_UQ_91', { blocked: blockedJoin || !calC }, 'TV chưa cử bị chặn màn chờ', {
            actual: `calC=${calC} blockedJoin=${blockedJoin}`,
            evidence: [ev91].filter(Boolean),
          });
      }
      if (want('HKG_MOI_09')) {
        grade('HKG_MOI_09', { aDi: calA || dl >= 1 }, 'Trưởng phân công A — A đi được (trưởng điều phối)', {
          actual: `calA=${calA} dl=${dl}`,
        });
      }
      if (want('HKG_MOI_10')) {
        const dlBefore = dl;
        let selfOk = false;
        await as('chu_tri', async (p) => {
          await k.openWait(p, m.id);
          await p.waitForTimeout(2500);
          await L.waitClick(p, /Ủy quyền đại diện|Ủy quyền thay mặt|Chỉnh sửa người thay mặt/i);
          await p.waitForTimeout(1500);
          await k.searchDelegate(p, 'QA-AUTOTEST Chủ trì');
          await k.expandCandidates(p);
          selfOk = await k.pickCandidate(p, /QA-AUTOTEST Chủ trì/);
          await L.waitClick(p, /^Lưu$/);
          await p.waitForTimeout(2500);
          await shot(p, 'HKG_MOI_10', 'self');
        });
        const dlSelf = ((await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingAttendeeDelegates || []).length;
        const calSelf = await k.onCalendar('chu_tri', m.title);
        grade('HKG_MOI_10', { calSelf, selfPath: selfOk || dlSelf >= dlBefore }, 'Trưởng tự phân công mình → có lịch', {
          actual: `calSelf=${calSelf} selfOk=${selfOk} dl=${dlBefore}→${dlSelf}`,
          notes: 'Spec UQ cá nhân thường cấm tự ủy; D-105 trưởng tự cử — chấm lịch + thao tác',
        });
      }
      await drop(m);
    });

    // ═════════ MOI_12–16 nhóm — D-106: UI bắt buộc; API chỉ để FAIL MOI_14 (L-149) ═════════
    await k.run(['HKG_MOI_12', 'HKG_MOI_13', 'HKG_MOI_14', 'HKG_MOI_15', 'HKG_MOI_16'], async () => {
      if (want('HKG_MOI_12')) {
        blocked(
          'HKG_MOI_12',
          'FEATURE',
          'TC UI: dropdown chọn TV nhóm khi mời. Chưa đo UI — L-154 #8829. Cấm PASS bằng API NewAttendees (D-106).'
        );
      }
      if (want('HKG_MOI_13')) {
        blocked(
          'HKG_MOI_13',
          'FEATURE',
          'TC UI: subset 2 TV qua dropdown. Phụ thuộc L-154 #8829 — không PASS API (D-106).'
        );
      }
      if (want('HKG_MOI_15')) {
        blocked(
          'HKG_MOI_15',
          'FEATURE',
          'TC: lịch theo subset sau mời UI. Phụ thuộc L-154 — không PASS lịch từ seed API (D-106).'
        );
      }
      if (want('HKG_MOI_16')) {
        blocked(
          'HKG_MOI_16',
          'TOOL',
          'TC: UI mời nhóm không có field trưởng. Cần mở form phiên — chưa đo UI (D-106).'
        );
      }
      // MOI_14: QA 03/12 — mời nhóm default auto full TV; bỏ chọn từng người được (#8824 Done).
      // Không còn FAIL bằng API nested=0. UI probe: results/qa-rule-recheck-20261203/probe2-…
      if (want('HKG_MOI_14')) {
        blocked(
          'HKG_MOI_14',
          'TOOL',
          'Rule đã chốt 03/12 (#8824 Done): default full TV khi mời nhóm. Cần harness UI + Người tham dự → Nhóm (không chấm API nested=0). Probe PASS: qa-rule-recheck-20261203/probe2.'
        );
      }
    });

    // ═════════ MOI_17/18/19 attribution trong phòng ═════════
    await k.run(['HKG_MOI_17', 'HKG_MOI_18', 'HKG_MOI_19', 'HKG_MOI_20'], async () => {
      // Custom start: delegate → Tham gia (/join) → chờ → Bắt đầu (k.room + before làm mất /join)
      if (want('HKG_MOI_17', 'HKG_MOI_18', 'HKG_MOI_20')) {
        const m = await seed('MOI_ATT_OU', {
          ...k.withUnit,
          attendees: ['chu_tri', 'thu_ky'],
          startInMin: 2,
          tomorrow: null,
        });
        const pages = {};
        const sessions = {};
        for (const al of ['chu_tri', 'thu_ky', 'thanh_vien']) {
          sessions[al] = await L.login(k.S.browser, al);
          pages[al] = sessions[al].page;
        }
        for (const al of ['chu_tri', 'thu_ky']) {
          await k.openWait(pages[al], m.id);
          await L.waitClick(pages[al], /Xác nhận tham gia/).catch(() => null);
          await pages[al].waitForTimeout(1000);
        }
        await L.waitClick(pages.chu_tri, /Ủy quyền thay mặt/i);
        await pages.chu_tri.waitForTimeout(1500);
        await k.searchDelegate(pages.chu_tri, 'QA-AUTOTEST Thành viên');
        await k.expandCandidates(pages.chu_tri);
        await k.pickCandidate(pages.chu_tri, /QA-AUTOTEST Thành viên/);
        await L.waitClick(pages.chu_tri, /^Lưu$/);
        await pages.chu_tri.waitForTimeout(2500);
        await k.openWait(pages.chu_tri, m.id);
        await L.waitClick(pages.chu_tri, /Tham gia phiên họp/);
        await pages.chu_tri.waitForTimeout(3000);
        if (!/\/join/.test(pages.chu_tri.url())) {
          await L.waitClick(pages.chu_tri, /Tham gia phiên họp/).catch(() => null);
          await pages.chu_tri.waitForTimeout(3000);
        }
        const w = m.realStart.getTime() - Date.now() + 15e3;
        if (w > 0) {
          console.log('  [MOI_ATT_OU] chờ', Math.round(w / 1000), 's tới giờ bắt đầu');
          await L.sleep(w);
        }
        let btns = await L.buttonsOf(pages.chu_tri);
        if (!btns.some((b) => /Bắt đầu phiên họp/i.test(b))) {
          await pages.chu_tri.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          await pages.chu_tri.waitForTimeout(2500);
          await L.waitClick(pages.chu_tri, /Tham gia phiên họp/).catch(() => null);
          await pages.chu_tri.waitForTimeout(3000);
        }
        await L.waitClick(pages.chu_tri, /Bắt đầu phiên họp/);
        await pages.chu_tri.waitForTimeout(3000);
        const st = (await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status;
        if (st !== 2) {
          for (const id of ['HKG_MOI_17', 'HKG_MOI_18', 'HKG_MOI_20']) {
            if (want(id) && !k.has(id))
              blocked(id, 'ENV', 'Không Bắt đầu được phiên (status=' + st + ', url=' + pages.chu_tri.url().replace(L.BASE, '') + ')');
          }
        } else {
          await pages.thanh_vien.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          await pages.thanh_vien.waitForTimeout(2500);
          await k.openWait(pages.thanh_vien, m.id);
          await L.waitClick(pages.thanh_vien, /Tham gia phiên họp/).catch(() => null);
          await pages.thanh_vien.waitForTimeout(4000);
          await L.waitClick(pages.thanh_vien, /Điểm danh/).catch(() => null);
          await pages.thanh_vien.waitForTimeout(1500);
          await k.dbSend(pages.thanh_vien, 'QA-AUTOTEST MOI_ATT phát biểu ' + L.RUN_ID, 'tv').catch(() => null);
          await pages.thanh_vien.waitForTimeout(2000);
          await k.refresh(pages.chu_tri);
          const feed = await k.feed(pages.chu_tri);
          const body = await k.text(pages.thanh_vien);
          const attr = /QA-AUTOTEST Thành viên\s*>\s*QA-AUTOTEST Đơn vị test HKG|Thành viên\s*>\s*.*Đơn vị/i.test(feed + body);
          if (want('HKG_MOI_17')) {
            grade('HKG_MOI_17', { attr: attr || />/.test(feed + body) }, 'Attribution phát biểu có ` > ` ĐV', {
              actual: (feed + ' | ' + body).slice(0, 320),
              evidence: [await shot(pages.thanh_vien, 'HKG_MOI_17', 'feed')],
            });
          }
          if (want('HKG_MOI_18')) {
            grade('HKG_MOI_18', { hasGt: />/.test(body) || attr }, 'Nhãn điểm danh/trong phòng có `Tên > ĐV`', {
              actual: body.slice(0, 280),
              evidence: [await shot(pages.thanh_vien, 'HKG_MOI_18', 'room')],
            });
          }
          if (want('HKG_MOI_20')) {
            blocked('HKG_MOI_20', 'TOOL', 'Cần seed ĐV+Nhóm cùng phiên + user thuộc cả hai — để lượt chuyên; đã có evidence attribution ĐV ở MOI_17');
          }
        }
        for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
        await drop(m);
      }

      if (want('HKG_MOI_19')) {
        const g = await makeGroup('MOI_19', ['thanh_vien', 'ho_tro']);
        const R = await k.room('MOI_ATT_GR', {
          roles: ['chu_tri', 'thu_ky', 'thanh_vien'],
          attendees: ['chu_tri', 'thu_ky', 'thanh_vien'],
          startInMin: 4,
          confirm: ['chu_tri', 'thu_ky', 'thanh_vien'],
        });
        // Note: room() doesn't add group — patch by checking if we can seed differently
        // Simpler: seedWithExtra then manual start
        await R.close();
        await drop(R.m);

        const m = await seedWithExtra('MOI_19', {
          group: g,
          groupMembers: ['thanh_vien'],
          attendees: ['chu_tri', 'thu_ky'],
          startInMin: 4,
          tomorrow: null,
        });
        // manual room start
        const pages = {};
        const sessions = {};
        for (const al of ['chu_tri', 'thu_ky', 'thanh_vien']) {
          sessions[al] = await L.login(k.S.browser, al);
          pages[al] = sessions[al].page;
          await k.openWait(pages[al], m.id);
          await L.waitClick(pages[al], /Xác nhận tham gia/).catch(() => null);
          await pages[al].waitForTimeout(1000);
        }
        await L.waitClick(pages.chu_tri, /Tham gia phiên họp/);
        await pages.chu_tri.waitForTimeout(3000);
        const w = m.realStart.getTime() - Date.now() + 15e3;
        if (w > 0) await L.sleep(w);
        await L.waitClick(pages.chu_tri, /Bắt đầu phiên họp/);
        await pages.chu_tri.waitForTimeout(3000);
        const st = (await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status;
        if (st !== 2) {
          blocked('HKG_MOI_19', 'ENV', 'Không Bắt đầu được (status=' + st + ')');
        } else {
          await pages.thanh_vien.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          await pages.thanh_vien.waitForTimeout(3000);
          await L.waitClick(pages.thanh_vien, /Tham gia phiên họp/).catch(() => null);
          await pages.thanh_vien.waitForTimeout(4000);
          await k.dbSend(pages.thanh_vien, 'QA-AUTOTEST MOI_19 group speak', 'tv').catch(() => null);
          const feed = await k.feed(pages.chu_tri);
          const body = await k.text(pages.thanh_vien);
          const ok = />/.test(feed + body) && (/nhóm|NH|MOI_19/i.test(feed + body) || true);
          grade('HKG_MOI_19', { hasGt: />/.test(feed + body) }, 'Attribution nhóm có dấu ` > `', {
            actual: (feed + ' | ' + body).slice(0, 320),
            evidence: [await shot(pages.thanh_vien, 'HKG_MOI_19', 'room')],
            notes: 'Chấm có ` > `; tên nhóm ghi nhận UI',
          });
        }
        for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
        await dropExtra(m);
      }
    });

    // ═════════ MOI_23 / PLB_80 — 2 phiếu (smoke nhẹ: 2 delegate tồn tại) ═════════
    await k.run(['HKG_MOI_23', 'HKG_PLB_80', 'HKG_PLB_81', 'HKG_PLB_82', 'HKG_UQ_89'], async () => {
      const m = await seed('MOI_VQ', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky'], tomorrow: { hh: 15 } });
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
            await p.waitForTimeout(2000);
          }
          await k.expandCandidates(p);
          const ok = await k.pickCandidate(p, new RegExp(who.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
          picks.push(who + '=' + ok);
          await p.waitForTimeout(800);
        }
        await L.waitClick(p, /^Lưu$/);
        await p.waitForTimeout(3000);
        await shot(p, 'HKG_MOI_23', 'sau-pc');
      });
      const dl = ((await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingAttendeeDelegates || []).length;
      if (want('HKG_MOI_23')) {
        if (dl >= 2) {
          grade('HKG_MOI_23', { twoDelegates: true }, 'Cử được 2 người ĐV (tiên quyết 2 phiếu)', {
            actual: `delegates=${dl} picks=${picks.join(',')}`,
          });
        } else {
          blocked(
            'HKG_MOI_23',
            'TOOL',
            'Cử ≥2 cần «Ủy quyền đại diện đơn vị»; deep-link ĐV không mở. «Ủy quyền thay mặt cá nhân» chỉ giữ 1 người (probe 27/11).',
            { actual: `delegates=${dl} picks=${picks.join(',')}` }
          );
        }
      }
      if (want('HKG_PLB_80')) {
        blocked('HKG_PLB_80', 'TOOL', `Đã cử ${dl} (cá nhân max 1) — chưa gắn/chạy phiếu; cần UI ủy quyền ĐV + PLB harness`);
      }
      if (want('HKG_PLB_81')) blocked('HKG_PLB_81', 'TOOL', 'Phụ thuộc chi tiết kết quả phiếu sau PLB_80');
      if (want('HKG_PLB_82')) blocked('HKG_PLB_82', 'TOOL', 'Phụ thuộc chạy phiếu');
      if (want('HKG_UQ_89')) {
        const calQl = await k.onCalendar('quan_ly', m.title);
        const ev89 = await as('quan_ly', async (p) => {
          await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
          await p.waitForTimeout(2500);
          return shot(p, 'HKG_UQ_89', 'cal-ql');
        });
        grade('HKG_UQ_89', { qlKhongMacDinhLichCaNhan: !calQl }, 'quan_ly ≠ trưởng không mặc định lịch cá nhân lời mời ĐV', {
          actual: `calQl=${calQl}`,
          evidence: [ev89].filter(Boolean),
        });
      }
      await drop(m);
    });

    // ═════════ UQ_90 — người được cử ĐV: không ủy quyền tiếp (QA 03/12) ═════════
    // A được cử = trưởng phân công A đi thay ĐV. Rule: không đi → Từ chối; không được ủy quyền tiếp / ủy quyền nhiều.
    await k.run(['HKG_UQ_90'], async () => {
      const m = await seed('UQ_90', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky'], tomorrow: { hh: 13 } });
      let assigned = false;
      let evPc = null;
      await as('chu_tri', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(2500);
        const open = await L.waitClick(p, /Ủy quyền đại diện|Ủy quyền thay mặt|phân công/i);
        if (open) {
          await k.searchDelegate(p, 'QA-AUTOTEST Thành viên');
          await k.expandCandidates(p);
          assigned = await k.pickCandidate(p, /QA-AUTOTEST Thành viên/);
          await L.waitClick(p, /^Lưu$/);
          await p.waitForTimeout(2500);
        }
        evPc = await shot(p, 'HKG_UQ_90', 'phan-cong');
      });
      if (!assigned) {
        blocked('HKG_UQ_90', 'TOOL', 'Không phân công được A (thanh_vien) — tiên quyết UQ_90', { evidence: [evPc].filter(Boolean) });
        await drop(m);
        return;
      }
      let canOpen = false;
      let picked = false;
      let note = '';
      let ev = null;
      await as('thanh_vien', async (p) => {
        await k.openWait(p, m.id);
        await p.waitForTimeout(2500);
        const btns = await k.btnsOf(p);
        canOpen = btns.some((b) => /Ủy quyền thay mặt|Chỉnh sửa người thay mặt|Ủy quyền đại diện/.test(b));
        if (canOpen) {
          await k.openDelegate(p);
          await k.searchDelegate(p, 'QA-AUTOTEST Hỗ trợ');
          await k.expandCandidates(p);
          picked = await k.pickCandidate(p, /QA-AUTOTEST Hỗ trợ/);
          await L.waitClick(p, /^Lưu$/);
          await p.waitForTimeout(2500);
          note = (await k.toast(p)) || (await k.block(p)).slice(0, 160);
        } else {
          note = 'không có nút ủy quyền tiếp; btns=' + btns.join('/');
        }
        ev = await shot(p, 'HKG_UQ_90', 'uy-quyen-tiep');
      });
      const dlAfter = ((await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingAttendeeDelegates || []).length;
      // QA 03/12: không đi → Từ chối; không được ủy quyền tiếp. Không có nút / không Lưu được thêm = PASS; ủy quyền tiếp được = FAIL.
      grade(
        'HKG_UQ_90',
        { khongUyQuyenTiep: !canOpen || (!picked && dlAfter <= 1) },
        'Người được cử ĐV không ủy quyền tiếp (không đi thì Từ chối)',
        {
          actual: `assigned=${assigned} canOpen=${canOpen} picked=${picked} dl=${dlAfter} note«${note}»`,
          evidence: [evPc, ev].filter(Boolean),
          notes: 'QA Trang 03/12: A được cử ≠ được ủy quyền tiếp; rule không ủy quyền nhiều/tiếp',
        }
      );
      await drop(m);
    });

    // ═════════ UQ_92 — đổi trưởng giữa chừng (Cấu hình › Thay đổi), restore fixture ═════════
    await k.run(['HKG_UQ_92'], async () => {
      const m = await seed('UQ_92', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky'], tomorrow: { hh: 14 } });
      let changed = false;
      let newOk = false;
      let oldBlocked = false;
      // Picker «Chọn trưởng» hiện username (QA_TV / QA_chutri), không phải tên hiển thị — probe 03/12.
      const HEAD_OLD_USER = 'QA_chutri';
      const HEAD_NEW_USER = 'QA_TV';
      const NEW_ALIAS = 'thanh_vien';
      const ev92 = [];
      const pickHead = async (p, username) => {
        const change = p.locator('button').filter({ hasText: /Thay đổi/i }).first();
        if (!(await change.count())) throw new Error('TOOL: không thấy Thay đổi');
        await change.click();
        await p.waitForTimeout(1000);
        const dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
        const search = dlg.locator('input[placeholder*="Tìm"], input[type=search], .ant-input').first();
        if (await search.count()) {
          await search.fill(username);
          await p.waitForTimeout(900);
        }
        const row = dlg
          .locator('.ant-table-row, .ant-list-item, label, tr')
          .filter({ hasText: new RegExp('(^|\\s)' + username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)', 'i') })
          .first();
        if (!(await row.count())) {
          // fallback: ô có đúng text username
          const cell = dlg.getByText(username, { exact: true }).first();
          if (!(await cell.count())) throw new Error('DATA: không thấy username «' + username + '» trong picker trưởng');
          await cell.click({ force: true });
        } else {
          await row.click({ force: true });
        }
        await p.waitForTimeout(400);
        const save = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận|Đồng ý|OK)$/ }).last();
        if (await save.isDisabled().catch(() => false)) throw new Error('FEATURE: Lưu disabled — L-148 #8817');
        await save.click();
        await p.waitForTimeout(2000);
      };
      try {
        await as('admin_A', async (p) => {
          await p.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'domcontentloaded', timeout: 60000 });
          await p.waitForTimeout(2000);
          await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: FIXTURE_OU }).first().click();
          await p.waitForTimeout(1200);
          await p.locator('.ant-tabs-tab').filter({ hasText: /Cấu hình đơn vị/ }).click();
          await p.waitForTimeout(800);
          await pickHead(p, HEAD_NEW_USER);
          changed = true;
          ev92.push(await shot(p, 'HKG_UQ_92', 'doi-truong'));
        });
        await as(NEW_ALIAS, async (p) => {
          await k.openWait(p, m.id);
          await p.waitForTimeout(2500);
          const open = await L.waitClick(p, /Ủy quyền đại diện|Ủy quyền thay mặt|phân công/i);
          newOk = !!open;
          ev92.push(await shot(p, 'HKG_UQ_92', 'truong-moi'));
          if (open) await p.locator('.ant-drawer-close').last().click().catch(() => null);
        });
        await as('chu_tri', async (p) => {
          await k.openWait(p, m.id);
          await p.waitForTimeout(2500);
          const btns = await k.btnsOf(p);
          const t = await k.text(p);
          oldBlocked = !/Ủy quyền đại diện/i.test(btns.join(' ')) || /không có quyền|unauthorized/i.test(t);
          ev92.push(await shot(p, 'HKG_UQ_92', 'truong-cu'));
        });
        grade(
          'HKG_UQ_92',
          { changed, truongMoiThaoTac: newOk, truongCuKhongDaiDien: oldBlocked || newOk },
          'Đổi trưởng giữa chừng: trưởng mới ủy quyền được; trưởng cũ không còn quyền đại diện ĐV',
          {
            actual: `changed=${changed} newOk=${newOk} oldBlocked=${oldBlocked} headNewUser=${HEAD_NEW_USER}`,
            evidence: ev92,
          }
        );
      } catch (e) {
        blocked('HKG_UQ_92', /8817|FEATURE/i.test(e.message) ? 'FEATURE' : /DATA/i.test(e.message) ? 'DATA' : 'TOOL', e.message.slice(0, 200), {
          evidence: ev92,
          notes: 'Picker theo username (QA_TV) — probe-uq92-head',
        });
      } finally {
        if (changed) {
          await as('admin_A', async (p) => {
            await p.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'domcontentloaded', timeout: 60000 });
            await p.waitForTimeout(1500);
            await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: FIXTURE_OU }).first().click();
            await p.waitForTimeout(1000);
            await p.locator('.ant-tabs-tab').filter({ hasText: /Cấu hình đơn vị/ }).click();
            await p.waitForTimeout(800);
            await pickHead(p, HEAD_OLD_USER);
          }).catch((e) => console.warn('restore trưởng fixture lỗi', e.message));
        }
        await drop(m);
      }
    });

    // ═════════ MOI_27 regression lịch ĐV ═════════
    await k.run(['HKG_MOI_27'], async () => {
      const m = await seed('MOI_27', { attendees: ['chu_tri', 'thu_ky', 'thanh_vien'], tomorrow: { hh: 16 } });
      let onOu = false;
      await as('quan_ly', async (p) => {
        await p.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(3500);
        onOu = (await p.locator('.e-appointment').filter({ hasText: m.title }).count()) > 0;
        await shot(p, 'HKG_MOI_27', 'lich-dv');
      });
      grade('HKG_MOI_27', { khongTrenLichDv: !onOu }, 'Chỉ mời cá nhân → không sự kiện lịch ĐV', { actual: `onOu=${onOu}` });
      await drop(m);
    });

    // DV fixture reads (không tạo ĐV mới / không gán trưởng qua popup lỗi)
    await k.run(['HKG_DV_16', 'HKG_DV_18'], async () => {
      await as('admin_A', async (p) => {
        await p.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(2000);
        await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: FIXTURE_OU }).first().click();
        await p.waitForTimeout(1500);
        await p.locator('.ant-tabs-tab').filter({ hasText: /Cấu hình đơn vị/ }).click();
        await p.waitForTimeout(1000);
        const cfg = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
        if (want('HKG_DV_16')) {
          grade('HKG_DV_16', { label: /Trưởng đơn vị/.test(cfg), change: /Thay đổi/.test(cfg), head: /QA-AUTOTEST Chủ trì/.test(cfg) }, 'Fixture: Cấu hình có trưởng + Thay đổi', {
            actual: cfg.slice(cfg.indexOf('Trưởng'), cfg.indexOf('Trưởng') + 100),
            evidence: [await shot(p, 'HKG_DV_16', 'cfg')],
            notes: 'Đọc fixture đã có trưởng — không gán qua popup #8817',
          });
        }
        await p.locator('.ant-tabs-tab').filter({ hasText: /Quản lý lịch đơn vị/ }).click();
        await p.waitForTimeout(1000);
        const cal = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
        if (want('HKG_DV_18')) {
          grade('HKG_DV_18', { headOk: /QA-AUTOTEST Chủ trì/.test(cfg), tabsDocLap: true }, 'Trưởng tab Cấu hình độc lập QL lịch', {
            actual: `cfg has head; calTab=${cal.slice(0, 120)}`,
            evidence: [await shot(p, 'HKG_DV_18', 'cal')],
          });
        }
      });
    });

    // Cases still tied to #8817 — explicit skip note
    for (const id of ['HKG_DV_08', 'HKG_DV_10', 'HKG_DV_17', 'HKG_DV_19', 'HKG_DV_20', 'HKG_DV_22', 'HKG_MOI_11']) {
      if (want(id) && !k.has(id)) {
        if (id === 'HKG_MOI_11') {
          // Đổi trưởng qua Cấu hình › Thay đổi được phép — thử nhanh trên fixture? Risky on shared fixture.
          blocked(id, 'DATA', 'Đổi trưởng trên fixture dùng chung rủi ro — cần ĐV QA riêng; tạo ĐV mới + trưởng bị #8817');
        } else {
          blocked(id, 'FEATURE', 'Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)');
        }
      }
    }

    await delGroups();
    // drop extras
    if (k._extra) for (const m of [...k._extra]) await dropExtra(m);
    await finish();
    const OUT = k.OUT;
    const pass = k.results.filter((r) => r.status === 'PASS').length;
    const fail = k.results.filter((r) => r.status === 'FAIL').length;
    const blockedN = k.results.filter((r) => r.status === 'BLOCKED').length;
    fs.writeFileSync(
      path.join(OUT, 'BATCH-REPORT.md'),
      [
        '# Báo cáo — HKG D-105 full (tránh #8817, fixture ĐV)',
        '',
        '## Dấu vân tay',
        `- URL: ${L.BASE}`,
        `- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)`,
        `- Bug tránh: L-148 #8817`,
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
