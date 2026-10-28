/**
 * Tự tạo / tái dùng user_B cho case A/B và cách ly (CNH_05, CNH_10).
 * Credential lưu `account.auto-created.local.md` (đã .gitignore).
 *
 * Tạo qua admin: POST /api/v1/users { email, nickname, password: RSA-PKCS1-base64 }
 * Login API: POST /api/v1/auth/login cùng kiểu password mã hoá.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const SEED_FILE = path.join(ROOT, 'account.auto-created.local.md');
const PUB_KEY = path.join(__dirname, 'k6', 'login-public-key.pem');
const NICK = 'QA-AUTOTEST-CNH-B';

function rsaPassword(plain) {
  const pub = fs.readFileSync(PUB_KEY, 'utf8');
  return crypto
    .publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(plain, 'utf8'))
    .toString('base64');
}

function readSeed() {
  if (!fs.existsSync(SEED_FILE)) return null;
  const text = fs.readFileSync(SEED_FILE, 'utf8');
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.trim().match(/^(email|password|nickname|id)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    out[m[1].toLowerCase()] = m[2].trim().replace(/^<|>$/g, '');
  }
  if (out.email && out.password) return out;
  return null;
}

function writeSeed(u) {
  const body = [
    '# Auto-created — KHÔNG commit (gitignore)',
    `# Tạo: ${new Date().toISOString()}`,
    `Email: ${u.email}`,
    `Password: ${u.password}`,
    `Nickname: ${u.nickname || NICK}`,
    u.id ? `Id: ${u.id}` : '',
    '',
  ].join('\n');
  fs.writeFileSync(SEED_FILE, body, 'utf8');
}

async function apiLogin(request, base, email, passwordPlain) {
  const res = await request.post(`${base}/api/v1/auth/login`, {
    headers: { 'Content-Type': 'application/json' },
    data: { email, password: rsaPassword(passwordPlain) },
    timeout: 60000,
  });
  const body = await res.json().catch(() => ({}));
  const token = body?.data?.authorization;
  if (body?.code === 0 && token) {
    return { ok: true, token, id: body.data.id, nickname: body.data.nickname, email: body.data.email };
  }
  return { ok: false, code: body?.code, message: body?.message };
}

/**
 * @param {object} opts
 * @param {import('playwright-core').Browser} opts.browser
 * @param {string} opts.base
 * @param {{email:string,password:string}} opts.admin
 * @param {function} opts.loginUi - (page, email, password) => token
 * @param {function} opts.note
 */
async function ensureUserB(opts) {
  const { browser, base, admin, loginUi, note } = opts;
  const existing = readSeed();
  if (existing) {
    const probe = await browser.newContext();
    try {
      const page = await probe.newPage();
      const logged = await apiLogin(page.request, base, existing.email, existing.password);
      if (logged.ok) {
        note('SEED_USER_B', 'PASS', `Tái dùng user_B từ account.auto-created.local.md · nick=${logged.nickname}`, []);
        await probe.close();
        return {
          email: existing.email,
          password: existing.password,
          nickname: logged.nickname || NICK,
          id: logged.id,
          token: logged.token,
          created: false,
        };
      }
      note('SEED_USER_B', 'PASS', `Seed file có nhưng login fail (${logged.message}) → tạo user mới`, []);
    } finally {
      await probe.close().catch(() => {});
    }
  }

  if (!admin?.email || !admin?.password) {
    note('SEED_USER_B', 'BLOCKED', 'Thiếu admin trong account.md — không tạo được user_B', []);
    return null;
  }

  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  try {
    const adminTok = await loginUi(page, admin.email, admin.password);
    const h = {
      Authorization: /^Bearer\s+/i.test(adminTok) ? adminTok : adminTok,
      'Content-Type': 'application/json',
    };
    const email = `qa.autotest.cnh.b.${Date.now()}@lumina.local.test`;
    const password = `QaAutoTest@CNH_B_${Date.now().toString(36)}!`;
    const create = await page.request.post(`${base}/api/v1/users`, {
      headers: h,
      data: { email, password: rsaPassword(password), nickname: NICK },
      timeout: 60000,
    });
    const body = await create.json().catch(() => ({}));
    if (body?.code !== 0) {
      note('SEED_USER_B', 'FAIL', `POST /users thất bại: ${JSON.stringify(body).slice(0, 200)}`, []);
      return null;
    }
    writeSeed({ email, password, nickname: NICK, id: body?.data?.id });
    const logged = await apiLogin(page.request, base, email, password);
    if (!logged.ok) {
      note('SEED_USER_B', 'FAIL', `Tạo xong nhưng API login user_B fail: ${logged.message}`, []);
      return null;
    }
    note('SEED_USER_B', 'PASS', `Đã tạo user_B nick=${NICK} id=${logged.id} (lưu account.auto-created.local.md)`, []);
    return {
      email,
      password,
      nickname: NICK,
      id: logged.id,
      token: logged.token,
      created: true,
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}

module.exports = { ensureUserB, rsaPassword, apiLogin, SEED_FILE, NICK };
