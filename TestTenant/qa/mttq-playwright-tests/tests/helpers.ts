import { Page, APIRequestContext, expect, test } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { ENV, CAPTCHA_MODE } from './env';
import { adminSel, formSel, homeSel, lookupSel, QT_XA_CHAIN, wfBtn, safeCount } from './selectors';

// ---------------------------------------------------------------------------
// Đường dẫn tạo phẩm
// ---------------------------------------------------------------------------
const RESULTS = path.resolve(__dirname, '..', '..', '..', 'results', 'mttq-caobang');
export const FIXTURES_FILE = path.join(RESULTS, 'fixtures.json');
export const CLEANUP_FILE = path.join(RESULTS, 'cleanup-queue.json');

function ensureResultsDir() {
  if (!fs.existsSync(RESULTS)) fs.mkdirSync(RESULTS, { recursive: true });
}

// ---------------------------------------------------------------------------
// FIXTURE (§0.3) — hợp đồng dữ liệu giữa seed và spec
// ---------------------------------------------------------------------------
export type FixtureRecord = {
  fixture: string;
  status: 'READY' | 'UNAVAILABLE';
  /** Lý do bắt buộc khi UNAVAILABLE — spec sẽ in nguyên văn lý do này lúc skip. */
  reason?: string;
  petitionId?: string;
  maHoSo?: string;
  maTraCuu?: string;
  stageReached?: string;
  contentMark?: string;
  internalNoteMark?: string;
  /** Chuỗi mốc trong "nội dung kết quả trả lời" — PUB-06.4 assert chuỗi này KHÔNG rò rỉ trước khi duyệt. */
  resultMark?: string;
};

export type FixtureFile = {
  createdAt: string;
  baseUrl: string;
  records: Record<string, FixtureRecord>;
};

export function loadFixtures(): FixtureFile | null {
  if (!fs.existsSync(FIXTURES_FILE)) return null;
  return JSON.parse(fs.readFileSync(FIXTURES_FILE, 'utf8')) as FixtureFile;
}

export function saveFixtures(f: FixtureFile) {
  ensureResultsDir();
  fs.writeFileSync(FIXTURES_FILE, JSON.stringify(f, null, 2), 'utf8');
}

/**
 * Lấy fixture cho case. Nếu chưa seed hoặc fixture UNAVAILABLE → skip KÈM LÝ DO CỤ THỂ.
 * Không bao giờ trả về dữ liệu bịa để case "chạy cho có".
 */
export function requireFixture(name: string): FixtureRecord {
  const f = loadFixtures();
  test.skip(!f, `Chưa seed fixture. Chạy: npm run seed (tạo ${FIXTURES_FILE})`);
  const rec = f!.records[name];
  test.skip(!rec, `Fixture ${name} không có trong ${FIXTURES_FILE} — chạy lại npm run seed`);
  test.skip(
    rec.status !== 'READY',
    `Fixture ${name} không dựng được: ${rec.reason ?? 'không rõ lý do'}`,
  );
  test.skip(
    f!.baseUrl !== ENV.BASE_URL,
    `Fixture seed cho ${f!.baseUrl} nhưng đang chạy trên ${ENV.BASE_URL} — seed lại`,
  );
  return rec;
}

// ---------------------------------------------------------------------------
// CLN-01 — hàng đợi dọn dẹp. GIỚI HẠN #2: dữ liệu test lọt cổng công khai thật là SỰ CỐ VẬN HÀNH.
// ---------------------------------------------------------------------------
export type CleanupEntry = {
  maHoSo?: string;
  maTraCuu?: string;
  petitionId?: string;
  contentMark?: string;
  createdBy: string;
  createdAt: string;
};

