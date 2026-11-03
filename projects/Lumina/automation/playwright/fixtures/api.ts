/**
 * API helper Lumina — auth từ localStorage sau login UI.
 * Cleanup / seed dùng API (ổn định hơn UI) — D-01 / D-02.
 */

import type { APIRequestContext, Page } from '@playwright/test';
import { ENV } from './env';

export function authHeaders(token: string): Record<string, string> {
  const t = String(token).trim();
  if (/^Bearer\s+/i.test(t)) return { Authorization: t };
  return { Authorization: t.length > 40 ? t : `Bearer ${t}` };
}

export async function tokenFromPage(page: Page): Promise<string> {
  const tok = await page.evaluate(
    () => localStorage.getItem('Authorization') || localStorage.getItem('token'),
  );
  if (!tok) throw new Error('BLOCKED: không có token trong localStorage');
  return tok;
}

type DatasetRow = { id: string; name?: string; [k: string]: unknown };
type DocRow = { id: string; name?: string; run?: string; progress?: number; [k: string]: unknown };

export function datasetsApi(request: APIRequestContext, token: string) {
  const h = { ...authHeaders(token), 'Content-Type': 'application/json' };
  const base = ENV.BASE_URL;

  return {
    async list(pageNo = 1): Promise<DatasetRow[]> {
      const res = await request.get(`${base}/api/v1/datasets?page=${pageNo}&page_size=100`, {
        headers: h,
      });
      const body = await res.json().catch(() => ({}));
      const rows = Array.isArray(body?.data)
        ? body.data
        : body?.data?.datasets || [];
      return rows as DatasetRow[];
    },

    async findByName(name: string): Promise<DatasetRow | undefined> {
      const prefixed = `[Dữ liệu] ${name}`;
      for (let p = 1; p <= 5; p++) {
        const rows = await this.list(p);
        const hit = rows.find(
          (d) => d.name === name || d.name === prefixed || String(d.name || '').includes(name),
        );
        if (hit) return hit;
        if (rows.length < 100) break;
      }
      return undefined;
    },

    async create(name: string, scope = 'personal'): Promise<DatasetRow> {
      const res = await request.post(`${base}/api/v1/datasets`, {
        headers: h,
        data: { name, scope },
      });
      const body = await res.json().catch(() => ({}));
      const id = body?.data?.id || body?.id;
      if (!id) {
        throw new Error(`Tạo dataset thất bại HTTP ${res.status()}: ${JSON.stringify(body).slice(0, 200)}`);
      }
      return { id, name, ...(body.data || {}) };
    },

    async deleteIds(ids: string[]): Promise<{ status: number; body: unknown }> {
      if (!ids.length) return { status: 0, body: null };
      const res = await request.delete(`${base}/api/v1/datasets`, {
        headers: h,
        data: { ids },
      });
      const body = await res.json().catch(() => ({}));
      return { status: res.status(), body };
    },

    async listDocs(datasetId: string, pageNo = 1): Promise<DocRow[]> {
      const res = await request.get(
        `${base}/api/v1/datasets/${datasetId}/documents?page=${pageNo}&page_size=100`,
        { headers: h },
      );
      const body = await res.json().catch(() => ({}));
      const rows = Array.isArray(body?.data) ? body.data : body?.data?.docs || body?.data?.documents || [];
      return rows as DocRow[];
    },

    async uploadTxt(datasetId: string, fileName: string, content: string | Buffer) {
      const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
      const res = await request.post(`${base}/api/v1/datasets/${datasetId}/documents`, {
        headers: authHeaders(token),
        multipart: {
          file: { name: fileName, mimeType: 'text/plain', buffer: buf },
        },
      });
      const body = await res.json().catch(() => ({}));
      const docId = Array.isArray(body?.data) ? body.data[0]?.id : body?.data?.id;
      return { status: res.status(), body, docId: docId as string | undefined };
    },

    async ingest(docIds: string[]) {
      const res = await request.post(`${base}/api/v1/documents/ingest`, {
        headers: h,
        data: { doc_ids: docIds, run: 1 },
      });
      return { status: res.status(), body: await res.json().catch(() => ({})) };
    },

    /** Đọc lại đến khi biến mất — D-02. */
    async verifyGone(name: string): Promise<boolean> {
      const left = await this.findByName(name);
      return !left;
    },

    async waitDocReady(datasetId: string, timeoutMs = 120_000): Promise<DocRow | null> {
      const han = Date.now() + timeoutMs;
      while (Date.now() < han) {
        const docs = await this.listDocs(datasetId);
        const d = docs[0];
        if (d) {
          const run = String(d.run || d.status || '').toUpperCase();
          if (run === 'DONE' || Number(d.progress) >= 1) return d;
          if (run === 'FAIL') return d;
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
      return null;
    },
  };
}

type ChatRow = { id: string; name?: string; [k: string]: unknown };

export function parseSseAnswer(body: string): string {
  let answer = '';
  for (const line of String(body).split(/\n/)) {
    if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
    try {
      const chunk = JSON.parse(line.replace(/^data:\s*/, ''));
      if (chunk?.data?.answer) answer += chunk.data.answer;
      else if (chunk?.data?.content) answer += chunk.data.content;
      else if (chunk?.answer) answer += chunk.answer;
    } catch {
      /* ignore chunk */
    }
  }
  return answer.trim();
}

export function chatsApi(request: APIRequestContext, token: string) {
  const h = { ...authHeaders(token), 'Content-Type': 'application/json' };
  const base = ENV.BASE_URL;

  return {
    async list(pageNo = 1): Promise<ChatRow[]> {
      const res = await request.get(`${base}/api/v1/chats?page=${pageNo}&page_size=100`, {
        headers: h,
      });
      const body = await res.json().catch(() => ({}));
      const rows = Array.isArray(body?.data) ? body.data : body?.data?.chats || [];
      return rows as ChatRow[];
    },

    async findByName(name: string): Promise<ChatRow | undefined> {
      for (let p = 1; p <= 5; p++) {
        const rows = await this.list(p);
        const hit = rows.find(
          (c) => c.name === name || String(c.name || '').includes(name),
        );
        if (hit) return hit;
        if (rows.length < 100) break;
      }
      return undefined;
    },

    async create(name: string, datasetIds: string[]): Promise<ChatRow> {
      const payloads = [
        { name, dataset_ids: datasetIds },
        { name, datasets: datasetIds },
        { name },
      ];
      for (const data of payloads) {
        const res = await request.post(`${base}/api/v1/chats`, { headers: h, data });
        const body = await res.json().catch(() => ({}));
        const id = body?.data?.id || body?.id;
        if (res.status() === 200 && body?.code === 0 && id) {
          return { id, name, ...(body.data || {}) };
        }
      }
      throw new Error(`Tạo trợ lý thất bại cho ${name}`);
    },

    async createSession(chatId: string, sessionName: string): Promise<string> {
      const res = await request.post(`${base}/api/v1/chats/${chatId}/sessions`, {
        headers: h,
        data: { name: sessionName },
      });
      const body = await res.json().catch(() => ({}));
      const id = body?.data?.id || body?.id;
      if (!id) throw new Error(`Tạo session thất bại: ${JSON.stringify(body).slice(0, 200)}`);
      return id as string;
    },

    async ask(chatId: string, sessionId: string, question: string): Promise<string> {
      const res = await request.post(`${base}/api/v1/chat/completions`, {
        headers: h,
        data: {
          chat_id: chatId,
          session_id: sessionId,
          internet: false,
          reasoning: false,
          messages: [{ role: 'user', content: question }],
        },
        timeout: 120_000,
      });
      const text = await res.text();
      const sse = parseSseAnswer(text);
      if (sse) return sse;
      return text.trim();
    },

    async deleteIds(ids: string[]): Promise<{ status: number }> {
      if (!ids.length) return { status: 0 };
      const res = await request.delete(`${base}/api/v1/chats`, {
        headers: h,
        data: { ids },
      });
      return { status: res.status() };
    },

    async verifyGone(name: string): Promise<boolean> {
      return !(await this.findByName(name));
    },
  };
}
