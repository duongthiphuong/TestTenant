/** Thư viện run-wave5 (HKG · iMeeting): API phiếu/mẫu phiếu, dựng phiếu độc lập, dọn + verify (D-01/D-02). Log chỉ alias (D-04). */
const path = require('path');
const fs = require('fs');
const W3 = require('./w3-lib');
const { BASE, login, sleep, RUN_ID } = W3;
const uid = () => require('crypto').randomUUID();

/** Mẫu phiếu / nội dung phiếu. qs: [{content, type:'YesNo'|'SingleChoice'|'MultipleChoice', answers?}] */
const VOTING = (title, qs) => ({
  status: true, title, content: '',
  questions: qs.map((q, i) => {
    const qid = uid();
    const ans = q.answers || (q.type && q.type !== 'YesNo' ? ['QA PA1', 'QA PA2'] : ['Đồng ý', 'Không đồng ý']);
    return { id: qid, sortOrder: i, content: q.content, type: q.type || 'YesNo', answers: ans.map((a, j) => ({ id: uid(), sortOrder: j, content: a, questionId: qid })) };
  }),
});

const NAME = { chu_tri: 'QA-AUTOTEST Chủ trì', thu_ky: 'QA-AUTOTEST Thư ký', thanh_vien: 'QA-AUTOTEST Thành viên', ho_tro: 'QA-AUTOTEST Hỗ trợ' };
const USER = { chu_tri: 'QA_chutri', thu_ky: 'QA_TK', thanh_vien: 'QA_TV', ho_tro: 'QA_hotro', nguoi_uy_quyen: 'QA_uyquyen', quan_ly: 'QA_Qli', nguoi_duyet_tl: 'QA_duyetTL' };

/** alias → userId qua OData Users */
async function userIds(adm) {
  const res = await adm.api('GET', '/odata/Users?$top=300&$select=id,userName');
  const us = res.json && res.json.value;
  if (!Array.isArray(us)) throw new Error('Không đọc được danh sách người dùng, HTTP ' + res.status);
  const ids = {};
  for (const [a, u] of Object.entries(USER)) { const x = us.find((y) => y.userName === u); if (x) ids[a] = x.id; }
  return ids;
}

/** Body POST /api/survey (độc lập). opts: {title, qs, ops:[alias], voters:[alias], extra:{}} */
function surveyBody(ids, { title, qs = [{ content: 'QA vấn đề 1' }], ops = ['chu_tri'], voters = ['thanh_vien'], extra = {} }) {
  return {
    content: title, isUseable: true, isStatisticReview: false, isSyncParticipant: false,
    participants: voters.map((a) => ({ id: uid(), pId: ids[a], type: 'User', displayName: NAME[a], isOriginal: true, isSynced: false, groupId: '', isSyncedAddingObject: false })),
    supervisors: ops.map((a) => ({ id: uid(), userId: ids[a], displayName: NAME[a], isSynced: false, isSyncedAddingObject: false })),
    voting: VOTING(title, qs), attachmentFiles: [], status: 'Active', ...extra,
  };
}