export function queueForCleanup(entry: Omit<CleanupEntry, 'createdAt'>) {
  ensureResultsDir();
  const list: CleanupEntry[] = fs.existsSync(CLEANUP_FILE)
    ? JSON.parse(fs.readFileSync(CLEANUP_FILE, 'utf8'))
    : [];
  list.push({ ...entry, createdAt: new Date().toISOString() });
  fs.writeFileSync(CLEANUP_FILE, JSON.stringify(list, null, 2), 'utf8');
}

/** Chặn mọi test tạo dữ liệu khi chưa bật cờ an toàn. */
export function requireCreateAllowed() {
  test.skip(
    !ENV.allowCreate,
    'Case này TẠO hồ sơ trên cổng công khai thật. Bật có chủ đích: MTTQ_ALLOW_CREATE=1 (xem README §An toàn).',
  );
}

export function requireFloodAllowed() {
  test.skip(
    !ENV.allowFlood,
    'Case này bắn nhiều request liên tiếp vào UAT thật. Bật có chủ đích: MTTQ_ALLOW_FLOOD=1.',
  );
}

// ---------------------------------------------------------------------------
// ĐĂNG NHẬP / THAO TÁC ADMIN
// ---------------------------------------------------------------------------
export async function loginAdmin(page: Page) {
  await page.goto(ENV.routes.adminLogin, { waitUntil: 'domcontentloaded' });
  await adminSel.loginEmail(page).fill(ENV.ADMIN.user);
  await adminSel.loginPassword(page).fill(ENV.ADMIN.pass);
  await adminSel.loginSubmit(page).click();
  await page.waitForURL((u) => u.href.includes('/admin/Home'), { timeout: 15_000 });
}

export type CreatedPetition = {
  petitionId: string;
  maHoSo: string | null;
  maTraCuu: string | null;
  contentMark: string;
  internalNoteMark: string;
  dedupeModalSeen: boolean;
};

/**
 * Tạo hồ sơ qua form nội bộ /admin/Petitions/CreateManual.
 * Dùng đường này thay form công khai vì form công khai có CAPTCHA ảnh (BATCH-20260806).
 */
