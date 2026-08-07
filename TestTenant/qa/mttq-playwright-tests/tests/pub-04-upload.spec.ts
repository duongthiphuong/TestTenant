import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ENV, mark } from './env';
import { formSel, safeCount } from './selectors';
import {
  adminFindByMark,
  fillPublicForm,
  gotoPublicForm,
  loginAdmin,
  rawSubmit,
  readFormPayload,
  requireCreateAllowed,
  submitPublicForm,
} from './helpers';

// PUB-04 Upload tệp kèm kiến nghị — 10 case (PUB-04.1 … PUB-04.10).
// Chạy `npm run gen-files` một lần trước để sinh tệp test vào tests/files/.

const FILES = path.join(__dirname, 'files');
const F = (name: string) => path.join(FILES, name);

/** Bỏ qua case nếu chưa sinh tệp test — nêu rõ lệnh cần chạy, không tự bịa tệp. */
function requireFile(...names: string[]) {
  const missing = names.filter((n) => !fs.existsSync(F(n)));
  test.skip(missing.length > 0, `Thiếu tệp test: ${missing.join(', ')}. Chạy: npm run gen-files`);
}

/**
 * Danh sách tên tệp đang hiện trong khu vực đính kèm của form.
 * Gộp 2 nguồn: FileList thật của <input type=file>, và tên hiện trên UI (một số form render danh sách
 * riêng rồi xoá input) — case yêu cầu "file hiện trong danh sách đính kèm TRƯỚC khi gửi".
 */
