'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function loadConfig(overrides = {}) {
  const cfgPath = process.env.CONGDUC_CCU_PAY_CONFIG
    ? path.resolve(process.env.CONGDUC_CCU_PAY_CONFIG)
    : path.join(ROOT, 'config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const merged = { ...cfg, ...overrides };
  merged.baseUrl = String(merged.baseUrl || '').replace(/\/$/, '');
  merged.sandboxUrl = String(merged.sandboxUrl || '').replace(/\/$/, '');
  merged.pennyUrl = String(merged.pennyUrl || '').replace(/\/$/, '');
  merged.rootDir = ROOT;
  merged.accountsPath = path.resolve(ROOT, merged.accountsFile || '../../account.md');
  merged.resultsRoot = path.resolve(ROOT, merged.resultsDir || '../../results');
  return merged;
}

function assertLoadGates(cfg, { requireWindow = true } = {}) {
  if (String(cfg.env || '').toLowerCase() === 'prod') {
    throw new Error('Cổng load: env=prod — không chạy CCU/load.');
  }
  if (!cfg.loadAllowed) throw new Error('Cổng load: loadAllowed=false');
  if (!cfg.mutationsAllowed) throw new Error('Cổng load: mutationsAllowed=false');
  if (!requireWindow) return;
  const now = Date.now();
  const start = Date.parse(cfg.approvedWindowStart);
  const end = Date.parse(cfg.approvedWindowEnd);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error('Cổng load: thiếu approvedWindowStart/End ISO hợp lệ');
  }
  if (now < start || now > end) {
    throw new Error(
      `Cổng load: ngoài cửa sổ (${cfg.approvedWindowStart} → ${cfg.approvedWindowEnd}). Now=${new Date().toISOString()}`
    );
  }
}

function loadAlias(cfg, alias) {
  const text = fs.readFileSync(cfg.accountsPath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    if (!line.includes('|')) continue;
    const cells = line
      .split('|')
      .map((s) => s.trim().replace(/`/g, ''))
      .filter(Boolean);
    if (cells[0] === alias) return { alias, user: cells[1], pass: cells[2] };
  }
  throw new Error(`account.md thiếu alias «${alias}»`);
}

module.exports = { ROOT, loadConfig, assertLoadGates, loadAlias };
