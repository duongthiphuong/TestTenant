'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function loadConfig(overrides = {}) {
  const cfgPath = process.env.HKG_CCU_CONFIG
    ? path.resolve(process.env.HKG_CCU_CONFIG)
    : path.join(ROOT, 'config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const merged = { ...cfg, ...overrides };
  merged.baseUrl = String(merged.baseUrl || '').replace(/\/$/, '');
  if (merged.apiUrl) merged.apiUrl = String(merged.apiUrl).replace(/\/$/, '');
  merged.rootDir = ROOT;
  merged.accountsPath = path.resolve(ROOT, merged.accountsFile || '../../account.md');
  merged.secretsPath = path.resolve(ROOT, merged.secretsFile || 'ccu-secrets.local.json');
  merged.resultsRoot = path.resolve(ROOT, merged.resultsDir || '../../results');
  return merged;
}

function assertLoadGates(cfg, { requireWindow = true } = {}) {
  if (String(cfg.env || '').toLowerCase() === 'prod') {
    throw new Error('Cổng load: env=prod — không chạy CCU/load (run-tc lane perf).');
  }
  if (!cfg.loadAllowed) throw new Error('Cổng load: loadAllowed=false trong config.json');
  if (!cfg.mutationsAllowed) throw new Error('Cổng load: mutationsAllowed=false — seed/cleanup bị tắt');
  if (!requireWindow) return;
  const now = Date.now();
  const start = Date.parse(cfg.approvedWindowStart);
  const end = Date.parse(cfg.approvedWindowEnd);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error('Cổng load: thiếu approvedWindowStart/End ISO hợp lệ');
  }
  if (now < start || now > end) {
    throw new Error(
      `Cổng load: ngoài cửa sổ duyệt (${cfg.approvedWindowStart} → ${cfg.approvedWindowEnd}). Now=${new Date().toISOString()}`
    );
  }
}

function loadAdminFromAccounts(cfg) {
  const text = fs.readFileSync(cfg.accountsPath, 'utf8');
  const alias = cfg.adminAlias || 'quantri';
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (!line.includes('|')) continue;
    const cells = line.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
    if (cells[0] === alias) {
      return { alias, user: cells[1], pass: cells[2] };
    }
  }
  throw new Error(`account.md thiếu alias «${alias}» (product-qc)`);
}

function loadCcuSecrets(cfg) {
  if (!fs.existsSync(cfg.secretsPath)) {
    throw new Error(`Thiếu ${cfg.secretsPath} — chạy seed-ccu-users.js trước`);
  }
  return JSON.parse(fs.readFileSync(cfg.secretsPath, 'utf8'));
}

function ccuUserList(cfg, secrets) {
  const n = cfg.userCount || 10;
  const list = [];
  for (let i = 1; i <= n; i++) {
    const num = String(i).padStart(2, '0');
    const userName = `${cfg.userPrefix || 'qa-ccu-'}${num}`;
    const row = (secrets.users || []).find((u) => u.userName === userName) || {};
    list.push({
      alias: `ccu_${num}`,
      userName,
      displayName: `${cfg.prefix || 'QA-AUTOTEST-CCU'}-${num}`,
      password: row.password || secrets.password,
      id: row.id || null,
    });
  }
  return list;
}

module.exports = {
  ROOT,
  loadConfig,
  assertLoadGates,
  loadAdminFromAccounts,
  loadCcuSecrets,
  ccuUserList,
};
