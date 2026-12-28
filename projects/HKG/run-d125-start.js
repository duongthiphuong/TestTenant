/**
 * D-125: chỉ Chủ trì / Thư ký của phiên được bắt đầu phiên họp.
 * node --use-system-ca projects/HKG/run-d125-start.js
 */
'use strict';
const path = require('path');
const fs = require('fs');
const cp = require('child_process');
const K = require('./w3-kit');
const L5 = require('./w5-lib');

const k = K.init('d125-start');
const { L, S } = k;
const START = /Bắt đầu phiên họp/;
const sessions = {};

async function shot(page, id, name) {
  await page.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (/[\w.+-]+@[\w.-]+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\w.+-]+@[\w.-]+/g, '<email>');
  }).catch(() => null);
  return k.shot(page, id, name);
}
async function sess(alias) {
  if (alias === 'admin_A') return S.adm;
  if (!sessions[alias]) sessions[alias] = await L.login(S.browser, alias);
  return sessions[alias];
}
const status = async (m) => (await S.adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status;
async function rooms() {
  const r = await S.adm.api('GET', '/odata/MeetingRooms?$top=80&$orderby=creationTime desc');
  let ids = ((r.json && r.json.value) || []).map((x) => x.id || x.Id).filter(Boolean);
  if (!ids.length) {
    const rec = ((await S.adm.api('GET', '/odata/Meetings?$select=Id,LocationId&$top=80&$orderby=CreationTime desc')).json || {}).value || [];
    ids = rec.map((x) => x.LocationId || x.locationId).filter(Boolean);
  }
  return [...new Set([S.tpl.locationId, ...ids])];
}
let ROOMS = [], ri = 0;
async function seedNow(tag, startInMin, extra = {}) {
  for (let i = 0; i < ROOMS.length; i++) {
    const locationId = ROOMS[(ri + i) % ROOMS.length];
    try {
      const m = await k.seed(tag, { tomorrow: null, startInMin, durMin: 60, locationId, ...extra });
      ri = (ri + i + 1) % ROOMS.length;
      m.realStart = new Date(m.from.getTime() - 7 * 3600e3);
      const mi = (await S.adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation;
      console.log(`  ${tag}: from=${mi.from} chờ tới ${m.realStart.toISOString()}`);
      return m;
    } catch (e) { console.log('  seed thử phòng khác:', k.san(e.message).slice(0, 100)); }
  }
  throw new Error('DATA: không dựng được phiên ' + tag);
}
async function waitStart(m) {
  const w = m.realStart.getTime() - Date.now() + 20e3;
  if (w > 0) { console.log(`  chờ ${Math.round(w / 1000)}s tới giờ bắt đầu`); await L.sleep(w); }
}
async function listRow(page, m) {
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2500);
  const inp = page.locator('input[placeholder*="tiêu đề"], input[type=search], input[placeholder*="Tìm"]').first();
  if (await inp.count()) { await inp.fill(m.title).catch(() => null); await inp.press('Enter').catch(() => null); await page.waitForTimeout(2500); }
  const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
  const n = await row.count();
  return { row, n, text: n ? k.san((await row.innerText()).replace(/\s+/g, ' ')) : '' };
}
async function panel(alias, m) {
  const { page } = await sess(alias);
  const r = await listRow(page, m);
  let via = 'url';
  const b = r.row.locator('button[aria-label="Quản trị"]').first();
  if (r.n && (await b.count())) { await b.click().catch(() => null); via = 'list'; }
  else await page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(4500);
  let sc = page.locator('.ant-modal, [role=dialog]').filter({ hasText: m.title }).last();
  if (!(await sc.count())) sc = page.locator('body');
  const text = k.san(((await sc.innerText().catch(() => '')) || '').replace(/\s+/g, ' '));
  const opened = text.includes(m.title) && /Tài liệu/.test(text) && /Thành phần tham dự/.test(text);
  const btn = sc.locator('button').filter({ hasText: START }).first();
  const has = (await btn.count()) > 0 && (await btn.isVisible().catch(() => false));
  const enabled = has && (await btn.isEnabled().catch(() => false));
  return { page, sc, via, opened, btn, has, enabled, head: text.slice(0, 260) };
}
async function clickStart(page, btn) {
  await btn.click().catch(() => null);
  let toast = '';
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(300);
    const conf = page.locator('.ant-modal-confirm:visible, .ant-popconfirm:visible').locator('button').filter({ hasText: /^\s*(Đồng ý|Xác nhận|Có|Bắt đầu)\s*$/ }).first();
    if (await conf.count()) await conf.click().catch(() => null);
    toast = await k.toast(page);
    if (toast) break;
  }
  return toast;
}
async function enter(alias, m) {
  const { page } = await sess(alias);
  await k.openWait(page, m.id);
  const confirmed = await L.waitClick(page, /Xác nhận tham gia/, 10000);
  await page.waitForTimeout(2000);
  const j = page.getByRole('button', { name: /Tham gia phiên họp/ }).first();
  const joinShown = (await j.count()) > 0 && (await j.isVisible().catch(() => false));
  const joined = await L.waitClick(page, /Tham gia phiên họp/, 8000);
  if (joined) await page.waitForTimeout(5000);
  return { page, confirmed, joinShown, joined, inRoom: await inRoom(page), url: page.url().replace(L.BASE, '') };
}
async function inRoom(page) {
  if (/join=1/.test(page.url())) return true;
  const t = await k.text(page);
  return /Diễn biến/.test(t) && /Kết luận/.test(t) && !/Thông tin người tham dự/.test(t);
}
async function control(page) {
  let t = await k.text(page);
  let bs = await L.buttonsOf(page);
  if (!/Điều hành/.test(t)) {
    const ic = page.locator('button:has(.anticon-solution), button[aria-label*="Điều hành"], button[title*="Điều hành"]').first();
    if (await ic.count()) { await ic.click().catch(() => null); await page.waitForTimeout(1500); t = await k.text(page); bs = await L.buttonsOf(page); }
  }
  return { dieuHanh: /Điều hành/.test(t), start: bs.some((x) => START.test(x)), ops: bs.filter((x) => /Bắt đầu|Kết thúc|Chỉnh sửa thời gian/.test(x)) };
}
const desc = (p) => `panel=${p.opened} (${p.via}); nút Bắt đầu=${p.has ? (p.enabled ? 'bấm được' : 'khóa') : 'không có'}; đầu panel: ${p.head}`;