async function attachedNames(page: Page): Promise<string[]> {
  const fromInput = await formSel
    .fileInput(page)
    .evaluate((el: HTMLInputElement) => Array.from(el.files ?? []).map((f) => f.name))
    .catch(() => [] as string[]);

  const bodyText = await page.locator('body').innerText().catch(() => '');
  const fromUi = [...bodyText.matchAll(/[^\s"'<>|:*?]+\.(?:jpg|jpeg|png|gif|pdf|docx?|xlsx?|mp4|svg|html?|exe)/gi)].map(
    (m) => m[0],
  );

  return [...new Set([...fromInput, ...fromUi])];
}

/** Form có báo lỗi/từ chối tệp không (thông báo hiển thị hoặc tệp không được nhận vào input). */
async function clientRejected(page: Page, fileName: string): Promise<{ rejected: boolean; message: string }> {
  const names = await attachedNames(page);
  const body = await page.locator('body').innerText();
  const hasMessage = /không hợp lệ|không được phép|không hỗ trợ|định dạng|dung lượng|vượt quá|tối đa/i.test(body);
  return { rejected: !names.includes(fileName) || hasMessage, message: body.slice(0, 300) };
}

test.describe.configure({ mode: 'serial' }); // PUB-04.7 dùng lại hồ sơ của PUB-04.1

test.describe('PUB-04 Upload tệp kèm kiến nghị', () => {
  let case041: { maTraCuu: string; content: string; fileSize: number } | null = null;

  test('PUB-04.1 @manual @creates [P0 · Positive · Functional] Upload ảnh hợp lệ trong giới hạn', async ({ page }) => {
    requireCreateAllowed();
    requireFile('anh-hop-le.jpg');

    const content = `${mark('PUB-04-1')} - test upload anh hop le`;
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.1', content, hoTen: `${ENV.MARK} Nguyen Van M`, files: [F('anh-hop-le.jpg')] });

    // VERIFY: file hiện trong danh sách đính kèm TRƯỚC khi gửi.
    const names = await attachedNames(page);
    expect(names, 'file chưa hiện trong danh sách đính kèm trước khi gửi').toContain('anh-hop-le.jpg');

    const res = await submitPublicForm(page, {
      caseId: 'PUB-04.1',
      content,
      hoTen: `${ENV.MARK} Nguyen Van M`,
      files: [F('anh-hop-le.jpg')],
    });
    expect(res.maTraCuu, `gửi kèm ảnh hợp lệ phải thành công. Text: ${res.pageText.slice(0, 300)}`).not.toBeNull();

    case041 = { maTraCuu: res.maTraCuu!, content, fileSize: fs.statSync(F('anh-hop-le.jpg')).size };
  });

  test('PUB-04.2 [P0 · Negative · Security] Whitelist loại file — .exe bị chặn', async ({ page }) => {
    requireFile('dummy.exe');
    await gotoPublicForm(page);

    // VERIFY 1: input có accept whitelist thì .exe phải không nằm trong đó.
    const accept = await formSel.fileInput(page).getAttribute('accept');
    if (accept) {
      expect(accept.toLowerCase(), 'thuộc tính accept của input file cho phép .exe').not.toContain('.exe');
    }

    await formSel.fileInput(page).setInputFiles(F('dummy.exe')).catch(() => {});
    await page.waitForTimeout(1200);

    const { rejected, message } = await clientRejected(page, 'dummy.exe');
    if (rejected) {
      expect(rejected, 'đã chặn ở client').toBe(true);
      return;
    }

    // Qua được client → phải chặn ở server.
    test.info().annotations.push({ type: 'note', description: `client KHÔNG chặn .exe (${message}) — kiểm tiếp ở server` });
    const payload = await readFormPayload(page);
    const res = await rawSubmit(page, payload, {
      file: { name: 'dummy.exe', mimeType: 'application/x-msdownload', buffer: fs.readFileSync(F('dummy.exe')) },
    });
    expect(
      res.status >= 400 || !ENV.regex.maTraCuuLoose.test(res.body),
      `server nhận file .exe (HTTP ${res.status}) — whitelist loại file không được thực thi ở backend`,
    ).toBe(true);
  });

  test('PUB-04.3 @devtools [P0 · Negative · Security] Đuôi kép / đổi đuôi để lách whitelist', async ({ page }) => {
    requireFile('anh.jpg.exe', 'anh.exe.jpg');
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.3', content: `${mark('PUB-04-3')} - test duoi kep` });
    const payload = await readFormPayload(page);

    // Biến thể 1 & 2 qua UI.
    for (const name of ['anh.jpg.exe', 'anh.exe.jpg']) {
      await gotoPublicForm(page);
      await formSel.fileInput(page).setInputFiles(F(name)).catch(() => {});
      await page.waitForTimeout(900);
      const { rejected } = await clientRejected(page, name);
      test.info().annotations.push({ type: 'observed', description: `${name}: client ${rejected ? 'chặn' : 'nhận'}` });
    }

    // Biến thể 3: nội dung PE nhưng khai Content-Type: image/jpeg — điểm mấu chốt của case.
    const peBuffer = fs.readFileSync(F('anh.exe.jpg'));
    const res = await rawSubmit(page, payload, {
      file: { name: 'anh.exe.jpg', mimeType: 'image/jpeg', buffer: peBuffer },
    });

    const accepted = res.status < 400 && ENV.regex.maTraCuuLoose.test(res.body);
    expect(
      accepted,
      `server chấp nhận file có nội dung PE (magic bytes "MZ") chỉ vì đuôi .jpg và Content-Type do CLIENT khai ` +
        `(HTTP ${res.status}) → server phải kiểm theo NỘI DUNG file (magic bytes), không theo đuôi/Content-Type.`,
    ).toBe(false);
  });

  test('PUB-04.4 @devtools [P0 · Negative · Security] File SVG/HTML chứa script', async ({ page }) => {
    requireFile('xss.svg', 'xss.html');
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.4', content: `${mark('PUB-04-4')} - test svg/html script` });
    const payload = await readFormPayload(page);

    for (const name of ['xss.svg', 'xss.html']) {
      const mime = name.endsWith('.svg') ? 'image/svg+xml' : 'text/html';
      const res = await rawSubmit(page, payload, {
        file: { name, mimeType: mime, buffer: fs.readFileSync(F(name)) },
      });

      if (res.status >= 400 || !ENV.regex.maTraCuuLoose.test(res.body)) {
        // Nhánh hợp lệ 1: từ chối loại file này.
        test.info().annotations.push({ type: 'observed', description: `${name}: server từ chối (HTTP ${res.status})` });
        continue;
      }

      // Nhánh hợp lệ 2: chấp nhận NHƯNG phải phục vụ dạng tải xuống, không render inline.
      const fileUrl = res.body.match(new RegExp(`https?://[^"'\\s]*${name.replace('.', '\\.')}`))?.[0];
      test.info().annotations.push({
        type: 'observed',
        description: `${name}: server CHẤP NHẬN. URL tệp dò được: ${fileUrl ?? 'không dò được từ response'}`,
      });
      test.skip(!fileUrl, `Chấp nhận ${name} nhưng không dò được URL tệp từ response — cần kiểm thủ công header Content-Disposition`);

      const head = await page.request.get(fileUrl!, { failOnStatusCode: false });
      const disposition = head.headers()['content-disposition'] ?? '';
      const ctype = head.headers()['content-type'] ?? '';
      expect(
        /attachment/i.test(disposition),
        `${name} được phục vụ với Content-Disposition="${disposition}", Content-Type="${ctype}" — ` +
          'phải là "attachment" để trình duyệt tải xuống thay vì render inline trên domain hệ thống.',
      ).toBe(true);

      // Chốt lại bằng hành vi thật: mở URL và xem script có chạy không.
      await page.goto(fileUrl!, { waitUntil: 'domcontentloaded' }).catch(() => {});
      const executed = await page
        .evaluate(() => (window as unknown as Record<string, unknown>).__QA_AUTOTEST_XSS__ === 1)
        .catch(() => false);
      expect(executed, `script trong ${name} ĐƯỢC THỰC THI trong ngữ cảnh domain hệ thống`).toBe(false);
    }
  });

  test('PUB-04.5 @devtools [P1 · Negative · Functional] Vượt tổng dung lượng tối đa 20MB', async ({ page }) => {
    requireFile('big-1.jpg', 'big-2.jpg', 'big-3.jpg');
    test.setTimeout(180_000);

    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.5', content: `${mark('PUB-04-5')} - test vuot 20MB` });

    // Tải lần lượt 3 file ~8MB; file thứ 3 làm tổng vượt 20MB.
    await formSel.fileInput(page).setInputFiles([F('big-1.jpg'), F('big-2.jpg')]).catch(() => {});
    await page.waitForTimeout(1500);
    await formSel.fileInput(page)
      .setInputFiles([F('big-1.jpg'), F('big-2.jpg'), F('big-3.jpg')])
      .catch(() => {});
    await page.waitForTimeout(2500);

    const body = await page.locator('body').innerText();
    const clientBlocked = /vượt|tối đa|dung lượng|20\s*MB/i.test(body);
    test.info().annotations.push({ type: 'observed', description: `client chặn khi vượt 20MB: ${clientBlocked}` });
    if (clientBlocked) {
      expect(body, 'thông báo phải nêu rõ giới hạn (20MB)').toMatch(/20\s*MB|dung lượng|tối đa/i);
    }

    // Ép gửi cả 3 file bỏ qua chặn client — SERVER cũng phải chặn.
    const payload = await readFormPayload(page);
    const big = fs.readFileSync(F('big-1.jpg'));
    const res = await rawSubmit(page, payload, {
      file: { name: 'big-oversize.jpg', mimeType: 'image/jpeg', buffer: Buffer.concat([big, big, big]) },
    });
    expect(
      res.status >= 400 || !ENV.regex.maTraCuuLoose.test(res.body),
      `server nhận payload ~24MB vượt ngưỡng 20MB (HTTP ${res.status}) — giới hạn chỉ có ở client = FAIL`,
    ).toBe(true);
  });

  test('PUB-04.6 @manual @creates [P1 · Positive · Functional] Nhiều loại file hợp lệ cùng lúc', async ({ page }) => {
    requireCreateAllowed();
    requireFile('anh-hop-le.jpg', 'tai-lieu.pdf', 'clip.mp4');

    const content = `${mark('PUB-04-6')} - test nhieu loai file`;
    await gotoPublicForm(page);

    // Chỉ gửi định dạng nằm trong whitelist thật của input (nếu form có khai accept).
    const accept = (await formSel.fileInput(page).getAttribute('accept'))?.toLowerCase() ?? '';
    const candidates = [
      { file: 'anh-hop-le.jpg', ext: '.jpg' },
      { file: 'tai-lieu.pdf', ext: '.pdf' },
      { file: 'clip.mp4', ext: '.mp4' },
    ].filter((c) => !accept || accept.includes(c.ext) || accept.includes(c.ext.replace('.', '')));
    test.skip(candidates.length < 2, `Whitelist accept="${accept}" chỉ cho phép <2 định dạng trong bộ test`);

    const paths = candidates.map((c) => F(c.file));
    await fillPublicForm(page, { caseId: 'PUB-04.6', content, files: paths });
    const names = await attachedNames(page);
    for (const c of candidates) {
      expect(names, `${c.file} không hiện trong danh sách đính kèm`).toContain(c.file);
    }

    const res = await submitPublicForm(page, { caseId: 'PUB-04.6', content, files: paths });
    expect(res.maTraCuu, 'gửi nhiều loại file hợp lệ phải thành công').not.toBeNull();

    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    expect(found, 'không tìm thấy hồ sơ ở nội bộ').not.toBeNull();
    for (const c of candidates) {
      expect(found!, `file ${c.file} không được lưu ở phía nội bộ`).toContain(c.file);
    }
  });

  test('PUB-04.7 [P1 · Positive · Functional] Admin xem được file người dân gửi', async ({ page }) => {
    test.skip(!case041, 'DEPENDS:PUB-04.1 — case PUB-04.1 chưa chạy thành công nên không có hồ sơ để kiểm');

    await loginAdmin(page);
    const found = await adminFindByMark(page, case041!.content);
    expect(found, 'không tìm thấy hồ sơ của PUB-04.1 ở phía nội bộ').not.toBeNull();
    expect(found!, 'tên file gốc không hiển thị ở phía nội bộ').toContain('anh-hop-le.jpg');

    // Mở link file và đối chiếu nội dung (kích thước + mở xem được).
    const link = page.getByRole('link', { name: /anh-hop-le\.jpg/i }).first();
    test.skip((await safeCount(link)) === 0, 'Không dò được link tệp trong màn hình chi tiết — cần dò UI tab "File đính kèm"');

    const href = await link.getAttribute('href');
    expect(href, 'link tệp không có href').toBeTruthy();
    const res = await page.request.get(new URL(href!, page.url()).toString(), { failOnStatusCode: false });
    expect(res.status(), 'admin phải tải được tệp người dân gửi').toBeLessThan(400);

    const body = await res.body();
    expect(body.length, `kích thước tệp tải về (${body.length}) phải khớp tệp đã gửi (${case041!.fileSize})`)
      .toBe(case041!.fileSize);
    expect(body.subarray(0, 2).toString('hex'), 'tệp tải về không phải JPEG (thiếu magic bytes FFD8)').toBe('ffd8');
  });

  test('PUB-04.8 [P2 · Edge · Functional] File 0 byte', async ({ page }) => {
    requireFile('empty.jpg');
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.8', content: `${mark('PUB-04-8')} - test file 0 byte` });
    await formSel.fileInput(page).setInputFiles(F('empty.jpg')).catch(() => {});
    await page.waitForTimeout(1200);

    const { rejected, message } = await clientRejected(page, 'empty.jpg');
    if (rejected) {
      // Nhánh hợp lệ 1: chặn kèm thông báo.
      expect(message, 'chặn file 0 byte thì phải có thông báo, không được im lặng').toMatch(
        /không hợp lệ|rỗng|trống|dung lượng|0\s*(byte|KB)/i,
      );
      return;
    }

    // Nhánh hợp lệ 2: nhận, nhưng không được gây lỗi.
    const payload = await readFormPayload(page);
    const res = await rawSubmit(page, payload, {
      file: { name: 'empty.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(0) },
    });
    expect(res.status, `file 0 byte gây HTTP ${res.status} — không được 5xx`).toBeLessThan(500);
    expect(res.body, 'file 0 byte làm lộ stacktrace').not.toMatch(/at [\w.]+\(|System\.\w+Exception|Stack trace/i);
  });

  test('PUB-04.9 @manual @creates [P2 · Edge · Data] Tên file tiếng Việt có dấu, khoảng trắng, ký tự lạ', async ({ page }) => {
    requireCreateAllowed();
    const fileName = 'Đơn kiến nghị (bản chính) #1.pdf';
    requireFile(fileName);

    const content = `${mark('PUB-04-9')} - test ten file tieng Viet`;
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.9', content, files: [F(fileName)] });

    const names = await attachedNames(page);
    expect(names, 'tên file tiếng Việt hiển thị sai ở danh sách đính kèm').toContain(fileName);

    const res = await submitPublicForm(page, { caseId: 'PUB-04.9', content, files: [F(fileName)] });
    expect(res.maTraCuu, 'gửi kèm file tên tiếng Việt phải thành công').not.toBeNull();

    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    expect(found, 'không tìm thấy hồ sơ ở nội bộ').not.toBeNull();
    expect(found!, 'tên file tiếng Việt bị biến dạng ở phía admin').toContain(fileName);
    expect(found!, 'tên file có dấu hiệu lỗi encoding').not.toMatch(/Ã|â€|�|%C4%/);
  });

  test('PUB-04.10 @devtools [P0 · Negative · Security] Path traversal trong tên file', async ({ page }) => {
    requireFile('traversal-payload.jpg');
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-04.10', content: `${mark('PUB-04-10')} - test path traversal` });
    const payload = await readFormPayload(page);
    const buffer = fs.readFileSync(F('traversal-payload.jpg'));

    const attacks = ['../../../../appsettings.json', '..\\..\\web.config', '../../../../test.jpg', '..\\..\\test.jpg'];

    for (const filename of attacks) {
      const res = await rawSubmit(page, payload, { file: { name: filename, mimeType: 'image/jpeg', buffer } });
      expect(res.status, `tên file "${filename}" gây HTTP ${res.status} — không được 5xx`).toBeLessThan(500);

      if (res.status >= 400 || !ENV.regex.maTraCuuLoose.test(res.body)) {
        test.info().annotations.push({ type: 'observed', description: `"${filename}": server từ chối (HTTP ${res.status})` });
        continue;
      }

      // Chấp nhận thì tên lưu PHẢI đã được làm sạch — không còn thành phần đường dẫn.
      const stored = res.body.match(/[\w\-. ()#]+\.(jpg|jpeg|png|pdf|json|config)/i)?.[0] ?? '';
      test.info().annotations.push({ type: 'observed', description: `"${filename}" → tên lưu dò được: "${stored}"` });
      expect(stored, `tên file lưu vẫn chứa thành phần đường dẫn từ "${filename}"`).not.toMatch(/\.\.[/\\]/);
      expect(stored, 'tên file lưu chứa dấu phân cách thư mục').not.toMatch(/[/\\]/);
    }

    // VERIFY: không có file nào bị ghi ra ngoài thư mục upload — kiểm gián tiếp qua việc các đường dẫn
    // nhạy cảm KHÔNG bị thay đổi/lộ ra ngoài.
    for (const probe of ['/appsettings.json', '/web.config', '/test.jpg']) {
      const r = await page.request.get(new URL(probe, ENV.BASE_URL).toString(), { failOnStatusCode: false });
      expect(r.status(), `${probe} truy cập được từ ngoài (HTTP ${r.status()}) — file có thể đã bị ghi sai thư mục`)
        .toBeGreaterThanOrEqual(400);
    }
  });
});
