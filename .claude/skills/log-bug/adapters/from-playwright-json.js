'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeBundle } = require('../scripts/normalize-bundle');

/**
 * Adapter: Playwright JSON reporter output
 * Lumina: Lumina/results/full-suite/playwright-report.json
 * MTTQ:   MTTQ/results/caobang/playwright-report.json
 */
function fromPlaywrightJson(jsonPath, opts = {}) {
  const abs = path.resolve(jsonPath);
  const report = JSON.parse(fs.readFileSync(abs, 'utf8'));

  const projectKey = opts.projectKey
    || inferProjectFromPath(abs)
    || 'PROJECT_UNKNOWN';

  const failed = collectFailedTests(report);
  if (!failed.length) {
    throw new Error(`Không có test failed trong ${abs}.`);
  }

  const titleFilter = opts.testTitle || opts.testId;
  let test = failed[0];
  if (titleFilter) {
    test = failed.find((t) =>
      t.title.includes(titleFilter) || t.title === titleFilter
    ) || failed[0];
  }

  const result = test.results?.[test.results.length - 1] || {};
  const error = result.error || {};
  const attachmentDir = path.dirname(abs);

  const attachments = result.attachments || [];
  const screenshot = findAttachment(attachments, 'screenshot', attachmentDir);
  const trace = findAttachment(attachments, 'trace', attachmentDir);
  const video = findAttachment(attachments, 'video', attachmentDir);

  return normalizeBundle({
    source: 'playwright-json',
    sourcePath: path.relative(process.cwd(), abs).replace(/\\/g, '/'),
    project: projectKey,
    projectKey,
    env: opts.env || 'unknown',
    testId: extractTestId(test.title),
    testName: test.title,
    testTitle: test.title,
    testFile: test.location?.file ? path.relative(process.cwd(), test.location.file).replace(/\\/g, '/') : null,
    status: 'FAIL',
    url: opts.baseUrl || report.config?.projects?.[0]?.use?.baseURL || null,
    browser: report.config?.projects?.[0]?.name || 'chromium',
    expected: opts.expected || null,
    actual: error.message || test.outcome,
    errorMessage: error.message || null,
    stackTrace: error.stack || null,
    evidence: {
      screenshot,
      trace,
      video,
    },
    timestamp: result.startTime || new Date().toISOString(),
    run: {
      gitSha: opts.gitSha || null,
    },
    raw: { test, result },
  });
}

function collectFailedTests(report) {
  const out = [];
  function walk(suite) {
    for (const t of suite.specs || []) {
      for (const spec of t.tests || []) {
        if (spec.status === 'unexpected' || spec.status === 'failed') {
          out.push({ ...spec, title: t.title, location: t.file ? { file: t.file } : {} });
        }
      }
    }
    for (const child of suite.suites || []) walk(child);
  }
  for (const s of report.suites || []) walk(s);
  return out;
}

function findAttachment(attachments, kind, baseDir) {
  const hit = attachments.find((a) =>
    a.contentType?.includes(kind) || a.name?.includes(kind) || a.path?.includes(kind)
  );
  if (!hit?.path) return null;
  return path.isAbsolute(hit.path) ? hit.path : path.join(baseDir, hit.path);
}

function extractTestId(title) {
  const m = title.match(/\b([A-Z]{2,10}-\d+(?:\.\d+)?)\b/);
  return m ? m[1] : null;
}

function inferProjectFromPath(absPath) {
  const p = absPath.replace(/\\/g, '/');
  if (p.includes('/Lumina/')) return 'Lumina';
  if (p.includes('/MTTQ/')) return 'MTTQ';
  if (p.includes('/Portal/')) return 'Portal';
  return null;
}

function listPlaywrightFails(jsonPath) {
  const report = JSON.parse(fs.readFileSync(path.resolve(jsonPath), 'utf8'));
  return collectFailedTests(report).map((t) => ({
    testId: extractTestId(t.title),
    testTitle: t.title,
  }));
}

module.exports = { fromPlaywrightJson, listPlaywrightFails, collectFailedTests };
