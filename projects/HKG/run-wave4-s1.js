/**
 * Chạy P1–P3 wave 4 — sheet «Tài liệu phiên - Chủ đề, duyệt» (HKG_TLC_*), nhóm case chạy trên form «Cập nhật phiên họp».
 * Lane security KHÔNG chạy (chưa gọi tên). Vế «Tạo mới» của các case: BLOCKED(SPEC, Q-HKG-148) — form Tạo mới không có «Thêm chủ đề».
 * Mỗi case dựng phiên Công bố bằng API admin (D-25), thao tác trên form, dọn theo id + đọc lại (D-01/D-02).
 *
 *   node --use-system-ca projects/HKG/run-wave4-s1.js [TLC_09,TLC_11 ...]    (không tham số = chạy hết nhóm đã viết)
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { Form } = require('./w4-form');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-${(process.env.W4_MODS || 's1').split(',')[0]}-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const ONLY = (process.argv[2] || '').split(',').filter(Boolean).map((x) => 'HKG_' + x.replace(/^HKG_/, ''));
const results = [], created = [], CLEAN = [];
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const FP = { url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), accounts: ['admin_A'], bundle: null };
const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');
function rec(id, status, o = {}) { const r = { id, status, ...o, actual: san(o.actual), summary: san(o.summary), time: new Date().toISOString() }; results.push(r); console.log(`[${status}] ${id} — ${(r.summary || '').slice(0, 190)}`); save(); return r; }

let ADM = null, IDS = {}, TPL = null, BROWSER = null;
async function seedPub(tag) {
  for (let k = 1; ; k++) {
    try { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120 }); created.push({ id: m.id, title: m.title }); return m; }
    catch (e) { if (k >= 3 || !/409/.test(e.message)) throw e; await L.sleep(4000 * k); }   // 409 = xung đột đồng thời ngay sau lượt xóa phiên trước
  }
}
async function cleanupOne(m) {
  if (CLEAN.some((c) => c.id === m.id)) return;
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await ADM.page.waitForTimeout(1200);
  let r = await L.cleanupMeeting(ADM, m.id, m.title);
  if (r.left > 0) { await L.sleep(5000); const r2 = await L.cleanupMeeting(ADM, m.id, m.title); r = { steps: [...r.steps, 'thử lại sau 5s', ...r2.steps], left: r2.left }; }
  CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); save();
}

async function seedDraft(tag) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`; const vn = new Date(Date.now() + 7 * 3600e3);
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0)); const to = new Date(f.getTime() + 2 * 3600e3); const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const body = { MeetingInformation: { Title: title, TypeId: TPL.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${tag}`, From: L.isoNoZ(f), To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
    NewMeetingAttendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] })), UpdateType: 0 };
  const c = await ADM.api('POST', '/api/meeting-config', body);
  const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id`); const v = found.json && found.json.value && found.json.value[0]; const id = v && (v.Id || v.id);
  if (!id) throw new Error(`DATA: không dựng được phiên nháp ${title}: ${c.status}`); created.push({ id, title }); return { id, title };
}

/** Khung một case: dựng phiên → mở form → fn(D, x) → chấm → dọn. x.chk(nhãn, đúng?, chi tiết) · x.obs(chuỗi) · x.note(chuỗi) */
async function T(code, pr, fn, opts = {}) {
  const id = 'HKG_' + code;
  if (ONLY.length && !ONLY.includes(id)) return;
  const checks = [], obs = [], notes = [], ev = [];
  const x = {
    tag: code, name: (suffix) => `QA-AUTOTEST ${code} ${L.RUN_ID} ${suffix}`,
    chk: (label, ok, detail = '') => { checks.push({ label, ok: !!ok, detail: san(detail) }); },
    obs: (s) => obs.push(san(s)), note: (s) => notes.push(s),
    shotP: async (page, n) => { const d = path.join(OUT, 'evidence', id); fs.mkdirSync(d, { recursive: true }); const f = path.join(d, `${id}__${n}.png`); await page.screenshot({ path: f }).catch(() => null); ev.push(`evidence/${id}/${id}__${n}.png`); },
    blocked: null,
  };
  let m = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    checks.length = 0; obs.length = 0; notes.length = 0; x.blocked = null;
    try {
      m = opts.use || (opts.draft ? await seedDraft(code) : await seedPub(code));
      const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT; x.D = D; x.m = m;
      x.shot = async (n) => { ev.push(await D.shot(id, n)); };
      if (!opts.noOpen) await D.open();
      await fn(D, x);
      break;
    } catch (e) {
      const msg = String(e.message).split('\n')[0];
      if (attempt === 2 || /^(DATA|FEATURE)/.test(msg)) { x.blocked = { cause: (msg.match(/^(DATA|FEATURE)/) || ['TOOL'])[0], msg }; try { ev.push(await Form(ADM.page, m || {}).shot.call({ out: OUT }, id, 'loi')); } catch (_) { try { const d = path.join(OUT, 'evidence', id); fs.mkdirSync(d, { recursive: true }); await ADM.page.screenshot({ path: path.join(d, id + '__loi.png') }); ev.push(`evidence/${id}/${id}__loi.png`); } catch (__) {} } break; }
      console.log(`  ↻ ${id}: «${msg.slice(0, 80)}» — thử lại 1 lần`);
      if (m) await cleanupOne(m).catch(() => null);
    }
  }
  try { if (ADM.page.url().includes('meetingId')) await ADM.page.keyboard.press('Escape'); } catch (_) {}
  if (m && !opts.use) await cleanupOne(m).catch((e) => notes.push('dọn lỗi: ' + e.message.slice(0, 80)));
  if (x.blocked) return rec(id, 'BLOCKED', { pr, blockedCause: x.blocked.cause, summary: `lỗi: ${x.blocked.msg}`, evidence: ev });
  const bad = checks.filter((c) => !c.ok);
  let status = checks.length ? (bad.length ? 'FAIL' : 'PASS') : (obs.length ? 'OBSERVED' : 'BLOCKED');
  const hasArtifact = ev.some((rel) => { try { const f = path.join(OUT, rel); return fs.existsSync(f) && fs.statSync(f).size > 0; } catch { return false; } });
  if (status === 'PASS' && !hasArtifact) return rec(id, 'BLOCKED', { pr, blockedCause: 'TOOL', summary: 'Có kết quả kiểm tra nhưng không có ảnh. Không ghi PASS.', evidence: ev });
  rec(id, status, {
    pr, summary: checks.length ? checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.label}${c.detail ? ` (${c.detail})` : ''}`).join(' · ') : 'không có vế nào chấm được',
    actual: obs.join(' · '), notes: notes.length ? notes : undefined, evidence: ev,
    label: bad.length ? 'Potential Failure — phân loại qua analyze-failure; KHÔNG log bug (H-02)' : undefined,
    blockedCause: checks.length || obs.length ? undefined : 'SPEC',
  });
}

const OK = /thành công/i;
const long = (prefix, n) => (prefix + 'x'.repeat(n)).slice(0, n);

async function cases() {
  // ───────────── Thêm / lưu / xóa chủ đề ─────────────
  await T('TLC_09', 'P1', async (D, x) => {
    for (const k of [1, 2, 3]) await D.addTopic(x.name('CĐ' + k));
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t);
    const n = await D.names(); x.chk('Mở lại đủ 3 chủ đề đúng thứ tự', JSON.stringify(n) === JSON.stringify([1, 2, 3].map((k) => x.name('CĐ' + k))), n.join(' / ')); await x.shot('mo-lai');
  });
  await T('TLC_11', 'P1', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await D.saveReopen(); x.chk('Dựng được CĐ1', (await D.count()) === 1);
    const pop = await D.clickDelete(0); x.obs(`popup xóa: «${pop}» (spec «Xác nhận xóa thông tin!» — chữ chưa Observed, không chấm chữ R-20)`); await x.shot('popup-xoa');
    x.chk('Có popup xác nhận', pop.length > 0, pop);
    await D.confirmYes(); await D.page.waitForTimeout(800); x.chk('CĐ1 mất khỏi danh sách', (await D.count()) === 0);
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Mở lại không còn chủ đề', (await D.count()) === 0);
  });
  for (const [code, del, left] of [['TLC_12', 0, [2, 3]], ['TLC_13', 1, [1, 3]], ['TLC_14', 2, [1, 2]]]) {
    await T(code, 'P2', async (D, x) => {
      for (const k of [1, 2, 3]) await D.addTopic(x.name('CĐ' + k)); await D.saveReopen();
      x.chk('Dựng đủ 3 chủ đề', (await D.count()) === 3);
      await D.clickDelete(del); await D.confirmYes(); await D.page.waitForTimeout(800);
      const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t);
      const n = await D.names(); x.chk(`Còn đúng CĐ${left.join(', CĐ')} theo thứ tự`, JSON.stringify(n) === JSON.stringify(left.map((k) => x.name('CĐ' + k))), n.join(' / '));
    });
  }
  await T('TLC_15', 'P2', async (D, x) => {
    const i0 = await D.addTopic(x.name('CĐ1')); await D.setSw(i0, 'tuDongDuyet', false); await D.saveReopen();
    x.chk('Dựng CĐ1 với Tự động duyệt Tắt', (await D.count()) === 1 && !(await D.swOn(0, 'tuDongDuyet')));
    await D.clickDelete(0); await D.confirmNo(); await D.page.waitForTimeout(800);
    x.chk('CĐ1 còn nguyên tên sau Hủy', (await D.count()) === 1 && (await D.nameOf(0)) === x.name('CĐ1'));
    x.chk('«Tự động duyệt» vẫn Tắt', !(await D.swOn(0, 'tuDongDuyet')));
  });

  // ───────────── Tên chủ đề: bắt buộc / độ dài / trùng / ký tự ─────────────
  await T('TLC_20', 'P1', async (D, x) => {
    const i = await D.addTopic(null); x.obs(`giá trị ô tên khi mới thêm: «${await D.nameOf(i)}»`); await D.setName(i, '');
    const t = await D.save(); x.obs(`toast/lỗi: ${t || '(không)'}`); await x.shot('sau-luu');
    const err = await D.page.evaluate(() => [...document.querySelectorAll('.ant-form-item-explain-error')].map((e) => e.innerText.trim()).join(' | '));
    x.chk('Không có toast thành công', !OK.test(t), t); const n = (await D.topicsApi()).length; x.chk('Không lưu chủ đề (API 0 chủ đề)', n === 0, `API ${n}`);
    x.chk('Có báo lỗi bắt buộc (toast hoặc tại ô)', !!(t || err), t || err);
  });
  await T('TLC_21', 'P2', async (D, x) => {
    const i = await D.addTopic(null); await D.setName(i, '     ');
    const t = await D.save(); await x.shot('sau-luu'); x.obs(`toast/lỗi: ${t}`);
    x.chk('Không có toast thành công', !OK.test(t), t); const n = (await D.topicsApi()).length; x.chk('Không lưu chủ đề tên khoảng trắng', n === 0, `API ${n}`);
  });
  await T('TLC_22', 'P3', async (D, x) => {
    const i = await D.addTopic(null); await D.setName(i, `  ${x.name('CĐ1')}  `);
    const t = await D.save(); x.chk('Toast thành công', OK.test(t), t);
    const api = (await D.topicsApi())[0]; const nm = api ? api.name : '(không có)';
    x.chk('Đã cắt khoảng trắng đầu/cuối', nm === x.name('CĐ1'), `API: «${nm}»`);
  });
  await T('TLC_23', 'P1', async (D, x) => {
    const s = long(x.name('CĐ1') + ' ', 256); const i = await D.addTopic(null); await D.setName(i, s, { paste: true });
    const v = await D.nameOf(i); x.chk('Ô nhận đủ 256', v.length === 256, `độ dài ${v.length}`);
    const t = await D.save(); x.chk('Toast thành công', OK.test(t), t);
    const api = (await D.topicsApi())[0]; x.chk('Lưu đủ 256, khớp từng ký tự', !!api && api.name === s, api ? `API dài ${api.name.length}` : 'không có');
  });
  await T('TLC_24', 'P1', async (D, x) => {
    const s = long(x.name('CĐ1') + ' ', 257); const i = await D.addTopic(null); await D.setName(i, s, { paste: true });
    const v = await D.nameOf(i); x.obs(`ô sau khi nhập 257: dài ${v.length} (${v.length <= 256 ? 'chặn gõ/cắt' : 'nhận 257'})`);
    const t = await D.save(); const err = await D.page.evaluate(() => [...document.querySelectorAll('.ant-form-item-explain-error')].map((e) => e.innerText.trim()).join(' | ')); x.obs(`toast: ${t} · lỗi tại ô: ${err}`); await x.shot('sau-luu');
    const api = (await D.topicsApi())[0];
    if (v.length > 256) { x.chk('Không lưu chuỗi 257', !api || api.name.length <= 256, api ? `API dài ${api.name.length}` : 'không lưu'); x.chk('Có báo lỗi, không toast thành công', !OK.test(t), `${t} ${err}`); }
    else x.chk('Ô cắt còn ≤256 và không lưu quá 256', !api || api.name.length <= 256, api ? `API dài ${api.name.length}` : 'không lưu');
  });
  await T('TLC_25', 'P1', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await D.addTopic(x.name('CĐ1'));
    const t = await D.save(); await x.shot('sau-luu'); x.obs(`toast/lỗi: ${t}`);
    x.chk('Không lưu hai chủ đề trùng tên', (await D.topicsApi()).length === 0, `API ${(await D.topicsApi()).length}`);
    x.chk('Có báo lỗi, không toast thành công', !OK.test(t), t);
  });
  await T('TLC_28', 'P3', async (D, x) => {
    const s = x.name('CĐ 1 !@#$%^&*()'); const i = await D.addTopic(null); await D.setName(i, s);
    const t = await D.save(); x.chk('Toast thành công', OK.test(t), t);
    const api = (await D.topicsApi())[0]; x.chk('Tên lưu nguyên văn', !!api && api.name === s, api ? `API «${api.name}»` : 'không có');
  });
  await T('TLC_30', 'P3', async (D, x) => {
    const s = x.name('CĐ 📁'); const i = await D.addTopic(null); await D.setName(i, s, { paste: true });
    x.obs(`ô hiện: «${await D.nameOf(i)}»`); const t = await D.save(); x.obs(`toast: ${t}`);
    const api = (await D.topicsApi())[0]; x.chk('Emoji lưu và giữ nguyên (D-31 R-5)', !!api && api.name === s, api ? `API «${api.name}»` : 'không lưu');
  });
  await T('TLC_32', 'P3', async (D, x) => {
    const i = await D.addTopic(null); const inp = D.nameInput(i); await inp.click(); await D.page.keyboard.type(x.name('') , { delay: 8 }); await D.page.keyboard.type('Chu6 de6 ngan sachs', { delay: 40 });
    const v = await inp.inputValue(); x.obs(`ô sau gõ Telex: «${v}»`);
    x.chk('Không lặp/mất ký tự (bộ gõ trình duyệt headless không có IME Telex — chỉ kiểm ký tự gõ vào ô giữ đủ)', v.endsWith('Chu6 de6 ngan sachs'), v.slice(-30));
    x.note('Telex thật cần IME của hệ điều hành; headless Playwright không có → vế «bỏ dấu tự động» KHÔNG chấm được (BLOCKED một phần, TOOL).');
  });
  await T('TLC_27', 'P2', async (D, x) => {
    const B = await seedPub('TLC_27B'); const nm = x.name('CĐ1');
    await D.addTopic(nm); const t1 = await D.save(); x.chk('Phiên A lưu được', OK.test(t1), t1);
    await D.closeConfirm().catch(() => null); const F2 = Form(ADM.page, B); F2.adm = ADM; F2.out = OUT; await F2.open(); await F2.addTopic(nm);
    const t2 = await F2.save(); x.chk('Phiên B cùng tên: cho phép, không báo trùng', OK.test(t2), t2);
    x.chk('Phiên A vẫn có chủ đề', (await D.topicsApi()).length === 1);
    await F2.closeConfirm().catch(() => null); await cleanupOne(B);
  });

  // ───────────── Tìm theo từ khóa ─────────────
  const three = async (D, x) => { for (const k of ['Alpha', 'Beta', 'Gamma']) await D.addTopic(x.name(k)); const t = await D.saveReopen(); x.chk('Dựng 3 chủ đề Alpha/Beta/Gamma', OK.test(t) && (await D.count()) === 3, t); };
  await T('TLC_33', 'P1', async (D, x) => { await three(D, x); await D.keyword('Beta'); const n = await D.visibleNames(); x.chk('Chỉ còn Beta', n.length === 1 && n[0] === x.name('Beta'), n.join(' / ')); await x.shot('tim-beta'); });
  await T('TLC_34', 'P2', async (D, x) => { await three(D, x); await D.keyword('eta'); const n = await D.visibleNames(); x.chk('Chuỗi con «eta» ra Beta', n.length === 1 && n[0] === x.name('Beta'), n.join(' / ')); });
  await T('TLC_35', 'P2', async (D, x) => {
    await three(D, x);
    for (const q of ['khongco', 'a@b.vn']) { await D.keyword(q); const n = await D.visibleNames(); x.chk(`«${q}» → danh sách trống, không lỗi`, n.length === 0, `${n.length} chủ đề`); x.obs(`«${q}»: trạng thái rỗng = «${(await D.page.evaluate(() => (document.querySelector('.ant-empty')||{}).innerText||'')).replace(/\s+/g,' ')}»`); }
  });
  await T('TLC_37', 'P2', async (D, x) => {
    await three(D, x); await D.keyword('Beta'); x.chk('Lọc còn 1', (await D.visibleNames()).length === 1);
    await D.keywordClear(); const n = await D.visibleNames(); x.chk('Xóa từ khóa → đủ 3, đúng thứ tự', JSON.stringify(n) === JSON.stringify(['Alpha', 'Beta', 'Gamma'].map((k) => x.name(k))), n.join(' / '));
  });
  await T('TLC_38', 'P3', async (D, x) => {
    await three(D, x);
    await D.keyword('beta'); const a = await D.visibleNames(); x.chk('«beta» (khác HOA) ra Beta — không phân biệt HOA/thường (D-31 R-4)', a.length === 1 && a[0] === x.name('Beta'), a.length + ' kết quả');
    await D.keyword('chu de'); const b = await D.visibleNames(); x.obs(`«chu de» (không dấu) → ${b.length} kết quả (phân biệt dấu chỉ ghi nhận)`);
  });
  await T('TLC_39', 'P3', async (D, x) => {
    await three(D, x); for (const q of ['%', '_']) { await D.keyword(q); const n = await D.visibleNames(); const all = (await D.names()).every((s) => s.includes(q));
      if (all) { x.note(`«${q}» có trong MỌI tên chủ đề (tiền tố QA-AUTOTEST TLC_39 chứa «_») → vế này BLOCKED(DATA): dữ liệu dựng sai, không chấm (đúng theo bước 3 của case)`); x.obs(`«${q}» → ${n.length}/3 (tên đều chứa ký tự này)`); } else x.chk(`«${q}» không ra toàn bộ chủ đề`, n.length < 3, `${n.length}/3`); }
  });

  // ───────────── Công tắc Tự động duyệt / người duyệt chủ đề ─────────────
  await T('TLC_73', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); x.chk('«Tự động duyệt» mặc định Bật', await D.swOn(i, 'tuDongDuyet'));
    const dis = await D.selDisabled(i, 'duyetCD'); x.chk('Ô «Người duyệt tài liệu của chủ đề» bị vô hiệu', dis); await x.shot('khoa');
  });
  await T('TLC_74', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'tuDongDuyet', false);
    x.chk('Công tắc Tắt', !(await D.swOn(i, 'tuDongDuyet'))); x.chk('Ô người duyệt chủ đề mở', !(await D.selDisabled(i, 'duyetCD')));
    const o = await D.options(D.selectOf(i, 'duyetCD'), 'Người duyệt'); x.chk('Lọc theo chữ gõ ra «QA-AUTOTEST Người duyệt TL»', o.some((s) => s.includes('QA-AUTOTEST Người duyệt TL')), o.slice(0, 4).join(' / ')); await D.closeDropdown();
  });
  await T('TLC_76', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'tuDongDuyet', false); const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t);
    x.chk('Mở lại «Tự động duyệt» vẫn Tắt', !(await D.swOn(0, 'tuDongDuyet'))); x.chk('Ô người duyệt chủ đề mở', !(await D.selDisabled(0, 'duyetCD')));
  });
  await T('TLC_56', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'tuDongDuyet', false);
    const r = await D.pick(D.selectOf(i, 'duyetCD'), 'QA-AUTOTEST Người duyệt TL'); x.chk('Chọn được nguoi_duyet_tl', r.ok, r.opts.slice(0, 3).join(' / '));
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t);
    x.chk('Mở lại: Tắt + còn thẻ người duyệt', !(await D.swOn(0, 'tuDongDuyet')) && (await D.chips(0, 'duyetCD')).some((c) => c.includes('Người duyệt TL')), (await D.chips(0, 'duyetCD')).join(' / '));
  });
  await T('TLC_60', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); const r = await D.pick(D.selectOf(i, 'chuanBi'), 'QA-AUTOTEST Thành viên'); x.chk('Chọn được thanh_vien', r.ok, r.opts.slice(0, 3).join(' / '));
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Mở lại còn thẻ thanh_vien', (await D.chips(0, 'chuanBi')).some((c) => c.includes('Thành viên')), (await D.chips(0, 'chuanBi')).join(' / '));
  });
  await T('TLC_63', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); for (const w of ['QA-AUTOTEST Thành viên', 'QA-AUTOTEST Hỗ trợ']) { const r = await D.pick(D.selectOf(i, 'chuanBi'), w); x.chk(`Chọn được ${w}`, r.ok); }
    x.chk('Ô có 2 thẻ', (await D.chips(i, 'chuanBi')).length === 2, (await D.chips(i, 'chuanBi')).join(' / '));
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Còn đủ 2 thẻ', (await D.chips(0, 'chuanBi')).length === 2);
  });
  await T('TLC_62', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); const r = await D.pick(D.selectOf(i, 'chuanBi'), 'Phòng Công nghệ thông tin'); x.chk('Chọn được đơn vị', r.ok, r.opts.slice(0, 3).join(' / '));
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Còn thẻ đơn vị', (await D.chips(0, 'chuanBi')).some((c) => c.includes('Phòng Công nghệ thông tin')), (await D.chips(0, 'chuanBi')).join(' / '));
  });
  await T('TLC_64', 'P3', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.pick(D.selectOf(i, 'chuanBi'), 'QA-AUTOTEST Thành viên');
    const o = await D.options(D.selectOf(i, 'chuanBi'), 'QA-AUTOTEST Thành viên'); x.chk('Không chọn trùng lần hai (không còn trong danh sách)', !o.some((s) => s.includes('QA-AUTOTEST Thành viên')), o.join(' / ')); await D.closeDropdown();
    const o2 = await D.options(D.selectOf(i, 'chuanBi'), 'khongcotenay'); x.obs(`gõ tên không có: ${o2.length} lựa chọn · trạng thái rỗng «${(await D.page.evaluate(() => (document.querySelector('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-empty')||{}).innerText||'')).replace(/\s+/g,' ')}»`); await D.closeDropdown();
  });
  await T('TLC_69', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); x.chk('«Đồng bộ từ phiên họp» mặc định Bật', await D.swOn(i, 'dongBo'));
    const c = await D.chips(i, 'truyCap'); x.chk('Ô truy cập tự có thành phần phiên (≥4 thẻ)', c.length >= 4, c.join(' / ')); x.obs(`thẻ truy cập: ${c.join(' / ')}`);
  });
  await T('TLC_70', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); const r = await D.pick(D.selectOf(i, 'truyCap'), 'QA-AUTOTEST Người được ủy quyền'); x.chk('Thêm tay nguoi_uy_quyen', r.ok, r.opts.slice(0, 3).join(' / '));
    const before = await D.chips(i, 'truyCap'); await D.setSw(i, 'dongBo', false); const after = await D.chips(i, 'truyCap');
    x.chk('Tắt đồng bộ: thành phần phiên bị gỡ, còn người được ủy quyền', after.length < before.length && after.some((c) => c.includes('ủy quyền')), `${before.length} → ${after.length}: ${after.join(' / ')}`);
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Mở lại còn người được ủy quyền', (await D.chips(0, 'truyCap')).some((c) => c.includes('ủy quyền')));
  });
  await T('TLC_98', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); const c0 = await D.chips(i, 'truyCap'); x.chk('Ban đầu đủ 4 thành phần', c0.length >= 4, c0.join(' / '));
    await D.setSw(i, 'dongBo', false); await D.setSw(i, 'dongBo', true); const c1 = await D.chips(i, 'truyCap'); x.chk('Bật lại → ô truy cập tự có lại đủ thành phần', c1.length >= 4, `${c1.length} thẻ`);
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t);
  });
}

async function main() {
  const browser = await L.chromium.launch({ headless: true }); BROWSER = browser;
  ADM = await L.login(browser, 'admin_A');
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  const MODS = (process.env.W4_MODS || 's1').split(',');
  if (MODS.includes('s1')) await cases();
  const hook = { T, OK, long, seedPub, cleanupOne, Form, L, rec, OUT, created, tpl: () => TPL, hasResult: (i) => results.some((r) => r.id === i), adm: () => ADM, browser: () => BROWSER, ids: () => IDS };
  if (MODS.includes('s2')) await require('./w4-s2')(hook);
  if (MODS.includes('s4')) await require('./w4-s4')(hook);
  if (MODS.includes('s5')) await require('./w4-s5')(hook);
  if (MODS.includes('s1') && fs.existsSync(path.join(__dirname, 'w4-s1-more.js'))) await require('./w4-s1-more')({ T, OK, long, seedPub, cleanupOne, Form, L, rec, OUT, adm: () => ADM, browser: () => BROWSER, ids: () => IDS });
  for (const m of created) await cleanupOne(m).catch(() => null);
  FP.finished = new Date().toISOString(); save();
  await browser.close();
  const c = {}; results.forEach((r) => (c[r.status] = (c[r.status] || 0) + 1)); console.log('TỔNG', JSON.stringify(c), OUT);
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { for (const m of created) await cleanupOne(m); } catch (_) {} save(); process.exit(1); });
