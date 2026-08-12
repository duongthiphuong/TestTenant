'use strict';

/**
 * Chuẩn hoá và validate FailureBundle.
 * @see references/failure-bundle.schema.md
 */

const SECRET_PATTERNS = [
  /password\s*[:=]/i,
  /authorization\s*[:=]/i,
  /\bBearer\s+[A-Za-z0-9._-]+/i,
  /\bPAT\s*[:=]/i,
  /AZURE_DEVOPS_PAT/i,
  /\bcookie\s*[:=]/i,
];

function assertNoSecrets(obj, path = 'bundle') {
  const text = JSON.stringify(obj);
  for (const re of SECRET_PATTERNS) {
    if (re.test(text)) {
      throw new Error(`Phát hiện nội dung nhạy cảm trong ${path} — không được đưa secret vào bundle.`);
    }
  }
}

function computeEvidenceStrength(bundle) {
  const missing = [];
  if (!bundle.expected) missing.push('expected');
  if (!bundle.actual) missing.push('actual');
  if (!bundle.url) missing.push('url');

  const ev = bundle.evidence || {};
  const hasArtifact = !!(ev.screenshot || ev.trace || ev.video || ev.networkTrace || ev.domSnippet);
  if (!hasArtifact) missing.push('artifact');

  let strength = 'strong';
  if (!bundle.expected || !bundle.actual) strength = 'weak';
  else if (!hasArtifact || missing.length > 2) strength = 'partial';
  else if (missing.length) strength = 'partial';

  return { evidenceStrength: strength, evidenceMissing: missing };
}

function normalizeBundle(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Bundle phải là object.');
  }

  const bundle = {
    bundleVersion: raw.bundleVersion || '1.0',
    source: raw.source || 'unknown',
    sourcePath: raw.sourcePath || null,
    project: raw.project || 'PROJECT_UNKNOWN',
    projectKey: raw.projectKey || raw.project || 'PROJECT_UNKNOWN',
    env: raw.env || 'unknown',
    testId: raw.testId || raw.checkId || null,
    testName: raw.testName || raw.title || null,
    testFile: raw.testFile || null,
    testTitle: raw.testTitle || raw.title || null,
    status: raw.status || 'FAIL',
    url: raw.url || raw.target || null,
    browser: raw.browser || null,
    os: raw.os || null,
    timestamp: raw.timestamp || new Date().toISOString(),
    errorMessage: raw.errorMessage || raw.actual || null,
    stackTrace: raw.stackTrace || null,
    expected: raw.expected || null,
    actual: raw.actual || null,
    evidence: {
      screenshot: raw.evidence?.screenshot ?? null,
      trace: raw.evidence?.trace ?? null,
      video: raw.evidence?.video ?? null,
      networkTrace: raw.evidence?.networkTrace ?? null,
      domSnippet: raw.evidence?.domSnippet ?? null,
      httpStatus: raw.evidence?.httpStatus ?? null,
    },
    run: {
      runId: raw.run?.runId ?? null,
      gitBranch: raw.run?.gitBranch ?? null,
      gitSha: raw.run?.gitSha ?? null,
      tier: raw.run?.tier ?? null,
    },
    blockedCause: raw.blockedCause ?? null,
    raw: raw.raw || {},
  };

  const { evidenceStrength, evidenceMissing } = computeEvidenceStrength(bundle);
  bundle.evidenceStrength = evidenceStrength;
  bundle.evidenceMissing = [...new Set([...(raw.evidenceMissing || []), ...evidenceMissing])];

  assertNoSecrets(bundle);
  return bundle;
}

module.exports = { normalizeBundle, computeEvidenceStrength, assertNoSecrets };