export async function createManualPetition(
  page: Page,
  opts: { contentMark: string; senderName?: string; internalNoteMark?: string; anonymous?: boolean },
): Promise<CreatedPetition> {
  const internalNoteMark = opts.internalNoteMark ?? `${ENV.MARK}-INTERNAL-NOTE-${Date.now()}`;
  await page.goto(ENV.routes.createManual, { waitUntil: 'domcontentloaded' });

  let anonymousApplied = false;
  if (opts.anonymous) {
    const cb = adminSel.cmAnonymous(page);
    if ((await safeCount(cb)) > 0 && (await cb.isVisible().catch(() => false))) {
      await cb.check();
      anonymousApplied = true;
    }
  }
  if (!opts.anonymous || !anonymousApplied) {
    await adminSel.cmSenderName(page).fill(`${ENV.MARK} Nguyen Van A`);
  }

  await adminSel.cmContent(page).fill(
    `${opts.contentMark} — hồ sơ kiểm thử tự động, KHÔNG phải kiến nghị thật của người dân.`,
  );
  await adminSel.cmInternalNote(page).fill(internalNoteMark);
  await adminSel.cmSave(page).click();

  // INT-06: modal cảnh báo nghi trùng có thể chen vào (CONFIRMED script 01).
  let dedupeModalSeen = false;
  const confirmBtn = adminSel.cmDedupeConfirm(page);
  try {
    await confirmBtn.waitFor({ state: 'visible', timeout: 2500 });
    dedupeModalSeen = true;
    await confirmBtn.click();
  } catch {
    /* không có modal — luồng bình thường */
  }

  await page.waitForURL((u) => /\/admin\/Petitions\/(Detail|Workspace)\//.test(u.href), { timeout: 15_000 });
  const idMatch = page.url().match(/\/(Detail|Workspace)\/([0-9a-fA-F-]+)/);
  const petitionId = idMatch ? idMatch[2] : '';
  if (!petitionId) throw new Error(`Không lấy được petitionId từ URL sau khi tạo: ${page.url()}`);

  const body = await page.locator('body').innerText();
  const created: CreatedPetition = {
    petitionId,
    maHoSo: body.match(ENV.regex.maHoSo)?.[0] ?? null,
    maTraCuu: body.match(ENV.regex.maTraCuuLoose)?.[0] ?? null,
    contentMark: opts.contentMark,
    internalNoteMark,
    dedupeModalSeen,
  };

  queueForCleanup({
    maHoSo: created.maHoSo ?? undefined,
    maTraCuu: created.maTraCuu ?? undefined,
    petitionId,
    contentMark: opts.contentMark,
    createdBy: 'createManualPetition',
  });

  return created;
}

export async function openWorkspace(page: Page, petitionId: string) {
  await page.goto(ENV.routes.workspaceProcess(petitionId), { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600); // SPA re-render, không có navigation mới (CONFIRMED script 01)
}

/**
 * Bấm 1 nút chuyển bước theo danh sách nhãn ứng viên. Trả về nhãn đã dùng, hoặc null nếu không nút nào
 * hiện diện — caller quyết định coi đó là lỗi hay là nhánh hợp lệ.
 */
export async function clickStageButton(page: Page, labels: RegExp[]): Promise<string | null> {
  for (const label of labels) {
    const btn = page.getByRole('button', { name: label });
    const n = await safeCount(btn);
    if (n === 0) continue;
    const target = n === 1 ? btn : btn.first(); // tránh strict-mode (lỗi đã gặp ở script 05)
    if (!(await target.isVisible().catch(() => false))) continue;
    await target.click();
    await page.waitForTimeout(1200);
    return label.source;
  }
  return null;
}

/** Đẩy hồ sơ đi theo nhánh chính QT_XA tới đúng `steps` bước. Ném lỗi nếu tắc giữa chừng. */
export async function advanceQtXa(page: Page, petitionId: string, steps: number): Promise<string> {
  let reached = 'B1';
  for (let i = 0; i < steps && i < QT_XA_CHAIN.length; i++) {
    const step = QT_XA_CHAIN[i];
    await openWorkspace(page, petitionId);
    const used = await clickStageButton(page, step.labels);
    if (!used) {
      throw new Error(
        `Tắc ở bước ${step.stage}: không thấy nút ${step.labels.map((r) => r.source).join(' | ')} ` +
          `trên Workspace ${petitionId}. Quy trình QT_XA có thể đã đổi — dò lại /admin/WorkflowConfig.`,
      );
    }
    reached = step.stage;
  }
  return reached;
}

// ---------------------------------------------------------------------------
// TRANG CÔNG KHAI
// ---------------------------------------------------------------------------
export async function gotoHome(page: Page) {
  await page.goto(ENV.routes.home, { waitUntil: 'domcontentloaded' });
}

/** Tìm trên trang chủ theo từ khoá, trả về số dòng kết quả + text toàn bảng. */
export async function searchHome(page: Page, keyword: string): Promise<{ rowCount: number; tableText: string }> {
  await gotoHome(page);
  const box = homeSel.searchBox(page);
  await expect(box, 'không tìm thấy ô tìm kiếm trên trang chủ — cần dò lại UI (D-xx)').toBeVisible();
  await box.fill(keyword);
  await box.press('Enter');
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(800);
  return readHomeTable(page);
}

export async function readHomeTable(page: Page): Promise<{ rowCount: number; tableText: string }> {
  const table = homeSel.table(page);
  if ((await safeCount(table)) === 0) return { rowCount: 0, tableText: '' };
  const rows = homeSel.rows(page);
  return { rowCount: await rows.count(), tableText: (await table.innerText()).trim() };
}

export async function lookupByCode(page: Page, code: string): Promise<string> {
  await page.goto(`${ENV.routes.lookup}?code=${encodeURIComponent(code)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  let text = await page.locator('body').innerText();

  // Nếu tham số ?code= không tự tra (chưa xác nhận), điền tay vào form.
  if (!text.includes(code)) {
    await page.goto(ENV.routes.lookup, { waitUntil: 'domcontentloaded' });
    await lookupSel.codeInput(page).fill(code);
    const btn = lookupSel.submit(page);
    if ((await safeCount(btn)) > 0) await btn.click();
    else await lookupSel.codeInput(page).press('Enter');
    await page.waitForTimeout(1500);
    text = await page.locator('body').innerText();
  }
  return text;
}

/** Kiểm tra HTML thô + toàn bộ payload JSON đã tải, phục vụ các case "không rò rỉ ở lớp payload". */
export function collectResponses(page: Page) {
  const bodies: string[] = [];
  const handler = async (res: import('@playwright/test').Response) => {
    const ct = res.headers()['content-type'] ?? '';
    if (!/json|text/.test(ct)) return;
    try {
      bodies.push(await res.text());
    } catch {
      /* response đã bị huỷ, bỏ qua */
    }
  };
  page.on('response', handler);
  return {
    stop: () => page.off('response', handler),
    all: () => bodies.join('\n'),
  };
}

/** Trả về danh sách token nội bộ bị rò rỉ trong `haystack` (rỗng = sạch). */
export function findInternalLeaks(haystack: string): string[] {
  return ENV.internalStageTokens.filter((re) => re.test(haystack)).map((re) => re.source);
}

// ---------------------------------------------------------------------------
// CAPTCHA (PUB-03) — MANUAL-ONLY theo case list
// ---------------------------------------------------------------------------
/**
 * CAPTCHA là ảnh do backend sinh, đổi mỗi lần tải → không giải được bằng máy.
 * 3 chế độ, KHÔNG có chế độ nào "đoán bừa rồi coi như pass":
 *   - MTTQ_CAPTCHA_CODE=<mã>      : dùng đúng 1 mã đã đọc sẵn (hữu ích khi chạy 1 case)
 *   - MTTQ_CAPTCHA_MODE=interactive: lưu ảnh CAPTCHA ra file, chờ người chạy gõ mã vào stdin
 *   - mặc định                     : test.skip kèm lý do MANUAL-ONLY
 */
export async function solveCaptcha(page: Page, caseId: string): Promise<string> {
  const preset = process.env.MTTQ_CAPTCHA_CODE;
  if (preset) return preset;

  test.skip(
    CAPTCHA_MODE !== 'interactive',
    `MANUAL-ONLY: ${caseId} cần gửi form công khai qua CAPTCHA ảnh. ` +
      `Chạy lại với MTTQ_CAPTCHA_MODE=interactive (workers=1, headed) hoặc MTTQ_CAPTCHA_CODE=<mã>.`,
  );

  ensureResultsDir();
  const shotDir = path.join(RESULTS, 'captcha');
  if (!fs.existsSync(shotDir)) fs.mkdirSync(shotDir, { recursive: true });
  const shot = path.join(shotDir, `${caseId}-${Date.now()}.png`);

  const img = formSel.captchaImage(page);
  if ((await safeCount(img)) > 0) await img.screenshot({ path: shot }).catch(() => {});
  else await page.screenshot({ path: shot, fullPage: true });

  // eslint-disable-next-line no-console
  console.log(`\n[CAPTCHA] ${caseId} — mở ảnh và nhập mã: ${shot}`);
  return await readLineFromStdin('Mã xác minh: ');
}

function readLineFromStdin(prompt: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(prompt, (a) => { rl.close(); resolve(a.trim()); }));
}

// ---------------------------------------------------------------------------
// FORM CÔNG KHAI — gửi 1 hồ sơ đầy đủ
// ---------------------------------------------------------------------------
export type PublicSubmitOpts = {
  caseId: string;
  content: string;
  deXuat?: string;
  hoTen?: string;
  soDienThoai?: string;
  email?: string;
  anonymous?: boolean;
  files?: string[];
  captcha?: string | 'wrong' | 'skip';
  capGiaiQuyet?: string;
};

export async function gotoPublicForm(page: Page) {
  await page.goto(ENV.routes.submit, { waitUntil: 'domcontentloaded' });
  await expect(formSel.noiDung(page), 'không thấy field Nội dung trên /gui-phan-anh').toBeVisible();
}

/** Điền form công khai nhưng CHƯA bấm Gửi — dùng cho case chỉ kiểm validate phía client. */
export async function fillPublicForm(page: Page, o: PublicSubmitOpts) {
  if (o.anonymous) {
    const cb = formSel.anonymousCheckbox(page);
    if ((await safeCount(cb)) > 0) await cb.check();
  }
  if (o.capGiaiQuyet !== undefined) await selectIfPresent(formSel.capGiaiQuyet(page), o.capGiaiQuyet);
  await selectFirstRealOption(formSel.linhVuc(page));
  if (o.content !== undefined) await formSel.noiDung(page).fill(o.content);
  if (o.deXuat !== undefined) await fillIfPresent(formSel.deXuat(page), o.deXuat);
  if (o.hoTen !== undefined) await fillIfPresent(formSel.hoTen(page), o.hoTen);
  if (o.soDienThoai !== undefined) await fillIfPresent(formSel.soDienThoai(page), o.soDienThoai);
  if (o.email !== undefined) await fillIfPresent(formSel.email(page), o.email);
  if (o.files?.length) await formSel.fileInput(page).setInputFiles(o.files);
}

async function fillIfPresent(loc: ReturnType<typeof formSel.hoTen>, value: string) {
  if ((await safeCount(loc)) > 0 && (await loc.isVisible().catch(() => false))) await loc.fill(value);
}

async function selectIfPresent(loc: ReturnType<typeof formSel.capGiaiQuyet>, value: string) {
  if ((await safeCount(loc)) === 0) return;
  await loc.selectOption({ label: value }).catch(async () => {
    await loc.selectOption(value).catch(() => {});
  });
}

/** Chọn option đầu tiên KHÁC placeholder ("-- Chọn --", "") của 1 dropdown. */
async function selectFirstRealOption(loc: ReturnType<typeof formSel.linhVuc>) {
  if ((await safeCount(loc)) === 0) return;
  const values = await loc.locator('option').evaluateAll((els) =>
    (els as HTMLOptionElement[])
      .filter((o) => o.value && !/^--|^\s*$|chọn/i.test(o.textContent ?? ''))
      .map((o) => o.value),
  ).catch(() => [] as string[]);
  if (values.length) await loc.selectOption(values[0]).catch(() => {});
}

export type PublicSubmitResult = {
  submitted: boolean;
  maTraCuu: string | null;
  pageText: string;
  httpStatuses: number[];
};

/** Gửi form công khai đầy đủ (giải CAPTCHA theo chế độ đã cấu hình) và bóc mã tra cứu trả về. */
export async function submitPublicForm(page: Page, o: PublicSubmitOpts): Promise<PublicSubmitResult> {
  const statuses: number[] = [];
  page.on('response', (r) => {
    if (r.request().method() === 'POST') statuses.push(r.status());
  });

  await gotoPublicForm(page);
  await fillPublicForm(page, o);

  const captcha =
    o.captcha === 'wrong' ? 'ZZZZZZ' : o.captcha === 'skip' ? '' : o.captcha ?? (await solveCaptcha(page, o.caseId));
  if (captcha !== '') await formSel.captchaInput(page).fill(captcha);

  await formSel.submit(page).click();
  await page.waitForTimeout(2500);

  const pageText = await page.locator('body').innerText();
  const maTraCuu = pageText.match(ENV.regex.maTraCuuLoose)?.[0] ?? null;

  if (maTraCuu) {
    queueForCleanup({ maTraCuu, contentMark: o.content.slice(0, 80), createdBy: o.caseId });
  }

  return { submitted: !!maTraCuu, maTraCuu, pageText, httpStatuses: statuses };
}

// ---------------------------------------------------------------------------
// GỬI REQUEST THÔ (TOOL-DEVTOOLS) — bỏ qua validate phía client
// ---------------------------------------------------------------------------
export type FormPayload = {
  action: string;
  method: string;
  /** Mọi field của form, KỂ CẢ hidden (anti-forgery token) — giữ nguyên để request hợp lệ. */
  fields: Record<string, string>;
  fileFieldName: string | null;
};

/**
 * Đọc toàn bộ payload mà form công khai SẼ gửi, để test có thể sửa/bỏ field rồi POST thẳng lên server.
 * Đây là bản thay thế thao tác "DevTools > Copy as fetch" trong case list.
 */
export async function readFormPayload(page: Page): Promise<FormPayload> {
  const data = await page.evaluate(() => {
    const form = document.querySelector('form');
    if (!form) return null;
    const fields: Record<string, string> = {};
    let fileFieldName: string | null = null;
    for (const el of Array.from(form.elements) as HTMLInputElement[]) {
      if (!el.name) continue;
      if (el.type === 'file') { fileFieldName = el.name; continue; }
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) continue;
      if (el.type === 'submit' || el.type === 'button') continue;
      fields[el.name] = el.value ?? '';
    }
    return {
      action: form.getAttribute('action') || window.location.pathname,
      method: (form.getAttribute('method') || 'POST').toUpperCase(),
      fields,
      fileFieldName,
    };
  });
  if (!data) throw new Error(`Không tìm thấy <form> trên ${page.url()} — không dựng được request thô.`);
  return data;
}

export type RawSubmitResult = { status: number; body: string; ok: boolean };

/** POST thẳng lên endpoint của form, dùng cookie/session của page hiện tại. */
export async function rawSubmit(
  page: Page,
  payload: FormPayload,
  opts: {
    override?: Record<string, string | null>;
    file?: { fieldName?: string; name: string; mimeType: string; buffer: Buffer };
  } = {},
): Promise<RawSubmitResult> {
  const fields: Record<string, string> = { ...payload.fields };
  for (const [k, v] of Object.entries(opts.override ?? {})) {
    if (v === null) delete fields[k];
    else fields[k] = v;
  }

  const url = new URL(payload.action, page.url()).toString();
  let res;
  if (opts.file) {
    const multipart: Record<string, string | { name: string; mimeType: string; buffer: Buffer }> = { ...fields };
    multipart[opts.file.fieldName ?? payload.fileFieldName ?? 'file'] = {
      name: opts.file.name,
      mimeType: opts.file.mimeType,
      buffer: opts.file.buffer,
    };
    res = await page.request.post(url, { multipart, maxRedirects: 0, failOnStatusCode: false });
  } else {
    res = await page.request.post(url, { form: fields, maxRedirects: 0, failOnStatusCode: false });
  }
  const body = await res.text().catch(() => '');
  return { status: res.status(), body, ok: res.ok() };
}

/** Đếm tổng số hồ sơ ở phía nội bộ — dùng để khẳng định "không tạo hồ sơ nào". */
export async function adminTotalPetitions(page: Page): Promise<number | null> {
  await page.goto(ENV.routes.adminHome, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText();
  const m = body.match(/(?:tổng số|tổng cộng|tìm thấy)\s*([\d.,]+)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/[.,]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** Tìm 1 hồ sơ ở phía admin theo chuỗi mốc; trả về text dòng đầu khớp hoặc null. */
export async function adminFindByMark(page: Page, markStr: string): Promise<string | null> {
  await page.goto(`${ENV.routes.adminHome}?search=${encodeURIComponent(markStr)}`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText();
  return body.includes(markStr) ? body : null;
}

export { wfBtn, safeCount };
