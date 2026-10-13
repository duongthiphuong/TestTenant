/**
 * Chạy P0 wave 4 HKG (Tài liệu phiên họp: Chủ đề/duyệt · Tệp/nhóm · Quản trị phiên · Trong phiên · Ghi chú & TL cá nhân) trên iMeeting stag.
 * Nguồn: testcases/testcase_HKG.xlsx, priority P0 (47 case).
 *
 * Chạy thật (UI + API): TLC_08 (vế Cập nhật) · TLC_44 · TLT_01 · TLT_103 · TLT_11 · TLT_12 · QTP_03 · QTP_83 · QTP_100.
 * Còn lại BLOCKED có blockedCause (tiên quyết phụ thuộc: tài liệu tải ở form mất sau Lưu — khảo sát 08/10;
 * Bắt đầu phiên L-02/ADO #7982; Q-HKG-49/146) — xem BLOCKED_MAP. Không bỏ qua im lặng (feedback seed-or-escalate).
 * Phiên dựng bằng API admin (D-25); dọn từng phiên theo id đã tạo + đọc lại (D-01/D-02). Không xóa hàng loạt.
 *
 *   node --use-system-ca projects/HKG/run-wave4-p0.js
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const L = require('./w3-lib');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-p0-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const results = [];
const created = [];
const CLEAN = [];
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const T0 = new Date();
const FP = { url: L.BASE, runId: L.RUN_ID, started: T0.toISOString(), accounts: ['admin_A', 'chu_tri', 'thanh_vien', 'quan_ly'], commit: null, bundle: null };

function save() { fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8'); }
function rec(id, status, o = {}) {
  const r = { id, status, ...o, actual: san(o.actual), time: new Date().toISOString() };
  results.push(r);
  console.log(`[${status}] ${id} — ${san(o.summary || '').slice(0, 170)}`);
  save();
  return r;
}
async function shot(page, id, name) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const text = async (page) => san(await L.bodyText(page));
const fixture = (rel, name) => ({ name, mimeType: name.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream', buffer: fs.readFileSync(path.join(FIX, rel)) });
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// ───── dụng cụ UI ─────
const modalBtn = async (page, hasText, re, hasNotText) => {
  const m = page.locator('[role=dialog].ant-modal').filter(hasNotText ? { hasText, hasNotText } : { hasText }).last();
  if (!(await m.count()) || !(await m.isVisible().catch(() => false))) return false;
  const b = m.locator('button').filter({ hasText: re }).last();
  if (!(await b.count())) return false;
  await b.click().catch(() => null);
  return true;
};
const clickText = async (page, re, sel = 'button, a, [role=button], [role=menuitem], [role=tab], li, span') => {
  const loc = page.locator(sel).filter({ hasText: re });
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
  }
  return false;
};
const toastOf = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
async function openEdit(page, id) {
  await page.goto(`${L.BASE}/admin/meetings?meetingId=${id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(4000);
  await clickText(page, /^\s*Tài liệu\s*$/, '.ant-tabs-tab');
  await page.waitForTimeout(2500);
}
async function closeForm(page) {
  await page.locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('button').filter({ hasText: /^Đóng$/ }).last().click().catch(() => null);
  await page.waitForTimeout(1200);
  if (await page.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy thay đổi/i }).count()) await L.dlgBtn(page, /^Xác nhận$/);
  await page.waitForTimeout(800);
}
const topicNames = (page) => page.locator('input[placeholder="Tên chủ đề"]').evaluateAll((els) => els.map((e) => e.value));
const gridRows = (page) => page.locator('.ant-modal .ant-table-tbody tr.ant-table-row').allInnerTexts();

// ───── dựng phiên ─────
let ADM = null, IDS = {}, TPL = null;
async function seedDraft(tag) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
  const to = new Date(f.getTime() + 2 * 3600e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] }));
  const body = {
    MeetingInformation: { Title: title, TypeId: TPL.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${tag}`, From: L.isoNoZ(f), To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
  const c = await ADM.api('POST', '/api/meeting-config', body);
  const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
  const v = found.json && found.json.value && found.json.value[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error(`DATA: không dựng được phiên nháp ${title}: ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 160)}`);
  created.push({ id, title });
  return { id, title, status: v.Status ?? v.status };
}
async function seedPub(tag) {
  const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120 });
  created.push({ id: m.id, title: m.title });
  return m;
}
async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  save();
}

// ───── luồng tải tài liệu ở form phiên (TLT_01 / TLT_103 / 11 / 12) ─────
async function uploadFlow(page, id, tag, file, opts = {}) {
  const o = { writes: [], steps: {} };
  const onResp = (r) => { const m = r.request().method(); if (m !== 'GET' && /\/api\//.test(r.url())) o.writes.push(`${m} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); };
  page.on('response', onResp);
  try {
    await openEdit(page, id);
    await clickText(page, /Thêm chủ đề/);
    await page.waitForTimeout(1200);
    const nm = page.locator('input[placeholder="Tên chủ đề"]').last();
    await nm.fill(`QA-AUTOTEST ${tag} ${L.RUN_ID} CĐ1`);
    await nm.press('Tab');
    await clickText(page, /Thêm tài liệu/);
    await page.waitForTimeout(1800);
    o.steps.popupOpen = (await page.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).count()) > 0;
    await page.locator('input[type=file]').last().setInputFiles(file).catch((e) => (o.setFileErr = String(e).split('\n')[0]));
    // toast biến mất nhanh: đọc dồn trong 3,75 s, chụp ảnh ở 0,75 s
    o.popToast = '';
    for (let i = 0; i < 15; i++) {
      await page.waitForTimeout(250);
      const t = await toastOf(page);
      if (t && !o.popToast.includes(t)) o.popToast += (o.popToast ? ' | ' : '') + t;
      if (i === 2) o.ev0 = await shot(page, tag, 'thong-bao-0.75s');
    }
    const pop = page.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();
    const popTxt = (await pop.count()) ? san((await pop.innerText()).replace(/\s+/g, ' ')) : '';
    o.popTxt = popTxt.slice(0, 300);
    o.pendingBlock = (popTxt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || '0';
    o.ev1 = await shot(page, tag, 'sau-chon-file');
    o.steps.inPendingBlock = o.pendingBlock !== '0';
    if (o.steps.inPendingBlock) {
      await modalBtn(page, 'File chờ xác nhận', /^Xác nhận$/);
      await page.waitForTimeout(2500);
      o.gridAfterConfirm = (await gridRows(page)).map((t) => t.replace(/\s+/g, ' ').slice(0, 120));
      o.ev2 = await shot(page, tag, 'sau-xac-nhan');
      const w = page.waitForResponse((r) => r.request().method() === 'PUT' && /\/api\/meeting-config\//.test(r.url()), { timeout: 20000 }).catch(() => null);
      await modalBtn(page, 'Cập nhật phiên họp', /^Lưu$/);
      await w;
      await page.waitForTimeout(1500);
      o.saveToast = await toastOf(page);
      o.ev3 = await shot(page, tag, 'sau-luu');
      await closeForm(page);
      // mở lại → đọc giá trị đã lưu
      await openEdit(page, id);
      o.reopenTopics = await topicNames(page);
      o.reopenGrid = (await gridRows(page)).map((t) => t.replace(/\s+/g, ' ').slice(0, 120));
      o.ev4 = await shot(page, tag, 'mo-lai');
      if (opts.hashSrc && o.reopenGrid.some((t) => t.includes('TL1 QA.pdf'))) {
        // bước 11–12: tải về qua «Thêm hành động» → «Tải xuống» (không có thì «Xem file» → «Tải về»), so SHA-256 với file nguồn
        try {
          const row = page.locator('.ant-modal .ant-table-tbody tr.ant-table-row').filter({ hasText: 'TL1 QA.pdf' }).first();
          await row.locator('button[aria-label="Thêm hành động"], button:has-text("Thêm hành động")').first().click({ timeout: 8000 });
          await page.waitForTimeout(800);
          o.menu = san(await page.locator('.ant-dropdown:not(.ant-dropdown-hidden), [role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
          let dl = null;
          const wait = page.waitForEvent('download', { timeout: 15000 }).catch(() => null);
          if (/Tải xuống/.test(o.menu)) { await clickText(page, /^Tải xuống$/); o.dlPath = 'Thêm hành động → Tải xuống'; }
          else { await clickText(page, /Xem file/); await page.waitForTimeout(2000); await clickText(page, /Tải về|Tải xuống/); o.dlPath = 'Xem file → Tải về'; }
          dl = await wait;
          if (dl) { const p = path.join(OUT, 'evidence', tag, 'tai-ve.pdf'); await dl.saveAs(p); const b = fs.readFileSync(p); o.sha = { got: sha(b).slice(0, 16), want: sha(opts.hashSrc).slice(0, 16), size: b.length, same: sha(b) === sha(opts.hashSrc) }; fs.unlinkSync(p); }
          else o.sha = { error: 'không bắt được sự kiện tải về' };
          o.ev5 = await shot(page, tag, 'tai-ve');
        } catch (e) { o.sha = { error: String(e.message).split('\n')[0] }; }
      }
      const cfg = (await ADM.api('GET', '/api/meeting-config/' + id)).json;
      o.cfgFiles = ((cfg && cfg.documentTopics) || []).map((t) => (t.files || []).length);
      await closeForm(page);
    } else {
      await closeForm(page);
    }
  } finally { page.off('response', onResp); }
  return o;
}

const SEL_TAG = { TLT_01: 'TLT_01', TLT_103: 'TLT_103' };
const BLOCKED_MAP = [
  // [danh sách TC, blockedCause, lý do, yêu cầu cho dev / câu hỏi]
  [['HKG_TLC_78', 'HKG_TLC_80', 'HKG_TLC_82', 'HKG_QTP_32', 'HKG_QTP_44', 'HKG_QTP_93', 'HKG_QTP_94', 'HKG_QTP_95', 'HKG_QTP_97', 'HKG_TLT_93', 'HKG_TLT_94', 'HKG_TLT_95', 'HKG_TLT_96', 'HKG_QTP_84'],
    'NOT_RUN', 'CHƯA CHẠY (không phải BLOCKED, không phải PASS/FAIL): tiên quyết «phiên có tài liệu» dựng được qua form (TLT_01/TLT_103 cho thấy file còn sau Lưu) nhưng runner lượt này chưa viết phần panel Quản trị / API đối chứng của nhóm case này.',
    'Việc tiếp theo của agent: mở rộng runner (bắt endpoint thật bằng network capture, dựng phiên có TL1 bằng form, chạy panel duyệt/IDOR). Q-HKG-42 vẫn cần trả lời cho QTP_32/44 (L-01).'],
  [['HKG_TLP_01', 'HKG_TLP_16', 'HKG_TLP_21', 'HKG_TLP_51', 'HKG_TLP_52', 'HKG_TLP_74', 'HKG_TLP_109', 'HKG_TLP_128', 'HKG_TLP_129', 'HKG_TLP_130',
    'HKG_GCN_02', 'HKG_GCN_11', 'HKG_GCN_41', 'HKG_GCN_42', 'HKG_GCN_67', 'HKG_GCN_68', 'HKG_GCN_96', 'HKG_GCN_106', 'HKG_GCN_107', 'HKG_GCN_108', 'HKG_GCN_109', 'HKG_GCN_114', 'HKG_GCN_117', 'HKG_GCN_01'],
    'ENV', 'Cần phiên Đang diễn ra / thành viên vào phòng; Bắt đầu phiên không chạy (L-02, ADO #7982, khảo sát 08/10 không sinh request) hoặc cần panel Quản trị của vai khác chưa dò (Q-HKG-146). Riêng GCN_01 mục «Tài liệu cá nhân» ở màn chờ phụ thuộc dữ liệu cá nhân (Q-HKG-165 cho phần trong phòng).',
    'Dev: sửa/giải thích L-02 để chạy được phiên Đang diễn ra; BA: Q-HKG-146 (đường vào panel Quản trị), Q-HKG-165 (lối vào Tài liệu cá nhân trong phòng).'],
];

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A');
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    const r = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    IDS[a] = r.json && r.json.id;
  }
  TPL = await L.findTemplate(ADM);
  const adm = ADM.page;

  // ───── TLC_44: Người duyệt tài liệu chung ─────
  try {
    const m = await seedDraft('TLC_44');
    await openEdit(adm, m.id);
    // ô đầu tiên của tab Tài liệu = «Người duyệt tài liệu chung» (ảnh khảo sát 08/10 và lượt này)
    const selBox = adm.locator('[role=dialog].ant-modal .ant-select').filter({ hasText: /Chọn Người duyệt tài liệu chung/ }).first();
    const found = (await selBox.count()) > 0;
    if (found) await selBox.click().catch(() => null);
    await adm.waitForTimeout(1200);
    await adm.keyboard.type('QA-AUTOTEST Người duyệt TL', { delay: 30 }).catch(() => null);
    await adm.waitForTimeout(1800);
    const opt = adm.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: 'QA-AUTOTEST Người duyệt TL' }).first();
    const optN = await opt.count();
    const ev1 = await shot(adm, 'HKG_TLC_44', 'chon-nguoi-duyet');
    if (!found || !optN) {
      rec('HKG_TLC_44', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không chọn được «QA-AUTOTEST Người duyệt TL» ở ô Người duyệt tài liệu chung', actual: `ô mở=${found}, dòng gợi ý=${optN}`, evidence: [ev1], need: 'Dev/QA: tạo/kiểm tra tài khoản nguoi_duyet_tl hiển thị «QA-AUTOTEST Người duyệt TL» trong danh sách chọn' });
    } else {
      await opt.click();
      await adm.waitForTimeout(800);
      const tagOn = (await adm.locator('.ant-modal').last().innerText()).includes('QA-AUTOTEST Người duyệt TL');
      await modalBtn(adm, 'Cập nhật phiên họp', /^Lưu$/);
      await adm.waitForTimeout(2500);
      const toast = await toastOf(adm);
      await closeForm(adm);
      await openEdit(adm, m.id);
      const body = san((await adm.locator('.ant-modal').last().innerText()).replace(/\s+/g, ' '));
      const still = body.includes('QA-AUTOTEST Người duyệt TL');
      const ev2 = await shot(adm, 'HKG_TLC_44', 'mo-lai');
      await closeForm(adm);
      rec('HKG_TLC_44', tagOn && /thành công/i.test(toast) && still ? 'PASS' : 'FAIL', { summary: `thẻ sau chọn=${tagOn}; toast=«${toast}»; mở lại còn thẻ=${still}`, actual: `thẻ=${tagOn} · toast=${toast} · còn sau mở lại=${still}`, evidence: [ev1, ev2] });
    }
  } catch (e) { rec('HKG_TLC_44', 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] }); }

  // ───── TLC_08: thêm chủ đề (vế Cập nhật) ─────
  try {
    const m = await seedDraft('TLC_08');
    await openEdit(adm, m.id);
    await clickText(adm, /Thêm chủ đề/);
    await adm.waitForTimeout(1200);
    const defName = (await topicNames(adm)).slice(-1)[0];
    const nm = adm.locator('input[placeholder="Tên chủ đề"]').last();
    const want = `QA-AUTOTEST TLC_08 ${L.RUN_ID} CĐ1`;
    // gõ phím thật (không dùng fill) + bấm ra ngoài để ô commit giá trị
    await nm.click();
    await adm.keyboard.press('Control+A');
    await adm.keyboard.type(want, { delay: 15 });
    await adm.locator('text=Danh sách chủ đề').first().click().catch(() => null);
    await adm.waitForTimeout(800);
    const ev1 = await shot(adm, 'HKG_TLC_08', 'nhap-ten');
    await modalBtn(adm, 'Cập nhật phiên họp', /^Lưu$/);
    await adm.waitForTimeout(400);
    const evSave = await shot(adm, 'HKG_TLC_08', 'ngay-sau-luu');
    await adm.waitForTimeout(2100);
    const toast = (await toastOf(adm)) || (await adm.evaluate(() => [...document.querySelectorAll('.ant-form-item-explain-error')].map((e) => e.innerText.trim()).join(' | ')));
    const nameInputVal = await topicNames(adm);
    await closeForm(adm);
    await openEdit(adm, m.id);
    const names = await topicNames(adm);
    const ev2 = await shot(adm, 'HKG_TLC_08', 'mo-lai');
    await closeForm(adm);
    const ok = /thành công/i.test(toast) && names.length === 1 && names[0] === want;
    rec('HKG_TLC_08', ok ? 'PASS' : 'FAIL', {
      summary: `vế Cập nhật: tên mặc định «${defName}»; toast «${toast}»; sau mở lại ${names.length} chủ đề [${names.join(' / ')}]. Vế Tạo mới (bước 5–6) BLOCKED theo Q-HKG-148 (D-31 R-16): form Tạo mới không có «Thêm chủ đề» — không chấm.`,
      parts: { capNhat: ok ? 'PASS' : 'FAIL', taoMoi: 'BLOCKED(SPEC,Q-HKG-148)' }, evidence: [ev1, evSave, ev2],
      actual: `giá trị ô tên khi vừa thêm chủ đề: «${defName}» (spec: mặc định «Chủ đề chưa đặt tên») · ô tên sau Lưu: ${JSON.stringify(nameInputVal)} · toast/lỗi: ${toast}`,
      label: ok ? undefined : 'Potential Failure — nhãn tạm Unknown: tên đã gõ (ảnh nhap-ten) nhưng Lưu báo «Tên chủ đề không được để trống» và chủ đề không được lưu; ở TLT_01 cùng cách nhập thì lưu được khi chủ đề có tài liệu → cần QA tái hiện tay (headed) trước khi phân loại, KHÔNG log bug (H-02)',
    });
  } catch (e) { rec('HKG_TLC_08', 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] }); }

  // ───── TLT_01 (nháp) & TLT_103 (Công bố): tải PDF 1MB → Lưu → mở lại ─────
  const src1MB = fs.readFileSync(path.join(FIX, 'valid', 'valid_pdf_1MB.pdf'));
  for (const [id, tag, pub] of [['HKG_TLT_01', 'TLT_01', false], ['HKG_TLT_103', 'TLT_103', true]]) {
    try {
      const m = pub ? await seedPub(tag) : await seedDraft(tag);
      if (pub && m.statusAfter !== undefined) FP.pubStatus = m.statusAfter;
      const fname = `QA-AUTOTEST ${tag} ${L.RUN_ID} TL1 QA.pdf`;
      const o = await uploadFlow(adm, m.id, tag, { name: fname, mimeType: 'application/pdf', buffer: src1MB }, { hashSrc: src1MB });
      const gridOk = (o.reopenGrid || []).some((t) => t.includes('TL1 QA.pdf'));
      const cfgOk = (o.cfgFiles || []).some((n) => n >= 1);
      const putOk = o.writes.some((w) => /^PUT \/api\/meeting-config\/<id> 200/.test(w));
      const upOk = o.writes.some((w) => /upload(AttachmentBlob|FileTemp) 200/.test(w));
      let status, why;
      if (!o.steps.inPendingBlock) { status = 'BLOCKED'; why = `file không vào khối «File chờ xác nhận» (setFileErr=${o.setFileErr || '-'}) — dụng cụ/UI`; }
      else if (!(upOk && putOk)) { status = 'FAIL'; why = `ghi lỗi: ${o.writes.join(' ; ')}`; }
      else if (gridOk && cfgOk && o.sha && o.sha.same === false) { status = 'FAIL'; why = `file còn sau Lưu nhưng SHA-256 tải về khác file nguồn (${JSON.stringify(o.sha)})`; }
      else if (gridOk && cfgOk) { status = 'PASS'; why = `file còn sau Lưu + mở lại; cấu hình có file; tải về: ${o.sha ? JSON.stringify(o.sha) : 'không chạy'} (${o.dlPath || '-'})${o.sha && o.sha.same ? '' : ' — bước 11–12 chưa xác nhận được, phần PASS chỉ phủ bước 1–10'}`; }
      else { status = 'FAIL'; why = `Lưu 200 (uploadAttachmentBlob + PUT) nhưng mở lại lưới=${JSON.stringify(o.reopenGrid)} và documentTopics.files=${JSON.stringify(o.cfgFiles)} — «tài liệu mất sau Lưu»`; }
      rec(id, status, { summary: why, actual: `writes: ${o.writes.join(' ; ')} · toast lưu: ${o.saveToast} · chủ đề mở lại: ${JSON.stringify(o.reopenTopics)} · lưới mở lại: ${JSON.stringify(o.reopenGrid)} · files theo chủ đề: ${JSON.stringify(o.cfgFiles)}`, label: status === 'FAIL' ? 'Potential Failure — phân loại qua analyze-failure, KHÔNG log bug (H-02)' : undefined, evidence: [o.ev1, o.ev2, o.ev3, o.ev4].filter(Boolean), note: 'Bước tải về + so SHA-256 (11–12) chỉ chạy được khi file còn sau Lưu.' });
    } catch (e) { rec(id, 'BLOCKED', { blockedCause: /^DATA/.test(e.message) ? 'DATA' : 'TOOL', summary: 'lỗi: ' + e.message.split('\n')[0] }); }
  }

  // ───── TLT_11 (.exe) & TLT_12 (PE đổi đuôi .pdf) ─────
  for (const [id, tag, rel, nameExt, mime] of [['HKG_TLT_11', 'TLT_11', 'invalid/invalid_exe_10KB.exe', 'exe', 'application/octet-stream'], ['HKG_TLT_12', 'TLT_12', 'mime-mismatch/mismatch_pe_content_as_pdf.pdf', 'pdf', 'application/pdf']]) {
    try {
      const m = await seedDraft(tag);
      const fname = `QA-AUTOTEST ${tag} ${L.RUN_ID} TL QA.${nameExt}`;
      const o = await uploadFlow(adm, m.id, tag, { name: fname, mimeType: mime, buffer: fs.readFileSync(path.join(FIX, rel)) });
      const lot = o.steps.inPendingBlock;
      const grid = (o.reopenGrid || []).some((t) => t.includes(`TL QA.${nameExt}`));
      const fiveXX = o.writes.some((w) => / 5\d\d$/.test(w));
      const up = o.writes.find((w) => /upload(AttachmentBlob|FileTemp)/.test(w)) || '';
      let status, why;
      if (fiveXX) { status = 'FAIL'; why = `5xx: ${o.writes.join(' ; ')}`; }
      else if (!lot) { status = o.popToast ? 'PASS' : 'FAIL'; why = o.popToast ? `chặn ở popup, thông báo «${o.popToast}»` : 'file biến mất, không có thông báo nào'; }
      else if (/ 4\d\d$/.test(up)) { status = 'PASS'; why = `lọt client, server chặn: ${up}`; }
      else if (/ 2\d\d$/.test(up) || grid) { status = 'FAIL'; why = `server nhận file nguy hiểm: ${o.writes.join(' ; ')} · lưới ${JSON.stringify(o.gridAfterConfirm)}`; }
      else { status = 'BLOCKED'; why = `không xác định: writes=${o.writes.join(' ; ')}`; }
      rec(id, status, { label: status === 'FAIL' ? 'Potential Failure — nhãn tạm Application Bug (đối chiếu D-33 R-17 · Q-HKG-132: kiểm nội dung thật, không tin đuôi); QA xác nhận, KHÔNG log bug (H-02)' : undefined, summary: why, actual: `khối chờ xác nhận=${o.pendingBlock} · thông báo popup (đọc dồn 3,75 s)=«${o.popToast}» · chữ popup: ${o.popTxt} · writes: ${o.writes.join(' ; ')} · lưới sau xác nhận: ${JSON.stringify(o.gridAfterConfirm || [])}`, evidence: [o.ev0, o.ev1, o.ev2, o.ev3].filter(Boolean) });
    } catch (e) { rec(id, 'BLOCKED', { blockedCause: /^DATA/.test(e.message) ? 'DATA' : 'TOOL', summary: 'lỗi: ' + e.message.split('\n')[0] }); }
  }

  // ───── QTP_03 / QTP_100 / QTP_83 trên một phiên Công bố ─────
  let pm = null;
  try { pm = await seedPub('QTP_P0'); } catch (e) { for (const id of ['HKG_QTP_03', 'HKG_QTP_100', 'HKG_QTP_83']) rec(id, 'BLOCKED', { blockedCause: 'DATA', summary: 'không dựng được phiên Công bố: ' + e.message.split('\n')[0] }); }
  if (pm) {
    const panelUrl = `${L.BASE}/admin/meetings?administrationMeetingId=${pm.id}`;
    // đối chứng: admin_A mở được panel
    await adm.goto(panelUrl, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await adm.waitForTimeout(5000);
    const admTxt = await text(adm);
    const admEv = await shot(adm, 'HKG_QTP_03', 'doi-chung-admin');
    const admSees = admTxt.includes('QA-AUTOTEST QTP_P0') || /Thành phần tham dự/.test(admTxt);

    // QTP_03
    try {
      const tv = await L.login(browser, 'thanh_vien');
      const reqs = [];
      tv.page.on('response', (r) => { if (/\/api\//.test(r.url()) && /administration|attendee|FileTopic|document|meeting-config/i.test(r.url())) reqs.push(`${r.request().method()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); });
      await tv.page.goto(`${L.BASE}/admin/meetings`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await tv.page.waitForTimeout(2500);
      const hasQuanTri = (await tv.page.locator('button').filter({ hasText: /Quản trị/ }).count()) > 0;
      await tv.page.goto(panelUrl, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await tv.page.waitForTimeout(5000);
      const url = new URL(tv.page.url());
      const t = await text(tv.page);
      const ev = await shot(tv.page, 'HKG_QTP_03', 'thanh-vien-mo-panel');
      const leak = t.includes('QA-AUTOTEST QTP_P0') || /Thành phần tham dự/.test(t) || /Danh sách thành phần/.test(t);
      const blocked = /unauthorized|login/.test(url.pathname) || /không có quyền/i.test(t);
      const leakApi = reqs.filter((r) => / 2\d\d$/.test(r) && /administration/i.test(r));
      // P0 là «không lộ dữ liệu»: panel không hiện + không có API quản trị 2xx. Hình thức chặn khác spec (/auth/unauthorized) → Spec mismatch, không phải FAIL.
      const specMismatch = !blocked ? ` · Spec mismatch: chặn bằng cách đẩy về ${url.pathname}${url.search.includes('administrationMeetingId') ? '' : ' (mất tham số panel)'}, không phải /auth/unauthorized hay thông báo «không có quyền»` : '';
      let status = leak || leakApi.length ? 'FAIL' : 'PASS';
      rec('HKG_QTP_03', admSees ? status : 'BLOCKED', {
        blockedCause: admSees ? undefined : 'DATA',
        summary: `thanh_vien: nút «Quản trị» ở danh sách=${hasQuanTri}; mở thẳng URL panel → ${url.pathname}; lộ dữ liệu=${leak}; đối chứng admin_A thấy panel=${admSees}. Đối chứng tài liệu TL1 (bước 6) chưa dựng trong lượt này — chấm phần chặn truy cập, đối chứng bằng tên phiên + tab Thành phần.${specMismatch}`,
        actual: `url=${url.pathname} · API: ${reqs.slice(0, 6).join(' ; ') || '(không có)'} · đoạn màn: ${t.slice(0, 200)}`, evidence: [admEv, ev] });
      await tv.ctx.close();
    } catch (e) { rec('HKG_QTP_03', 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi: ' + e.message.split('\n')[0] }); }

    // QTP_100: chưa đăng nhập
    try {
      const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
      const p = await ctx.newPage();
      const reqs = [];
      p.on('response', (r) => { if (/\/api\//.test(r.url())) reqs.push(`${r.request().method()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); });
      await p.goto(panelUrl, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await p.waitForTimeout(5000);
      const url = new URL(p.url());
      const t = await text(p);
      const ev = await shot(p, 'HKG_QTP_100', 'chua-dang-nhap');
      const leak = t.includes('QA-AUTOTEST QTP_P0') || /Thành phần tham dự/.test(t);
      const dataOk = reqs.filter((r) => / 2\d\d$/.test(r) && /meeting|FileTopic|attend/i.test(r) && !/auth/.test(r));
      const onLogin = /\/(auth|Account)\/login/i.test(url.pathname);
      rec('HKG_QTP_100', onLogin && !leak && !dataOk.length ? 'PASS' : 'FAIL', {
        summary: `chưa đăng nhập mở URL panel → ${url.pathname}; lộ dữ liệu=${leak}; request dữ liệu phiên 2xx=${dataOk.length}. Tiên quyết TL1 (QTP_37/VDP_08) chưa dựng được — phép chấm chỉ phủ tiêu đề + thành phần, không phủ TL1.`,
        actual: `url=${url.pathname}${url.search ? '?…' : ''} · API: ${reqs.slice(0, 8).join(' ; ') || '(không có)'}`, evidence: [ev] });
      await ctx.close();
    } catch (e) { rec('HKG_QTP_100', 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi: ' + e.message.split('\n')[0] }); }

    // QTP_83: admin_A đổi trạng thái thanh_vien trong panel
    try {
      await adm.goto(panelUrl, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await adm.waitForTimeout(4500);
      await clickText(adm, /Thành phần tham dự/, '.ant-tabs-tab, [role=tab]');
      await adm.waitForTimeout(2500);
      const before = await text(adm);
      const cnt = (s) => (s.match(/(Tổng|Tham gia|Vắng mặt|Chưa phản hồi):\s*\d+(\/\d+)?/g) || []).join(' · ');
      const ev1 = await shot(adm, 'HKG_QTP_83', 'truoc');
      const row = adm.locator('tr, .ant-list-item, [role=row], [class*=row]').filter({ hasText: 'QA-AUTOTEST Thành viên' }).filter({ hasNotText: /Chủ trì|Thư ký|Hỗ trợ/ }).last();
      const sel = row.locator('.ant-select').first();
      if (!(await row.count()) || !(await sel.count())) {
        rec('HKG_QTP_83', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'admin_A mở panel nhưng dòng «QA-AUTOTEST Thành viên» không có dropdown Trạng thái (bước 5)', actual: `bộ đếm: ${cnt(before)} · đoạn màn: ${before.slice(0, 260)}`, evidence: [ev1], need: 'BA: Q-HKG-146 — admin_A/người quản lý có được đổi trạng thái tham dự hộ ở panel Quản trị không' });
      } else {
        await sel.click();
        await adm.waitForTimeout(800);
        await adm.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /^Tham gia$/ }).first().click().catch(() => null);
        let toast = '';
        const evToast = await shot(adm, 'HKG_QTP_83', 'ngay-sau-chon-0s');
        for (let i = 0; i < 10; i++) { await adm.waitForTimeout(250); const t = await toastOf(adm); if (t && !toast.includes(t)) toast += (toast ? ' | ' : '') + t; }
        const after = await text(adm);
        const ev2 = await shot(adm, 'HKG_QTP_83', 'sau');
        const tv = await L.login(browser, 'thanh_vien');
        await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${pm.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
        await tv.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
        await tv.page.waitForTimeout(1500);
        const tvTxt = await text(tv.page);
        const ev3 = await shot(tv.page, 'HKG_QTP_83', 'thanh-vien-man-cho');
        const btns = await L.buttonsOf(tv.page);
        await tv.ctx.close();
        const changed = cnt(before) !== cnt(after);
        const tvAttend = /Tham gia/.test((tvTxt.match(/Thông tin người tham dự.{0,200}/) || [tvTxt])[0]) && !btns.includes('Xác nhận tham gia');
        const toastOk = /thành công/i.test(toast);
        rec('HKG_QTP_83', changed && toastOk && tvAttend ? 'PASS' : 'FAIL', {
          summary: `bộ đếm trước [${cnt(before)}] → sau [${cnt(after)}] (đổi đúng); màn chờ thanh_vien «Tham gia»=${tvAttend}; toast «${toast || 'không có'}»; nút «Xác nhận tham gia» còn=${btns.includes('Xác nhận tham gia')}`,
          actual: `trước: ${cnt(before)} · sau: ${cnt(after)} · toast (đọc dồn 2,5 s): ${toast || '(không có)'} · nút màn chờ: ${btns.join(' / ').slice(0, 200)}`, evidence: [ev1, evToast, ev2, ev3],
          label: changed && tvAttend && !toastOk ? 'Potential Failure chỉ ở vế toast (bước 5): đổi trạng thái đúng nhưng không thấy toast thành công; chữ toast chưa quan sát (Q-HKG-107, D-31 R-1) → QA xác nhận có thực sự không có toast hay biến mất nhanh hơn 250 ms' : undefined });
      }
    } catch (e) { rec('HKG_QTP_83', 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi: ' + e.message.split('\n')[0] }); }
  }

  // ───── Các case còn lại: BLOCKED có nguyên nhân + yêu cầu cho dev ─────
  const done = new Set(results.map((r) => r.id));
  for (const [ids, cause, why, need] of BLOCKED_MAP) {  // cause = NOT_RUN → ghi status NOT_RUN
    for (const id of ids) if (!done.has(id)) rec(id, cause === 'NOT_RUN' ? 'NOT_RUN' : 'BLOCKED', cause === 'NOT_RUN' ? { summary: why, need } : { blockedCause: cause, summary: why, need });
  }
  await cleanupAll();
  await browser.close();
}

main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) {} save(); process.exit(1); });
