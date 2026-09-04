'use strict';
const { buildAll } = require('./_reg-builder');
const regCatalog = require('./reg-catalog');
const { buildSupplementCases, supplementCatalog } = require('./reg-supplement');

function validateNoDuplicateIds(cases) {
  const seen = new Set();
  for (const c of cases) {
    if (seen.has(c.id)) {
      throw new Error('Duplicate TC id: ' + c.id);
    }
    seen.add(c.id);
  }
}

function buildFullReg() {
  const catalogCases = buildAll(regCatalog());
  const supplementCases = buildSupplementCases();
  const all = catalogCases.concat(supplementCases);
  validateNoDuplicateIds(all);
  return all;
}

const fullReg = buildFullReg();

module.exports = fullReg;
module.exports.buildFullReg = buildFullReg;
module.exports.catalogCount = regCatalog().length;
module.exports.supplementCount = supplementCatalog().length;
module.exports.totalCount = fullReg.length;
