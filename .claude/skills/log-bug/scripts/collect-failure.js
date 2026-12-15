'use strict';

/**
 * CLI: thu thập FailureBundle từ nhiều nguồn.
 *
 *   node collect-failure.js --source=engine --path=MTTQ/automation/qa/engine/results/RESULT-latest.json
 *   node collect-failure.js --source=mcp-batch --path=Portal/reports/thcs/4-....json
 *   node collect-failure.js --source=playwright-json --path=Lumina/reports/full-suite/playwright-report.json
 *   node collect-failure.js --source=run-tc --path=results/Portal/20260812/FAIL/ETP-03.json
 *   node collect-failure.js --source=wdio-json --path=projects/DiGo/mobile-automation/.wdio-json
 */

const fs = require('fs');
const path = require('path');

const ADAPTERS = {
  'run-tc': require('../adapters/from-run-tc'),
  engine: require('../adapters/from-engine-result'),
  'playwright-json': require('../adapters/from-playwright-json'),
  'mcp-batch': require('../adapters/from-mcp-batch'),
  'wdio-json': require('../adapters/from-wdio-json'),
};

function parseArgs(argv) {
  const out = {};
  for (const a of argv) {
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      out[k] = v === undefined ? true : v;
    }
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const source = args.source;
  const inputPath = args.path;

  if (!source || !inputPath) {
    console.error('Usage: node collect-failure.js --source=<run-tc|engine|playwright-json|mcp-batch|wdio-json> --path=<file>');
    process.exit(1);
  }

  const adapter = ADAPTERS[source];
  if (!adapter) {
    console.error(`Source không hỗ trợ: ${source}`);
    process.exit(1);
  }

  const opts = {
    testId: args.testId,
    testTitle: args.testTitle,
    projectKey: args.project,
    env: args.env,
    runDir: args.runDir,
  };

  let bundle;
  if (source === 'run-tc') bundle = adapter.fromRunTc(inputPath, opts);
  else if (source === 'engine') bundle = adapter.fromEngineResult(inputPath, opts);
  else if (source === 'playwright-json') bundle = adapter.fromPlaywrightJson(inputPath, opts);
  else if (source === 'mcp-batch') bundle = adapter.fromMcpBatch(inputPath, opts);
  else if (source === 'wdio-json') bundle = adapter.fromWdioJson(inputPath, opts);

  const outPath = args.out
    ? path.resolve(args.out)
    : path.join(path.dirname(path.resolve(inputPath)), 'failure-bundle.json');

  fs.writeFileSync(outPath, JSON.stringify(bundle, null, 2));
  console.log(JSON.stringify({ ok: true, outPath, testId: bundle.testId, project: bundle.project }, null, 2));
}

if (require.main === module) main();

module.exports = { main, ADAPTERS };
