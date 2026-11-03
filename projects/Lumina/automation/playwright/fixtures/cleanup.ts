import fs from 'node:fs';
import path from 'node:path';
import type { APIRequestContext } from '@playwright/test';
import { chatsApi, datasetsApi } from './api';
import { ENV } from './env';

const QUEUE = path.join(
  path.resolve(__dirname, '../../../results'),
  'playwright-suite',
  'cleanup-queue.json',
);

export function enqueueCleanup(entry: { kind: string; id: string; name?: string }) {
  const dir = path.dirname(QUEUE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  let list: unknown[] = [];
  if (fs.existsSync(QUEUE)) {
    try {
      list = JSON.parse(fs.readFileSync(QUEUE, 'utf8'));
    } catch {
      list = [];
    }
  }
  list.push({ ...entry, at: new Date().toISOString(), mark: ENV.MARK });
  fs.writeFileSync(QUEUE, JSON.stringify(list, null, 2), 'utf8');
}

/** Xóa dataset theo tên prefix/name + verify biến mất. */
export async function cleanupDatasetByName(
  request: APIRequestContext,
  token: string,
  name: string,
): Promise<{ ok: boolean; detail: string }> {
  const api = datasetsApi(request, token);
  const row = await api.findByName(name);
  if (!row) return { ok: true, detail: `không còn dataset tên ${name}` };
  enqueueCleanup({ kind: 'dataset', id: row.id, name });
  const del = await api.deleteIds([row.id]);
  const gone = await api.verifyGone(name);
  if (!gone) {
    return {
      ok: false,
      detail: `CLEANUP_FAILED còn dataset ${name} sau DELETE HTTP ${del.status}`,
    };
  }
  return { ok: true, detail: `đã xóa dataset ${name} id=${row.id}` };
}

export async function cleanupChatByName(
  request: APIRequestContext,
  token: string,
  name: string,
): Promise<{ ok: boolean; detail: string }> {
  const api = chatsApi(request, token);
  const row = await api.findByName(name);
  if (!row) return { ok: true, detail: `không còn chat tên ${name}` };
  enqueueCleanup({ kind: 'chat', id: row.id, name });
  await api.deleteIds([row.id]);
  const gone = await api.verifyGone(name);
  if (!gone) {
    return { ok: false, detail: `CLEANUP_FAILED còn chat ${name}` };
  }
  return { ok: true, detail: `đã xóa chat ${name} id=${row.id}` };
}
