/**
 * Cấu hình Portal ETP — không hardcode mật khẩu.
 * account.md: Password: … · Username mặc định quantri (hoặc Username:)
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');
const REPO_ROOT = path.resolve(PROJECT_ROOT, '../..');
const ACCOUNT_PATH = path.join(PROJECT_ROOT, 'account.md');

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

function parseAccountMd(filePath: string): { username?: string; password?: string } {
  const text = fs.readFileSync(filePath, 'utf8');
  let username: string | undefined;
  let password: string | undefined;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const u = line.match(/^(?:Username|User|Tài khoản)\s*[:=]\s*(.+)$/i);
    if (u) username = u[1].trim().replace(/^<|>$/g, '');
    const p = line.match(/^Password\s*[:=]\s*<?([^>\r\n]+)>?/i);
    if (p) password = p[1].trim();
  }
  return { username, password };
}

const md = fs.existsSync(ACCOUNT_PATH) ? parseAccountMd(ACCOUNT_PATH) : {};

const MAC_DINH = 'https://qc-sgddt-langson.qchub.vn';
const BASE_URL = String(process.env.PORTAL_BASE_URL || MAC_DINH).trim().replace(/\/+$/, '');
const TARGET_DU_KIEN = String(process.env.PORTAL_TARGET_DU_KIEN || BASE_URL)
  .trim()
  .replace(/\/+$/, '');

function assertDungHe() {
  const a = new URL(BASE_URL).host.toLowerCase();
  const b = new URL(TARGET_DU_KIEN).host.toLowerCase();
  if (a !== b) {
    throw new Error(
      `E-02 BLOCKED: PORTAL_BASE_URL host=${a} ≠ PORTAL_TARGET_DU_KIEN host=${b}. Khớp trước khi chạy.`,
    );
  }
}

assertDungHe();

type TenantTargets = {
  thcs?: { url?: string };
  so_gd?: { url?: string };
  mn_bac_la?: { url?: string };
};

function loadTenantTargets(): TenantTargets {
  const p = path.resolve(__dirname, '../data/tenant-targets.json');
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as TenantTargets;
  } catch {
    return {};
  }
}

const targets = loadTenantTargets();

function optionalUrl(envName: string, fallback = ''): string {
  return String(process.env[envName] || fallback || '')
    .trim()
    .replace(/\/+$/, '');
}

export const ENV = {
  BASE_URL,
  TARGET_DU_KIEN,
  /** Chỉ bật trên UAT/canary khi chạy case mutate; tắt mặc định. */
  ALLOW_CREATE: process.env.PORTAL_ALLOW_CREATE === '1',
  /** Tenant theme THCS — BUGREG_05/06/19. Mặc định từ docs/tenants/Tenant_thcs.xlsx (STT Done đầu). */
  THCS_BASE_URL: optionalUrl('PORTAL_THCS_BASE_URL', targets.thcs?.url),
  /** Tenant Sở GD&ĐT — BUGREG_09–11. Mặc định từ Tenant_So,GDTX,DTNT.xlsx STT1. */
  SO_GD_BASE_URL: optionalUrl('PORTAL_SO_GD_BASE_URL', targets.so_gd?.url),
  /** Tenant MN Bắc La — BUGREG_18. Mặc định từ Tenant.xlsx STT94. */
  MN_BAC_LA_BASE_URL: optionalUrl('PORTAL_MN_BAC_LA_BASE_URL', targets.mn_bac_la?.url),
  accounts: {
    quantri: {
      username: () =>
        process.env.PORTAL_ADMIN_USER ||
        process.env.ETP_ADMIN_USERNAME ||
        md.username ||
        'quantri',
      password: () => {
        const v =
          process.env.PORTAL_ADMIN_PASSWORD ||
          process.env.ETP_ADMIN_PASSWORD ||
          md.password;
        if (!v) {
          throw new Error(
            'BLOCKED: thiếu mật khẩu quantri — account.md Password: hoặc PORTAL_ADMIN_PASSWORD / ETP_ADMIN_PASSWORD',
          );
        }
        return v;
      },
    },
  },
};
