/**
 * Cấu hình môi trường Lumina — không hardcode mật khẩu.
 * account.md: section User: / Admin: + dòng email= / password=
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');
const REPO_ROOT = path.resolve(PROJECT_ROOT, '../..');
const ACCOUNT_PATH = path.join(PROJECT_ROOT, 'account.md');

/** Nạp `.env` gốc repo — không ghi đè biến đã có. */
function napDotEnv() {
  let noiDung: string;
  try {
    noiDung = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
  } catch {
    return;
  }
  for (const dong of noiDung.split(/\r?\n/)) {
    const s = dong.trim();
    if (!s || s.startsWith('#')) continue;
    const m = s.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    if (process.env[m[1]] !== undefined) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    process.env[m[1]] = v;
  }
}

napDotEnv();

type Cred = { email?: string; password?: string };

function parseAccountMd(filePath: string): { user: Cred; admin: Cred } {
  const text = fs.readFileSync(filePath, 'utf8');
  let section: 'user' | 'admin' | null = null;
  const acc: { user: Cred; admin: Cred } = { user: {}, admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^user\s*:?\s*$/i.test(line)) {
      section = 'user';
      continue;
    }
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    const m = line.match(/^(email|passw+ord|password)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    if (!section) section = 'user';
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email') acc[section].email = val;
    else acc[section].password = val;
  }
  return acc;
}

const md = fs.existsSync(ACCOUNT_PATH) ? parseAccountMd(ACCOUNT_PATH) : null;

function requireCred(envName: string, fromMd: string | undefined, hint: string): string {
  const v = process.env[envName] || fromMd;
  if (!v) {
    throw new Error(
      `BLOCKED: thiếu ${envName} / ${hint}. Điền account.md (gitignore) hoặc export env trước khi chạy.`,
    );
  }
  return v;
}

const MAC_DINH = 'https://lumina.qctechnology.vn';
const BASE_URL = String(process.env.LUMINA_BASE_URL || MAC_DINH).trim().replace(/\/+$/, '');

/** Host dự kiến (E-02) — mặc định = BASE_URL nếu không set LUMINA_TARGET_DU_KIEN */
const TARGET_DU_KIEN = String(process.env.LUMINA_TARGET_DU_KIEN || BASE_URL)
  .trim()
  .replace(/\/+$/, '');

export const ENV = {
  BASE_URL,
  TARGET_DU_KIEN,
  MARK: 'QA-AUTOTEST',
  allowCreate: process.env.LUMINA_ALLOW_CREATE === '1',
  routes: {
    login: '/login-next',
    home: '/trang-chu',
    chat: '/tro-chuyen',
    datasets: '/thu-muc',
    tasks: '/cong-viec',
    guide: '/huong-dan-su-dung',
  },
  accounts: {
    admin: {
      email: () =>
        requireCred(
          'LUMINA_ADMIN_EMAIL',
          md?.admin.email || md?.user.email,
          'Admin: email= trong account.md',
        ),
      pass: () =>
        requireCred(
          'LUMINA_ADMIN_PASS',
          md?.admin.password || md?.user.password,
          'Admin: password= trong account.md',
        ),
    },
    user: {
      email: () =>
        requireCred('LUMINA_USER_EMAIL', md?.user.email, 'User: email= trong account.md'),
      pass: () =>
        requireCred('LUMINA_USER_PASS', md?.user.password, 'User: password= trong account.md'),
    },
  },
} as const;

export type AccountAlias = keyof typeof ENV.accounts;

/** E-02: BASE_URL phải khớp target dự kiến trước khi chạy. */
export function assertDungHe(): void {
  const a = ENV.BASE_URL.replace(/\/+$/, '').toLowerCase();
  const b = ENV.TARGET_DU_KIEN.replace(/\/+$/, '').toLowerCase();
  if (a !== b) {
    throw new Error(
      `E-02 BLOCKED: BASE_URL=${ENV.BASE_URL} ≠ LUMINA_TARGET_DU_KIEN=${ENV.TARGET_DU_KIEN}. ` +
        `Không chạy nhầm hệ (vd ai.quanglam.gov.vn vs lumina.qctechnology.vn).`,
    );
  }
}
