'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeBundle } = require('../scripts/normalize-bundle');

/**
 * Adapter: Portal MCP batch tenant JSON
 * Ví dụ: Portal/reports/thcs/4-thcsdaidong.langson.edu.vn-20260730-090351.json
 */
function fromMcpBatch(jsonPath, opts = {}) {
  const abs = path.resolve(jsonPath);
  const doc = JSON.parse(fs.readFileSync(abs, 'utf8'));

  if (doc.status !== 'FAIL') {
    throw new Error(`File ${abs} có status=${doc.status}, không phải FAIL.`);
  }

  const failedSteps = (doc.steps || []).filter((s) => s.status === 'FAIL');
  const primary = failedSteps[0] || {};
  const stepIds = doc.failedSteps || failedSteps.map((s) => s.id);

  const expected = opts.expected
    || `Smoke Portal pass toàn bộ step (${doc.expectedTheme || 'theme'}).`;
  const actual = failedSteps.map((s) => `${s.id}: ${s.message || s.status}`).join(' · ')
    || doc.notes?.join(' · ')
    || 'FAIL';

  return normalizeBundle({
    source: 'mcp-batch',
    sourcePath: path.relative(process.cwd(), abs).replace(/\\/g, '/'),
    project: 'Portal',
    projectKey: 'Portal',
    env: opts.env || 'prod',
    testId: opts.testId || primary.id || `PORTAL-${doc.stt}`,
    testName: primary.name || `Smoke tenant STT ${doc.stt}`,
    testTitle: `Portal smoke — ${doc.baseUrl}`,
    status: 'FAIL',
    url: doc.baseUrl || doc.etestUrl,
    expected,
    actual,
    errorMessage: primary.message || actual,
    evidence: {
      domSnippet: JSON.stringify({ failedSteps: stepIds, steps: failedSteps.slice(0, 3) }).slice(0, 2000),
    },
    timestamp: opts.timestamp || inferTimestampFromFilename(abs) || new Date().toISOString(),
    run: {
      runId: path.basename(abs, '.json'),
    },
    raw: doc,
  });
}

function inferTimestampFromFilename(abs) {
  const m = path.basename(abs).match(/(\d{8})-(\d{6})/);
  if (!m) return null;
  const [, d, t] = m;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${t.slice(0, 2)}:${t.slice(2, 4)}:${t.slice(4, 6)}Z`;
}

/** Quét thư mục batch, trả danh sách FAIL */
function listMcpBatchFails(dirPath) {
  const abs = path.resolve(dirPath);
  if (!fs.statSync(abs).isDirectory()) {
    throw new Error(`${dirPath} không phải thư mục.`);
  }
  return fs.readdirSync(abs)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      try {
        const doc = JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8'));
        if (doc.status !== 'FAIL') return null;
        return {
          file: path.join(abs, f),
          stt: doc.stt,
          baseUrl: doc.baseUrl,
          failedSteps: doc.failedSteps,
        };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

module.exports = { fromMcpBatch, listMcpBatchFails };
