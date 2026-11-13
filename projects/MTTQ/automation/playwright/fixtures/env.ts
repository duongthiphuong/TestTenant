/**
 * Cấu hình môi trường MTTQ — không hardcode mật khẩu.
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');
const ACCOUNT_CANDIDATES = [
  path.join(PROJECT_ROOT, 'account.md'),
  path.join(PROJECT_ROOT, 'automation/qa/account.md'),
];

function readAccountMd(): string | null {
  for (const p of ACCOUNT_CANDIDATES) {
    if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8');
  }
  return null;
}

function passwordFromTable(md: string, aliasOrUser: string): string | undefined {
  const re = /\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    const [, alias, user, pass] = m;
    if (alias === aliasOrUser || user === aliasOrUser) return pass;
  }
  return undefined;
}

function userFromAlias(md: string, alias: string): string | undefined {
  const re = /\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    if (m[1] === alias) return m[2];
  }
  return undefined;
}

function fixturePassFromMd(md: string): string | undefined {
  const m = md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/i);
  return m?.[1];
}

const md = readAccountMd();

function requireCred(envName: string, fromMd: string | undefined, hint: string): string {
  const v = process.env[envName] || fromMd;
  if (!v) {
    throw new Error(
      `BLOCKED: thiếu ${envName} / ${hint}. Điền account.md (gitignore) hoặc export env trước khi chạy.`,
    );
  }
  return v;
}

function qaPass(): string {
  return requireCred(
    'MTTQ_QA_PASS',
    md ? fixturePassFromMd(md) : undefined,
    '«Mật khẩu chung fixture» hoặc MTTQ_QA_PASS',
  );
}

function qaAccount(userEnv: string, defaultUser: string) {
  return {
    user: process.env[userEnv] ?? defaultUser,
    pass: qaPass,
  };
}

const adminUser = process.env.MTTQ_ADMIN_USER ?? 'admin';

export const ENV = {
  BASE_URL: process.env.MTTQ_BASE_URL ?? 'https://ubmattran-caobang.ddns.net',
  MARK: 'QA-AUTOTEST',
  allowCreate: process.env.MTTQ_ALLOW_CREATE === '1',
  /** Tạo user đăng ký thật trên UAT — mặc định tắt */
  allowRegister: process.env.MTTQ_ALLOW_REGISTER === '1',
  /**
   * Giữ env cũ cho tương thích. A_GUI_02 không còn phụ thuộc interactive:
   * đọc chữ trong SVG `#cvCaptchaImg` rồi điền `input#cvCaptcha`.
   */
  captchaMode: (process.env.MTTQ_CAPTCHA_MODE ?? 'auto') as 'skip' | 'interactive' | 'auto',
  routes: {
    login: '/admin/Account/Login',
    logout: '/admin/Account/Logout',
    register: '/admin/Account/Register',
    adminHome: '/admin/Home',
    petitions: '/admin/Petitions',
    createManual: '/admin/Petitions/CreateManual',
    petitionDetail: (id: string) => `/admin/Petitions/Detail/${id}`,
    workflowConfig: '/admin/WorkflowConfig',
    workflowEdit: (code: string) => `/admin/WorkflowConfig/Edit/${code}`,
    reports: '/admin/Reports',
    home: '/',
    submit: '/gui-phan-anh',
    lookup: '/tra-cuu',
    news: '/tin-tuc',
    guide: '/huong-dan',
  },
  regex: {
    maHoSo: /KN-\d{8}-[0-9A-F]+/,
    maTraCuu: /TC-\d{8}-[0-9A-Za-z]+/,
    petitionId: /\/(?:Detail|Workspace)\/([0-9a-fA-F-]{36})/,
  },
  accounts: {
    admin: {
      user: adminUser,
      pass: () =>
        requireCred(
          'MTTQ_ADMIN_PASS',
          md ? passwordFromTable(md, 'admin_A') || passwordFromTable(md, adminUser) : undefined,
          'dòng alias admin_A trong account.md',
        ),
    },
    citizen: {
      user:
        process.env.MTTQ_CITIZEN_USER ??
        (md ? userFromAlias(md, 'citizen_A') : undefined) ??
        'qa',
      pass: () =>
        requireCred(
          'MTTQ_CITIZEN_PASS',
          md ? passwordFromTable(md, 'citizen_A') : undefined,
          'alias citizen_A trong account.md',
        ),
    },
    mttqTinh: qaAccount('MTTQ_MTTQ_TINH_USER', 'QA-AT-mttq-tinh'),
    banTinh: qaAccount('MTTQ_BAN_TINH_USER', 'QA-AUTOTEST-ban-tinh'),
    hdndTinh: qaAccount('MTTQ_HDND_TINH_USER', 'QA-AT-hdnd-tinh'),
    ubndTinh: qaAccount('MTTQ_UBND_TINH_USER', 'QA-AT-ubnd-tinh'),
    viewerTinh: qaAccount('MTTQ_VIEWER_TINH_USER', 'QA-AT-viewer-tinh'),
  },
} as const;

export type AccountAlias = keyof typeof ENV.accounts;
