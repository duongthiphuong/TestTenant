'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeBundle } = require('../scripts/normalize-bundle');

/**
 * Adapter: MTTQ/automation/qa/engine/results/RESULT-latest.json
 * Chỉ trích các case status FAIL (BLOCKED không log bug sản phẩm).
 */
function fromEngineResult(jsonPath, opts = {}) {
  const abs = path.resolve(jsonPath);
  const doc = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const ketQua = doc.ketQua || doc.results || [];

  const onlyId = opts.testId || opts.only;
  const fails = ketQua.filter((k) => {
    if (k.status !== 'FAIL') return false;
    if (onlyId && k.id !== onlyId) return false;
    return true;
  });

  if (!fails.length) {
    throw new Error(`Không có case FAIL trong ${abs}${onlyId ? ` (filter: ${onlyId})` : ''}.`);
  }

  const pick = fails.length === 1 ? fails[0] : fails[0];
  if (fails.length > 1 && !onlyId) {
    pick._note = `Có ${fails.length} FAIL — adapter trả case đầu (${pick.id}). Dùng --testId= để chọn.`;
  }

  return normalizeBundle({
    source: 'engine',
    sourcePath: path.relative(process.cwd(), abs).replace(/\\/g, '/'),
    project: opts.projectKey || 'MTTQ',
    projectKey: 'MTTQ',
    env: opts.env || 'uat',
    testId: pick.id,
    testName: pick.ten || pick.name,
    testTitle: pick.ten,
    status: pick.status,
    url: doc.base || doc.baseUrl || null,
    expected: pick.kyVong || pick.expected,
    actual: pick.thucTe || pick.actual,
    errorMessage: pick.thucTe,
    evidence: {
      domSnippet: pick.bangChung ? String(pick.bangChung).slice(0, 2000) : null,
      httpStatus: pick.httpStatus ?? null,
    },
    timestamp: doc.at || new Date().toISOString(),
    run: {
      runId: doc.at,
      gitSha: opts.gitSha || null,
    },
    raw: pick,
  });
}

/** Liệt kê mọi FAIL trong file engine */
function listEngineFails(jsonPath) {
  const abs = path.resolve(jsonPath);
  const doc = JSON.parse(fs.readFileSync(abs, 'utf8'));
  return (doc.ketQua || []).filter((k) => k.status === 'FAIL').map((k) => ({
    testId: k.id,
    testName: k.ten,
    actual: k.thucTe,
  }));
}

module.exports = { fromEngineResult, listEngineFails };
