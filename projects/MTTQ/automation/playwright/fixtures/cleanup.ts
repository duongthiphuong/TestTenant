import fs from 'node:fs';
import path from 'node:path';

const QUEUE = path.resolve(__dirname, '../../../results/playwright-suite/cleanup-queue.json');

export type CleanupEntry = {
  petitionId?: string;
  maHoSo?: string;
  contentMark?: string;
  createdBy: string;
  createdAt: string;
};

export function queueCleanup(entry: Omit<CleanupEntry, 'createdAt'>) {
  const dir = path.dirname(QUEUE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const list: CleanupEntry[] = fs.existsSync(QUEUE)
    ? (JSON.parse(fs.readFileSync(QUEUE, 'utf8')) as CleanupEntry[])
    : [];
  list.push({ ...entry, createdAt: new Date().toISOString() });
  fs.writeFileSync(QUEUE, JSON.stringify(list, null, 2), 'utf8');
}
