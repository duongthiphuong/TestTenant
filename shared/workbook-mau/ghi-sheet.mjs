import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function loadEnv() {
  const file = path.join(ROOT, '.env');
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

export async function ghiSheet(action, payload) {
  loadEnv();
  const url = process.env.SHEET_WEBAPP_URL;
  const token = process.env.SHEET_TOKEN;
  if (!url || !token) throw new Error('Thiếu SHEET_WEBAPP_URL hoặc SHEET_TOKEN trong .env');
  // Apps Script trả 302 sang script.googleusercontent.com; kết quả nằm ở đó và phải lấy bằng GET.
  const first = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, action, token }),
    redirect: 'manual',
  });
  const location = first.headers.get('location');
  const res = location ? await fetch(location, { method: 'GET', redirect: 'follow' }) : first;
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    const snippet = text.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
    throw new Error(
      `Phản hồi không phải JSON (HTTP ${res.status}). Lệnh có thể đã chạy. Mở sheet kiểm tra trước khi gửi lại để khỏi ghi trùng. Nội dung: ${snippet}`,
    );
  }
  if (!json.ok) throw new Error(json.error || 'Ghi sheet thất bại');
  return json;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [action, raw] = process.argv.slice(2);
  if (!action || !raw) {
    console.error('Dùng: node ghi-sheet.mjs <ghiKetQua|suaNoiDung|dienThucTe|themBug|capNhatBug|themCase|xoaCaseTheoId> <json | @duong-dan-file.json>');
    process.exit(2);
  }
  const json = raw.startsWith('@') ? readFileSync(raw.slice(1), 'utf8') : raw;
  ghiSheet(action, JSON.parse(json))
    .then((r) => console.log(JSON.stringify(r)))
    .catch((e) => {
      console.error('LỖI:', e.message);
      process.exit(1);
    });
}
