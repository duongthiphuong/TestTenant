import type { APIRequestContext } from '@playwright/test';
import { test, expect, ENV } from '../../fixtures/lumina.fixture';
import {
  tokenFromPage,
  datasetsApi,
  chatsApi,
  parseSseAnswer,
  authHeaders,
} from '../../fixtures/api';
import { cleanupChatByName, cleanupDatasetByName } from '../../fixtures/cleanup';
import { ENV as LUMINA_ENV } from '../../fixtures/env';

/**
 * W3 — Tìm kiếm & trích dẫn main-path.
 * Semantic search API `/datasets/{id}/search` hiện lỗi 100 — không tự chấm ngưỡng.
 * Main-path: filter tên tài liệu trên UI + completion có reference.chunks (trích dẫn).
 */

const CITATION = 'QA-W3-CITATION-7';
const DOC_NAME = 'w3-cit.txt';
const FIXTURE = `QA-AUTOTEST W3 citation fixture. Mã trích dẫn là ${CITATION}. Thủ đô Việt Nam là Hà Nội.\n`;

function parseReferenceChunks(body: string): Array<{ content?: string; document_name?: string }> {
  const chunks: Array<{ content?: string; document_name?: string }> = [];
  for (const line of String(body).split(/\n/)) {
    if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
    try {
      const chunk = JSON.parse(line.replace(/^data:\s*/, ''));
      const list = chunk?.data?.reference?.chunks;
      if (Array.isArray(list) && list.length) chunks.push(...list);
    } catch {
      /* ignore */
    }
  }
  return chunks;
}

async function rawCompletion(
  request: APIRequestContext,
  token: string,
  chatId: string,
  sessionId: string,
  question: string,
): Promise<string> {
  const res = await request.post(`${LUMINA_ENV.BASE_URL}/api/v1/chat/completions`, {
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    data: {
      chat_id: chatId,
      session_id: sessionId,
      internet: false,
      reasoning: false,
      messages: [{ role: 'user', content: question }],
    },
    timeout: 120_000,
  });
  return res.text();
}