async function main() {
  const st = cp.spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  if (st.status !== 0) { console.error('Cổng dụng cụ đo KHÔNG ĐẠT', st.stdout || st.stderr); process.exit(2); }
  console.log('Cổng dụng cụ đo: ĐẠT', (st.stdout.match(/\d+ đạt/) || [''])[0]);
  await k.start();
  const url = S.adm.page.url();
  const api = await S.adm.api('GET', '/odata/Meetings?$top=1&$select=Id');
  console.log('Cổng môi trường:', url, 'API', api.status);
  if (!url.startsWith(L.BASE) || api.status !== 200) throw new Error('ENV: sai hệ hoặc API lỗi');
  ROOMS = await rooms();
  try {
    await k.run(['HKG_VDP_69', 'HKG_VDP_41'], async () => {
      const m = await k.seed('VDP_69', { tomorrow: { hh: 9, dayOffset: 3 }, durMin: 60, withAdmin: false });
      try {
        const ap = S.adm.page;
        await L5.openMeetingEdit(ap, m);
        const fb = await L.buttonsOf(ap);
        const evF = await shot(ap, 'HKG_VDP_69', 'form');
        const p = await panel('admin_A', m);
        const evP = await shot(p.page, 'HKG_VDP_69', 'panel');
        if (!p.opened) await k.blocked('HKG_VDP_69', 'TOOL', 'Không mở được panel Quản trị', { actual: desc(p), evidence: [evF, evP] });
        else k.grade('HKG_VDP_69', { luu: fb.some((x) => /^Lưu$/.test(x)), huy: fb.some((x) => /Hủy phiên họp/.test(x)), dong: fb.some((x) => /^Đóng$/.test(x)), khongBatDau: !p.enabled },
          'Form có Lưu · Hủy phiên họp · Đóng; panel admin không cho Bắt đầu', { actual: `form: ${fb.filter((x) => /Lưu|Hủy|Đóng|Quay lại|Gửi|Công bố/.test(x)).join('/')}; ${desc(p)}`, evidence: [evF, evP], bug: p.enabled ? 'L-240 #9452' : undefined });

        const c = await panel('chu_tri', m);
        const ev0 = await shot(c.page, 'HKG_VDP_41', 'panel-chu-tri');
        if (!c.opened || !c.enabled) await k.blocked('HKG_VDP_41', 'TOOL', 'chu_tri không có nút Bắt đầu trên panel Quản trị', { actual: desc(c), evidence: [ev0] });
        else {
          const toast = await clickStart(c.page, c.btn);
          const ev1 = await shot(c.page, 'HKG_VDP_41', 'toast');
          await c.page.waitForTimeout(2000);
          const s = await status(m);
          const r = await listRow(ap, m);
          const ev2 = await shot(ap, 'HKG_VDP_41', 'trang-thai');
          k.grade('HKG_VDP_41', { toast: /Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình/i.test(toast), congBo: /Công bố/.test(r.text) && s !== 2 },
            'chu_tri bắt đầu sớm từ panel bị chặn', { actual: `toast «${toast}»; status=${s}; dòng: ${r.text}`, evidence: [ev0, ev1, ev2] });
        }
      } finally { await k.drop(m); }
    });

    await k.run(['HKG_VDP_37'], async () => {
      const id = 'HKG_VDP_37';
      const m = await seedNow('VDP_37', 1, { withAdmin: false });
      try {
        await waitStart(m);
        const p = await panel('admin_A', m);
        const ev = [await shot(p.page, id, 'panel-admin')];
        if (!p.opened) return k.blocked(id, 'TOOL', 'Không mở được panel Quản trị', { actual: desc(p), evidence: ev });
        let toast = '';
        if (p.enabled) { toast = await clickStart(p.page, p.btn); await p.page.waitForTimeout(2500); ev.push(await shot(p.page, id, 'sau-bam')); }
        const s = await status(m);
        const r = await listRow(p.page, m);
        ev.push(await shot(p.page, id, 'trang-thai'));
        k.grade(id, { khongCoNut: !p.enabled, vanCongBo: /Công bố/.test(r.text) && s !== 2 }, 'admin_A không bắt đầu được phiên từ panel Quản trị',
          { actual: `${desc(p)}; toast «${toast}»; status=${s}; dòng: ${r.text}`, evidence: ev, bug: p.enabled || s === 2 ? 'L-240 #9452' : undefined });
        if (s !== 2) {
          const obs = []; const evo = [];
          for (const a of ['quan_tri', 'quan_ly']) {
            try {
              const o = await panel(a, m);
              evo.push(await shot(o.page, 'D125-OBS', a));
              obs.push(`${a}: ${desc(o)}`);
            } catch (e) { obs.push(`${a}: ${k.san(e.message).slice(0, 80)}`); }
          }
          k.note('D125-OBS', 'Quan sát thêm nút Bắt đầu trên panel của quan_tri và quan_ly', { actual: obs.join(' || '), evidence: evo });
        }
      } finally { await k.drop(m); }
    });

    await k.run(['HKG_VDP_38', 'HKG_VDP_40', 'HKG_DHP_05', 'HKG_DHP_06', 'HKG_DHP_07', 'HKG_DHP_102'], async () => {
      const m = await seedNow('VDP_38', 4);
      try {
        const ct = await enter('chu_tri', m);
        const cc = await control(ct.page);
        const e5 = await shot(ct.page, 'HKG_DHP_05', 'chu-tri');
        if (!ct.inRoom) await k.blocked('HKG_DHP_05', 'TOOL', 'chu_tri không vào được phòng', { actual: JSON.stringify({ ...ct, page: undefined }), evidence: [e5] });
        else k.grade('HKG_DHP_05', { dieuHanh: cc.dieuHanh, nutBatDau: cc.start }, 'chu_tri có panel Điều hành và nút Bắt đầu', { actual: JSON.stringify(cc), evidence: [e5] });
        if (cc.start && Date.now() < m.realStart.getTime() - 10e3) {
          const toast = await clickStart(ct.page, ct.page.getByRole('button', { name: START }).first());
          const e = await shot(ct.page, 'HKG_DHP_102', 'som');
          const s = await status(m);
          k.grade('HKG_DHP_102', { toast: /ngoài khung thời gian/i.test(toast), khongBatDau: s !== 2 }, 'Bắt đầu sớm trong phòng bị chặn', { actual: `toast «${toast}»; status=${s}`, evidence: [e] });
        } else await k.blocked('HKG_DHP_102', 'TOOL', 'Không còn thời gian trước giờ hoặc thiếu nút', { evidence: [e5] });

        const tk = await enter('thu_ky', m);
        const tc = await control(tk.page);
        const e6 = await shot(tk.page, 'HKG_DHP_06', 'thu-ky');
        if (!tk.inRoom) await k.blocked('HKG_DHP_06', 'TOOL', 'thu_ky không vào được phòng', { actual: JSON.stringify({ ...tk, page: undefined }), evidence: [e6] });
        else k.grade('HKG_DHP_06', { dieuHanh: tc.dieuHanh, nutBatDau: tc.start }, 'thu_ky có panel Điều hành và nút Bắt đầu', { actual: JSON.stringify(tc), evidence: [e6] });

        await waitStart(m);
        const tv = await enter('thanh_vien', m);
        const vc = await control(tv.page);
        const e40 = await shot(tv.page, 'HKG_VDP_40', 'thanh-vien');
        if (!tv.confirmed && !tv.joinShown) await k.blocked('HKG_VDP_40', 'TOOL', 'thanh_vien không xác nhận tham gia được', { actual: tv.page.url(), evidence: [e40] });
        else k.grade('HKG_VDP_40', { khongBatDau: !vc.start, khongDieuHanh: !vc.dieuHanh }, 'thanh_vien không có nút Bắt đầu và Điều hành', { actual: `vào phòng=${tv.inRoom}; nút Tham gia=${tv.joinShown}; ${JSON.stringify(vc)}`, evidence: [e40] });

        await ct.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
        await ct.page.waitForTimeout(4000);
        if (!(await inRoom(ct.page))) { await L.waitClick(ct.page, /Tham gia phiên họp/, 8000); await ct.page.waitForTimeout(4000); }
        await control(ct.page);
        const b = ct.page.getByRole('button', { name: START }).first();
        const toast = (await b.count()) ? await clickStart(ct.page, b) : '(không có nút)';
        await ct.page.waitForTimeout(2500);
        const e38 = await shot(ct.page, 'HKG_VDP_38', 'sau-bat-dau');
        const s = await status(m);
        const r = await listRow(S.adm.page, m);
        const e38b = await shot(S.adm.page, 'HKG_VDP_38', 'trang-thai');
        k.grade('HKG_VDP_38', { coThamGia: ct.joinShown, vaoPhong: ct.inRoom, dangDienRa: s === 2 && /Đang diễn ra/.test(r.text) }, 'chu_tri bắt đầu phiên thành công',
          { actual: `toast «${toast}»; status=${s}; dòng: ${r.text}`, evidence: [e38, e38b] });

        if (s !== 2) return k.blocked('HKG_DHP_07', 'ENV', 'Phiên chưa bắt đầu', { evidence: [e38] });
        const out = {}; const ev7 = [];
        for (const a of ['thanh_vien', 'ho_tro']) {
          const x = await enter(a, m);
          const c = await control(x.page);
          out[a] = { inRoom: x.inRoom, ...c };
          ev7.push(await shot(x.page, 'HKG_DHP_07', a));
        }
        if (!out.thanh_vien.inRoom || !out.ho_tro.inRoom) await k.blocked('HKG_DHP_07', 'TOOL', 'Không vào được phòng', { actual: JSON.stringify(out), evidence: ev7 });
        else k.grade('HKG_DHP_07', { tv: !out.thanh_vien.dieuHanh && !out.thanh_vien.ops.length, ht: !out.ho_tro.dieuHanh && !out.ho_tro.ops.length }, 'thanh_vien và ho_tro không có Điều hành', { actual: JSON.stringify(out), evidence: ev7 });
      } finally { await k.drop(m); }
    });

    await k.run(['HKG_VDP_39'], async () => {
      const id = 'HKG_VDP_39';
      const m = await seedNow('VDP_39', 1);
      try {
        await waitStart(m);
        const tk = await enter('thu_ky', m);
        const c = await control(tk.page);
        const ev = [await shot(tk.page, id, 'truoc')];
        if (!tk.inRoom) return k.blocked(id, 'TOOL', 'thu_ky không vào được phòng', { actual: JSON.stringify({ ...tk, page: undefined }), evidence: ev });
        const toast = c.start ? await clickStart(tk.page, tk.page.getByRole('button', { name: START }).first()) : '';
        await tk.page.waitForTimeout(2500);
        ev.push(await shot(tk.page, id, 'sau'));
        const s = await status(m);
        const r = await listRow(S.adm.page, m);
        ev.push(await shot(S.adm.page, id, 'trang-thai'));
        k.grade(id, { coNut: c.start, dangDienRa: s === 2 && /Đang diễn ra/.test(r.text) }, 'thu_ky bắt đầu phiên thành công', { actual: `toast «${toast}»; status=${s}; dòng: ${r.text}`, evidence: ev });
      } finally { await k.drop(m); }
    });
  } finally {
    for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
    await k.finish();
  }
}
main().catch((e) => k.crash(e));
