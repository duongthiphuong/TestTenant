'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeBundle } = require('../scripts/normalize-bundle');

/**
 * Adapter: run-tc FAIL/*.json hoặc BLOCKED/*.json
 * @see .claude/skills/run-tc/references/schemas.md
 */
function fromRunTc(jsonPath, opts = {}) {
  const abs = path.resolve(jsonPath);
  const raw = JSON.parse(fs.readFileSync(abs, 'utf8'));

  const projectKey = opts.projectKey
    || inferProjectFromPath(abs)
    || 'PROJECT_UNKNOWN';

  const runDir = findRunDir(abs);
  const evidenceDir = runDir ? path.join(runDir, 'evidence', raw.checkId || '') : null;

  const bundle = normalizeBundle({
    source: 'run-tc',
    sourcePath: path.relative(process.cwd(), abs).replace(/\\/g, '/'),
    project: projectKey,
    projectKey,
    env: raw.run?.env || opts.env || 'unknown',
    testId: raw.checkId,
    testName: raw.title,
    testTitle: raw.title,
    status: raw.status,
    url: raw.target,
    expected: raw.expected,
    actual: raw.actual,
    errorMessage: raw.status === 'FAIL' ? raw.actual : raw.blockedReason,
    blockedCause: raw.blockedCause || null,
    evidence: enrichEvidence(raw.evidence, evidenceDir, runDir),
    run: raw.run || {},
    timestamp: raw.run?.finishedAt || raw.run?.startedAt || new Date().toISOString(),
    raw,
  });

  return bundle;
}

function enrichEvidence(ev = {}, evidenceDir, runDir) {
  const base = { ...ev };
  const resolveRel = (p) => {
    if (!p) return null;
    if (path.isAbsolute(p)) return p;
    if (runDir) return path.join(runDir, p);
    return p;
  };
  return {
    screenshot: resolveRel(base.screenshot),
    trace: resolveRel(base.trace),
    video: resolveRel(base.video),
    networkTrace: resolveRel(base.networkTrace),
    domSnippet: base.domSnippet || null,
    httpStatus: base.httpStatus ?? null,
  };
}

function findRunDir(filePath) {
  let dir = path.dirname(filePath);
  while (dir && dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'BATCH-REPORT.md'))) return dir;
    const parent = path.dirname(dir);
    if (path.basename(dir) === 'FAIL' || path.basename(dir) === 'BLOCKED') {
      return path.dirname(dir);
    }
    dir = parent;
  }
  return null;
}

function inferProjectFromPath(absPath) {
  const parts = absPath.replace(/\\/g, '/').split('/');
  const idx = parts.indexOf('results');
  if (idx >= 0 && parts[idx + 1]) {
    const key = parts[idx + 1];
    if (/^(Portal|Lumina|MTTQ)$/i.test(key)) return key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
    if (key === 'Portal' || key.startsWith('etp')) return 'Portal';
    if (key.includes('lumina')) return 'Lumina';
    if (key.includes('mttq') || key.includes('caobang')) return 'MTTQ';
  }
  if (absPath.includes(`${path.sep}Portal${path.sep}`)) return 'Portal';
  if (absPath.includes(`${path.sep}Lumina${path.sep}`)) return 'Lumina';
  if (absPath.includes(`${path.sep}MTTQ${path.sep}`)) return 'MTTQ';
  return null;
}

module.exports = { fromRunTc, inferProjectFromPath };