const esc = (s) => s.replace(/'/g, "''");
/** Quét + dọn phiếu/mẫu theo tiền tố (guard: chỉ tiền tố QA-AUTOTEST). Trả {deleted,left,log}. */
async function sweep(adm, prefix) {
  if (!/^QA-AUTOTEST/.test(prefix)) throw new Error('Guard: tiền tố phải bắt đầu QA-AUTOTEST');
  const log = []; let deleted = 0;
  const qS = () => adm.api('GET', `/odata/SurveyList?$top=300&$filter=startswith(content,'${esc(prefix)}')&$select=id,content,status`);
  const qV = () => adm.api('GET', `/odata/VotingList?$top=300&$filter=startswith(tittle,'${esc(prefix)}')&$select=id,tittle`);
  for (let pass = 0; pass < 3; pass++) {
    for (const x of ((await qS()).json || {}).value || []) {
      if (!x.content.startsWith(prefix)) continue;
      if (x.status === 'Running' || x.status === 'InProgress' || x.status === 'Voting') await adm.api('PUT', '/api/survey/close/' + x.id, {});
      let d = await adm.api('DELETE', '/api/survey/' + x.id);
      if (d.status >= 300) { await adm.api('PUT', '/api/survey/close/' + x.id, {}); d = await adm.api('DELETE', '/api/survey/' + x.id); }
      log.push(`survey ${x.status} del:${d.status}`); if (d.status < 300) deleted++;
    }
    for (const x of ((await qV()).json || {}).value || []) {
      if (!x.tittle.startsWith(prefix)) continue;
      const d = await adm.api('DELETE', '/api/voting/' + x.id); log.push(`voting del:${d.status}`); if (d.status < 300) deleted++;
    }
  }
  const left = ((((await qS()).json || {}).value || []).length) + ((((await qV()).json || {}).value || []).length);
  return { deleted, left, log };
}

module.exports = { ...W3, VOTING, uid, NAME, USER, userIds, surveyBody, sweep, path, fs };

/** Gắn phiếu vào phiên qua đúng request PUT của form Sửa (chèn SurveyIds) — API tự dựng thân PUT bị server ngắt (quan sát 2026-10-12). */
const EDIT_BTN = 'button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]';

/**
 * Mở form Sửa cấu hình phiên từ danh sách (bút chì).
 * Không dùng administrationMeetingId — URL đó vào màn điều hành (Bắt đầu phiên), không phải form Lưu/SurveyIds.
 */
async function openMeetingEdit(page, meeting) {
  const title = typeof meeting === 'string' ? meeting : meeting.title;
  const id = typeof meeting === 'object' && meeting ? meeting.id : null;
  const SHELL = '.meeting-page-shell-container, .ant-modal.meeting-page-shell-container, .meeting-config-page';
  // Ưu tiên /config (UI 12/2026) — lưới đôi khi không có aria-label Sửa.
  if (id) {
    await page.goto(BASE + `/admin/meetings/${id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2000);
    const hasSave = await page.getByRole('button', { name: /^\s*Lưu( nháp)?\s*$/ }).count();
    const shell = await page.locator(SHELL).count();
    if (hasSave || shell) return true;
  }
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
  const se = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  await se.fill(''); await se.fill(title); await se.press('Enter'); await page.waitForTimeout(3000);
  const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  if (!(await row.count())) return false;
  const edit = row.locator(EDIT_BTN).first();
  if (!(await edit.count()) || !(await edit.isVisible().catch(() => false))) {
    // Fallback: lấy Id từ OData nếu caller chỉ truyền title
    return false;
  }
  await edit.click({ timeout: 15000 }); await page.waitForTimeout(4000);
  // Form Sửa phải có nút Lưu / Lưu nháp; màn điều hành có «Bắt đầu phiên họp» thì sai màn.
  const hasSave = await page.getByRole('button', { name: /^\s*Lưu( nháp)?\s*$/ }).count();
  const hasStart = await page.getByRole('button', { name: /Bắt đầu phiên/ }).count();
  if (!hasSave && hasStart) return false;
  return true;
}
module.exports.openMeetingEdit = openMeetingEdit;

async function linkSurveysViaUI(page, meeting, surveyIds) {
  let sent = null;
  await page.route(/\/api\/meeting-config\/[0-9a-f-]+$/, async (route) => {
    const req = route.request();
    if (req.method() !== 'PUT') return route.continue();
    const j = JSON.parse(req.postData());
    j.SurveyIds = surveyIds; sent = true;
    return route.continue({ postData: JSON.stringify(j), headers: { ...req.headers(), 'content-type': 'application/json' } });
  });
  try {
    if (!(await openMeetingEdit(page, meeting))) throw new Error('TOOL: không mở được form Sửa/Edit phiên');
    const resp = page.waitForResponse((r) => r.request().method() === 'PUT' && /meeting-config\/[0-9a-f-]+$/.test(r.url()), { timeout: 30000 }).catch(() => null);
    await page.getByRole('button', { name: /^\s*Lưu\s*$/ }).last().click(); const r = await resp; await page.waitForTimeout(2500);
    return { sent: !!sent, status: r && r.status() };
  } finally { await page.unroute(/\/api\/meeting-config\/[0-9a-f-]+$/).catch(() => null); }
}
module.exports.linkSurveysViaUI = linkSurveysViaUI;

/**
 * UI Revamp 12/2026: tab Phiếu không còn nút chữ «Tạo phiếu mới».
 * Empty-state chỉ có nút + trong panel `#rc-tabs-*-panel-meeting-config-voting` → dropdown «Tạo phiếu mới».
 * Selector ổn định: id kết thúc `-panel-meeting-config-voting` (số rc-tabs động; class `_root_*` CSS-module bỏ).
 */
async function clickVotingPlusThenTaoPhieu(page) {
  // Đảm bảo đang ở tab phiếu (tên UI có thể «Phiếu lấy ý kiến» hoặc «Phiếu biểu quyết»).
  const tab = page.locator('.ant-tabs-tab').filter({ hasText: /Phiếu lấy ý kiến|Phiếu biểu quyết/i }).first();
  if (await tab.count()) {
    await tab.click().catch(() => null);
    await page.waitForTimeout(1200);
  }
  // Probe 03/12 + 07/12: aria-label=«Thêm phiếu lấy ý kiến» trong #rc-tabs-*-panel-meeting-config-voting
  const plusCandidates = [
    page.getByRole('button', { name: /Thêm phiếu lấy ý kiến/i }).first(),
    page.locator('button').filter({ hasText: /Thêm phiếu lấy ý kiến/i }).first(),
    page.locator('[id$="-panel-meeting-config-voting"] button[aria-label="Thêm phiếu lấy ý kiến"]').first(),
    page.locator('[id$="-panel-meeting-config-voting"] button[aria-label*="Thêm phiếu"]').first(),
    page.locator('button[aria-label="Thêm phiếu lấy ý kiến"]').first(),
    page.locator('button[aria-label*="Thêm phiếu"]').first(),
    page.locator('[id$="-panel-meeting-config-voting"] button').filter({ has: page.locator('.anticon-plus, svg') }).first(),
    page.locator('.ant-tabs-tabpane-active').locator('button').filter({ has: page.locator('.anticon-plus') }).first(),
    page.locator('.ant-tabs-tabpane-active button, [id$="-panel-meeting-config-voting"] button').filter({ hasText: /^\s*\+\s*$|^$/ }).first(),
  ];
  let plusOk = false;
  for (const btn of plusCandidates) {
    if (!(await btn.count()) || !(await btn.isVisible().catch(() => false))) continue;
    await btn.scrollIntoViewIfNeeded().catch(() => null);
    await btn.click({ timeout: 10000 });
    plusOk = true;
    break;
  }
  if (!plusOk) throw new Error('TOOL: không thấy nút + «Thêm phiếu lấy ý kiến» (panel meeting-config-voting)');
  await page.waitForTimeout(900);
  const menuItem = page
    .locator('.ant-dropdown:visible [role=menuitem], .ant-dropdown-menu:visible li, .ant-popover:visible [role=menuitem], .ant-dropdown:visible li')
    .filter({ hasText: /Tạo phiếu mới/i })
    .first();
  if (await menuItem.count()) {
    await menuItem.click({ timeout: 8000 });
  } else {
    // Một số build bấm + mở thẳng form, không có menu.
    const form = page.locator('.ant-modal-content:visible, .ant-drawer-content:visible').filter({ hasText: /Tạo mới phiếu|phiếu biểu quyết|phiếu lấy ý kiến/i }).first();
    if (await form.count()) return true;
    const byText = page.getByText('Tạo phiếu mới', { exact: true }).last();
    if (!(await byText.count()) || !(await byText.isVisible().catch(() => false))) {
      throw new Error('TOOL: đã bấm + nhưng không thấy menu «Tạo phiếu mới»');
    }
    await byText.click({ timeout: 8000 });
  }
  await page.waitForTimeout(2500);
  return true;
}
module.exports.clickVotingPlusThenTaoPhieu = clickVotingPlusThenTaoPhieu;

/** Tạo phiếu GẮN PHIÊN bằng đúng luồng UI (form Sửa phiên → tab «Phiếu lấy ý kiến» → nút + → «Tạo phiếu mới», bật đồng bộ) rồi Lưu phiên. Trả {ok, toasts}. */
async function createSurveyInMeetingUI(page, meeting, title, { content = 'QA vấn đề 1' } = {}) {
  const out = { toasts: [] };
  const toast = () => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
  if (!(await openMeetingEdit(page, meeting))) throw new Error('TOOL: không mở được form Sửa/Edit phiên để tạo phiếu');
  const tabPhieu = page.locator('.ant-tabs-tab').filter({ hasText: /Phiếu lấy ý kiến|Phiếu biểu quyết|Voting|Survey/i }).first();
  if (!(await tabPhieu.count())) throw new Error('TOOL: form phiên không có tab Phiếu');
  await tabPhieu.click(); await page.waitForTimeout(2000);
  await clickVotingPlusThenTaoPhieu(page);
  const d = page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Tạo mới phiếu|phiếu biểu quyết|phiếu lấy ý kiến/i }).last();
  if (!(await d.count())) throw new Error('TOOL: bấm + → Tạo phiếu mới nhưng không mở form phiếu');
  await d.locator('input[maxlength="256"]').first().fill(title);
  const duration = d.getByText('Chọn thời gian biểu quyết', { exact: true });
  if (await duration.count()) await duration.click();
  const minutes = d.locator('.ant-input-number-input:visible');
  if (await minutes.count() < 2) throw new Error('Không thấy đủ ô giờ/phút khi tạo phiếu trong phiên');
  await minutes.nth(0).fill('1'); await minutes.nth(1).fill('0');
  await d.locator('textarea[id^="q-content"]').first().fill(content);
  await d.locator('.ant-switch').nth(1).click().catch(() => null); await page.waitForTimeout(2500);
  await d.getByRole('button', { name: /Hoàn thành/ }).last().click(); await page.waitForTimeout(2500);
  out.toasts.push(...await toast()); await page.screenshot({ path: process.env.TEMP + '/c1.png' }).catch(() => null);
  await d.getByRole('button', { name: /^(Hủy|Huỷ)$/ }).last().click().catch(() => null); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /^(Đồng ý|Xác nhận|OK|Có)$/ }).last().click({ timeout: 1500 }).catch(() => null);
  const pr = page.waitForResponse((r) => r.request().method() === 'PUT' && /meeting-config\/[0-9a-f-]+$/.test(r.url()), { timeout: 30000 }).catch(() => null);
  const saveBtn = page.getByRole('button', { name: /^\s*Lưu nháp\s*$/ }).last().or(page.getByRole('button', { name: /^\s*Lưu\s*$/ }).last());
  await saveBtn.click({ timeout: 10000 });
  const prr = await pr; out.put = prr ? { status: prr.status(), body: (await prr.text().catch((e) => 'ERR ' + e.message)).slice(0, 400) } : 'không có PUT';
  await page.waitForTimeout(1500); out.toasts.push(...await toast()); await page.waitForTimeout(3000);
  out.toasts.push(...await toast());
  return out;
}
module.exports.createSurveyInMeetingUI = createSurveyInMeetingUI;