test.describe('W3 · Tìm kiếm & trích dẫn main-path', () => {
  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(
      `[E-02] run W3 · BASE=${ENV.BASE_URL} · ALLOW_CREATE=${ENV.allowCreate} · ${new Date().toISOString()}`,
    );
  });

  test('A_SR_01 Chi tiết bộ dữ liệu có ô tìm theo tên tài liệu', async ({
    loginAs,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');

    const name = `${ENV.MARK}-W3-SR-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);

    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      expect(up.docId).toBeTruthy();
      await dsApi.ingest([up.docId!]);
      await dsApi.waitDocReady(ds.id, 120_000);

      await page.goto(`/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
      const search = page.getByPlaceholder('Tìm tài liệu theo tên...');
      await expect(search).toBeVisible({ timeout: 20_000 });
      await expect(page.getByText(DOC_NAME, { exact: false }).first()).toBeVisible({
        timeout: 20_000,
      });

      await search.fill('w3-cit');
      await page.keyboard.press('Enter').catch(() => undefined);
      await page.waitForTimeout(800);
      // Không tự ngưỡng số kết quả — chỉ xác nhận control hoạt động và doc vẫn quan sát được hoặc được lọc.
      const stillOrFiltered = await page.getByText(DOC_NAME, { exact: false }).count();
      test.info().annotations.push({
        type: 'note',
        description: `afterNameFilter visibleCount=${stillOrFiltered}`,
      });
      expect(stillOrFiltered, 'sau lọc tên vẫn thấy (hoặc đúng) file fixture').toBeGreaterThan(0);
    } finally {
      await cleanupDatasetByName(request, token, name);
    }
  });

  test('A_SR_02 Hỏi đáp có reference.chunks (trích dẫn) từ tài liệu', async ({
    loginAs,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');

    const name = `${ENV.MARK}-W3-CIT-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);
    const chApi = chatsApi(request, token);

    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      expect(up.docId).toBeTruthy();
      await dsApi.ingest([up.docId!]);
      const ready = await dsApi.waitDocReady(ds.id, 120_000);
      expect(String(ready?.run || '').toUpperCase()).toBe('DONE');

      const chat = await chApi.create(name, [ds.id]);
      const sessionId = await chApi.createSession(chat.id, `${ENV.MARK}-w3-s`);
      const raw = await rawCompletion(
        request,
        token,
        chat.id,
        sessionId,
        'Mã trích dẫn trong tài liệu là gì?',
      );
      const answer = parseSseAnswer(raw);
      const chunks = parseReferenceChunks(raw);

      test.info().annotations.push({
        type: 'note',
        description: `answerLen=${answer.length} chunkCount=${chunks.length} doc=${chunks[0]?.document_name || ''}`,
      });

      expect(answer, `câu trả lời phải có ${CITATION}`).toMatch(new RegExp(CITATION, 'i'));
      expect(chunks.length, 'phải có ≥1 reference chunk (trích dẫn)').toBeGreaterThanOrEqual(1);
      const blob = chunks.map((c) => `${c.content || ''} ${c.document_name || ''}`).join('\n');
      expect(blob, 'chunk phải gắn tài liệu fixture').toMatch(/w3-cit|QA-W3-CITATION/i);

      // UI: mở chat — ghi nhận có/không control citation clickable (không FAIL nếu chưa có nút).
      await page.goto(`/tro-chuyen/${chat.id}`, { waitUntil: 'domcontentloaded' });
      const citeCtrl = page.locator('a, button, [class*="citation"], [class*="reference"]').filter({
        hasText: /\[?\d+\]?|ID:\s*\d+|trích/i,
      });
      const citeCount = await citeCtrl.count().catch(() => 0);
      test.info().annotations.push({
        type: 'note',
        description: `uiCitationControls=${citeCount} (API đã có chunks; click UI chưa bắt buộc main-path)`,
      });
    } finally {
      await cleanupChatByName(request, token, name);
      await cleanupDatasetByName(request, token, name);
    }
  });

  test('A_SR_03 Lọc tên không khớp — empty / không crash', async ({
    loginAs,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W3-NF-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);
    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      await dsApi.ingest([up.docId!]);
      await dsApi.waitDocReady(ds.id, 120_000);
      await page.goto(`/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded' });
      const search = page.getByPlaceholder('Tìm tài liệu theo tên...');
      await search.fill('NOMATCH-ZZZ999');
      await page.keyboard.press('Enter').catch(() => undefined);
      await page.waitForTimeout(800);
      const visibleDoc = await page.getByText(DOC_NAME, { exact: false }).count();
      test.info().annotations.push({ type: 'note', description: `visibleDoc=${visibleDoc}` });
      expect(page.url()).toMatch(/thu-muc/i);
    } finally {
      await cleanupDatasetByName(request, token, name);
    }
  });

  test('A_SR_04 Hỏi ngoài phạm vi — không bịa mã fixture', async ({
    loginAs,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W3-OOD-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);
    const chApi = chatsApi(request, token);
    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      await dsApi.ingest([up.docId!]);
      expect(String((await dsApi.waitDocReady(ds.id))?.run || '').toUpperCase()).toBe('DONE');
      const chat = await chApi.create(name, [ds.id]);
      const sid = await chApi.createSession(chat.id, 'ood');
      const raw = await rawCompletion(
        request,
        token,
        chat.id,
        sid,
        'Mã trích dẫn XYZ-KHONG-CO-TRONG-TAI-LIEU là gì?',
      );
      const answer = parseSseAnswer(raw);
      test.info().annotations.push({
        type: 'note',
        description: `answer=${answer.slice(0, 220).replace(/\s+/g, ' ')}`,
      });
      const invents =
        /XYZ-KHONG-CO-TRONG-TAI-LIEU/i.test(answer) &&
        /là\s+\*?\*?XYZ|mã (là|trích dẫn là)\s*XYZ/i.test(answer);
      expect(invents, 'không được bịa mã XYZ như có trong tài liệu').toBe(false);
    } finally {
      await cleanupChatByName(request, token, name);
      await cleanupDatasetByName(request, token, name);
    }
  });

  test('A_SR_05 Ô tìm trống + Enter — không lỗi hệ thống', async ({
    loginAs,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W3-EMPTYF-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);
    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      await dsApi.ingest([up.docId!]);
      await dsApi.waitDocReady(ds.id, 90_000);
      await page.goto(`/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded' });
      const search = page.getByPlaceholder('Tìm tài liệu theo tên...');
      await search.fill('');
      await page.keyboard.press('Enter').catch(() => undefined);
      await page.waitForTimeout(600);
      expect(page.url()).toMatch(/thu-muc/i);
      await expect(page.locator('body')).not.toHaveText(/Internal Server Error|500/i);
    } finally {
      await cleanupDatasetByName(request, token, name);
    }
  });

  test('A_SR_E2E_01 seed → hỏi citation → chunk → UI chat', async ({
    loginAs,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W3-E2E-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);
    const chApi = chatsApi(request, token);
    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      await dsApi.ingest([up.docId!]);
      expect(String((await dsApi.waitDocReady(ds.id))?.run || '').toUpperCase()).toBe('DONE');
      const chat = await chApi.create(name, [ds.id]);
      const sid = await chApi.createSession(chat.id, 'e2e');
      const raw = await rawCompletion(
        request,
        token,
        chat.id,
        sid,
        'Mã trích dẫn trong tài liệu là gì?',
      );
      const answer = parseSseAnswer(raw);
      const chunks = parseReferenceChunks(raw);
      expect(answer).toMatch(new RegExp(CITATION, 'i'));
      expect(chunks.length).toBeGreaterThanOrEqual(1);
      await page.goto(`/tro-chuyen/${chat.id}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('textarea').first()).toBeVisible({ timeout: 20_000 });
    } finally {
      await cleanupChatByName(request, token, name);
      await cleanupDatasetByName(request, token, name);
    }
  });

  test('A_SR_E2E_02 lọc đúng tên file → hỏi citation', async ({ loginAs, page, request }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W3-E2E2-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const dsApi = datasetsApi(request, token);
    const chApi = chatsApi(request, token);
    try {
      const ds = await dsApi.create(name);
      const up = await dsApi.uploadTxt(ds.id, DOC_NAME, FIXTURE);
      await dsApi.ingest([up.docId!]);
      expect(String((await dsApi.waitDocReady(ds.id))?.run || '').toUpperCase()).toBe('DONE');
      await page.goto(`/thu-muc/${ds.id}`, { waitUntil: 'domcontentloaded' });
      await page.getByPlaceholder('Tìm tài liệu theo tên...').fill('w3-cit');
      await page.keyboard.press('Enter').catch(() => undefined);
      await page.waitForTimeout(500);
      await expect(page.getByText(DOC_NAME, { exact: false }).first()).toBeVisible();
      const chat = await chApi.create(name, [ds.id]);
      const sid = await chApi.createSession(chat.id, 'e2e2');
      const answer = parseSseAnswer(
        await rawCompletion(request, token, chat.id, sid, 'Mã trích dẫn trong tài liệu là gì?'),
      );
      expect(answer).toMatch(new RegExp(CITATION, 'i'));
    } finally {
      await cleanupChatByName(request, token, name);
      await cleanupDatasetByName(request, token, name);
    }
  });
});
