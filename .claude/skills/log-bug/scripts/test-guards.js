'use strict';

/**
 * Test nhẹ — normalize + guards ADO (không gọi network).
 *   node test-guards.js
 */

const assert = require('assert');
const { normalizeBundle, assertNoSecrets } = require('./normalize-bundle');
const { assertCreateAllowed } = require('./ado-client');

function testNormalize() {
  const b = normalizeBundle({
    source: 'engine',
    project: 'MTTQ',
    status: 'FAIL',
    expected: 'Có tab Tự lập báo cáo',
    actual: 'Thiếu tab',
    url: 'https://example.com/admin/Reports',
    evidence: { domSnippet: '<div>ok</div>' },
  });
  assert.strictEqual(b.evidenceStrength, 'strong');
  assert.strictEqual(b.project, 'MTTQ');
}

function testSecretRejected() {
  let threw = false;
  try {
    normalizeBundle({ actual: 'password: secret123' });
  } catch (e) {
    threw = true;
  }
  assert.ok(threw, 'Phải từ chối secret trong bundle');
}

function testAdoGuardConfirmed() {
  assert.throws(() => assertCreateAllowed({ CONFIRMED_BY_QA: false, CREATE_NEW_BUG: true, project: 'MTTQ', adoProject: 'MTTQ' }));
  assert.throws(() => assertCreateAllowed({ CONFIRMED_BY_QA: true, CREATE_NEW_BUG: false, project: 'MTTQ', adoProject: 'MTTQ' }));
  assert.throws(() => assertCreateAllowed({ CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, project: 'PROJECT_UNKNOWN', adoProject: 'MTTQ' }));
  assert.throws(() => assertCreateAllowed({ CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, project: 'MTTQ', adoProject: 'FILL_ME', eligibleForAdo: true }));
  assert.doesNotThrow(() => assertCreateAllowed({
    CONFIRMED_BY_QA: true,
    CREATE_NEW_BUG: true,
    project: 'MTTQ',
    adoProject: 'MTTQ-Dev',
    eligibleForAdo: true,
  }));
}

function testMcpAdapter() {
  const { fromMcpBatch } = require('../adapters/from-mcp-batch');
  const sample = require('path').join(__dirname, '..', '..', '..', '..', 'projects', 'Portal', 'results', 'thcs', '4-thcsdaidong.langson.edu.vn-20260730-090351.json');
  const b = fromMcpBatch(sample);
  assert.strictEqual(b.project, 'Portal');
  assert.strictEqual(b.status, 'FAIL');
  assert.ok(b.actual.includes('01_public_menu_crawl'));
}

function testBuildAdoUrls() {
  const { buildAdoUrls } = require('./build-ado-urls');
  const u = buildAdoUrls({
    org: 'bpn25106',
    adoProject: 'Portal',
    adoTeam: 'Portal Team',
    iterationPath: 'Portal\\Sprint 33-2026 form 10-8 to 14-8',
    workItemId: 7842,
  });
  assert.ok(u.taskboardUrl.includes('/_sprints/taskboard/'));
  assert.ok(u.taskboardUrl.includes('workitem=7842'));
  assert.ok(u.workItemUrl === u.taskboardUrl);
  assert.ok(u.editUrl.includes('/_workitems/edit/7842'));
}

function testIterationResolve() {
  const { resolveIteration } = require('./resolve-iteration');
  const r = resolveIteration({ adoProject: 'Portal', logDate: '2026-08-10' });
  assert.strictEqual(r.matched, true);
  assert.ok(r.iterationPath.includes('Portal'));
  assert.strictEqual(r.logDate, '2026-08-10');
}

function testProposeIteration() {
  const { proposeIteration } = require('./ado-client');
  const r = proposeIteration({ projectKey: 'MTTQ', logDate: '2026-08-10' });
  assert.ok(r.iterationPath);
  assert.strictEqual(r.adoProject, 'Portal');
}

testNormalize();
testSecretRejected();
testAdoGuardConfirmed();
testMcpAdapter();
testBuildAdoUrls();
testIterationResolve();
testProposeIteration();
console.log('test-guards: OK');
